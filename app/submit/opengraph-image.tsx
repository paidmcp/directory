import { submitGuide } from "@/lib/content/submit";
import { OG_SIZE, pageImage } from "@/lib/og";

export const alt = submitGuide.metaTitle;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageImage({
    label: "paidmcp.dev/submit",
    eyebrow: "Guide",
    title: submitGuide.title,
    footer: submitGuide.covers,
  });
}
