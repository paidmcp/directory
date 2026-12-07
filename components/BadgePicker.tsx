"use client";

import { type ReactNode, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { ChipGroup } from "@/components/ui/ChipGroup";
import {
  BADGE_SIZES,
  type BadgeSize,
  type BadgeTheme,
  badgeHtml,
  badgeMarkdown,
  badgePath,
} from "@/lib/badge-style";
import { brand } from "@/lib/brand";
import { listingBadgeCopy as copy } from "@/lib/content/submit";

const THEMES = ["dark", "light", "lime", "outline", "auto"] as const;
type ThemeChoice = (typeof THEMES)[number];
const PAGES = ["light", "dark"] as const;
type Page = (typeof PAGES)[number];
const FORMATS = ["html", "markdown"] as const;
type Format = (typeof FORMATS)[number];

function Control({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className="font-mono text-[0.6875rem] tracking-wider text-faint uppercase">
        {label}
      </span>
      {children}
    </div>
  );
}

/**
 * Lets a maintainer pick the badge's size and theme, see it on a light or a
 * dark page, and copy the code for a website or a README. `id` is the listing
 * the preview shows; `snippetId` is what the copied code names, when that is
 * a placeholder.
 */
export function BadgePicker({
  id,
  snippetId = id,
}: {
  id: string;
  snippetId?: string;
}) {
  const [size, setSize] = useState<BadgeSize>("standard");
  const [choice, setChoice] = useState<ThemeChoice>("dark");
  const [page, setPage] = useState<Page>("light");
  const [format, setFormat] = useState<Format>("html");

  const theme: BadgeTheme =
    choice === "outline" && page === "dark" ? "outline-dark" : choice;
  const style = { size, theme };
  const code =
    format === "html"
      ? badgeHtml(snippetId, style)
      : badgeMarkdown(snippetId, style);
  const note = [copy.sizes[size].note, copy.themes[choice].note]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex min-w-0 flex-col gap-2.5">
      <div className="overflow-hidden rounded-xl border border-line">
        <div className="flex flex-wrap gap-x-5 gap-y-3 px-3.5 py-3">
          <Control label={copy.size}>
            <ChipGroup
              variant="segmented"
              label={copy.size}
              options={BADGE_SIZES.map((value) => ({
                value,
                label: copy.sizes[value].label,
              }))}
              value={size}
              onChange={setSize}
            />
          </Control>
          <Control label={copy.theme}>
            <ChipGroup
              variant="segmented"
              label={copy.theme}
              options={THEMES.map((value) => ({
                value,
                label: copy.themes[value].label,
              }))}
              value={choice}
              onChange={setChoice}
            />
          </Control>
          <Control label={copy.page}>
            <ChipGroup
              variant="segmented"
              label={copy.page}
              options={PAGES.map((value) => ({
                value,
                label: copy.pages[value],
              }))}
              value={page}
              onChange={setPage}
            />
          </Control>
        </div>

        <div
          className="flex min-h-25 items-center justify-center border-y border-line px-4 py-5"
          style={{
            background: page === "dark" ? brand.darkBg : brand.lightBg,
          }}
        >
          {/* An SVG served by this site: next/image would add nothing. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={badgePath(id, style)}
            alt={copy.preview}
            style={{ maxWidth: "100%", height: "auto" }}
          />
        </div>

        <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
          <ChipGroup
            variant="segmented"
            label={copy.format}
            options={FORMATS.map((value) => ({
              value,
              label: copy.formats[value],
            }))}
            value={format}
            onChange={setFormat}
          />
          <CopyButton key={code} text={code} label={copy.copy} />
        </div>
        <pre className="m-0 overflow-x-auto border-t border-line bg-surface-2 px-4 py-3.5 font-mono text-xs leading-relaxed">
          {code}
        </pre>
      </div>
      <p className="text-13 text-muted" aria-live="polite">
        {note}
      </p>
    </div>
  );
}
