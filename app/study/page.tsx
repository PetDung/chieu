"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookMarked, RotateCcw, ChevronLeft, ChevronRight,
  Eye, EyeOff, CheckCircle, HelpCircle, XCircle,
  Shuffle, BookOpen, ArrowLeft
} from "lucide-react";
import Link from "next/link";
import NavBar from "@/components/NavBar";
import ProgressBar from "@/components/ProgressBar";
import EmptyState from "@/components/EmptyState";

interface Word {
  id: string;
  word: string;
  meaning: string;
  phonetic?: string;
  example?: string;
  tags?: string[];
  correctCount?: number;
  wrongCount?: number;
}

type Rating = "know" | "unsure" | "dontknow";

const ratingConfig = {
  know: {
    label: "Biết",
    short: "Biết",
    icon: CheckCircle,
    color: "text-success",
    bg: "bg-success/10 border-success/30",
    border: "border-success",
  },
  unsure: {
    label: "Chưa chắc",
    short: "Chưa chắc",
    icon: HelpCircle,
    color: "text-accent-amber",
    bg: "bg-accent-amber/10 border-accent-amber/30",
    border: "border-accent-amber",
  },
  dontknow: {
    label: "Chưa biết",
    short: "Chưa biết",
    icon: XCircle,
    color: "text-error",
    bg: "bg-error/10 border-error/30",
    border: "border-error",
  },
};

export default function StudyPage() {
  const [words, setWords] = useState<Word[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [completed, setCompleted] = useState<string[]>([]);
  const [ratings, setRatings] = useState<Record<string, Rating>>({});
  const [shuffled, setShuffled] = useState<Word[]>([]);
  const [sessionCount] = useState(30);

  const current = shuffled[currentIdx];

  const loadWords = useCallback(async () => {
    try {
      const res = await fetch(`/api/words/random?n=${sessionCount}`);
      const data = await res.json();
      if (data.words && data.words.length > 0) {
        setWords(data.words);
        setShuffled([...data.words].sort(() => Math.random() - 0.5));
      }
    } catch { /* ignore */ }
    setLoading(false);
  }, [sessionCount]);

  useEffect(() => { loadWords(); }, [loadWords]);

  const flip = () => setFlipped((f) => !f);

  const rate = async (rating: Rating) => {
    if (!current) return;
    setRatings((prev) => ({ ...prev, [current.id]: rating }));
    setCompleted((prev) =>
      prev.includes(current.id) ? prev : [...prev, current.id]
    );
    // Update DB
    await fetch(`/api/words/${current.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        correctCount:
          rating === "know"
            ? (words.find((w) => w.id === current.id)?.correctCount ?? 0) + 1
            : undefined,
        wrongCount:
          rating === "dontknow"
            ? (words.find((w) => w.id === current.id)?.wrongCount ?? 0) + 1
            : undefined,
      }),
    }).catch(() => {});
    setFlipped(false);
    if (currentIdx + 1 < shuffled.length) {
      setTimeout(() => setCurrentIdx((i) => i + 1), 150);
    }
  };

  const reshuffle = () => {
    setShuffled((prev) => [...prev].sort(() => Math.random() - 0.5));
    setCurrentIdx(0);
    setFlipped(false);
    setCompleted([]);
    setRatings({});
  };

  const reset = () => {
    setCurrentIdx(0);
    setFlipped(false);
    setCompleted([]);
    setRatings({});
    loadWords();
  };

  const stats = {
    know: Object.values(ratings).filter((r) => r === "know").length,
    unsure: Object.values(ratings).filter((r) => r === "unsure").length,
    dontknow: Object.values(ratings).filter((r) => r === "dontknow").length,
  };

  if (loading) {
    return (
      <NavBar>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <div className="w-12 h-12 rounded-full border-2 border-primary dark:border-primary-light border-t-transparent animate-spin" />
          <p className="text-sm text-muted dark:text-gray-400">Đang tải flashcards...</p>
        </div>
      </NavBar>
    );
  }

  if (shuffled.length === 0) {
    return (
      <NavBar>
        <div className="max-w-lg mx-auto px-4 sm:px-6 py-10">
          <EmptyState
            title="Chưa có từ vựng"
            description="Hãy nhập từ vựng trước để bắt đầu học với flashcards."
            ctaLabel="Nhập từ vựng"
            ctaHref="/import"
          />
        </div>
      </NavBar>
    );
  }

  return (
    <NavBar>
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link
            href="/"
            className="w-9 h-9 rounded-btn flex items-center justify-center text-muted hover:text-ink hover:bg-surface-2 dark:hover:bg-dark-surface-2 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-primary/10 dark:bg-primary-light/10 flex items-center justify-center">
              <BookMarked className="w-5 h-5 text-primary dark:text-primary-light" />
            </div>
            <div>
              <h1 className="font-nunito font-extrabold text-xl text-ink dark:text-white">Flashcard</h1>
              <p className="text-xs text-muted dark:text-gray-400">
                {completed.length} / {shuffled.length} đã học
              </p>
            </div>
          </div>
          <div className="ml-auto flex gap-2">
            <button
              onClick={reshuffle}
              className="w-9 h-9 rounded-btn flex items-center justify-center text-muted hover:text-primary dark:hover:text-primary-light hover:bg-primary/10 dark:hover:bg-primary-light/10 transition-all"
              title="Xáo lại"
            >
              <Shuffle className="w-4 h-4" />
            </button>
            <button
              onClick={reset}
              className="w-9 h-9 rounded-btn flex items-center justify-center text-muted hover:text-ink hover:bg-surface-2 dark:hover:bg-dark-surface-2 transition-all"
              title="Bắt đầu lại"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-3 mb-6">
          {(["know", "unsure", "dontknow"] as const).map((key) => {
            const cfg = ratingConfig[key];
            const Icon = cfg.icon;
            return (
              <div
                key={key}
                className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-btn border ${cfg.bg}`}
              >
                <Icon className={`w-4 h-4 ${cfg.color}`} />
                <div>
                  <p className={`text-xs font-bold ${cfg.color}`}>{stats[key]}</p>
                  <p className="text-[10px] text-muted dark:text-gray-400">{cfg.short}</p>
                </div>
              </div>
            );
          })}
        </div>

        <ProgressBar current={currentIdx} total={shuffled.length} />

        {/* Card */}
        {current && (
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -60 }}
              transition={{ duration: 0.25 }}
              className="mt-6"
            >
              <div
                onClick={flip}
                className="relative w-full min-h-[220px] cursor-pointer select-none"
                style={{ perspective: "1000px" }}
              >
                <motion.div
                  animate={{ rotateY: flipped ? 180 : 0 }}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                  style={{ transformStyle: "preserve-3d" }}
                  className="w-full h-full"
                >
                  {/* Front */}
                  <div
                    className="absolute inset-0 bg-white dark:bg-dark-surface rounded-card p-8 border-2 border-border dark:border-dark-border shadow-card flex flex-col items-center justify-center gap-4"
                    style={{ backfaceVisibility: "hidden" }}
                  >
                    <div className="text-xs font-semibold uppercase tracking-wide text-muted dark:text-gray-400 mb-2">
                      TỪ
                    </div>
                    <h2 className="font-nunito font-extrabold text-3xl sm:text-4xl text-primary dark:text-primary-light text-center leading-tight">
                      {current.word}
                    </h2>
                    {current.phonetic && (
                      <p className="font-mono text-sm text-muted dark:text-gray-400">{current.phonetic}</p>
                    )}
                    {current.tags && current.tags.length > 0 && (
                      <div className="flex gap-1">
                        {current.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-surface-2 dark:bg-dark-surface-2 text-muted dark:text-gray-400"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-xs text-muted dark:text-gray-400 mt-2">
                      <Eye className="w-3.5 h-3.5" />
                      Nhấn hoặc Enter để lật
                    </div>
                  </div>

                  {/* Back */}
                  <div
                    className="absolute inset-0 bg-primary dark:bg-primary-light rounded-card p-8 border-2 border-primary dark:border-primary-light shadow-card flex flex-col items-center justify-center gap-4 text-white"
                    style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                  >
                    <div className="text-xs font-semibold uppercase tracking-wide opacity-70 mb-2">
                      NGHĨA
                    </div>
                    <h2 className="font-nunito font-bold text-2xl sm:text-3xl text-center leading-relaxed">
                      {current.meaning}
                    </h2>
                    {current.example && (
                      <p className="text-sm italic opacity-80 text-center leading-relaxed mt-2 px-4">
                        "{current.example}"
                      </p>
                    )}
                    <div className="flex items-center gap-2 text-xs opacity-60 mt-2">
                      <EyeOff className="w-3.5 h-3.5" />
                      Nhấn để ẩn
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Rating buttons — only show after flip */}
              <AnimatePresence>
                {flipped && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.2 }}
                    className="mt-4 grid grid-cols-3 gap-2"
                  >
                    {(["know", "unsure", "dontknow"] as const).map((key) => {
                      const cfg = ratingConfig[key];
                      const Icon = cfg.icon;
                      const selected = ratings[current.id] === key;
                      return (
                        <button
                          key={key}
                          onClick={() => rate(key)}
                          className={`flex flex-col items-center gap-1.5 py-3.5 rounded-btn border-2 font-semibold text-xs transition-all duration-200 ${
                            selected
                              ? `${cfg.bg} ${cfg.border} ${cfg.color}`
                              : "bg-surface-2 dark:bg-dark-surface-2 border-border dark:border-dark-border text-muted dark:text-gray-400 hover:border-muted dark:hover:border-gray-500"
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                          {cfg.label}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Navigation */}
              <div className="flex items-center justify-between mt-4">
                <button
                  onClick={() => { setCurrentIdx((i) => Math.max(0, i - 1)); setFlipped(false); }}
                  disabled={currentIdx === 0}
                  className="w-10 h-10 rounded-btn flex items-center justify-center text-muted hover:text-ink hover:bg-surface-2 dark:hover:bg-dark-surface-2 transition-all disabled:opacity-30"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="text-xs text-muted dark:text-gray-400">
                  {currentIdx + 1} / {shuffled.length}
                </span>
                <button
                  onClick={() => {
                    setFlipped(false);
                    if (currentIdx + 1 < shuffled.length) {
                      setTimeout(() => setCurrentIdx((i) => i + 1), 150);
                    }
                  }}
                  disabled={currentIdx >= shuffled.length - 1}
                  className="w-10 h-10 rounded-btn flex items-center justify-center text-muted hover:text-ink hover:bg-surface-2 dark:hover:bg-dark-surface-2 transition-all disabled:opacity-30"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        )}

        {/* Tip */}
        <div className="mt-8 p-4 bg-surface-2/50 dark:bg-dark-surface-2/50 rounded-card border border-border dark:border-dark-border">
          <p className="text-xs text-muted dark:text-gray-400 text-center leading-relaxed">
            <strong className="text-ink dark:text-white">Cách học:</strong> Nhấn vào thẻ hoặc nhấn <kbd className="px-1.5 py-0.5 bg-surface-2 dark:bg-dark-surface-2 rounded text-[10px] font-mono border border-border dark:border-dark-border">Space</kbd> để lật. Sau khi lật, chọn mức độ nhớ của bạn để ghi nhận tiến độ.
          </p>
        </div>
      </div>
    </NavBar>
  );
}
