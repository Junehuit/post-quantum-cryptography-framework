import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: "#070b14",
          elevated: "#0d1220",
          muted: "#111827",
          input: "#0a0f1c",
        },
        line: {
          DEFAULT: "#1e293b",
          subtle: "#151c2c",
        },
        foreground: {
          DEFAULT: "#f1f5f9",
          muted: "#94a3b8",
          faint: "#64748b",
        },
        primary: {
          DEFAULT: "#6366f1",
          hover: "#818cf8",
          soft: "rgba(99, 102, 241, 0.12)",
        },
        quantum: {
          DEFAULT: "#a78bfa",
          soft: "rgba(167, 139, 250, 0.12)",
        },
        code: {
          DEFAULT: "#22d3ee",
          soft: "rgba(34, 211, 238, 0.1)",
        },
        success: {
          DEFAULT: "#34d399",
          soft: "rgba(52, 211, 153, 0.12)",
        },
        warning: {
          DEFAULT: "#fbbf24",
          soft: "rgba(251, 191, 36, 0.12)",
        },
        danger: {
          DEFAULT: "#f87171",
          soft: "rgba(248, 113, 113, 0.12)",
        },
      },
      boxShadow: {
        glow: "0 0 40px -8px rgba(99, 102, 241, 0.35)",
        "glow-sm": "0 0 24px -6px rgba(99, 102, 241, 0.25)",
        card: "0 1px 0 0 rgba(255,255,255,0.04) inset, 0 4px 24px -4px rgba(0,0,0,0.4)",
      },
      backgroundImage: {
        lattice:
          "linear-gradient(rgba(99,102,241,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.06) 1px, transparent 1px)",
        "radial-glow":
          "radial-gradient(ellipse 80% 60% at 50% -20%, rgba(99,102,241,0.18), transparent), radial-gradient(ellipse 60% 40% at 100% 0%, rgba(167,139,250,0.1), transparent)",
      },
      backgroundSize: {
        lattice: "32px 32px",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease-out forwards",
        "slide-up": "slideUp 0.45s ease-out forwards",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
