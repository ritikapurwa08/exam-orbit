"use client";

import { useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { collection, getDocs, query, orderBy, limit } from "firebase/firestore";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart2, TrendingUp, AlertCircle, Award } from "lucide-react";

type HistoryItem = {
  topic: string;
  score: number;
  totalQuestions: number;
  completedAt: string;
};

export default function StatisticsPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<HistoryItem[]>([]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (u) {
        try {
          const q = query(
            collection(db, "users", u.uid, "history"),
            orderBy("completedAt", "desc"),
            limit(50)
          );
          const snapshot = await getDocs(q);
          const items = snapshot.docs.map((doc) => doc.data() as HistoryItem);
          setData(items);
        } catch (e) {
          console.error(e);
        }
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  if (loading)
    return (
      <div className="p-8">
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );

  if (data.length === 0)
    return (
      <div className="p-8 text-center text-muted-foreground">
        No data available. Take a quiz to see stats!
      </div>
    );

  // Analysis
  const totalQuizzes = data.length;
  const totalXP = data.reduce((acc, curr) => acc + curr.score * 10, 0);
  const avgAccuracy = Math.round(
    (data.reduce((acc, curr) => acc + curr.score / curr.totalQuestions, 0) /
      totalQuizzes) *
      100
  );

  // Topic Analysis
  const topicMap: Record<string, { score: number; total: number }> = {};
  data.forEach((item) => {
    if (!topicMap[item.topic]) topicMap[item.topic] = { score: 0, total: 0 };
    topicMap[item.topic].score += item.score;
    topicMap[item.topic].total += item.totalQuestions;
  });

  const topics = Object.entries(topicMap)
    .map(([name, stats]) => ({
      name,
      accuracy: Math.round((stats.score / stats.total) * 100),
    }))
    .sort((a, b) => b.accuracy - a.accuracy);

  const strongest = topics.slice(0, 3);
  const weakest = topics.slice(-3).reverse();

  // Recent Activity Bar Chart Data (Last 7)
  const recent = data.slice(0, 7).reverse();

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8 max-w-5xl pb-24">
      <h1 className="text-3xl font-bold">Your Performance</h1>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total XP</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalXP}</div>
            <p className="text-xs text-muted-foreground">
              Lifetime points earned
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Avg Accuracy</CardTitle>
            <TargetIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgAccuracy}%</div>
            <p className="text-xs text-muted-foreground">Across all quizzes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Quizzes Taken</CardTitle>
            <BarChart2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalQuizzes}</div>
            <p className="text-xs text-muted-foreground">Total attempts</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Insights */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Performance Chart */}
        <Card className="col-span-1 md:col-span-2">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Your scores on the last 7 quizzes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full flex items-end justify-between gap-2 md:gap-4 px-2">
              {recent.map((item, i) => {
                const pct = Math.round(
                  (item.score / item.totalQuestions) * 100
                );
                return (
                  <div
                    key={i}
                    className="flex flex-col items-center gap-2 flex-1 group"
                  >
                    <div className="relative w-full bg-slate-100 dark:bg-slate-800 rounded-t-lg h-48 flex items-end overflow-hidden">
                      <div
                        className={`w-full transition-all duration-500 rounded-t-lg ${
                          pct >= 80
                            ? "bg-green-500"
                            : pct >= 50
                            ? "bg-yellow-500"
                            : "bg-red-500"
                        }`}
                        style={{ height: `${pct}%` }}
                      />
                      <div className="absolute inset-0 flex items-end justify-center pb-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="text-xs font-bold bg-black/70 text-white px-2 py-1 rounded">
                          {pct}%
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] md:text-xs text-muted-foreground truncate w-full text-center">
                      {item.topic.slice(0, 8)}..
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Strongest Topics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-500" />
              Strongest Topics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {strongest.map((topic) => (
              <div
                key={topic.name}
                className="flex justify-between items-center"
              >
                <span className="font-medium text-sm">{topic.name}</span>
                <span className="font-bold text-green-600">
                  {topic.accuracy}%
                </span>
              </div>
            ))}
            {strongest.length === 0 && (
              <div className="text-sm text-muted-foreground">
                Not enough data.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Weakest Topics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-orange-500" />
              Needs Review
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {weakest.map((topic) => (
              <div
                key={topic.name}
                className="flex justify-between items-center"
              >
                <span className="font-medium text-sm">{topic.name}</span>
                <span className="font-bold text-orange-600">
                  {topic.accuracy}%
                </span>
              </div>
            ))}
            {weakest.length === 0 && (
              <div className="text-sm text-muted-foreground">
                Not enough data.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function TargetIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
}
