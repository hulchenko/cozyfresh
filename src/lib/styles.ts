// Section layout styles
export const SECTION = {
  // Standard section padding
  padding: "pt-12 pb-8 sm:pt-24 sm:pb-16",

  // Keeps an anchored section's heading clear of the fixed 64px header
  anchorOffset: "scroll-mt-8 sm:scroll-mt-0",

  // FAQ section padding (accounts for navbar height)
  paddingFAQ: "pt-40 pb-16",

  // Section header wrapper
  header: "text-center mb-8 sm:mb-16",

  // Centered intro line under a section heading
  subtitle: "mx-auto mt-2 max-w-2xl sm:mt-4",

  // Container
  container: "container mx-auto px-4 sm:px-6 lg:px-8",
} as const;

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
