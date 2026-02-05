import type { IconProps } from "./Icon";

export const UnderlineDecoration = ({
  className = "absolute -bottom-2 left-0 w-full h-3",
  strokeWidth = "3",
}: IconProps & { strokeWidth?: string }) => (
  <svg
    className={`absolute -bottom-2 left-0 w-full h-3 ${className}`}
    viewBox="0 0 200 12"
    fill="none"
  >
    <path
      d="M2 6C50 2 100 2 198 6"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
  </svg>
);
