# paidmcp/directory

Next.js directory site for discoverability of paid MCP servers.

End users can connect:

- natively to MCP (`<endpoint>/mcp`)
- via managed wallet mode (`paidmcp-client`) for spend caps/confirmations

## Listing categories

- `listingType: "live"` for production, third-party paid MCPs.
- `listingType: "example"` for reference/demo MCPs from PaidMCP examples.

The homepage lists live listings first and lets visitors filter by type.

## User-facing features

- Search, listing-type and chain filters on a static home page (shared links such as `/?q=json&chain=base` open filtered)
- Listing pages with a clickable price list, a sample paid-call replay, connect snippets (managed wallet, native URL, CLI) and a spend estimator
- Connect walkthrough at `/connect`, build guide at `/build`, and a listing builder at `/submit` that generates a `directory.json` entry and checks it with the same rules as CI
- Dark and light themes (follows the system setting, with a toggle)
- Favicon, Apple touch icon and generated share images for the site and for every listing
- Optional Plausible analytics via `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`

## For agents and search engines

- `/llms.txt`: a short map of the site in the [llms.txt format](https://llmstxt.org/), linking to the Markdown pages below
- `/llms-full.txt`: every page's Markdown in one file
- Markdown versions of every page at the same URL plus `.md` (`/index.md`, `/connect.md`, `/build.md`, `/pricing.md`, `/submit.md`, `/mcp/<id>.md`, `/tag/<tag>.md`, `/chain/<chain>.md`). The page URL itself also answers in Markdown when the request sends `Accept: text/markdown`. Each HTML page advertises its Markdown version with `<link rel="alternate" type="text/markdown">`, and each Markdown response points back with a canonical `Link` header and is marked `noindex`, so search engines index the HTML page only.
- `/directory.json`: the listings and chain table as JSON (CORS open)
- `/pricing`: what the listed tools cost, worked out from `directory.json` at build time: price bands against the client's default caps, the median per topic, and how to price a tool
- `/setup` and `/setup/<app>`: how to add paidmcp-client to one MCP app (Claude Desktop, Claude Code, VS Code, Codex). The facts per app are in `lib/content/setup.ts`, each with a link to the app's own documentation
- `/tag/<tag>` and `/chain/<chain>`: the listings that share a tag or accept payment on a chain. A tag gets a page once three listings use it; nothing needs adding by hand.
- `/feed.xml`: an Atom feed of the listings, newest first (`/changelog.xml` is the feed of client releases)
- `/badge/<id>.svg`: a badge with a listing's lowest price per call, for the server's README or website. `?theme=` and `?size=` pick its look.
- JSON-LD on the home page (site, organization, listing index, FAQ) and on listing pages (software, price range, breadcrumb)
- `skills/paidmcp/SKILL.md`: an agent skill that teaches an agent to find tools here, show prices first and pay only through `paidmcp-client`

The site shows the skill (a hero tab and the "let your agent do it" path on `/connect`) only when `NEXT_PUBLIC_SKILL_INSTALL_CMD` is set to the install command, for example `npx skills add paidmcp/directory`. Set it after you have run that command against the published skill and seen it work.

## How the code is organised

- `app/`: routes only. Pages are server components that compose pieces from `components/` and read copy from `lib/content/`.
- `components/`: React components. `components/ui/` holds the small shared ones (chip group, price row, check list, step lists, page hero). Client components are small islands; the text around them is server-rendered.
- `lib/`: everything that is not a component.
  - `lib/content/`: page copy as data. The HTML pages and the Markdown versions (`lib/markdown.ts`) both render it, so they cannot drift apart.
  - `lib/listing-rules.mjs`: the listing rules, used by `scripts/validate-directory.mjs` in CI and by the listing builder on `/submit`.
  - `lib/directory.ts`: the listings. Server only; client components receive what they need as props, so `directory.json` is never shipped to the browser.
  - `lib/format.ts`, `lib/caps.ts`: price formatting, connect configs, and `paidmcp-client`'s default spend caps with the one function that decides what they do to a call.
  - `lib/collections.ts`: the tag and chain pages, built from the listings. `lib/badge.ts` draws the listing badge; `scripts/badge-glyphs.mjs` rebuilds its text outlines.
  - `lib/guides.json`: the list of guide pages. It feeds the Markdown rewrites in `next.config.js`, the sitemap and `llms.txt`. A new guide needs an entry there, a page in `app/`, and its content in `lib/content/` and `lib/markdown.ts`.
  - `lib/brand.ts`: brand colours for generated images. `app/globals.css` holds the same colours as CSS tokens and `app/icon.svg` is the static favicon; a colour change touches all three.
- `app/globals.css`: design tokens, component classes and motion. Tailwind utilities map onto the tokens (`bg-surface`, `text-muted`, `text-accent`, `font-head`, `font-mono`). Motion is CSS only, uses transform and opacity, and is switched off under `prefers-reduced-motion`.

## Commands

```bash
pnpm install
pnpm run dev
```

`pnpm run check` runs everything CI runs except the live endpoint probe: data validation, lint, typecheck, unit tests and a production build.

## Data source

Listings are stored in `directory.json` and updated via pull requests.

### How to request a listing

1. Fork this repo.
2. Add your MCP object to `directory.json` under `mcps`.
3. Use `listingType: "live"` for real public services.
4. Check your endpoint: `pnpm run check:endpoints -- --id <your-id>`.
5. Open a PR. The PR template asks for your endpoint, maintainer contact, and the check output.
6. Optionally set `trialSupported: true` if your MCP supports free testnet onboarding.
7. Optionally (recommended) add `payTo`, the wallet you are paid to per chain. The endpoint check prints it.

### Listing rules

`pnpm run validate:data` enforces these, and CI runs it on every PR:

- `endpoint` is the HTTPS base URL. Clients connect to `<endpoint>/mcp`, so don't include `/mcp`.
- `chains` must come from `chains.json` and list only chains your endpoint accepts payment on (max 4). To request a new chain, open a PR that adds it to `chains.json` along with a live listing that uses it. In `chains.json`, `client` says whether paidmcp-client pays on the chain (set it to `false` for a new one until the client supports it), and `testnet` names the testnet the client uses in test mode. The daily endpoint check reports chains a server offers that its listing leaves out.
- `payTo` is optional now and recommended: the wallet your endpoint is paid to on each chain, as `"payTo": { "base": "0x…", "solana": "…" }`, right after `chains`. Keys are chain ids from your listing's `chains`. EVM addresses must be EIP-55 checksummed and Solana addresses base58 (a 32-byte public key). `check:endpoints` prints the wallets your live payment request names so you can copy them, and fails the listing when the live wallet on a listed chain differs from `payTo`. Moving to a new wallet means updating `payTo` in a PR.
- `tools` lists paid tools only, max 30, with names matching your live `tools/list`. `priceUsdt` is the price per call in US dollars; the token users pay with depends on the chain (see `token` in `chains.json`, e.g. USDC on Base, USDT0 on Plasma).
- Up to 8 lowercase `tags`. `id` is a lowercase slug.
- Only the documented fields are accepted. Put maintainer contact in the PR body and your project README.
- One PR per listing. Listings whose endpoint stops responding may be removed.

### What we don't list

Listings must also fit the listing policy in the [terms](https://paidmcp.dev/terms). We decline or remove servers and tools in these categories, however well they work:

- Getting around access controls: bypassing logins, paywalls or rate limits, and reading content that sits behind a login.
- Tools built to target individuals: people search, finding or enriching someone's contact details, tracking people, and linking wallets or accounts to real-world identities. General security and recon tools, and data about companies, domains and public infrastructure, are fine.
- Copying other services: tools built to probe, clone, reverse-engineer or take over another company's product against its terms.
- Investment advice and market manipulation: tools that promise profits, present their output as investment advice, or help front-run, sandwich or otherwise manipulate other users' trades. Market data and analysis, such as prices, spreads, yields, odds and loan health, is fine.
- Gambling and betting services.
- Attack tools: malware, exploits for systems you don't own, credential stuffing, denial of service and phishing. Defensive checks of your own assets are fine.
- Sanctions evasion and money laundering, including mixers.
- Bulk unsolicited messaging, harassment, adult content and content that is harmful to minors.
- Anything illegal where the server or its users operate, and content that infringes someone else's rights.

A listing may include only some of a server's tools. To report a listing, [open an issue](https://github.com/paidmcp/directory/issues/new).

### Automated checks

Every PR runs:

- `validate:data`: the listing rules above.
- `format:check`: Prettier formatting (don't reformat other entries).
- `check:endpoints` on new or changed listings:
  - `<endpoint>/mcp` must answer MCP `initialize`, and every listed tool must appear in the live `tools/list`.
  - An unpaid `tools/call` must ask for an x402 payment in a standard format that x402 clients (the official `@x402` libraries, `paidmcp-client`) can read:
    - **HTTP 402** with the PaymentRequired in the base64 `PAYMENT-REQUIRED` header ([x402 v2 HTTP transport](https://github.com/coinbase/x402/tree/main/specs/transports-v2)). x402 v1 may put it in the JSON body instead.
    - **In the tool result** ([x402 MCP transport](https://github.com/coinbase/x402/blob/main/specs/transports-v2/mcp.md)): the PaymentRequired object itself, not wrapped in another object, in `structuredContent`, a JSON text content item, or `_meta["x402/error"]`. It is paid via `_meta["x402/payment"]`.
    - **A payment link**: `{ url, status: 402, challenge }` in one of those places, paid over HTTP 402 at that URL.
  - **The server must actually read payments.** The check sends a payment with an invalid, all-zero signature the way the server asked for it. Such a payment can never be settled. Like a real x402 client's payment, it copies the challenge's `resource` and `extensions`, so it is just as large. The answer must be an x402 rejection that says why:
    - a new payment request (HTTP 402, or a PaymentRequired in the tool result) whose `error` differs from the unpaid one (for example "invalid signature"), or
    - a failed `x402/payment-response` (`success: false`).

    An HTTP 5xx, a dropped connection, a generic tool error, or the same answer as no payment all fail.

  - **The payee must match `payTo`**, when the listing gives one: on every chain in `payTo`, each payment option in the live payment request must name that wallet (EVM addresses compared without regard to letter case). Without `payTo`, the check prints the live wallets as information.
  - The probe calls the first listed tool with placeholder arguments. It uses `const`, `default` or `examples` from the tool's input schema when they are given, so add `examples` if your tool would reject a placeholder like `"test"` before checking payment.

- A production build.

A daily workflow runs `check:endpoints` on every listing and keeps one open issue (label `endpoint-health`) listing anything that fails, including a server that now asks to be paid to a different wallet than its `payTo`. The check also lists wallets that several listings are paid to, for information only: one operator may run several listings.

The same workflow saves every result to `health.json` on the `health-data` branch, so nothing needs a pull request or a deploy:

- Each listing's day is a pass, a problem (it answers but fails a check) or down (it can't be reached, or answers with an error).
- A listing down for 2 days in a row leaves the site's lists and comes back after its first pass. Its page stays, and `directory.json` is unchanged. The site reads new results once an hour.
- [paidmcp.dev/status](https://paidmcp.dev/status) shows every listing's last 30 days.
- A listing down for 10 days in a row gets an issue that mentions its author (label `listing-down`, one issue per author). The issue closes by itself when the server is back. Removing a listing stays a reviewed pull request.
- If more than half of the listings look down at once, the check itself is the suspect and nothing is saved.

`node scripts/backfill-payto.mjs` adds `payTo` to live listings that have none, from their live payment requests (`--dry-run` to preview, `--id` for one listing). It skips listings that fail the endpoint check and chains whose wallet it cannot read.

## License

MIT. See `LICENSE`.
