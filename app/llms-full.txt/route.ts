import { llmsFullTxt } from "@/lib/markdown";
import { getHealth } from "@/lib/status";

export const dynamic = "force-static";

export async function GET() {
  return new Response(llmsFullTxt(await getHealth()), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      // A copy of content that already has its own indexable pages.
      "X-Robots-Tag": "noindex, follow",
    },
  });
}
