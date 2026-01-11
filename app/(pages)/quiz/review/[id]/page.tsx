"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { db, auth } from "@/lib/firebase";
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, X, Clock, Target, Award, ArrowLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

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
  timeTaken?: number;
  subject: string;
  topic: string;
  set: string;
  completedAt: string;
};

export default function ReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // Unwrap params using React.use()
  const { id } = use(params);

  const router = useRouter();
  const [data, setData] = useState<ResultData | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) router.push("/login");
      else setUser(u);
    });
    return () => unsub();
  }, [router]);

  useEffect(() => {
    if (!user || !id) return;

    async function fetchData() {
      try {
        // 1. Fetch History Item
        const historyRef = doc(db, "users", user.uid, "history", id);
        const historySnap = await getDoc(historyRef);

        if (!historySnap.exists()) {
          toast.error("History not found");
          router.push("/quiz/history");
          return;
        }

        const historyData = historySnap.data();

        // 2. Fetch Questions (Reconstruct the quiz)
        const qQuery = query(
          collection(db, "questions"),
          where("subject", "==", historyData.subject),
          where("topic", "==", historyData.topic),
          where("set", "==", historyData.set) // Ensure set is string/number matching DB
        );
        const qSnap = await getDocs(qQuery);
        const questions = qSnap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })) as Question[];

        // Combine
        setData({
          ...historyData,
          questions,
          answers: historyData.answers || {},
          score: historyData.score || 0,
          totalQuestions: historyData.totalQuestions || 0,
        } as ResultData);
      } catch (e) {
        console.error("Fetch error", e);
        toast.error("Failed to load review");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [user, id, router]);

  if (loading) {
    return (
      <div className="container max-w-3xl mx-auto p-8 space-y-6">
        <Skeleton className="h-12 w-48 mb-6" />
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!data) return <div className="p-8 text-center">Result not found.</div>;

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
        <div className="container max-w-3xl mx-auto">
          <Button
            variant="ghost"
            className="mb-4 pl-0 hover:bg-transparent"
            onClick={() => router.back()}
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to History
          </Button>

          <div className="text-center">
            <div className="mb-6">
              <h1 className="text-2xl font-bold">{data.topic}</h1>
              <p className="text-muted-foreground">
                {data.subject} • Set {data.set}
              </p>
            </div>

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
          </div>
        </div>
      </div>

      {/* Detailed Analysis */}
      <div className="container max-w-3xl mx-auto p-4 space-y-6 mt-6">
        <h2 className="text-xl font-bold">Detailed Analysis</h2>

        {data.questions.length === 0 ? (
          <div className="bg-yellow-50 dark:bg-yellow-900/10 p-4 rounded-lg text-yellow-800 dark:text-yellow-200 text-center">
            Questions content is not available for this historical attempt.
          </div>
        ) : (
          data.questions.map((q, idx) => {
            const userAnswer = data.answers[idx]; // Note: History needs to store answers indexed by Question Index, hopefully it does.
            // CAUTION: If history 'answers' is an object keyed by index, we are good.
            const isCorrect = userAnswer === q.correctAnswer;
            const isSkipped = userAnswer === undefined;

            return (
              <Card
                key={q.id || idx}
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
                        wrapperClass +=
                          "border-slate-100 dark:border-slate-800";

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
                          {isKey && (
                            <Check className="w-5 h-5 text-green-600" />
                          )}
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
          })
        )}
      </div>
    </div>
  );
}
