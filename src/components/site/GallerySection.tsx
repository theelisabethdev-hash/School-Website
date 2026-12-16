import GalleryGrid from "./GalleryGrid";
import { Container, SectionTitle } from "./ui";

export default function GallerySection({ images }: { images: string[] }) {
  if (images.length === 0) return null;
  return (
    <section className="py-16 lg:py-24">
      <Container className="flex flex-col gap-10">
        <SectionTitle>Our Gallery</SectionTitle>
        <GalleryGrid images={images} />
      </Container>
    </section>
  );
}
