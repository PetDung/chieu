"use client";

import { useState, useEffect, createContext, useContext, ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Upload, Dumbbell, List, Sun, Moon, Menu, X, BookMarked } from "lucide-react";

interface ThemeContextType {
  dark: boolean;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeContextType>({ dark: false, toggle: () => {} });

export function useTheme() {
  return useContext(ThemeContext);
}

function NavBar({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const stored = localStorage.getItem("theme");
    if (stored === "dark" || (!stored && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
      setDark(true);
      document.documentElement.classList.add("dark");
    } else {
      setDark(false);
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const toggle = () => {
    setDark((prev) => {
      const next = !prev;
      localStorage.setItem("theme", next ? "dark" : "light");
      if (next) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      return next;
    });
  };

  const navLinks = [
    { href: "/", label: "Trang chủ", icon: BookOpen },
    { href: "/study", label: "Flashcard", icon: BookMarked },
    { href: "/import", label: "Nhập từ", icon: Upload },
    { href: "/practice", label: "Luyện tập", icon: Dumbbell },
    { href: "/words", label: "Từ vựng", icon: List },
  ];

  return (
    <ThemeContext.Provider value={{ dark, toggle }}>
      <div className="min-h-screen flex flex-col bg-cream dark:bg-dark-bg transition-colors duration-300">
        <nav className="sticky top-0 z-50 bg-white/80 dark:bg-dark-surface/80 backdrop-blur-md border-b border-border dark:border-dark-border transition-colors duration-300">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-between h-16">
              <Link href="/" className="flex items-center gap-2 group">
                <div className="w-9 h-9 rounded-xl bg-primary dark:bg-primary-light flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <span className="font-nunito font-extrabold text-xl text-primary dark:text-primary-light tracking-tight">
                  Từ Vựng
                </span>
              </Link>

              {/* Desktop nav */}
              <div className="hidden md:flex items-center gap-1">
                {navLinks.map(({ href, label, icon: Icon }) => {
                  const active = pathname === href;
                  return (
                    <Link
                      key={href}
                      href={href}
                      className={`flex items-center gap-2 px-4 py-2 rounded-btn text-sm font-medium transition-all duration-200 ${
                        active
                          ? "bg-primary/10 dark:bg-primary-light/20 text-primary dark:text-primary-light"
                          : "text-muted dark:text-gray-400 hover:text-ink dark:hover:text-white hover:bg-surface-2 dark:hover:bg-dark-surface-2"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {label}
                    </Link>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={toggle}
                  className="w-9 h-9 rounded-btn flex items-center justify-center text-muted dark:text-gray-400 hover:text-ink dark:hover:text-white hover:bg-surface-2 dark:hover:bg-dark-surface-2 transition-all duration-200"
                  aria-label="Toggle dark mode"
                >
                  {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>

                {/* Mobile hamburger */}
                <button
                  onClick={() => setMobileOpen((o) => !o)}
                  className="md:hidden w-9 h-9 rounded-btn flex items-center justify-center text-muted hover:text-ink hover:bg-surface-2 transition-all"
                  aria-label="Toggle menu"
                >
                  {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Mobile nav */}
            {mobileOpen && (
              <div className="md:hidden pb-3 flex flex-col gap-1 animate-slide-up">
                {navLinks.map(({ href, label, icon: Icon }) => {
                  const active = pathname === href;
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-btn text-sm font-medium transition-all ${
                        active
                          ? "bg-primary/10 dark:bg-primary-light/20 text-primary dark:text-primary-light"
                          : "text-muted dark:text-gray-400 hover:text-ink dark:hover:text-white"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </nav>

        <main className="flex-1">{children}</main>

        <footer className="border-t border-border dark:border-dark-border py-6 mt-8">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-muted dark:text-gray-500">
            <span>Từ Vựng © 2026 — Học mỗi ngày</span>
            <span className="flex items-center gap-1">
              Dữ liệu lưu tại <code className="font-mono text-xs bg-surface-2 dark:bg-dark-surface-2 px-1 rounded">data/db.json</code>
            </span>
          </div>
        </footer>
      </div>
    </ThemeContext.Provider>
  );
}

export default NavBar;
