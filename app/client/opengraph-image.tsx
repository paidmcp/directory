import { ImageResponse } from "next/og";
import { clientHub } from "@/lib/content/client";
import { OG_SIZE, PageImage, ogFonts } from "@/lib/og";

export const alt = "paidmcp-client: an x402 wallet for MCP clients";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    <PageImage
      label="paidmcp.dev/client"
      eyebrow="paidmcp-client"
      title={clientHub.headline.join(" ")}
      footer="Spend caps · approvals · Base, Solana, Polygon, Arbitrum, Optimism, Plasma"
    />,
    { ...size, fonts: await ogFonts() },
  );
}
