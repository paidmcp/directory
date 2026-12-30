import { CollectionIndexView } from "@/components/CollectionIndexView";
import { collectionIndex } from "@/lib/content/collections";
import { pageMetadata } from "@/lib/metadata";
import { getHealth } from "@/lib/status";

// Next needs a literal here: once an hour, as HEALTH_REVALIDATE.
export const revalidate = 3600;

const index = collectionIndex.chain;

export const metadata = pageMetadata({
  path: index.path,
  title: index.metaTitle,
  description: index.summary,
});

export default async function ChainIndexPage() {
  return <CollectionIndexView kind="chain" health={await getHealth()} />;
}
