"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle,
  LayoutGrid,
  List,
  ChevronUp,
  Gem,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Word = {
  id: string;
  text: string;
  definition: string;
  hindiSynonyms?: string[];
  englishSynonyms?: string[];
  examples?: { sentence: string }[];
  difficulty?: string;
  set: number;
  status?: string;
};

// Extracted Content Component that uses useSearchParams
function VocabularyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // State
  const [currentSet, setCurrentSet] = useState(
    Number(searchParams.get("set") || "1")
  );
  const [words, setWords] = useState<Word[]>([]);
  const [knownWords, setKnownWords] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<"list" | "card">("list");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) router.push("/login");
      else setUser(u);
    });
    return () => unsub();
  }, [router]);

  // Fetch Words & User Progress
  useEffect(() => {
    if (!user) return;

    // setLoading(true); // Don't trigger sync render
    Promise.all([
      fetch(`/api/words?set=${currentSet}`).then((res) => res.json()),
      fetch(`/api/user/vocab?userId=${user.uid}`).then((res) => res.json()),
    ])
      .then(([wordsData, userData]) => {
        if (wordsData.words) setWords(wordsData.words);
        if (userData.knownWords) setKnownWords(userData.knownWords);
      })
      .catch((e) => {
        console.error(e);
        toast.error("Failed to load vocabulary");
      })
      .finally(() => setLoading(false));
  }, [user, currentSet]);

  const displayedWords = useMemo(() => {
    return words.map((w) => ({
      ...w,
      status: knownWords.includes(w.id) ? "mastered" : "new",
    }));
  }, [words, knownWords]);

  const handleSetChange = (set: number) => {
    setLoading(true);
    setCurrentSet(set);
    setCurrentIndex(0);
    setIsFlipped(false);
    const params = new URLSearchParams(window.location.search);
    params.set("set", set.toString());
    window.history.pushState(null, "", `?${params.toString()}`);
  };

  const handleMarkKnown = async (word: Word) => {
    if (!user) return;
    const newKnown = [...knownWords, word.id];
    setKnownWords(newKnown);

    try {
      await fetch("/api/user/vocab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.uid, wordId: word.id }),
      });
      toast.success("Marked as learned");
    } catch {
      toast.error("Failed to save progress");
      setKnownWords(knownWords); // Rollback
    }
  };

  const handleNext = () => {
    setIsFlipped(false);
    if (currentIndex < displayedWords.length - 1) {
      setCurrentIndex((c) => c + 1);
    } else {
      toast.info("End of Set! Try the next one.");
    }
  };

  const rangeStart = (currentSet - 1) * 50 + 1;
  const rangeEnd = rangeStart + words.length - 1;

  if (loading) {
    return (
      <div className="flex flex-col h-screen bg-slate-50 dark:bg-slate-950 max-w-lg mx-auto p-4 space-y-4">
        {/* Header Skeleton */}
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-10 rounded-full" />
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-10 w-24 rounded-full" />
        </div>

        {/* Content Skeletons */}
        <div className="flex-1 space-y-3">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="flex gap-4 p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800"
            >
              <Skeleton className="size-16 rounded-xl" />
              <div className="flex-1 flex flex-col justify-between py-1">
                <div className="flex justify-between">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-5 w-5 rounded-full" />
                </div>
                <Skeleton className="h-4 w-full mt-2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const currentWord = displayedWords[currentIndex];

  return (
    <div className="flex flex-col h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden font-sans max-w-lg mx-auto shadow-2xl relative border-x border-slate-200 dark:border-slate-800">
      {/* 1. Header */}
      <header className="flex items-center px-4 pt-4 pb-2 justify-between z-10 shrink-0 bg-white/80 dark:bg-[#111318]/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800">
        <button
          onClick={() => router.back()}
          className="flex size-10 items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-slate-800 dark:text-white" />
        </button>

        <h2 className="text-lg font-bold leading-tight text-center text-slate-800 dark:text-white">
          Vocabulary
        </h2>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-900/20 px-3 py-1 rounded-full border border-amber-100 dark:border-amber-800">
            <Gem className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-bold text-amber-700 dark:text-amber-400">
              {knownWords.length}
            </span>
          </div>

          <button
            onClick={() =>
              setViewMode((prev) => (prev === "list" ? "card" : "list"))
            }
            className="flex size-10 items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          >
            {viewMode === "list" ? (
              <LayoutGrid className="w-5 h-5 text-slate-800 dark:text-white" />
            ) : (
              <List className="w-5 h-5 text-slate-800 dark:text-white" />
            )}
          </button>
        </div>
      </header>

      {/* 2. Main Content Area */}
      <main className="flex-1 overflow-y-auto px-4 py-4 pb-0 no-scrollbar relative">
        {words.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 text-center p-6">
            <div className="p-4 bg-slate-100 rounded-full mb-2">
              <Menu className="w-8 h-8" />
            </div>
            <p>No words found for this range.</p>
            <p className="text-xs mt-1">
              Please ensure the database is seeded.
            </p>
          </div>
        ) : viewMode === "list" ? (
          <ListView data={displayedWords} onMarkKnown={handleMarkKnown} />
        ) : (
          /* Card View Logic Inline for simplicity or extract */
          <div className="h-full flex flex-col justify-center items-center pb-20">
            <div
              className="w-full aspect-[3/4] max-h-[500px] perspective-1000 cursor-pointer"
              onClick={() => setIsFlipped(!isFlipped)}
            >
              <div
                className={`relative w-full h-full text-center transition-transform duration-500 transform-style-3d ${
                  isFlipped ? "rotate-y-180" : ""
                }`}
              >
                {/* Front */}
                <div className="absolute w-full h-full backface-hidden bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-100 dark:border-slate-800 shadow-xl flex flex-col items-center justify-center p-8">
                  <span className="text-sm uppercase tracking-widest text-muted-foreground mb-4">
                    Word
                  </span>
                  <h1 className="text-4xl md:text-5xl font-bold text-slate-800 dark:text-slate-100 mb-6">
                    {currentWord.text}
                  </h1>
                  <div className="flex gap-2 text-xs font-semibold text-slate-400">
                    <span className="bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md uppercase">
                      Tap to flip
                    </span>
                  </div>
                </div>

                {/* Back */}
                <div className="absolute w-full h-full backface-hidden rotate-y-180 bg-indigo-50 dark:bg-indigo-950 rounded-3xl border-2 border-indigo-100 dark:border-indigo-900 shadow-xl flex flex-col items-center justify-center p-8">
                  <span className="text-sm uppercase tracking-widest text-indigo-400 mb-2">
                    Definition
                  </span>
                  <p className="text-xl font-medium text-indigo-900 dark:text-indigo-100 mb-6">
                    {currentWord.definition}
                  </p>
                  {currentWord.examples && currentWord.examples[0] && (
                    <div className="bg-white/50 p-4 rounded-xl text-sm italic text-indigo-800 mb-4">
                      &quot;{currentWord.examples[0].sentence}&quot;
                    </div>
                  )}

                  <div className="flex flex-col gap-2 w-full text-left">
                    {currentWord.hindiSynonyms &&
                      currentWord.hindiSynonyms.length > 0 && (
                        <div>
                          <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                            Hindi Synonyms
                          </span>
                          <p className="text-sm text-indigo-900 dark:text-indigo-200">
                            {currentWord.hindiSynonyms.join(", ")}
                          </p>
                        </div>
                      )}
                    {currentWord.englishSynonyms &&
                      currentWord.englishSynonyms.length > 0 && (
                        <div>
                          <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                            Synonyms
                          </span>
                          <p className="text-sm text-indigo-900 dark:text-indigo-200">
                            {currentWord.englishSynonyms.join(", ")}
                          </p>
                        </div>
                      )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-4 mt-8 w-full px-4">
              <Button
                className="flex-1 h-12 text-base"
                variant="secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  handleMarkKnown(currentWord);
                }}
                disabled={currentWord.status === "mastered"}
              >
                {currentWord.status === "mastered" ? "Mastered" : "I Know This"}
              </Button>
              <Button
                className="flex-1 h-12 text-base"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
              >
                Next Word
              </Button>
            </div>
          </div>
        )}
      </main>

      {/* 3. Footer: Range Selector & Progress Grid */}
      <footer className="shrink-0 bg-white/80 dark:bg-[#1a2230]/90 backdrop-blur-lg border-t border-slate-100 dark:border-slate-700 p-4 pb-6 z-20">
        <div className="flex justify-center mb-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-full text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                Set {currentSet} ({rangeStart} - {rangeEnd})
                <ChevronUp className="w-4 h-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="max-h-60 overflow-y-auto w-48"
              side="top"
            >
              {[...Array(15)].map((_, i) => {
                const s = i + 1;
                const start = (s - 1) * 50 + 1;
                const end = s * 50;
                return (
                  <DropdownMenuItem
                    key={s}
                    onClick={() => handleSetChange(s)}
                    className="cursor-pointer"
                  >
                    Set {s}{" "}
                    <span className="text-gray-400 ml-auto text-xs">
                      ({start}-{end})
                    </span>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="grid grid-cols-10 gap-1.5 w-full max-w-sm mx-auto max-h-[200px] overflow-y-auto pr-2">
          {displayedWords.map((w, i) => (
            <button
              key={w.id || i}
              onClick={() => {
                setCurrentIndex(i);
                setViewMode("card");
              }}
              className={cn(
                "aspect-square rounded-[3px] transition-all duration-200 cursor-pointer hover:opacity-80",
                w.status === "mastered"
                  ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]"
                  : "bg-slate-200 dark:bg-slate-700",
                currentIndex === i &&
                  "ring-2 ring-purple-500 ring-offset-2 dark:ring-offset-[#1a2230] scale-110 z-10"
              )}
            />
          ))}
          {[...Array(Math.max(0, 50 - displayedWords.length))].map((_, i) => (
            <div
              key={`empty-${i}`}
              className="aspect-square rounded-[3px] bg-slate-100 dark:bg-slate-800/50 opacity-50"
            />
          ))}
        </div>
      </footer>
    </div>
  );
}

// --- SUB-COMPONENT: List View ---
function ListView({
  data,
  onMarkKnown,
}: {
  data: Word[];
  onMarkKnown: (word: Word) => void;
}) {
  const [expandedWordId, setExpandedWordId] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-3 pb-24">
      {data.map((item, index) => {
        const isExpanded = expandedWordId === item.id;
        return (
          <div
            key={item.id}
            className={cn(
              "group bg-white dark:bg-[#1e293b] rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700/50 p-3 transition-all hover:shadow-md",
              item.status === "new" && index === 0
                ? "ring-1 ring-purple-500/30 bg-purple-50/10"
                : ""
            )}
          >
            <div className="flex gap-4">
              {/* Small Letter Icon */}
              <div className="size-16 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center shrink-0 border border-slate-100 dark:border-slate-700">
                <span className="text-2xl font-black text-slate-300 dark:text-slate-600">
                  {item.text.charAt(0).toUpperCase()}
                </span>
              </div>

              <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                <div>
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white truncate pr-2">
                      {item.text}
                    </h3>
                    {item.status === "mastered" && (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    )}
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {item.definition}
                  </p>
                </div>

                <div className="flex items-center gap-2 mt-2">
                  <button
                    onClick={() =>
                      setExpandedWordId(isExpanded ? null : item.id)
                    }
                    className="flex-1 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-semibold py-1.5 rounded-lg transition-colors"
                  >
                    {isExpanded ? "Hide" : "View More"}
                  </button>
                  {item.status !== "mastered" && (
                    <button
                      onClick={() => {
                        onMarkKnown(item);
                      }}
                      className="bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 hover:bg-purple-200 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
                    >
                      Already Know
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Expanded Content */}
            {isExpanded && (
              <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700/50 animate-in fade-in slide-in-from-top-1">
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-2">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    Definition:
                  </span>{" "}
                  {item.definition}
                </p>
                {item.examples && item.examples.length > 0 && (
                  <div className="bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg mb-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                      &quot;{item.examples[0].sentence}&quot;
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4 mt-2">
                  {item.hindiSynonyms && item.hindiSynonyms.length > 0 && (
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Hindi
                      </span>
                      <p className="text-xs text-slate-700 dark:text-slate-300">
                        {item.hindiSynonyms.join(", ")}
                      </p>
                    </div>
                  )}
                  {item.englishSynonyms && item.englishSynonyms.length > 0 && (
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Synonyms
                      </span>
                      <p className="text-xs text-slate-700 dark:text-slate-300">
                        {item.englishSynonyms.join(", ")}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// Wrap with Suspense to handle useSearchParams side effects
export default function VocabularyPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col h-screen bg-slate-50 dark:bg-slate-950 max-w-lg mx-auto p-4 space-y-4">
          {/* Header Skeleton */}
          <div className="flex items-center justify-between">
            <Skeleton className="h-10 w-10 rounded-full" />
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-10 w-24 rounded-full" />
          </div>

          {/* Content Skeletons */}
          <div className="flex-1 space-y-3">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="flex gap-4 p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800"
              >
                <Skeleton className="size-16 rounded-xl" />
                <div className="flex-1 flex flex-col justify-between py-1">
                  <div className="flex justify-between">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-5 w-5 rounded-full" />
                  </div>
                  <Skeleton className="h-4 w-full mt-2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      }
    >
      <VocabularyContent />
    </Suspense>
  );
}
