import { pricingGuide } from "@/lib/content/pricing";
import { OG_SIZE, pageImage } from "@/lib/og";

export const alt = pricingGuide.metaTitle;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageImage({
    label: "paidmcp.dev/pricing",
    eyebrow: "Guide",
    title: pricingGuide.title,
    footer: pricingGuide.covers,
  });
}
