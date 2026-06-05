"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Pencil, Trash2, Tag } from "lucide-react";
import type { Word } from "@/lib/db";

interface WordCardProps {
  word: Word;
  onEdit?: (word: Word) => void;
  onDelete?: (id: string) => void;
  compact?: boolean;
}

export default function WordCard({ word, onEdit, onDelete, compact }: WordCardProps) {
  const [showActions, setShowActions] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
      className={`relative bg-white dark:bg-dark-surface rounded-card p-5 border border-border dark:border-dark-border shadow-card hover:shadow-card-hover transition-all duration-200 group ${
        compact ? "py-4 px-4" : ""
      }`}
    >
      {/* Top row: word + actions */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-nunito font-bold text-lg text-primary dark:text-primary-light leading-tight truncate">
            {word.word}
          </h3>
          {word.phonetic && (
            <p className="font-mono text-xs text-muted dark:text-gray-500 mt-0.5">
              {word.phonetic}
            </p>
          )}
        </div>

        {/* Action buttons */}
        <div
          className={`flex items-center gap-1 flex-shrink-0 transition-opacity duration-200 ${
            showActions ? "opacity-100" : "opacity-0 md:opacity-0"
          }`}
        >
          {onEdit && (
            <button
              onClick={() => onEdit(word)}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-muted hover:text-primary dark:hover:text-primary-light hover:bg-surface-2 dark:hover:bg-dark-surface-2 transition-all"
              title="Sửa"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(word.id)}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-muted hover:text-error hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
              title="Xóa"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Meaning */}
      <p className="text-sm text-ink dark:text-white leading-relaxed mb-2">{word.meaning}</p>

      {/* Example */}
      {word.example && !compact && (
        <p className="text-xs text-muted dark:text-gray-400 italic leading-relaxed mt-2 border-l-2 border-border dark:border-dark-border pl-3">
          {word.example}
        </p>
      )}

      {/* Tags */}
      {word.tags && word.tags.length > 0 && !compact && (
        <div className="flex flex-wrap gap-1 mt-3">
          {word.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-surface-2 dark:bg-dark-surface-2 text-muted dark:text-gray-400"
            >
              <Tag className="w-2.5 h-2.5" />
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Stats */}
      {!compact && (word.correctCount > 0 || word.wrongCount > 0) && (
        <div className="flex gap-3 mt-3 pt-3 border-t border-border dark:border-dark-border">
          <span className="text-[11px] text-success font-medium">
            ✓ {word.correctCount}
          </span>
          <span className="text-[11px] text-error font-medium">
            ✗ {word.wrongCount}
          </span>
        </div>
      )}
    </motion.div>
  );
}
