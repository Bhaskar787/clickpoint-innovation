import type { Config } from "tailwindcss";

const BRAND = {
  50: "#EEF2FD",
  100: "#DDE4FA",
  200: "#BCC9F4",
  300: "#92A6EC",
  400: "#6680E0",
  500: "#3F5DD0",
  600: "#2239A9", // logo blue
  700: "#1C2F8E",
  800: "#182773",
  900: "#141F5A",
  950: "#0B1238",
};

const ACCENT = {
  50: "#FFF8EB",
  100: "#FFEFCC",
  200: "#FFDC94",
  300: "#FFC65C",
  400: "#FFB02E",
  500: "#FF9B00", // logo amber
  600: "#E08600",
  700: "#B86A00",
  800: "#8F5200",
  900: "#6B3E05",
  950: "#3D2302",
};

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1.5rem",
        lg: "2rem",
      },
      screens: { "2xl": "1280px" },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        ink: {
          DEFAULT: "#15132B",
          soft: "#4A4762",
        },
        // ── Brand palette, derived from the Clickpoint logo ──────────────────
        // Logo blue  #2239A9 → brand-600 · Logo amber #FF9B00 → accent-500.
        // The legacy `violet`/`indigo`/`purple` and `amber`/`orange`/`ember` names used across
        // ~3k class names are aliased to these scales so every page inherits the logo colours.
        brand: BRAND,
        accent: ACCENT,
        violet: BRAND,
        indigo: BRAND,
        purple: BRAND,
        amber: ACCENT,
        orange: ACCENT,
        ember: ACCENT,
        // Cinematic dark surfaces (tinted with the logo blue)
        night: {
          DEFAULT: "#05070F",
          900: "#080B17",
          800: "#0D1222",
          700: "#151B31",
          600: "#1F2744",
        },
        // Neutral cool whites (were lavender-tinted)
        cloud: {
          DEFAULT: "#F8F9FC",
          100: "#F2F4F9",
          200: "#E6E9F2",
        },
      },
      fontFamily: {
        sans: ["var(--font-switzer)", "Switzer", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-switzer)", "Switzer", "ui-sans-serif", "system-ui", "sans-serif"],
        body: ["var(--font-switzer)", "Switzer", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      fontSize: {
        "fluid-2xs": ["clamp(0.6875rem, 0.2vw + 0.65rem, 0.75rem)", { lineHeight: "1.4" }], // 11-12px
        "fluid-xs": ["clamp(0.75rem, 0.25vw + 0.7rem, 0.8125rem)", { lineHeight: "1.4" }], // 12-13px
        "fluid-sm": ["clamp(0.875rem, 0.25vw + 0.8rem, 0.9375rem)", { lineHeight: "1.5" }], // 14-15px
        "fluid-base": ["clamp(0.9375rem, 0.35vw + 0.85rem, 1rem)", { lineHeight: "1.6" }], // 15-16px
        "fluid-lg": ["clamp(1rem, 0.5vw + 0.9rem, 1.125rem)", { lineHeight: "1.6" }], // 16-18px
        "fluid-xl": ["clamp(1.125rem, 0.75vw + 0.95rem, 1.25rem)", { lineHeight: "1.4" }], // 18-20px
        "fluid-2xl": ["clamp(1.25rem, 1vw + 1rem, 1.5rem)", { lineHeight: "1.3" }], // 20-24px
        "fluid-3xl": ["clamp(1.375rem, 1.5vw + 1rem, 1.625rem)", { lineHeight: "1.3" }], // 22-26px
        "fluid-4xl": ["clamp(1.75rem, 2vw + 1.2rem, 2.5rem)", { lineHeight: "1.2" }], // 28-40px
        "fluid-5xl": ["clamp(1.75rem, 2.5vw + 1.25rem, 2.625rem)", { lineHeight: "1.2" }], // 28-42px
        "fluid-6xl": ["clamp(2.25rem, 3.5vw + 1.5rem, 3.5rem)", { lineHeight: "1.1" }], // 36-56px
        "fluid-stat": ["40px", { lineHeight: "1.1" }],
      },
      borderRadius: {
        xs: "4px",
        sm: "6px",
        md: "8px",
        lg: "12px",
        xl: "16px",
        "2xl": "24px",
        full: "9999px",
      },
      boxShadow: {
        sm: "0 1px 2px rgba(0, 0, 0, 0.3)",
        md: "0 8px 24px rgba(0, 0, 0, 0.25)",
        lg: "0 24px 60px rgba(0, 0, 0, 0.35)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        blob: {
          "0%, 100%": { transform: "translate(0px, 0px) scale(1)" },
          "33%": { transform: "translate(20px, -30px) scale(1.05)" },
          "66%": { transform: "translate(-15px, 15px) scale(0.97)" },
        },
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        // Masked line reveal for display type (parent has overflow-hidden)
        rise: {
          "0%": { transform: "translateY(105%)" },
          "100%": { transform: "translateY(0)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "mark-in": {
          "0%": { opacity: "0", transform: "scale(0.86) rotate(-8deg)" },
          "100%": { opacity: "1", transform: "scale(1) rotate(0deg)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-14px)" },
        },
        "scroll-cue": {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(200%)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.25s ease-out",
        "accordion-up": "accordion-up 0.25s ease-out",
        blob: "blob 12s infinite ease-in-out",
        marquee: "marquee 28s linear infinite",
        rise: "rise 1.1s cubic-bezier(0.16, 1, 0.3, 1) both",
        "fade-up": "fade-up 0.9s cubic-bezier(0.16, 1, 0.3, 1) both",
        "mark-in": "mark-in 1.6s cubic-bezier(0.16, 1, 0.3, 1) both",
        float: "float 7s ease-in-out infinite",
        "scroll-cue": "scroll-cue 1.8s cubic-bezier(0.65, 0, 0.35, 1) infinite",
        "spin-slow": "spin 60s linear infinite",
        "spin-slower": "spin 120s linear infinite reverse",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
