import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ExamTimer } from "../components/exam-timer";
import {
  QuestionNavigator,
  QuestionStatus,
} from "../components/question-navigator";
import { Button } from "../components/ui/button";
import { RadioGroup, RadioGroupItem } from "../components/ui/radio-group";
import { Label } from "../components/ui/label";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import {
  Shield,
  Maximize,
  CheckCircle,
  Camera,
  Wifi,
  AlertTriangle,
  Save,
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../components/ui/dialog";

interface Question {
  id: number;
  type: "mcq" | "numerical";
  text: string;
  options?: string[];  // always a string[] after normalization
  answer?: string;
  status: QuestionStatus;
}

export default function ExamInterface() {
  const navigate = useNavigate();
  const { examId } = useParams();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<number | null>(null);
  const [showWarning, setShowWarning] = useState(false);
  const [warningMessage, setWarningMessage] = useState("");
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState<"saving" | "saved">("saved");
  const [student, setStudent] = useState<any>(null);
  const [examName, setExamName] = useState("Loading...");
  const [durationMinutes, setDurationMinutes] = useState(180);
  const [questions, setQuestions] = useState<Question[]>([]);

  useEffect(() => {
    const user = localStorage.getItem("user");
    if (user) {
      setStudent(JSON.parse(user));
    }

    fetch("/api/exams")
      .then(res => res.json())
      .then(data => {
         const found = data.find((e: any) => e.id.toString() === examId);
         if (found) {
           setExamName(found.name);
           setDurationMinutes(found.duration || 180);
         }
      })
      .catch(console.error);

    if (examId) {
      fetch(`/api/exams/${examId}/questions`)
        .then(res => res.json())
        .then(data => {
           if (Array.isArray(data) && data.length > 0) {
             // Normalize options: API returns dict {"A": "...", "B": "..."}, convert to string[]
             const normalized = data.map((q: any) => ({
               ...q,
               options: q.options && typeof q.options === "object" && !Array.isArray(q.options)
                 ? Object.values(q.options) as string[]
                 : Array.isArray(q.options) ? q.options : [],
               status: "not-visited" as QuestionStatus,
             }));
             setQuestions(normalized);
             setCurrentQuestion(normalized[0].id);
           }
        })
        .catch(console.error);
    }
  }, [examId]);

  const [selectedAnswer, setSelectedAnswer] = useState<string>("");
  useEffect(() => {
    // Request fullscreen on mount
    enterFullscreen();

    // Detect tab switch
    const handleVisibilityChange = () => {
      if (document.hidden) {
        triggerWarning(
          "Warning: Switching tabs is not allowed. This activity is being monitored and recorded."
        );
      }
    };

    // Detect right click
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      triggerWarning("Right click is disabled during examination.");
    };

    // Detect copy/paste
    const handleCopyPaste = (e: ClipboardEvent) => {
      e.preventDefault();
      triggerWarning("Copy/Paste operations are disabled during examination.");
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("copy", handleCopyPaste);
    document.addEventListener("paste", handleCopyPaste);
    document.addEventListener("cut", handleCopyPaste);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("copy", handleCopyPaste);
      document.addEventListener("paste", handleCopyPaste);
      document.addEventListener("cut", handleCopyPaste);
      exitFullscreen();
    };
  }, []);

  useEffect(() => {
    // Update current question status to not-answered if visited
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === currentQuestion && q.status === "not-visited"
          ? { ...q, status: "not-answered" }
          : q
      )
    );

    // Load saved answer if exists
    const current = questions.find((q) => q.id === currentQuestion);
    setSelectedAnswer(current?.answer || "");
  }, [currentQuestion, questions]);

  const enterFullscreen = () => {
    const elem = document.documentElement;
    if (elem.requestFullscreen) {
      elem.requestFullscreen().catch(() => {
        setIsFullscreen(false);
      });
      setIsFullscreen(true);
    }
  };

  const exitFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const triggerWarning = (message: string) => {
    setWarningMessage(message);
    setShowWarning(true);
  };

  const handleSaveAndNext = () => {
    if (selectedAnswer) {
      setQuestions((prev) =>
        prev.map((q) =>
          q.id === currentQuestion
            ? { ...q, answer: selectedAnswer, status: "answered" }
            : q
        )
      );
      autoSave();
    }
    const currentIndex = questions.findIndex(q => q.id === currentQuestion);
    if (currentIndex < questions.length - 1) {
      setCurrentQuestion(questions[currentIndex + 1].id);
    }
  };

  const handleMarkForReview = () => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === currentQuestion ? { ...q, status: "marked", answer: selectedAnswer } : q
      )
    );
    autoSave();
    const currentIndex = questions.findIndex(q => q.id === currentQuestion);
    if (currentIndex < questions.length - 1) {
      setCurrentQuestion(questions[currentIndex + 1].id);
    }
  };

  const handleClearResponse = () => {
    setSelectedAnswer("");
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === currentQuestion ? { ...q, answer: "", status: "not-answered" } : q
      )
    );
  };

  const handlePrevious = () => {
    const currentIndex = questions.findIndex(q => q.id === currentQuestion);
    if (currentIndex > 0) {
      setCurrentQuestion(questions[currentIndex - 1].id);
    }
  };

  const autoSave = () => {
    setAutoSaveStatus("saving");
    setTimeout(() => {
      setAutoSaveStatus("saved");
    }, 500);
  };

  const handleSubmitExam = () => {
    setShowSubmitDialog(true);
  };

  const confirmSubmit = async () => {
    exitFullscreen();
    try {
      const answeredCount = questions.filter((q) => q.status === "answered").length;
      const score = answeredCount * 2; // dummy calculation
      
      const student_id = student?.id;
      if (student_id) {
        await fetch("/api/results", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            exam_id: examId,
            student_id,
            score
          })
        });
      }
    } catch(err) {
      console.error(err);
    }
    navigate(`/results/${examId}`);
  };

  const currentIndex = questions.findIndex(q => q.id === currentQuestion);
  const currentQuestionData = questions[currentIndex];

  return (
    <div className="h-screen flex flex-col bg-white">
      {/* Header */}
      <header className="bg-[#0B3D91] text-white px-6 py-2 flex items-center justify-between border-b-[4px] border-[#2E7D32]">
        <div className="flex items-center gap-4">
          <Shield className="w-7 h-7" />
          <div className="text-sm">
            <h1 className="text-lg font-semibold tracking-wide">SECURE ONLINE TEST MANAGEMENT SYSTEM - {examName}</h1>
            <p className="text-xs text-blue-100 mt-0.5">{student ? `${student.name} (${student.reg})` : 'Student'}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <ExamTimer durationMinutes={durationMinutes} onTimeUp={confirmSubmit} />

          <div className="flex items-center gap-3 text-sm">
            <div className="flex items-center gap-1.5">
              {isFullscreen ? (
                <Maximize className="w-4 h-4 text-green-400" />
              ) : (
                <Maximize className="w-4 h-4 text-red-400" />
              )}
              <span className="text-xs">
                {isFullscreen ? "Fullscreen Active" : "Not Fullscreen"}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-green-400" />
              <span className="text-xs">Webcam ON</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Wifi className="w-4 h-4 text-green-400" />
              <span className="text-xs">Connected</span>
            </div>
            <div className="flex items-center gap-1.5">
              {autoSaveStatus === "saved" ? (
                <CheckCircle className="w-4 h-4 text-green-400" />
              ) : (
                <Save className="w-4 h-4 text-yellow-400 animate-pulse" />
              )}
              <span className="text-xs">
                {autoSaveStatus === "saved" ? "Auto-saved" : "Saving..."}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Main Question Area */}
        <div className="flex-1 flex flex-col">
          {/* Question Header */}
          <div className="bg-white border-b px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="text-sm px-3 py-1 font-medium bg-white text-gray-900 border-gray-300">
                Question {currentIndex + 1} of {questions.length}
              </Badge>
              {currentQuestionData?.type === "mcq" && (
                <Badge className="bg-blue-50 text-blue-600 border-transparent hover:bg-blue-50 font-normal shadow-none">
                  Multiple Choice
                </Badge>
              )}
              {currentQuestionData?.type === "numerical" && (
                <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100">
                  Numerical Answer
                </Badge>
              )}
            </div>
            <div className="text-sm text-gray-600">Marks: 2</div>
          </div>

          {/* Question Content */}
          <div className="flex-1 overflow-auto p-6">
            <div className="max-w-3xl">
              <div className="mb-6">
                <h3 className="text-lg text-gray-900 leading-relaxed">
                  {currentQuestionData?.text}
                </h3>
              </div>

              {/* MCQ Options */}
              {currentQuestionData?.type === "mcq" && currentQuestionData.options && (
                <RadioGroup value={selectedAnswer} onValueChange={setSelectedAnswer}>
                  <div className="space-y-3">
                    {currentQuestionData.options.map((option, index) => (
                      <div
                        key={index}
                        className={`flex items-center space-x-3 p-4 rounded border-2 transition-all cursor-pointer ${
                          selectedAnswer === option
                            ? "border-[#0B3D91] bg-blue-50"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <RadioGroupItem value={option} id={`option-${index}`} />
                        <Label
                          htmlFor={`option-${index}`}
                          className="flex-1 cursor-pointer font-normal"
                        >
                          <span className="font-semibold mr-2">
                            {String.fromCharCode(65 + index)}.
                          </span>
                          {option}
                        </Label>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
              )}

              {/* Numerical Input */}
              {currentQuestionData?.type === "numerical" && (
                <div className="space-y-3">
                  <Label htmlFor="numerical-answer">Enter your answer:</Label>
                  <Input
                    id="numerical-answer"
                    type="text"
                    placeholder="Enter numerical value"
                    value={selectedAnswer}
                    onChange={(e) => setSelectedAnswer(e.target.value)}
                    className="max-w-xs text-lg"
                  />
                  <p className="text-sm text-gray-600">
                    Enter the answer as a number (e.g., 45 or 3.14)
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Controls */}
          <div className="border-t bg-white px-6 py-4 flex items-center justify-between shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
            <div className="flex gap-3">
              <Button
                onClick={handlePrevious}
                variant="outline"
                className="bg-gray-50"
                disabled={currentIndex === 0}
              >
                Previous
              </Button>
              <Button onClick={handleSaveAndNext} className="bg-[#2E7D32] hover:bg-[#2E7D32]/90 text-white font-medium">
                Save & Next
              </Button>
              <Button
                onClick={handleMarkForReview}
                className="bg-[#7B1FA2] hover:bg-[#7B1FA2]/90 text-white font-medium"
              >
                Mark for Review
              </Button>
              <Button onClick={handleClearResponse} variant="outline" className="font-medium bg-white">
                Clear Response
              </Button>
            </div>

            <Button onClick={handleSubmitExam} className="bg-[#C62828] hover:bg-[#C62828]/90">
              Submit Exam
            </Button>
          </div>
        </div>

        {/* Question Navigator Sidebar */}
        <div className="w-96 border-l bg-white">
          <QuestionNavigator
            questions={questions}
            currentQuestion={currentQuestion}
            onQuestionSelect={setCurrentQuestion}
          />
        </div>
      </div>

      {/* Warning Dialog */}
      <Dialog open={showWarning} onOpenChange={setShowWarning}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-8 h-8 text-[#F9A825]" />
              <DialogTitle className="text-xl">Warning</DialogTitle>
            </div>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-gray-700">{warningMessage}</p>
            <p className="text-sm text-red-600 font-medium">
              Multiple violations will result in automatic submission of your examination.
            </p>
            <Button
              onClick={() => setShowWarning(false)}
              className="w-full bg-[#0B3D91] hover:bg-[#0B3D91]/90"
            >
              I Understand
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Submit Confirmation Dialog */}
      <Dialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl">Submit Examination?</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-gray-700">
              Are you sure you want to submit your examination? You will not be able to make any
              changes after submission.
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded p-4 text-sm">
              <p className="font-semibold text-gray-900 mb-2">Summary:</p>
              <div className="space-y-1">
                <p>
                  Answered:{" "}
                  <span className="font-semibold">
                    {questions.filter((q) => q.status === "answered").length}
                  </span>
                </p>
                <p>
                  Not Answered:{" "}
                  <span className="font-semibold">
                    {questions.filter((q) => q.status === "not-answered").length}
                  </span>
                </p>
                <p>
                  Marked for Review:{" "}
                  <span className="font-semibold">
                    {questions.filter((q) => q.status === "marked").length}
                  </span>
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={confirmSubmit}
                className="flex-1 bg-[#2E7D32] hover:bg-[#2E7D32]/90"
              >
                Yes, Submit
              </Button>
              <Button
                onClick={() => setShowSubmitDialog(false)}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
