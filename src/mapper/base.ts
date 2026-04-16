import type { PatraNotice } from "../types/notice.js";
import { computePriorityScore } from "../utils/confidence.js";
import { PatraValidator, type ValidationResult } from "../validator/index.js";
import { UGCS_SCHEMA_VERSION } from "../schema/index.js";

/**
 * Base class for adapter-specific schema mappers.
 *
 * Adapters (e.g. @kreto/patra-ohio, @kreto/patra-irs) extend this class
 * and implement `map()` to convert their raw agency payload into a
 * PatraNotice. This class provides the shared infrastructure:
 *
 *   - UUID generation (via crypto.randomUUID — Node 19+)
 *   - Priority score computation
 *   - Schema version pinning
 *   - Validator invocation
 *   - Audit-trail seeding
 *
 * Adapters should NOT reimplement these concerns.
 */

export interface MapperContext {
  adapter_id: string;
  adapter_version: string;
  /** Library version of @kreto/patra at the time of mapping. */
  patra_version: string;
}

export interface MapperResult {
  notice: PatraNotice;
  validation: ValidationResult;
}

/**
 * Raw input and output are intentionally typed as `unknown` /
 * `PatraNotice`. Adapters narrow these with their own input types.
 */
export abstract class BaseSchemaMapper<TInput = unknown> {
  protected readonly context: MapperContext;
  protected readonly validator: PatraValidator;

  constructor(context: MapperContext, validator?: PatraValidator) {
    this.context = context;
    this.validator = validator ?? new PatraValidator();
  }

  /**
   * Main entry. Implementations should:
   *   1. Parse the raw input.
   *   2. Assemble a PatraNotice envelope via `buildNotice(partial)`.
   *   3. Return the result of `finalize(notice)`.
   */
  abstract map(input: TInput): MapperResult;

  /**
   * Helper for subclasses: fill in common envelope defaults and
   * compute the priority score from the supplied urgency + dates +
   * action + financial fields.
   */
  protected buildNotice(
    partial: Omit<
      PatraNotice,
      "notice_id" | "schema_version" | "patra_version" | "priority_score"
    > & { notice_id?: string; priority_score?: number },
  ): PatraNotice {
    const notice_id = partial.notice_id ?? randomUuid();
    const priority_score =
      partial.priority_score ??
      computePriorityScore({
        urgency: partial.urgency,
        action_required: partial.action_required,
        dates: partial.dates,
        financial: partial.financial,
      });

    return {
      ...partial,
      notice_id,
      schema_version: UGCS_SCHEMA_VERSION,
      patra_version: this.context.patra_version,
      priority_score,
    };
  }

  /**
   * Validate the assembled notice and wrap in a MapperResult.
   * Subclasses can override to add adapter-specific post-checks.
   */
  protected finalize(notice: PatraNotice): MapperResult {
    const validation = this.validator.validate(notice);
    return { notice, validation };
  }
}

/**
 * Portable UUID v4 generator. Prefers crypto.randomUUID when available
 * (Node 19+, all modern browsers), falls back to a Math.random-based
 * implementation otherwise. The fallback is NOT cryptographically
 * strong — do not rely on it for security-sensitive IDs.
 */
function randomUuid(): string {
  const c = globalThis.crypto as
    | { randomUUID?: () => string }
    | undefined;
  if (c?.randomUUID) return c.randomUUID();
  // Fallback — RFC 4122 v4 with Math.random.
  const rnd = () => Math.floor(Math.random() * 16).toString(16);
  let uuid = "";
  for (let i = 0; i < 36; i++) {
    if (i === 8 || i === 13 || i === 18 || i === 23) uuid += "-";
    else if (i === 14) uuid += "4";
    else if (i === 19) uuid += ((Math.random() * 4) | 8).toString(16);
    else uuid += rnd();
  }
  return uuid;
}
