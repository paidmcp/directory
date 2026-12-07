import { CAPS, CAP_SETTINGS } from "../caps";
import { clientChains, clientPaysWith, clientTestnets } from "../chains";
import { directoryConfig, managedConfig, usd } from "../format";
import { GITHUB } from "../site";
import type { FaqItem, GuideMeta, Step } from "./types";

/**
 * The paidmcp-client feature pages under /client. This one list feeds the
 * pages, the Features menu, the footer, the sitemap, llms.txt and the Markdown
 * versions, so a feature added here shows up everywhere.
 *
 * Every claim here describes paidmcp-client as published; keep it in step
 * with https://github.com/paidmcp/client when the client changes.
 */

export type FeatureSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: { head: string[]; rows: string[][] };
  code?: string;
  lang?: Step["lang"];
  /** Offer a copy button under the code (default: yes, except plain text). */
  copy?: boolean;
  link?: { label: string; href: string };
};

export type FeatureGroup = "safety" | "reach";

export type ClientFeature = GuideMeta & {
  /** The path segment under /client. */
  slug: string;
  group: FeatureGroup;
  /** The link text in the Features menu and the footer. */
  menuLabel: string;
  /** One short line under the link in the Features menu. */
  menuHint: string;
  /** The page headline: plain text, then the highlighted part. */
  headline: [string, string];
  lead: string;
  sections: FeatureSection[];
  faq: FaqItem[];
  /** Slugs of the feature pages to suggest next. */
  related: string[];
};

export const featureGroups: { id: FeatureGroup; label: string }[] = [
  { id: "safety", label: "Pay safely" },
  { id: "reach", label: "Pay anywhere" },
];

const paysWith = clientPaysWith();
const testnets = clientTestnets();
const example = {
  id: "crypto-prices",
  endpoint: "https://crypto-prices.paidmcp.dev",
};

// ---------- the overview page, /client ----------

export const clientHub: GuideMeta & {
  headline: [string, string];
  lead: string;
  why: FeatureSection;
  start: Step[];
  faq: FaqItem[];
} = {
  metaTitle: "paidmcp-client: an x402 wallet for MCP clients",
  title: "paidmcp-client",
  summary:
    "Let Claude Desktop, Cursor or Claude Code pay for MCP tools per call. paidmcp-client is a local x402 wallet with spend caps and approvals, on six chains.",
  covers: "what the client does and how to start",
  headline: ["Your MCP client can call paid tools.", "This lets it pay."],
  lead: `paidmcp-client is a small open-source program that sits between your MCP client and a paid MCP server. It answers x402 payment requests from a wallet on your machine, in ${paysWith}, and never spends past the limits you set. No signup, no API keys.`,
  why: {
    heading: "Why a local client",
    paragraphs: [
      "A paid MCP server answers an unpaid tool call with a price: HTTP 402 Payment Required, under the x402 protocol. Claude Desktop, Cursor and other MCP clients can connect to a remote server, but they cannot sign that payment, so the call stops there.",
      "Signing needs a process that holds a key. paidmcp-client is that process. Your MCP client starts it like any local MCP server, it forwards every request to the paid server, and when a price comes back it checks your limits, signs the payment and retries the call.",
    ],
  },
  start: [
    {
      title: "Create a wallet",
      body: `Writes ~/.paidmcp/config.json with a new seed phrase and the default limits, in test mode on ${testnets}. Nothing costs real money yet.`,
      code: "npx paidmcp-client init",
      lang: "bash",
      copy: true,
    },
    {
      title: "Add a server to your MCP client",
      body: "Paste this into Claude Desktop or Cursor and restart it. Every listing in the directory shows the same snippet with its own endpoint.",
      code: managedConfig(example),
      lang: "json",
      copy: true,
      link: { label: "Browse paid MCP servers", href: "/#directory" },
    },
    {
      title: "Or add it in Claude Code",
      body: "One command does the same in Claude Code.",
      code: `claude mcp add ${example.id} -- npx -y paidmcp-client run ${example.endpoint}`,
      lang: "bash",
      copy: true,
    },
    {
      title: "Call a tool",
      body: `Paid tools look like any other tool. Payments under ${usd(CAPS.confirmAbove)} go through on their own, larger ones ask you first, and nothing over ${usd(CAPS.perCall)} per call is ever paid unless you raise the limit.`,
    },
  ],
  faq: [
    {
      question: "What is paidmcp-client?",
      answer:
        "An open-source (MIT) command-line program, published on npm, that lets any MCP client pay for tool calls on x402 servers. It runs on your machine as a local MCP server and proxies to the paid server, paying from a local wallet within the limits you set.",
    },
    {
      question: "Which MCP clients does it work with?",
      answer:
        "Any MCP client that can start a local (stdio) MCP server, such as Claude Desktop, Cursor and Claude Code. It needs Node.js 20.18 or newer.",
    },
    {
      question: "What does it cost?",
      answer:
        "The client is free. You pay each server's price per call, in stablecoins. On every supported chain the server's facilitator pays the network fee, so the wallet needs only the stablecoin.",
    },
    {
      question: "Can I try it without real money?",
      answer: `Yes. It starts in test mode on ${testnets}, where tokens come free from faucets and listings marked free trial cost nothing. Switch "networkMode" to "live" when you are ready.`,
    },
  ],
};

// ---------- the feature pages, /client/<slug> ----------

export const clientFeatures: ClientFeature[] = [
  {
    slug: "spend-limits",
    group: "safety",
    menuLabel: "Spend limits",
    menuHint: "Per-call, session and daily caps",
    metaTitle: "AI agent spending limits for paid MCP tools",
    title: "Spend limits",
    summary:
      "Give your AI agent a budget: per-call, session and daily caps that paidmcp-client reserves before an x402 payment is signed, so parallel calls cannot overspend.",
    covers: "per-call, session and daily caps",
    headline: ["Give your agent a budget,", "not a credit card."],
    lead: `paidmcp-client checks four limits before it signs anything: a price cap per call, a total per session, a total per day, and a threshold above which you approve each payment yourself. The defaults are ${usd(CAPS.perCall)}, ${usd(CAPS.session)}, ${usd(CAPS.daily)} and ${usd(CAPS.confirmAbove)}.`,
    sections: [
      {
        heading: "Four settings, checked before every payment",
        paragraphs: [
          "The limits live in ~/.paidmcp/config.json, in US dollars. They count every supported stablecoin as dollars, so one budget covers every chain.",
        ],
        table: {
          head: ["Setting", "Default", "What it does"],
          rows: CAP_SETTINGS.map((cap) => [
            cap.key,
            usd(cap.value),
            cap.meaning,
          ]),
        },
      },
      {
        heading: "Reserved before signing, so parallel calls cannot overshoot",
        paragraphs: [
          "When a price comes back, the amount is reserved against the session and daily totals before the wallet signs. If the signature fails or you decline the payment, the reservation is released and nothing is counted.",
          `Agents often call tools in parallel. With a ${usd(0.25)} session cap and ten simultaneous calls at ${usd(0.1)}, exactly two are paid and eight are refused. The client's test suite runs that case on every release.`,
        ],
      },
      {
        heading: "One daily total for every server",
        paragraphs: [
          "Your MCP client starts one paidmcp-client process per paid server. The session cap applies to each process; the daily cap is shared by all of them through one ledger file, ~/.paidmcp/spend-ledger.json, so ten connected servers still share one daily budget. The day is the UTC day.",
        ],
      },
      {
        heading: "What your agent sees when a limit stops a call",
        paragraphs: [
          "The tool call returns an error that names the limit, so the agent can tell you what happened instead of retrying:",
        ],
        code: [
          `The price is above your per-call cap (maxPerCallUsdt=${CAPS.perCall}). Raise "maxPerCallUsdt" in ~/.paidmcp/config.json to allow it.`,
          `Session cap reached (maxSessionUsdt=${CAPS.session}). Restart the MCP server to reset it.`,
          `Daily cap reached (maxDailyUsdt=${CAPS.daily}, UTC day).`,
        ].join("\n"),
        lang: "text",
      },
      {
        heading: "See what was spent",
        paragraphs: [
          "spend reads the same ledger and prints today's total against the daily cap, what is left of it, and the total for each of the last 14 days, newest first. An amount counts once its payment is signed, on every chain.",
        ],
        code: "npx paidmcp-client spend",
        lang: "bash",
      },
      {
        heading: "Check a server's prices before you connect",
        paragraphs: [
          "doctor connects to a server without calling a tool or paying anything. When the server publishes a price list, as servers built from the PaidMCP template do, it names the tools priced above your per-call cap and the tools that will wait for your approval.",
        ],
        code: "npx paidmcp-client doctor <endpoint>",
        lang: "bash",
      },
      {
        heading: "Set your own limits",
        paragraphs: [
          "Edit the numbers and restart your MCP client. A research agent that makes many cheap calls might look like this:",
        ],
        code: JSON.stringify(
          {
            maxPerCallUsdt: 0.05,
            maxSessionUsdt: 2,
            maxDailyUsdt: 5,
            confirmAboveUsdt: 0.02,
          },
          null,
          2,
        ),
        lang: "json",
      },
    ],
    faq: [
      {
        question: "When do the limits reset?",
        answer:
          "The session total resets when the paidmcp-client process restarts, which happens when you restart your MCP client. The daily total resets at midnight UTC.",
      },
      {
        question: "Can the agent raise its own limits?",
        answer:
          "Not through the MCP connection: no tool or request can change ~/.paidmcp/config.json. An agent that can edit files on your machine, such as a coding agent, could edit the file itself, so keep a small balance in this wallet and review file changes outside your project.",
      },
      {
        question: "Why is a per-call cap not enough?",
        answer:
          "A long task can make hundreds of cheap calls, each under the per-call cap. The session and daily caps bound the total, which is the number you actually care about.",
      },
      {
        question: "Do the limits cover every chain?",
        answer: `Yes. Payments in ${paysWith} all count against the same session and daily totals.`,
      },
    ],
    related: ["approvals", "security", "wallet"],
  },
  {
    slug: "approvals",
    group: "safety",
    menuLabel: "Payment approvals",
    menuHint: "Larger payments wait for your yes",
    metaTitle: "Approve AI agent payments before they are signed",
    title: "Payment approvals",
    summary:
      "Payments at or above your threshold wait for a yes in your MCP client. If the client cannot ask, paidmcp-client refuses the payment instead of approving it silently.",
    covers: "approval prompts and what happens without them",
    headline: ["Larger payments", "wait for your yes."],
    lead: `Small payments go through on their own. From ${usd(CAPS.confirmAbove)} up (you choose the number), paidmcp-client asks you in your MCP client and signs only after you approve.`,
    sections: [
      {
        heading: "How the prompt works",
        paragraphs: [
          "The prompt uses MCP elicitation, the standard way an MCP server asks the user a question through the client. It names the amount, the token and chain, and the server that is paid:",
        ],
        code: "Pay $0.10 in USDC on Base to crypto-prices.paidmcp.dev?\n[ ] Approve this payment",
        lang: "text",
      },
      {
        heading: "When your client cannot ask",
        paragraphs: [
          "Some MCP clients do not support elicitation yet. Then a payment that needs approval is refused, never approved silently, and the tool result says how to change that:",
        ],
        code: `This payment needs your approval (it is at or above confirmAboveUsdt=${CAPS.confirmAbove}), but this MCP client cannot show approval prompts. To allow payments of this size without a prompt, raise "confirmAboveUsdt" in ~/.paidmcp/config.json.`,
        lang: "text",
      },
      {
        heading: "Choosing a threshold",
        paragraphs: [
          "confirmAboveUsdt is the smallest payment that asks first.",
        ],
        bullets: [
          "0 asks before every payment.",
          `${usd(CAPS.confirmAbove)}, the default, lets sub-cent and few-cent calls run and asks for anything larger.`,
          "A value above maxPerCallUsdt never asks; the per-call cap is then the only check on each price.",
        ],
      },
      {
        heading: "A declined payment costs nothing",
        paragraphs: [
          'Nothing is signed before you approve. If you decline or close the prompt, the amount reserved for the payment is released and the tool returns "Payment was not approved."',
        ],
      },
    ],
    faq: [
      {
        question: "Which MCP clients can show approval prompts?",
        answer:
          "Clients that support MCP elicitation. Support is still arriving, so check your client's MCP documentation for elicitation. Without it, payments that need approval are refused with an explanation.",
      },
      {
        question: "Does an approval raise my limits?",
        answer:
          "No. Approval is an extra check. A payment above the per-call cap, or one that would pass the session or daily total, is refused before you are asked.",
      },
      {
        question: "Can the agent approve a payment for me?",
        answer:
          "No. The question goes to you through your MCP client's own interface, not to the model as a tool result, so only you can answer it.",
      },
    ],
    related: ["spend-limits", "security", "x402-mcp"],
  },
  {
    slug: "security",
    group: "safety",
    menuLabel: "What it refuses",
    menuHint: "Checks before every signature",
    metaTitle: "x402 payment security: what paidmcp-client refuses",
    title: "What it refuses to sign",
    summary:
      "paidmcp-client signs only the plain x402 exact payment, in official stablecoin contracts, to a valid payee, with short validity. Checked again before signing.",
    covers: "every check before a payment is signed",
    headline: ["Checks before", "every signature."],
    lead: "A paid server tells the client what to pay. paidmcp-client treats that request as untrusted and refuses anything outside a narrow, known-good shape, before your limits are even considered.",
    sections: [
      {
        heading: "Refused before anything is signed",
        paragraphs: [],
        bullets: [
          `A token other than the official contract of ${paysWith}. A stablecoin with a different contract, or any other token on a supported chain, is refused.`,
          "Any x402 scheme other than exact, and any payment flow other than a plain transfer, such as escrow.",
          "An amount that is zero or not a number.",
          "A payment valid for longer than 10 minutes.",
          "A payee that is not a valid address, or is the EVM zero address.",
          "On Solana: an offer with no fee payer, or one that makes your own wallet the fee payer.",
          "An endpoint over plain http (allowed for localhost only), and payment links that point to another host.",
        ],
      },
      {
        heading: "What a signature allows",
        paragraphs: [
          "On EVM chains the wallet signs a transfer authorization (EIP-3009) for exactly the price, to that payee, valid until the server's timeout. Where a server uses Permit2, it signs a transfer of exactly the price, never an open-ended approval.",
          "On Solana it signs a USDC transfer of exactly the price. The server's facilitator adds its own signature as fee payer and submits it.",
          "Each signature can move one payment, once. No signature lets a server take more later.",
        ],
      },
      {
        heading: "Checked twice",
        paragraphs: [
          "The checks run when the client picks which offer to pay, and again in the last step before signing. A change between the two, from a bug or a misbehaving server, is still caught.",
        ],
      },
      {
        heading: "Where your key is kept",
        paragraphs: [
          "The seed phrase is stored in ~/.paidmcp/config.json, readable only by your user (file mode 600, in a 700 folder). It is not encrypted, so treat that file like a password and use a wallet that holds only what you are willing to spend.",
        ],
        link: {
          label: "Report a security issue",
          href: `${GITHUB.client}/security`,
        },
      },
    ],
    faq: [
      {
        question: "Can a server charge more than its listed price?",
        answer:
          "The client pays the price in the server's 402 response, never more than your per-call cap. The directory price is what the server publishes; your cap is the real limit.",
      },
      {
        question: "Can a server empty my wallet?",
        answer:
          "Each signature moves exactly one payment, and the session and daily caps bound the total. A server cannot pull more than those limits allow.",
      },
      {
        question: "Is the client audited?",
        answer:
          "It has not had a third-party audit. It is open source under the MIT license, and on every release its tests try to pay past each limit and to get refused offers signed.",
      },
    ],
    related: ["spend-limits", "wallet", "approvals"],
  },
  {
    slug: "solana",
    group: "reach",
    menuLabel: "Solana USDC",
    menuHint: "x402 on Solana, no SOL needed",
    metaTitle: "x402 on Solana: pay for MCP tools in USDC",
    title: "Solana USDC",
    summary:
      "paidmcp-client pays x402 requests in USDC on Solana from the same seed phrase as your EVM wallet. The facilitator pays the network fee, so you never need SOL.",
    covers: "paying in USDC on Solana",
    headline: ["Pay for MCP tools in", "USDC on Solana."],
    lead: "Since version 0.5.0, paidmcp-client pays x402 servers in USDC on Solana with the same limits and approvals as on Base. Your seed phrase already has a Solana address; the client finds it for you.",
    sections: [
      {
        heading: "Your Solana address",
        paragraphs: [
          "The address comes from your seed phrase at m/44'/501'/0'/0', the account Phantom and Solflare open for the same phrase, so you can check or move funds in either wallet.",
        ],
        code: "npx paidmcp-client wallet\n# EVM address:    0x…\n# Solana address: …",
        lang: "bash",
        copy: false,
      },
      {
        heading: "No SOL needed",
        paragraphs: [
          "In x402 on Solana the server names a fee payer, its facilitator. The client builds a USDC transfer for exactly the price, signs it as the owner, and the facilitator signs as fee payer and submits it. Your wallet needs USDC and nothing else.",
          "An offer without a fee payer, or one that names your own wallet as fee payer, is refused.",
        ],
      },
      {
        heading: "Try it free on devnet",
        paragraphs: [
          "Test mode pays on Solana devnet. Get devnet USDC for your Solana address from Circle's faucet at faucet.circle.com, then call a listing that offers a free trial.",
        ],
      },
      {
        heading: "Pay on Solana mainnet",
        paragraphs: [
          'Set "networkMode" to "live" and send USDC on Solana to your Solana address. To pay only on Solana, list it alone:',
        ],
        code: JSON.stringify(
          { networkMode: "live", networks: ["solana"] },
          null,
          2,
        ),
        lang: "json",
        link: {
          label: "Servers that accept Solana",
          href: "/?chain=solana#directory",
        },
      },
    ],
    faq: [
      {
        question: "Do I need SOL for fees?",
        answer:
          "No. The server's facilitator pays the Solana network fee. The client refuses any offer that would make your wallet pay it.",
      },
      {
        question: "Which USDC does it pay with?",
        answer:
          "Circle's native USDC on Solana, mint EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v (on devnet, 4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU). Other tokens are refused.",
      },
      {
        question: "A Solana payment failed in simulation. Why?",
        answer:
          'Most often the wallet holds too little USDC on Solana, or has never held any. Send USDC to the Solana address that "paidmcp-client wallet" shows and try again.',
      },
      {
        question: "Can I use my own Solana RPC?",
        answer:
          'Yes. Set "rpcUrls": { "solana": "https://…" } in the config. The public endpoint is rate limited, so a provider\'s RPC is steadier for heavy use.',
      },
    ],
    related: ["chains", "wallet", "security"],
  },
  {
    slug: "chains",
    group: "reach",
    menuLabel: "Supported chains",
    menuHint: "Base, Polygon, Arbitrum, Optimism, Plasma",
    metaTitle: "x402 on Base, Polygon, Arbitrum and Optimism",
    title: "Supported chains",
    summary: `One wallet pays x402 servers in ${paysWith}, picking the cheapest option you can afford.`,
    covers: "every chain and token the client pays with",
    headline: ["One wallet,", `${clientChains.length} chains.`],
    lead: `paidmcp-client pays in ${paysWith}. One seed phrase gives one EVM address for every EVM chain and one Solana address, so a single wallet reaches every server in the directory that it can pay.`,
    sections: [
      {
        heading: "Chains and tokens",
        paragraphs: [
          "Only the official contract of each token is paid. Test mode uses the testnets below, so trying a server costs nothing.",
        ],
        table: {
          head: ["Chain", "Token", "Test mode", "Live mode"],
          rows: clientChains.map((chain) => [
            chain.label,
            chain.token,
            chain.testnet ?? "No",
            "Yes",
          ]),
        },
      },
      {
        heading: "How a chain is picked",
        paragraphs: [
          "A server lists the chains it accepts in its 402 response. The client drops offers it would refuse or that are above your per-call cap, then pays the cheapest one your balance covers. On a tie it follows the order of the table, so Base comes first.",
          "Balances are read in parallel from each chain and kept for 15 seconds, so a busy agent does not query every chain on every call.",
        ],
      },
      {
        heading: "Limit or change chains",
        paragraphs: [
          'By default every chain of your mode is used. "networks" narrows that, and "rpcUrls" points a chain at your own RPC (https only, except localhost):',
        ],
        code: JSON.stringify(
          {
            networks: ["base", "polygon", "solana"],
            rpcUrls: { polygon: "https://polygon-rpc.example.com" },
          },
          null,
          2,
        ),
        lang: "json",
      },
      {
        heading: "Which chains a server accepts",
        paragraphs: [
          "That is up to each server and its facilitator. Every listing shows its chains, and the directory filters by chain.",
        ],
        link: { label: "Filter servers by chain", href: "/#directory" },
      },
    ],
    faq: [
      {
        question: "Is my address the same on every EVM chain?",
        answer:
          "Yes. Base, Polygon, Arbitrum, Optimism and Plasma share one address. Each signature includes the chain id, so a payment signed for one chain cannot be used on another.",
      },
      {
        question: "Some listings accept Avalanche. Can the client pay there?",
        answer:
          "Not yet. The directory lists every chain a server accepts, and the client pays on the chains in the table above.",
      },
      {
        question: "My balance on one chain shows as unavailable.",
        answer:
          "Its RPC did not answer within 8 seconds. Payments on the other chains still work; set rpcUrls for that chain to a provider you trust.",
      },
    ],
    related: ["solana", "wallet", "spend-limits"],
  },
  {
    slug: "wallet",
    group: "reach",
    menuLabel: "Agent wallet",
    menuHint: "One seed phrase, kept on your machine",
    metaTitle: "A local crypto wallet for your AI agent",
    title: "Agent wallet",
    summary:
      "paidmcp-client keeps one seed phrase on your machine and derives an EVM and a Solana address from it. No account, no API key, and no private key in your MCP config.",
    covers: "creating, importing and keeping the wallet",
    headline: ["A wallet for your agent,", "kept on your machine."],
    lead: "The client's wallet is a seed phrase in a file only your user can read. There is no account to sign up for and no key to paste into your MCP client's settings.",
    sections: [
      {
        heading: "Create or import",
        paragraphs: [
          "init writes a new seed phrase; wallet:import uses one you already have, read from a file or standard input so it stays out of your shell history.",
        ],
        code: "npx paidmcp-client init\nnpx paidmcp-client wallet\nnpx paidmcp-client wallet:import < seed.txt",
        lang: "bash",
        copy: true,
      },
      {
        heading: "No private key in your MCP config",
        paragraphs: [
          "Many x402 tools ask you to put a private key in the env block of claude_desktop_config.json or Cursor's mcp.json. Those files are often synced, shared or pasted into issues.",
          "With paidmcp-client the MCP config only says which server to run. The key stays in ~/.paidmcp/config.json:",
        ],
        code: managedConfig(example),
        lang: "json",
      },
      {
        heading: "The addresses your other wallets use",
        paragraphs: [
          "The EVM address is the first account MetaMask opens for the phrase (m/44'/60'/0'/0/0) and the Solana address is the first Phantom account (m/44'/501'/0'/0'). You can check balances or move funds out with either wallet.",
        ],
      },
      {
        heading: "Start in test mode",
        paragraphs: [
          `New wallets start in test mode on ${testnets}. Free test tokens and free-trial listings let you see the whole flow before you spend real money. fund shows which address takes which token on which chain, and in test mode it points to the faucet for free test USDC.`,
        ],
        code: "npx paidmcp-client fund",
        lang: "bash",
        link: { label: "Connect step by step", href: "/connect" },
      },
    ],
    faq: [
      {
        question: "Is the seed phrase encrypted?",
        answer:
          "No. It is stored in plain text, readable only by your user. Use a wallet that holds only what you plan to spend, not your main wallet.",
      },
      {
        question: "Does PaidMCP ever see my key?",
        answer:
          "No. The client is open source and runs on your machine. It talks only to the chains' RPCs and the servers you connect; signatures, not keys, are sent.",
      },
      {
        question: "Can I use one wallet on several computers?",
        answer:
          "Yes, by importing the same phrase on each. The daily cap is counted per machine, so each computer has its own daily total.",
      },
    ],
    related: ["security", "chains", "spend-limits"],
  },
  {
    slug: "directory-mode",
    group: "reach",
    menuLabel: "Directory mode",
    menuHint: "One entry for every listed server",
    metaTitle: "One MCP config entry for every paid MCP tool",
    title: "Directory mode",
    summary:
      "One entry in your MCP config lets your agent search every paid tool listed on PaidMCP, read its schema and pay for a call, inside your caps and the listed price.",
    covers: "one config entry that finds and pays any listed server",
    headline: ["One entry in your config,", "every listed server."],
    lead: "Instead of adding servers one by one, add the directory once. Your agent searches the listed tools, sees each price before it calls, and pays from the same wallet with the same caps. Needs paidmcp-client 0.7.0 or newer.",
    sections: [
      {
        heading: "Add it once",
        paragraphs: [
          "Put this in your MCP client's config and restart it. Running connect with no endpoint prints the same snippet.",
        ],
        code: directoryConfig(),
        lang: "json",
        copy: true,
      },
      {
        heading: "Three tools for your agent",
        paragraphs: [
          "A newly listed server is reachable without a restart or a new config entry.",
        ],
        table: {
          head: ["Tool", "What it does", "Cost"],
          rows: [
            [
              "search_paid_tools",
              "searches the listed tools and returns each one's server, price per call and what your caps do with it",
              "free",
            ],
            [
              "describe_paid_tool",
              "reads a tool's input schema from its server",
              "free",
            ],
            [
              "call_paid_tool",
              "calls the tool and pays for it from your wallet",
              "the tool's own price",
            ],
          ],
        },
      },
      {
        heading: "Never more than the listed price",
        paragraphs: [
          "Every payment goes through the same checks as a single-server entry: the per-call, session and daily caps, the approval prompt and the fixed list of tokens and chains. Directory mode adds three of its own:",
        ],
        bullets: [
          "If a server asks for more than the price its listing shows, the payment is refused and nothing is signed. A tool with no listed price can be called only if it is free.",
          "A server is reached only if it is in the directory, at the https endpoint listed there.",
          "One session cap covers every server this entry reaches, where separate run entries have a session cap each. The daily cap is shared by all of them, as always.",
        ],
        link: { label: "How the caps work", href: "/client/spend-limits" },
      },
      {
        heading: "Mostly for live mode",
        paragraphs: [
          "Listed servers charge real stablecoins. In test mode a server that charges on mainnet is refused with nothing paid, and free trial calls still work.",
          "The directory is read from paidmcp.dev/directory.json and kept for ten minutes. To use a directory of your own in the same format, pass its https address:",
        ],
        code: "npx paidmcp-client directory --url https://your-host/directory.json",
        lang: "bash",
      },
    ],
    faq: [
      {
        question: "Can my agent spend more this way than with one server?",
        answer: `No. The same caps apply: ${usd(CAPS.perCall)} per call, ${usd(CAPS.session)} per session and ${usd(CAPS.daily)} per day by default, and the session cap is one total across every server the entry reaches.`,
      },
      {
        question: "What if a server charges more than its listing says?",
        answer:
          "The payment is refused before anything is signed, and the tool result says why. The listed price is a ceiling in directory mode.",
      },
      {
        question: "Can it reach a server that is not listed?",
        answer:
          "No. Directory mode only connects to listed endpoints. For any other server, add it on its own with npx paidmcp-client run <endpoint>.",
      },
      {
        question: "Do my existing server entries still work?",
        answer:
          "Yes. Entries that use run are unchanged, and you can keep them next to the directory entry.",
      },
    ],
    related: ["spend-limits", "security", "wallet"],
  },
  {
    slug: "x402-mcp",
    group: "reach",
    menuLabel: "x402 over MCP",
    menuHint: "How a paid tool call works",
    metaTitle: "x402 over MCP: how paid tool calls work",
    title: "x402 over MCP",
    summary:
      "How an MCP tool call gets paid with x402: HTTP 402 on tools/call, the x402 MCP transport and payment links. paidmcp-client handles all three.",
    covers: "the three ways MCP servers ask for payment",
    headline: ["How a paid", "MCP tool call works."],
    lead: "x402 turns HTTP 402 Payment Required into a working payment: the server names a price, the client signs a stablecoin payment, and the request is retried. MCP servers use it in three ways, and paidmcp-client pays all of them.",
    sections: [
      {
        heading: "Three ways a server asks for payment",
        paragraphs: [],
        table: {
          head: ["Style", "The server answers with", "The client"],
          rows: [
            [
              "HTTP 402",
              "402 Payment Required on tools/call, with the accepted payments",
              "signs a payment and retries the same request",
            ],
            [
              "x402 MCP transport",
              "a tool result containing { x402Version, accepts }",
              'retries the tool call once with _meta["x402/payment"]',
            ],
            [
              "Payment link",
              "a tool result with { url, status: 402, challenge }",
              "pays that URL over HTTP 402 (same host, https only) and returns its response",
            ],
          ],
        },
      },
      {
        heading: "Only tool calls are paid",
        paragraphs: [
          "initialize, tools/list and the event stream are never paid, even if a server answers them with 402. Listing a server's tools is always free.",
        ],
      },
      {
        heading: "Use it from any MCP client",
        paragraphs: [
          "Claude Desktop and Cursor read a JSON config. In Claude Code, one command adds a server:",
        ],
        code: `claude mcp add ${example.id} -- npx -y paidmcp-client run ${example.endpoint}`,
        lang: "bash",
        copy: true,
        link: { label: "Full connect guide", href: "/connect" },
      },
      {
        heading: "Clients that already pay x402",
        paragraphs: [
          "Every listing also gives its native /mcp URL for clients with their own x402 wallet. You then rely on that client's limits instead of paidmcp-client's.",
        ],
      },
    ],
    faq: [
      {
        question: "What is x402?",
        answer:
          "An open payment protocol built on the HTTP 402 Payment Required status code. The server replies with a price, the client attaches a signed stablecoin payment, and the request goes through without an account or API key.",
      },
      {
        question: "Who settles the payment?",
        answer:
          "The server's facilitator: a service that checks the signed payment and submits it to the chain. It also pays the network fee.",
      },
      {
        question: "Is the price known before paying?",
        answer:
          "Yes. The 402 response carries the exact amount, token and chain. The client compares it with your limits before signing anything.",
      },
    ],
    related: ["spend-limits", "approvals", "chains"],
  },
];

export const clientPath = (slug?: string) =>
  slug ? `/client/${slug}` : "/client";

export function getClientFeature(slug: string): ClientFeature | undefined {
  return clientFeatures.find((feature) => feature.slug === slug);
}

/** The Features menu: the overview, then each group's pages. */
export const featureMenu = featureGroups.map((group) => ({
  ...group,
  links: clientFeatures
    .filter((feature) => feature.group === group.id)
    .map((feature) => ({
      href: clientPath(feature.slug),
      label: feature.menuLabel,
      hint: feature.menuHint,
    })),
}));
