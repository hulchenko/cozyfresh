import React from "react";
import clsx from "clsx";

interface NavButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  active?: boolean;
  className?: string;
}

const NavButton = React.forwardRef<HTMLButtonElement, NavButtonProps>(({ children, active = false, className = "", ...props }, ref) => (
  <button
    ref={ref}
    type="button"
    className={clsx(
      "px-3 py-2 rounded-md text-sm font-medium hover:bg-brand-pinkLight/40 bg-transparent border-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
      active ? "underline decoration-brand-pink" : "",
      className
    )}
    aria-current={active ? "page" : undefined}
    {...props}
  >
    {children}
  </button>
));

NavButton.displayName = "NavButton";

export default NavButton;
