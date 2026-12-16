import { Alegreya, Alegreya_Sans } from "next/font/google";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import AdmissionStrip from "@/components/site/AdmissionStrip";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import { organizationJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";
import "./site.css";

export { rootMetadata as metadata, rootViewport as viewport } from "@/lib/seo";

const alegreya = Alegreya({ subsets: ["latin"], variable: "--font-alegreya" });
const alegreyaSans = Alegreya_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-alegreya-sans",
});

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${alegreya.variable} ${alegreyaSans.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd()) }}
        />
        {site.ga4Id && <GoogleAnalytics id={site.ga4Id} />}
        <AdmissionStrip />
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
