export interface IconProps {
  className?: string;
}

export const Icon = ({
  children,
  className = "w-4 h-4",
}: IconProps & { children: React.ReactNode }) => (
  <svg
    className={className}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    {children}
  </svg>
);
