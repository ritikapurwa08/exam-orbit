"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { db, auth } from "@/lib/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Icons } from "@/components/icons";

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

  const [isCompleted, setIsCompleted] = useState(false);

  // Check Completion Status
  useEffect(() => {
    async function checkCompletion() {
      if (!user || !subject || !topic || !set) return;
      try {
        const q = query(
          collection(db, "users", user.uid, "history"),
          where("subject", "==", subject),
          where("topic", "==", topic),
          where("set", "==", set)
        );
        const snap = await getDocs(q);
        if (!snap.empty) {
          setIsCompleted(true);
        }
      } catch (e) {
        console.error(e);
      }
    }
    checkCompletion();
  }, [user, subject, topic, set]);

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
    // Save to Firestore with Batch Updates for Leaderboards
    try {
      const now = new Date();
      const dateStr = now.toISOString().split("T")[0]; // YYYY-MM-DD
      const monthStr = dateStr.slice(0, 7); // YYYY-MM

      // Calculate Week Number (Simple ISOish approach)
      const d = new Date(
        Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
      );
      const dayNum = d.getUTCDay() || 7;
      d.setUTCDate(d.getUTCDate() + 4 - dayNum);
      const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
      const weekNo = Math.ceil(
        ((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7
      );
      const weekStr = `${d.getUTCFullYear()}-W${weekNo}`;

      const { writeBatch, doc, increment } = await import("firebase/firestore");

      const batch = writeBatch(db);

      // 1. Save to History
      const historyRef = doc(collection(db, "users", user.uid, "history"));
      batch.set(historyRef, {
        subject,
        topic,
        set,
        score,
        totalQuestions: questions.length,
        answers, // Consider if we really need to save all answers here
        completedAt: now.toISOString(),
      });

      // 2. Update User Total XP
      const userRef = doc(db, "users", user.uid);
      const xpEarned = score * 10; // 10 XP per correct answer
      batch.set(userRef, { xp: increment(xpEarned) }, { merge: true });

      // Helper for Leaderboard Updates
      const updateLeaderboard = (period: string, periodId: string) => {
        const lbRef = doc(
          db,
          "leaderboards",
          `${period}_${periodId}`,
          "scores",
          user.uid
        );
        batch.set(
          lbRef,
          {
            xp: increment(xpEarned),
            user: {
              displayName: user.displayName || "Anonymous",
              photoURL: user.photoURL || null,
              uid: user.uid,
            },
            updatedAt: now.toISOString(),
          },
          { merge: true }
        );
      };

      // 3. Update Time-based Buckets
      updateLeaderboard("daily", dateStr);
      updateLeaderboard("weekly", weekStr);
      updateLeaderboard("monthly", monthStr);

      await batch.commit();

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
          xpEarned,
        })
      );

      router.replace("/quiz/review");
    } catch (e) {
      console.error("Save error", e);
      toast.error("Error saving result, but showing review anyway.");
      // Fallback storage even if firestore fails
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
      <div className="p-8 max-w-xl mx-auto space-y-4">
        <Skeleton className="h-12 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );

  if (questions.length === 0)
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-screen text-center">
        <h2 className="text-xl font-bold mb-2">No Questions Found</h2>
        <p className="text-muted-foreground mb-4">
          This set seems to be empty.
        </p>
        <Button onClick={() => router.back()}>Go Back</Button>
      </div>
    );

  const currentQ = questions[currentQIndex];
  const progress = ((currentQIndex + 1) / questions.length) * 100;

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-black pb-24">
      {/* Quiz Header */}
      <header className="sticky top-0 z-50 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-rose-500 font-bold bg-rose-50 dark:bg-rose-500/10 px-3 py-1 rounded-full border border-rose-100 dark:border-rose-500/20">
            <Icons.Clock className="w-4 h-4" />
            <span className="font-mono">
              {Math.floor(timeLeft / 60)}:
              {(timeLeft % 60).toString().padStart(2, "0")}
            </span>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 gap-2"
          onClick={() => router.back()}
        >
          <Icons.Close className="w-4 h-4" />
          <span className="hidden sm:inline">Quit</span>
        </Button>
      </header>

      {/* Progress Line */}
      <div className="h-1 bg-slate-100 dark:bg-slate-800 w-full">
        <div
          className="h-full bg-primary transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <main className="flex-1 p-4 max-w-xl mx-auto w-full flex flex-col justify-center">
        {/* Question Card */}
        <div className="glass-card p-6 md:p-8 rounded-3xl mb-6 relative overflow-hidden">
          {/* Decorative glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-primary uppercase tracking-wider bg-primary/10 px-2 py-1 rounded-md">
              Question {currentQIndex + 1} of {questions.length}
            </span>
          </div>

          <h1 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white leading-relaxed z-10 relative">
            {currentQ.question}
          </h1>
        </div>

        {/* Options */}
        <div className="space-y-3">
          {currentQ.options.map((opt, idx) => {
            const isSelected = answers[currentQIndex] === idx;
            return (
              <div
                key={idx}
                onClick={() => handleOptionSelect(idx)}
                className={`group relative p-4 rounded-xl border-2 cursor-pointer transition-all active:scale-[0.99] ${
                  isSelected
                    ? "border-primary bg-primary/5 shadow-sm"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-primary/50"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`mt-0.5 size-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                      isSelected
                        ? "border-primary bg-primary text-white"
                        : "border-slate-300 dark:border-slate-600 group-hover:border-primary/50"
                    }`}
                  >
                    {isSelected && (
                      <div className="size-2.5 bg-white rounded-full" />
                    )}
                  </div>
                  <span
                    className={`font-medium text-lg ${
                      isSelected
                        ? "text-primary"
                        : "text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {opt}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 inset-x-0 p-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 z-10">
        <div className="max-w-xl mx-auto flex gap-4">
          <Button
            variant="outline"
            className="flex-1 rounded-xl h-12 text-base"
            onClick={() => setCurrentQIndex((prev) => Math.max(0, prev - 1))}
            disabled={currentQIndex === 0}
          >
            Previous
          </Button>
          <Button
            className="flex-1 rounded-xl h-12 text-base neon-glow-primary hover:shadow-lg transition-all"
            onClick={handleNext}
            disabled={answers[currentQIndex] === undefined}
          >
            {currentQIndex === questions.length - 1
              ? "Submit Quiz"
              : "Next Question"}
          </Button>
        </div>
      </div>
    </div>
  );
}

// Wrapped Component
export default function QuizAttemptPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 max-w-xl mx-auto space-y-4">
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      }
    >
      <QuizAttemptContent />
    </Suspense>
  );
}
