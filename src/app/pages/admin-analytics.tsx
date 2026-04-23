import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { BarChart3, TrendingUp, Users, Award, FileText, Calendar } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { SidebarNav } from "../components/sidebar-nav";

export default function AdminAnalytics() {
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate("/admin");
  };

  const [analytics, setAnalytics] = useState<any>(null);

  useEffect(() => {
    fetch("http://localhost:5000/api/analytics")
      .then((res) => res.json())
      .then((data) => setAnalytics(data))
      .catch((err) => console.error(err));
  }, []);

  const monthlyData = analytics?.monthlyData || [];
  const subjectPerformance = analytics?.subjectPerformance || [];

  if (!analytics) {
    return <div className="p-8">Loading analytics...</div>;
  }

  return (
    <div className="flex min-h-screen bg-[#F5F7FA]">
      <SidebarNav userType="admin" onLogout={handleLogout} />

      <div className="flex-1 ml-64">
        {/* Header */}
        <header className="bg-white border-b py-4 px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Analytics Dashboard</h1>
              <p className="text-gray-600 mt-1">
                Comprehensive performance insights and trends
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline">
                <Calendar className="w-4 h-4 mr-2" />
                Last 6 Months
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="p-8">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <p className="text-sm text-gray-600">Total Exams</p>
              <p className="text-3xl font-semibold mt-1">{analytics.totalExams}</p>
              <p className="text-xs text-green-600 mt-2">↑ 15% from last period</p>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <p className="text-sm text-gray-600">Total Students</p>
              <p className="text-3xl font-semibold mt-1">{analytics.totalStudents}</p>
              <p className="text-xs text-green-600 mt-2">↑ Active users</p>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <Award className="w-6 h-6 text-purple-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <p className="text-sm text-gray-600">Avg Pass Rate</p>
              <p className="text-3xl font-semibold mt-1">{analytics.avgPassRate}%</p>
              <p className="text-xs text-green-600 mt-2">↑ 3.5% from last period</p>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-yellow-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <p className="text-sm text-gray-600">Avg Score</p>
              <p className="text-3xl font-semibold mt-1">{analytics.avgScore}%</p>
              <p className="text-xs text-green-600 mt-2">↑ 2.1% from last period</p>
            </Card>
          </div>

          {/* Monthly Trend */}
          <Card className="p-6 mb-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold">Monthly Trends</h3>
                <p className="text-sm text-gray-600">Exams, students, and performance over time</p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                      Month
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">
                      Exams
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">
                      Students
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">
                      Avg Score
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyData.map((data, index) => (
                    <tr key={index} className="border-b hover:bg-gray-50">
                      <td className="py-4 px-4 font-medium">{data.month}</td>
                      <td className="py-4 px-4 text-right">{data.exams}</td>
                      <td className="py-4 px-4 text-right">{data.students}</td>
                      <td className="py-4 px-4 text-right">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                            data.avgScore >= 70
                              ? "bg-green-100 text-green-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {data.avgScore}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Subject-wise Performance */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Subject-wise Performance</h3>
              <div className="space-y-4">
                {subjectPerformance.map((subject, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{subject.subject}</span>
                      <span className="text-gray-600">{subject.avgScore}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-[#0B3D91] h-2 rounded-full"
                        style={{ width: `${subject.avgScore}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>{subject.students} students</span>
                      <span>Pass Rate: {subject.passRate}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Performance Distribution</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-600">Excellent (80-100)</p>
                    <p className="text-2xl font-semibold text-green-700">24%</p>
                  </div>
                  <div className="w-16 h-16 bg-green-200 rounded-full flex items-center justify-center">
                    <Award className="w-8 h-8 text-green-700" />
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-600">Good (60-79)</p>
                    <p className="text-2xl font-semibold text-blue-700">48%</p>
                  </div>
                  <div className="w-16 h-16 bg-blue-200 rounded-full flex items-center justify-center">
                    <TrendingUp className="w-8 h-8 text-blue-700" />
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-600">Average (40-59)</p>
                    <p className="text-2xl font-semibold text-yellow-700">21%</p>
                  </div>
                  <div className="w-16 h-16 bg-yellow-200 rounded-full flex items-center justify-center">
                    <BarChart3 className="w-8 h-8 text-yellow-700" />
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-600">Below Average (&lt;40)</p>
                    <p className="text-2xl font-semibold text-red-700">7%</p>
                  </div>
                  <div className="w-16 h-16 bg-red-200 rounded-full flex items-center justify-center">
                    <Users className="w-8 h-8 text-red-700" />
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}