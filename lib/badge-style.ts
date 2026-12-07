import { SITE_NAME, SITE_URL } from "./site";

/**
 * The parts of the badge a page needs to build its address and the code a
 * maintainer copies. The drawing itself is in badge.ts, which only the server
 * loads.
 *
 * A website picks a size and a theme in the badge's address:
 * /badge/<id>.svg?theme=light&size=standard. With neither, the address shows
 * the README badge, so badges already in use never change.
 */
export const BADGE_SIZES = ["compact", "standard", "card"] as const;
export type BadgeSize = (typeof BADGE_SIZES)[number];

export const BADGE_THEMES = [
  "dark",
  "light",
  "lime",
  "outline",
  "outline-dark",
  "auto",
] as const;
export type BadgeTheme = (typeof BADGE_THEMES)[number];

export type BadgeStyle = { size: BadgeSize; theme: BadgeTheme };
export const DEFAULT_BADGE_STYLE: BadgeStyle = {
  size: "compact",
  theme: "dark",
};

const oneOf = <T extends string>(
  values: readonly T[],
  value: string | null,
): T | undefined => values.find((candidate) => candidate === value);

/**
 * The style an address asks for. A value the site does not know is ignored,
 * so a typing mistake shows a badge in the default style, not a broken image.
 */
export function badgeStyleFrom(query: URLSearchParams): BadgeStyle {
  return {
    size: oneOf(BADGE_SIZES, query.get("size")) ?? DEFAULT_BADGE_STYLE.size,
    theme: oneOf(BADGE_THEMES, query.get("theme")) ?? DEFAULT_BADGE_STYLE.theme,
  };
}

export function badgePath(id: string, style: Partial<BadgeStyle> = {}): string {
  const query = new URLSearchParams();
  if (style.theme && style.theme !== DEFAULT_BADGE_STYLE.theme)
    query.set("theme", style.theme);
  if (style.size && style.size !== DEFAULT_BADGE_STYLE.size)
    query.set("size", style.size);
  const suffix = query.size > 0 ? `?${query}` : "";
  return `/badge/${id}.svg${suffix}`;
}

const BADGE_ALT = `Listed on ${SITE_NAME}`;

/** The Markdown a maintainer pastes into a README. */
export const badgeMarkdown = (id: string, style?: Partial<BadgeStyle>) =>
  `[![${BADGE_ALT}](${SITE_URL}${badgePath(id, style)})](${SITE_URL}/mcp/${id})`;

/**
 * The HTML a maintainer pastes into a website. The style attribute lets the
 * badge shrink on a narrow screen and never push the page sideways.
 */
export const badgeHtml = (id: string, style?: Partial<BadgeStyle>) =>
  `<a href="${SITE_URL}/mcp/${id}">
  <img src="${SITE_URL}${badgePath(id, style)}"
       alt="${BADGE_ALT}"
       style="max-width:100%;height:auto">
</a>`;
