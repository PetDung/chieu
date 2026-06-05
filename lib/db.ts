import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";

export interface Word {
  id: string;
  word: string;
  meaning: string;
  phonetic?: string;
  example?: string;
  tags?: string[];
  createdAt: number;
  lastPracticed?: number;
  correctCount: number;
  wrongCount: number;
}

export interface DB {
  words: Word[];
}

const DB_PATH = path.join(process.cwd(), "data", "db.json");

function readDB(): DB {
  try {
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(raw) as DB;
  } catch {
    return { words: [] };
  }
}

function writeDB(db: DB): void {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

export function getAllWords(): Word[] {
  return readDB().words;
}

export function getWordById(id: string): Word | undefined {
  return readDB().words.find((w) => w.id === id);
}

export function createWord(data: Omit<Word, "id" | "createdAt" | "correctCount" | "wrongCount">): Word {
  const db = readDB();
  const word: Word = {
    ...data,
    id: uuidv4(),
    createdAt: Date.now(),
    correctCount: 0,
    wrongCount: 0,
  };
  db.words.push(word);
  writeDB(db);
  return word;
}

export function createWords(
  items: Array<Omit<Word, "id" | "createdAt" | "correctCount" | "wrongCount">>
): { created: Word[]; skipped: string[] } {
  const db = readDB();
  const existing = new Set(db.words.map((w) => w.word.toLowerCase()));
  const created: Word[] = [];
  const skipped: string[] = [];

  for (const item of items) {
    if (existing.has(item.word.toLowerCase())) {
      skipped.push(item.word);
      continue;
    }
    const word: Word = {
      ...item,
      id: uuidv4(),
      createdAt: Date.now(),
      correctCount: 0,
      wrongCount: 0,
    };
    db.words.push(word);
    created.push(word);
    existing.add(item.word.toLowerCase());
  }

  writeDB(db);
  return { created, skipped };
}

export function updateWord(id: string, data: Partial<Omit<Word, "id" | "createdAt">>): Word | null {
  const db = readDB();
  const idx = db.words.findIndex((w) => w.id === id);
  if (idx === -1) return null;
  db.words[idx] = { ...db.words[idx], ...data };
  writeDB(db);
  return db.words[idx];
}

export function deleteWord(id: string): boolean {
  const db = readDB();
  const before = db.words.length;
  db.words = db.words.filter((w) => w.id !== id);
  if (db.words.length === before) return false;
  writeDB(db);
  return true;
}

export function getRandomWords(n: number): Word[] {
  const words = readDB().words;
  const shuffled = [...words].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n);
}

export function recordPractice(id: string, correct: boolean): void {
  const db = readDB();
  const idx = db.words.findIndex((w) => w.id === id);
  if (idx === -1) return;
  if (correct) {
    db.words[idx].correctCount += 1;
  } else {
    db.words[idx].wrongCount += 1;
  }
  db.words[idx].lastPracticed = Date.now();
  writeDB(db);
}
