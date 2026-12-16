import SocialLinks from "./SocialLinks";
import { Container } from "./ui";

export default function AdmissionStrip() {
  return (
    <aside aria-label="Admissions" className="bg-sun text-ink">
      <Container className="flex items-center justify-between gap-6">
        <a
          href="/admissions"
          className="py-2.5 text-small font-medium underline-offset-4 hover:underline"
        >
          Registration process for Nursery admissions{" "}
          <span className="whitespace-nowrap">(2027-28)</span> begins from 1st Dec., 2026.
          <span className="ml-2.5 inline-block rounded-field bg-royal px-2 text-white">new</span>
        </a>
        <SocialLinks className="-mr-2.5 max-md:hidden" />
      </Container>
    </aside>
  );
}
