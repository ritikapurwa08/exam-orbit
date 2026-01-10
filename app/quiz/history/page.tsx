"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar } from "lucide-react";
import { toast } from "sonner";

type HistoryItem = {
  id: string;
  subject: string;
  topic: string;
  set: string;
  score: number;
  totalQuestions: number;
  completedAt: string;
  answers: Record<string, number>;
};

export default function HistoryPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [user, setUser] = useState<any>(null);

  // Filters
  const [subjectFilter, setSubjectFilter] = useState("All");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) {
        router.push("/login"); // Redirect to login if not likely
      } else {
        setUser(u);
      }
    });
    return () => unsub();
  }, [router]);

  useEffect(() => {
    if (!user) return;

    async function fetchHistory() {
      try {
        const res = await fetch(`/api/history?userId=${user.uid}`);
        const data = await res.json();
        if (res.ok) {
          setHistory(data.history || []);
        } else {
          toast.error("Failed to fetch history");
        }
      } catch (e) {
        console.error(e);
        toast.error("Error loading history");
      } finally {
        setLoading(false);
      }
    }
    fetchHistory();
  }, [user]);

  const filteredHistory = history.filter(
    (h) => subjectFilter === "All" || h.subject === subjectFilter
  );
  const subjects = ["All", ...new Set(history.map((h) => h.subject))];

  const handleReview = (item: HistoryItem) => {
    // Pass data to review page via localStorage to avoid URL limits
    localStorage.setItem(
      "lastQuizResult",
      JSON.stringify({
        questions: [], // We might not have full questions here, this is a limitation.
        // To fix, we'd need to fetch them again or store them in history (heavy).
        // For now, Review might break if it expects 'questions' for text.
        // Let's rely on Review handling missing text gracefully or re-fetching if we want to be fancy.
        // Actually, the current Review page *needs* questions to display text.
        // Short term fix: Just show Score summary in Review if questions missing?
        // Or just don't support detailed review for history items yet without re-fetching.
        answers: item.answers,
        score: item.score,
        totalQuestions: item.totalQuestions,
        subject: item.subject,
        topic: item.topic,
      })
    );
    // Ideally we should warn the user detailed review might be limited
    toast.info(
      "Detailed question review not available for history items (yet)."
    );
  };

  if (loading)
    return (
      <div className="p-8 space-y-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );

  return (
    <div className="container mx-auto p-4 max-w-3xl min-h-screen pb-20">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Quiz History</h1>
        <Button variant="outline" onClick={() => router.push("/quiz")}>
          Take New Quiz
        </Button>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">{history.length}</div>
            <div className="text-xs text-muted-foreground uppercase">
              Quizzes
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">
              {history.length > 0
                ? Math.round(
                    (history.reduce(
                      (a, b) => a + b.score / b.totalQuestions,
                      0
                    ) /
                      history.length) *
                      100
                  )
                : 0}
              %
            </div>
            <div className="text-xs text-muted-foreground uppercase">
              Avg Score
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">
              {history.reduce((a, b) => a + b.score, 0) * 10}
            </div>
            <div className="text-xs text-muted-foreground uppercase">
              Total XP
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mb-4">
        <Select value={subjectFilter} onValueChange={setSubjectFilter}>
          <SelectTrigger className="w-45">
            <SelectValue placeholder="Filter Subject" />
          </SelectTrigger>
          <SelectContent>
            {subjects.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        {filteredHistory.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            No history found.
          </div>
        ) : (
          filteredHistory.map((item) => (
            <Card key={item.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="p-4 pb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-lg">{item.topic}</h3>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                      <Badge variant="secondary">{item.subject}</Badge>
                      <span>{item.set}</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />{" "}
                        {format(new Date(item.completedAt), "dd MMM yyyy")}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className={`text-xl font-bold ${
                        item.score / item.totalQuestions >= 0.8
                          ? "text-green-600"
                          : item.score / item.totalQuestions >= 0.5
                          ? "text-yellow-600"
                          : "text-red-600"
                      }`}
                    >
                      {item.score}/{item.totalQuestions}
                    </div>
                    <div className="text-xs text-muted-foreground">Score</div>
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
