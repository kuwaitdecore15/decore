import type { Config } from "tailwindcss";

/**
 * Design system tokens — the single source of truth for the brand.
 * Luxury Kuwaiti gypsum decoration: gold on charcoal, charcoal on ivory.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "1.25rem", sm: "2rem", lg: "3rem" },
      screens: { sm: "640px", md: "768px", lg: "1024px", xl: "1280px", "2xl": "1320px" },
    },
    extend: {
      colors: {
        gold: {
          DEFAULT: "#C9A227",
          light: "#E8C766",
          dark: "#A8851D",
          faint: "rgba(201, 162, 39, 0.12)",
        },
        charcoal: {
          DEFAULT: "#1C1C1E",
          light: "#2A2A2D",
          deep: "#141416",
        },
        ivory: {
          DEFAULT: "#FAF7F0",
          dark: "#F1EBDD",
        },
        stone2: "#8A8578", // warm neutral gray — secondary text
      },
      fontFamily: {
        // Wired to next/font CSS variables; Arabic variants applied via [dir=rtl] selectors in globals.css
        heading: ["var(--font-playfair)", "Georgia", "serif"],
        body: ["var(--font-inter)", "system-ui", "sans-serif"],
        "heading-ar": ["var(--font-amiri)", "serif"],
        "body-ar": ["var(--font-tajawal)", "sans-serif"],
      },
      letterSpacing: {
        eyebrow: "0.28em",
      },
      borderRadius: {
        card: "1rem",
      },
      boxShadow: {
        card: "0 10px 40px -12px rgba(28, 28, 30, 0.18)",
        "card-hover": "0 24px 60px -16px rgba(201, 162, 39, 0.28)",
        gold: "0 8px 30px -8px rgba(201, 162, 39, 0.45)",
      },
      keyframes: {
        kenburns: {
          "0%": { transform: "scale(1) translate(0, 0)" },
          "100%": { transform: "scale(1.12) translate(-1.5%, -1.5%)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(28px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "gold-line": {
          "0%": { transform: "scaleX(0)" },
          "100%": { transform: "scaleX(1)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        kenburns: "kenburns 14s ease-out forwards",
        "fade-up": "fade-up 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards",
        "gold-line": "gold-line 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards",
        shimmer: "shimmer 2.5s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
