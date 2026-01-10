"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  getDocs,
} from "firebase/firestore";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Flame, Star, BookOpen, Trophy, ArrowRight, Zap } from "lucide-react";
import Image from "next/image";

export default function Home() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ xp: 0, quizzes: 0, streak: 0 });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (u) {
        setUser(u);
        // Fetch Stats
        try {
          const historyRef = collection(db, "users", u.uid, "history");
          const snapshot = await getDocs(historyRef);

          let totalXp = 0;
          let totalQuizzes = snapshot.size;
          // Simple Streak: Check consecutive days? For now just random or mocked '1' if active.
          // Let's verify if they played today + yesterday etc.

          snapshot.forEach((doc) => {
            const data = doc.data();
            totalXp += (data.score || 0) * 10;
          });

          setStats({
            xp: totalXp,
            quizzes: totalQuizzes,
            streak: totalQuizzes > 0 ? 1 : 0,
          });
        } catch (e) {
          console.error("Stats fetch error", e);
        }
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  if (loading)
    return (
      <div className="p-8 space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="size-16 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
      </div>
    );

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8 max-w-5xl">
      {/* Hero Section */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className={`size-16 rounded-full flex items-center justify-center text-2xl font-bold text-white shadow-lg ${
              user?.photoURL
                ? ""
                : "bg-linear-to-br from-blue-500 to-indigo-600"
            }`}
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                height={64}
                width={64}
                alt="User"
                className="size-full rounded-full object-cover border-2 border-white"
              />
            ) : (
              user?.displayName?.[0] || "U"
            )}
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-linear-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400">
              {getGreeting()}, {user?.displayName?.split(" ")[0] || "Student"}!
            </h1>
            <p className="text-muted-foreground font-medium flex items-center gap-2">
              Let&apos;s continue your orbit to success.
            </p>
          </div>
        </div>
        {!user && (
          <div className="flex gap-2">
            <Button onClick={() => router.push("/login")}>Login</Button>
            <Button variant="outline" onClick={() => router.push("/register")}>
              Register
            </Button>
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card className="bg-linear-to-br from-orange-50 to-amber-50 dark:from-orange-950/20 dark:to-amber-950/10 border-orange-100 dark:border-orange-900/30">
          <CardContent className="p-4 flex flex-col items-center justify-center text-center h-full">
            <div className="bg-orange-100 dark:bg-orange-900/30 p-2 rounded-full mb-2">
              <Flame className="w-6 h-6 text-orange-500" />
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {stats.streak}
            </div>
            <div className="text-xs font-bold text-orange-600/80 uppercase tracking-wider">
              Day Streak
            </div>
          </CardContent>
        </Card>
        <Card className="bg-linear-to-br from-blue-50 to-sky-50 dark:from-blue-950/20 dark:to-sky-950/10 border-blue-100 dark:border-blue-900/30">
          <CardContent className="p-4 flex flex-col items-center justify-center text-center h-full">
            <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-full mb-2">
              <Star className="w-6 h-6 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {stats.xp}
            </div>
            <div className="text-xs font-bold text-blue-600/80 uppercase tracking-wider">
              Total XP
            </div>
          </CardContent>
        </Card>
        <Card className="col-span-2 md:col-span-1 bg-linear-to-br from-purple-50 to-indigo-50 dark:from-purple-950/20 dark:to-indigo-950/10 border-purple-100 dark:border-purple-900/30">
          <CardContent className="p-4 flex flex-col items-center justify-center text-center h-full">
            <div className="bg-purple-100 dark:bg-purple-900/30 p-2 rounded-full mb-2">
              <Trophy className="w-6 h-6 text-purple-500" />
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              #{stats.quizzes > 0 ? "42" : "-"}
            </div>
            <div className="text-xs font-bold text-purple-600/80 uppercase tracking-wider">
              Rank
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Actions */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Daily Challenge / Word */}
        <Card className="border-2 border-indigo-100 dark:border-indigo-900/50 overflow-hidden relative">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Zap className="w-32 h-32 text-indigo-500" />
          </div>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-indigo-500 fill-current" />
              Daily Word
            </CardTitle>
            <CardDescription>
              Expand your vocabulary one word at a time.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-indigo-50 dark:bg-indigo-950/50 p-4 rounded-xl mb-4 border border-indigo-100 dark:border-indigo-900/50">
              <h3 className="text-2xl font-serif font-bold text-indigo-900 dark:text-indigo-100 mb-1">
                Serendipity
              </h3>
              <p className="text-sm text-indigo-700 dark:text-indigo-300 italic">
                &quot;The occurrence of events by chance in a happy or beneficial
                way.&quot;
              </p>
            </div>
            <Button
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
              onClick={() => router.push("/learn/words")}
            >
              Learn More
            </Button>
          </CardContent>
        </Card>

        {/* Continue Learning */}
        <Card className="border-2 border-green-100 dark:border-green-900/50 overflow-hidden relative">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <BookOpen className="w-32 h-32 text-green-500" />
          </div>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-green-500 fill-current" />
              Jump Back In
            </CardTitle>
            <CardDescription>Continue where you left off.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 mb-4">
              <div className="flex justify-between text-sm font-medium">
                <span>Rajasthan History</span>
                <span className="text-green-600">80%</span>
              </div>
              <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-green-500 w-[80%] rounded-full" />
              </div>
            </div>
            <Button
              className="w-full bg-green-600 hover:bg-green-700 text-white"
              onClick={() => router.push("/quiz")}
            >
              Continue Quiz <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
