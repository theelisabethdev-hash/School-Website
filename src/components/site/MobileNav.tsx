"use client";

import { useRef } from "react";
import { nav } from "@/lib/site";
import CloseButton from "./CloseButton";
import { ChevronIcon } from "./icons";
import SocialLinks from "./SocialLinks";
import { useActiveNav } from "./useActiveNav";

const ROW =
  "flex min-h-14 w-full items-center justify-between py-3 font-serif text-lede text-ink data-active:text-royal data-active:font-medium";

export default function MobileNav() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isActive = useActiveNav();

  return (
    <>
      <button
        type="button"
        aria-label="Open menu"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
        className="-mr-2 flex size-12 shrink-0 flex-col items-center justify-center gap-1.5 text-royal xl:hidden"
      >
        <span className="h-0.5 w-7 bg-current" />
        <span className="h-0.5 w-7 bg-current" />
        <span className="h-0.5 w-7 bg-current" />
      </button>

      <dialog
        ref={dialogRef}
        aria-label="Menu"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="ml-auto h-dvh max-h-none w-full max-w-md translate-x-full overflow-y-auto overscroll-contain bg-white text-ink transition-[translate,display,overlay] transition-discrete duration-250 backdrop:bg-ink/60 open:translate-x-0 starting:open:translate-x-full"
      >
        <div className="flex min-h-full flex-col px-5 pb-8 sm:px-8">
          <div className="flex h-18 shrink-0 items-center justify-end">
            <CloseButton onClick={() => dialogRef.current?.close()} className="-mr-2 text-royal" />
          </div>
          <nav aria-label="Main">
            <ul className="divide-y divide-line border-y border-line">
              {nav.map((group) => {
                const active = isActive(group) || undefined;
                return (
                  <li key={group.label}>
                    {group.href ? (
                      <a
                        href={group.href}
                        className={ROW}
                        data-active={active}
                        aria-current={active && "page"}
                      >
                        {group.label}
                      </a>
                    ) : (
                      <details name="mobile-nav" className="group">
                        <summary
                          className={`${ROW} list-none [&::-webkit-details-marker]:hidden`}
                          data-active={active}
                        >
                          {group.label}
                          <ChevronIcon className="w-4 text-royal transition-transform group-open:rotate-180" />
                        </summary>
                        <ul className="mb-4 border-l-3 border-amber pl-4">
                          {group.children?.map((child) => (
                            <li key={child.href}>
                              <a href={child.href} className="flex min-h-12 items-center py-2">
                                {child.label}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
          <SocialLinks className="mt-8 text-royal" />
        </div>
      </dialog>
    </>
  );
}
