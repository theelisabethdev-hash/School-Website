import AdmissionPopup from "@/components/site/AdmissionPopup";
import ContactSection from "@/components/site/ContactSection";
import Faq from "@/components/site/Faq";
import FounderNote from "@/components/site/FounderNote";
import GallerySection from "@/components/site/GallerySection";
import Hero from "@/components/site/Hero";
import QuickLinks from "@/components/site/QuickLinks";
import Welcome from "@/components/site/Welcome";
import { DEFAULT_NEWS, getBanners, getFaqs, getGallery, getNews } from "@/lib/api";
import { faqJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/");

export default async function HomePage() {
  const [banners, rawNews, gallery, faqsData] = await Promise.all([
    getBanners(),
    getNews(true),
    getGallery(),
    getFaqs(),
  ]);

  const news = rawNews && rawNews.length > 0 ? rawNews : DEFAULT_NEWS;
  const galleryImages = gallery.flatMap((a) => a.images.map((i) => i.image)).slice(0, 8);
  const heroImages = banners.map((b) => b.image);
  const homeFaqs = faqsData?.home || [];

  return (
    <>
      <AdmissionPopup />
      <main>
        <Hero banners={heroImages} />
        <QuickLinks />
        <Welcome news={news.slice(0, 15)} />
        <FounderNote />
        <GallerySection images={galleryImages} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(homeFaqs)) }}
        />
        <Faq items={homeFaqs} />
        <ContactSection />
      </main>
    </>
  );
}
