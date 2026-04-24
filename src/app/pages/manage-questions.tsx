import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { SidebarNav } from "../components/sidebar-nav";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "../components/ui/radio-group";
import {
  FileText,
  PlusCircle,
  Trash2,
  Save,
  ArrowLeft,
  Edit2,
  Check,
  X,
  Upload
} from "lucide-react";

interface Question {
  id: number;
  type: "mcq" | "numerical";
  text: string;
  marks: number;
  options: any; // Dict format from API
  correct_answer: string;
}

export default function ManageQuestions() {
  const navigate = useNavigate();
  const { examId } = useParams();
  const [examName, setExamName] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  // Form state for adding/editing
  const [editingId, setEditingId] = useState<number | null>(null);
  const [questionType, setQuestionType] = useState<"mcq" | "numerical">("mcq");
  const [questionText, setQuestionText] = useState("");
  const [questionMarks, setQuestionMarks] = useState("2");
  const [mcqOptions, setMcqOptions] = useState<{ [key: string]: string }>({
    "A": "", "B": "", "C": "", "D": ""
  });
  const [correctOption, setCorrectOption] = useState("A");
  const [numericalAnswer, setNumericalAnswer] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
      fetchData();
    } else {
      navigate("/admin");
    }
  }, [examId, navigate]);

  const getAuthHeaders = (isFormData = false) => {
    const token = localStorage.getItem("token");
    const headers: any = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    if (!isFormData) headers["Content-Type"] = "application/json";
    return headers;
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch exam details to get the name
      const examsRes = await fetch("/api/exams", { headers: getAuthHeaders() });
      const exams = await examsRes.json();
      const exam = exams.find((e: any) => e.id.toString() === examId);
      if (exam) setExamName(exam.name);

      const qRes = await fetch(`/api/exams/${examId}/questions`, { headers: getAuthHeaders() });
      const qData = await qRes.json();
      setQuestions(qData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setQuestionText("");
    setQuestionMarks("2");
    setMcqOptions({ "A": "", "B": "", "C": "", "D": "" });
    setCorrectOption("A");
    setNumericalAnswer("");
    setQuestionType("mcq");
  };

  const handleEdit = (q: Question) => {
    setEditingId(q.id);
    setQuestionText(q.text);
    setQuestionMarks(q.marks.toString());
    setQuestionType(q.type);
    if (q.type === "mcq") {
      setMcqOptions(q.options || { "A": "", "B": "", "C": "", "D": "" });
      setCorrectOption(q.correct_answer);
    } else {
      setNumericalAnswer(q.correct_answer);
    }
  };

  const handleSave = async () => {
    if (!questionText) return;

    const payload = {
      text: questionText,
      type: questionType,
      marks: parseFloat(questionMarks),
      options: questionType === "mcq" ? mcqOptions : {},
      correct_answer: questionType === "mcq" ? correctOption : numericalAnswer,
    };

    try {
      let res;
      if (editingId) {
        res = await fetch(`/api/questions/${editingId}`, {
          method: "PUT",
          headers: getAuthHeaders(),
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch(`/api/exams/${examId}/questions`, {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify(payload),
        });
      }

      if (res.ok) {
        resetForm();
        fetchData();
      } else {
        const error = await res.json();
        alert(error.error || "Failed to save question");
      }
    } catch (err) {
      alert("Network error");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this question?")) return;
    try {
      const res = await fetch(`/api/questions/${id}`, { 
        method: "DELETE",
        headers: getAuthHeaders() 
      });
      if (res.ok) fetchData();
    } catch (err) {
      alert("Network error");
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      alert("Please upload a CSV file");
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    try {
      const res = await fetch(`/api/exams/${examId}/upload_questions`, {
        method: "POST",
        headers: getAuthHeaders(true),
        body: formData,
      });
      
      if (res.ok) {
        const data = await res.json();
        alert(data.message);
        fetchData();
      } else {
        const error = await res.json();
        alert("Upload failed: " + (error.error || "Unknown error"));
      }
    } catch (err) {
      alert("Network error during upload");
    } finally {
      setUploading(false);
      // Reset input
      e.target.value = '';
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F5F7FA]">
      <SidebarNav userType="admin" onLogout={() => navigate("/admin")} user={user} />

      <main className="flex-1 ml-64 overflow-auto">
        <header className="bg-white border-b px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={() => navigate("/admin/dashboard")}>
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-semibold text-gray-900">Manage Questions</h1>
                <p className="text-gray-600 mt-1">{examName}</p>
              </div>
            </div>
            <Button
              onClick={() => navigate("/admin/dashboard")}
              className="bg-[#2E7D32] hover:bg-[#2E7D32]/90"
            >
              <Check className="w-4 h-4 mr-2" />
              Finish Editing
            </Button>
          </div>
        </header>

        <div className="p-8">
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Form Section */}
            <div className="space-y-6">
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">
                  {editingId ? "Edit Question" : "Add New Question"}
                </h3>

                {/* CSV Upload Section - Only show when not editing */}
                {!editingId && (
                  <div className="mb-8 p-4 border border-dashed border-gray-300 rounded-lg bg-gray-50">
                    <div className="flex flex-col items-center justify-center text-center">
                      <Upload className="w-8 h-8 text-gray-400 mb-2" />
                      <h4 className="font-medium text-gray-900 mb-1">Bulk Upload Questions</h4>
                      <p className="text-xs text-gray-500 mb-4">
                        Format: Type (MCQ/Numerical), Text, OptionA, OptionB, OptionC, OptionD, CorrectAns, Marks
                      </p>
                      <Label htmlFor="csv-upload" className={`cursor-pointer inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                        {uploading ? 'Uploading...' : 'Choose CSV File'}
                        <input 
                          id="csv-upload" 
                          type="file" 
                          accept=".csv" 
                          className="hidden" 
                          onChange={handleFileUpload}
                          disabled={uploading}
                        />
                      </Label>
                    </div>
                  </div>
                )}
                
                {/* Manual Entry Divider */}
                {!editingId && (
                  <div className="relative mb-6">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-gray-200" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-white px-2 text-gray-500">Or add manually</span>
                    </div>
                  </div>
                )}

                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label>Question Type</Label>
                    <RadioGroup value={questionType} onValueChange={(v) => setQuestionType(v as any)}>
                      <div className="flex gap-4">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="mcq" id="type-mcq" />
                          <Label htmlFor="type-mcq">MCQ</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="numerical" id="type-numerical" />
                          <Label htmlFor="type-numerical">Numerical</Label>
                        </div>
                      </div>
                    </RadioGroup>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="q-text">Question Text</Label>
                    <Textarea
                      id="q-text"
                      placeholder="Enter question text..."
                      rows={4}
                      value={questionText}
                      onChange={(e) => setQuestionText(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="q-marks">Marks</Label>
                    <Input
                      id="q-marks"
                      type="number"
                      value={questionMarks}
                      onChange={(e) => setQuestionMarks(e.target.value)}
                      className="max-w-[100px]"
                    />
                  </div>

                  {questionType === "mcq" ? (
                    <div className="space-y-4">
                      <Label>Options</Label>
                      {["A", "B", "C", "D"].map((key) => (
                        <div key={key} className="flex items-center gap-3">
                          <div
                            onClick={() => setCorrectOption(key)}
                            className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer border-2 transition-all ${
                              correctOption === key
                                ? "bg-green-600 border-green-600 text-white"
                                : "border-gray-200 text-gray-400 hover:border-gray-300"
                            }`}
                          >
                            {key}
                          </div>
                          <Input
                            placeholder={`Option ${key}`}
                            value={mcqOptions[key] || ""}
                            onChange={(e) => setMcqOptions({ ...mcqOptions, [key]: e.target.value })}
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Label htmlFor="q-ans">Correct Numerical Answer</Label>
                      <Input
                        id="q-ans"
                        placeholder="e.g., 42"
                        value={numericalAnswer}
                        onChange={(e) => setNumericalAnswer(e.target.value)}
                      />
                    </div>
                  )}

                  <div className="flex gap-3">
                    <Button onClick={handleSave} className="flex-1 bg-[#0B3D91] hover:bg-[#0B3D91]/90">
                      <Save className="w-4 h-4 mr-2" />
                      {editingId ? "Update Question" : "Add Question"}
                    </Button>
                    {editingId && (
                      <Button variant="outline" onClick={resetForm}>
                        Cancel
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            </div>

            {/* List Section */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-gray-400" />
                Current Questions ({questions.length})
              </h3>

              {loading ? (
                <div className="text-center py-12 text-gray-500">Loading questions...</div>
              ) : questions.length === 0 ? (
                <Card className="p-12 text-center text-gray-500 border-dashed">
                  No questions added yet.
                </Card>
              ) : (
                <div className="space-y-3 max-h-[calc(100vh-280px)] overflow-y-auto pr-2">
                  {questions.map((q, idx) => (
                    <Card key={q.id} className={`p-4 transition-all ${editingId === q.id ? 'ring-2 ring-blue-500 border-transparent' : ''}`}>
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-bold text-[#0B3D91]">Q{idx + 1}</span>
                            <span className="text-xs font-medium px-2 py-0.5 rounded bg-gray-100 text-gray-600 uppercase">
                              {q.type}
                            </span>
                            <span className="text-xs font-medium px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                              {q.marks} Marks
                            </span>
                          </div>
                          <p className="text-gray-800 text-sm line-clamp-3">{q.text}</p>
                          {q.type === "mcq" && (
                            <div className="mt-2 grid grid-cols-2 gap-1">
                              {Object.entries(q.options || {}).map(([k, v]: [string, any]) => (
                                <div key={k} className={`text-xs p-1 rounded ${q.correct_answer === k ? 'bg-green-50 text-green-700 font-medium' : 'text-gray-500'}`}>
                                  {k}. {v}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col gap-2">
                          <Button variant="ghost" size="sm" onClick={() => handleEdit(q)}>
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => handleDelete(q.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
