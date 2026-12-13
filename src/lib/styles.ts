// Ad landing page layout
export const LANDING = {
  // Narrow single column, mobile-first
  column: "mx-auto w-full max-w-xl px-4",
} as const;

// Highlighted word styles (colored text with underline)
export const HIGHLIGHT = {
  // Base wrapper for highlighted words
  wrapper: "text-primary relative inline-block",

  // Underline decoration
  underline: "text-primary/40 -bottom-3",
} as const;
