import { setupApps, setupHub } from "@/lib/content/setup";
import { OG_SIZE, pageImage } from "@/lib/og";

export const alt = setupHub.metaTitle;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageImage({
    label: "paidmcp.dev/setup",
    eyebrow: "Setup, app by app",
    title: setupHub.headline.join(" "),
    footer: setupApps.map((app) => app.name).join(" · "),
  });
}
