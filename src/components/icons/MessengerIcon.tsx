import type { IconProps } from "./Icon";

export const MessengerIcon = ({ className = "w-7 h-7" }: IconProps) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M12 2C6.36 2 2 6.13 2 11.7c0 2.91 1.19 5.44 3.14 7.17V22l3.45-1.89c1.09.3 2.23.46 3.41.46 5.64 0 10-4.13 10-9.7C22 6.13 17.64 2 12 2zm.96 12.45-2.56-2.73-4.97 2.73 5.47-5.81 2.61 2.73 4.91-2.73-5.46 5.81z" />
  </svg>
);
