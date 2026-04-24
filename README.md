# Secure Online Test Management System

A comprehensive, full-stack web application designed for educational institutions to conduct secure online examinations. The system provides dedicated portals for administrators/teachers to manage test series and a secure interface for students to take exams.

## 🚀 Features

### For Administrators & Teachers
- **Dashboard & Analytics:** View real-time statistics on active exams, completed exams, student enrollment, and average pass rates.
- **Exam Management:** Create, schedule, and publish examinations with custom durations, dates, and total marks.
- **Question Bank Management:** 
  - Manually add Multiple Choice Questions (MCQs) and Numerical questions.
  - Bulk upload questions using CSV format.
  - Edit or delete existing questions in real-time.
- **Student Management:** View and manage enrolled students and track their performance.
- **Results Tracking:** Access comprehensive results and individual student attempts.

### For Students
- **Secure Exam Interface:** 
  - Enforced fullscreen mode during examinations.
  - Anti-cheat mechanisms (disables right-click, copy/paste, and monitors tab-switching).
  - Real-time synchronous exam countdown timer.
  - Question navigator to jump between questions and review marked answers.
- **Post-Exam Results:** View automated scores and performance metrics immediately after submission.

## 🛠️ Tech Stack

**Frontend:**
- React 18 with TypeScript
- Vite (Build Tool)
- Tailwind CSS & Radix UI (Styling & Accessible Components)
- Lucide React (Icons)
- React Router (Routing)

**Backend:**
- Django (Python Web Framework)
- SQLite/PostgreSQL (Database)
- Django REST Framework (API endpoints)

## 📦 Project Structure

- `/src`: Frontend React application (Pages, Components, Styles)
- `/api`: Django backend API application and views
- `/exams`: Django application handling Exam and Question models
- `/students` & `/teachers`: Django applications for user profiles
- `/accounts`: Custom user authentication and role management

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- Python (3.9+)

### Installation & Setup

1. **Backend Setup (Django)**
   ```bash
   # Create and activate a virtual environment (optional but recommended)
   python -m venv venv
   source venv/bin/activate  # On Windows use: venv\Scripts\activate
   
   # Install dependencies
   pip install -r requirements.txt
   
   # Run database migrations
   python manage.py migrate
   
   # Start the Django development server
   python manage.py runserver
   ```

2. **Frontend Setup (React/Vite)**
   ```bash
   # Install Node dependencies
   npm install
   
   # Start the Vite development server
   npm run dev
   ```

3. **Access the Portals**
   - **Student Portal:** `http://localhost:5173/`
   - **Admin/Teacher Portal:** `http://localhost:5173/admin`

## 📝 CSV Upload Format
When uploading questions to an exam via the bulk upload tool, ensure your CSV file follows this exact column structure (without headers):
1. **Type:** `mcq` or `numerical`
2. **Question Text:** The body of the question
3. **Option A:** (Leave blank for numerical)
4. **Option B:** (Leave blank for numerical)
5. **Option C:** (Leave blank for numerical)
6. **Option D:** (Leave blank for numerical)
7. **Correct Answer:** `A`, `B`, `C`, `D`, or the exact numerical value
8. **Marks:** Number of marks (e.g., `2`)

---
*Developed for robust, secure, and seamless academic assessments.*
