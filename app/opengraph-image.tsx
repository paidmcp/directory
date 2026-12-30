import { ImageResponse } from "next/og";
import { brand } from "@/lib/brand";
import { liveMcps, statsOf } from "@/lib/directory";
import { money } from "@/lib/format";
import { OG_SIZE, OgFrame, ogFonts } from "@/lib/og";
import { getHealth, visible } from "@/lib/status";

export const alt =
  "PaidMCP: paid MCP servers your agent can pay per call, over x402";
export const size = OG_SIZE;
export const contentType = "image/png";

const flow = [
  { text: "tools/call", color: brand.muted },
  { text: "402 Payment Required", color: brand.warn },
  { text: "200 OK", color: brand.lime },
];

export default async function Image() {
  const stats = statsOf(visible(liveMcps, await getHealth()));
  return new ImageResponse(
    <OgFrame label="paidmcp.dev">
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontSize: 88, lineHeight: 1.04, letterSpacing: -4 }}>
          Paid MCP servers your
        </span>
        <div style={{ display: "flex", fontSize: 88, letterSpacing: -4 }}>
          <span style={{ lineHeight: 1.04 }}>agent can&nbsp;</span>
          <span style={{ lineHeight: 1.04, color: brand.lime }}>
            pay per call.
          </span>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: 28,
          borderTop: `2px solid ${brand.line}`,
          fontFamily: "JetBrains Mono",
          fontSize: 20,
          whiteSpace: "nowrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {flow.map((step, index) => (
            <div
              key={step.text}
              style={{ display: "flex", alignItems: "center", gap: 14 }}
            >
              {index > 0 ? (
                <span style={{ color: brand.faint }}>{"->"}</span>
              ) : null}
              <span style={{ color: step.color }}>{step.text}</span>
            </div>
          ))}
        </div>
        <span style={{ color: brand.muted, flexShrink: 0 }}>
          {stats.servers} servers · {stats.tools} tools · from{" "}
          {money(stats.lowestPrice)}
        </span>
      </div>
    </OgFrame>,
    { ...size, fonts: await ogFonts() },
  );
}
