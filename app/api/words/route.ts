import { NextRequest, NextResponse } from "next/server";
import {
  getAllWords,
  createWord,
  createWords,
  deleteWord,
} from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.toLowerCase();
    let words = getAllWords();
    if (search) {
      words = words.filter(
        (w) =>
          w.word.toLowerCase().includes(search) ||
          w.meaning.toLowerCase().includes(search)
      );
    }
    return NextResponse.json({ words });
  } catch (e) {
    return NextResponse.json({ error: "Lỗi khi đọc dữ liệu" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (Array.isArray(body)) {
      // Bulk import
      const items = body.map((item) => ({
        word: item.word || "",
        meaning: item.meaning || "",
        phonetic: item.phonetic || item.pronunciation,
        example: item.example || item.sentence || item.exampleSentence,
        tags: item.tags || [],
      }));
      const result = createWords(items);
      return NextResponse.json(
        { created: result.created.length, skipped: result.skipped },
        { status: 201 }
      );
    } else {
      // Single word
      const word = createWord({
        word: body.word || "",
        meaning: body.meaning || "",
        phonetic: body.phonetic,
        example: body.example,
        tags: body.tags || [],
      });
      return NextResponse.json(word, { status: 201 });
    }
  } catch (e) {
    return NextResponse.json({ error: "Lỗi khi lưu từ vựng" }, { status: 500 });
  }
}

export async function DELETE() {
  return NextResponse.json({ error: "Dùng /api/words/[id] để xóa" }, { status: 400 });
}
