import { statelessGuide } from "@/lib/content/stateless";
import { OG_SIZE, pageImage } from "@/lib/og";

export const alt = statelessGuide.metaTitle;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageImage({
    label: "paidmcp.dev/stateless-mcp",
    eyebrow: "Guide",
    title: statelessGuide.title,
    footer: statelessGuide.covers,
  });
}
