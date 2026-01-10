"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface Question {
  id: string;
  set: string;
  question: string;
}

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

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <div className="mb-6">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="mb-2 pl-0 hover:bg-transparent"
        >
          &larr; Back to Topics
        </Button>
        <h1 className="text-3xl font-bold">{topic}</h1>
        <p className="text-muted-foreground">{subject}</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <div className="text-red-500">{error}</div>
      ) : Object.keys(sets).length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No quizzes found for this topic yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(sets).map(([setName, count]) => (
            <Card
              key={setName}
              className="hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => handleStart(setName)}
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-xl">{setName}</CardTitle>
                <CardDescription>{count} Questions</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full">Start Quiz</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
