import { notFound } from "next/navigation";
import {
  collectionFacts,
  collectionNow,
  chainCollections,
  getCollection,
} from "@/lib/collections";
import { OG_SIZE, pageImage } from "@/lib/og";
import { getHealth } from "@/lib/status";

export const alt = "Paid MCP servers in one payment chain, on PaidMCP";
export const size = OG_SIZE;
export const contentType = "image/png";
export const dynamicParams = false;

export function generateStaticParams() {
  return chainCollections.map((collection) => ({ chain: collection.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ chain: string }>;
}) {
  const collection = getCollection("chain", (await params).chain);
  if (!collection) notFound();
  return pageImage({
    label: `paidmcp.dev${collection.path}`,
    eyebrow: "Payment chain",
    title: collection.title,
    footer: collectionFacts(collectionNow(collection, await getHealth())),
  });
}
