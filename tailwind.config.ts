import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          50: "#f7f7f5",
          100: "#efeeea",
          200: "#d9d7d1",
          300: "#b8b5ac",
          500: "#6e6b63",
          700: "#3c3a35",
          900: "#1b1a17",
        },
        accent: {
          DEFAULT: "#7c6bff",
          soft: "#ece9ff",
          ring: "#c7bfff",
        },
        tag: {
          topic: "#2f6feb",
          topicSoft: "#e6efff",
          type: "#0e8a5f",
          typeSoft: "#defbee",
          moment: "#b4680a",
          momentSoft: "#fcf1dc",
          tone: "#9b3d8c",
          toneSoft: "#fbe8f5",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 2px rgba(27,26,23,0.04), 0 1px 3px rgba(27,26,23,0.06)",
        pop: "0 8px 24px rgba(27,26,23,0.12)",
      },
      animation: {
        "pulse-soft": "pulseSoft 1.8s ease-in-out infinite",
        "fade-in": "fadeIn 200ms ease-out",
        "slide-up": "slideUp 220ms ease-out",
      },
      keyframes: {
        pulseSoft: {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "1" },
        },
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        slideUp: {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
