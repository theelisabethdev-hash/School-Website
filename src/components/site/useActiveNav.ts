"use client";

import { usePathname } from "next/navigation";
import type { NavGroup } from "@/lib/site";

export function useActiveNav() {
  const pathname = usePathname();
  return (group: NavGroup) =>
    group.href
      ? pathname === group.href
      : (group.children ?? []).some((child) => pathname.startsWith(child.href));
}
