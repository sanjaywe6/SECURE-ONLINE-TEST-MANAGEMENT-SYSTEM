import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Shield, Award, CheckCircle, XCircle, Download, Home } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";

export default function Results() {
  const navigate = useNavigate();

  const { examId } = useParams();
  const [resultData, setResultData] = useState<any>(null);

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      const user = JSON.parse(userStr);
      fetch(`/api/results/student/${user.id}`)
        .then(res => res.json())
        .then(data => {
            const result = Array.isArray(data) ? data.find((r: any) => r.exam_id === examId) : null;
            if (result) {
              setResultData({
                candidateName: user.name,
                registrationNumber: user.reg,
                examName: result.examName,
                examDate: new Date(result.examDate).toLocaleDateString(),
                totalQuestions: 65,
                attempted: "N/A",
                correct: "N/A",
                incorrect: "N/A",
                notAttempted: "N/A",
                totalMarks: "N/A", // The dummy questions max score can be anything
                obtainedMarks: result.score,
                percentage: "N/A",
                rank: "Pending",
                status: result.score > 0 ? "Pass" : "Fail",
              });
            } else {
               // Fallback if not found (maybe still calculating)
               setResultData({
                   candidateName: user.name,
                   registrationNumber: user.reg,
                   examName: "Examination",
                   examDate: new Date().toLocaleDateString(),
                   totalQuestions: 65,
                   attempted: 0,
                   correct: 0,
                   incorrect: 0,
                   notAttempted: 65,
                   totalMarks: 100,
                   obtainedMarks: 0,
                   percentage: 0,
                   rank: "-",
                   status: "Fail"
               });
            }
        })
        .catch(console.error);
    }
  }, [examId]);

  if (!resultData) {
    return <div className="p-8 flex justify-center mt-10">Loading results...</div>;
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      {/* Header */}
      <header className="bg-[#0B3D91] text-white py-4 px-6 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Shield className="w-10 h-10" />
            <div>
              <h1 className="text-2xl font-semibold">SECURE ONLINE TEST MANAGEMENT SYSTEM</h1>
              <p className="text-sm opacity-90">Examination Results</p>
            </div>
          </div>
          <Button
            onClick={() => navigate("/dashboard")}
            variant="outline"
            className="bg-white text-[#0B3D91] hover:bg-gray-100"
          >
            <Home className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6">
        {/* Result Status Banner */}
        <div
          className={`rounded-lg p-6 mb-6 ${
            resultData.status === "Pass"
              ? "bg-gradient-to-r from-green-500 to-green-600"
              : "bg-gradient-to-r from-red-500 to-red-600"
          } text-white`}
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Award className="w-8 h-8" />
                <h2 className="text-2xl font-semibold">
                  {resultData.status === "Pass" ? "Congratulations!" : "Result Declared"}
                </h2>
              </div>
              <p className="text-lg opacity-90">
                {resultData.status === "Pass"
                  ? "You have successfully passed the examination"
                  : "Thank you for taking the examination"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm opacity-90 mb-1">Your Score</p>
              <p className="text-5xl font-bold">{resultData.obtainedMarks}</p>
              <p className="text-lg">out of {resultData.totalMarks}</p>
            </div>
          </div>
        </div>

        {/* Candidate Information */}
        <Card className="p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Candidate Information</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-600">Name</p>
                <p className="font-semibold text-gray-900">{resultData.candidateName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Registration Number</p>
                <p className="font-semibold text-gray-900">{resultData.registrationNumber}</p>
              </div>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-600">Examination</p>
                <p className="font-semibold text-gray-900">{resultData.examName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Date</p>
                <p className="font-semibold text-gray-900">{resultData.examDate}</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Score Details */}
        <div className="grid md:grid-cols-3 gap-6 mb-6">
          <Card className="p-6 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
              <Award className="w-8 h-8 text-blue-600" />
            </div>
            <p className="text-sm text-gray-600 mb-1">Total Marks</p>
            <p className="text-3xl font-semibold text-gray-900">
              {resultData.obtainedMarks}/{resultData.totalMarks}
            </p>
          </Card>

          <Card className="p-6 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <p className="text-sm text-gray-600 mb-1">Percentage</p>
            <p className="text-3xl font-semibold text-gray-900">{resultData.percentage}%</p>
          </Card>

          <Card className="p-6 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-full mb-4">
              <Award className="w-8 h-8 text-purple-600" />
            </div>
            <p className="text-sm text-gray-600 mb-1">Rank</p>
            <p className="text-3xl font-semibold text-gray-900">{resultData.rank}</p>
          </Card>
        </div>

        {/* Performance Analysis */}
        <Card className="p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Analysis</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 border border-blue-200 rounded p-4 text-center">
              <p className="text-sm text-gray-600 mb-2">Total Questions</p>
              <p className="text-2xl font-semibold text-blue-700">{resultData.totalQuestions}</p>
            </div>
            <div className="bg-green-50 border border-green-200 rounded p-4 text-center">
              <p className="text-sm text-gray-600 mb-2">Correct Answers</p>
              <p className="text-2xl font-semibold text-green-700">{resultData.correct}</p>
            </div>
            <div className="bg-red-50 border border-red-200 rounded p-4 text-center">
              <p className="text-sm text-gray-600 mb-2">Incorrect Answers</p>
              <p className="text-2xl font-semibold text-red-700">{resultData.incorrect}</p>
            </div>
            <div className="bg-gray-50 border border-gray-200 rounded p-4 text-center">
              <p className="text-sm text-gray-600 mb-2">Not Attempted</p>
              <p className="text-2xl font-semibold text-gray-700">{resultData.notAttempted}</p>
            </div>
          </div>
        </Card>

        {/* Question-wise Summary */}
        <Card className="p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Question-wise Summary</h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {Array.from({ length: 20 }, (_, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-gray-900 w-12">Q{i + 1}</span>
                  {Math.random() > 0.3 ? (
                    <>
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="text-green-700">Correct</span>
                      <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                        +2 marks
                      </Badge>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-red-600" />
                      <span className="text-red-700">Incorrect</span>
                      <Badge className="bg-red-100 text-red-700 hover:bg-red-100">
                        -0.66 marks
                      </Badge>
                    </>
                  )}
                </div>
                <span className="text-sm text-gray-600">MCQ</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Actions */}
        <Card className="p-6">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-center">
            <Button className="bg-[#0B3D91] hover:bg-[#0B3D91]/90 w-full md:w-auto">
              <Download className="w-4 h-4 mr-2" />
              Download Result PDF
            </Button>
            <Button variant="outline" className="w-full md:w-auto">
              Download Score Card
            </Button>
            <Button variant="outline" className="w-full md:w-auto">
              View Answer Key
            </Button>
          </div>
        </Card>

        {/* Footer Note */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded text-center">
          <p className="text-sm text-gray-700">
            If you have any queries regarding the results, please contact the examination authority
            within 7 days.
          </p>
          <p className="text-sm text-gray-600 mt-1">
            Support Email: support@example.com | Helpline: 1800-XXX-XXXX
          </p>
        </div>
      </main>
    </div>
  );
}
