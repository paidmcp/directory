"use client";

import { useState } from "react";
import { CopyButton } from "@/components/CopyButton";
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

function Choice<T extends string>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="flex min-w-0 flex-col">
      <legend className="mb-2 text-13 font-medium text-muted">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className="pm-chip"
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function Snippet({
  label,
  code,
  copyLabel,
}: {
  label: string;
  code: string;
  copyLabel: string;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2.5">
      <h3 className="text-13 font-medium text-muted">{label}</h3>
      <pre className="pm-code grow whitespace-pre-wrap break-all">{code}</pre>
      <div>
        <CopyButton text={code} label={copyLabel} />
      </div>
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

  const theme: BadgeTheme =
    choice === "outline" && page === "dark" ? "outline-dark" : choice;
  const style = { size, theme };
  const note = [copy.sizes[size].note, copy.themes[choice].note]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="flex flex-wrap gap-x-8 gap-y-4">
        <Choice
          legend={copy.size}
          options={BADGE_SIZES.map((value) => ({
            value,
            label: copy.sizes[value].label,
          }))}
          value={size}
          onChange={setSize}
        />
        <Choice
          legend={copy.theme}
          options={THEMES.map((value) => ({
            value,
            label: copy.themes[value].label,
          }))}
          value={choice}
          onChange={setChoice}
        />
        <Choice
          legend={copy.page}
          options={PAGES.map((value) => ({
            value,
            label: copy.pages[value],
          }))}
          value={page}
          onChange={setPage}
        />
      </div>

      <figure className="m-0 flex flex-col gap-2.5">
        <div
          className="flex min-h-27 items-center justify-center rounded-xl border border-line p-5"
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
        <figcaption className="text-13 text-muted" aria-live="polite">
          {note}
        </figcaption>
      </figure>

      <div className="grid gap-5 md:grid-cols-2">
        <Snippet
          label={copy.forWebsite}
          code={badgeHtml(snippetId, style)}
          copyLabel={copy.copyHtml}
        />
        <Snippet
          label={copy.forReadme}
          code={badgeMarkdown(snippetId, style)}
          copyLabel={copy.copyMarkdown}
        />
      </div>
    </div>
  );
}
