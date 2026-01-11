import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { collection, writeBatch, doc, getDocs, query, where, orderBy, getCountFromServer } from "firebase/firestore";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { words } = body;

    if (!Array.isArray(words) || words.length === 0) {
        return NextResponse.json({ error: "Invalid data: 'words' must be a non-empty array" }, { status: 400 });
    }

    const batch = writeBatch(db);
    const collectionRef = collection(db, "words");

    // Fetch current count to assign serials
    const snapshot = await getCountFromServer(collectionRef);
    let currentSerial = snapshot.data().count;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    words.forEach((word: any) => {
        currentSerial++;
        const docRef = doc(collectionRef); // Auto-ID
        batch.set(docRef, {
            ...word,
            serial: currentSerial,
            createdAt: new Date().toISOString()
        });
    });

    await batch.commit();

    return NextResponse.json({ success: true, count: words.length });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    console.error("Words Upload Error:", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const set = Number(searchParams.get("set")) || 1;
    const PAGE_SIZE = 50;

    try {
        const collectionRef = collection(db, "words");

        // 1. Get Total Count
        const countSnapshot = await getCountFromServer(collectionRef);
        const total = countSnapshot.data().count;

        // 2. Calculate Range
        const startSerial = (set - 1) * PAGE_SIZE + 1;
        const endSerial = startSerial + PAGE_SIZE - 1;

        // 3. Query Words in Range
        const q = query(
            collectionRef,
            where("serial", ">=", startSerial),
            where("serial", "<=", endSerial),
            orderBy("serial", "asc")
        );

        const snapshot = await getDocs(q);
        const words = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        return NextResponse.json({ words, total });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
        return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
    }
}
