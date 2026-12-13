// Fills in `payTo` for live listings that have none, from the wallets their
// live x402 payment requests ask to be paid to. Safe to rerun: listings that
// already have a `payTo` are left alone.
//
// Usage:
//   node scripts/backfill-payto.mjs              # every live listing
//   node scripts/backfill-payto.mjs --id my-mcp  # only these listings
//   --dry-run   print what would be added, change nothing
//
// A listing is skipped when it fails the endpoint check (scripts/
// check-endpoints.mjs, which this reuses), when it is an example, or when
// none of its chains names exactly one valid wallet. Only the listing's own
// chains are filled; a chain whose wallet cannot be read is left out.
//
// directory.json is edited as text, one inserted line per listing right after
// its "chains", so nothing else in the file changes (JSON.stringify would
// rewrite numbers such as 1.0). Prettier formats the result.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { isChecksumAddress, isSolanaAddress } from "../lib/address.mjs";
import { isSolanaChain, validateListing } from "../lib/listing-rules.mjs";
import { checkListing } from "./check-endpoints.mjs";

const root = process.cwd();
const file = path.join(root, "directory.json");

function parseArgs(argv) {
  const args = { ids: [], dryRun: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--") continue;
    if (arg === "--id") args.ids.push(argv[(i += 1)]);
    else if (arg === "--dry-run") args.dryRun = true;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return args;
}

const validWallet = (chain, address) =>
  isSolanaChain(chain) ? isSolanaAddress(address) : isChecksumAddress(address);

/** The payTo to add for a checked listing, and the chains left out and why. */
function payToFor(mcp, live) {
  const payTo = {};
  const leftOut = [];
  for (const chain of mcp.chains) {
    const wallets = live?.[chain] ?? [];
    if (wallets.length === 0) {
      leftOut.push(`${chain}: not offered in the payment request`);
    } else if (wallets.length > 1) {
      leftOut.push(`${chain}: options name ${wallets.length} wallets`);
    } else if (!validWallet(chain, wallets[0])) {
      leftOut.push(`${chain}: "${wallets[0]}" is not a valid address`);
    } else {
      payTo[chain] = wallets[0];
    }
  }
  return { payTo, leftOut };
}

/** Inserts `"payTo": {...},` after the listing's "chains" line. */
function insertPayTo(text, id, payTo) {
  const marker = `"id": ${JSON.stringify(id)}`;
  const start = text.indexOf(marker);
  if (start < 0 || text.indexOf(marker, start + 1) >= 0) {
    throw new Error(`cannot find exactly one entry with id ${id}`);
  }
  const next = text.indexOf('"id": ', start + marker.length);
  const end = next < 0 ? text.length : next;
  const chains = text.indexOf('"chains":', start);
  if (chains < 0 || chains > end) {
    throw new Error(`cannot find "chains" in ${id}`);
  }
  const close = text.indexOf("]", chains);
  const after = text.slice(close + 1).match(/^\s*,/);
  if (close < 0 || close > end || !after) {
    throw new Error(`"chains" in ${id} is not followed by another field`);
  }
  const at = close + 1 + after[0].length;
  const indent = text.slice(text.lastIndexOf("\n", chains) + 1, chains);
  return `${text.slice(0, at)}\n${indent}"payTo": ${JSON.stringify(payTo)},${text.slice(at)}`;
}

const withoutPayTo = (mcp) => {
  const copy = { ...mcp };
  delete copy.payTo;
  return JSON.stringify(copy);
};

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const original = fs.readFileSync(file, "utf8");
  const { mcps } = JSON.parse(original);
  const chainIds = JSON.parse(
    fs.readFileSync(path.join(root, "chains.json"), "utf8"),
  ).chains.map((chain) => chain.id);

  const missing = args.ids.filter((id) => !mcps.some((mcp) => mcp.id === id));
  if (missing.length > 0) {
    throw new Error(`No listing with id: ${missing.join(", ")}`);
  }
  const selected = mcps.filter(
    (mcp) => args.ids.length === 0 || args.ids.includes(mcp.id),
  );

  const skipped = [];
  const candidates = [];
  for (const mcp of selected) {
    if (mcp.listingType !== "live") {
      skipped.push([mcp.id, `listingType is "${mcp.listingType}"`]);
    } else if (mcp.payTo) {
      skipped.push([mcp.id, "already has payTo"]);
    } else {
      candidates.push(mcp);
    }
  }

  const results = await Promise.all(candidates.map(checkListing));
  let text = original;
  const filled = [];
  for (const [index, mcp] of candidates.entries()) {
    const result = results[index];
    if (!result.ok) {
      skipped.push([mcp.id, `fails the endpoint check: ${result.notes[0]}`]);
      continue;
    }
    const { payTo, leftOut } = payToFor(mcp, result.livePayTo);
    if (Object.keys(payTo).length === 0) {
      skipped.push([mcp.id, `no readable wallet (${leftOut.join("; ")})`]);
      continue;
    }
    text = insertPayTo(text, mcp.id, payTo);
    filled.push([mcp.id, payTo, leftOut]);
  }

  // The edit may only add payTo blocks, and every listing must still pass.
  const updated = JSON.parse(text).mcps;
  if (updated.length !== mcps.length) throw new Error("listing count changed");
  for (const [index, mcp] of updated.entries()) {
    if (withoutPayTo(mcp) !== withoutPayTo(mcps[index])) {
      throw new Error(`${mcp.id} changed beyond payTo`);
    }
    const [problem] = validateListing(mcp, chainIds, { prefix: mcp.id });
    if (problem) throw new Error(problem);
  }

  for (const [id, payTo, leftOut] of filled) {
    const wallets = Object.entries(payTo)
      .map(([chain, wallet]) => `${chain} ${wallet}`)
      .join(", ");
    const gaps = leftOut.length > 0 ? ` (left out ${leftOut.join("; ")})` : "";
    console.log(`FILL  ${id}  ${wallets}${gaps}`);
  }
  for (const [id, reason] of skipped) console.log(`SKIP  ${id}  ${reason}`);
  console.log(`\n${filled.length} filled, ${skipped.length} skipped.`);

  if (args.dryRun || filled.length === 0) return;
  fs.writeFileSync(file, text);
  try {
    execFileSync(
      path.join(root, "node_modules", ".bin", "prettier"),
      ["--write", file],
      { stdio: "inherit" },
    );
  } catch {
    console.log("Run `npx prettier --write directory.json` to format it.");
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
