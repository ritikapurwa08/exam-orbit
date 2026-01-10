"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, X, Clock, Target, Award } from "lucide-react";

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

  if (!data) return <div className="p-8 text-center">Loading review...</div>;

  const percentage = Math.round((data.score / data.totalQuestions) * 100);
  const formatTime = (seconds?: number) => {
    if (!seconds) return "N/A";
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-20">
      {/* Summary Header */}
      <div className="bg-white dark:bg-slate-800 border-b p-6 shadow-sm">
        <div className="container max-w-3xl mx-auto text-center">
          <h1 className="text-2xl font-bold mb-4">Quiz Results</h1>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <Card>
              <CardHeader className="p-4 items-center pb-2">
                <Award className="w-8 h-8 text-yellow-500 mb-2" />
                <CardTitle className="text-2xl">
                  {data.score}/{data.totalQuestions}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0 text-xs text-muted-foreground uppercase font-bold">
                Score
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="p-4 items-center pb-2">
                <Target
                  className={`w-8 h-8 mb-2 ${
                    percentage >= 50 ? "text-green-500" : "text-red-500"
                  }`}
                />
                <CardTitle className="text-2xl">{percentage}%</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0 text-xs text-muted-foreground uppercase font-bold">
                Accuracy
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="p-4 items-center pb-2">
                <Clock className="w-8 h-8 text-blue-500 mb-2" />
                <CardTitle className="text-lg">
                  {formatTime(data.timeTaken)}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0 text-xs text-muted-foreground uppercase font-bold">
                Time
              </CardContent>
            </Card>
          </div>

          <div className="flex justify-center gap-4">
            <Button onClick={() => router.push("/quiz")}>
              Back to Quizzes
            </Button>
            {/* Could add 'Retry' here if we preserved set info */}
          </div>
        </div>
      </div>

      {/* Detailed Analysis */}
      <div className="container max-w-3xl mx-auto p-4 space-y-6 mt-6">
        <h2 className="text-xl font-bold">Detailed Analysis</h2>

        {data.questions.map((q, idx) => {
          const userAnswer = data.answers[idx];
          const isCorrect = userAnswer === q.correctAnswer;
          const isSkipped = userAnswer === undefined;

          return (
            <Card
              key={idx}
              className={`border-l-4 ${
                isCorrect
                  ? "border-l-green-500"
                  : isSkipped
                  ? "border-l-slate-400"
                  : "border-l-red-500"
              }`}
            >
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold text-muted-foreground bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                    Question {idx + 1}
                  </span>
                  {isCorrect ? (
                    <Badge className="bg-green-500 hover:bg-green-600">
                      <Check className="w-3 h-3 mr-1" /> Correct
                    </Badge>
                  ) : isSkipped ? (
                    <Badge variant="secondary">Skipped</Badge>
                  ) : (
                    <Badge variant="destructive">
                      <X className="w-3 h-3 mr-1" /> Incorrect
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-lg mt-2 leading-relaxed">
                  {q.question}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-2 space-y-4">
                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = userAnswer === optIdx;
                    const isKey = q.correctAnswer === optIdx;

                    let wrapperClass =
                      "p-3 rounded-lg border-2 flex items-center justify-between ";
                    if (isKey)
                      wrapperClass +=
                        "border-green-500 bg-green-50 dark:bg-green-900/20";
                    else if (isSelected && !isKey)
                      wrapperClass +=
                        "border-red-500 bg-red-50 dark:bg-red-900/20";
                    else
                      wrapperClass += "border-slate-100 dark:border-slate-800";

                    return (
                      <div key={optIdx} className={wrapperClass}>
                        <span
                          className={`font-medium ${
                            isKey
                              ? "text-green-700 dark:text-green-400"
                              : isSelected
                              ? "text-red-700 dark:text-red-400"
                              : ""
                          }`}
                        >
                          {opt}
                        </span>
                        {isKey && <Check className="w-5 h-5 text-green-600" />}
                        {isSelected && !isKey && (
                          <X className="w-5 h-5 text-red-600" />
                        )}
                      </div>
                    );
                  })}
                </div>

                {q.explanation && (
                  <div className="bg-blue-50 dark:bg-blue-900/10 p-4 rounded-lg text-sm text-blue-800 dark:text-blue-200">
                    <span className="font-bold block mb-1">Explanation:</span>
                    {q.explanation}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
