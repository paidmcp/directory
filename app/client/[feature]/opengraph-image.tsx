import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { clientFeatures, getClientFeature } from "@/lib/content/client";
import { OG_SIZE, PageImage, ogFonts } from "@/lib/og";

export const alt = "A paidmcp-client feature, on PaidMCP";
export const size = OG_SIZE;
export const contentType = "image/png";
export const dynamicParams = false;

export function generateStaticParams() {
  return clientFeatures.map((feature) => ({ feature: feature.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ feature: string }>;
}) {
  const feature = getClientFeature((await params).feature);
  if (!feature) notFound();
  return new ImageResponse(
    <PageImage
      label={`paidmcp.dev/client/${feature.slug}`}
      eyebrow={`paidmcp-client · ${feature.title}`}
      title={feature.headline.join(" ")}
      footer="npx paidmcp-client init"
    />,
    { ...size, fonts: await ogFonts() },
  );
}
