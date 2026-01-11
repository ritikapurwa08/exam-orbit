"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/icons";

type Question = {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
};

type ResultData = {
  questions: Question[];
  answers: Record<number, number>;
  score: number;
  totalQuestions: number;
  timeTaken?: number; // seconds
};

export default function QuizReviewPage() {
  const router = useRouter();
  const [data, setData] = useState<ResultData | null>(null);

  useEffect(() => {
    // Ideally use Context or Zustand, but localStorage is robust for refresh persistence
    const stored = localStorage.getItem("lastQuizResult");
    if (stored) {
      setData(JSON.parse(stored));
    } else {
      // Redirect if no data found
      router.push("/quiz");
    }
  }, [router]);

  if (!data)
    return (
      <div className="p-8 text-center text-muted-foreground">
        Loading results...
      </div>
    );

  const percentage = Math.round((data.score / data.totalQuestions) * 100);
  const formatTime = (seconds?: number) => {
    if (!seconds) return "N/A";
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  // Determine feedback message
  let feedback = "Good Effort!";
  if (percentage >= 90) feedback = "Outstanding!";
  else if (percentage >= 70) feedback = "Great Job!";
  else if (percentage < 50) feedback = "Keep Practicing!";

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black pb-24">
      {/* Header with circular progress */}
      <div className="relative bg-white dark:bg-slate-900 rounded-b-[2.5rem] shadow-sm pb-10 pt-8 px-4 border-b border-slate-100 dark:border-slate-800 overflow-hidden">
        {/* Background Glow */}
        <div className="absolute top-0 inset-x-0 h-64 bg-primary/5 blur-3xl rounded-full pointer-events-none" />

        <div className="relative text-center z-10">
          <h2 className="text-slate-500 dark:text-slate-400 font-medium mb-4 uppercase tracking-widest text-xs">
            Quiz Completed
          </h2>

          <div className="relative size-40 mx-auto mb-6 flex items-center justify-center">
            {/* Simple SVG Ring for percentage */}
            <svg className="size-full -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-slate-100 dark:text-slate-800"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeDasharray="283"
                strokeDashoffset={283 - (283 * percentage) / 100}
                className="text-primary transition-all duration-1000 ease-out"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold text-slate-900 dark:text-white">
                {percentage}%
              </span>
              <span className="text-xs font-semibold text-slate-400">
                Score
              </span>
            </div>
          </div>

          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
            {feedback}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xs mx-auto">
            You answered {data.score} out of {data.totalQuestions} questions
            correctly.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3 max-w-md mx-auto mt-8">
          <div className="bg-slate-50 dark:bg-black/40 p-3 rounded-2xl flex flex-col items-center justify-center gap-1 border border-slate-100 dark:border-slate-800">
            <Icons.Award className="w-5 h-5 text-orange-500" />
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {data.score}
            </span>
            <span className="text-[10px] text-slate-400 font-bold uppercase">
              Points
            </span>
          </div>
          <div className="bg-slate-50 dark:bg-black/40 p-3 rounded-2xl flex flex-col items-center justify-center gap-1 border border-slate-100 dark:border-slate-800">
            <Icons.Clock className="w-5 h-5 text-blue-500" />
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {formatTime(data.timeTaken)}
            </span>
            <span className="text-[10px] text-slate-400 font-bold uppercase">
              Time
            </span>
          </div>
          <div className="bg-slate-50 dark:bg-black/40 p-3 rounded-2xl flex flex-col items-center justify-center gap-1 border border-slate-100 dark:border-slate-800">
            <Icons.TrendingUp className="w-5 h-5 text-green-500" />
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              +{data.score * 10}
            </span>
            <span className="text-[10px] text-slate-400 font-bold uppercase">
              XP
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="container max-w-xl mx-auto px-4 mt-8 grid grid-cols-2 gap-4">
        <Button
          variant="outline"
          className="h-12 rounded-xl gap-2 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-900 dark:text-white"
          onClick={() => router.push("/")}
        >
          <Icons.Home className="w-4 h-4" />
          Home
        </Button>
        <Button
          className="h-12 rounded-xl gap-2 bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20"
          onClick={() => {
            // Future: Implement Share functionality styling
            if (navigator.share) {
              navigator
                .share({
                  title: "Exam Orbit Result",
                  text: `I scored ${percentage}% on my quiz!`,
                  url: window.location.href,
                })
                .catch(console.error);
            }
          }}
        >
          <Icons.Award className="w-4 h-4" />
          Share
        </Button>
      </div>

      {/* Detailed Analysis Title */}
      <div className="container max-w-xl mx-auto px-4 mt-8 mb-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          Detailed Analysis
        </h3>
      </div>

      {/* Questions List */}
      <div className="container max-w-xl mx-auto px-4 space-y-4">
        {data.questions.map((q, idx) => {
          const userAnswer = data.answers[idx];
          const isCorrect = userAnswer === q.correctAnswer;
          const isSkipped = userAnswer === undefined;

          // Card Border Color Logic
          let borderColorClass = "border-slate-200 dark:border-slate-800";
          if (isCorrect) borderColorClass = "border-green-500/50";
          else if (!isSkipped) borderColorClass = "border-red-500/50";

          return (
            <div
              key={idx}
              className={`bg-white dark:bg-slate-900 p-5 rounded-2xl border ${borderColorClass} shadow-sm`}
            >
              <div className="flex justify-between items-start mb-3">
                <span className="text-xs font-bold text-slate-400">
                  QUESTION {idx + 1}
                </span>
                {isCorrect ? (
                  <span className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 dark:bg-green-500/10 px-2 py-1 rounded-full">
                    <Icons.Check className="w-3 h-3" /> Correct
                  </span>
                ) : isSkipped ? (
                  <span className="flex items-center gap-1 text-xs font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-full">
                    Skipped
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-xs font-bold text-red-600 bg-red-50 dark:bg-red-500/10 px-2 py-1 rounded-full">
                    <Icons.Close className="w-3 h-3" /> Incorrect
                  </span>
                )}
              </div>

              <h4 className="text-base font-semibold text-slate-900 dark:text-white mb-4 leading-snug">
                {q.question}
              </h4>

              <div className="space-y-2">
                {q.options.map((opt, optIdx) => {
                  const isSelected = userAnswer === optIdx;
                  const isKey = q.correctAnswer === optIdx;

                  let optionClass =
                    "p-3 rounded-xl border border-transparent bg-slate-50 dark:bg-black/50 text-slate-600 dark:text-slate-300 text-sm";

                  if (isKey) {
                    optionClass =
                      "p-3 rounded-xl border border-green-200 bg-green-50 dark:bg-green-500/10 text-green-700 dark:text-green-400 font-medium";
                  } else if (isSelected && !isKey) {
                    optionClass =
                      "p-3 rounded-xl border border-red-200 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 font-medium";
                  }

                  return (
                    <div key={optIdx} className={optionClass}>
                      <div className="flex items-center gap-2">
                        {isKey && <Icons.Check className="w-4 h-4 shrink-0" />}
                        {isSelected && !isKey && (
                          <Icons.Close className="w-4 h-4 shrink-0" />
                        )}
                        <span>{opt}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {q.explanation && (
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-bold text-blue-500 mb-1">
                    EXPLANATION
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {q.explanation}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
