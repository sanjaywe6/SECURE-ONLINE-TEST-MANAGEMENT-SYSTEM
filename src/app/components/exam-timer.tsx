import { useState, useEffect } from "react";
import { Clock } from "lucide-react";

interface ExamTimerProps {
  durationMinutes: number;
  onTimeUp?: () => void;
}

export function ExamTimer({ durationMinutes, onTimeUp }: ExamTimerProps) {
  const [timeLeft, setTimeLeft] = useState(durationMinutes * 60);

  useEffect(() => {
    if (timeLeft <= 0) {
      onTimeUp?.();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, onTimeUp]);

  const hours = Math.floor(timeLeft / 3600);
  const minutes = Math.floor((timeLeft % 3600) / 60);
  const seconds = timeLeft % 60;

  const isLowTime = timeLeft < 300; // Less than 5 minutes

  return (
    <div
      className={`flex items-center gap-2 px-4 py-2 rounded border ${
        isLowTime ? "bg-red-50 border-red-300 text-red-700" : "bg-white border-gray-300 text-gray-900"
      }`}
    >
      <Clock className="w-5 h-5" />
      <span className="font-mono text-lg font-semibold">
        {String(hours).padStart(2, "0")}:{String(minutes).padStart(2, "0")}:
        {String(seconds).padStart(2, "0")}
      </span>
    </div>
  );
}
