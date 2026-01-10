import { NextResponse } from 'next/server';
import { saveUserData, getUserData } from '@/lib/storage';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');

  if (!userId) {
    return NextResponse.json({ error: "UserId is required" }, { status: 400 });
  }

  try {
    const data = getUserData(userId);

    if (!data) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch data" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, ...data } = body;

    if (!userId) {
      return NextResponse.json({ error: "UserId is required" }, { status: 400 });
    }

    const updatedData = saveUserData(userId, data);

    return NextResponse.json({
      message: "Data saved successfully!",
      data: updatedData
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Invalid data processing" }, { status: 400 });
  }
}
