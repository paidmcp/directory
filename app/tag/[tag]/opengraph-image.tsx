import { notFound } from "next/navigation";
import {
  collectionFacts,
  collectionNow,
  tagCollections,
  getCollection,
} from "@/lib/collections";
import { OG_SIZE, pageImage } from "@/lib/og";
import { getHealth } from "@/lib/status";

export const alt = "Paid MCP servers in one topic, on PaidMCP";
export const size = OG_SIZE;
export const contentType = "image/png";
export const dynamicParams = false;

export function generateStaticParams() {
  return tagCollections.map((collection) => ({ tag: collection.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const collection = getCollection("tag", (await params).tag);
  if (!collection) notFound();
  return pageImage({
    label: `paidmcp.dev${collection.path}`,
    eyebrow: "Topic",
    title: collection.title,
    footer: collectionFacts(collectionNow(collection, await getHealth())),
  });
}
