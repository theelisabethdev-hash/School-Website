import type { ComponentProps } from "react";

export default function CloseButton({ className = "", ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-label="Close"
      className={`flex size-12 items-center justify-center ${className}`}
      {...props}
    >
      <svg viewBox="0 0 20 20" className="w-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
        <path d="m2 2 16 16M18 2 2 18" />
      </svg>
    </button>
  );
}
