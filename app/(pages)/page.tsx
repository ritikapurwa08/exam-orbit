"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth } from "@/lib/firebase";

import {
  Bell,
  Flame,
  Trophy,
  Star,
  Volume2,
  Zap,
  BookOpen,
  ChevronRight,
  Calculator,
  Gavel,
  Globe,
  Play,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/custom-breadcrumb";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { IMAGES } from "@/lib/images";
import Image from "next/image";

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [userName, setUserName] = useState("Guest");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        setUserName(
          currentUser.displayName?.split(" ")[0] ||
            currentUser.email?.split("@")[0] ||
            "User"
        );

        // Could fetch real XP/Streak here later
        // const ref = doc(db, "users", currentUser.uid);
        // const snap = await getDoc(ref);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col h-screen bg-black p-4 space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-40 bg-slate-800" />
          <Skeleton className="size-10 rounded-full bg-slate-800" />
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-2xl bg-slate-800" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-3xl bg-slate-800" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white pb-32 w-full max-w-[100vw] overflow-x-hidden">
      {/* TOP BAR */}
      <header className="sticky top-0 z-30 bg-black/80 backdrop-blur-xl border-b border-white/5 px-4 pt-10 pb-4">
        <div className="flex justify-between items-start mb-1">
          <span className="text-[10px] font-bold tracking-widest text-slate-500 uppercase">
            Home
          </span>
        </div>
        <div className="flex justify-between items-center w-full">
          <h1 className="text-xl font-bold tracking-tight truncate max-w-[65%]">
            Good Evening, {userName}
          </h1>
          <div className="flex items-center gap-3 shrink-0">
            <button className="relative p-2 text-slate-400 hover:text-white transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 size-1.5 bg-red-500 rounded-full border-2 border-black" />
            </button>
            <Link
              href="/profile"
              className="size-8 rounded-full bg-slate-800 border-2 border-slate-700 overflow-hidden"
            >
              <Image
                src={user?.photoURL || IMAGES.USER_AVATAR}
                alt="Profile"
                height={100}
                width={100}
                className="w-full h-full object-cover"
              />
            </Link>
          </div>
        </div>
      </header>

      <main className="px-4 py-6 space-y-8 w-full max-w-full">
        {/* STATS GRID */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-[#1a1a1a] rounded-2xl p-4 flex flex-col items-center justify-center gap-1.5 min-w-0">
            <Flame
              className="w-5 h-5 text-[#FF5D2C] mb-0.5"
              fill="currentColor"
            />
            <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold truncate w-full text-center">
              Streak
            </span>
            <span className="text-lg font-bold text-white truncate w-full text-center">
              12 Days
            </span>
          </div>
          <div className="bg-[#1a1a1a] rounded-2xl p-4 flex flex-col items-center justify-center gap-1.5 min-w-0">
            <Star
              className="w-5 h-5 text-[#FFD700] mb-0.5"
              fill="currentColor"
            />
            <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold truncate w-full text-center">
              Total XP
            </span>
            <span className="text-lg font-bold text-white truncate w-full text-center">
              2,400
            </span>
          </div>
          <div className="bg-[#1a1a1a] rounded-2xl p-4 flex flex-col items-center justify-center gap-1.5 min-w-0">
            <Trophy
              className="w-5 h-5 text-[#8B5CF6] mb-0.5"
              fill="currentColor"
            />
            <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold truncate w-full text-center">
              Rank
            </span>
            <span className="text-lg font-bold text-white truncate w-full text-center">
              #42
            </span>
          </div>
        </div>

        {/* DAILY CHALLENGE CARD */}
        <div className="w-full">
          <h2 className="text-xs font-bold text-slate-500 tracking-widest uppercase mb-3">
            Daily Challenge
          </h2>
          <div className="bg-[#151520] rounded-3xl p-6 border border-white/5 relative overflow-hidden w-full">
            {/* Background Glow */}
            <div className="absolute top-0 right-0 w-56 h-56 bg-indigo-600/10 blur-[80px] rounded-full translate-x-1/3 -translate-y-1/3 pointer-events-none" />

            <div className="relative z-10 text-center flex flex-col items-center">
              <span className="text-indigo-400 text-[10px] font-bold tracking-widest uppercase mb-3">
                Word of the Day
              </span>

              <div className="flex items-center gap-3 mb-4">
                <h3 className="text-4xl font-black italic tracking-tighter text-white">
                  Serendipity
                </h3>
                <button className="size-8 rounded-full bg-slate-800/50 flex items-center justify-center text-slate-400 hover:text-white transition-colors">
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              <p className="text-slate-400 text-sm leading-relaxed mb-6 text-center max-w-[90%]">
                The occurrence and development of events by chance in a happy or
                beneficial way.
              </p>

              <Link href="/learn/words" className="w-full">
                <Button className="w-full h-12 rounded-xl bg-linear-to-r from-[#6366f1] to-[#8b5cf6] hover:opacity-90 text-white font-bold text-base shadow-lg shadow-indigo-500/20">
                  <span className="mr-2">⚡</span>
                  Learn Now
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* JUMP BACK IN */}
        <div className="w-full">
          <h2 className="text-xs font-bold text-slate-500 tracking-widest uppercase mb-3">
            Jump Back In
          </h2>
          <div className="bg-[#1a1a1a] rounded-2xl p-5 border border-white/5 w-full">
            <div className="flex items-center gap-4 mb-5">
              <div className="size-12 rounded-xl bg-[#2a2a35] flex items-center justify-center text-indigo-400 shrink-0">
                <BookOpen className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center mb-1">
                  <h4 className="font-bold text-base text-white truncate mr-2">
                    Rajasthan History
                  </h4>
                  <span className="text-indigo-400 font-bold text-sm shrink-0">
                    80%
                  </span>
                </div>
                <p className="text-xs text-slate-500 truncate">
                  Module 4: The Marwar Kingdom
                </p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="h-2 w-full bg-[#2a2a35] rounded-full overflow-hidden mb-5">
              <div className="h-full w-[80%] bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
            </div>

            <Button className="w-full h-12 rounded-xl bg-[#2a2a35] hover:bg-[#3a3a45] text-white font-semibold text-sm border border-white/5">
              Continue Lesson <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>

        {/* RECENT QUIZZES */}
        <div className="w-full">
          <h2 className="text-xs font-bold text-slate-500 tracking-widest uppercase mb-3">
            Recent Quizzes
          </h2>
          <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar -mx-4 px-4 snap-x">
            {[
              {
                title: "Modern India",
                icon: Globe,
                color: "text-blue-400",
                bg: "bg-blue-900/10",
              },
              {
                title: "Quantitative",
                icon: Calculator,
                color: "text-purple-400",
                bg: "bg-purple-900/10",
              },
              {
                title: "Constitution",
                icon: Gavel,
                color: "text-orange-400",
                bg: "bg-orange-900/10",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="min-w-[140px] bg-[#1a1a1a] border border-white/5 rounded-2xl p-4 flex flex-col justify-between h-36 snap-start hover:border-white/10 transition-colors cursor-pointer shrink-0"
              >
                <div
                  className={`size-10 rounded-full ${item.bg} flex items-center justify-center mb-3`}
                >
                  <item.icon className={`w-5 h-5 ${item.color}`} />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white mb-1 truncate w-full">
                    {item.title}
                  </h4>
                  <p className="text-[10px] text-slate-500">12 Lessons</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
