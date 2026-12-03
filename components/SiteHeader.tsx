"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Close, Menu } from "@/components/icons";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { GITHUB } from "@/lib/site";

/** The Features menu, passed in by the layout so its copy stays on the server. */
export type FeatureMenu = {
  id: string;
  label: string;
  links: { href: string; label: string; hint: string }[];
}[];

const before = [
  { href: "/", label: "Browse" },
  { href: "/connect", label: "Connect" },
];
const after = [
  { href: "/build", label: "Build" },
  { href: "/changelog", label: "Changelog" },
];

function isCurrent(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/" || pathname.startsWith("/mcp/");
  return pathname === href || pathname.startsWith(`${href}/`);
}

function PlainLinks({
  links,
  onNavigate,
}: {
  links: { href: string; label: string }[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  return links.map((link) => (
    <Link
      key={link.href}
      href={link.href}
      className="pm-navlink"
      aria-current={isCurrent(pathname, link.href) ? "page" : undefined}
      onClick={onNavigate}
    >
      {link.label}
    </Link>
  ));
}

function Caret({ open }: { open: boolean }) {
  return (
    <ChevronDown
      size={14}
      className={`ml-1 flex-none transition-transform ${open ? "rotate-180" : ""}`}
    />
  );
}

/** "Features" in the desktop bar: a disclosure button and its panel. */
function FeaturesMenu({ menu }: { menu: FeatureMenu }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  // Close on Escape, on a click elsewhere, and when focus leaves the menu.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div
      ref={box}
      className="relative"
      onBlur={(event) => {
        if (!box.current?.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={button}
        type="button"
        className="pm-navlink"
        aria-expanded={open}
        aria-controls={panelId}
        aria-current={pathname.startsWith("/client") ? "page" : undefined}
        onClick={() => setOpen((value) => !value)}
      >
        Features
        <Caret open={open} />
      </button>
      <div id={panelId} className="pm-menu" hidden={!open}>
        {menu.map((group) => (
          <div key={group.id} className="flex min-w-0 flex-col">
            <span className="pm-eyebrow px-2.5 pb-1.5 text-faint">
              {group.label}
            </span>
            {group.links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="pm-menu-link"
                aria-current={pathname === link.href ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                <strong>{link.label}</strong>
                <span>{link.hint}</span>
              </Link>
            ))}
          </div>
        ))}
        <div className="col-span-2 flex flex-wrap items-center justify-between gap-3 border-t border-line px-2.5 pt-3 text-13 text-muted">
          <Link
            href="/client"
            className="pm-link"
            onClick={() => setOpen(false)}
          >
            All paidmcp-client features
          </Link>
          <code className="font-mono text-accent">npx paidmcp-client init</code>
        </div>
      </div>
    </div>
  );
}

export function SiteHeader({ menu }: { menu: FeatureMenu }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="border-b border-line">
      <div className="pm-wrap flex min-h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2.5 text-ink"
          onClick={close}
        >
          <Logo />
          <span className="font-head text-lg font-bold tracking-tight">
            paidmcp
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          <PlainLinks links={before} />
          <FeaturesMenu menu={menu} />
          <PlainLinks links={after} />
          <ExternalLink href={GITHUB.org} className="pm-navlink">
            GitHub
          </ExternalLink>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/submit"
            className="pm-btn pm-btn-primary hidden lg:inline-flex"
          >
            List your MCP
          </Link>
          <button
            type="button"
            className="pm-icon-btn lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <Close size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open ? (
        <nav
          id="mobile-menu"
          aria-label="Main"
          className="pm-wrap pm-rise flex flex-col border-t border-line py-3 lg:hidden"
        >
          <PlainLinks links={before} onNavigate={close} />
          <details className="group">
            <summary className="pm-navlink cursor-pointer list-none">
              Features
              <ChevronDown
                size={14}
                className="ml-1 flex-none transition-transform group-open:rotate-180"
              />
            </summary>
            <div className="flex flex-col pb-2 pl-3">
              <PlainLinks
                links={[
                  { href: "/client", label: "All features" },
                  ...menu.flatMap((group) => group.links),
                ]}
                onNavigate={close}
              />
            </div>
          </details>
          <PlainLinks links={after} onNavigate={close} />
          <ExternalLink href={GITHUB.org} className="pm-navlink">
            GitHub
          </ExternalLink>
          <Link
            href="/submit"
            className="pm-btn pm-btn-primary mt-2"
            onClick={close}
          >
            List your MCP
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
