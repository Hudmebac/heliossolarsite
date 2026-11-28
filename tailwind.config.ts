import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      // Every colour on the site resolves through a CSS variable, so a theme is
      // a block of tokens in globals.css rather than a fork of the components.
      // Channels are space separated so Tailwind can still apply opacity:
      // text-helios-dark/60 becomes rgb(var(--helios-ink) / 0.6).
      colors: {
        helios: {
          dark: "rgb(var(--helios-ink) / <alpha-value>)",
          gold: "rgb(var(--helios-accent) / <alpha-value>)",
          slate: "rgb(var(--helios-paper) / <alpha-value>)",
          surface: "rgb(var(--helios-surface) / <alpha-value>)",
          accentText: "rgb(var(--helios-accent-text) / <alpha-value>)",
        },
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      letterSpacing: {
        eyebrow: "0.22em",
      },
      maxWidth: {
        prose: "68ch",
      },
    },
  },
  plugins: [],
};

export default config;
