#!/usr/bin/env node
// Inject a RECAP JSON into template.html. Usage: node inject.mjs <template.html> <recap.json> <out.html>
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

const [tplPath, jsonPath, outPath] = process.argv.slice(2);
if (!tplPath || !jsonPath || !outPath) {
  console.error("usage: node inject.mjs <template.html> <recap.json> <out.html>");
  process.exit(1);
}
const tpl = readFileSync(tplPath, "utf8");
const recap = JSON.parse(readFileSync(jsonPath, "utf8")); // throws on invalid JSON — good
const marker = /\/\*BEGIN_RECAP\*\/[\s\S]*?\/\*END_RECAP\*\//;
if (!marker.test(tpl)) { console.error("BEGIN_RECAP/END_RECAP markers not found in template"); process.exit(1); }
const out = tpl.replace(marker, "/*BEGIN_RECAP*/\n" + JSON.stringify(recap) + "\n/*END_RECAP*/");
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, out);
console.log("wrote", outPath);
