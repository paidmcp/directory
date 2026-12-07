import { notFound } from "next/navigation";
import { getSetupApp, setupApps } from "@/lib/content/setup";
import { OG_SIZE, pageImage } from "@/lib/og";

export const alt = "Set up paid MCP servers in an AI app, on PaidMCP";
export const size = OG_SIZE;
export const contentType = "image/png";
export const dynamicParams = false;

export function generateStaticParams() {
  return setupApps.map((app) => ({ app: app.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ app: string }>;
}) {
  const app = getSetupApp((await params).app);
  if (!app) notFound();
  return pageImage({
    label: `paidmcp.dev/setup/${app.slug}`,
    eyebrow: `Setup · ${app.name}`,
    title: app.headline.join(" "),
    footer: "npx paidmcp-client init",
  });
}
