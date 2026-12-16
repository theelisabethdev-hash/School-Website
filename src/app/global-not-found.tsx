import PageShell from "@/components/PageShell";
import LegacyLayout from "./(legacy)/layout";

export { rootMetadata as metadata, rootViewport as viewport } from "@/lib/seo";

/** 404 page for every unmatched URL. With two root layouts, Next needs it to bring its own. */
export default function GlobalNotFound() {
  return (
    <LegacyLayout>
      <PageShell title="404">
        <p>This page could not be found.</p>
      </PageShell>
    </LegacyLayout>
  );
}
