import glyphs from "./badge-glyphs.json";
import {
  type BadgeStyle,
  type BadgeTheme,
  badgeHtml,
  badgeMarkdown,
  badgePath,
} from "./badge-style";
import { brand } from "./brand";
import { money, priceBounds, type Mcp } from "./format";
import { SITE_NAME } from "./site";
import { escapeXml } from "./xml";

/**
 * The badge a listed server can show in its README: "PaidMCP | from $0.001
 * per call". It has the size and shape of the common README badges, so it
 * sits in a row with them.
 */

const HEIGHT = 20;
const PAD = 7;
/** Average width of a character of 11px Verdana, the usual badge font. */
const CHAR_WIDTH = 6.6;

const textWidth = (text: string) => Math.round(text.length * CHAR_WIDTH);

/** A two-part badge. Each text is set to its computed width in any font. */
export function badgeSvg(label: string, message: string): string {
  const left = textWidth(label) + PAD * 2;
  const right = textWidth(message) + PAD * 2;
  const width = left + right;
  const text = (value: string, x: number, fill: string) =>
    `<text x="${x}" y="14" fill="${fill}" textLength="${textWidth(value)}" lengthAdjust="spacingAndGlyphs">${escapeXml(value)}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${HEIGHT}" role="img" aria-label="${escapeXml(`${label}: ${message}`)}">
  <title>${escapeXml(`${label}: ${message}`)}</title>
  <clipPath id="r"><rect width="${width}" height="${HEIGHT}" rx="3"/></clipPath>
  <g clip-path="url(#r)">
    <rect width="${left}" height="${HEIGHT}" fill="${brand.ink}"/>
    <rect x="${left}" width="${right}" height="${HEIGHT}" fill="${brand.lime}"/>
  </g>
  <g font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11">
    ${text(label, PAD, brand.text)}
    ${text(message, left + PAD, brand.ink)}
  </g>
</svg>
`;
}

/** "$0.010 per call", or "from $0.001 per call" when prices differ. */
export function badgeMessage(mcp: Pick<Mcp, "tools">): string {
  const { low, high } = priceBounds(mcp.tools);
  return `${low === high ? "" : "from "}${money(low)} per call`;
}

export const listingBadge = (mcp: Pick<Mcp, "tools">) =>
  badgeSvg(SITE_NAME, badgeMessage(mcp));

// ---------- sizes and themes, for websites ----------

type Palette = {
  bg: string;
  border: string;
  text: string;
  sub: string;
  split: string;
  tile: string;
  tileInk: string;
  price: string;
  /** The two halves of the compact badge. */
  left: string;
  leftText: string;
  right: string;
  rightText: string;
  /** Outlines sit on a page of unknown colour, so their lines are see-through. */
  lineOpacity?: number;
};

const outline = (ink: string, sub: string, lineOpacity: number): Palette => ({
  bg: "none",
  border: ink,
  text: ink,
  sub,
  split: ink,
  tile: brand.lime,
  tileInk: brand.ink,
  price: ink,
  left: "none",
  leftText: ink,
  right: "none",
  rightText: ink,
  lineOpacity,
});

const PALETTES: Record<Exclude<BadgeTheme, "auto">, Palette> = {
  dark: {
    bg: brand.ink,
    border: brand.line2,
    text: brand.text,
    sub: brand.muted,
    split: brand.line2,
    tile: brand.lime,
    tileInk: brand.ink,
    price: brand.lime,
    left: brand.ink,
    leftText: brand.text,
    right: brand.lime,
    rightText: brand.ink,
  },
  light: {
    bg: "#FFFFFF",
    border: "#D9DCD2",
    text: brand.ink,
    sub: "#5B6055",
    split: "#D9DCD2",
    tile: brand.lime,
    tileInk: brand.ink,
    price: "#3F5200",
    left: "#FFFFFF",
    leftText: brand.ink,
    right: brand.text,
    rightText: brand.ink,
  },
  lime: {
    bg: brand.lime,
    border: brand.lime,
    text: brand.ink,
    sub: "#2E3A0A",
    split: "#96B639",
    tile: brand.ink,
    tileInk: brand.lime,
    price: brand.ink,
    left: brand.lime,
    leftText: brand.ink,
    right: brand.ink,
    rightText: brand.lime,
  },
  outline: outline(brand.ink, "#5B6055", 0.35),
  "outline-dark": outline(brand.text, brand.muted, 0.4),
};

type Role = Exclude<keyof Palette, "lineOpacity">;
const ROLES = Object.keys(PALETTES.dark) as Role[];
const LINE_ROLES: Role[] = ["border", "split"];

/**
 * Colours for one theme. "auto" is drawn light, with a rule inside the image
 * that swaps in the dark colours for visitors whose system is set to dark.
 */
function painter(theme: BadgeTheme) {
  const auto = theme === "auto";
  const palette = PALETTES[auto ? "light" : theme];
  const opacity = (role: Role, kind: "fill" | "stroke") =>
    palette.lineOpacity !== undefined && LINE_ROLES.includes(role)
      ? ` ${kind}-opacity="${palette.lineOpacity}"`
      : "";
  const paint = (fill: Role | null, stroke: Role | null = null) => {
    const classes = [fill && `f-${fill}`, stroke && `s-${stroke}`].filter(
      Boolean,
    );
    return [
      fill ? `fill="${palette[fill]}"${opacity(fill, "fill")}` : 'fill="none"',
      stroke ? `stroke="${palette[stroke]}"${opacity(stroke, "stroke")}` : "",
      auto ? `class="${classes.join(" ")}"` : "",
    ]
      .filter(Boolean)
      .join(" ");
  };
  const dark = PALETTES.dark;
  const style = auto
    ? `<style>@media (prefers-color-scheme:dark){${ROLES.map(
        (role) =>
          `.f-${role}{fill:${dark[role]}}.s-${role}{stroke:${dark[role]}}`,
      ).join("")}}</style>`
    : "";
  return { paint, style };
}
type Painter = ReturnType<typeof painter>;

const round = (value: number) => Math.round(value * 100) / 100;

/** The site's mark, drawn as in components/Logo.tsx. */
function mark(x: number, y: number, size: number, { paint }: Painter) {
  return `<g transform="translate(${x} ${y}) scale(${round(size / 28)})"><rect width="28" height="28" rx="6" ${paint("tile")}/><rect x="8" y="7" width="3" height="15" rx="1.5" ${paint("tileInk")}/><circle cx="14.5" cy="12" r="5" stroke-width="3" ${paint(null, "tileInk")}/><rect x="12.6" y="10.3" width="1.2" height="3" rx="0.6" ${paint("tileInk")}/><rect x="15.3" y="10.3" width="1.2" height="3" rx="0.6" ${paint("tileInk")}/><circle cx="20.6" cy="19.4" r="1.7" ${paint("tileInk")}/></g>`;
}

type LabelName = keyof typeof glyphs.labels;

/** One of the badge's fixed labels, with its baseline at y. */
const label = (name: LabelName, x: number, y: number, paint: string) =>
  `<path transform="translate(${round(x)} ${y})" d="${glyphs.labels[name].d}" ${paint}/>`;

const monoGlyphs: Record<string, { x: number; y: number; d: string }> =
  glyphs.mono.glyphs;

export const monoWidth = (text: string, size: number) =>
  round((text.length * glyphs.mono.advance * size) / glyphs.mono.unitsPerEm);

/** Price text in the monospace face, with its baseline at y. */
function monoText(
  text: string,
  x: number,
  y: number,
  size: number,
  paint: string,
) {
  const d = [...text]
    .map((char, index) => {
      const glyph = monoGlyphs[char];
      return glyph
        ? `M${glyph.x + index * glyphs.mono.advance} ${glyph.y}${glyph.d}`
        : "";
    })
    .join("");
  return `<path transform="translate(${round(x)} ${y}) scale(${size / glyphs.mono.unitsPerEm})" d="${d}" ${paint}/>`;
}

const frame = (width: number, height: number, rx: number, { paint }: Painter) =>
  `<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="${rx - 0.5}" ${paint("bg", "border")}/>`;

const rule = (x: number, y: number, height: number, { paint }: Painter) =>
  `<rect x="${round(x)}" y="${y}" width="1" height="${height}" ${paint("split")}/>`;

function shell(width: number, height: number, title: string, body: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(title)}">
  <title>${escapeXml(title)}</title>
  ${body}
</svg>
`;
}

type Price = { from: boolean; amount: string; title: string };

function priceOf(mcp: Pick<Mcp, "tools">): Price {
  const { low, high } = priceBounds(mcp.tools);
  return {
    from: low !== high,
    amount: money(low),
    title: `Listed on ${SITE_NAME}: ${badgeMessage(mcp)}`,
  };
}

/** The README badge in another theme: 20px, "PaidMCP | from $0.001 per call". */
function compactBadge(message: string, title: string, colours: Painter) {
  const { paint, style } = colours;
  const left = textWidth(SITE_NAME) + PAD * 2;
  const right = textWidth(message) + PAD * 2;
  const width = left + right;
  const text = (value: string, x: number, role: Role) =>
    `<text x="${x}" y="14" textLength="${textWidth(value)}" lengthAdjust="spacingAndGlyphs" ${paint(role)}>${escapeXml(value)}</text>`;
  return shell(
    width,
    HEIGHT,
    title,
    `${style}<clipPath id="r"><rect width="${width}" height="${HEIGHT}" rx="3"/></clipPath>
  <g clip-path="url(#r)"><rect width="${left}" height="${HEIGHT}" ${paint("left")}/><rect x="${left}" width="${right}" height="${HEIGHT}" ${paint("right")}/></g>
  <rect x="${left}" width="1" height="${HEIGHT}" ${paint("split")}/>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${HEIGHT - 1}" rx="2.5" ${paint(null, "border")}/>
  <g font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11">${text(SITE_NAME, PAD, "leftText")}${text(message, left + PAD, "rightText")}</g>`,
  );
}

/** 40px: the mark, "Listed on PaidMCP" and the lowest price. For a footer. */
function standardBadge(price: Price, colours: Painter) {
  const { paint, style } = colours;
  const text = `${price.from ? "from " : ""}${price.amount}`;
  const labelX = 8 + 24 + 9;
  const ruleX = labelX + Math.ceil(glyphs.labels.listed.width) + 10;
  const priceX = ruleX + 1 + 10;
  const width = Math.ceil(priceX + monoWidth(text, 12.5) + 13);
  return shell(
    width,
    40,
    price.title,
    `${style}${frame(width, 40, 8, colours)}${mark(8, 8, 24, colours)}${label("listed", labelX, 24.7, paint("text"))}${rule(ruleX, 11, 18, colours)}${monoText(text, priceX, 24.4, 12.5, paint("price"))}`,
  );
}

/** 60px: two labelled columns, so the price stands out. For a pricing page. */
function cardBadge(price: Price, colours: Painter) {
  const { paint, style } = colours;
  const nameX = 10 + 36 + 10;
  const nameWidth = Math.max(
    glyphs.labels.listedOn.width,
    glyphs.labels.name.width,
  );
  const ruleX = nameX + Math.ceil(nameWidth) + 11;
  const priceX = ruleX + 1 + 11;
  const fromWidth = price.from ? monoWidth("from ", 11) : 0;
  const priceWidth = Math.max(
    glyphs.labels.pricePerCall.width,
    fromWidth + monoWidth(price.amount, 16),
  );
  const width = Math.ceil(priceX + priceWidth + 14);
  return shell(
    width,
    60,
    price.title,
    `${style}${frame(width, 60, 12, colours)}${mark(10, 12, 36, colours)}${label("listedOn", nameX, 24.5, paint("sub"))}${label("name", nameX, 43.5, paint("text"))}${rule(ruleX, 14, 32, colours)}${label("pricePerCall", priceX, 24.5, paint("sub"))}${price.from ? monoText("from", priceX, 43.5, 11, paint("sub")) : ""}${monoText(price.amount, priceX + fromWidth, 43.5, 16, paint("price"))}`,
  );
}

/** A listing's badge in the size and theme a website asked for. */
export function styledBadge(
  mcp: Pick<Mcp, "tools">,
  { size, theme }: BadgeStyle,
): string {
  if (size === "compact" && theme === "dark") return listingBadge(mcp);
  const colours = painter(theme);
  const price = priceOf(mcp);
  if (size === "standard") return standardBadge(price, colours);
  if (size === "card") return cardBadge(price, colours);
  return compactBadge(badgeMessage(mcp), price.title, colours);
}

export { badgeHtml, badgeMarkdown, badgePath };
export { badgeStyleFrom } from "./badge-style";
