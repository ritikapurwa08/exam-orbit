"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import {
  collection,
  doc,
  getDoc,
  query,
  where,
  getCountFromServer,
} from "firebase/firestore";

import {
  Flame,
  Trophy,
  Star,
  BookOpen,
  ChevronRight,
  Globe,
  Ghost,
  ArrowRight,
  LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { IMAGES } from "@/lib/images";
import Image from "next/image";
import { formatDistanceToNow } from "date-fns";

type DashboardStats = {
  xp: number;
  streak: number;
  rank: number;
};

type HistoryItem = {
  id: string;
  subject: string;
  topic: string;
  set: string;
  score: number;
  totalQuestions: number;
  completedAt: string;
};

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    xp: 0,
    streak: 0,
    rank: 0,
  });
  const [recentHistory, setRecentHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        try {
          // 1. Fetch User Stats (XP, Streak)
          const userRef = doc(db, "users", currentUser.uid);
          const userSnap = await getDoc(userRef);
          const userData = userSnap.data();
          const currentXp = userData?.xp || 0;

          // 2. Fetch Rank (Count users with more XP)
          const usersRef = collection(db, "users");
          const rankQuery = query(usersRef, where("xp", ">", currentXp));
          const rankSnap = await getCountFromServer(rankQuery);
          const rank = rankSnap.data().count + 1;

          setStats({
            xp: currentXp,
            streak: userData?.streak || 0,
            rank,
          });

          // 3. Fetch Recent History
          const historyRes = await fetch(
            `/api/history?userId=${currentUser.uid}`
          );
          const historyData = await historyRes.json();
          if (historyData.history) {
            setRecentHistory(historyData.history.slice(0, 3));
          }
        } catch (error) {
          console.error("Error fetching dashboard data:", error);
        }
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const userName = user?.displayName?.split(" ")[0] || "User";

  if (loading) {
    return <DashboardSkeleton />;
  }

  const latestActivity = recentHistory[0];

  return (
    <div className="min-h-screen bg-black text-white pb-32 w-full max-w-[100vw] overflow-x-hidden">
      {/* TOP BAR */}
      <header className="sticky top-0 z-30 bg-black/80 backdrop-blur-xl border-b border-white/5 px-6 py-6">
        <div className="flex justify-between items-center w-full">
          <div>
            <span className="text-[10px] font-bold tracking-widest text-slate-500 uppercase block mb-1">
              Welcome Back
            </span>
            <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
              Hi, {userName} <span className="text-xl">👋</span>
            </h1>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/profile"
              className="size-10 rounded-full bg-slate-800 border-2 border-slate-700/50 overflow-hidden relative group"
            >
              <Image
                src={user?.photoURL || IMAGES.USER_AVATAR}
                alt="Profile"
                height={100}
                width={100}
                className="w-full h-full object-cover transition-transform group-hover:scale-110"
              />
            </Link>
          </div>
        </div>
      </header>

      <main className="px-5 py-8 space-y-10 w-full max-w-lg mx-auto md:max-w-2xl lg:max-w-4xl">
        {/* STATS GRID */}
        <div className="grid grid-cols-3 gap-4">
          <StatCard
            icon={Flame}
            label="Streak"
            value={`${stats.streak} Days`}
            color="text-orange-500"
            gradient="from-orange-500/20 to-red-500/5 text-orange-500"
            border="border-orange-500/20"
          />
          <StatCard
            icon={Star}
            label="Total XP"
            value={stats.xp.toLocaleString()}
            color="text-yellow-400"
            gradient="from-yellow-500/20 to-amber-500/5 text-yellow-400"
            border="border-yellow-500/20"
          />
          <StatCard
            icon={Trophy}
            label="Rank"
            value={`#${stats.rank}`}
            color="text-violet-500"
            gradient="from-violet-500/20 to-purple-500/5 text-violet-500"
            border="border-violet-500/20"
          />
        </div>

        {/* JUMP BACK IN */}
        <div className="w-full space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-bold text-slate-400 tracking-widest uppercase">
              Jump Back In
            </h2>
            <Link
              href="/history"
              className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300"
            >
              View All
            </Link>
          </div>

          {latestActivity ? (
            <div className="bg-[#1a1a24] rounded-3xl p-6 border border-white/5 relative overflow-hidden group hover:border-indigo-500/30 transition-all cursor-pointer shadow-lg shadow-black/50">
              {/* Background Glow */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 blur-[80px] rounded-full translate-x-1/3 -translate-y-1/3 pointer-events-none group-hover:bg-indigo-600/20 transition-all duration-500" />

              <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-6">
                <div className="size-14 rounded-2xl bg-linear-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 shrink-0">
                  <BookOpen className="w-7 h-7" />
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-xl text-white truncate mb-1">
                    {latestActivity.topic}
                  </h4>
                  <p className="text-sm text-slate-400 truncate flex items-center gap-2">
                    {latestActivity.subject}
                    <span className="size-1 rounded-full bg-slate-600" />
                    Last attempt:{" "}
                    {formatDistanceToNow(
                      new Date(latestActivity.completedAt)
                    )}{" "}
                    ago
                  </p>
                </div>

                <Link href={`/learn`} className="w-full md:w-auto">
                  <Button className="w-full md:w-auto h-12 px-6 rounded-xl bg-white text-black hover:bg-slate-200 font-bold text-sm shadow-md transition-transform active:scale-95">
                    Continue Learning <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-[#1a1a24] rounded-3xl p-8 border border-white/5 text-center flex flex-col items-center justify-center gap-4 border-dashed">
              <div className="size-16 rounded-full bg-slate-800/50 flex items-center justify-center mb-2">
                <Ghost className="size-8 text-slate-500" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white">
                  No activity yet
                </h3>
                <p className="text-sm text-slate-500">
                  Start a quiz to see your progress here!
                </p>
              </div>
              <Link href="/learn">
                <Button
                  variant="outline"
                  className="mt-2 rounded-xl border-white/10 hover:bg-white/5 hover:text-white"
                >
                  Start First Quiz
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* DAILY CHALLENGE */}
        <div className="w-full space-y-4">
          <h2 className="text-xs font-bold text-slate-400 tracking-widest uppercase px-1">
            Daily Challenge
          </h2>
          <div className="bg-linear-to-br from-[#151520] to-[#0f0f16] rounded-3xl p-6 border border-white/5 relative overflow-hidden">
            <div className="relative z-10 flex flex-col items-center text-center">
              <span className="text-emerald-400 text-[10px] font-bold tracking-widest uppercase mb-4 py-1 px-3 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                Word of the Day
              </span>

              <div className="mb-6">
                <h3 className="text-4xl md:text-5xl font-black italic tracking-tighter text-white mb-2">
                  Serendipity
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed max-w-sm mx-auto">
                  The occurrence and development of events by chance in a happy
                  or beneficial way.
                </p>
              </div>

              <Link href="/learn/words" className="w-full max-w-xs">
                <Button className="w-full h-12 rounded-xl bg-linear-to-tr from-emerald-500 to-teal-400 hover:opacity-90 text-white font-bold text-base shadow-lg shadow-emerald-500/20 group">
                  Learn Now{" "}
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* RECENT QUIZZES */}
        {recentHistory.length > 0 && (
          <div className="w-full space-y-4">
            <h2 className="text-xs font-bold text-slate-400 tracking-widest uppercase px-1">
              Recent Attempts
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {recentHistory.map((item, i) => (
                <div
                  key={item.id + i}
                  className="bg-[#1a1a24] border border-white/5 rounded-2xl p-4 flex flex-col justify-between min-h-35 hover:border-white/10 transition-colors group"
                >
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <div
                        className={`size-10 rounded-full bg-slate-800/50 flex items-center justify-center text-slate-300 group-hover:bg-slate-800 transition-colors`}
                      >
                        <Globe className="w-5 h-5" />
                      </div>
                      <span
                        className={`text-xs font-bold px-2 py-1 rounded-md ${
                          item.score / item.totalQuestions >= 0.8
                            ? "bg-green-500/20 text-green-400"
                            : item.score / item.totalQuestions >= 0.5
                            ? "bg-yellow-500/20 text-yellow-400"
                            : "bg-red-500/20 text-red-400"
                        }`}
                      >
                        {Math.round((item.score / item.totalQuestions) * 100)}%
                      </span>
                    </div>
                    <h4 className="font-bold text-sm text-white leading-tight mb-1 line-clamp-2">
                      {item.topic}
                    </h4>
                    <p className="text-[10px] text-slate-500 truncate">
                      {item.subject}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  color: string;
  gradient: string;
  border: string;
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
  gradient,
  border,
}: StatCardProps) {
  return (
    <div
      className={`bg-[#1a1a1a] rounded-2xl p-4 flex flex-col items-center justify-center gap-1.5 min-w-0 border ${border} relative overflow-hidden group`}
    >
      <div
        className={`absolute inset-0 bg-linear-to-br ${gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
      />
      <Icon
        className={`w-5 h-5 ${color} mb-1 relative z-10`}
        fill="currentColor"
      />
      <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold truncate w-full text-center relative z-10">
        {label}
      </span>
      <span className="text-lg font-bold text-white truncate w-full text-center relative z-10">
        {value}
      </span>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col min-h-screen bg-black p-6 space-y-8">
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <Skeleton className="h-3 w-24 bg-slate-900" />
          <Skeleton className="h-8 w-48 bg-slate-900" />
        </div>
        <Skeleton className="size-12 rounded-full bg-slate-900" />
      </div>
      <div className="grid grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-28 rounded-2xl bg-slate-900" />
        ))}
      </div>
      <Skeleton className="h-48 rounded-3xl bg-slate-900" />
      <Skeleton className="h-64 rounded-3xl bg-slate-900" />
    </div>
  );
}
