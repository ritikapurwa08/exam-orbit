"use client";

import { useState, useEffect, useMemo, Suspense, useRef } from "react";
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
  Share2,
  Info,
  X,
  ChevronDown,
  Sparkles,
  BookOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";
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

// Extracted Content Component
function VocabularyDataContent() {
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

  // Refs for scroll snapping
  const containerRef = useRef<HTMLDivElement>(null);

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
    setLoading(true);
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

  const handleMarkKnown = async (word: Word, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return;

    // Optimistic Update
    const newKnown = [...knownWords, word.id];
    setKnownWords(newKnown);
    toast.success("Nice! Word marked as learned.");

    // Auto-scroll to next after short delay
    setTimeout(() => {
      if (containerRef.current) {
        const height = containerRef.current.clientHeight;
        const currentScroll = containerRef.current.scrollTop;
        containerRef.current.scrollTo({
          top: currentScroll + height,
          behavior: "smooth",
        });
      }
    }, 800);

    try {
      await fetch("/api/user/vocab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.uid, wordId: word.id }),
      });
    } catch {
      toast.error("Failed to save progress");
      setKnownWords(knownWords); // Rollback
    }
  };

  const handleSpeak = (text: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    window.speechSynthesis.speak(utterance);
  };

  if (loading) {
    return <LoadingSkeleton />;
  }

  if (words.length === 0) {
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

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[100] h-[100dvh] w-full overflow-y-scroll snap-y snap-mandatory bg-black text-white no-scrollbar"
    >
      {/* Absolute Header Overlay */}
      <div className="fixed top-0 left-0 right-0 z-50 p-4 flex justify-between items-start pointer-events-none">
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full bg-black/20 backdrop-blur-md text-white hover:bg-black/40 pointer-events-auto"
          onClick={() => router.back()}
        >
          <ArrowLeft className="size-5" />
        </Button>

        <div className="bg-black/20 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2 pointer-events-auto border border-white/10">
          <span className="text-xs font-bold font-mono tracking-widest uppercase opacity-80">
            Set {currentSet}
          </span>
        </div>
      </div>

      {displayedWords.map((word, index) => {
        const gradient = GRADIENTS[index % GRADIENTS.length];
        const isMastered = word.status === "mastered";

        return (
          <section
            key={word.id}
            className="h-[100dvh] w-full snap-start relative flex flex-col items-center justify-center overflow-hidden"
          >
            {/* Background Gradient with Mesh Effect */}
            <div className={`absolute inset-0 ${gradient} opacity-20`} />
            <div className="absolute inset-0 bg-background-dark/80 backdrop-blur-[100px]" />

            {/* Decorative Blobs */}
            <div
              className={`absolute top-1/4 -right-20 size-80 rounded-full ${gradient} blur-[120px] opacity-40 animate-pulse`}
            />
            <div
              className={`absolute -bottom-20 -left-20 size-60 rounded-full bg-blue-500 blur-[100px] opacity-30`}
            />

            {/* Main Center Content */}
            <div className="relative z-10 flex flex-col items-center text-center p-6 w-full max-w-lg mt-[-10vh]">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                viewport={{ once: false }}
              >
                <h1 className="text-6xl md:text-7xl font-black tracking-tight mb-6 drop-shadow-2xl">
                  {word.text}
                </h1>

                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white/70 hover:text-white hover:bg-white/10 gap-2 mb-8 rounded-full"
                  onClick={(e) => handleSpeak(word.text, e)}
                >
                  <Volume2 className="size-5" />
                  Listen
                </Button>
              </motion.div>

              {/* Definition Card - Glassmorphism */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="bg-white/10 backdrop-blur-xl border border-white/10 p-6 md:p-8 rounded-3xl w-full text-left shadow-2xl relative overflow-hidden group"
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
                />

                <p className="text-xl md:text-2xl font-medium leading-relaxed text-white/90 mb-6">
                  {word.definition}
                </p>

                {word.examples && word.examples[0] && (
                  <div className="pl-4 border-l-2 border-white/30 italic text-white/60 mb-6 text-sm md:text-base">
                    "{word.examples[0].sentence}"
                  </div>
                )}

                <div className="flex flex-wrap gap-2 mt-auto">
                  {word.hindiSynonyms?.slice(0, 3).map((syn) => (
                    <span
                      key={syn}
                      className="px-3 py-1 bg-black/30 rounded-lg text-xs font-semibold text-purple-200 border border-purple-500/30"
                    >
                      {syn}
                    </span>
                  ))}
                  {word.englishSynonyms?.slice(0, 3).map((syn) => (
                    <span
                      key={syn}
                      className="px-3 py-1 bg-black/30 rounded-lg text-xs font-semibold text-blue-200 border border-blue-500/30"
                    >
                      {syn}
                    </span>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Bottom Action Area */}
            <div className="absolute bottom-12 inset-x-0 flex flex-col items-center gap-4 z-20 px-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="w-full max-w-xs"
              >
                {isMastered ? (
                  <div className="flex items-center justify-center gap-2 text-green-400 font-bold bg-green-900/20 py-3 rounded-2xl border border-green-500/30 backdrop-blur-md">
                    <CheckCircle className="size-5" />
                    <span>Known</span>
                  </div>
                ) : (
                  <Button
                    className="w-full h-14 rounded-2xl text-lg font-bold bg-white text-black hover:bg-slate-200 hover:scale-[1.02] shadow-[0_0_20px_rgba(255,255,255,0.3)] transition-all"
                    onClick={(e) => handleMarkKnown(word, e)}
                  >
                    <Sparkles className="size-5 mr-2 text-yellow-500" />I Know
                    This
                  </Button>
                )}
              </motion.div>

              <div className="text-white/30 text-xs animate-bounce mt-2 flex flex-col items-center gap-1">
                <ChevronDown className="size-4" />
                <span>Scroll for next</span>
              </div>
            </div>
          </section>
        );
      })}

      {/* End of Set Section */}
      <section className="h-[100dvh] w-full snap-start flex flex-col items-center justify-center bg-black text-white p-6 text-center">
        <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          Set Complete!
        </h2>
        <p className="text-slate-400 mb-8">
          You've reached the end of Set {currentSet}.
        </p>
        <div className="flex gap-4">
          <Button
            variant="outline"
            className="h-12 border-slate-700 bg-transparent text-white hover:bg-slate-800"
            onClick={() => {
              const nextSet = currentSet + 1;
              // Manual nav to next set
              const params = new URLSearchParams(window.location.search);
              params.set("set", nextSet.toString());
              router.push(`?${params.toString()}`);
              // Need to reload to reset state properly if component doesn't unmount
              // or just let router handle it
            }}
          >
            Next Set
          </Button>
          <Button variant="ghost" onClick={() => router.push("/")}>
            Go Home
          </Button>
        </div>
      </section>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="h-screen w-full bg-slate-900 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Skeleton Pulse Background */}
      <div className="absolute inset-0 bg-slate-900">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-slate-800 rounded-full blur-[100px] animate-pulse" />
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
