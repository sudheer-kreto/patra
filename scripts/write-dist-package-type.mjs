#!/usr/bin/env node
// After the dual CJS/ESM build, drop a tiny package.json into each
// output directory so Node picks the right module kind at runtime.
//
//   dist/cjs/package.json  →  {"type": "commonjs"}
//   dist/esm/package.json  →  {"type": "module"}

import { writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");

const targets = [
  { dir: join(root, "dist/cjs"), content: { type: "commonjs" } },
  { dir: join(root, "dist/esm"), content: { type: "module" } },
];

for (const { dir, content } of targets) {
  if (!existsSync(dir)) {
    throw new Error(`Build output missing: ${dir}`);
  }
  const path = join(dir, "package.json");
  writeFileSync(path, JSON.stringify(content, null, 2) + "\n", "utf-8");
  console.log(`wrote ${path}`);
}
