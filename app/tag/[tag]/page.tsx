import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionView } from "@/components/CollectionView";
import {
  collectionNow,
  getCollection,
  tagCollections,
} from "@/lib/collections";
import { pageMetadata } from "@/lib/metadata";
import { getHealth } from "@/lib/status";

export const dynamicParams = false;
// Next needs a literal here: once an hour, as HEALTH_REVALIDATE.
export const revalidate = 3600;

export function generateStaticParams() {
  return tagCollections.map((collection) => ({ tag: collection.slug }));
}

type PageProps = { params: Promise<{ tag: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const collection = getCollection("tag", (await params).tag);
  if (!collection) return { title: "Topic not found" };
  return pageMetadata({
    path: collection.path,
    title: collection.metaTitle,
    description: collectionNow(collection, await getHealth()).summary,
  });
}

export default async function TagPage({ params }: PageProps) {
  const collection = getCollection("tag", (await params).tag);
  if (!collection) notFound();
  const health = await getHealth();
  return (
    <CollectionView
      collection={collectionNow(collection, health)}
      health={health}
    />
  );
}
