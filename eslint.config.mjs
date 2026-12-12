import nextConfig from "eslint-config-next";
import prettierConfig from "eslint-config-prettier";

const eslintConfig = [
  { ignores: [".claude/**", "coverage/**"] },
  ...nextConfig,
  prettierConfig, // Prettier integration - must be last to override formatting rules
];

export default eslintConfig;
