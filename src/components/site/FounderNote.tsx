import Image from "next/image";
import { Container, MoreLink, SectionTitle } from "./ui";

export default function FounderNote() {
  return (
    <section className="bg-cream py-16 lg:py-24">
      <Container className="grid gap-x-16 gap-y-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
        <SectionTitle className="lg:col-span-8 lg:col-start-5 lg:row-start-1">Few words from our Founder</SectionTitle>
        <Image
          src="/images/Aunty2.jpg"
          alt="Mrs. Elisabeth Gauba, founder of The Elisabeth Gauba School"
          width={1500}
          height={2001}
          sizes="(min-width: 1024px) 400px, 224px"
          className="h-auto w-56 max-w-full rounded-photo shadow-raised lg:col-span-4 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:w-full"
        />
        <div className="flex flex-col items-start gap-6 lg:col-span-8 lg:col-start-5">
          <p className="max-w-[65ch] font-serif text-lede text-ink">
            I met a famous lawyer Krishna Menon regarding some personal issue. It was his humanity, his concern and his willingness to help
            that I developed a great regard for him. So, the next time when I got confused regarding what to do,
            I again went to him for his advice. He asked, “What is it you yourself want to do?” I though and said,
            “I hate to see my own young children feel miserably bored at school and I always felt I would love to teach and make school fun for
            them as well as other children too.” He grinned and said, “Here is your answer and it is a good one too for it is something our country
            needs very badly.”
          </p>
          <p className="max-w-[65ch] font-serif text-lede text-ink">
            So I went ahead and took the training. I eventually started the school to bring shine to the faces of all the children.
            Independence of work left me free in every way to experiment and invent my own ways approach and realized that years of experience are never wasted.
          </p>
          <MoreLink href="/founder">Read More..</MoreLink>
        </div>
      </Container>
    </section>
  );
}
