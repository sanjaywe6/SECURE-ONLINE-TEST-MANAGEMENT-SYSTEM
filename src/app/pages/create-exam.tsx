import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { SidebarNav } from "../components/sidebar-nav";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "../components/ui/radio-group";
import {
  Upload,
  FileText,
  PlusCircle,
  Trash2,
  Calendar,
  Clock,
  Save,
} from "lucide-react";

interface MCQOption {
  text: string;
  isCorrect: boolean;
}

interface Question {
  id: number;
  type: "mcq" | "numerical";
  text: string;
  marks: number;
  options?: MCQOption[];
  correctAnswer?: string;
}

export default function CreateExam() {
  const navigate = useNavigate();
  const [examTitle, setExamTitle] = useState("");
  const [duration, setDuration] = useState("");
  const [totalMarks, setTotalMarks] = useState("");
  const [examDate, setExamDate] = useState("");
  const [examTime, setExamTime] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);

  // New question form state
  const [questionType, setQuestionType] = useState<"mcq" | "numerical">("mcq");
  const [questionText, setQuestionText] = useState("");
  const [questionMarks, setQuestionMarks] = useState("");
  const [mcqOptions, setMcqOptions] = useState<MCQOption[]>([
    { text: "", isCorrect: false },
    { text: "", isCorrect: false },
    { text: "", isCorrect: false },
    { text: "", isCorrect: false },
  ]);
  const [numericalAnswer, setNumericalAnswer] = useState("");

  const handleAddQuestion = () => {
    if (!questionText || !questionMarks) return;

    const newQuestion: Question = {
      id: Date.now(), // Generate unique temp ID
      type: questionType,
      text: questionText,
      marks: parseInt(questionMarks),
      ...(questionType === "mcq"
        ? { options: [...mcqOptions] }
        : { correctAnswer: numericalAnswer }),
    };

    setQuestions([...questions, newQuestion]);

    // Reset form
    setQuestionText("");
    setQuestionMarks("");
    setMcqOptions([
      { text: "", isCorrect: false },
      { text: "", isCorrect: false },
      { text: "", isCorrect: false },
      { text: "", isCorrect: false },
    ]);
    setNumericalAnswer("");
  };

  const handleDeleteQuestion = (id: number) => {
    setQuestions(questions.filter((q) => q.id !== id));
  };

  const updateMCQOption = (index: number, text: string) => {
    const updated = [...mcqOptions];
    updated[index].text = text;
    setMcqOptions(updated);
  };

  const setCorrectOption = (index: number) => {
    const updated = mcqOptions.map((opt, i) => ({
      ...opt,
      isCorrect: i === index,
    }));
    setMcqOptions(updated);
  };

  const parseCSVLine = (text: string) => {
    const result = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
        if (inQuotes) {
            if (text[i] === '"') {
                if (text[i + 1] === '"') { current += '"'; i++; } // Escaped quote
                else inQuotes = false; // End of quote
            } else { current += text[i]; }
        } else {
            if (text[i] === '"') { inQuotes = true; }
            else if (text[i] === ',') { result.push(current); current = ''; }
            else { current += text[i]; }
        }
    }
    result.push(current);
    return result;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      alert("Please upload a CSV file");
      return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      const lines = text.split('\n');
      const parsedQuestions: Question[] = [];

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const row = parseCSVLine(line);
        if (row.length < 2) continue;

        const type = row[0].trim().toLowerCase();
        if (type !== 'mcq' && type !== 'numerical') continue;

        const qText = row[1].trim();
        let marks = 1;
        let correctAnswer = "";
        let options: MCQOption[] | undefined = undefined;

        if (type === 'mcq' && row.length >= 7) {
          correctAnswer = row[6].trim();
          options = [
            { text: row[2].trim(), isCorrect: correctAnswer === 'A' },
            { text: row[3].trim(), isCorrect: correctAnswer === 'B' },
            { text: row[4].trim(), isCorrect: correctAnswer === 'C' },
            { text: row[5].trim(), isCorrect: correctAnswer === 'D' },
          ];
          if (row.length >= 8 && row[7].trim()) marks = parseFloat(row[7].trim()) || 1;
        } else if (type === 'numerical' && row.length >= 3) {
          correctAnswer = row[2].trim();
          if (row.length >= 4 && row[3].trim()) marks = parseFloat(row[3].trim()) || 1;
        }

        parsedQuestions.push({
          id: Date.now() + i, // Temp unique ID
          type: type as 'mcq' | 'numerical',
          text: qText,
          marks: marks,
          options,
          correctAnswer
        });
      }

      if (parsedQuestions.length > 0) {
        setQuestions([...questions, ...parsedQuestions]);
        alert(`Successfully parsed and added ${parsedQuestions.length} questions from CSV!`);
      } else {
        alert("No valid questions found in CSV.");
      }
    };
    reader.readAsText(file);
    // Reset file input
    e.target.value = '';
  };

  const handleSaveExam = async () => {
    try {
      if (!examTitle || !examDate || !examTime) {
        alert("Please fill in required fields (Title, Date, Time)");
        return;
      }
      
      const res = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: examTitle,
          date: `${examDate}T${examTime}:00`,
          duration: parseInt(duration) || 180,
          total_marks: parseInt(totalMarks) || 100,
        })
      });
      
      if (res.ok) {
        const created = await res.json();
        
        // Save all attached questions to the backend sequentially
        for (const q of questions) {
          let backendOptions = {};
          let backendCorrect = q.correctAnswer || "";
          
          if (q.type === 'mcq' && q.options) {
             backendOptions = {
                "A": q.options[0]?.text || "",
                "B": q.options[1]?.text || "",
                "C": q.options[2]?.text || "",
                "D": q.options[3]?.text || "",
             };
             const correctIndex = q.options.findIndex(opt => opt.isCorrect);
             if (correctIndex >= 0) {
                 backendCorrect = String.fromCharCode(65 + correctIndex);
             }
          }

          await fetch(`/api/exams/${created.id}/questions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              type: q.type,
              text: q.text,
              marks: q.marks,
              options: backendOptions,
              correct_answer: backendCorrect
            })
          });
        }

        // Navigate to the question manager for this exam
        navigate(`/admin/exams/${created.id}/questions`);
      } else {
        const data = await res.json();
        alert("Error creating exam: " + data.error);
      }
    } catch (e) {
      alert("Network error.");
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F5F7FA]">
      <SidebarNav userType="admin" onLogout={() => navigate("/admin")} />

      <main className="flex-1 ml-64 overflow-auto">
        {/* Header */}
        <header className="bg-white border-b px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Create New Examination</h1>
              <p className="text-gray-600 mt-1">Set up examination details and begin adding questions</p>
            </div>
            <Button
              onClick={handleSaveExam}
              className="bg-[#2E7D32] hover:bg-[#2E7D32]/90"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Exam & {questions.length} Questions
            </Button>
          </div>
        </header>

        <div className="p-8">
          <Tabs defaultValue="details" className="space-y-6">
            <TabsList className="grid w-full max-w-md grid-cols-3">
              <TabsTrigger value="details">Exam Details</TabsTrigger>
              <TabsTrigger value="upload">Upload Questions</TabsTrigger>
              <TabsTrigger value="manual">Add Questions</TabsTrigger>
            </TabsList>

            {/* Exam Details Tab */}
            <TabsContent value="details">
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Basic Information</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="title">Exam Title *</Label>
                    <Input
                      id="title"
                      placeholder="e.g., SECURE ONLINE TEST MANAGEMENT SYSTEM - Computer Science"
                      value={examTitle}
                      onChange={(e) => setExamTitle(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="duration">Duration (minutes) *</Label>
                    <Input
                      id="duration"
                      type="number"
                      placeholder="e.g., 180"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="marks">Total Marks *</Label>
                    <Input
                      id="marks"
                      type="number"
                      placeholder="e.g., 100"
                      value={totalMarks}
                      onChange={(e) => setTotalMarks(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="date">Exam Date *</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input
                        id="date"
                        type="date"
                        className="pl-10"
                        value={examDate}
                        onChange={(e) => setExamDate(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="time">Start Time *</Label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input
                        id="time"
                        type="time"
                        className="pl-10"
                        value={examTime}
                        onChange={(e) => setExamTime(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 space-y-2">
                  <Label htmlFor="instructions">Exam Instructions</Label>
                  <Textarea
                    id="instructions"
                    placeholder="Enter special instructions for the exam..."
                    rows={5}
                  />
                </div>
              </Card>
            </TabsContent>

            {/* Upload Questions Tab */}
            <TabsContent value="upload">
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">
                  Upload Question Paper
                </h3>

                <div className="space-y-6">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-[#0B3D91] transition-colors cursor-pointer relative">
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-900 font-medium mb-2">
                      Upload CSV File
                    </p>
                    <p className="text-sm text-gray-600 mb-4">
                      Click to browse or drag and drop your CSV file here to add questions to this exam.
                    </p>
                    <Label htmlFor="csv-upload" className="cursor-pointer inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2">
                      Choose CSV File
                      <input 
                        id="csv-upload" 
                        type="file" 
                        accept=".csv" 
                        className="hidden" 
                        onChange={handleFileUpload}
                      />
                    </Label>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded p-4">
                    <h4 className="font-semibold text-gray-900 mb-2">CSV Format Guidelines:</h4>
                    <ul className="text-sm text-gray-700 space-y-1 list-disc list-inside">
                      <li>Column 1: Question Type (MCQ/Numerical)</li>
                      <li>Column 2: Question Text</li>
                      <li>Column 3-6: Options (for MCQ)</li>
                      <li>Column 7: Correct Answer (A, B, C, D, or value)</li>
                      <li>Column 8: Marks</li>
                    </ul>
                  </div>

                  {questions.length > 0 && (
                     <div className="mt-8 bg-green-50 text-green-800 p-4 rounded border border-green-200">
                        <strong>{questions.length} questions</strong> are currently queued to be saved with this exam. Check the "Add Questions" tab to view them.
                     </div>
                  )}
                </div>
              </Card>
            </TabsContent>

            {/* Manual Add Questions Tab */}
            <TabsContent value="manual">
              <div className="grid lg:grid-cols-2 gap-6">
                {/* Question Form */}
                <Card className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-6">Add New Question</h3>

                  <div className="space-y-6">
                    <div className="space-y-2">
                      <Label>Question Type</Label>
                      <RadioGroup value={questionType} onValueChange={(v) => setQuestionType(v as any)}>
                        <div className="flex gap-4">
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="mcq" id="type-mcq" />
                            <Label htmlFor="type-mcq">Multiple Choice (MCQ)</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="numerical" id="type-numerical" />
                            <Label htmlFor="type-numerical">Numerical Answer</Label>
                          </div>
                        </div>
                      </RadioGroup>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="question-text">Question Text *</Label>
                      <Textarea
                        id="question-text"
                        placeholder="Enter the question..."
                        rows={4}
                        value={questionText}
                        onChange={(e) => setQuestionText(e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="marks">Marks *</Label>
                      <Input
                        id="marks"
                        type="number"
                        placeholder="e.g., 2"
                        className="max-w-xs"
                        value={questionMarks}
                        onChange={(e) => setQuestionMarks(e.target.value)}
                      />
                    </div>

                    {questionType === "mcq" && (
                      <div className="space-y-3">
                        <Label>Options (Select the correct answer)</Label>
                        {mcqOptions.map((option, index) => (
                          <div key={index} className="flex gap-2">
                            <Input
                              placeholder={`Option ${String.fromCharCode(65 + index)}`}
                              value={option.text}
                              onChange={(e) => updateMCQOption(index, e.target.value)}
                            />
                            <Button
                              type="button"
                              variant={option.isCorrect ? "default" : "outline"}
                              onClick={() => setCorrectOption(index)}
                              className={option.isCorrect ? "bg-[#2E7D32] hover:bg-[#2E7D32]/90" : ""}
                            >
                              {option.isCorrect ? "Correct" : "Mark Correct"}
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}

                    {questionType === "numerical" && (
                      <div className="space-y-2">
                        <Label htmlFor="numerical">Correct Answer *</Label>
                        <Input
                          id="numerical"
                          type="text"
                          placeholder="Enter the numerical answer"
                          value={numericalAnswer}
                          onChange={(e) => setNumericalAnswer(e.target.value)}
                        />
                      </div>
                    )}

                    <Button
                      onClick={handleAddQuestion}
                      className="w-full bg-[#0B3D91] hover:bg-[#0B3D91]/90"
                    >
                      <PlusCircle className="w-4 h-4 mr-2" />
                      Add Question
                    </Button>
                  </div>
                </Card>

                {/* Questions List */}
                <Card className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-6">
                    Added Questions ({questions.length})
                  </h3>
                  
                  {questions.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                      <p>No questions added yet</p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[600px] overflow-y-auto">
                      {questions.map((question, i) => (
                        <div key={question.id} className="p-4 bg-gray-50 rounded border">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="font-semibold text-gray-900">Q{i + 1}</span>
                                <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">
                                  {question.type.toUpperCase()}
                                </span>
                                <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded">
                                  {question.marks} marks
                                </span>
                              </div>
                              <p className="text-sm text-gray-700">{question.text}</p>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteQuestion(question.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
