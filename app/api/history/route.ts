import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { collection, addDoc, getDocs, query, orderBy, limit } from "firebase/firestore";

// Helper to handle CORS if needed, but Next.js API routes are same-origin by default.

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, subject, topic, set, score, totalQuestions, answers, completedAt } = body;

    if (!userId) {
        return NextResponse.json({ error: "Unauthorized: Missing userId" }, { status: 401 });
    }

    // Save to Firestore: users/{userId}/history
    // Note: This runs on the server. If rules require auth, this might fail unless rules are "if true"
    // or if we passed an ID token and verified it (complex).
    // Given we set rules to 'if true' (public) temporarily, this works.

    // We create a subcollection 'history' under the user document
    const historyRef = collection(db, "users", userId, "history");
    const docRef = await addDoc(historyRef, {
        subject,
        topic,
        set,
        score,
        totalQuestions,
        answers, // Storing answers might be heavy if big, but fine for now
        completedAt: completedAt || new Date().toISOString()
    });

    return NextResponse.json({ success: true, id: docRef.id });
  } catch (error: unknown) {
    console.error("History API Error:", error);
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
        const historyRef = collection(db, "users", userId, "history");
        // Limit to last 50 attempts for performance
        const q = query(historyRef, orderBy("completedAt", "desc"), limit(50));
        const snapshot = await getDocs(q);

        const history = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        return NextResponse.json({ history });
    } catch (error: unknown) {
         console.error("History Fetch Error:", error);
        return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
    }
}
