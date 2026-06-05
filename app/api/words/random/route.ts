import { NextRequest, NextResponse } from "next/server";
import { getRandomWords, recordPractice } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const n = parseInt(searchParams.get("n") || "10");
    const words = getRandomWords(isNaN(n) || n <= 0 ? 10 : n);
    return NextResponse.json({ words });
  } catch {
    return NextResponse.json({ error: "Lỗi khi lấy từ ngẫu nhiên" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { wordId, correct } = body;
    if (wordId) {
      recordPractice(wordId, correct);
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Lỗi ghi nhận kết quả" }, { status: 500 });
  }
}
