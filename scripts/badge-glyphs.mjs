// Draws the badge's fixed words and its price characters as outlines, and
// writes them to lib/badge-glyphs.json. An SVG shown as an image cannot load
// a web font, so outlines are what keep the badge looking the same on every
// website. Not part of the build: run it after changing the badge's wording,
// sizes or fonts.
//
//   node scripts/badge-glyphs.mjs
import { readFileSync, writeFileSync } from "node:fs";
import opentype from "opentype.js";

const font = (file) => {
  const bytes = readFileSync(
    new URL(`../assets/fonts/${file}`, import.meta.url),
  );
  return opentype.parse(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
  );
};
const inter = font("Inter-SemiBold.woff");
const grotesk = font("SpaceGrotesk-Bold.ttf");
const mono = font("JetBrainsMono-Medium.ttf");

/** A whole label as one path, its baseline at y = 0 and its start at x = 0. */
function label(face, text, size, spacing = 0) {
  const options = { kerning: true, letterSpacing: spacing / size };
  return {
    d: face.getPath(text, 0, 0, size, options).toPathData(2),
    width: Math.round(face.getAdvanceWidth(text, size, options) * 100) / 100,
  };
}

/**
 * One character in font units. Only its first point is absolute, so the badge
 * can place it by moving that point alone.
 */
function glyph(face, char) {
  const commands = face
    .charToGlyph(char)
    .getPath(0, 0, face.unitsPerEm).commands;
  const round = (command, key) => Math.round(command[key]);
  let first;
  let start = { x: 0, y: 0 };
  let at = { x: 0, y: 0 };
  let d = "";
  for (const command of commands) {
    if (command.type === "Z") {
      d += "z";
      at = start;
      continue;
    }
    const to = { x: round(command, "x"), y: round(command, "y") };
    const rel = (x, y) => `${x - at.x} ${y - at.y}`;
    if (command.type === "M") {
      if (first) d += `m${rel(to.x, to.y)}`;
      else first = to;
      start = to;
    } else if (command.type === "L") {
      d += `l${rel(to.x, to.y)}`;
    } else if (command.type === "Q") {
      d += `q${rel(round(command, "x1"), round(command, "y1"))} ${rel(to.x, to.y)}`;
    } else if (command.type === "C") {
      d += `c${rel(round(command, "x1"), round(command, "y1"))} ${rel(round(command, "x2"), round(command, "y2"))} ${rel(to.x, to.y)}`;
    }
    at = to;
  }
  return { x: first.x, y: first.y, d };
}

const priceCharacters = "0123456789$.,from";

const data = {
  labels: {
    listed: label(inter, "Listed on PaidMCP", 13),
    listedOn: label(mono, "LISTED ON", 10.5, 1),
    name: label(grotesk, "PaidMCP", 19, -0.5),
    pricePerCall: label(mono, "PRICE PER CALL", 10.5, 1),
  },
  mono: {
    unitsPerEm: mono.unitsPerEm,
    advance: mono.charToGlyph("0").advanceWidth,
    glyphs: Object.fromEntries(
      [...new Set(priceCharacters)].map((char) => [char, glyph(mono, char)]),
    ),
  },
};

writeFileSync(
  new URL("../lib/badge-glyphs.json", import.meta.url),
  `${JSON.stringify(data, null, 2)}\n`,
);
console.log(
  Object.entries(data.labels)
    .map(([name, { width }]) => `${name} ${width}px`)
    .join(", "),
);
