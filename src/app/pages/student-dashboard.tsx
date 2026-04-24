import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { SidebarNav } from "../components/sidebar-nav";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import {
  Clock,
  CheckCircle,
  AlertCircle,
  Calendar,
  FileText,
  Monitor,
  Wifi,
  Camera,
  Bell,
  Loader2,
} from "lucide-react";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const activeTab = location.hash || "#dashboard";

  const [exams, setExams] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const u = localStorage.getItem("user");
    if (u) setUser(JSON.parse(u));

    fetch("/api/exams")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setExams(data.filter((exam: any) => exam.published));
        }
      })
      .catch((e) => console.error(e));
  }, []);

  const [checkingSystem, setCheckingSystem] = useState(false);
  const [systemCheckStatus, setSystemCheckStatus] = useState({
    internet: "ok",
    browser: "ok",
    camera: "warning",
  });

  const runSystemCheck = async () => {
    setCheckingSystem(true);
    // Reset statuses to checking
    setSystemCheckStatus({ internet: "checking", browser: "checking", camera: "checking" });

    // 1. Check Internet
    const isOnline = navigator.onLine;
    
    // 2. Check Browser (basic modern API support)
    const isBrowserCompatible = !!(navigator.mediaDevices && window.localStorage);

    // 3. Check Camera
    let isCameraWorking = false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (stream.active) {
         isCameraWorking = true;
         // close tracks immediately
         stream.getTracks().forEach(track => track.stop());
      }
    } catch (err) {
      console.warn("Camera access denied or unavailable", err);
    }

    // Simulate slight delay for UI effect
    setTimeout(() => {
      setSystemCheckStatus({
        internet: isOnline ? "ok" : "error",
        browser: isBrowserCompatible ? "ok" : "error",
        camera: isCameraWorking ? "ok" : "warning",
      });
      setCheckingSystem(false);
    }, 1500);
  };

  const systemChecks = [
    { name: "Internet Connection", status: systemCheckStatus.internet, icon: <Wifi className="w-5 h-5" /> },
    { name: "Browser Compatibility", status: systemCheckStatus.browser, icon: <Monitor className="w-5 h-5" /> },
    { name: "Camera Access", status: systemCheckStatus.camera, icon: <Camera className="w-5 h-5" /> },
  ];

  const notifications = [
    {
      id: 1,
      message: "System check required before exam day",
      time: "2 hours ago",
      type: "warning",
    },
    {
      id: 2,
      message: "Exam guidelines updated for SECURE ONLINE TEST MANAGEMENT SYSTEM",
      time: "1 day ago",
      type: "info",
    },
  ];

  return (
    <div className="flex h-screen bg-[#F5F7FA]">
      <SidebarNav userType="student" onLogout={() => navigate("/")} />

      <main className="flex-1 ml-64 overflow-auto">
        {/* Header */}
        <header className="bg-white border-b px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">
                {activeTab === '#exams' ? 'My Exams' : activeTab === '#instructions' ? 'Instructions' : 'Dashboard'}
              </h1>
              <p className="text-gray-600 mt-1">Welcome, {user?.name || "Student"} (Reg: {user?.reg || "USER-"})</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right text-sm">
                <p className="text-gray-600">Last Login</p>
                <p className="font-semibold">{user?.lastLogin ? new Date(user.lastLogin).toLocaleString() : new Date().toLocaleString()}</p>
              </div>
            </div>
          </div>
        </header>

        <div className="p-8 space-y-6">
          {/* Upcoming Exams */}
          {(activeTab === "#dashboard" || activeTab === "#exams") && (
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">My Exams</h2>
            <div className="grid gap-4">
              {exams.map((exam) => (
                <Card key={exam.id} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <h3 className="text-lg font-semibold text-gray-900">{exam.name}</h3>
                        {exam.status === "scheduled" && (
                          <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">
                            Upcoming
                          </Badge>
                        )}
                        {exam.status === "completed" && (
                          <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                            Completed
                          </Badge>
                        )}
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(exam.date).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <Clock className="w-4 h-4" />
                          <span>{new Date(exam.date).toLocaleTimeString()}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <FileText className="w-4 h-4" />
                          <span>{exam.total_marks || 100} Marks</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <Clock className="w-4 h-4" />
                          <span>{exam.duration} minutes</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {exam.status === "scheduled" && (
                        <>
                          <Button
                            onClick={() => navigate(`/instructions/${exam.id}`)}
                            className="bg-[#0B3D91] hover:bg-[#0B3D91]/90"
                          >
                            Start Exam
                          </Button>
                          <Button variant="outline">View Instructions</Button>
                        </>
                      )}
                      {exam.status === "completed" && (
                        <Button
                          variant="outline"
                          onClick={() => navigate(`/results/${exam.id}`)}
                        >
                          View Result
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </section>
          )}

          {(activeTab === "#dashboard") && (
          <div className="grid md:grid-cols-2 gap-6">
            {/* System Compatibility */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Monitor className="w-5 h-5" />
                System Compatibility
              </h3>
              <div className="space-y-3">
                {systemChecks.map((check) => (
                  <div
                    key={check.name}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded"
                  >
                    <div className="flex items-center gap-3">
                      {check.icon}
                      <span className="text-gray-700">{check.name}</span>
                    </div>
                    {check.status === "checking" ? (
                      <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
                    ) : check.status === "ok" ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : check.status === "error" ? (
                      <AlertCircle className="w-5 h-5 text-red-600" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-yellow-600" />
                    )}
                  </div>
                ))}
                <Button 
                  variant="outline" 
                  className="w-full mt-4" 
                  onClick={runSystemCheck}
                  disabled={checkingSystem}
                >
                  {checkingSystem ? "Running Checks..." : "Run Complete System Check"}
                </Button>
              </div>
            </Card>

            {/* Notifications */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Notifications
              </h3>
              <div className="space-y-3">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-4 rounded border ${
                      notification.type === "warning"
                        ? "bg-yellow-50 border-yellow-200"
                        : "bg-blue-50 border-blue-200"
                    }`}
                  >
                    <p className="text-sm text-gray-900 font-medium">{notification.message}</p>
                    <p className="text-xs text-gray-600 mt-1">{notification.time}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
          )}

          {/* Important Guidelines */}
          {(activeTab === "#dashboard" || activeTab === "#instructions") && (
          <Card className="p-6 bg-blue-50 border-blue-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Important Exam Guidelines
            </h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex gap-2">
                <span>•</span>
                <span>
                  Ensure stable internet connection. Exam will auto-submit if disconnected for more
                  than 5 minutes.
                </span>
              </li>
              <li className="flex gap-2">
                <span>•</span>
                <span>
                  Switching tabs or minimizing window is not allowed and will be monitored.
                </span>
              </li>
              <li className="flex gap-2">
                <span>•</span>
                <span>Keep your webcam on throughout the examination for proctoring purposes.</span>
              </li>
              <li className="flex gap-2">
                <span>•</span>
                <span>Login 30 minutes before exam start time to complete system checks.</span>
              </li>
            </ul>
          </Card>
          )}
        </div>
      </main>
    </div>
  );
}
