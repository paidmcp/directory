import { connectGuide } from "@/lib/content/connect";
import { OG_SIZE, pageImage } from "@/lib/og";

export const alt = connectGuide.metaTitle;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageImage({
    label: "paidmcp.dev/connect",
    eyebrow: "Guide",
    title: connectGuide.title,
    footer: connectGuide.covers,
  });
}
