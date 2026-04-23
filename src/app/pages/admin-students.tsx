import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Shield, Search, Filter, Download, Mail, Ban, Plus } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card } from "../components/ui/card";
import { SidebarNav } from "../components/sidebar-nav";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { Badge } from "../components/ui/badge";

export default function AdminStudents() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const [students, setStudents] = useState<any[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newStudent, setNewStudent] = useState({ name: "", email: "", reg: "", password: "" });

  const loadStudents = () => {
    fetch("http://localhost:5000/api/students")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setStudents(data);
        }
      })
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newStudent),
      });
      if (res.ok) {
        alert("Student added successfully!");
        setShowAddForm(false);
        setNewStudent({ name: "", email: "", reg: "", password: "" });
        loadStudents();
      } else {
        const data = await res.json();
        alert("Failed: " + data.error);
      }
    } catch(err) {
      alert("Network error.");
    }
  };

  const handleLogout = () => {
    navigate("/admin");
  };

  return (
    <div className="flex min-h-screen bg-[#F5F7FA]">
      <SidebarNav userType="admin" onLogout={handleLogout} />

      <div className="flex-1 ml-64">
        {/* Header */}
        <header className="bg-white border-b py-4 px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Student List</h1>
              <p className="text-gray-600 mt-1">
                Manage and monitor registered students
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                className="border-[#0B3D91] text-[#0B3D91]"
              >
                <Download className="w-4 h-4 mr-2" />
                Export Data
              </Button>
              <Button
                onClick={() => setShowAddForm(!showAddForm)}
                className="bg-[#0B3D91] hover:bg-[#0B3D91]/90"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Student
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="p-8">
          {showAddForm && (
            <Card className="p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">Add New Student</h2>
              <form onSubmit={handleAddStudent} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="text-sm">Full Name</label>
                  <Input value={newStudent.name} onChange={e => setNewStudent({...newStudent, name: e.target.value})} required />
                </div>
                <div>
                  <label className="text-sm">Reg Number</label>
                  <Input value={newStudent.reg} onChange={e => setNewStudent({...newStudent, reg: e.target.value})} required />
                </div>
                <div>
                  <label className="text-sm">Email</label>
                  <Input type="email" value={newStudent.email} onChange={e => setNewStudent({...newStudent, email: e.target.value})} required />
                </div>
                <div>
                  <label className="text-sm">Password</label>
                  <Input type="password" value={newStudent.password} onChange={e => setNewStudent({...newStudent, password: e.target.value})} required />
                </div>
                <div className="md:col-span-2 lg:col-span-4 flex justify-end gap-2 mt-2">
                  <Button variant="outline" type="button" onClick={() => setShowAddForm(false)}>Cancel</Button>
                  <Button type="submit" className="bg-[#2E7D32]">Save Student</Button>
                </div>
              </form>
            </Card>
          )}
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Students</p>
                  <p className="text-3xl font-semibold mt-2">{students.length}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Shield className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Active Today</p>
                  <p className="text-3xl font-semibold mt-2">342</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <Shield className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">New This Week</p>
                  <p className="text-3xl font-semibold mt-2">89</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <Shield className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Inactive</p>
                  <p className="text-3xl font-semibold mt-2">156</p>
                </div>
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                  <Shield className="w-6 h-6 text-red-600" />
                </div>
              </div>
            </Card>
          </div>

          {/* Search and Filter */}
          <Card className="p-6 mb-6">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="Search by name, registration number, or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button variant="outline">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
            </div>
          </Card>

          {/* Students Table */}
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student Name</TableHead>
                  <TableHead>Registration No.</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Exams Attempted</TableHead>
                  <TableHead>Last Active</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium">{student.name}</TableCell>
                    <TableCell>{student.reg}</TableCell>
                    <TableCell>{student.email}</TableCell>
                    <TableCell>{student.examsAttempted || 0}</TableCell>
                    <TableCell>{student.lastActive || "Just now"}</TableCell>
                    <TableCell>
                      <Badge
                        variant={student.status === "active" ? "default" : "secondary"}
                        className={
                          student.status === "active"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-700"
                        }
                      >
                        {student.status === "active" ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="sm">
                          <Mail className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          View
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-600">
                          <Ban className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </main>
      </div>
    </div>
  );
}