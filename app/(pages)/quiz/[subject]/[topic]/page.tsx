"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { Icons } from "@/components/icons";
import { Skeleton } from "@/components/ui/skeleton";

export default function SetSelectionPage() {
  const params = useParams();
  const router = useRouter();

  // Decode URL params
  const subject = decodeURIComponent(params.subject as string);
  const topic = decodeURIComponent(params.topic as string);

  const [loading, setLoading] = useState(true);
  const [sets, setSets] = useState<Record<string, number>>({}); // { "Set 1": count }
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchSets() {
      try {
        const q = query(
          collection(db, "questions"),
          where("subject", "==", subject),
          where("topic", "==", topic)
        );

        const snapshot = await getDocs(q);

        if (snapshot.empty) {
          setSets({});
        } else {
          const groups: Record<string, number> = {};
          snapshot.docs.forEach((doc) => {
            const data = doc.data();
            const setName = data.set || "Default Set";
            groups[setName] = (groups[setName] || 0) + 1;
          });
          setSets(groups);
        }
      } catch (err: any) {
        console.error(err);
        setError("Failed to load quiz sets.");
      } finally {
        setLoading(false);
      }
    }

    if (subject && topic) {
      fetchSets();
    }
  }, [subject, topic]);

  const handleStart = (setName: string) => {
    router.push(
      `/quiz/attempt?subject=${encodeURIComponent(
        subject
      )}&topic=${encodeURIComponent(topic)}&set=${encodeURIComponent(setName)}`
    );
  };

  if (loading)
    return (
      <div className="p-8 space-y-4 max-w-xl mx-auto">
        <Skeleton className="h-12 w-3/4 rounded-xl" />
        <div className="grid gap-4">
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      </div>
    );

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-black pb-24">
      {/* Header */}
      <div className="sticky top-0 z-50 flex items-center bg-white/80 dark:bg-black/80 backdrop-blur-md p-4 justify-between border-b border-slate-200 dark:border-white/10">
        <div
          className="flex items-center gap-1 cursor-pointer"
          onClick={() => router.back()}
        >
          <Icons.ChevronLeft className="w-6 h-6 text-primary" />
          <span className="text-primary font-medium">Back</span>
        </div>
        <h2 className="text-lg font-bold leading-tight tracking-tight flex-1 text-center pr-12 truncate text-slate-900 dark:text-white">
          {topic}
        </h2>
      </div>

      <main className="flex-1 p-4 max-w-xl mx-auto w-full">
        <div
          className={`p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/20 mb-6`}
        >
          <div className="flex items-start gap-3">
            <Icons.BookOpen className="w-6 h-6 text-primary mt-1" />
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
                {subject}
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                Select a practice set to begin.
              </p>
            </div>
          </div>
        </div>

        {error ? (
          <div className="text-red-500 text-center p-4 bg-red-50 rounded-xl">
            {error}
          </div>
        ) : Object.keys(sets).length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <div className="size-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
              <Icons.Search className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-slate-500 font-medium">
              No quizzes found for this topic yet.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {Object.entries(sets).map(([setName, count], index) => (
              <div
                key={setName}
                onClick={() => handleStart(setName)}
                className="group relative p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-primary/50 cursor-pointer overflow-hidden transition-all active:scale-[0.98] shadow-sm hover:shadow-md"
              >
                <div className="flex items-center justify-between z-10 relative">
                  <div className="flex items-center gap-4">
                    <div className="size-12 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500 font-bold text-lg">
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                        {setName}
                      </h3>
                      <div className="flex items-center gap-3 mt-1">
                        <div className="flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                          <Icons.Alert className="w-3 h-3" />
                          {count} Questions
                        </div>
                        <div className="flex items-center gap-1 text-xs font-medium text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                          Start Now
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="size-8 rounded-full bg-slate-100 dark:bg-slate-800 group-hover:bg-primary group-hover:text-white flex items-center justify-center transition-colors">
                    <Icons.Play className="w-4 h-4 fill-current ml-0.5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
