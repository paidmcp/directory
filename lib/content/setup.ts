import { CAPS } from "../caps";
import { clientTestnets } from "../chains";
import { usd } from "../format";
import type { FeatureSection } from "./client";
import type { FaqItem, GuideMeta } from "./types";

/**
 * Setup pages under /setup: how to add paidmcp-client to one MCP app. This
 * list feeds the pages, the index, the sitemap, llms.txt and the Markdown
 * versions.
 *
 * Config paths and formats come from each app's own documentation (the `docs`
 * link). Check them there when an app changes how it stores MCP servers.
 */

const example = {
  key: "crypto-prices",
  endpoint: "https://crypto-prices.paidmcp.dev",
};

const RUN = ["paidmcp-client", "run", example.endpoint];
const DIRECTORY = ["paidmcp-client", "directory"];

/** How an app writes down a local MCP server. */
type Format = {
  lang: "json" | "bash" | "text";
  /** The config for one server entry called `key`, running `npx <args>`. */
  entry: (key: string, args: string[]) => string;
};

const json = (
  root: string,
  before: Record<string, unknown> = {},
  after: Record<string, unknown> = {},
): Format => ({
  lang: "json",
  entry: (key, args) =>
    JSON.stringify(
      { [root]: { [key]: { ...before, command: "npx", args, ...after } } },
      null,
      2,
    ),
});

const toml: Format = {
  lang: "text",
  entry: (key, args) =>
    `[mcp_servers.${key}]\ncommand = "npx"\nargs = [${args.map((arg) => `"${arg}"`).join(", ")}]`,
};

type AppFacts = {
  slug: string;
  name: string;
  summary: string;
  /** Where the app keeps its MCP servers: a label and a path or menu. */
  places: [string, string][];
  placesNote: string;
  format: Format;
  /** A command that adds the server without editing a file, if the app has one. */
  cli?: (key: string, args: string[]) => string;
  cliNote?: string;
  /** The command is the usual way in, so it comes before the file. */
  cliFirst?: boolean;
  /** What the file entry is for, when the command comes first. */
  fileNote?: string;
  /** What to do after the config changes. */
  reload: string;
  /** What the app does when a payment needs approval. */
  approvals: string;
  docs: { label: string; href: string };
};

export type SetupApp = GuideMeta & {
  slug: string;
  name: string;
  headline: [string, string];
  lead: string;
  sections: FeatureSection[];
  faq: FaqItem[];
  docs: { label: string; href: string };
};

const testnets = clientTestnets();

function build(app: AppFacts): SetupApp {
  const { cli } = app;
  const fileSection: FeatureSection = {
    heading:
      cli && app.cliFirst ? "Or add it to the file" : "Add one paid server",
    paragraphs: [
      `${app.fileNote ?? `This entry connects ${app.name} to one server through paidmcp-client.`} Swap the endpoint for any listing's endpoint. ${app.reload}`.trim(),
    ],
    code: app.format.entry(example.key, RUN),
    lang: app.format.lang,
    link: { label: "Browse the directory", href: "/#directory" },
  };
  const cliSection: FeatureSection | undefined = cli && {
    heading: app.cliFirst
      ? "Add one paid server"
      : "Or add it from the terminal",
    paragraphs: app.cliNote ? [app.cliNote] : [],
    code: cli(example.key, RUN),
    lang: "bash",
  };
  const addSections = [
    ...(app.cliFirst && cliSection ? [cliSection, fileSection] : [fileSection]),
    ...(!app.cliFirst && cliSection ? [cliSection] : []),
  ];

  return {
    slug: app.slug,
    name: app.name,
    metaTitle: `Use paid MCP servers in ${app.name}`,
    title: `Paid MCP servers in ${app.name}`,
    summary: app.summary,
    covers: `where ${app.name} keeps MCP servers, the entry to add, approvals`,
    headline: ["Paid MCP servers in", `${app.name}.`],
    lead: `Add paidmcp-client to ${app.name} and its agent can call paid MCP tools and pay per call, inside caps you set. The wallet stays on your machine, and it starts in test mode on ${testnets}.`,
    docs: app.docs,
    sections: [
      {
        heading: "Create a wallet with caps",
        paragraphs: [
          `Run this once, in any terminal. It writes ~/.paidmcp/config.json with a new seed phrase, test mode and the default caps: ${usd(CAPS.perCall)} per call, ${usd(CAPS.session)} per session and ${usd(CAPS.daily)} per day. Needs Node.js 20.18 or newer.`,
        ],
        code: "npx paidmcp-client init",
        lang: "bash",
        link: { label: "How the wallet works", href: "/client/wallet" },
      },
      {
        heading: `Where ${app.name} keeps MCP servers`,
        paragraphs: [app.placesNote],
        table: { head: ["Scope", "Where"], rows: app.places },
        link: app.docs,
      },
      ...addSections,
      {
        heading: "Or add every listed server at once",
        paragraphs: [
          "Directory mode is one entry that lets the agent search every listed tool, see its price and pay for a call. A payment is refused when a server asks for more than its listed price. Needs paidmcp-client 0.7.0 or newer.",
        ],
        code:
          cli && app.cliFirst
            ? cli("paidmcp", DIRECTORY)
            : app.format.entry("paidmcp", DIRECTORY),
        lang: cli && app.cliFirst ? "bash" : app.format.lang,
        link: {
          label: "How directory mode works",
          href: "/client/directory-mode",
        },
      },
      {
        heading: "Approving payments",
        paragraphs: [
          `A payment under ${usd(CAPS.confirmAbove)} goes through on its own. A payment of ${usd(CAPS.confirmAbove)} or more asks you first, through MCP elicitation: the standard way a server asks the user a question through the app.`,
          app.approvals,
        ],
        link: { label: "How approvals work", href: "/client/approvals" },
      },
      {
        heading: "Check it before you call",
        paragraphs: [
          "doctor checks the wallet, the server and its prices against your caps. It calls no tool and pays nothing.",
        ],
        code: `npx paidmcp-client doctor ${example.endpoint}`,
        lang: "bash",
      },
    ],
    faq: [
      {
        question: `Does ${app.name} see my wallet key?`,
        answer: `No. The entry only tells ${app.name} which command to start. The seed phrase stays in ~/.paidmcp/config.json, readable only by your user.`,
      },
      {
        question: "Does it cost anything to try?",
        answer: `No. The wallet starts in test mode on ${testnets}, and listings marked free trial give free calls there. Set the mode to live when you want to pay real servers.`,
      },
      {
        question: "The tools do not show up",
        answer: `Run the doctor command above to check the endpoint, then make sure the entry is in the right place and that ${app.name} has loaded it. Node.js 20.18 or newer must be on the PATH ${app.name} uses.`,
      },
    ],
  };
}

/** For apps whose documentation does not say they show elicitation prompts. */
const approvalsUnknown = (name: string) =>
  `${name}'s documentation does not say whether it shows these prompts. If it cannot, the payment is refused with an explanation, never approved silently. To allow larger payments without a prompt, raise confirmAboveUsdt in ~/.paidmcp/config.json.`;

const withCommand = (command: string) => (key: string, args: string[]) =>
  `${command} ${key} -- npx -y ${args.join(" ")}`;

const apps: AppFacts[] = [
  {
    slug: "claude-desktop",
    name: "Claude Desktop",
    summary:
      "Add paidmcp-client to claude_desktop_config.json and Claude Desktop can call paid MCP tools, paying per call in stablecoins inside your spend caps.",
    places: [
      [
        "macOS",
        "~/Library/Application Support/Claude/claude_desktop_config.json",
      ],
      ["Windows", "%APPDATA%\\Claude\\claude_desktop_config.json"],
      ["Linux", "~/.config/Claude/claude_desktop_config.json"],
    ],
    placesNote:
      "One JSON file per computer. Open it from the Claude menu: Settings, then the Developer tab, then Edit Config. If the file already has servers, add the new entry next to them.",
    format: json("mcpServers"),
    reload:
      "Save the file, then quit Claude Desktop completely and start it again.",
    approvals: approvalsUnknown("Claude Desktop"),
    docs: {
      label: "Claude Desktop's MCP guide",
      href: "https://modelcontextprotocol.io/docs/develop/connect-local-servers",
    },
  },
  {
    slug: "claude-code",
    name: "Claude Code",
    summary:
      "One claude mcp add command connects Claude Code to a paid MCP server through paidmcp-client. It pays per call inside your caps and asks before larger payments.",
    places: [
      ["Only you, this project (default)", "~/.claude.json"],
      ["Only you, every project (--scope user)", "~/.claude.json"],
      [
        "Shared with the project (--scope project)",
        ".mcp.json at the project root",
      ],
    ],
    placesNote:
      "Claude Code adds servers with a command and keeps them in one of three scopes. Inside a session, /mcp lists the servers it has loaded.",
    format: json("mcpServers"),
    cli: withCommand("claude mcp add"),
    cliNote:
      "This connects Claude Code to one server through paidmcp-client. Swap the endpoint for any listing's endpoint, and add --scope user before the name to have the server in every project.",
    cliFirst: true,
    fileNote:
      "To share a server with everyone on a project, put this in .mcp.json at the project root.",
    reload: "",
    approvals:
      "Claude Code supports elicitation, so the prompt appears in your session with the amount, the token and chain, and the server that is paid.",
    docs: {
      label: "Claude Code's MCP documentation",
      href: "https://code.claude.com/docs/en/mcp",
    },
  },
  {
    slug: "vs-code",
    name: "VS Code",
    summary:
      "Add paidmcp-client to GitHub Copilot's MCP config in VS Code and its agent can call paid MCP tools, paying per call inside your spend caps.",
    places: [
      ["You, every workspace", "~/.copilot/mcp-config.json"],
      ["One workspace", ".mcp.json at the workspace root"],
      [
        "Older setups",
        ".vscode/mcp.json, which uses servers in place of mcpServers",
      ],
    ],
    placesNote:
      "GitHub Copilot in VS Code reads MCP servers from JSON files. You can also run MCP: Add Server from the Command Palette and choose Command (stdio), which writes the entry for you.",
    // The shape of the example in VS Code's own MCP reference.
    format: json("mcpServers", { type: "stdio" }, { tools: ["*"] }),
    reload: "",
    approvals:
      "Copilot in VS Code supports elicitation, so the prompt appears in the chat while the agent is working.",
    docs: {
      label: "VS Code's MCP documentation",
      href: "https://code.visualstudio.com/docs/agent-customization/mcp-servers",
    },
  },
  {
    slug: "codex",
    name: "Codex",
    summary:
      "Add paidmcp-client to Codex with one codex mcp add command or a few lines of config.toml, and it can pay MCP servers per call inside your spend caps.",
    places: [
      ["You, every project", "~/.codex/config.toml"],
      ["One trusted project", ".codex/config.toml"],
    ],
    placesNote:
      "Codex keeps MCP servers in its TOML config, one table per server.",
    format: toml,
    cli: withCommand("codex mcp add"),
    cliNote: "The same entry, written to config.toml by Codex.",
    reload:
      "In the Codex desktop app or IDE extension, restart it after editing the file.",
    approvals: approvalsUnknown("Codex"),
    docs: {
      label: "Codex's MCP documentation",
      href: "https://developers.openai.com/codex/mcp",
    },
  },
];

export const setupApps: SetupApp[] = apps.map(build);

export const setupPath = (slug?: string) =>
  slug ? `/setup/${slug}` : "/setup";

export function getSetupApp(slug: string): SetupApp | undefined {
  return setupApps.find((app) => app.slug === slug);
}

export const setupHub: GuideMeta & {
  headline: [string, string];
  lead: string;
} = {
  metaTitle: "Set up paid MCP servers in your AI app",
  title: "Set up your app",
  summary:
    "Step-by-step setup for paying MCP servers per call from Claude Desktop, Claude Code, VS Code and Codex, with spend caps on every payment.",
  covers: "per-app setup for paidmcp-client",
  headline: ["Paid MCP servers,", "in the app you already use."],
  lead: "paidmcp-client works in any app that can start a local MCP server. Pick yours for the exact file, entry and reload step.",
};
