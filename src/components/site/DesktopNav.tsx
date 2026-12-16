"use client";

import { useEffect, useRef, useState } from "react";
import { nav } from "@/lib/site";
import { ChevronIcon } from "./icons";
import { useActiveNav } from "./useActiveNav";

const ITEM =
  "relative flex h-21 items-center gap-1.5 whitespace-nowrap px-2.5 text-small font-medium text-ink hover:text-royal " +
  "after:absolute after:inset-x-2.5 after:bottom-0 after:h-1 after:origin-left after:scale-x-0 after:bg-amber after:transition-transform hover:after:scale-x-100 " +
  "data-active:text-royal data-active:after:scale-x-100";

/** A press on a menu that hover already opened keeps it open instead of closing it. */
type OpenMenu = { label: string; by: "hover" | "press" };

export default function DesktopNav({ className }: { className?: string }) {
  const [openMenu, setOpenMenu] = useState<OpenMenu | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const isActive = useActiveNav();
  const close = () => setOpenMenu(null);

  useEffect(() => {
    if (!openMenu) return;
    const closeOnPressOutside = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpenMenu(null);
    };
    document.addEventListener("pointerdown", closeOnPressOutside);
    return () => document.removeEventListener("pointerdown", closeOnPressOutside);
  }, [openMenu]);

  const press = (label: string) =>
    setOpenMenu((menu) => (menu?.label === label && menu.by === "press" ? null : { label, by: "press" }));

  function closeOnEscape(e: React.KeyboardEvent<HTMLLIElement>) {
    if (e.key !== "Escape") return;
    e.currentTarget.querySelector("button")?.focus();
    close();
  }

  return (
    <nav ref={navRef} aria-label="Main" className={className}>
      <ul className="-mr-2.5 flex">
        {nav.map((group) => {
          const active = isActive(group) || undefined;
          if (group.href) {
            return (
              <li key={group.label}>
                <a
                  href={group.href}
                  className={ITEM}
                  data-active={active}
                  aria-current={active && "page"}
                >
                  {group.label}
                </a>
              </li>
            );
          }

          const open = openMenu?.label === group.label;
          return (
            <li
              key={group.label}
              className="relative"
              onPointerEnter={(e) => e.pointerType === "mouse" && setOpenMenu({ label: group.label, by: "hover" })}
              onPointerLeave={(e) => e.pointerType === "mouse" && close()}
              onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && close()}
              onKeyDown={closeOnEscape}
            >
              <button
                type="button"
                className={ITEM}
                data-active={active}
                aria-expanded={open}
                onClick={() => press(group.label)}
              >
                {group.label}
                <ChevronIcon className={`w-2.5 text-royal transition-transform ${open ? "rotate-180" : ""}`} />
              </button>
              <ul
                className={`absolute top-full left-0 w-max max-w-80 min-w-60 rounded-b-photo bg-white py-3 shadow-raised transition-[opacity,translate,visibility] duration-150 ${
                  open ? "visible translate-y-0 opacity-100" : "invisible translate-y-1 opacity-0"
                }`}
              >
                {group.children?.map((child) => (
                  <li key={child.href}>
                    <a
                      href={child.href}
                      className="block px-5 py-2 text-small text-ink hover:bg-mist hover:text-royal focus-visible:-outline-offset-3"
                    >
                      {child.label}
                    </a>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
