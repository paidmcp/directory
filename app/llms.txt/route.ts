import { llmsTxt } from "@/lib/markdown";
import { getHealth } from "@/lib/status";

export const dynamic = "force-static";

export async function GET() {
  return new Response(llmsTxt(await getHealth()), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
