import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { collection, doc, setDoc, getDocs, query } from "firebase/firestore";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, wordId } = body; // wordId is unique text usually

    if (!userId || !wordId) {
        return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Store in users/{userId}/vocab_progress/{wordId}
    // Using word text as doc ID for easy "exists" check and prevention of duplicates
    await setDoc(doc(db, "users", userId, "vocab_progress", wordId), {
        learnedAt: new Date().toISOString(),
        status: "mastered"
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
        return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    try {
        const vocabRef = collection(db, "users", userId, "vocab_progress");
        const snapshot = await getDocs(vocabRef);
        // optimal: if only need IDs
        const knownWords = snapshot.docs.map(doc => doc.id);

        return NextResponse.json({ knownWords });
    } catch (error: unknown) {
        return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
    }
}
