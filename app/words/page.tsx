"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  List, Search, Plus, Pencil, Trash2, Download,
  X, Tag, Check, AlertCircle
} from "lucide-react";
import NavBar from "@/components/NavBar";
import WordCard from "@/components/WordCard";
import EmptyState from "@/components/EmptyState";
import Toast, { useToast } from "@/components/Toast";

interface Word {
  id: string;
  word: string;
  meaning: string;
  phonetic?: string;
  example?: string;
  tags?: string[];
  createdAt: number;
  correctCount: number;
  wrongCount: number;
}

interface EditForm {
  word: string;
  meaning: string;
  phonetic: string;
  example: string;
  tags: string;
}

export default function WordsPage() {
  const [words, setWords] = useState<Word[]>([]);
  const [filtered, setFiltered] = useState<Word[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditForm>({ word: "", meaning: "", phonetic: "", example: "", tags: "" });
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState<EditForm>({ word: "", meaning: "", phonetic: "", example: "", tags: "" });
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const { toasts, addToast, removeToast } = useToast();

  const loadWords = useCallback(async () => {
    try {
      const res = await fetch("/api/words");
      const data = await res.json();
      const w: Word[] = data.words || [];
      setWords(w);
      setFiltered(w);
    } catch {
      addToast("Lỗi khi tải danh sách từ", "error");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadWords();
  }, [loadWords]);

  useEffect(() => {
    if (!search.trim()) {
      setFiltered(words);
      return;
    }
    const q = search.toLowerCase();
    setFiltered(
      words.filter(
        (w) =>
          w.word.toLowerCase().includes(q) ||
          w.meaning.toLowerCase().includes(q) ||
          (w.tags && w.tags.some((t: string) => t.toLowerCase().includes(q)))
      )
    );
  }, [search, words]);

  const startEdit = (w: Word) => {
    setEditingId(w.id);
    setEditForm({
      word: w.word,
      meaning: w.meaning,
      phonetic: w.phonetic || "",
      example: w.example || "",
      tags: (w.tags || []).join(", "),
    });
  };

  const saveEdit = async () => {
    if (!editingId || !editForm.word.trim() || !editForm.meaning.trim()) {
      addToast("Từ và nghĩa không được để trống", "error");
      return;
    }
    const res = await fetch(`/api/words/${editingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        word: editForm.word.trim(),
        meaning: editForm.meaning.trim(),
        phonetic: editForm.phonetic.trim() || undefined,
        example: editForm.example.trim() || undefined,
        tags: editForm.tags
          ? editForm.tags.split(",").map((t) => t.trim()).filter(Boolean)
          : [],
      }),
    });
    if (res.ok) {
      addToast("Đã lưu!", "success");
      setEditingId(null);
      loadWords();
    } else {
      addToast("Lỗi khi lưu", "error");
    }
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    const res = await fetch(`/api/words/${deleteConfirm}`, { method: "DELETE" });
    if (res.ok) {
      addToast("Đã xóa từ", "success");
      setDeleteConfirm(null);
      loadWords();
    } else {
      addToast("Lỗi khi xóa", "error");
    }
  };

  const handleAdd = async () => {
    if (!addForm.word.trim() || !addForm.meaning.trim()) {
      addToast("Từ và nghĩa không được để trống", "error");
      return;
    }
    const res = await fetch("/api/words", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        word: addForm.word.trim(),
        meaning: addForm.meaning.trim(),
        phonetic: addForm.phonetic.trim() || undefined,
        example: addForm.example.trim() || undefined,
        tags: addForm.tags
          ? addForm.tags.split(",").map((t) => t.trim()).filter(Boolean)
          : [],
      }),
    });
    if (res.ok) {
      addToast(`Đã thêm "${addForm.word}"!`, "success");
      setAddForm({ word: "", meaning: "", phonetic: "", example: "", tags: "" });
      setShowAdd(false);
      loadWords();
    } else {
      addToast("Lỗi khi thêm từ", "error");
    }
  };

  const exportWords = () => {
    const blob = new Blob([JSON.stringify(words, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tuvung-export.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <NavBar>
      <Toast toasts={toasts} removeToast={removeToast} />

      {/* Delete confirmation modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/30 backdrop-blur-sm px-4"
            onClick={() => setDeleteConfirm(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-dark-surface rounded-card p-6 max-w-sm w-full shadow-xl border border-border dark:border-dark-border"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-error/10 flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-error" />
                </div>
                <div>
                  <h3 className="font-semibold text-ink dark:text-white">Xóa từ?</h3>
                  <p className="text-xs text-muted dark:text-gray-400">
                    Hành động này không thể hoàn tác.
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 py-2.5 bg-surface-2 dark:bg-dark-surface-2 text-muted dark:text-gray-400 font-semibold rounded-btn border border-border dark:border-dark-border text-sm"
                >
                  Hủy
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 py-2.5 bg-error text-white font-semibold rounded-btn text-sm"
                >
                  Xóa
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 dark:bg-primary-light/10 flex items-center justify-center">
                <List className="w-5 h-5 text-primary dark:text-primary-light" />
              </div>
              <div>
                <h1 className="font-nunito font-extrabold text-2xl text-ink dark:text-white">Từ vựng</h1>
                <p className="text-xs text-muted dark:text-gray-400">{words.length} từ trong danh sách</p>
              </div>
            </div>

            <div className="flex gap-2">
              {words.length > 0 && (
                <button
                  onClick={exportWords}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-surface-2 dark:bg-dark-surface-2 text-muted dark:text-gray-400 font-semibold rounded-btn hover:bg-surface-2/80 transition-all duration-200 text-sm border border-border dark:border-dark-border"
                >
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">Export</span>
                </button>
              )}
              <button
                onClick={() => setShowAdd((v) => !v)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary dark:bg-primary-light text-white font-semibold rounded-btn hover:shadow-card-hover transition-all duration-200 text-sm"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Thêm từ</span>
              </button>
            </div>
          </div>

          {/* Add form */}
          <AnimatePresence>
            {showAdd && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6 bg-white dark:bg-dark-surface rounded-card p-5 border border-border dark:border-dark-border shadow-card"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-sm text-ink dark:text-white">Thêm từ mới</h3>
                  <button onClick={() => setShowAdd(false)} className="text-muted hover:text-error transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text" value={addForm.word}
                    onChange={(e) => setAddForm({ ...addForm, word: e.target.value })}
                    placeholder="Từ *"
                    className="px-3 py-2.5 rounded-btn bg-surface-2 dark:bg-dark-surface-2 border border-border dark:border-dark-border text-sm text-ink dark:text-white placeholder:text-muted/50 focus:outline-none focus:border-primary dark:focus:border-primary-light transition-colors"
                  />
                  <input
                    type="text" value={addForm.meaning}
                    onChange={(e) => setAddForm({ ...addForm, meaning: e.target.value })}
                    placeholder="Nghĩa *"
                    className="px-3 py-2.5 rounded-btn bg-surface-2 dark:bg-dark-surface-2 border border-border dark:border-dark-border text-sm text-ink dark:text-white placeholder:text-muted/50 focus:outline-none focus:border-primary dark:focus:border-primary-light transition-colors"
                  />
                  <input
                    type="text" value={addForm.phonetic}
                    onChange={(e) => setAddForm({ ...addForm, phonetic: e.target.value })}
                    placeholder="Phiên âm"
                    className="px-3 py-2.5 rounded-btn bg-surface-2 dark:bg-dark-surface-2 border border-border dark:border-dark-border text-sm text-ink dark:text-white placeholder:text-muted/50 focus:outline-none focus:border-primary dark:focus:border-primary-light transition-colors font-mono"
                  />
                  <input
                    type="text" value={addForm.tags}
                    onChange={(e) => setAddForm({ ...addForm, tags: e.target.value })}
                    placeholder="Tags (VD: TOEFL, IELTS)"
                    className="px-3 py-2.5 rounded-btn bg-surface-2 dark:bg-dark-surface-2 border border-border dark:border-dark-border text-sm text-ink dark:text-white placeholder:text-muted/50 focus:outline-none focus:border-primary dark:focus:border-primary-light transition-colors"
                  />
                  <textarea
                    value={addForm.example}
                    onChange={(e) => setAddForm({ ...addForm, example: e.target.value })}
                    placeholder="Câu ví dụ"
                    rows={2}
                    className="sm:col-span-2 px-3 py-2.5 rounded-btn bg-surface-2 dark:bg-dark-surface-2 border border-border dark:border-dark-border text-sm text-ink dark:text-white placeholder:text-muted/50 focus:outline-none focus:border-primary dark:focus:border-primary-light transition-colors resize-none"
                  />
                </div>
                <div className="flex justify-end mt-3">
                  <button
                    onClick={handleAdd}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary dark:bg-primary-light text-white font-semibold rounded-btn text-sm"
                  >
                    <Check className="w-4 h-4" />
                    Lưu
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Search */}
          <div className="relative mb-5">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted dark:text-gray-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm kiếm từ, nghĩa, hoặc tag..."
              className="w-full pl-10 pr-4 py-3 rounded-btn bg-white dark:bg-dark-surface border border-border dark:border-dark-border text-sm text-ink dark:text-white placeholder:text-muted/50 focus:outline-none focus:border-primary dark:focus:border-primary-light transition-colors shadow-card"
            />
          </div>

          {/* Word count */}
          {search && (
            <p className="text-xs text-muted dark:text-gray-400 mb-3">
              Tìm thấy {filtered.length} / {words.length} từ
            </p>
          )}

          {/* Word list */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-32 bg-surface-2 dark:bg-dark-surface-2 rounded-card animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              title={search ? "Không tìm thấy" : "Chưa có từ vựng nào"}
              description={search ? "Thử từ khóa khác" : "Bắt đầu bằng cách nhập danh sách từ vựng hoặc thêm từ thủ công."}
              ctaLabel={search ? undefined : "Nhập từ vựng"}
              ctaHref={search ? undefined : "/import"}
              onCtaClick={search ? () => setSearch("") : undefined}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((w, i) => (
                <motion.div
                  key={w.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.04, 0.4) }}
                >
                  {editingId === w.id ? (
                    <div className="bg-white dark:bg-dark-surface rounded-card p-5 border border-primary dark:border-primary-light shadow-card space-y-3">
                      <input
                        type="text" value={editForm.word}
                        onChange={(e) => setEditForm({ ...editForm, word: e.target.value })}
                        className="w-full px-3 py-2 rounded-btn bg-surface-2 dark:bg-dark-surface-2 border border-border dark:border-dark-border text-sm font-semibold text-primary dark:text-primary-light focus:outline-none focus:border-primary"
                      />
                      <input
                        type="text" value={editForm.meaning}
                        onChange={(e) => setEditForm({ ...editForm, meaning: e.target.value })}
                        className="w-full px-3 py-2 rounded-btn bg-surface-2 dark:bg-dark-surface-2 border border-border dark:border-dark-border text-sm text-ink dark:text-white focus:outline-none focus:border-primary"
                      />
                      <input
                        type="text" value={editForm.phonetic}
                        onChange={(e) => setEditForm({ ...editForm, phonetic: e.target.value })}
                        placeholder="Phiên âm"
                        className="w-full px-3 py-2 rounded-btn bg-surface-2 dark:bg-dark-surface-2 border border-border dark:border-dark-border text-sm font-mono text-ink dark:text-white placeholder:text-muted/50 focus:outline-none focus:border-primary"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={saveEdit}
                          className="flex-1 py-2 bg-success text-white font-semibold rounded-btn text-xs flex items-center justify-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" /> Lưu
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="flex-1 py-2 bg-surface-2 dark:bg-dark-surface-2 text-muted dark:text-gray-400 font-semibold rounded-btn text-xs flex items-center justify-center gap-1 border border-border dark:border-dark-border"
                        >
                          <X className="w-3.5 h-3.5" /> Hủy
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="relative group">
                      <WordCard
                        word={w}
                        onEdit={startEdit}
                        onDelete={(id) => setDeleteConfirm(id)}
                      />
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </NavBar>
  );
}
