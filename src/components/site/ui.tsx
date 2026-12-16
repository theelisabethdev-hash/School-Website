import type { ComponentProps } from "react";

export function Container({ className = "", ...props }: ComponentProps<"div">) {
  return <div className={`mx-auto w-full max-w-[80rem] px-5 sm:px-8 ${className}`} {...props} />;
}

export function SectionTitle({ className = "", ...props }: ComponentProps<"h2">) {
  return <h2 className={`text-title font-medium text-royal ${className}`} {...props} />;
}

export function MoreLink({ className = "", ...props }: ComponentProps<"a">) {
  return (
    <a
      className={`inline-block py-2 font-sans text-body font-bold text-royal underline decoration-amber decoration-2 underline-offset-[6px] hover:decoration-4 ${className}`}
      {...props}
    />
  );
}
