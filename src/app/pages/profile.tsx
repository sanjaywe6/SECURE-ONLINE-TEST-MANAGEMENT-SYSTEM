import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router";
import { SidebarNav } from "../components/sidebar-nav";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Badge } from "../components/ui/badge";
import {
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Award,
  FileText,
  Camera,
  Save,
  X,
} from "lucide-react";

export default function Profile() {
  const navigate = useNavigate();
  const location = useLocation();
  const activeTab = location.hash || "#profile";

  const [profileData, setProfileData] = useState<any>({
    name: "Loading...",
    registrationNumber: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    address: "",
    photo: null,
  });
  const [isEditing, setIsEditing] = useState(false);
  const [examHistory, setExamHistory] = useState<any[]>([]);
  const [userContext, setUserContext] = useState<any>(null);

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      const user = JSON.parse(userStr);
      setProfileData({
        name: user.name,
        registrationNumber: user.reg,
        email: user.email,
        phone: user.phone || "",
        dateOfBirth: "Unknown", 
        address: user.address || "",
        photo: null,
      });

      setUserContext(user);

      // Fetch latest profile
      fetch(`http://localhost:5000/api/users/${user.id}/profile`)
        .then(res => res.json())
        .then(data => {
            if (!data.error && user.role === 'student') {
               setProfileData({
                  name: data.full_name,
                  registrationNumber: data.registration_number,
                  email: data.email,
                  phone: data.phone || "",
                  dateOfBirth: data.date_of_birth ? new Date(data.date_of_birth).toISOString().split('T')[0] : "",
                  address: data.address || "",
                  photo: data.photo_url || null,
               });
            }
        });

      // Fetch exams
      fetch(`http://localhost:5000/api/results/student/${user.id}`)
        .then(res => res.json())
        .then(data => {
            if (Array.isArray(data)) setExamHistory(data);
        })
        .catch(console.error);
    }
  }, []);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setProfileData({ ...profileData, photo: base64String });
        
        // Save immediately
        if (userContext) {
           fetch(`http://localhost:5000/api/users/${userContext.id}/profile`, {
             method: 'PUT',
             headers: { 'Content-Type': 'application/json' },
             body: JSON.stringify({ phone: profileData.phone, address: profileData.address, photo_url: base64String })
           }).catch(console.error);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async () => {
    if (!userContext) return;
    try {
      const res = await fetch(`http://localhost:5000/api/users/${userContext.id}/profile`, {
         method: 'PUT',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ phone: profileData.phone, address: profileData.address, photo_url: profileData.photo })
      });
      if (res.ok) {
         setIsEditing(false);
         alert("Profile updated successfully!");
      } else {
         alert("Failed to update profile.");
      }
    } catch (e) {
      console.error(e);
      alert("Network error.");
    }
  };

  const handleChangePassword = async () => {
    if (!userContext) return;
    const currentPass = prompt("Enter current password:");
    if (!currentPass) return;
    const newPass = prompt("Enter new password:");
    if (!newPass) return;
    
    try {
      const res = await fetch(`http://localhost:5000/api/users/${userContext.id}/password`, {
         method: 'PUT',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ currentPassword: currentPass, newPassword: newPass })
      });
      const data = await res.json();
      if (res.ok) {
         alert("Password changed successfully!");
      } else {
         alert("Error: " + data.error);
      }
    } catch (e) { alert("Network error"); }
  };

  const handleDeactivate = async () => {
    if (!userContext) return;
    if (window.confirm("Are you sure you want to deactivate your account? This action cannot be undone and you will lose access to all exams!")) {
       try {
         const res = await fetch(`http://localhost:5000/api/users/${userContext.id}`, { method: 'DELETE' });
         if (res.ok) {
            alert("Account deactivated. Logging out.");
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            navigate("/");
         }
       } catch (e) { alert("Network error"); }
    }
  };

  return (
    <div className="flex h-screen bg-[#F5F7FA]">
      <SidebarNav userType="student" onLogout={() => navigate("/")} />

      <main className="flex-1 ml-64 overflow-auto">
        {/* Header */}
        <header className="bg-white border-b px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">
                 {activeTab === "#results" ? "Results & History" : "My Profile"}
              </h1>
              <p className="text-gray-600 mt-1">
                 {activeTab === "#results" ? "View your past examination scores" : "Manage your account information"}
              </p>
            </div>
            {activeTab !== "#results" && (
              isEditing ? (
                <div className="flex gap-2">
                  <Button onClick={() => setIsEditing(false)} variant="outline">
                    <X className="w-4 h-4 mr-2" /> Cancel
                  </Button>
                  <Button onClick={handleSaveProfile} className="bg-[#2E7D32] hover:bg-[#2E7D32]/90">
                    <Save className="w-4 h-4 mr-2" /> Save Changes
                  </Button>
                </div>
              ) : (
                <Button onClick={() => setIsEditing(true)} variant="outline">
                  Edit Information
                </Button>
              )
            )}
          </div>
        </header>

        <div className="p-8 space-y-6">
          {activeTab !== "#results" && (
          <>
          {/* Profile Card */}
          <Card className="p-6">
            <div className="flex items-start gap-6">
              {/* Photo Section */}
              <div className="flex flex-col items-center gap-3">
                <div className="w-32 h-32 bg-gray-200 rounded-lg flex items-center justify-center overflow-hidden">
                  {profileData.photo ? (
                    <img src={profileData.photo} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-16 h-16 text-gray-400" />
                  )}
                </div>
                <Label htmlFor="photo-upload" className="cursor-pointer w-full">
                  <div className="flex items-center justify-center w-full px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">
                    <Camera className="w-4 h-4 mr-2" />
                    Upload Photo
                  </div>
                  <input
                    id="photo-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handlePhotoUpload}
                  />
                </Label>
              </div>

              {/* Basic Info */}
              <div className="flex-1 grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="name"
                      value={profileData.name}
                      readOnly
                      className="pl-10 bg-gray-50"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reg">Registration Number</Label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="reg"
                      value={profileData.registrationNumber}
                      readOnly
                      className="pl-10 bg-gray-50"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="email"
                      value={profileData.email}
                      readOnly
                      className="pl-10 bg-gray-50"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="phone"
                      value={profileData.phone}
                      onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                      readOnly={!isEditing}
                      className={`pl-10 ${!isEditing ? "bg-gray-50 focus-visible:ring-0" : ""}`}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dob">Date of Birth</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="dob"
                      value={profileData.dateOfBirth}
                      readOnly
                      className="pl-10 bg-gray-50"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="address"
                      value={profileData.address}
                      onChange={(e) => setProfileData({...profileData, address: e.target.value})}
                      readOnly={!isEditing}
                      className={`pl-10 ${!isEditing ? "bg-gray-50 focus-visible:ring-0" : ""}`}
                    />
                  </div>
                </div>
              </div>
            </div>
          </Card>
          </>
          )}

          {/* Exam History */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Award className="w-5 h-5" />
              Examination History
            </h3>
            <div className="space-y-3">
              {examHistory.length === 0 ? <p className="text-sm text-gray-500">No examination history found.</p> : null}
              {examHistory.map((exam) => (
                <div key={exam.id} className="p-4 bg-gray-50 rounded border">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h4 className="font-semibold text-gray-900">{exam.examName}</h4>
                      <p className="text-sm text-gray-600">{new Date(exam.examDate).toLocaleDateString()}</p>
                    </div>
                    <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                      Completed
                    </Badge>
                  </div>
                  <div className="flex items-center gap-6 text-sm">
                    <div>
                      <span className="text-gray-600">Score: </span>
                      <span className="font-semibold text-gray-900">{exam.score}/100</span>
                    </div>
                    <Button
                      variant="link"
                      size="sm"
                      className="ml-auto p-0 h-auto"
                      onClick={() => navigate(`/results/${exam.exam_id}`)}
                    >
                      View Details →
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {activeTab !== "#results" && (
          <>
          {/* Account Settings */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Account Settings</h3>
            <div className="space-y-3">
              <Button variant="outline" className="w-full justify-start" onClick={handleChangePassword}>
                Change Password
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => setIsEditing(true)}>
                Update Contact Information
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => navigate("/dashboard")}>
                View Pending Exams
              </Button>
              <Button variant="outline" className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50" onClick={handleDeactivate}>
                Deactivate Account
              </Button>
            </div>
          </Card>

          {/* Information Box */}
          <div className="bg-blue-50 border border-blue-200 rounded p-4">
            <p className="text-sm text-gray-700">
              <strong>Note:</strong> Some information cannot be edited online. For any changes to
              your name, date of birth, or registration number, please contact the examination
              authority.
            </p>
            <p className="text-sm text-gray-600 mt-2">
              Contact: support@gate.ac.in | Helpline: 1800-XXX-XXXX
            </p>
          </div>
          </>
          )}
        </div>
      </main>
    </div>
  );
}
