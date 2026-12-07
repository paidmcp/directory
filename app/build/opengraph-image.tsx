import { buildGuide } from "@/lib/content/build";
import { OG_SIZE, pageImage } from "@/lib/og";

export const alt = buildGuide.metaTitle;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageImage({
    label: "paidmcp.dev/build",
    eyebrow: "Guide",
    title: buildGuide.title,
    footer: buildGuide.covers,
  });
}
