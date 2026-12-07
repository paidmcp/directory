import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { Logo } from "@/components/Logo";
import { brand } from "./brand";

/** Shared pieces for the generated share images. */

export const OG_SIZE = { width: 1200, height: 630 };

async function loadFonts() {
  const dir = join(process.cwd(), "assets", "fonts");
  const [grotesk, mono] = await Promise.all([
    readFile(join(dir, "SpaceGrotesk-Bold.ttf")),
    readFile(join(dir, "JetBrainsMono-Medium.ttf")),
  ]);
  return [
    {
      name: "Space Grotesk",
      data: grotesk,
      weight: 700 as const,
      style: "normal" as const,
    },
    {
      name: "JetBrains Mono",
      data: mono,
      weight: 500 as const,
      style: "normal" as const,
    },
  ];
}

let fonts: ReturnType<typeof loadFonts> | undefined;

/** The two font files, read once however many images are drawn. */
export function ogFonts() {
  fonts ??= loadFonts();
  return fonts;
}

/** The dark frame every share image sits in: brand row on top, content below. */
export function OgFrame({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "56px 64px",
        backgroundColor: brand.ink,
        color: brand.text,
        fontFamily: "Space Grotesk",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Logo size={56} fill={brand.lime} ink={brand.ink} />
          <span style={{ fontSize: 36, letterSpacing: -1 }}>paidmcp</span>
        </div>
        <span
          style={{
            fontFamily: "JetBrains Mono",
            fontSize: 22,
            color: brand.faint,
          }}
        >
          {label}
        </span>
      </div>
      {children}
    </div>
  );
}

/** A share image for a guide-style page: an eyebrow, a big title and a footer line. */
export function PageImage({
  label,
  eyebrow,
  title,
  footer,
}: {
  label: string;
  eyebrow: string;
  title: string;
  footer: string;
}) {
  return (
    <OgFrame label={label}>
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <span
          style={{
            fontFamily: "JetBrains Mono",
            fontSize: 24,
            color: brand.lime,
            textTransform: "uppercase",
            letterSpacing: 2,
          }}
        >
          {eyebrow}
        </span>
        <span
          style={{
            fontSize: title.length > 48 ? 64 : 76,
            lineHeight: 1.06,
            letterSpacing: -3,
            maxWidth: 1040,
          }}
        >
          {title}
        </span>
      </div>
      <div
        style={{
          display: "flex",
          paddingTop: 26,
          borderTop: `2px solid ${brand.line}`,
          fontFamily: "JetBrains Mono",
          fontSize: 22,
          color: brand.muted,
        }}
      >
        {footer}
      </div>
    </OgFrame>
  );
}

/** The PNG for a guide-style page, ready to return from an opengraph-image route. */
export async function pageImage(props: Parameters<typeof PageImage>[0]) {
  return new ImageResponse(<PageImage {...props} />, {
    ...OG_SIZE,
    fonts: await ogFonts(),
  });
}
