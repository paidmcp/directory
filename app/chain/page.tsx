import { CollectionIndexView } from "@/components/CollectionIndexView";
import { collectionIndex } from "@/lib/content/collections";
import { pageMetadata } from "@/lib/metadata";

const index = collectionIndex.chain;

export const metadata = pageMetadata({
  path: index.path,
  title: index.metaTitle,
  description: index.summary,
});

export default function ChainIndexPage() {
  return <CollectionIndexView kind="chain" />;
}
