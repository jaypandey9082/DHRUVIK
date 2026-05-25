import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{ts,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: {
          base: "#080808",
          surface: "#0C0C10",
          elevated: "#111118",
        },
        border: {
          subtle: "rgba(255,255,255,0.06)",
          medium: "rgba(255,255,255,0.10)",
          strong: "rgba(255,255,255,0.16)",
        },
        text: {
          primary: "#F0F0F0",
          secondary: "#A1A1B5",
          tertiary: "#9A9AB0",
        },
        accent: {
          DEFAULT: "#0A9EF5",
          dim: "rgba(10,158,245,0.12)",
          glow: "rgba(10,158,245,0.05)",
        },
        cta: {
          text: "#000000",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
      spacing: {
        "40": "160px",
      },
      borderRadius: {
        xl: "12px",
        "2xl": "16px",
      },
      transitionDuration: {
        fast: "150ms",
        base: "200ms",
        slow: "600ms",
        reveal: "800ms",
      },
      keyframes: {
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in-up": "fade-in-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards",
      },
    },
  },
  plugins: [],
};

export default config;
