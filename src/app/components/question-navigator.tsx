import { cn } from "../components/ui/utils";

export type QuestionStatus = "answered" | "not-answered" | "marked" | "not-visited";

interface Question {
  id: number;
  status: QuestionStatus;
}

interface QuestionNavigatorProps {
  questions: Question[];
  currentQuestion: number;
  onQuestionSelect: (questionId: number) => void;
}

export function QuestionNavigator({
  questions,
  currentQuestion,
  onQuestionSelect,
}: QuestionNavigatorProps) {
  const getStatusColor = (status: QuestionStatus) => {
    switch (status) {
      case "answered":
        return "bg-[#2E7D32] text-white hover:bg-[#2E7D32]/90";
      case "not-answered":
        return "bg-[#C62828] text-white hover:bg-[#C62828]/90";
      case "marked":
        return "bg-[#7B1FA2] text-white hover:bg-[#7B1FA2]/90";
      case "not-visited":
        return "bg-gray-200 text-gray-700 hover:bg-gray-300";
      default:
        return "bg-gray-200 text-gray-700";
    }
  };

  const counts = {
    answered: questions.filter((q) => q.status === "answered").length,
    notAnswered: questions.filter((q) => q.status === "not-answered").length,
    marked: questions.filter((q) => q.status === "marked").length,
    notVisited: questions.filter((q) => q.status === "not-visited").length,
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b bg-[#0B3D91] text-white">
        <h3 className="font-semibold mb-1">Question Navigator</h3>
        <p className="text-sm opacity-90">Click on question number to navigate</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-5 gap-2">
          {questions.map((question, index) => (
            <button
              key={question.id}
              onClick={() => onQuestionSelect(question.id)}
              className={cn(
                "aspect-square rounded flex items-center justify-center font-semibold transition-all",
                getStatusColor(question.status),
                currentQuestion === question.id && "ring-2 ring-[#0B3D91] ring-offset-2"
              )}
            >
              {index + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 border-t bg-gray-50 space-y-2">
        <div className="text-sm space-y-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-[#2E7D32]"></div>
              <span>Answered</span>
            </div>
            <span className="font-semibold">{counts.answered}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-[#C62828]"></div>
              <span>Not Answered</span>
            </div>
            <span className="font-semibold">{counts.notAnswered}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-[#7B1FA2]"></div>
              <span>Marked for Review</span>
            </div>
            <span className="font-semibold">{counts.marked}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-gray-200"></div>
              <span>Not Visited</span>
            </div>
            <span className="font-semibold">{counts.notVisited}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
