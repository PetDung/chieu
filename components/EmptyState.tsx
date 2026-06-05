"use client";

import { motion } from "framer-motion";
import { BookOpen } from "lucide-react";
import Link from "next/link";

interface EmptyStateProps {
  title: string;
  description: string;
  ctaLabel?: string;
  ctaHref?: string;
  onCtaClick?: () => void;
}

export default function EmptyState({
  title,
  description,
  ctaLabel,
  ctaHref,
  onCtaClick,
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center py-20 px-6 text-center"
    >
      <div className="w-20 h-20 rounded-3xl bg-surface-2 dark:bg-dark-surface-2 flex items-center justify-center mb-6">
        <BookOpen className="w-10 h-10 text-muted dark:text-gray-500" />
      </div>
      <h3 className="font-nunito font-bold text-xl text-ink dark:text-white mb-2">{title}</h3>
      <p className="text-muted dark:text-gray-400 text-sm max-w-xs leading-relaxed mb-6">
        {description}
      </p>
      {(ctaLabel && ctaHref) && (
        <Link
          href={ctaHref}
          className="inline-flex items-center gap-2 px-6 py-3 bg-primary dark:bg-primary-light text-white font-semibold rounded-btn hover:shadow-card-hover transition-all duration-200 text-sm"
        >
          {ctaLabel}
        </Link>
      )}
      {ctaLabel && onCtaClick && (
        <button
          onClick={onCtaClick}
          className="inline-flex items-center gap-2 px-6 py-3 bg-primary dark:bg-primary-light text-white font-semibold rounded-btn hover:shadow-card-hover transition-all duration-200 text-sm"
        >
          {ctaLabel}
        </button>
      )}
    </motion.div>
  );
}
