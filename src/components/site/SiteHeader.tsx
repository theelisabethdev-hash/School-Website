import Image from "next/image";
import { site } from "@/lib/site";
import DesktopNav from "./DesktopNav";
import MobileNav from "./MobileNav";
import { Container } from "./ui";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <Container className="flex h-18 items-center justify-between gap-6 xl:h-21">
        <a href="/" className="min-w-0">
          <Image
            src="/images/logo_desktop.png"
            alt={site.name}
            width={500}
            height={90}
            preload
            className="-ml-1.5 h-auto w-60 sm:w-72"
          />
        </a>
        <DesktopNav className="hidden xl:block" />
        <MobileNav />
      </Container>
    </header>
  );
}
