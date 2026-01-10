"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { db, auth } from "@/lib/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

// Types
type Question = {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
};

// Extracted Component for content using useSearchParams
function QuizAttemptContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const subject = searchParams.get("subject");
  const topic = searchParams.get("topic");
  const set = searchParams.get("set");

  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(600); // 10 mins default
  const [user, setUser] = useState<any>(null);

  // Auth Check
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) {
        router.push("/login");
      } else {
        setUser(u);
      }
    });
    return () => unsub();
  }, [router]);

  // Fetch Questions
  useEffect(() => {
    async function fetchData() {
      if (!subject || !topic || !set) return;
      try {
        const q = query(
          collection(db, "questions"),
          where("subject", "==", subject),
          where("topic", "==", topic),
          where("set", "==", set)
        );
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Question[];

        // Randomize or sort if needed. For now, insertion order (or ID order)
        setQuestions(data);
      } catch (e) {
        console.error(e);
        toast.error("Failed to load questions");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [subject, topic, set]);

  // Timer
  useEffect(() => {
    if (loading || questions.length === 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [loading, questions]);

  const handleOptionSelect = (idx: number) => {
    setAnswers((prev) => ({ ...prev, [currentQIndex]: idx }));
  };

  const handleNext = () => {
    if (currentQIndex < questions.length - 1) {
      setCurrentQIndex((prev) => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    // Calculate Score
    let score = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] === q.correctAnswer) score++;
    });

    // Save to History API (TODO)
    try {
      const payload = {
        subject,
        topic,
        set,
        score,
        totalQuestions: questions.length,
        answers,
        completedAt: new Date().toISOString(),
      };

      // Ideally we post to /api/history here. For now, local state pass.
      // But to persist, we need that API.
      // We'll pass state to Review page via query or context.
      // Query params are limited in size.
      // Best to use localStorage or just save to DB and fetch in review.

      await fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, userId: user?.uid }),
      });

      // Navigate to Review
      // We'll store the results in localStorage for the review page to pick up easily without re-fetching
      localStorage.setItem(
        "lastQuizResult",
        JSON.stringify({
          questions, // Pass full questions to avoid re-fetching in review
          answers,
          score,
          totalQuestions: questions.length,
          timeTaken: 600 - timeLeft,
        })
      );

      router.replace("/quiz/review");
    } catch (e) {
      console.error("Save error", e);
      toast.error("Error saving result, but showing review anyway.");
      localStorage.setItem(
        "lastQuizResult",
        JSON.stringify({
          questions,
          answers,
          score,
          totalQuestions: questions.length,
        })
      );
      router.replace("/quiz/review");
    }
  };

  if (loading)
    return (
      <div className="p-8">
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );

  if (questions.length === 0)
    return (
      <div className="p-8">
        No questions found in this set.{" "}
        <Button onClick={() => router.back()}>Go Back</Button>
      </div>
    );

  const currentQ = questions[currentQIndex];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white dark:bg-slate-800 shadow-sm p-4 flex justify-between items-center">
        <div>
          <h2 className="font-bold text-sm text-muted-foreground">
            {topic} - {set}
          </h2>
          <div className="text-xl font-bold font-mono">
            {Math.floor(timeLeft / 60)}:
            {(timeLeft % 60).toString().padStart(2, "0")}
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-muted-foreground">Question</div>
          <div className="font-bold">
            {currentQIndex + 1} / {questions.length}
          </div>
        </div>
      </header>

      {/* Progress */}
      <div className="h-1 bg-slate-200">
        <div
          className="h-full bg-primary transition-all duration-300"
          style={{
            width: `${((currentQIndex + 1) / questions.length) * 100}%`,
          }}
        />
      </div>

      {/* Question Area */}
      <main className="flex-1 container max-w-2xl mx-auto p-4 flex flex-col justify-center">
        <Card className="mb-6 shadow-md border-slate-200 dark:border-slate-700">
          <CardContent className="pt-6">
            <h1 className="text-xl md:text-2xl font-semibold mb-6 leading-relaxed">
              {currentQ.question}
            </h1>

            <div className="space-y-3">
              {currentQ.options.map((opt, idx) => (
                <div
                  key={idx}
                  onClick={() => handleOptionSelect(idx)}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    answers[currentQIndex] === idx
                      ? "border-primary bg-primary/10"
                      : "border-slate-200 hover:border-slate-300 bg-white dark:bg-slate-800"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        answers[currentQIndex] === idx
                          ? "border-primary"
                          : "border-slate-300"
                      }`}
                    >
                      {answers[currentQIndex] === idx && (
                        <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                      )}
                    </div>
                    <span className="font-medium">{opt}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-800 p-4 border-t sticky bottom-0">
        <div className="container max-w-2xl mx-auto flex gap-4">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => setCurrentQIndex((prev) => Math.max(0, prev - 1))}
            disabled={currentQIndex === 0}
          >
            Previous
          </Button>
          <Button className="flex-1" onClick={handleNext}>
            {currentQIndex === questions.length - 1 ? "Submit Quiz" : "Next"}
          </Button>
        </div>
      </footer>
    </div>
  );
}

// Wrapped Component
export default function QuizAttemptPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8">
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      }
    >
      <QuizAttemptContent />
    </Suspense>
  );
}
