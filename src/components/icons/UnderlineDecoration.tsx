export function UnderlineDecoration({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      className={`absolute -bottom-2 left-0 w-full h-3 ${className}`}
      viewBox="0 0 200 12"
      fill="none"
    >
      <path
        d="M2 6C50 2 100 2 198 6"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

