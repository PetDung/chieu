import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        cream: "#FAFAF7",
        surface: "#FFFFFF",
        "surface-2": "#F3F0E8",
        primary: {
          DEFAULT: "#2C3E8C",
          light: "#4A62C4",
          dark: "#1E2A6A",
        },
        accent: {
          DEFAULT: "#D4622A",
          light: "#E8834A",
          amber: "#E8A020",
        },
        ink: "#1A1A2E",
        muted: "#6B7280",
        border: "#E5E1D8",
        success: "#27AE60",
        error: "#E74C3C",
        "dark-bg": "#0F1923",
        "dark-surface": "#1A2535",
        "dark-surface-2": "#243447",
        "dark-border": "#2E3D52",
      },
      fontFamily: {
        nunito: ["var(--font-nunito)", "sans-serif"],
        inter: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-jetbrains)", "monospace"],
      },
      borderRadius: {
        card: "16px",
        btn: "10px",
      },
      boxShadow: {
        card: "0 2px 8px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
        "card-hover":
          "0 8px 24px rgba(0,0,0,0.10), 0 2px 6px rgba(0,0,0,0.06)",
        glow: "0 0 20px rgba(44,62,140,0.15)",
        "glow-success": "0 0 20px rgba(39,174,96,0.25)",
        "glow-error": "0 0 20px rgba(231,76,60,0.25)",
      },
      animation: {
        shake: "shake 0.3s ease-in-out",
        pulse: "pulse 0.3s ease-in-out",
        "slide-up": "slideUp 0.3s ease-out",
        "slide-right": "slideRight 0.3s ease-out",
        "fade-in": "fadeIn 0.2s ease-out",
      },
      keyframes: {
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%": { transform: "translateX(-6px)" },
          "40%": { transform: "translateX(6px)" },
          "60%": { transform: "translateX(-4px)" },
          "80%": { transform: "translateX(4px)" },
        },
        pulse: {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.04)" },
        },
        slideUp: {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        slideRight: {
          from: { opacity: "0", transform: "translateX(-12px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
