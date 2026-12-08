import type { Config } from "tailwindcss";

const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        paper: v("paper"),
        "paper-deep": v("paper-deep"),
        ink: v("ink"),
        "ink-soft": v("ink-soft"),
        line: v("ink"),
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Helvetica Neue", "Arial", "sans-serif"],
      },
      letterSpacing: {
        display: "-0.035em",
        label: "0.08em",
      },
    },
  },
  plugins: [],
};
export default config;
