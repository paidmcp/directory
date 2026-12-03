import { getChangelog, versionAnchor } from "@/lib/changelog";
import { changelogPage } from "@/lib/content/changelog";
import { SITE_URL } from "@/lib/site";

// Next needs a literal here: once a day, as CHANGELOG_REVALIDATE.
export const revalidate = 86400;

const escape = (text: string) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

/** An Atom feed of paidmcp-client releases (those with a release date). */
export async function GET() {
  const entries = (await getChangelog()).filter((entry) => entry.date);
  const page = `${SITE_URL}/changelog`;
  const items = entries.map((entry) => {
    const url = `${page}#${versionAnchor(entry.version)}`;
    const body = entry.sections
      .map(
        (section) =>
          `${section.title}:\n${section.items.map((item) => `- ${item}`).join("\n")}`,
      )
      .join("\n\n");
    return `  <entry>
    <title>paidmcp-client ${escape(entry.version)}${entry.summary ? `: ${escape(entry.summary)}` : ""}</title>
    <id>${url}</id>
    <link rel="alternate" href="${url}"/>
    <updated>${entry.date}T00:00:00Z</updated>
    <content type="text">${escape(body)}</content>
  </entry>`;
  });

  const xml = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>paidmcp-client releases</title>
  <subtitle>${escape(changelogPage.summary)}</subtitle>
  <id>${page}</id>
  <link rel="alternate" href="${page}"/>
  <link rel="self" href="${SITE_URL}/changelog.xml"/>
  <updated>${entries[0]?.date ?? "2026-01-01"}T00:00:00Z</updated>
  <author><name>PaidMCP</name></author>
${items.join("\n")}
</feed>
`;
  return new Response(xml, {
    headers: { "Content-Type": "application/atom+xml; charset=utf-8" },
  });
}
