"use client";

import { motion } from "framer-motion";
import { Trophy, Target, TrendingUp, XCircle } from "lucide-react";
import Link from "next/link";

interface ResultWord {
  id: string;
  word: string;
  meaning: string;
  example?: string;
  correct: boolean;
  userAnswer: string;
}

interface ScoreSummaryProps {
  score: number;
  total: number;
  results: ResultWord[];
}

export default function ScoreSummary({ score, total, results }: ScoreSummaryProps) {
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;

  const getGrade = () => {
    if (pct >= 90) return { label: "Xuất sắc!", color: "text-success", bg: "bg-success/10" };
    if (pct >= 70) return { label: "Tốt lắm!", color: "text-primary dark:text-primary-light", bg: "bg-primary/10 dark:bg-primary-light/10" };
    if (pct >= 50) return { label: "Cố gắng hơn nhé", color: "text-accent dark:text-accent-light", bg: "bg-accent/10 dark:bg-accent-light/10" };
    return { label: "Cần luyện thêm", color: "text-error", bg: "bg-error/10" };
  };

  const grade = getGrade();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="max-w-lg mx-auto space-y-6"
    >
      {/* Score card */}
      <div className="bg-white dark:bg-dark-surface rounded-card p-8 border border-border dark:border-dark-border shadow-card text-center space-y-4">
        <div className="flex justify-center">
          <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-bold ${grade.color} ${grade.bg}`}>
            <Trophy className="w-4 h-4" />
            {grade.label}
          </div>
        </div>

        {/* Circular progress */}
        <div className="relative w-36 h-36 mx-auto">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50" cy="50" r="42"
              strokeWidth="8"
              stroke="currentColor"
              fill="none"
              className="text-surface-2 dark:text-dark-surface-2"
            />
            <motion.circle
              cx="50" cy="50" r="42"
              strokeWidth="8"
              stroke="url(#gradeGradient)"
              fill="none"
              strokeLinecap="round"
              initial={{ strokeDashoffset: 2 * Math.PI * 42 }}
              animate={{ strokeDashoffset: 2 * Math.PI * 42 * (1 - pct / 100) }}
              transition={{ duration: 1, ease: "easeOut" }}
              strokeDasharray={2 * Math.PI * 42}
            />
            <defs>
              <linearGradient id="gradeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#2C3E8C" />
                <stop offset="100%" stopColor="#D4622A" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-nunito font-extrabold text-4xl text-primary dark:text-primary-light">
              {pct}%
            </span>
            <span className="text-xs text-muted dark:text-gray-400 font-medium">{score}/{total}</span>
          </div>
        </div>

        <div className="flex justify-center gap-6 text-sm">
          <div className="flex items-center gap-1.5 text-success font-semibold">
            <Target className="w-4 h-4" />
            {score} đúng
          </div>
          <div className="flex items-center gap-1.5 text-error font-semibold">
            <XCircle className="w-4 h-4" />
            {total - score} sai
          </div>
        </div>
      </div>

      {/* Mistake review */}
      {results.filter((r) => !r.correct).length > 0 && (
        <div className="space-y-2">
          <h4 className="font-semibold text-sm text-muted dark:text-gray-400 flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Ôn lại những từ sai
          </h4>
          <div className="space-y-2">
            {results.filter((r) => !r.correct).map((r, idx) => (
              <motion.div
                key={r.id + idx}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-white dark:bg-dark-surface rounded-xl p-4 border border-border dark:border-dark-border"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-primary dark:text-primary-light">{r.word}</span>
                      <span className="text-xs text-error font-medium">Sai</span>
                    </div>
                    <p className="text-xs text-muted dark:text-gray-400 mb-1">
                      Bạn nhập: <span className="font-mono text-error">{r.userAnswer}</span>
                    </p>
                    <p className="text-sm text-ink dark:text-white">{r.meaning}</p>
                    {r.example && (
                      <p className="text-xs text-muted dark:text-gray-400 italic mt-1 border-l-2 border-border dark:border-dark-border pl-2">
                        {r.example}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <Link
          href="/practice"
          className="flex-1 py-3 bg-primary dark:bg-primary-light text-white font-semibold rounded-btn text-center hover:shadow-card-hover transition-all duration-200"
        >
          Luyện lại
        </Link>
        <Link
          href="/words"
          className="flex-1 py-3 bg-surface-2 dark:bg-dark-surface-2 text-ink dark:text-white font-semibold rounded-btn text-center hover:shadow-card-hover transition-all duration-200 border border-border dark:border-dark-border"
        >
          Danh sách từ
        </Link>
      </div>
    </motion.div>
  );
}
