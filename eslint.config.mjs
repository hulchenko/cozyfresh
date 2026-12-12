import nextConfig from "eslint-config-next";
import prettierConfig from "eslint-config-prettier";
import { designTokenConfig } from "./eslint.design-tokens.mjs";

const eslintConfig = [
  { ignores: [".claude/**", "coverage/**"] },
  ...nextConfig,
  designTokenConfig,
  prettierConfig, // Prettier integration - must be last to override formatting rules
];

export default eslintConfig;
