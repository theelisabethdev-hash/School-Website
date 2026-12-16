import type { ComponentType, ReactNode } from "react";
import { ActivitiesIcon, AdmissionsIcon, FeesIcon, OutreachIcon } from "./icons";
import { Container } from "./ui";

type QuickLink = { href: string; label: ReactNode; Icon: ComponentType<{ className?: string }> };

const links: QuickLink[] = [
  { href: "/admissions", label: "Admissions & Eligibility", Icon: AdmissionsIcon },
  { href: "/fee-structure", label: "Fee Structure & Payment", Icon: FeesIcon },
  { href: "/activities", label: "Activities", Icon: ActivitiesIcon },
  {
    href: "/setu-project",
    label: (
      <>
        <strong>Shiv Niketan Setu Project</strong> - Community Outreach
      </>
    ),
    Icon: OutreachIcon,
  },
];

export default function QuickLinks() {
  return (
    <section className="pt-10 lg:pt-14">
      <Container>
        <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-photo bg-royal/20 lg:grid-cols-[1fr_1fr_0.8fr_1.35fr]">
          {links.map(({ href, label, Icon }) => (
            <li key={href} className="flex">
              <a
                href={href}
                className="flex flex-1 flex-col items-center justify-start gap-3 bg-cream px-4 py-6 text-center font-serif text-body text-royal hover:bg-sun hover:text-ink focus-visible:bg-sun focus-visible:text-ink focus-visible:-outline-offset-4 lg:flex-row lg:justify-start lg:gap-4 lg:px-6 lg:py-8 lg:text-left xl:text-lede"
              >
                <Icon className="h-8 w-10 shrink-0" />
                <span>{label}</span>
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
