"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, X, BookOpen } from "lucide-react";
import NavBar from "@/components/NavBar";
import ImportDropzone from "@/components/ImportDropzone";
import Toast, { useToast } from "@/components/Toast";

interface WordInput {
  word: string;
  meaning: string;
  phonetic: string;
  example: string;
  tags: string;
}

export default function ImportPage() {
  const [manualWord, setManualWord] = useState<WordInput>({
    word: "",
    meaning: "",
    phonetic: "",
    example: "",
    tags: "",
  });
  const [showManual, setShowManual] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { toasts, addToast, removeToast } = useToast();

  const handleImport = async (words: Array<{ word: string; meaning: string; phonetic?: string; example?: string; tags?: string[] }>) => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/words", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(words),
      });
      const data = await res.json();
      if (res.ok) {
        addToast(
          `Đã nhập ${data.created} từ!${data.skipped.length > 0 ? ` (${data.skipped.length} trùng lặp bị bỏ qua)` : ""}`,
          "success"
        );
      } else {
        addToast(data.error || "Lỗi khi nhập từ", "error");
      }
    } catch {
      addToast("Lỗi kết nối server", "error");
    }
    setSubmitting(false);
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualWord.word.trim() || !manualWord.meaning.trim()) {
      addToast("Vui lòng nhập ít nhất từ và nghĩa", "error");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/words", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          word: manualWord.word.trim(),
          meaning: manualWord.meaning.trim(),
          phonetic: manualWord.phonetic.trim() || undefined,
          example: manualWord.example.trim() || undefined,
          tags: manualWord.tags
            ? manualWord.tags.split(",").map((t) => t.trim()).filter(Boolean)
            : [],
        }),
      });
      if (res.ok) {
        addToast(`Đã thêm từ "${manualWord.word}"!`, "success");
        setManualWord({ word: "", meaning: "", phonetic: "", example: "", tags: "" });
      } else {
        const data = await res.json();
        addToast(data.error || "Lỗi", "error");
      }
    } catch {
      addToast("Lỗi kết nối server", "error");
    }
    setSubmitting(false);
  };

  return (
    <NavBar>
      <Toast toasts={toasts} removeToast={removeToast} />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 dark:bg-primary-light/10 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-primary dark:text-primary-light" />
            </div>
            <div>
              <h1 className="font-nunito font-extrabold text-2xl text-ink dark:text-white">Nhập từ vựng</h1>
              <p className="text-xs text-muted dark:text-gray-400">Import từ file hoặc nhập thủ công từng từ</p>
            </div>
          </div>

          <div className="mt-8 space-y-6">
            {/* Drop zone */}
            <section>
              <h2 className="font-semibold text-sm text-muted dark:text-gray-400 uppercase tracking-wide mb-3">
                Nhập từ file
              </h2>
              <ImportDropzone onImport={handleImport} />
            </section>

            {/* Manual entry */}
            <section>
              <button
                onClick={() => setShowManual((v) => !v)}
                className="w-full flex items-center justify-between p-4 bg-white dark:bg-dark-surface rounded-card border border-border dark:border-dark-border shadow-card hover:shadow-card-hover transition-all duration-200"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-accent/10 dark:bg-accent-light/10 flex items-center justify-center">
                    <Plus className="w-4 h-4 text-accent dark:text-accent-light" />
                  </div>
                  <span className="font-semibold text-sm text-ink dark:text-white">Nhập thủ công từng từ</span>
                </div>
                <span className={`text-xs text-muted dark:text-gray-400 transition-transform ${showManual ? "rotate-45" : ""}`}>
                  <Plus className="w-4 h-4" />
                </span>
              </button>

              {showManual && (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  onSubmit={handleManualSubmit}
                  className="mt-3 bg-white dark:bg-dark-surface rounded-card p-5 border border-border dark:border-dark-border shadow-card space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-muted dark:text-gray-400 mb-1.5">Từ *</label>
                      <input
                        type="text"
                        value={manualWord.word}
                        onChange={(e) => setManualWord({ ...manualWord, word: e.target.value })}
                        placeholder=" Ví dụ: eloquent"
                        className="w-full px-3 py-2.5 rounded-btn bg-surface-2 dark:bg-dark-surface-2 border border-border dark:border-dark-border text-sm text-ink dark:text-white placeholder:text-muted/50 focus:outline-none focus:border-primary dark:focus:border-primary-light transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-muted dark:text-gray-400 mb-1.5">Nghĩa *</label>
                      <input
                        type="text"
                        value={manualWord.meaning}
                        onChange={(e) => setManualWord({ ...manualWord, meaning: e.target.value })}
                        placeholder=" Ví dụ: hùng biện, có tài ăn nói"
                        className="w-full px-3 py-2.5 rounded-btn bg-surface-2 dark:bg-dark-surface-2 border border-border dark:border-dark-border text-sm text-ink dark:text-white placeholder:text-muted/50 focus:outline-none focus:border-primary dark:focus:border-primary-light transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-muted dark:text-gray-400 mb-1.5">Phiên âm</label>
                      <input
                        type="text"
                        value={manualWord.phonetic}
                        onChange={(e) => setManualWord({ ...manualWord, phonetic: e.target.value })}
                        placeholder=" Ví dụ: /ˈeləkwənt/"
                        className="w-full px-3 py-2.5 rounded-btn bg-surface-2 dark:bg-dark-surface-2 border border-border dark:border-dark-border text-sm text-ink dark:text-white placeholder:text-muted/50 focus:outline-none focus:border-primary dark:focus:border-primary-light transition-colors font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-muted dark:text-gray-400 mb-1.5">Tags</label>
                      <input
                        type="text"
                        value={manualWord.tags}
                        onChange={(e) => setManualWord({ ...manualWord, tags: e.target.value })}
                        placeholder=" Ví dụ: TOEFL, IELTS"
                        className="w-full px-3 py-2.5 rounded-btn bg-surface-2 dark:bg-dark-surface-2 border border-border dark:border-dark-border text-sm text-ink dark:text-white placeholder:text-muted/50 focus:outline-none focus:border-primary dark:focus:border-primary-light transition-colors"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted dark:text-gray-400 mb-1.5">Câu ví dụ</label>
                    <textarea
                      value={manualWord.example}
                      onChange={(e) => setManualWord({ ...manualWord, example: e.target.value })}
                      placeholder=" Ví dụ: She gave an eloquent speech that moved the audience."
                      rows={2}
                      className="w-full px-3 py-2.5 rounded-btn bg-surface-2 dark:bg-dark-surface-2 border border-border dark:border-dark-border text-sm text-ink dark:text-white placeholder:text-muted/50 focus:outline-none focus:border-primary dark:focus:border-primary-light transition-colors resize-none"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary dark:bg-primary-light text-white font-semibold rounded-btn hover:shadow-card-hover transition-all duration-200 disabled:opacity-50 text-sm"
                    >
                      <Plus className="w-4 h-4" />
                      {submitting ? "Đang lưu..." : "Thêm từ"}
                    </button>
                  </div>
                </motion.form>
              )}
            </section>

            {/* Format guide */}
            <section className="mt-6">
              <h2 className="font-semibold text-sm text-muted dark:text-gray-400 uppercase tracking-wide mb-3">
                Hướng dẫn định dạng file
              </h2>
              <div className="bg-white dark:bg-dark-surface rounded-card p-5 border border-border dark:border-dark-border shadow-card">
                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-muted dark:text-gray-400 mb-1">JSON</p>
                    <pre className="text-xs font-mono bg-surface-2 dark:bg-dark-surface-2 p-3 rounded-btn overflow-x-auto text-ink dark:text-white">
{`[
  {
    "word": "abandon",
    "meaning": "từ bỏ",
    "phonetic": "/əˈbændən/",
    "example": "They abandoned the ship.",
    "tags": ["TOEFL"]
  }
]`}
                    </pre>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted dark:text-gray-400 mb-1">CSV</p>
                    <pre className="text-xs font-mono bg-surface-2 dark:bg-dark-surface-2 p-3 rounded-btn overflow-x-auto text-ink dark:text-white">
{`word,meaning,phonetic,example,tags
abandon,từ bỏ,/əˈbændən/,They abandoned the ship.,TOEFL`}
                    </pre>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </motion.div>
      </div>
    </NavBar>
  );
}
