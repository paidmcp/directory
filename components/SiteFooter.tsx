import Link from "next/link";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { clientFeatures, clientPath } from "@/lib/content/client";
import { GITHUB } from "@/lib/site";

const groups = [
  {
    label: "Directory",
    links: [
      { href: "/", label: "Browse servers" },
      { href: "/connect", label: "Connect and pay" },
      { href: "/setup", label: "Setup by app" },
      { href: "/build", label: "Build a server" },
      { href: "/pricing", label: "What tools cost" },
      { href: "/stateless-mcp", label: "Stateless MCP" },
      { href: "/submit", label: "Submit a listing" },
      { href: "/terms", label: "Terms and listing policy" },
    ],
  },
  {
    label: "paidmcp-client",
    links: [
      { href: clientPath(), label: "Overview" },
      ...clientFeatures.map((feature) => ({
        href: clientPath(feature.slug),
        label: feature.menuLabel,
      })),
      { href: "/compare", label: "Compared with others" },
      { href: "/changelog", label: "Changelog" },
    ],
  },
  {
    label: "For agents",
    // Plain files, so ordinary anchors and not client-side navigation.
    files: [
      { href: "/llms.txt", label: "llms.txt" },
      { href: "/llms-full.txt", label: "llms-full.txt" },
      { href: "/directory.json", label: "directory.json" },
      { href: "/feed.xml", label: "New listings feed" },
    ],
  },
  {
    label: "Open source",
    external: [
      { href: GITHUB.template, label: "Server template" },
      { href: GITHUB.client, label: "paidmcp-client" },
      { href: GITHUB.examples, label: "Examples" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="pm-wrap flex flex-col gap-8 pb-8 pt-12">
        <div className="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-5">
          <div className="flex flex-col gap-2.5">
            <span className="font-head text-lg font-bold">paidmcp</span>
            <p className="max-w-[30ch] text-sm leading-relaxed text-muted">
              The open directory of MCP servers that charge per call over x402.
            </p>
          </div>
          {groups.map((group) => (
            <nav
              key={group.label}
              aria-label={group.label}
              className="flex flex-col"
            >
              <span className="pm-eyebrow mb-1 text-faint">{group.label}</span>
              {group.links?.map((link) => (
                <Link key={link.href} href={link.href} className="pm-footlink">
                  {link.label}
                </Link>
              ))}
              {group.files?.map((link) => (
                <a key={link.href} href={link.href} className="pm-footlink">
                  {link.label}
                </a>
              ))}
              {group.external?.map((link) => (
                <ExternalLink
                  key={link.href}
                  href={link.href}
                  className="pm-footlink"
                >
                  {link.label}
                </ExternalLink>
              ))}
            </nav>
          ))}
        </div>
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-2 border-t border-line pt-5 text-13 text-faint">
          <span>
            MIT licensed. Listings are maintained by their authors.{" "}
            <Link href="/terms" className="pm-link">
              Terms and listing policy
            </Link>
          </span>
          <span className="font-mono">built on x402</span>
        </div>
      </div>
    </footer>
  );
}
