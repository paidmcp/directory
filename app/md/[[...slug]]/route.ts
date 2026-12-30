import { getChangelog } from "@/lib/changelog";
import { changelogMarkdown, markdownFor, markdownPaths } from "@/lib/markdown";
import { SITE_URL } from "@/lib/site";
import { getHealth } from "@/lib/status";

// Markdown versions of the pages. next.config.js maps "<page>.md" and
// "Accept: text/markdown" requests for a page onto this route.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return [...markdownPaths(), ["changelog"]].map((slug) => ({ slug }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug?: string[] }> },
) {
  const { slug = [] } = await params;
  // The changelog is read from GitHub, so it is the one asynchronous page.
  const markdown =
    slug.length === 1 && slug[0] === "changelog"
      ? changelogMarkdown(await getChangelog())
      : markdownFor(slug, await getHealth());
  if (markdown === null) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      // The HTML page is the one search engines should index.
      Link: `<${SITE_URL}/${slug.join("/")}>; rel="canonical"`,
      "X-Robots-Tag": "noindex, follow",
      // The page URL answers in HTML or Markdown depending on Accept.
      Vary: "Accept",
    },
  });
}
