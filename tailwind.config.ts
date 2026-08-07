import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: "#FBF6EF",
        "cream-dark": "#F1EAE0",
        "card-white": "#FEFCF9",
        ink: "#22201D",
        "ink-soft": "#5C574F",
        taupe: "#8A8378",
        "taupe-light": "#6B6560",
        "taupe-faint": "#B3AB9E",
        plum: "#6A4E9E",
        danger: "#B24B4B",
        orb: {
          purple: "#C9B6EA",
          pink: "#F3B8CE",
          blue: "#AFCBEA",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "-apple-system", "sans-serif"],
        serif: ["var(--font-source-serif)", "Georgia", "serif"],
      },
      boxShadow: {
        card: "0 20px 40px -20px rgba(60,40,20,0.25)",
        fab: "0 8px 18px -6px rgba(0,0,0,0.4)",
      },
      keyframes: {
        "lex-bar": {
          "0%, 100%": { transform: "scaleY(0.3)" },
          "50%": { transform: "scaleY(1)" },
        },
      },
      animation: {
        "lex-bar": "lex-bar 0.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
