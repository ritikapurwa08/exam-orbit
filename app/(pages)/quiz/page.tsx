"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { type Subject, SUBJECTS_DATA } from "@/types/quiz.types";
import { Icons } from "@/components/icons";
import { db, auth } from "@/lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

// Mapped styling for categories
const CATEGORY_STYLES: Record<
  Subject,
  { icon: keyof typeof Icons; color: string; gradient: string }
> = {
  "Rajasthan History": {
    icon: "Landmark",
    color: "text-orange-500",
    gradient: "from-orange-500/20 to-orange-500/5",
  },
  "Rajasthan Art & Culture": {
    icon: "Palette",
    color: "text-rose-500",
    gradient: "from-rose-500/20 to-rose-500/5",
  },
  "Rajasthan Geography": {
    icon: "Globe",
    color: "text-emerald-500",
    gradient: "from-emerald-500/20 to-emerald-500/5",
  },
  "Rajasthan Polity & Politics": {
    icon: "Scale", // Or Scale if available
    color: "text-blue-500",
    gradient: "from-blue-500/20 to-blue-500/5",
  },
};

export default function QuizSelectionPage() {
  const router = useRouter();
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);

  const [loading, setLoading] = useState(false);
  const [topicStats, setTopicStats] = useState<
    Record<string, { total: number; completed: number }>
  >({});
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [user, setUser] = useState<any>(null);

  const handleBack = () => {
    setSelectedSubject(null);
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  useEffect(() => {
    async function fetchStats() {
      if (!selectedSubject) return;
      setLoading(true);
      try {
        // 1. Fetch all questions for this subject to count sets
        const questionsQ = query(
          collection(db, "questions"),
          where("subject", "==", selectedSubject)
        );
        const questionsSnap = await getDocs(questionsQ);

        const stats: Record<string, { total: number; completed: number }> = {};

        // Initialize all topics with 0
        SUBJECTS_DATA[selectedSubject].forEach((t) => {
          stats[t] = { total: 0, completed: 0 };
        });

        const topicSetsMap: Record<string, Set<string>> = {};

        questionsSnap.docs.forEach((doc) => {
          const data = doc.data();
          const t = data.topic;
          const s = data.set || "Default Set";

          if (t && stats[t]) {
            if (!topicSetsMap[t]) topicSetsMap[t] = new Set();
            topicSetsMap[t].add(s);
          }
        });

        // Update totals
        Object.entries(topicSetsMap).forEach(([t, sets]) => {
          if (stats[t]) stats[t].total = sets.size;
        });

        // 2. Fetch User History
        if (user) {
          const historyQ = query(
            collection(db, "users", user.uid, "history"),
            where("subject", "==", selectedSubject)
          );
          const historySnap = await getDocs(historyQ);

          const completedMap: Record<string, Set<string>> = {};
          historySnap.docs.forEach((doc) => {
            const data = doc.data();
            const t = data.topic;
            const s = data.set;
            if (t && s && stats[t]) {
              if (!completedMap[t]) completedMap[t] = new Set();
              completedMap[t].add(s);
            }
          });

          Object.entries(completedMap).forEach(([t, sets]) => {
            if (stats[t]) stats[t].completed = sets.size;
          });
        }

        setTopicStats(stats);
      } catch (e) {
        console.error("Failed to fetch stats", e);
        toast.error("Could not load topic statistics");
      } finally {
        setLoading(false);
      }
    }

    if (selectedSubject) {
      fetchStats();
    }
  }, [selectedSubject, user]);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-black pb-24">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-black/80 backdrop-blur-md p-4 flex items-center gap-4 border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => (selectedSubject ? handleBack() : router.back())}
          className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <Icons.ArrowLeft className="w-6 h-6 text-slate-900 dark:text-white" />
        </button>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white flex-1 truncate">
          {selectedSubject ? selectedSubject : "Study & Practice"}
        </h1>
      </header>

      <main className="flex-1 p-4 max-w-xl mx-auto w-full">
        {!selectedSubject ? (
          <div className="space-y-6">
            {/* Search Bar */}
            <div className="relative">
              <Icons.Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search subjects or topics..."
                className="w-full h-12 pl-12 pr-4 rounded-xl bg-slate-100 dark:bg-slate-900 border-none outline-none focus:ring-2 focus:ring-primary/50 text-slate-900 dark:text-white placeholder:text-slate-500"
              />
            </div>

            {/* Categories Grid */}
            <div className="grid grid-cols-1 gap-4">
              {(Object.keys(SUBJECTS_DATA) as Subject[]).map((subject) => {
                const style = CATEGORY_STYLES[subject] || {
                  icon: "BookOpen",
                  color: "text-primary",
                  gradient: "from-primary/20",
                };
                const Icon = Icons[style.icon];

                return (
                  <div
                    key={subject}
                    onClick={() => setSelectedSubject(subject)}
                    className={`relative p-4 rounded-2xl bg-linear-to-br ${style.gradient} border border-slate-200 dark:border-slate-800 cursor-pointer overflow-hidden group active:scale-[0.98] transition-all`}
                  >
                    <div className="flex items-center gap-4 z-10 relative">
                      <div
                        className={`size-14 rounded-xl bg-white dark:bg-slate-900 flex items-center justify-center shadow-sm ${style.color}`}
                      >
                        <Icon className="w-8 h-8" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">
                          {subject}
                        </h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                          {SUBJECTS_DATA[subject].length} Topics
                        </p>
                      </div>
                      <div className="size-8 rounded-full bg-white/50 dark:bg-black/20 flex items-center justify-center">
                        <Icons.ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-primary transition-colors" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div
              className={`p-6 rounded-2xl bg-linear-to-br from-primary/10 to-transparent border border-primary/20 mb-6`}
            >
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                Select a Topic
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                Choose a specific area to test your knowledge.
              </p>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-20 w-full rounded-xl" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {SUBJECTS_DATA[selectedSubject].map((topic, index) => {
                  const stats = topicStats[topic] || { total: 0, completed: 0 };
                  const isAvailable = stats.total > 0;
                  const isCompleted =
                    isAvailable && stats.completed >= stats.total;

                  return (
                    <div
                      key={index}
                      onClick={() => {
                        if (!isAvailable) {
                          toast.info(
                            "No quizzes available for this topic yet. Check back soon!"
                          );
                          return;
                        }
                        router.push(
                          `/quiz/${encodeURIComponent(
                            selectedSubject
                          )}/${encodeURIComponent(topic)}`
                        );
                      }}
                      className={`group relative p-4 rounded-xl border transition-all active:scale-[0.99]
                            ${
                              isAvailable
                                ? "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-primary/50 cursor-pointer"
                                : "bg-slate-50/50 dark:bg-slate-900/40 border-slate-100 dark:border-slate-800 opacity-60 cursor-not-allowed"
                            }
                        `}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div
                            className={`size-10 rounded-full flex items-center justify-center
                                    ${
                                      isAvailable
                                        ? "bg-primary/10 text-primary"
                                        : "bg-slate-100 dark:bg-slate-800 text-slate-400"
                                    }`}
                          >
                            {isCompleted ? (
                              <Icons.Check className="w-5 h-5" />
                            ) : (
                              <Icons.Zap className="w-5 h-5" />
                            )}
                          </div>
                          <div>
                            <h3
                              className={`font-medium ${
                                isAvailable
                                  ? "text-slate-900 dark:text-white"
                                  : "text-teal-100  dark:text-teal-100"
                              }`}
                            >
                              {topic}
                            </h3>
                            <div className="flex items-center gap-2 mt-1">
                              <span
                                className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                                  isAvailable
                                    ? "bg-blue-100  text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                                    : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                                }`}
                              >
                                {stats.total} Sets
                              </span>
                              {isAvailable && stats.completed > 0 && (
                                <span className="text-xs text-green-600 dark:text-green-400 font-medium">
                                  • {stats.completed} Completed
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {isAvailable && (
                          <Icons.ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-primary transition-colors" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
