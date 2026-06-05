"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { BookOpen, Upload, Dumbbell, TrendingUp, Zap, ArrowRight, List } from "lucide-react";
import NavBar from "@/components/NavBar";
import EmptyState from "@/components/EmptyState";

interface Word {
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

interface Stats {
  total: number;
  learnedToday: number;
  streak: number;
  recentWords: Word[];
}

export default function HomePage() {
  const [stats, setStats] = useState<Stats>({ total: 0, learnedToday: 0, streak: 0, recentWords: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/words")
      .then((r) => r.json())
      .then((data) => {
        const words: Word[] = data.words || [];
        const today = new Date().setHours(0, 0, 0, 0);
        const learnedToday = words.filter(
          (w: Word) => w.lastPracticed && w.lastPracticed >= today
        ).length;

        const sorted = [...words]
          .filter((w: Word) => w.lastPracticed)
          .sort((a: Word, b: Word) => (b.lastPracticed || 0) - (a.lastPracticed || 0))
          .slice(0, 5);

        setStats({
          total: words.length,
          learnedToday,
          streak: learnedToday > 0 ? 1 : 0,
          recentWords: sorted,
        });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const statCards = [
    {
      label: "Tổng từ vựng",
      value: stats.total,
      icon: BookOpen,
      color: "text-primary dark:text-primary-light",
      bg: "bg-primary/10 dark:bg-primary-light/10",
    },
    {
      label: "Đã luyện hôm nay",
      value: stats.learnedToday,
      icon: Zap,
      color: "text-accent dark:text-accent-light",
      bg: "bg-accent/10 dark:bg-accent-light/10",
    },
    {
      label: "Chuỗi ngày",
      value: stats.streak,
      icon: TrendingUp,
      color: "text-success",
      bg: "bg-success/10",
    },
  ];

  if (loading) {
    return (
      <NavBar>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
          <div className="animate-pulse space-y-4">
            <div className="h-32 bg-surface-2 dark:bg-dark-surface-2 rounded-card" />
            <div className="grid grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 bg-surface-2 dark:bg-dark-surface-2 rounded-card" />
              ))}
            </div>
          </div>
        </div>
      </NavBar>
    );
  }

  return (
    <NavBar>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden bg-white dark:bg-dark-surface rounded-card p-8 sm:p-10 border border-border dark:border-dark-border shadow-card mb-8 dot-grid"
        >
          <div className="relative z-10">
            <h1 className="font-nunito font-extrabold text-3xl sm:text-4xl text-primary dark:text-primary-light mb-2 leading-tight">
              Học từ vựng mỗi ngày
            </h1>
            <p className="text-muted dark:text-gray-400 text-sm sm:text-base mb-6 max-w-md leading-relaxed">
              Nhập danh sách từ vựng, luyện tập kiểm tra đúng sai và theo dõi tiến độ học tập của bạn.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/practice"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary dark:bg-primary-light text-white font-semibold rounded-btn hover:shadow-card-hover transition-all duration-200 text-sm"
              >
                <Dumbbell className="w-4 h-4" />
                Bắt đầu luyện tập
              </Link>
              <Link
                href="/import"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-surface-2 dark:bg-dark-surface-2 text-ink dark:text-white font-semibold rounded-btn hover:shadow-card-hover transition-all duration-200 text-sm border border-border dark:border-dark-border"
              >
                <Upload className="w-4 h-4" />
                Nhập từ vựng
              </Link>
            </div>
          </div>

          {/* Decorative circle */}
          <div className="absolute -right-10 -bottom-10 w-48 h-48 rounded-full bg-primary/5 dark:bg-primary-light/5" />
          <div className="absolute -right-4 -bottom-4 w-28 h-28 rounded-full bg-accent/5 dark:bg-accent-light/5" />
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-3 gap-3 sm:gap-4 mb-8"
        >
          {statCards.map((card, i) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.07 }}
              className="bg-white dark:bg-dark-surface rounded-card p-4 sm:p-5 border border-border dark:border-dark-border shadow-card"
            >
              <div className={`w-9 h-9 rounded-xl ${card.bg} flex items-center justify-center mb-3`}>
                <card.icon className={`w-5 h-5 ${card.color}`} />
              </div>
              <p className="font-nunito font-extrabold text-2xl text-ink dark:text-white">
                {card.value}
              </p>
              <p className="text-xs text-muted dark:text-gray-400 mt-0.5">{card.label}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Recent activity */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-nunito font-bold text-lg text-ink dark:text-white">
              Hoạt động gần đây
            </h2>
            <Link
              href="/words"
              className="text-xs text-primary dark:text-primary-light font-medium flex items-center gap-1 hover:gap-2 transition-all"
            >
              Tất cả <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {stats.recentWords.length === 0 ? (
            <EmptyState
              title="Chưa có hoạt động"
              description="Bắt đầu luyện tập để xem tiến độ học tập của bạn tại đây."
              ctaLabel="Nhập từ vựng ngay"
              ctaHref="/import"
            />
          ) : (
            <div className="bg-white dark:bg-dark-surface rounded-card border border-border dark:border-dark-border shadow-card divide-y divide-border dark:divide-dark-border">
              {stats.recentWords.map((w: Word) => (
                <div key={w.id} className="flex items-center justify-between px-5 py-3.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${w.correctCount > w.wrongCount ? "bg-success" : "bg-accent"}`} />
                    <span className="font-semibold text-sm text-primary dark:text-primary-light truncate">{w.word}</span>
                    <span className="text-xs text-muted dark:text-gray-400 truncate">{w.meaning}</span>
                  </div>
                  <div className="flex gap-3 flex-shrink-0 ml-2">
                    <span className="text-[11px] text-success font-medium">{w.correctCount} ✓</span>
                    <span className="text-[11px] text-error font-medium">{w.wrongCount} ✗</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Quick links */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-8 grid grid-cols-2 gap-4"
        >
          <Link
            href="/import"
            className="group flex items-center gap-4 bg-white dark:bg-dark-surface rounded-card p-5 border border-border dark:border-dark-border shadow-card hover:shadow-card-hover transition-all duration-200"
          >
            <div className="w-12 h-12 rounded-xl bg-primary/10 dark:bg-primary-light/10 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
              <Upload className="w-6 h-6 text-primary dark:text-primary-light" />
            </div>
            <div>
              <h3 className="font-semibold text-ink dark:text-white text-sm">Nhập từ vựng</h3>
              <p className="text-xs text-muted dark:text-gray-400 mt-0.5">Import JSON / CSV</p>
            </div>
          </Link>
          <Link
            href="/words"
            className="group flex items-center gap-4 bg-white dark:bg-dark-surface rounded-card p-5 border border-border dark:border-dark-border shadow-card hover:shadow-card-hover transition-all duration-200"
          >
            <div className="w-12 h-12 rounded-xl bg-accent/10 dark:bg-accent-light/10 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
              <List className="w-6 h-6 text-accent dark:text-accent-light" />
            </div>
            <div>
              <h3 className="font-semibold text-ink dark:text-white text-sm">Danh sách từ</h3>
              <p className="text-xs text-muted dark:text-gray-400 mt-0.5">Xem & quản lý từ vựng</p>
            </div>
          </Link>
        </motion.div>
      </div>
    </NavBar>
  );
}
