import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#17201b",
        forest: "#175f48",
        mint: "#e7f7ef",
        lime: "#b9e769",
        coral: "#ef6f5e",
        amber: "#f6b84b"
      },
      boxShadow: {
        soft: "0 18px 50px rgba(23, 32, 27, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
