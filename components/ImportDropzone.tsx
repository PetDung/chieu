"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileText, AlertCircle, X, CheckCircle2 } from "lucide-react";

interface ParsedWord {
  word: string;
  meaning: string;
  phonetic?: string;
  example?: string;
  tags?: string[];
}

interface ImportDropzoneProps {
  onImport: (words: ParsedWord[]) => void;
}

type DropState = "idle" | "drag" | "parsing" | "done";

export default function ImportDropzone({ onImport }: ImportDropzoneProps) {
  const [state, setState] = useState<DropState>("idle");
  const [error, setError] = useState("");
  const [parsedWords, setParsedWords] = useState<ParsedWord[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setError("");
    setState("parsing");

    try {
      const text = await file.text();
      let words: ParsedWord[] = [];

      if (file.name.endsWith(".json")) {
        const parsed = JSON.parse(text);
        words = Array.isArray(parsed) ? parsed : parsed.words || [];
      } else if (file.name.endsWith(".csv")) {
        // Simple CSV parsing
        const lines = text.trim().split("\n");
        if (lines.length < 2) throw new Error("CSV must have at least a header and one row");
        const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(",").map((v) => v.trim().replace(/^"|"$/g, ""));
          const obj: Record<string, string> = {};
          headers.forEach((h, idx) => { obj[h] = values[idx] || ""; });
          if (obj.word && obj.meaning) {
            words.push({
              word: obj.word,
              meaning: obj.meaning,
              phonetic: obj.phonetic || obj.pronunciation,
              example: obj.example || obj.sentence,
              tags: obj.tags ? [obj.tags] : [],
            });
          }
        }
      } else {
        throw new Error("Chỉ hỗ trợ file .json hoặc .csv");
      }

      if (words.length === 0) {
        throw new Error("Không tìm thấy từ vựng nào trong file. Đảm bảo file có các trường: word, meaning");
      }

      setParsedWords(words);
      setState("done");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Lỗi không xác định");
      setState("idle");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setState("idle");
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setState("drag");
  };

  const handleDragLeave = () => setState("idle");

  const removeWord = (idx: number) => {
    setParsedWords((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <AnimatePresence>
        {state !== "done" && (
          <motion.div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => fileInputRef.current?.click()}
            className={`relative border-2 border-dashed rounded-card p-12 text-center cursor-pointer transition-all duration-200 select-none ${
              state === "drag"
                ? "border-primary dark:border-primary-light bg-primary/5 dark:bg-primary-light/10 scale-[1.01]"
                : "border-border dark:border-dark-border bg-surface-2/50 dark:bg-dark-surface-2/50 hover:border-primary dark:hover:border-primary-light hover:bg-primary/5 dark:hover:bg-primary-light/5"
            } ${error ? "border-error/50" : ""}`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,.csv"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />
            {state === "parsing" ? (
              <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 rounded-full border-2 border-primary dark:border-primary-light border-t-transparent animate-spin" />
                <p className="text-sm text-muted dark:text-gray-400">Đang phân tích file...</p>
              </div>
            ) : (
              <>
                <Upload className={`w-10 h-10 mx-auto mb-3 transition-colors ${state === "drag" ? "text-primary dark:text-primary-light" : "text-muted dark:text-gray-400"}`} />
                <p className="font-semibold text-ink dark:text-white mb-1">
                  Kéo thả file hoặc nhấn để chọn
                </p>
                <p className="text-xs text-muted dark:text-gray-400">
                  Hỗ trợ <code className="bg-surface-2 dark:bg-dark-surface-2 px-1 rounded">.json</code> hoặc <code className="bg-surface-2 dark:bg-dark-surface-2 px-1 rounded">.csv</code>
                </p>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-3 p-4 rounded-card bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50"
        >
          <AlertCircle className="w-5 h-5 text-error flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
        </motion.div>
      )}

      {/* Preview */}
      <AnimatePresence>
        {state === "done" && parsedWords.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-success" />
                <h3 className="font-semibold text-ink dark:text-white">
                  {parsedWords.length} từ sẵn sàng nhập
                </h3>
              </div>
              <button
                onClick={() => { setState("idle"); setParsedWords([]); }}
                className="text-xs text-muted hover:text-error transition-colors"
              >
                Hủy
              </button>
            </div>

            <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
              {parsedWords.map((w, idx) => (
                <motion.div
                  key={`${w.word}-${idx}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  className="flex items-center gap-3 p-3 rounded-xl bg-surface-2/70 dark:bg-dark-surface-2/70 border border-border dark:border-dark-border group"
                >
                  <FileText className="w-4 h-4 text-muted flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-semibold text-primary dark:text-primary-light">{w.word}</span>
                    <span className="text-xs text-muted dark:text-gray-400 ml-2">{w.meaning}</span>
                  </div>
                  <button
                    onClick={() => removeWord(idx)}
                    className="opacity-0 group-hover:opacity-100 w-6 h-6 rounded flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-900/30 transition-all"
                  >
                    <X className="w-3 h-3 text-error" />
                  </button>
                </motion.div>
              ))}
            </div>

            <button
              onClick={() => onImport(parsedWords)}
              className="w-full py-3 bg-primary dark:bg-primary-light text-white font-semibold rounded-btn hover:shadow-card-hover transition-all duration-200"
            >
              Nhập {parsedWords.length} từ vào danh sách
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
