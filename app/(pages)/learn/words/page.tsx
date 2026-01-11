"use client";

import { useState, useEffect, Suspense, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle,
  Volume2,
  List,
  SkipForward,
  Sparkles,
  ChevronDown,
  BookOpen,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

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

// Subtle premium gradients for words
const GRADIENTS = [
  "bg-linear-to-br from-indigo-500 via-purple-500 to-pink-500",
  "bg-linear-to-br from-blue-500 via-teal-500 to-emerald-500",
  "bg-linear-to-br from-rose-500 via-orange-500 to-amber-500",
  "bg-linear-to-br from-violet-600 via-indigo-600 to-blue-600",
  "bg-linear-to-br from-fuchsia-600 via-purple-600 to-indigo-600",
];

function VocabularyDataContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"learn" | "review">("learn");

  // State
  const setParam = searchParams.get("set");
  const currentSet = Number(setParam || "1");
  const [prevSet, setPrevSet] = useState(currentSet);

  // Smart Resume: If no set is provided, we are in "redirecting" mode
  // and should not fetch default data yet.
  const isSmartResuming = !setParam;
  const [prevIsSmartResuming, setPrevIsSmartResuming] =
    useState(isSmartResuming);

  // Adjust state during render if set changes
  if (currentSet !== prevSet) {
    setPrevSet(currentSet);
    setLoading(true);
    setView("learn");
  }

  if (isSmartResuming !== prevIsSmartResuming) {
    setPrevIsSmartResuming(isSmartResuming);
    if (isSmartResuming) setLoading(true);
  }
  const [words, setWords] = useState<Word[]>([]);
  const [knownWords, setKnownWords] = useState<string[]>([]);
  const [queue, setQueue] = useState<Word[]>([]);

  // Refs for scroll snapping
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) router.push("/login");
      else setUser(u);
    });
    return () => unsub();
  }, [router]);

  // Smart Resume Logic
  useEffect(() => {
    if (!user || !isSmartResuming) return;

    fetch(`/api/user/vocab?userId=${user.uid}`)
      .then((res) => res.json())
      .then((userData) => {
        const known = userData.knownWords || [];
        // Assuming 50 words per set (must match API)
        const completedSets = Math.floor(known.length / 50);
        // If exact multiple of 50, they finished that set, go to next.
        // If 51 words, floor(51/50) = 1. So they finished Set 1 (0-50), now on Set 2.
        // Wait, if 0 words: floor(0) = 0. Next set = 1. Correct.
        // If 50 words (all of Set 1): floor(50/50) = 1. Next set = 2. Correct.
        const nextSet = completedSets + 1;

        const params = new URLSearchParams(window.location.search);
        params.set("set", nextSet.toString());
        router.replace(`?${params.toString()}`);
      })
      .catch((e) => {
        console.error("Smart resume failed", e);
        setLoading(false); // Fallback to showing Set 1
      });
  }, [user, isSmartResuming, router]);

  // Fetch Words & User Progress
  useEffect(() => {
    if (!user || isSmartResuming) return;

    Promise.all([
      fetch(`/api/words?set=${currentSet}`).then((res) => res.json()),
      fetch(`/api/user/vocab?userId=${user.uid}`).then((res) => res.json()),
    ])
      .then(([wordsData, userData]) => {
        if (wordsData.words) {
          const allWords = wordsData.words;
          const known = userData.knownWords || [];

          setWords(allWords);
          setKnownWords(known);

          // Initialize Queue with ONLY new words
          const newWords = allWords.filter((w: Word) => !known.includes(w.id));
          setQueue(newWords);
        }
      })
      .catch((e) => {
        console.error(e);
        toast.error("Failed to load vocabulary");
      })
      .finally(() => setLoading(false));
  }, [user, currentSet, isSmartResuming]);

  // Actions
  const handleMarkKnown = async (word: Word, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return;

    // Optimistic Update
    const newKnown = [...knownWords, word.id];
    setKnownWords(newKnown);

    // Remove from queue
    setQueue((prev) => prev.filter((w) => w.id !== word.id));
    try {
      await fetch("/api/user/vocab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.uid, wordId: word.id }),
      });
    } catch {
      toast.error("Failed to save progress");
      setKnownWords(knownWords); // Rollback
      setQueue((prev) => [word, ...prev]); // Add back to queue
    }
  };

  const handleSkip = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Move current item to end of queue
    if (queue.length > 1) {
      setQueue((prev) => [...prev.slice(1), prev[0]]);
      toast.info("Skipped for now, will appear later.");
    }
  };

  const handleSpeak = (text: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    window.speechSynthesis.speak(utterance);
  };

  const learnedCount = words.filter((w) => knownWords.includes(w.id)).length;
  const progress = words.length > 0 ? (learnedCount / words.length) * 100 : 0;

  if (loading) return <LoadingSkeleton />;

  if (words.length === 0) {
    return <EmptyState router={router} />;
  }

  // Review View
  if (view === "review") {
    const masteredWords = words.filter((w) => knownWords.includes(w.id));
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-black p-4 pb-24">
        <div className="sticky top-0 z-50 bg-white/80 dark:bg-black/80 backdrop-blur-xl border-b border-slate-200 dark:border-white/10 px-4 py-4 -mx-4 mb-4 flex items-center justify-between">
          <Button variant="ghost" size="icon" onClick={() => setView("learn")}>
            <ArrowLeft className="size-5" />
          </Button>
          <h1 className="font-bold text-lg">Review ({masteredWords.length})</h1>
          <div className="w-8" />
        </div>

        <div className="space-y-3">
          {masteredWords.length === 0 ? (
            <div className="text-center py-20 text-slate-400">
              <p>No words learned yet in this set.</p>
              <Button variant="link" onClick={() => setView("learn")}>
                Start Learning
              </Button>
            </div>
          ) : (
            masteredWords.map((word) => (
              <div
                key={word.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-4 rounded-xl flex items-center justify-between"
              >
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">
                    {word.text}
                  </h3>
                  <p className="text-sm text-slate-500 truncate max-w-50">
                    {word.definition}
                  </p>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={(e) => handleSpeak(word.text, e)}
                >
                  <Volume2 className="size-4 text-slate-400" />
                </Button>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // Set Complete View
  if (queue.length === 0) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-black text-white p-6 text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mb-8"
        >
          <div className="size-24 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-green-500">
            <CheckCircle className="size-12" />
          </div>
          <h2 className="text-4xl font-bold mb-4 bg-linear-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
            Set {currentSet} Complete!
          </h2>
          <p className="text-slate-400">
            You have mastered all {words.length} words in this set.
          </p>
        </motion.div>

        <div className="flex flex-col gap-3 w-full max-w-xs">
          <Button
            className="h-12 bg-white text-black hover:bg-slate-200 font-bold rounded-xl"
            onClick={() => {
              const nextSet = currentSet + 1;
              const params = new URLSearchParams(window.location.search);
              params.set("set", nextSet.toString());
              router.push(`?${params.toString()}`);
            }}
          >
            Start Next Set <SkipForward className="ml-2 size-4" />
          </Button>
          <Button
            variant="outline"
            className="h-12 border-white/20 text-white hover:bg-white/10 rounded-xl"
            onClick={() => setView("review")}
          >
            Review Words <List className="ml-2 size-4" />
          </Button>
          <Button
            variant="ghost"
            className="text-slate-500 hover:text-white"
            onClick={() => router.push("/")}
          >
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  // Learning Queue View (Only 1 card at a time basically, or virtual stack)
  // For simplicity and matching current UI, we render the FIRST item in queue mainly,
  // but maybe we can keep the scroll snap if we want...
  // Actually, standard "flashcard" style might be better for queue,
  // but user liked the scroll. Let's keep the scroll but only render the queue items.

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-100 h-dvh w-full bg-black text-white overflow-hidden"
    >
      {/* Header Overlay */}
      <div className="fixed top-0 left-0 right-0 z-50 p-4 flex flex-col gap-2 pointer-events-none">
        <div className="flex justify-between items-start">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full bg-black/20 backdrop-blur-md text-white hover:bg-black/40 pointer-events-auto"
            onClick={() => router.back()}
          >
            <ArrowLeft className="size-5" />
          </Button>

          <div className="flex gap-2">
            <Button
              size="sm"
              variant="ghost"
              className="bg-black/20 backdrop-blur-md text-white hover:bg-black/40 pointer-events-auto rounded-full text-xs font-bold ring-1 ring-white/10"
              onClick={() => setView("review")}
            >
              <List className="size-3 mr-2" /> {learnedCount}/{words.length}
            </Button>
            <div className="bg-black/20 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2 pointer-events-auto ring-1 ring-white/10">
              <span className="text-xs font-bold font-mono tracking-widest uppercase opacity-80">
                Set {currentSet}
              </span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden mt-2">
          <motion.div
            className="h-full bg-green-500"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Render Queue - Only show the first item to force focus?
          Or allow scrolling through queue?
          "Skip" moves it to end. "I Know" removes it.
          If we allow scrolling, Skip is redundant with scroll.
          User specifically asked for "Skip moves to end".
          So let's show ONE main card, and maybe the next one peeking?
          Let's stick to the previous Full Page Scroll UI but mapped to `queue` state.
          However, to make "Skip" work visually (moving to end), auto-scrolling is weird.
          Better to have a single active card view for this logic.
          But to preserve the "Scroll Down" feel, maybe we treat "Skip" as "Scroll Down & Move to End"?
          Let's implement a vertical stack where you only see the current one.
      */}

      <AnimatePresence mode="popLayout">
        {queue.length > 0 && (
          <WordCard
            key={queue[0].id}
            word={queue[0]}
            index={0}
            onSpeak={handleSpeak}
            onMarkKnown={handleMarkKnown}
            onSkip={handleSkip}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function WordCard({
  word,
  index,
  onSpeak,
  onMarkKnown,
  onSkip,
}: {
  word: Word;
  index: number;
  onSpeak: (text: string, e: React.MouseEvent) => void;
  onMarkKnown: (word: Word, e: React.MouseEvent) => void;
  onSkip: (e: React.MouseEvent) => void;
}) {
  const gradient = GRADIENTS[index % GRADIENTS.length];

  return (
    <motion.section
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -50, scale: 0.9 }}
      className="h-full w-full relative flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Background Gradient */}
      <div
        className={`absolute inset-0 ${gradient} opacity-20 transition-all duration-1000`}
      />
      <div className="absolute inset-0 bg-background-dark/80 backdrop-blur-[100px]" />

      {/* Decorative Blobs */}
      <div
        className={`absolute top-1/4 -right-20 size-80 rounded-full ${gradient} blur-[120px] opacity-40 animate-pulse`}
      />

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center text-center p-6 w-full max-w-lg mt-[-5vh]">
        <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6 drop-shadow-2xl">
          {word.text}
        </h1>

        <Button
          variant="ghost"
          size="sm"
          className="text-white/70 hover:text-white hover:bg-white/10 gap-2 mb-8 rounded-full"
          onClick={(e) => onSpeak(word.text, e)}
        >
          <Volume2 className="size-5" /> Listen
        </Button>

        <div className="bg-white/10 backdrop-blur-xl border border-white/10 p-6 md:p-8 rounded-3xl w-full text-left shadow-2xl relative overflow-hidden group min-h-50 flex flex-col">
          <p className="text-xl md:text-2xl font-medium leading-relaxed text-white/90 mb-4">
            {word.definition}
          </p>
          {word.examples && word.examples[0] && (
            <div className="pl-4 border-l-2 border-white/30 italic text-white/60 mb-6 text-sm md:text-base">
              &quot;{word.examples[0].sentence}&quot;
            </div>
          )}

          <div className="flex flex-wrap gap-2 mt-auto">
            {word.englishSynonyms?.slice(0, 3).map((syn) => (
              <span
                key={syn}
                className="px-2 py-1 bg-black/30 rounded-lg text-xs font-semibold text-sky-200 border border-sky-500/30"
              >
                {syn}
              </span>
            ))}
            {word.hindiSynonyms?.slice(0, 3).map((syn) => (
              <span
                key={syn}
                className="px-2 py-1 bg-black/30 rounded-lg text-xs font-semibold text-purple-200 border border-purple-500/30"
              >
                {syn}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="absolute bottom-12 inset-x-0 px-6 max-w-md mx-auto w-full flex flex-col gap-3">
        <Button
          className="w-full h-14 rounded-2xl text-lg font-bold bg-white text-black hover:bg-slate-200 hover:scale-[1.02] transition-all shadow-[0_0_20px_rgba(255,255,255,0.3)]"
          onClick={(e) => onMarkKnown(word, e)}
        >
          <Sparkles className="size-5 mr-2 text-yellow-500" /> I Know This
        </Button>
        <Button
          variant="ghost"
          className="w-full h-12 rounded-2xl text-slate-400 hover:text-white hover:bg-white/10"
          onClick={onSkip}
        >
          Skip <ChevronDown className="ml-2 size-4" />
        </Button>
      </div>
    </motion.section>
  );
}

function EmptyState({ router }: { router: ReturnType<typeof useRouter> }) {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-slate-50 dark:bg-slate-900 text-center p-6">
      <div className="bg-white dark:bg-slate-800 p-6 rounded-full shadow-lg mb-6">
        <BookOpen className="size-12 text-primary" />
      </div>
      <h2 className="text-2xl font-bold mb-2">No Words Found</h2>
      <p className="text-muted-foreground mb-6">
        This set seems to be empty or not seeded.
      </p>
      <Button onClick={() => router.back()}>Go Back</Button>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="h-screen w-full bg-slate-900 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-slate-900">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-125 h-125 bg-slate-800 rounded-full blur-[100px] animate-pulse" />
      </div>
      <div className="relative z-10 w-full max-w-lg space-y-8 text-center">
        <Skeleton className="h-20 w-3/4 mx-auto bg-slate-800/50" />
        <Skeleton className="h-64 w-full rounded-3xl bg-slate-800/50" />
        <Skeleton className="h-14 w-full rounded-2xl bg-slate-800/50" />
      </div>
    </div>
  );
}

export default function VocabularyPage() {
  return (
    <Suspense fallback={<LoadingSkeleton />}>
      <VocabularyDataContent />
    </Suspense>
  );
}
