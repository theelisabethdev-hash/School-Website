import type { NewsItem } from "@/lib/api";
import NoticeBoard from "./NoticeBoard";
import { Container, MoreLink } from "./ui";

export default function Welcome({ news }: { news: NewsItem[] }) {
  return (
    <section className="py-16 lg:py-24">
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="flex max-w-[65ch] flex-col items-start gap-6 lg:col-span-7">
          <p className="font-serif text-lede text-royal">
            The School is a living example of the dedication and hard work of Mrs. Gauba who devoted her whole life to the cause of children’s education.
            She had a great vision of creating a separate world for children abounding in beauty and peaceful coexistence. Although she has passed into eternal
            sleep but she lives on in Shiv Niketan and through all her “children”.
          </p>
          <p className="text-body text-ink">
            It is a school that does not believe in rigid structuring of classes. The development of each child as an individual and the flourishing of their
            personalities is our primary concern. The School, therefore, seeks to use teaching towards helping each child to grow and mature intellectually
            and spiritually at their own pace and give expression to their creative urges. It is not surprising, therefore, that learning is a joyful and
            creative experience for our students.
          </p>
          <MoreLink href="/about-us">Read More..</MoreLink>
        </div>
        <div className="lg:col-span-5">
          <NoticeBoard news={news} />
        </div>
      </Container>
    </section>
  );
}
