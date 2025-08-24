import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/app/**/*.{ts,tsx}", "./src/components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          pink: "#E9A9B5",
          pinkLight: "#F7CCD5",
          pinkLighter: "#FCF1F5",
          pinkCard: "#FDE7ED",
          gold: "#D9A441",
          goldLight: "#F4D36B",
          ivory: "#FAF9F6",
          dark: "#2C2C2C",
        },
      },
      fontFamily: {
        heading: ["Arial", "Helvetica", "sans-serif"],
        body: ["Inter", "system-ui", "sans-serif"],
        logo: ['"Great Vibes"', "cursive"],
      },
      boxShadow: {
        soft: "0 10px 30px rgba(0,0,0,0.06)",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};
export default config;
