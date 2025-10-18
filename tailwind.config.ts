import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // COZYFRESH Brand Colors - Option 5: Premium Dark (Business Card Inspired)
        
        // Dark Backgrounds (softer than pure black for readability)
        "dark-bg": "#0A0A0A",
        "dark-surface": "#121212",
        "dark-elevated": "#1E1E1E",
        "dark-border": "#2A2A2A",
        
        // Light Text (off-white for reduced eye strain)
        "light-text": "#F5F5F5",
        "light-muted": "#A1A1A1",
        "light-subtle": "#737373",
        
        // Accent Colors
        "fresh-yellow": "#FFD700",
        "bright-gold": "#FFC107",
        
        // Bright Greens (for dark backgrounds - higher luminance)
        "neon-mint": {
          400: "#4ADE80",
          500: "#22C55E",
          600: "#16A34A",
        },
        "bright-sage": {
          300: "#86EFAC",
          400: "#4ADE80",
          500: "#22C55E",
        },
        
        // Gray Scale (for dark theme)
        "dark-gray": {
          50: "#FAFAFA",
          100: "#F5F5F5",
          200: "#E5E5E5",
          300: "#D4D4D4",
          400: "#A3A3A3",
          500: "#737373",
          600: "#525252",
          700: "#404040",
          800: "#262626",
          900: "#171717",
        },
        
        // Feedback Colors (optimized for dark backgrounds)
        success: "#4ADE80",
        error: "#F87171",
        warning: "#FBBF24",
        info: "#22D3EE",
        // Shadcn UI colors
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        chart: {
          "1": "hsl(var(--chart-1))",
          "2": "hsl(var(--chart-2))",
          "3": "hsl(var(--chart-3))",
          "4": "hsl(var(--chart-4))",
          "5": "hsl(var(--chart-5))",
        },
      },
      fontFamily: {
        headline: ['"Playfair Display"', "serif"],
        body: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
        // Legacy font names (keeping for backward compatibility)
        heading: ['"Playfair Display"', "serif"],
        logo: ['"Playfair Display"', "serif"],
      },
      boxShadow: {
        soft: "0 10px 30px rgba(0,0,0,0.06)",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [require("@tailwindcss/typography"), require("tailwindcss-animate")],
};
export default config;
