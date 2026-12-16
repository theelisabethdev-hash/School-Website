import type { FaqItem } from "@/lib/seo";
import { ChevronIcon } from "./icons";
import { Container, SectionTitle } from "./ui";

export default function Faq({ items }: { items: FaqItem[] }) {
  if (items.length === 0) return null;
  return (
    <section className="bg-mist py-16 lg:py-24">
      <Container className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <SectionTitle className="lg:sticky lg:top-32">Frequently Asked Questions</SectionTitle>
        </div>
        <div className="border-t border-royal/20 lg:col-span-8">
          {items.map((item, i) => (
            <details key={item.question} name="faq" open={i === 0} className="group border-b border-royal/20">
              <summary className="flex min-h-14 list-none items-center justify-between gap-6 py-5 font-serif text-lede text-royal [&::-webkit-details-marker]:hidden">
                {item.question}
                <ChevronIcon className="w-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="max-w-[65ch] pb-6 text-body text-slate">{item.answer}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
