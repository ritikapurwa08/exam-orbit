"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { format, isToday, isThisWeek, isThisMonth, parseISO } from "date-fns";
import {
  Search,
  Filter,
  Calendar,
  ChevronLeft,
  Clock,
  Trophy,
  History,
  MoreVertical,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";

type HistoryItem = {
  id: string;
  subject: string;
  topic: string;
  set: string;
  score: number;
  totalQuestions: number;
  completedAt: string;
};

export default function HistoryPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState<string>("All");
  const [timeFilter, setTimeFilter] = useState<string>("All");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.push("/login");
        return;
      }

      try {
        const res = await fetch(`/api/history?userId=${user.uid}`);
        const data = await res.json();
        if (data.history) {
          setHistory(data.history);
        }
      } catch (error) {
        console.error("Failed to fetch history", error);
      } finally {
        setLoading(false);
      }
    });

    return () => unsub();
  }, [router]);

  // Extract unique subjects for filter
  const subjects = useMemo(() => {
    const unique = new Set(history.map((h) => h.subject));
    return ["All", ...Array.from(unique)];
  }, [history]);

  // Filter and Sort Logic
  const filteredHistory = useMemo(() => {
    return history
      .filter((item) => {
        // Search
        const matchesSearch =
          item.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.subject.toLowerCase().includes(searchQuery.toLowerCase());

        // Subject Filter
        const matchesSubject =
          subjectFilter === "All" || item.subject === subjectFilter;

        // Time Filter
        let matchesTime = true;
        const date = parseISO(item.completedAt);
        if (timeFilter === "Today") matchesTime = isToday(date);
        else if (timeFilter === "This Week") matchesTime = isThisWeek(date);
        else if (timeFilter === "This Month") matchesTime = isThisMonth(date);

        return matchesSearch && matchesSubject && matchesTime;
      })
      .sort(
        (a, b) =>
          new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      ); // Latest first
  }, [history, searchQuery, subjectFilter, timeFilter]);

  const getScoreColor = (score: number, total: number) => {
    const percentage = (score / total) * 100;
    if (percentage >= 80)
      return "text-emerald-500 bg-emerald-500/10 border-emerald-500/20";
    if (percentage >= 50)
      return "text-yellow-500 bg-yellow-500/10 border-yellow-500/20";
    return "text-red-500 bg-red-500/10 border-red-500/20";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black p-4 space-y-4">
        <Skeleton className="h-12 w-full rounded-xl bg-slate-900" />
        <Skeleton className="h-32 w-full rounded-xl bg-slate-900" />
        <Skeleton className="h-32 w-full rounded-xl bg-slate-900" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white pb-20 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-black/80 backdrop-blur-md border-b border-white/10 px-4 py-4">
        <div className="max-w-xl mx-auto flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full hover:bg-white/10"
            onClick={() => router.back()}
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-lg font-bold">Quiz History</h1>
            <p className="text-xs text-slate-400">
              {filteredHistory.length} attempts found
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-xl mx-auto p-4 space-y-6">
        {/* Filters */}
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <Input
              placeholder="Search by topic or subject..."
              className="pl-9 bg-[#111111] border-white/10 text-white placeholder:text-slate-600 rounded-xl h-11 focus-visible:ring-indigo-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {/* Subject Filter */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full border-white/10 bg-[#111111] hover:bg-white/5 hover:text-white text-slate-300 gap-2 h-9"
                >
                  <Filter className="w-3.5 h-3.5" />
                  {subjectFilter === "All" ? "Subject" : subjectFilter}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                className="w-48 bg-[#111111] border-white/10 text-slate-300"
              >
                <DropdownMenuLabel>Filter by Subject</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-white/10" />
                {subjects.map((subject) => (
                  <DropdownMenuItem
                    key={subject}
                    onClick={() => setSubjectFilter(subject)}
                    className="focus:bg-white/10 focus:text-white cursor-pointer"
                  >
                    {subject}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Time Filter */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full border-white/10 bg-[#111111] hover:bg-white/5 hover:text-white text-slate-300 gap-2 h-9"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  {timeFilter === "All" ? "Time" : timeFilter}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                className="w-48 bg-[#111111] border-white/10 text-slate-300"
              >
                <DropdownMenuLabel>Filter by Time</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-white/10" />
                {["All", "Today", "This Week", "This Month"].map((time) => (
                  <DropdownMenuItem
                    key={time}
                    onClick={() => setTimeFilter(time)}
                    className="focus:bg-white/10 focus:text-white cursor-pointer"
                  >
                    {time}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* List */}
        <div className="space-y-3">
          {filteredHistory.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <History className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>No history found</p>
            </div>
          ) : (
            filteredHistory.map((item) => (
              <div
                key={item.id}
                className="bg-[#111111] border border-white/5 rounded-2xl p-4 flex gap-4 active:scale-[0.99] transition-transform"
              >
                {/* Score Badge */}
                <div
                  className={`flex flex-col items-center justify-center w-14 h-14 rounded-xl border ${getScoreColor(
                    item.score,
                    item.totalQuestions
                  )}`}
                >
                  <span className="text-lg font-bold">{item.score}</span>
                  <span className="text-[10px] opacity-80">
                    /{item.totalQuestions}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-white truncate pr-2">
                      {item.topic}
                    </h3>
                    <span className="text-[10px] text-slate-500 whitespace-nowrap mt-1">
                      {format(parseISO(item.completedAt), "MMM d, h:mm a")}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 mt-1 truncate">
                    {item.subject} • Set {item.set}
                  </p>

                  <div className="flex items-center gap-3 mt-3">
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 bg-white/5 px-2 py-0.5 rounded-full">
                      <Clock className="w-3 h-3" />
                      <span>Completed</span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
