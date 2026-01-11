"use client";

import { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Icons } from "@/components/icons";
import { Button } from "@/components/ui/button";

// Mock Data for now - waiting for backend integration
const LEADERS = [
  { id: 1, name: "Alex Johnson", xp: 2400, rank: 1, avatar: null },
  { id: 2, name: "Sarah Smith", xp: 2150, rank: 2, avatar: null },
  { id: 3, name: "Mike Brown", xp: 1900, rank: 3, avatar: null },
  { id: 4, name: "Emily Davis", xp: 1850, rank: 4, avatar: null },
  { id: 5, name: "Chris Wilson", xp: 1700, rank: 5, avatar: null },
  { id: 6, name: "Jessica Taylor", xp: 1650, rank: 6, avatar: null },
  { id: 7, name: "David Anderson", xp: 1500, rank: 7, avatar: null },
  { id: 8, name: "You", xp: 1200, rank: 42, avatar: null, isMe: true },
];

export default function RankingPage() {
  const [filter, setFilter] = useState<"weekly" | "allTime">("weekly");

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white/80 dark:bg-black/80 backdrop-blur-xl border-b border-slate-200 dark:border-white/10 px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            Leaderboard
          </h1>
          <div className="flex gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
            <button
              onClick={() => setFilter("weekly")}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                filter === "weekly"
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Weekly
            </button>
            <button
              onClick={() => setFilter("allTime")}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                filter === "allTime"
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              All Time
            </button>
          </div>
        </div>
      </div>

      <main className="px-4 py-6 max-w-xl mx-auto space-y-6">
        {/* Top 3 Podium */}
        <div className="flex items-end justify-center gap-4 mb-8 pt-4">
          {/* 2nd Place */}
          <div className="flex flex-col items-center">
            <div className="relative mb-2">
              <Avatar className="size-16 border-4 border-slate-200 dark:border-slate-800">
                <AvatarFallback className="bg-slate-100 dark:bg-slate-900 text-slate-500 font-bold">
                  SS
                </AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-[10px] font-bold px-2 py-0.5 rounded-full border border-white dark:border-black">
                #2
              </div>
            </div>
            <span className="font-bold text-sm text-slate-900 dark:text-white mt-1">
              Sarah
            </span>
            <span className="text-xs font-bold text-slate-500">2150 XP</span>
          </div>

          {/* 1st Place */}
          <div className="flex flex-col items-center -mt-8 relative z-10">
            <div className="relative mb-2">
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-yellow-400 animate-bounce">
                <Icons.Crown className="size-6 fill-current" />
              </div>
              <Avatar className="size-20 border-4 border-yellow-400 shadow-[0_0_20px_rgba(250,204,21,0.3)]">
                <AvatarFallback className="bg-yellow-100 text-yellow-700 font-bold">
                  AJ
                </AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-yellow-400 text-yellow-950 text-xs font-bold px-2.5 py-0.5 rounded-full border-2 border-white dark:border-black">
                #1
              </div>
            </div>
            <span className="font-bold text-base text-slate-900 dark:text-white mt-2">
              Alex
            </span>
            <span className="text-sm font-bold text-yellow-500">2400 XP</span>
          </div>

          {/* 3rd Place */}
          <div className="flex flex-col items-center">
            <div className="relative mb-2">
              <Avatar className="size-16 border-4 border-orange-200 dark:border-orange-900/50">
                <AvatarFallback className="bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 font-bold">
                  MB
                </AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-orange-200 dark:bg-orange-900 text-orange-800 dark:text-orange-200 text-[10px] font-bold px-2 py-0.5 rounded-full border border-white dark:border-black">
                #3
              </div>
            </div>
            <span className="font-bold text-sm text-slate-900 dark:text-white mt-1">
              Mike
            </span>
            <span className="text-xs font-bold text-slate-500">1900 XP</span>
          </div>
        </div>

        {/* List */}
        <div className="space-y-2">
          {LEADERS.slice(3).map((user) => (
            <div
              key={user.id}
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
                  {user.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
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
                <p className="text-[10px] text-slate-500">Level 12</p>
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
        </div>
      </main>
    </div>
  );
}
