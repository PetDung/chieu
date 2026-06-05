"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dumbbell, ChevronRight, RotateCcw, AlertCircle, Lightbulb } from "lucide-react";
import NavBar from "@/components/NavBar";
import ProgressBar from "@/components/ProgressBar";
import ScoreSummary from "@/components/ScoreSummary";
import EmptyState from "@/components/EmptyState";

interface Word {
  id: string;
  word: string;
  meaning: string;
  phonetic?: string;
  example?: string;
  tags?: string[];
}

interface ResultWord {
  id: string;
  word: string;
  meaning: string;
  example?: string;
  correct: boolean;
  userAnswer: string;
}

type QuizMode = "meaning-to-word" | "word-to-meaning";

export default function PracticePage() {
  const [settingsOpen, setSettingsOpen] = useState(true);
  const [questionCount, setQuestionCount] = useState<number | null>(10);
  const [mode, setMode] = useState<QuizMode>("meaning-to-word");
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [words, setWords] = useState<Word[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userInput, setUserInput] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [results, setResults] = useState<ResultWord[]>([]);
  const [finished, setFinished] = useState(false);
  const [shake, setShake] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const current = words[currentIdx];

  const startQuiz = async () => {
    setLoading(true);
    setStarted(true);
    setSettingsOpen(false);
    setFinished(false);
    setCurrentIdx(0);
    setResults([]);
    setRevealed(false);
    setUserInput("");
    try {
      const res = await fetch(`/api/words/random?n=${questionCount ?? 9999}`);
      const data = await res.json();
      if (!data.words || data.words.length === 0) {
        setStarted(false);
        setSettingsOpen(true);
      } else {
        setWords(questionCount ? data.words.slice(0, questionCount) : data.words);
        setTimeout(() => inputRef.current?.focus(), 100);
      }
    } catch {
      setStarted(false);
      setSettingsOpen(true);
    }
    setLoading(false);
  };

  const checkAnswer = useCallback(async () => {
    if (!current || revealed) return;

    const answer = userInput.trim();
    const correct = mode === "meaning-to-word"
      ? answer.toLowerCase() === current.word.toLowerCase()
      : answer.toLowerCase() === current.meaning.toLowerCase();

    setIsCorrect(correct);
    setRevealed(true);

    if (!correct) {
      setShake(true);
      setTimeout(() => setShake(false), 400);
    }

    setResults((prev) => [
      ...prev,
      {
        id: current.id,
        word: current.word,
        meaning: current.meaning,
        example: current.example,
        correct,
        userAnswer: answer || "(trống)",
      },
    ]);

    await fetch("/api/words/random", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ wordId: current.id, correct }),
    }).catch(() => {});
  }, [current, userInput, revealed, mode]);

  const nextQuestion = async () => {
    if (currentIdx + 1 >= words.length) {
      if (questionCount === null) {
        // Infinite mode: fetch more words and keep going
        setLoadingMore(true);
        try {
          const res = await fetch("/api/words/random?n=20");
          const data = await res.json();
          if (data.words && data.words.length > 0) {
            setWords((prev) => [...prev, ...data.words]);
          }
        } catch { /* ignore */ }
        setLoadingMore(false);
        setCurrentIdx((i) => i + 1);
        setUserInput("");
        setRevealed(false);
        setIsCorrect(false);
        setTimeout(() => inputRef.current?.focus(), 50);
      } else {
        setFinished(true);
      }
    } else {
      setCurrentIdx((i) => i + 1);
      setUserInput("");
      setRevealed(false);
      setIsCorrect(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      if (!revealed) {
        checkAnswer();
      } else {
        nextQuestion();
      }
    }
  };

  const reset = () => {
    setStarted(false);
    setSettingsOpen(true);
    setFinished(false);
    setWords([]);
    setCurrentIdx(0);
    setResults([]);
    setRevealed(false);
    setUserInput("");
    setLoadingMore(false);
  };

  if (!started) {
    return (
      <NavBar>
        <div className="max-w-lg mx-auto px-4 sm:px-6 py-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-primary/10 dark:bg-primary-light/10 flex items-center justify-center">
                <Dumbbell className="w-5 h-5 text-primary dark:text-primary-light" />
              </div>
              <div>
                <h1 className="font-nunito font-extrabold text-2xl text-ink dark:text-white">Luyện tập</h1>
                <p className="text-xs text-muted dark:text-gray-400">Kiểm tra kiến thức từ vựng</p>
              </div>
            </div>

            <div className="bg-white dark:bg-dark-surface rounded-card p-6 border border-border dark:border-dark-border shadow-card space-y-5">
              {/* Question count */}
              <div>
                <label className="block text-sm font-semibold text-ink dark:text-white mb-3">Số câu hỏi</label>
                <div className="grid grid-cols-5 gap-2">
                  {[5, 10, 20, 50, null].map((n) => (
                    <button
                      key={n ?? "inf"}
                      onClick={() => setQuestionCount(n)}
                      className={`py-2.5 rounded-btn text-sm font-semibold transition-all duration-200 ${
                        questionCount === n
                          ? "bg-primary dark:bg-primary-light text-white shadow-sm"
                          : "bg-surface-2 dark:bg-dark-surface-2 text-muted dark:text-gray-400 hover:bg-primary/10 hover:text-primary dark:hover:bg-primary-light/10 dark:hover:text-primary-light"
                      }`}
                    >
                      {n ?? "∞"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mode */}
              <div>
                <label className="block text-sm font-semibold text-ink dark:text-white mb-3">Chế độ</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setMode("meaning-to-word")}
                    className={`p-3 rounded-btn text-sm font-medium transition-all duration-200 border ${
                      mode === "meaning-to-word"
                        ? "border-primary dark:border-primary-light bg-primary/10 dark:bg-primary-light/10 text-primary dark:text-primary-light"
                        : "border-border dark:border-dark-border bg-surface-2 dark:bg-dark-surface-2 text-muted dark:text-gray-400 hover:border-primary dark:hover:border-primary-light"
                    }`}
                  >
                    <div className="text-left">
                      <p className="font-semibold">Nghĩa → Từ</p>
                      <p className="text-xs text-muted dark:text-gray-400 mt-0.5 font-normal">
                        Xem nghĩa, nhập từ tiếng Anh
                      </p>
                    </div>
                  </button>
                  <button
                    onClick={() => setMode("word-to-meaning")}
                    className={`p-3 rounded-btn text-sm font-medium transition-all duration-200 border ${
                      mode === "word-to-meaning"
                        ? "border-primary dark:border-primary-light bg-primary/10 dark:bg-primary-light/10 text-primary dark:text-primary-light"
                        : "border-border dark:border-dark-border bg-surface-2 dark:bg-dark-surface-2 text-muted dark:text-gray-400 hover:border-primary dark:hover:border-primary-light"
                    }`}
                  >
                    <div className="text-left">
                      <p className="font-semibold">Từ → Nghĩa</p>
                      <p className="text-xs text-muted dark:text-gray-400 mt-0.5 font-normal">
                        Xem từ, nhập nghĩa tiếng Việt
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              <button
                onClick={startQuiz}
                disabled={loading}
                className="w-full py-3.5 bg-primary dark:bg-primary-light text-white font-bold rounded-btn hover:shadow-card-hover transition-all duration-200 flex items-center justify-center gap-2 text-sm"
              >
                <Dumbbell className="w-4 h-4" />
                {loading ? "Đang tải..." : "Bắt đầu luyện tập"}
              </button>
            </div>

            {/* Tips */}
            <div className="mt-4 p-4 bg-accent/5 dark:bg-accent-light/5 rounded-card border border-accent/20 dark:border-accent-light/20">
              <div className="flex items-start gap-2">
                <Lightbulb className="w-4 h-4 text-accent dark:text-accent-light flex-shrink-0 mt-0.5" />
                <p className="text-xs text-muted dark:text-gray-400 leading-relaxed">
                  <strong className="text-ink dark:text-white">Mẹo:</strong> Nhấn <kbd className="px-1.5 py-0.5 bg-surface-2 dark:bg-dark-surface-2 rounded text-[10px] font-mono border border-border dark:border-dark-border">Enter</kbd> để kiểm tra nhanh. Nếu chưa có từ vựng, hãy nhấn <strong className="text-ink dark:text-white">Nhập từ</strong> trước.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </NavBar>
    );
  }

  if (finished) {
    return (
      <NavBar>
        <div className="max-w-lg mx-auto px-4 sm:px-6 py-10">
          <ScoreSummary
            score={results.filter((r) => r.correct).length}
            total={results.length}
            results={results}
          />
        </div>
      </NavBar>
    );
  }

  if (!current) return null;

  const question = mode === "meaning-to-word" ? current.meaning : current.word;
  const inputPlaceholder = mode === "meaning-to-word"
    ? "Nhập từ tiếng Anh..."
    : "Nhập nghĩa tiếng Việt...";

  return (
    <NavBar>
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-10">
        {/* Progress */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-muted dark:text-gray-400">
                Câu {currentIdx + 1}{questionCount !== null ? ` / ${words.length}` : ""}
              </span>
              {questionCount === null && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent/10 dark:bg-accent-light/10 text-accent dark:text-accent-light text-[10px] font-bold">
                  ∞ VÔ HẠN
                </span>
              )}
            </div>
            <div className="flex items-center gap-4">
              {questionCount === null && (
                <div className="flex gap-2 text-xs font-semibold">
                  <span className="text-success">{results.filter((r) => r.correct).length} ✓</span>
                  <span className="text-error">{results.filter((r) => !r.correct).length} ✗</span>
                </div>
              )}
              <button
                onClick={reset}
                className="text-xs text-muted hover:text-error transition-colors flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                Thoát
              </button>
            </div>
          </div>
          {questionCount !== null ? (
            <ProgressBar current={currentIdx} total={words.length} />
          ) : (
            <div className="h-2 bg-surface-2 dark:bg-dark-surface-2 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ background: "linear-gradient(90deg, #2C3E8C 0%, #D4622A 100%)" }}
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{ duration: 0.5 }}
              />
            </div>
          )}
        </div>

        {/* Loading more indicator */}
        {loadingMore && (
          <div className="flex items-center justify-center gap-2 mb-4 text-xs text-muted dark:text-gray-400">
            <div className="w-3 h-3 rounded-full border border-primary dark:border-primary-light border-t-transparent animate-spin" />
            Đang tải thêm từ...
          </div>
        )}

        {/* Question card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id + currentIdx}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.25 }}
            className={`relative bg-white dark:bg-dark-surface rounded-card p-8 border-2 transition-all duration-300 ${
              revealed
                ? isCorrect
                  ? "border-success shadow-glow-success"
                  : "border-error shadow-glow-error"
                : "border-border dark:border-dark-border shadow-card"
            } ${shake ? "animate-shake" : ""}`}
          >
            {/* Question label */}
            <div className="text-xs font-semibold uppercase tracking-wide text-muted dark:text-gray-400 mb-4">
              {mode === "meaning-to-word" ? "Nghĩa" : "Từ"}
            </div>

            {/* Question text */}
            <h2 className="font-nunito font-extrabold text-2xl sm:text-3xl text-ink dark:text-white mb-2 leading-tight">
              {question}
            </h2>

            {current.phonetic && (
              <p className="font-mono text-sm text-muted dark:text-gray-400 mb-6">
                {current.phonetic}
              </p>
            )}

            {/* Input */}
            {!revealed && (
              <div className="mt-6">
                <input
                  ref={inputRef}
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={inputPlaceholder}
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  className="w-full px-4 py-3.5 rounded-btn bg-surface-2 dark:bg-dark-surface-2 border border-border dark:border-dark-border text-sm font-mono text-ink dark:text-white placeholder:text-muted/50 focus:outline-none focus:border-primary dark:focus:border-primary-light transition-colors"
                />
                <button
                  onClick={checkAnswer}
                  disabled={!userInput.trim()}
                  className="w-full mt-3 py-3 bg-primary dark:bg-primary-light text-white font-semibold rounded-btn hover:shadow-card-hover transition-all duration-200 disabled:opacity-40 text-sm flex items-center justify-center gap-2"
                >
                  Kiểm tra
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Revealed */}
            {revealed && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="mt-6 space-y-4"
              >
                {/* Result badge */}
                <div
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-bold ${
                    isCorrect
                      ? "bg-success/10 text-success"
                      : "bg-error/10 text-error"
                  }`}
                >
                  {isCorrect ? "✓ Chính xác!" : "✗ Chưa đúng"}
                </div>

                {/* What the user typed */}
                <div className="p-3 rounded-btn bg-surface-2 dark:bg-dark-surface-2 border border-border dark:border-dark-border">
                  <p className="text-xs text-muted dark:text-gray-400 mb-1">
                    {mode === "meaning-to-word" ? "Bạn nhập:" : "Bạn nhập:"}
                  </p>
                  <p className="font-mono font-semibold text-sm text-ink dark:text-white">
                    {userInput || "(trống)"}
                  </p>
                </div>

                {/* Correct answer */}
                {!isCorrect && (
                  <div className="p-3 rounded-btn bg-success/5 dark:bg-success/10 border border-success/20">
                    <p className="text-xs text-success font-semibold mb-1">Đáp án đúng:</p>
                    <p className="font-mono font-bold text-sm text-ink dark:text-white">
                      {mode === "meaning-to-word" ? current.word : current.meaning}
                    </p>
                  </div>
                )}

                {/* Word info */}
                <div className="p-4 rounded-btn bg-surface-2 dark:bg-dark-surface-2 border border-border dark:border-dark-border space-y-2">
                  {current.phonetic && (
                    <p className="font-mono text-xs text-muted dark:text-gray-400">{current.phonetic}</p>
                  )}
                  {current.example && (
                    <p className="text-sm text-muted dark:text-gray-400 italic leading-relaxed">
                      {current.example}
                    </p>
                  )}
                </div>

                <button
                  onClick={nextQuestion}
                  className="w-full py-3 bg-primary dark:bg-primary-light text-white font-semibold rounded-btn hover:shadow-card-hover transition-all duration-200 flex items-center justify-center gap-2 text-sm"
                >
                  {currentIdx + 1 < words.length || questionCount === null ? "Câu tiếp theo" : "Xem kết quả"}
                  <ChevronRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </NavBar>
  );
}
