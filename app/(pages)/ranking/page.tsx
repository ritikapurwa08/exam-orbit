"use client";

import { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Icons } from "@/components/icons";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import type { User } from "@/types/user.types";

export default function RankingPage() {
  const [filter, setFilter] = useState<
    "today" | "weekly" | "monthly" | "allTime"
  >("allTime");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [leaders, setLeaders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    // Get current user
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (u) {
        // Fetch comprehensive user data if needed, or just use basic auth info
        setCurrentUser(u as unknown as User);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    async function fetchLeaders() {
      setLoading(true);
      try {
        const { collection, query, orderBy, limit, getDocs } = await import(
          "firebase/firestore"
        );
        const { db } = await import("@/lib/firebase");

        let q;
        const now = new Date();

        if (filter === "allTime") {
          q = query(collection(db, "users"), orderBy("xp", "desc"), limit(50));
        } else {
          let collectionPath = "";
          if (filter === "today") {
            const dateStr = now.toISOString().split("T")[0];
            collectionPath = `leaderboards/daily_${dateStr}/scores`;
          } else if (filter === "weekly") {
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
            collectionPath = `leaderboards/weekly_${weekStr}/scores`;
          } else if (filter === "monthly") {
            const monthStr = now.toISOString().slice(0, 7);
            collectionPath = `leaderboards/monthly_${monthStr}/scores`;
          }

          q = query(
            collection(db, collectionPath),
            orderBy("xp", "desc"),
            limit(50)
          );
        }

        const snap = await getDocs(q);
        const data = snap.docs.map((doc) => {
          const d = doc.data();
          // Normalize data structure since "users" and "leaderboards" might differ slightly
          return {
            id: doc.id,
            uid: doc.id,
            name: d.displayName || d.user?.displayName || "Anonymous",
            xp: d.xp || 0,
            avatar: d.photoURL || d.user?.photoURL || null,
            isMe: doc.id === currentUser?.uid,
          };
        });

        // Re-rank manually just in case, though query should handle it
        data.sort((a, b) => b.xp - a.xp);

        // Assign ranks
        const rankedData = data.map((item, index) => ({
          ...item,
          rank: index + 1,
        }));

        setLeaders(rankedData);
      } catch (error) {
        console.error("Error fetching leaderboard:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchLeaders();
  }, [filter, currentUser?.uid]);

  const top3 = leaders.slice(0, 3);
  const rest = leaders.slice(3);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white/80 dark:bg-black/80 backdrop-blur-xl border-b border-slate-200 dark:border-white/10 px-4 py-4">
        <div className="flex flex-col gap-4 mb-2">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            Leaderboard
          </h1>
          <div className="flex gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl overflow-x-auto no-scrollbar">
            {(["today", "weekly", "monthly", "allTime"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`flex-1 px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
                  filter === f
                    ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {f === "today"
                  ? "Today"
                  : f === "weekly"
                  ? "Weekly"
                  : f === "monthly"
                  ? "Monthly"
                  : "All Time"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="px-4 py-6 max-w-xl mx-auto space-y-6">
        {loading ? (
          <div className="space-y-4">
            <div className="h-40 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
            <div className="h-16 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
            <div className="h-16 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
          </div>
        ) : (
          <>
            {/* Top 3 Podium */}
            {leaders.length > 0 && (
              <div className="flex items-end justify-center gap-4 mb-8 pt-4">
                {/* 2nd Place */}
                {leaders[1] && (
                  <div className="flex flex-col items-center">
                    <div className="relative mb-2">
                      <Avatar className="size-16 border-4 border-slate-200 dark:border-slate-800">
                        <AvatarFallback className="bg-slate-100 dark:bg-slate-900 text-slate-500 font-bold">
                          {leaders[1].name.charAt(0)}
                        </AvatarFallback>
                        {leaders[1].avatar && (
                          <AvatarImage src={leaders[1].avatar} />
                        )}
                      </Avatar>
                      <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-[10px] font-bold px-2 py-0.5 rounded-full border border-white dark:border-black">
                        #2
                      </div>
                    </div>
                    <span className="font-bold text-sm text-slate-900 dark:text-white mt-1 max-w-[80px] truncate text-center">
                      {leaders[1].name}
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      {leaders[1].xp} XP
                    </span>
                  </div>
                )}

                {/* 1st Place */}
                {leaders[0] && (
                  <div className="flex flex-col items-center -mt-8 relative z-10">
                    <div className="relative mb-2">
                      <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-yellow-400 animate-bounce">
                        <Icons.Crown className="size-6 fill-current" />
                      </div>
                      <Avatar className="size-20 border-4 border-yellow-400 shadow-[0_0_20px_rgba(250,204,21,0.3)]">
                        <AvatarFallback className="bg-yellow-100 text-yellow-700 font-bold">
                          {leaders[0].name.charAt(0)}
                        </AvatarFallback>
                        {leaders[0].avatar && (
                          <AvatarImage src={leaders[0].avatar} />
                        )}
                      </Avatar>
                      <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-yellow-400 text-yellow-950 text-xs font-bold px-2.5 py-0.5 rounded-full border-2 border-white dark:border-black">
                        #1
                      </div>
                    </div>
                    <span className="font-bold text-base text-slate-900 dark:text-white mt-2 max-w-[100px] truncate text-center">
                      {leaders[0].name}
                    </span>
                    <span className="text-sm font-bold text-yellow-500">
                      {leaders[0].xp} XP
                    </span>
                  </div>
                )}

                {/* 3rd Place */}
                {leaders[2] && (
                  <div className="flex flex-col items-center">
                    <div className="relative mb-2">
                      <Avatar className="size-16 border-4 border-orange-200 dark:border-orange-900/50">
                        <AvatarFallback className="bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 font-bold">
                          {leaders[2].name.charAt(0)}
                        </AvatarFallback>
                        {leaders[2].avatar && (
                          <AvatarImage src={leaders[2].avatar} />
                        )}
                      </Avatar>
                      <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-orange-200 dark:bg-orange-900 text-orange-800 dark:text-orange-200 text-[10px] font-bold px-2 py-0.5 rounded-full border border-white dark:border-black">
                        #3
                      </div>
                    </div>
                    <span className="font-bold text-sm text-slate-900 dark:text-white mt-1 max-w-[80px] truncate-text-center">
                      {leaders[2].name}
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      {leaders[2].xp} XP
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* List */}
            <div className="space-y-2">
              {leaders.slice(3).map((user) => (
                <div
                  key={user.uid}
                  className={`flex items-center gap-4 p-3 rounded-2xl border ${
                    user.isMe
                      ? "bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/30"
                      : "bg-white dark:bg-[#1a1a1a] border-slate-100 dark:border-white/5"
                  }`}
                >
                  <span className="font-bold text-sm text-slate-400 w-6 text-center">
                    {user.rank}
                  </span>
                  <Avatar className="size-10 border border-slate-200 dark:border-white/10">
                    <AvatarFallback className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-500">
                      {user.name.charAt(0)}
                    </AvatarFallback>
                    {user.avatar && <AvatarImage src={user.avatar} />}
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <h4
                      className={`font-bold text-sm truncate ${
                        user.isMe
                          ? "text-indigo-600 dark:text-indigo-400"
                          : "text-slate-900 dark:text-white"
                      }`}
                    >
                      {user.name} {user.isMe && "(You)"}
                    </h4>
                    {/* Level calculation is a placeholder for now */}
                    <p className="text-[10px] text-slate-500">
                      Level {Math.floor(user.xp / 1000) + 1}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-black text-sm text-slate-900 dark:text-white block">
                      {user.xp}
                    </span>
                    <span className="text-[10px] text-slate-400 uppercase font-bold">
                      XP
                    </span>
                  </div>
                </div>
              ))}
              {leaders.length === 0 && (
                <div className="text-center py-10 text-slate-500">
                  No data available for this period yet.
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
