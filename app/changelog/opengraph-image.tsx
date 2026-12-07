import { changelogPage } from "@/lib/content/changelog";
import { OG_SIZE, pageImage } from "@/lib/og";

export const alt = changelogPage.metaTitle;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageImage({
    label: "paidmcp.dev/changelog",
    eyebrow: "paidmcp-client",
    title: changelogPage.title,
    footer: changelogPage.covers,
  });
}
