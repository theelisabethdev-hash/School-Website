import BannerCarousel from "./BannerCarousel";
import Emblem from "./Emblem";
import { Container } from "./ui";

export default function Hero({ banners }: { banners: string[] }) {
  return (
    <section>
      <div className="relative overflow-hidden bg-royal pt-12 pb-36 text-white lg:pt-16 lg:pb-56">
        <Emblem className="absolute bottom-0 left-1/2 w-[60rem] max-w-none -translate-x-1/2 lg:w-[100rem]" />
        <Container className="relative">
          <h1 className="text-center text-display font-medium">
            Welcome to <span className="inline-block">The Elisabeth Gauba School</span>
          </h1>
        </Container>
      </div>
      {banners.length > 0 && <BannerCarousel images={banners} className="relative -mt-18 lg:-mt-28" />}
    </section>
  );
}
