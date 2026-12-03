import { ExternalLink } from "@/components/ui/ExternalLink";

const TOKEN = /(`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;

/** Renders the inline Markdown a changelog uses: `code` and [links](url). */
export function InlineMarkdown({ text }: { text: string }) {
  return (
    <>
      {text.split(TOKEN).map((part, index) => {
        if (part.startsWith("`") && part.endsWith("`") && part.length > 1) {
          return (
            <code key={index} className="font-mono text-[0.9em] text-ink">
              {part.slice(1, -1)}
            </code>
          );
        }
        const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
        if (link && /^https:\/\//.test(link[2])) {
          return (
            <ExternalLink key={index} href={link[2]} className="pm-link">
              {link[1]}
            </ExternalLink>
          );
        }
        return part;
      })}
    </>
  );
}
