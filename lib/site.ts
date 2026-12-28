import guides from "./guides.json";

export const SITE_URL = "https://paidmcp.dev";
export const SITE_NAME = "PaidMCP";

export const GITHUB = {
  org: "https://github.com/paidmcp",
  directory: "https://github.com/paidmcp/directory",
  template: "https://github.com/paidmcp/template",
  client: "https://github.com/paidmcp/client",
  examples: "https://github.com/paidmcp/examples",
};

/**
 * The guide pages, by path segment. lib/guides.json is the one list: it also
 * feeds the Markdown rewrites in next.config.js, the sitemap and llms.txt.
 */
export const GUIDE_SLUGS: string[] = guides;

/**
 * The server in the guides' sample commands and configs. It is a placeholder on
 * a reserved domain, so the guides never point at a listing that went away.
 */
export const EXAMPLE_SERVER = {
  id: "weather",
  endpoint: "https://weather.example.com",
};

/**
 * The command that installs the PaidMCP agent skill (skills/paidmcp/SKILL.md),
 * for example "npx skills add paidmcp/directory". The skill UI stays hidden
 * until NEXT_PUBLIC_SKILL_INSTALL_CMD is set, so the site never shows a
 * command that has not been tested against the published skill.
 */
export const SKILL_COMMAND: string | null =
  process.env.NEXT_PUBLIC_SKILL_INSTALL_CMD?.trim() || null;
