import express, { Request, Response } from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { pool, initDb } from './db';

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

// In-memory Captcha Store
const captchaStore = new Map<string, string>();

function generateRandomCaptcha() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no I, 1, 0, O
  let result = '';
  for (let i = 0; i < 5; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// ----------------- ROUTES ----------------- //

// CAPTCHA
app.get('/api/captcha', (req: Request, res: Response) => {
  const text = generateRandomCaptcha();
  const id = Date.now().toString() + Math.random().toString();
  captchaStore.set(id, text);
  
  // Clean up in 5 minutes
  setTimeout(() => captchaStore.delete(id), 5 * 60 * 1000);

  res.json({ id, text }); // In production, text would be sent as an image, but this works for demo
});

// INIT DB AND SEED
app.post('/api/init', async (req: Request, res: Response) => {
  try {
    await initDb();
    
    // Check if admin exists
    const adminRes = await pool.query("SELECT * FROM users WHERE email = 'admin@example.com'");
    if (adminRes.rowCount === 0) {
      const hash = await bcrypt.hash('admin123', 10);
      await pool.query(
        "INSERT INTO users (email, password_hash, role) VALUES ($1, $2, 'admin')",
        ['admin@example.com', hash]
      );
    }

    res.json({ message: 'Database initialized and seeded' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// AUTH LOGIN
app.post('/api/auth/login', async (req: Request, res: Response): Promise<any> => {
  const { email, password, role, captchaId, captcha } = req.body;

  if (!email || !password) return res.status(400).json({ error: 'Missing credentials' });
  
  if (captchaId && captchaStore.has(captchaId)) {
    const validText = captchaStore.get(captchaId);
    if (validText !== captcha) {
      return res.status(400).json({ error: 'Invalid CAPTCHA' });
    }
    captchaStore.delete(captchaId); // Used
  } else if (captcha) {
    // strict check
    return res.status(400).json({ error: 'Captcha expired or missing' });
  }

  try {
    const userRes = await pool.query("SELECT * FROM users WHERE email = $1 AND role = $2", [email, role]);
    if (userRes.rowCount === 0) return res.status(401).json({ error: 'Invalid credentials' });

    const user = userRes.rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    let name = 'Student';
    let reg = 'GATE2026-XXXXX';
    if (role === 'student') {
        const studRes = await pool.query("SELECT * FROM students WHERE user_id = $1", [user.id]);
        if (studRes.rowCount && studRes.rowCount > 0) {
           name = studRes.rows[0].full_name;
           reg = studRes.rows[0].registration_number;
        }
    } else if (role === 'admin') {
        const adminRes = await pool.query("SELECT * FROM admins WHERE user_id = $1", [user.id]);
        if (adminRes.rowCount && adminRes.rowCount > 0) {
           name = adminRes.rows[0].full_name;
           reg = adminRes.rows[0].admin_id;
        } else {
           name = 'Administrator';
           reg = 'ADMIN-001';
        }
    }

    const lastLogin = new Date();
    await pool.query("UPDATE users SET last_login = $1 WHERE id = $2", [lastLogin, user.id]);

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });
    res.json({ token, user: { id: user.id, email: user.email, role: user.role, name, reg, lastLogin: lastLogin.toISOString() } });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// STUDENT LIST (Admin)
app.get('/api/students', async (req: Request, res: Response) => {
  try {
    const studentsRes = await pool.query(`
      SELECT s.id, s.full_name as name, s.registration_number as reg, u.email
      FROM students s
      JOIN users u ON s.user_id = u.id
      ORDER BY s.created_at DESC
    `);
    res.json(studentsRes.rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ADD STUDENT (Admin)
app.post('/api/students', async (req: Request, res: Response) => {
  const { name, reg, email, password } = req.body;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const hash = await bcrypt.hash(password || 'password123', 10);
    const userRes = await client.query(
      "INSERT INTO users (email, password_hash, role) VALUES ($1, $2, 'student') RETURNING id",
      [email, hash]
    );
    const userId = userRes.rows[0].id;

    const studentRes = await client.query(
      "INSERT INTO students (user_id, registration_number, full_name) VALUES ($1, $2, $3) RETURNING *",
      [userId, reg, name]
    );
    
    await client.query('COMMIT');
    res.json({ student: studentRes.rows[0], message: 'Student created successfully' });
  } catch (err: any) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// EXAMS
app.get('/api/exams', async (req: Request, res: Response) => {
  try {
    const examsRes = await pool.query('SELECT * FROM exams ORDER BY date DESC');
    res.json(examsRes.rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/exams', async (req: Request, res: Response) => {
  const { name, date, total_marks } = req.body;
  try {
    const dateObj = new Date(date);
    const examsRes = await pool.query(
      "INSERT INTO exams (name, date, status) VALUES ($1, $2, 'scheduled') RETURNING *",
      [name, dateObj]
    );
    res.json(examsRes.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ANALYTICS STATS (Admin)
app.get('/api/stats', async (req: Request, res: Response) => {
  try {
    const stats: any = {
      totalStudents: 0,
      activeExams: 0,
      completedExams: 0,
      scheduledExams: 0
    };
    
    const studentsCount = await pool.query('SELECT COUNT(*) FROM students');
    stats.totalStudents = parseInt(studentsCount.rows[0].count);

    const activeCount = await pool.query("SELECT COUNT(*) FROM exams WHERE status = 'ongoing'");
    stats.activeExams = parseInt(activeCount.rows[0].count);

    const completeCount = await pool.query("SELECT COUNT(*) FROM exams WHERE status = 'completed' OR status = 'published'");
    stats.completedExams = parseInt(completeCount.rows[0].count);

    const scheduleCount = await pool.query("SELECT COUNT(*) FROM exams WHERE status = 'scheduled'");
    stats.scheduledExams = parseInt(scheduleCount.rows[0].count);

    res.json(stats);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ADMIN RESULTS
app.get('/api/results', async (req: Request, res: Response) => {
  try {
    const results = await pool.query(`
      SELECT e.id, e.name as "examName", e.date as "examDate", 
             COUNT(r.id) as "totalStudents",
             ROUND(COALESCE(AVG(r.score), 0), 2) as "averageScore",
             ROUND(COALESCE(MAX(r.score), 0), 2) as "highestScore",
             ROUND(COALESCE(MIN(r.score), 0), 2) as "lowestScore",
             0 as "passRate", 'up' as trend
      FROM exams e 
      LEFT JOIN results r ON e.id = r.exam_id 
      GROUP BY e.id, e.name, e.date
      ORDER BY e.date DESC
    `);
    res.json(results.rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// SUBMIT EXAM RESULT
app.post('/api/results', async (req: Request, res: Response) => {
  try {
    const { exam_id, student_id, score } = req.body;
    const result = await pool.query(
      'INSERT INTO results (exam_id, student_id, score) VALUES ($1, $2, $3) RETURNING *',
      [exam_id, student_id, score]
    );
    res.json(result.rows[0]);
  } catch(err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET STUDENT RESULTS
app.get('/api/results/student/:studentId', async (req: Request, res: Response) => {
  try {
    const { studentId } = req.params;
    const results = await pool.query(
      `SELECT r.*, e.name as "examName", e.date as "examDate" 
       FROM results r 
       JOIN exams e ON r.exam_id = e.id 
       WHERE r.student_id = $1
       ORDER BY r.id DESC`, 
      [studentId]
    );
    res.json(results.rows);
  } catch(err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ADVANCED ANALYTICS
app.get('/api/analytics', async (req: Request, res: Response) => {
  try {
    const examCount = parseInt((await pool.query('SELECT COUNT(*) FROM exams')).rows[0].count);
    const studentCount = parseInt((await pool.query('SELECT COUNT(*) FROM students')).rows[0].count);
    
    // Very basic dynamic data for the analytics
    res.json({
      totalExams: examCount,
      totalStudents: studentCount,
      avgPassRate: 75, // placeholder logic
      avgScore: 68.5,
      monthlyData: [
        { month: "Jan", exams: 2, students: 40, avgScore: 67 },
        { month: "Feb", exams: Math.max(1, examCount), students: studentCount, avgScore: 71 },
      ],
      subjectPerformance: [
        { subject: "General Assessment", avgScore: 72.5, passRate: 84, students: studentCount },
      ]
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});
// PROFILE MANAGEMENT
app.get('/api/users/:userId/profile', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const user = await pool.query('SELECT role, email FROM users WHERE id = $1', [userId]);
    if (user.rowCount === 0) return res.status(404).json({ error: 'User not found' });
    
    if (user.rows[0].role === 'student') {
       const student = await pool.query('SELECT full_name, registration_number, date_of_birth, phone, address, photo_url FROM students WHERE user_id = $1', [userId]);
       res.json({ email: user.rows[0].email, ...student.rows[0] });
    } else {
       res.json({ email: user.rows[0].email, name: 'Admin' });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/users/:userId/profile', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { phone, address, photo_url } = req.body;
    await pool.query(
      'UPDATE students SET phone = $1, address = $2, photo_url = $3 WHERE user_id = $4',
      [phone, address, photo_url, userId]
    );
    res.json({ message: 'Profile updated' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/users/:userId/password', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { currentPassword, newPassword } = req.body;
    
    const userRes = await pool.query('SELECT password_hash FROM users WHERE id = $1', [userId]);
    if (userRes.rowCount === 0) return res.status(404).json({ error: 'User not found' });
    
    const valid = await bcrypt.compare(currentPassword, userRes.rows[0].password_hash);
    if (!valid) return res.status(401).json({ error: 'Invalid current password' });
    
    const hash = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, userId]);
    res.json({ message: 'Password updated successfully' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/users/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    await pool.query('DELETE FROM users WHERE id = $1', [userId]);
    res.json({ message: 'Account deactivated' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  // Automatically initialize test DB
  initDb().then(async () => {
    try {
      // Create admin silently
      const adminRes = await pool.query("SELECT * FROM users WHERE email = 'admin@example.com'");
      if (adminRes.rowCount === 0) {
        const hash = await bcrypt.hash('admin123', 10);
        await pool.query(
          "INSERT INTO users (email, password_hash, role) VALUES ($1, $2, 'admin')",
          ['admin@example.com', hash]
        );
        console.log("Seeded Admin: admin@example.com / admin123");
      }
    } catch(e) {}
  });
});
