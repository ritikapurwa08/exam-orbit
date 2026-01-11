"use client";

import { useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { collection, getDocs, query, orderBy, limit } from "firebase/firestore";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart3, TrendingUp, Target, Award, ArrowLeft } from "lucide-react";

// Recharts
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
} from "recharts";

type HistoryItem = {
  topic: string;
  score: number;
  totalQuestions: number;
  completedAt: string;
};

export default function StatisticsPage() {
  const router = useRouter();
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

  // Mock data if empty for visualization (REMOVE IN PROD if strictly real data only, but good for empty states)
  const displayData = data;
  // If you want to force mock data when empty:
  // const displayData = data.length > 0 ? data : MOCK_DATA;

  if (loading)
    return (
      <div className="container mx-auto p-8 space-y-4">
        <Skeleton className="h-12 w-1/3 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    );

  // Analysis Logic
  const totalQuizzes = displayData.length;
  const totalXP = displayData.reduce((acc, curr) => acc + curr.score * 10, 0);
  const avgAccuracy =
    totalQuizzes > 0
      ? Math.round(
          (displayData.reduce(
            (acc, curr) => acc + curr.score / curr.totalQuestions,
            0
          ) /
            totalQuizzes) *
            100
        )
      : 0;

  // Topic Map
  const topicMap: Record<
    string,
    { score: number; total: number; count: number }
  > = {};
  displayData.forEach((item) => {
    // Normalize topic name
    const topic = item.topic || "General";
    if (!topicMap[topic]) topicMap[topic] = { score: 0, total: 0, count: 0 };
    topicMap[topic].score += item.score;
    topicMap[topic].total += item.totalQuestions;
    topicMap[topic].count += 1;
  });

  const topicPerformance = Object.entries(topicMap)
    .map(([name, stats]) => ({
      name: name.length > 15 ? name.slice(0, 15) + "..." : name,
      fullTopic: name,
      accuracy: Math.round((stats.score / stats.total) * 100) || 0,
      count: stats.count,
    }))
    .sort((a, b) => b.accuracy - a.accuracy);

  // Chart Data: Recent Activity (Last 10)
  const recentActivity = displayData
    .slice(0, 10)
    .reverse()
    .map((item, i) => ({
      name: `Q${i + 1}`,
      topic: item.topic,
      score: Math.round((item.score / item.totalQuestions) * 100) || 0,
    }));

  // Chart Data: Topic Distribution (for Pie/Bar) - Top 5
  const topTopics = topicPerformance.slice(0, 5);

  const COLORS = ["#6366f1", "#8b5cf6", "#d946ef", "#ec4899", "#f43f5e"];

  return (
    <div className="flex flex-col min-h-screen bg-black text-white font-sans pb-24">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-6 pt-8 sticky top-0 bg-black/80 backdrop-blur-md z-10 border-b border-white/5">
        <button
          onClick={() => router.back()}
          className="p-2 -ml-2 rounded-full hover:bg-white/10 active:scale-95 transition-all text-slate-400 hover:text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold tracking-tight">Statistics</h1>
      </header>

      <main className="p-4 md:p-6 space-y-6 max-w-5xl mx-auto w-full">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-[#111111] border-white/5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-400">
                Total XP
              </CardTitle>
              <Award className="h-4 w-4 text-indigo-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">
                {totalXP.toLocaleString()}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Lifetime points earned
              </p>
            </CardContent>
          </Card>
          <Card className="bg-[#111111] border-white/5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-400">
                Avg Accuracy
              </CardTitle>
              <Target className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">
                {avgAccuracy}%
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Average across all quizzes
              </p>
            </CardContent>
          </Card>
          <Card className="bg-[#111111] border-white/5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-400">
                Quizzes Taken
              </CardTitle>
              <BarChart3 className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">
                {totalQuizzes}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Total attempts completed
              </p>
            </CardContent>
          </Card>
        </div>

        {displayData.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 bg-[#111111] rounded-2xl border border-white/5 text-center">
            <div className="bg-slate-800/50 p-4 rounded-full mb-4">
              <TrendingUp className="w-8 h-8 text-slate-500" />
            </div>
            <h3 className="text-lg font-bold mb-2">No Statistics Yet</h3>
            <p className="text-slate-400 max-w-xs mx-auto text-sm">
              Take your first quiz to see your performance analysis here.
            </p>
            <button
              onClick={() => router.push("/")}
              className="mt-6 px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full text-sm font-bold transition-colors"
            >
              Start Learning
            </button>
          </div>
        ) : (
          <>
            {/* Main Chart */}
            <Card className="bg-[#111111] border-white/5">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-white">
                  Recent Performance
                </CardTitle>
                <CardDescription className="text-slate-500">
                  Accuracy trend over the last 10 quizzes
                </CardDescription>
              </CardHeader>
              <CardContent className="pl-0">
                <div className="h-75 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={recentActivity}
                      margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                    >
                      <XAxis
                        dataKey="name"
                        stroke="#475569"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        stroke="#475569"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `${value}%`}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#1e293b",
                          border: "none",
                          borderRadius: "8px",
                          color: "#fff",
                        }}
                        cursor={{ fill: "rgba(255,255,255,0.05)" }}
                      />
                      <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                        {recentActivity.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={
                              entry.score >= 80
                                ? "#10b981"
                                : entry.score >= 50
                                ? "#f59e0b"
                                : "#ef4444"
                            }
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Topic Performance */}
              <Card className="bg-[#111111] border-white/5">
                <CardHeader>
                  <CardTitle className="text-lg font-bold text-white">
                    Subject Mastery
                  </CardTitle>
                  <CardDescription className="text-slate-500">
                    Average accuracy by subject
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {topTopics.map((topic, i) => (
                      <div key={topic.name} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="font-medium text-slate-300">
                            {topic.name}
                          </span>
                          <span
                            className={`font-bold ${
                              topic.accuracy >= 80
                                ? "text-emerald-400"
                                : "text-slate-400"
                            }`}
                          >
                            {topic.accuracy}%
                          </span>
                        </div>
                        <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${topic.accuracy}%`,
                              backgroundColor: COLORS[i % COLORS.length],
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Topic Distribution */}
              <Card className="bg-[#111111] border-white/5">
                <CardHeader>
                  <CardTitle className="text-lg font-bold text-white">
                    Focus Redistribution
                  </CardTitle>
                  <CardDescription className="text-slate-500">
                    Where you spend most of your time
                  </CardDescription>
                </CardHeader>
                <CardContent className="h-75 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={topTopics}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="count"
                      >
                        {topTopics.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#1e293b",
                          border: "none",
                          borderRadius: "8px",
                          color: "#fff",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
