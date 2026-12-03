import fs from "node:fs";
import path from "node:path";
import { endpointKey, validateListing } from "../lib/listing-rules.mjs";

// Validates directory.json and chains.json. The per-listing rules live in
// lib/listing-rules.mjs, shared with the listing builder on /submit; this
// script adds the checks that span files and listings.

const root = process.cwd();
const filePath = path.join(root, "directory.json");
const chainsPath = path.join(root, "chains.json");

function fail(message) {
  console.error(`directory.json validation failed: ${message}`);
  process.exit(1);
}

function readJson(file, label) {
  if (!fs.existsSync(file)) {
    fail(`${label} file is missing`);
  }
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    fail(
      `invalid JSON in ${label}: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

const parsed = readJson(filePath, "directory.json");
const chainConfig = readJson(chainsPath, "chains.json");

if (!chainConfig || !Array.isArray(chainConfig.chains)) {
  fail('chains.json must have a top-level "chains" array');
}
for (const [index, chain] of chainConfig.chains.entries()) {
  for (const field of ["id", "label", "token"]) {
    if (typeof chain?.[field] !== "string" || chain[field].trim() === "") {
      fail(`chains.json chains[${index}].${field} must be a non-empty string`);
    }
  }
  // Whether paidmcp-client pays on this chain; the site's copy depends on it.
  if (typeof chain.client !== "boolean") {
    fail(`chains.json chains[${index}].client must be true or false`);
  }
  if (
    chain.testnet !== undefined &&
    (typeof chain.testnet !== "string" || chain.testnet.trim() === "")
  ) {
    fail(`chains.json chains[${index}].testnet must be a non-empty string`);
  }
}
const chains = new Set(chainConfig.chains.map((chain) => chain.id));
if (chains.size !== chainConfig.chains.length) {
  fail("chains.json contains duplicate chain ids");
}

if (!parsed || !Array.isArray(parsed.mcps)) {
  fail('top-level "mcps" must be an array');
}

const ids = new Set();
const endpoints = new Set();
const today = new Date().toISOString().slice(0, 10);

for (const [index, mcp] of parsed.mcps.entries()) {
  const prefix = `mcps[${index}]`;

  const [firstError] = validateListing(mcp, chains, { prefix, today });
  if (firstError) {
    fail(firstError);
  }

  if (ids.has(mcp.id)) {
    fail(`${prefix}.id "${mcp.id}" is duplicated`);
  }
  ids.add(mcp.id);

  const key = endpointKey(mcp.endpoint);
  if (endpoints.has(key)) {
    fail(`${prefix}.endpoint "${mcp.endpoint}" is already listed`);
  }
  endpoints.add(key);
}

console.log(
  `directory.json validation passed for ${parsed.mcps.length} MCP entries.`,
);
