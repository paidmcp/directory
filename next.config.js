import guides from "./lib/guides.json" with { type: "json" };

/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

// Every page that also exists as Markdown (app/md/[[...slug]]/route.ts):
// the page's path, its ".md" address, and the route that renders it.
const markdownPages = [
  { page: "/", file: "/index.md", route: "/md" },
  {
    page: `/:guide(${guides.join("|")})`,
    file: `/:guide(${guides.join("|")}).md`,
    route: "/md/:guide",
  },
  { page: "/mcp/:id", file: "/mcp/:id.md", route: "/md/mcp/:id" },
  { page: "/tag", file: "/tag.md", route: "/md/tag" },
  { page: "/chain", file: "/chain.md", route: "/md/chain" },
  { page: "/tag/:tag", file: "/tag/:tag.md", route: "/md/tag/:tag" },
  {
    page: "/chain/:chain",
    file: "/chain/:chain.md",
    route: "/md/chain/:chain",
  },
  { page: "/client", file: "/client.md", route: "/md/client" },
  {
    page: "/client/:feature",
    file: "/client/:feature.md",
    route: "/md/client/:feature",
  },
  { page: "/setup", file: "/setup.md", route: "/md/setup" },
  { page: "/setup/:app", file: "/setup/:app.md", route: "/md/setup/:app" },
  { page: "/status", file: "/status.md", route: "/md/status" },
  { page: "/changelog", file: "/changelog.md", route: "/md/changelog" },
];

// Agents that ask for Markdown get the Markdown version of the same page.
const wantsMarkdown = [
  { type: "header", key: "accept", value: "(.*)text/markdown(.*)" },
];

const nextConfig = {
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      // These URLs answer in HTML or Markdown depending on Accept, so caches
      // must keep the two apart. (The Markdown responses set this themselves.)
      ...markdownPages.map(({ page }) => ({
        source: page,
        headers: [{ key: "Vary", value: "Accept" }],
      })),
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        ...markdownPages.map(({ file, route }) => ({
          source: file,
          destination: route,
        })),
        ...markdownPages.map(({ page, route }) => ({
          source: page,
          has: wantsMarkdown,
          destination: route,
        })),
      ],
    };
  },
};

export default nextConfig;
