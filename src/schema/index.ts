import { UGCS_SCHEMA_JSON } from "./ugcs.schema.js";

/**
 * The canonical UGCS JSON Schema (draft-07).
 *
 * Exported as a plain object so consumers can validate with any JSON
 * Schema validator they prefer. Patra's built-in `PatraValidator` also
 * uses this.
 */
export const UGCS_SCHEMA: Readonly<Record<string, unknown>> = UGCS_SCHEMA_JSON;

export const UGCS_SCHEMA_VERSION = "1.0.0" as const;

export type UgcsSchema = typeof UGCS_SCHEMA_JSON;

export { UGCS_SCHEMA_JSON };
