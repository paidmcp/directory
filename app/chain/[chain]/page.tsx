import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionView } from "@/components/CollectionView";
import {
  collectionNow,
  chainCollections,
  getCollection,
} from "@/lib/collections";
import { pageMetadata } from "@/lib/metadata";
import { getHealth } from "@/lib/status";

export const dynamicParams = false;
// Next needs a literal here: once an hour, as HEALTH_REVALIDATE.
export const revalidate = 3600;

export function generateStaticParams() {
  return chainCollections.map((collection) => ({ chain: collection.slug }));
}

type PageProps = { params: Promise<{ chain: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const collection = getCollection("chain", (await params).chain);
  if (!collection) return { title: "Chain not found" };
  return pageMetadata({
    path: collection.path,
    title: collection.metaTitle,
    description: collectionNow(collection, await getHealth()).summary,
  });
}

export default async function ChainPage({ params }: PageProps) {
  const collection = getCollection("chain", (await params).chain);
  if (!collection) notFound();
  const health = await getHealth();
  return (
    <CollectionView
      collection={collectionNow(collection, health)}
      health={health}
    />
  );
}
