import { chainCollections } from "@/lib/collections";
import { collectionIndex } from "@/lib/content/collections";
import { OG_SIZE, pageImage } from "@/lib/og";

const index = collectionIndex.chain;

export const alt = index.metaTitle;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageImage({
    label: "paidmcp.dev/chain",
    eyebrow: index.crumb,
    title: index.title,
    footer: chainCollections.map((collection) => collection.label).join(" · "),
  });
}
