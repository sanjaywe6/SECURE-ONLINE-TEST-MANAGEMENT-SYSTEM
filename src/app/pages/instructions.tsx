import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Shield, AlertTriangle, Clock, FileText, Info } from "lucide-react";
import { Button } from "../components/ui/button";
import { Checkbox } from "../components/ui/checkbox";
import { Card } from "../components/ui/card";

export default function Instructions() {
  const navigate = useNavigate();
  const { examId } = useParams();
  const [agreed, setAgreed] = useState(false);
  const [examName, setExamName] = useState("Loading...");
  const [student, setStudent] = useState<any>(null);
  const [questionCount, setQuestionCount] = useState(0);
  const [totalMarks, setTotalMarks] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const user = localStorage.getItem("user");
    if (user) setStudent(JSON.parse(user));

    fetch("/api/exams")
      .then(res => res.json())
      .then(data => {
         const found = data.find((e: any) => e.id.toString() === examId);
         if (found) {
           setExamName(found.name);
           setTotalMarks(found.total_marks || 0);
           setDuration(found.duration || 180);
         }
      })
      .catch(console.error);

    if (examId) {
      fetch(`/api/exams/${examId}/questions`)
        .then(res => res.json())
        .then(data => {
           if (Array.isArray(data)) {
             setQuestionCount(data.length);
           }
        })
        .catch(console.error);
    }
  }, [examId]);

  const handleStartExam = () => {
    if (agreed) {
      navigate(`/exam/${examId}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      {/* Header */}
      <header className="bg-[#0B3D91] text-white py-4 px-6 shadow-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Shield className="w-8 h-8" />
            <div>
              <h1 className="text-xl font-semibold">SECURE ONLINE TEST MANAGEMENT SYSTEM - {examName}</h1>
              <p className="text-sm opacity-90">Candidate: {student ? `${student.name} (${student.reg})` : "Loading..."}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6">
        <Card className="p-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              Examination Instructions
            </h2>
            <p className="text-gray-600">
              Please read all instructions carefully before starting the examination
            </p>
          </div>

          {/* General Instructions */}
          <section className="mb-6">
            <h3 className="text-lg font-semibold text-[#0B3D91] mb-3 flex items-center gap-2">
              <Info className="w-5 h-5 text-[#0B3D91]" />
              General Instructions
            </h3>
            <div className="space-y-3 text-gray-700">
              <p className="leading-relaxed">
                1. The examination comprises of <strong>{questionCount || "..."} questions</strong> carrying a total of{" "}
                <strong>{totalMarks || "..."} marks</strong>.
              </p>
              <p className="leading-relaxed">
                2. The duration of the examination is <strong>{duration || "..."} minutes</strong>.
              </p>
              <p className="leading-relaxed">
                3. The examination consists of Multiple Choice Questions (MCQ) and Numerical Answer
                Type (NAT) questions.
              </p>
              <p className="leading-relaxed">
                4. Questions will be displayed on the screen in English only.
              </p>
              <p className="leading-relaxed">
                5. Candidates will be able to navigate between questions using the question palette
                or navigation buttons.
              </p>
            </div>
          </section>

          {/* Marking Scheme */}
          <section className="mb-6">
            <h3 className="text-lg font-semibold text-[#2E7D32] mb-3 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#2E7D32]" />
              Marking Scheme
            </h3>
            <div className="bg-green-50 border border-green-200 rounded p-4 space-y-2">
              <p className="text-gray-700">
                <strong>Multiple Choice Questions (MCQ):</strong>
              </p>
              <ul className="list-disc list-inside space-y-1 ml-4 text-gray-700">
                <li>1 mark questions: +1 for correct answer, -0.33 for wrong answer</li>
                <li>2 marks questions: +2 for correct answer, -0.66 for wrong answer</li>
              </ul>
              <p className="text-gray-700 mt-3">
                <strong>Numerical Answer Type (NAT):</strong>
              </p>
              <ul className="list-disc list-inside space-y-1 ml-4 text-gray-700">
                <li>No negative marking for wrong answers</li>
                <li>Marks awarded based on correct numerical range</li>
              </ul>
            </div>
          </section>

          {/* Navigation Instructions */}
          <section className="mb-6">
            <h3 className="text-lg font-semibold text-[#F9A825] mb-3 flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#F9A825]" />
              Question Navigation
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded">
                <div className="w-8 h-8 bg-[#2E7D32] rounded flex items-center justify-center text-white font-semibold">
                  1
                </div>
                <div>
                  <p className="font-medium text-gray-900">Answered</p>
                  <p className="text-sm text-gray-600">You have answered the question</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded">
                <div className="w-8 h-8 bg-[#C62828] rounded flex items-center justify-center text-white font-semibold">
                  2
                </div>
                <div>
                  <p className="font-medium text-gray-900">Not Answered</p>
                  <p className="text-sm text-gray-600">You visited but did not answer</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded">
                <div className="w-8 h-8 bg-[#7B1FA2] rounded flex items-center justify-center text-white font-semibold">
                  3
                </div>
                <div>
                  <p className="font-medium text-gray-900">Marked for Review</p>
                  <p className="text-sm text-gray-600">You marked for later review</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded">
                <div className="w-8 h-8 bg-gray-300 rounded flex items-center justify-center text-gray-700 font-semibold">
                  4
                </div>
                <div>
                  <p className="font-medium text-gray-900">Not Visited</p>
                  <p className="text-sm text-gray-600">You have not visited yet</p>
                </div>
              </div>
            </div>
          </section>

          {/* Anti-Cheating Rules */}
          <section className="mb-6">
            <h3 className="text-lg font-semibold text-[#C62828] mb-3 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-[#C62828]" />
              Anti-Cheating & Monitoring
            </h3>
            <div className="bg-red-50 border border-red-200 rounded p-4 space-y-2">
              <p className="text-gray-700 font-medium">
                ⚠️ The following activities are strictly prohibited and monitored:
              </p>
              <ul className="list-disc list-inside space-y-1 ml-4 text-gray-700">
                <li>Switching tabs or minimizing the exam window</li>
                <li>Opening any other application or browser window</li>
                <li>Using mobile phones or any electronic devices</li>
                <li>Copying, pasting, or using keyboard shortcuts</li>
                <li>Moving away from camera view (webcam monitoring active)</li>
                <li>Communicating with anyone during the examination</li>
              </ul>
              <p className="text-red-700 font-medium mt-3">
                Violation of any rule will result in immediate termination of the examination and
                disqualification.
              </p>
            </div>
          </section>

          {/* Important Points */}
          <section className="mb-6">
            <div className="bg-blue-50 border border-blue-200 rounded p-4 space-y-2">
              <p className="font-semibold text-gray-900">Important Points:</p>
              <ul className="list-disc list-inside space-y-1 ml-4 text-gray-700">
                <li>
                  Once you start the exam, you cannot pause. The timer will continue counting down.
                </li>
                <li>
                  The exam will auto-submit when time expires. Ensure you submit before time runs
                  out.
                </li>
                <li>
                  If internet connection is lost for more than 5 minutes, exam will auto-submit.
                </li>
                <li>You can review and change answers anytime before final submission.</li>
                <li>
                  A warning will appear if you attempt any prohibited activity. Multiple warnings
                  will lead to auto-submission.
                </li>
              </ul>
            </div>
          </section>

          {/* Agreement Checkbox */}
          <div className="border-t pt-6 mt-6">
            <div className="flex items-start gap-3 mb-6">
              <Checkbox
                id="agree"
                checked={agreed}
                onCheckedChange={(checked) => setAgreed(checked as boolean)}
                className="mt-1"
              />
              <label htmlFor="agree" className="text-gray-700 leading-relaxed cursor-pointer">
                I have read and understood all the instructions. I agree to abide by all the rules
                and regulations. I understand that violation of any rule will lead to
                disqualification and cancellation of my examination.
              </label>
            </div>

            <div className="flex gap-4">
              <Button
                onClick={handleStartExam}
                disabled={!agreed}
                className="bg-[#2E7D32] hover:bg-[#2E7D32]/90 disabled:opacity-50 disabled:cursor-not-allowed px-8"
              >
                I am ready, Start Examination
              </Button>
              <Button variant="outline" onClick={() => navigate("/dashboard")}>
                Cancel
              </Button>
            </div>
          </div>
        </Card>
      </main>
    </div>
  );
}
