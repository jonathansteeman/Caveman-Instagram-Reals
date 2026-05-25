import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        cave: {
          bg: "#0a0a0f",
          surface: "#13131a",
          border: "#1e1e2e",
          text: "#e2e2f0",
          muted: "#6b6b8a",
          accent: "#7c3aed",
          "accent-glow": "#a855f7",
          fire: "#f97316",
          stone: "#292940",
        },
      },
      animation: {
        shimmer: "shimmer 2s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
