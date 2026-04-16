#!/usr/bin/env node
// Emit src/schema/ugcs.schema.json from the compiled TS source.
// Runs after `npm run build` via the `schema:emit` script.

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { UGCS_SCHEMA_JSON } from "../dist/esm/schema/ugcs.schema.js";

const here = dirname(fileURLToPath(import.meta.url));
const target = join(here, "..", "src", "schema", "ugcs.schema.json");

writeFileSync(target, JSON.stringify(UGCS_SCHEMA_JSON, null, 2) + "\n", "utf-8");
console.log(`wrote ${target}`);
