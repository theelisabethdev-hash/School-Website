// Google Search Console ownership file, served at /google6229fc3ad0a1a2a0.html.
// It is a route, not a file in public/: Firebase Hosting redirects static
// ".html" files to the extension-less URL, and Google's verifier may not follow
// that. Keep it in place, or the property loses its verified status.
export const dynamic = "force-dynamic";

export function GET() {
  return new Response("google-site-verification: google6229fc3ad0a1a2a0.html", {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
