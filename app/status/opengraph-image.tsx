import { statusPage } from "@/lib/content/status";
import { OG_SIZE, pageImage } from "@/lib/og";

export const alt = statusPage.metaTitle;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageImage({
    label: "paidmcp.dev/status",
    eyebrow: "Checked every day",
    title: statusPage.title,
    footer: statusPage.covers,
  });
}
