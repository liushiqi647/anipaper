import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#080b10",
        panel: "#10151f",
        cyanGlow: "#22d3ee",
      },
    },
  },
  plugins: [],
};

export default config;