import { badgeStyleFrom, styledBadge } from "@/lib/badge";
import { getMcp } from "@/lib/directory";

// One badge per listing, at /badge/<id>.svg. It reads the listing's prices,
// and its size and theme from the address: ?theme=light&size=standard.
export async function GET(
  request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  const mcp = file.endsWith(".svg") ? getMcp(file.slice(0, -4)) : undefined;
  if (!mcp) return new Response("Not found", { status: 404 });

  const style = badgeStyleFrom(new URL(request.url).searchParams);
  return new Response(styledBadge(mcp, style), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
