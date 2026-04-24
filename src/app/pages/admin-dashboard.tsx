import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { SidebarNav } from "../components/sidebar-nav";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import {
  Users,
  FileText,
  Award,
  Calendar,
  TrendingUp,
  PlusCircle,
  BarChart3,
  Clock,
} from "lucide-react";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [statsData, setStatsData] = useState({ totalStudents: 0, activeExams: 0, completedExams: 0, scheduledExams: 0 });
  const [recentExams, setRecentExams] = useState<any[]>([]);
  const [recentStudents, setRecentStudents] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // Load user from localStorage
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      navigate("/admin");
      return;
    }

    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = token ? { "Authorization": `Bearer ${token}` } : {};
        
        const [statsRes, examsRes, studentsRes] = await Promise.all([
          fetch("/api/stats", { headers }),
          fetch("/api/exams", { headers }),
          fetch("/api/students", { headers })
        ]);
        if(statsRes.ok) setStatsData(await statsRes.json());
        if(examsRes.ok) setRecentExams(await examsRes.json());
        if(studentsRes.ok) setRecentStudents(await studentsRes.json());
      } catch (err) { }
    };
    fetchData();
  }, []);

  const togglePublishStatus = async (examId: number, currentStatus: boolean) => {
    try {
      const token = localStorage.getItem("token");
      const headers: HeadersInit = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`/api/exams/${examId}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ published: !currentStatus })
      });
      if (res.ok) {
        const updatedExam = await res.json();
        setRecentExams(prev => prev.map(exam => exam.id === examId ? updatedExam : exam));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const stats = [
    {
      title: "Total Students",
      value: statsData.totalStudents.toString(),
      icon: <Users className="w-6 h-6" />,
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Active Exams",
      value: statsData.activeExams.toString(),
      icon: <FileText className="w-6 h-6" />,
      color: "bg-green-100 text-green-700",
    },
    {
      title: "Completed Exams",
      value: statsData.completedExams.toString(),
      icon: <Award className="w-6 h-6" />,
      color: "bg-purple-100 text-purple-700",
    },
    {
      title: "Scheduled",
      value: statsData.scheduledExams.toString(),
      icon: <Calendar className="w-6 h-6" />,
      color: "bg-yellow-100 text-yellow-700",
    },
  ];

  return (
    <div className="flex min-h-screen bg-[#F5F7FA]">
      <SidebarNav userType="admin" onLogout={() => navigate("/admin")} user={user} />

      <div className="flex-1 ml-64">
        <header className="bg-white border-b py-4 px-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">
                {user?.role === "TEACHER" ? "Teacher Dashboard" : user?.role === "COLLEGE_ADMIN" ? "College Admin Dashboard" : "Admin Dashboard"}
              </h1>
              <p className="text-gray-600 mt-1">
                Welcome, {user?.first_name && user?.last_name ? `${user.first_name} ${user.last_name}` : user?.email || "User"} ({user?.role === "TEACHER" ? "Teacher" : user?.role === "COLLEGE_ADMIN" ? "College Administrator" : "Administrator"})
              </p>
            </div>
            <Button
              onClick={() => navigate("/admin/create-exam")}
              className="bg-[#2E7D32] hover:bg-[#2E7D32]/90"
            >
              <PlusCircle className="w-4 h-4 mr-2" />
              Create New Exam
            </Button>
          </div>
        </header>

        <div className="p-8 space-y-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <Card key={index} className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                    <p className="text-3xl font-semibold text-gray-900">{stat.value}</p>
                  </div>
                  <div className={`p-3 rounded-lg ${stat.color}`}>{stat.icon}</div>
                </div>
              </Card>
            ))}
          </div>

          {/* Quick Actions */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Button
                onClick={() => navigate("/admin/create-exam")}
                variant="outline"
                className="h-auto py-4 flex flex-col items-center gap-2"
              >
                <PlusCircle className="w-6 h-6 text-[#0B3D91]" />
                <span>Create Exam</span>
              </Button>
              <Button
                variant="outline"
                className="h-auto py-4 flex flex-col items-center gap-2"
              >
                <Users className="w-6 h-6 text-[#0B3D91]" />
                <span>Add Student</span>
              </Button>
              <Button
                variant="outline"
                className="h-auto py-4 flex flex-col items-center gap-2"
              >
                <BarChart3 className="w-6 h-6 text-[#0B3D91]" />
                <span>View Analytics</span>
              </Button>
              <Button
                variant="outline"
                className="h-auto py-4 flex flex-col items-center gap-2"
              >
                <Award className="w-6 h-6 text-[#0B3D91]" />
                <span>Results</span>
              </Button>
            </div>
          </Card>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Recent Exams */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Recent Exams
                </h3>
                <Button variant="ghost" size="sm">
                  View All
                </Button>
              </div>
              <div className="space-y-3">
                {recentExams.map((exam) => (
                  <div key={exam.id} className="p-4 bg-gray-50 rounded border">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-semibold text-gray-900">{exam.name}</h4>
                      <div className="flex gap-2">
                        {exam.published ? (
                          <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                            Published
                          </Badge>
                        ) : (
                          <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100">
                            Unpublished
                          </Badge>
                        )}
                        {exam.status === "completed" && (
                          <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">
                            Completed
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-3 pt-3 border-t">
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(exam.date).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          <span>{exam.students_count} students</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => togglePublishStatus(exam.id, exam.published)}
                          className={exam.published ? "text-red-600 border-red-200 hover:bg-red-50" : "text-green-600 border-green-200 hover:bg-green-50"}
                        >
                          {exam.published ? "Unpublish" : "Publish"}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/admin/exams/${exam.id}/questions`)}
                          className="text-[#0B3D91] border-[#0B3D91] hover:bg-blue-50"
                        >
                          Manage Questions
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Recent Students */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Recent Registrations
                </h3>
                <Button variant="ghost" size="sm">
                  View All
                </Button>
              </div>
              <div className="space-y-3">
                {recentStudents.map((student) => (
                  <div key={student.id} className="flex items-center justify-between p-4 bg-gray-50 rounded border">
                    <div>
                      <p className="font-semibold text-gray-900">{student.name}</p>
                      <p className="text-sm text-gray-600">{student.reg}</p>
                      <p className="text-xs text-gray-500">{student.email}</p>
                    </div>
                    <Button variant="ghost" size="sm">
                      View
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Performance Overview */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Performance Overview
            </h3>
            <div className="grid grid-cols-3 gap-6">
              <div className="text-center p-4 bg-green-50 rounded border border-green-200">
                <p className="text-sm text-gray-600 mb-1">Average Score</p>
                <p className="text-3xl font-semibold text-green-700">78.5%</p>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded border border-blue-200">
                <p className="text-sm text-gray-600 mb-1">Pass Rate</p>
                <p className="text-3xl font-semibold text-blue-700">82%</p>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded border border-purple-200">
                <p className="text-sm text-gray-600 mb-1">Completion Rate</p>
                <p className="text-3xl font-semibold text-purple-700">95%</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}