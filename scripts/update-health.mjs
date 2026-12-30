// Adds a run of check-endpoints to the daily results the site reads (see
// lib/health.mjs). A missing health.json starts an empty history.
//
// Usage:
//   node scripts/update-health.mjs results.json health.json
//
// Exits with code 1, and leaves health.json as it was, when the results look
// like a fault of the check itself.

import fs from "node:fs";
import { isDown, parseHealth, updateHealth } from "../lib/health.mjs";

const [resultsFile, healthFile] = process.argv.slice(2);
if (!resultsFile || !healthFile) {
  console.error("Usage: update-health.mjs <results.json> <health.json>");
  process.exit(2);
}

const checks = JSON.parse(fs.readFileSync(resultsFile, "utf8"));
let previous = null;
if (fs.existsSync(healthFile)) {
  previous = parseHealth(JSON.parse(fs.readFileSync(healthFile, "utf8")));
  // Starting over would bring every hidden listing back, so stop instead.
  if (!previous) {
    console.error(`${healthFile} is not valid health data.`);
    process.exit(1);
  }
}

try {
  const health = updateHealth(previous, checks, new Date().toISOString());
  fs.writeFileSync(healthFile, `${JSON.stringify(health, null, 2)}\n`);
  const records = Object.values(health.listings);
  const count = (result) => records.filter((r) => r.result === result).length;
  console.log(
    `${count("pass")} passed, ${count("problem")} with a problem, ${count("down")} down (${records.filter(isDown).length} hidden from the lists).`,
  );
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
