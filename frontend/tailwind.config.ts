import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        /* ── Midnight Gold palette ─────────────────────── */
        surface: {
          50: "#fafafa",
          100: "#f4f4f5",
          200: "#d4d4d8",
          300: "#a1a1aa",
          400: "#71717a",
          500: "#52525b",
          600: "#3f3f46",
          700: "#27272a",
          800: "#1a1a1f",
          900: "#111113",
          950: "#09090b",
        },
        accent: {
          50: "#fdf8f0",
          100: "#f9eddb",
          200: "#f0d5b0",
          300: "#e8c49a",
          400: "#e2b98a",
          500: "#d4a574",
          600: "#c4905e",
          700: "#a97548",
          800: "#8a5f3a",
          900: "#6e4c2f",
          950: "#3d2a1a",
        },
        destructive: {
          500: "#ef4444",
        },
        success: {
          500: "#22c55e",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Sora", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out",
        "slide-up": "slideUp 0.6s ease-out",
        "pulse-slow": "pulseSlow 4s ease-in-out infinite",
        glow: "glow 2s ease-in-out infinite alternate",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseSlow: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
        glow: {
          "0%": { boxShadow: "0 0 20px rgba(212, 165, 116, 0.15)" },
          "100%": { boxShadow: "0 0 30px rgba(212, 165, 116, 0.25)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
