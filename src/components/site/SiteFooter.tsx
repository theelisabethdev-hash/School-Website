import type { NavItem } from "@/lib/site";
import { MailIcon, PhoneIcon, PinIcon } from "./icons";
import SocialLinks from "./SocialLinks";
import { Container } from "./ui";

const COLUMNS: { title: string; links: NavItem[] }[] = [
  {
    title: "About Us",
    links: [
      { label: "School History", href: "/school-history" },
      { label: "Mission", href: "/mission" },
    ],
  },
  {
    title: "Curriculum",
    links: [
      { label: "Academic Calendar", href: "/academic-calendar" },
      { label: "Approach", href: "/approach" },
    ],
  },
  {
    title: "Admissions",
    links: [
      { label: "Admissions and Eligibility", href: "/admissions" },
      { label: "Fees Structure", href: "/fee-structure" },
    ],
  },
  {
    title: "Useful Links",
    links: [
      { label: "Activities", href: "/activities" },
      { label: "Notices", href: "/notices" },
      { label: "Gallery", href: "/gallery" },
    ],
  },
];

const LINK = "inline-block py-1.5 underline-offset-4 hover:underline";

export default function SiteFooter() {
  return (
    <footer className="bg-royal text-white">
      <Container className="grid grid-cols-2 gap-x-6 gap-y-10 py-14 lg:grid-cols-4 lg:py-18">
        {COLUMNS.map(({ title, links }) => (
          <div key={title}>
            <h3 className="mb-2 text-lede font-bold text-sun">{title}</h3>
            <ul>
              {links.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className={LINK}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Container>

      <Container>
        <div className="flex flex-col gap-x-8 gap-y-2 border-t border-ray py-6 text-small lg:flex-row lg:items-center lg:justify-between">
          <SocialLinks facebookUrl="https://m.facebook.com/The-Elisabeth-Gauba-School-101013958058942/" />
          <p className="flex items-center gap-3">
            <PinIcon className="h-4.5 w-4.5 shrink-0" />
            <a
              href="https://goo.gl/maps/KMxgfUTnkhYQaNyR7"
              target="_blank"
              rel="noreferrer"
              className={LINK}
            >
              Entry from Gate No-9, Kali Bari Lane, New Delhi
            </a>
          </p>
          <p className="flex items-center gap-3">
            <MailIcon className="w-4.5 shrink-0" />
            <a href="mailto:shivniketan1@rediffmail.com" className={LINK}>
              shivniketan1@rediffmail.com
            </a>
          </p>
          <p className="flex items-center gap-3">
            <PhoneIcon className="h-4 w-4.5 shrink-0" />
            <span>
              <a href="tel:011-23367633" className={LINK}>
                011-23367633
              </a>{" "}
              /{" "}
              <a href="tel:011-41646990" className={LINK}>
                011-41646990
              </a>
            </span>
          </p>
        </div>
      </Container>
    </footer>
  );
}
