import { compareGuide } from "@/lib/content/compare";
import { OG_SIZE, pageImage } from "@/lib/og";

export const alt = compareGuide.metaTitle;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageImage({
    label: "paidmcp.dev/compare",
    eyebrow: "Guide",
    title: compareGuide.title,
    footer: compareGuide.covers,
  });
}
