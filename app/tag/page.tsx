import { CollectionIndexView } from "@/components/CollectionIndexView";
import { collectionIndex } from "@/lib/content/collections";
import { pageMetadata } from "@/lib/metadata";

const index = collectionIndex.tag;

export const metadata = pageMetadata({
  path: index.path,
  title: index.metaTitle,
  description: index.summary,
});

export default function TagIndexPage() {
  return <CollectionIndexView kind="tag" />;
}
