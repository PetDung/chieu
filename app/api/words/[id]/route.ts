import { NextRequest, NextResponse } from "next/server";
import { getWordById, updateWord, deleteWord } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const word = getWordById(params.id);
  if (!word) return NextResponse.json({ error: "Không tìm thấy từ" }, { status: 404 });
  return NextResponse.json(word);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const updated = updateWord(params.id, {
      word: body.word,
      meaning: body.meaning,
      phonetic: body.phonetic,
      example: body.example,
      tags: body.tags,
      correctCount: body.correctCount,
      wrongCount: body.wrongCount,
      lastPracticed: body.lastPracticed,
    });
    if (!updated) return NextResponse.json({ error: "Không tìm thấy từ" }, { status: 404 });
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Lỗi khi cập nhật" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const deleted = deleteWord(params.id);
  if (!deleted) return NextResponse.json({ error: "Không tìm thấy từ" }, { status: 404 });
  return NextResponse.json({ success: true });
}
