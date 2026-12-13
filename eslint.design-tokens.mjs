const classBoundary = String.raw`(^|[\s:!"'\x60])`;
const colors =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black";
const utilities =
  "bg|text|border(-[trblxyse])?|ring(-offset)?|fill|stroke|from|via|to|divide|outline|decoration|shadow|accent|caret|placeholder";

const banned = [
  [
    String.raw`(^|[^&\w#])#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})(?![\w-])`,
    "Hex color. Use a color role from src/app/globals.css (for example text-primary, bg-card).",
  ],
  [
    `${classBoundary}(${utilities})-(${colors})(-[0-9]{2,3})?(?![\\w-])`,
    "Raw Tailwind color. Use a color role (for example text-destructive, bg-muted, border-border).",
  ],
  [
    `${classBoundary}text-\\[[0-9.]+[a-z]*\\]`,
    "Custom text size. Use the Text component and pick a role (body, small, label).",
  ],
  [
    `${classBoundary}text-(xs|sm|base|lg|[2-9]?xl)(?![\\w-])`,
    "Named text size. Use the Text component and pick a role (body, small, label).",
  ],
  [
    `${classBoundary}((?:[a-z][\\w-]*:)*-?(?!text-\\[[0-9.])[a-z][\\w-]*-[[(]|\\[[^\\s"'\`\\]]*[&@:])`,
    "Custom class. Use a role from the design system (for example h-11, rounded-lg, bg-muted).",
  ],
];

export const designTokenConfig = {
  files: ["src/app/**/*.{ts,tsx}", "src/components/**/*.{ts,tsx}"],
  ignores: ["src/components/ui/**"],
  rules: {
    "no-restricted-syntax": [
      "error",
      ...banned.flatMap(([re, message]) => [
        {
          selector: `Literal[value=/${re}/]`,
          message: `${message} See docs/design/README.md.`,
        },
        {
          selector: `TemplateElement[value.raw=/${re}/]`,
          message: `${message} See docs/design/README.md.`,
        },
      ]),
      {
        selector: "JSXAttribute[name.name='style']",
        message:
          "Inline style. Use a class from the design system. See docs/design/README.md.",
      },
    ],
  },
};
