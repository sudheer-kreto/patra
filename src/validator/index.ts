import Ajv, { type ErrorObject, type ValidateFunction } from "ajv";
import addFormats from "ajv-formats";
import { UGCS_SCHEMA } from "../schema/index.js";
import type { PatraNotice } from "../types/notice.js";
import { PAYLOAD_TYPES } from "../types/payload.js";
import { getAgency } from "../registry/agencies.js";
import { getNoticeType } from "../registry/notice-types.js";

/**
 * Validator — wraps Ajv (JSON Schema draft-07) with Patra-specific
 * semantic checks that aren't expressible in JSON Schema alone:
 *
 *   1. The payload.type tag is a known PayloadType.
 *   2. The payload.ugcs_code matches notice_type.ugcs_code.
 *   3. The issuing_agency.code is either in the registry or the
 *      caller has accepted the unknown-agency warning.
 *   4. If the notice_type.ugcs_code is in the registry, the
 *      correspondence_domain matches.
 *   5. If dates.deadline_basis is present, response_deadline is present.
 */

export type Severity = "error" | "warning";

export interface ValidationError {
  field: string;
  message: string;
  severity: Severity;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  /** 0–1 — derived from error count and severity. */
  confidence_score: number;
}

export class PatraValidator {
  private readonly ajv: Ajv;
  private readonly validateFn: ValidateFunction;

  constructor() {
    this.ajv = new Ajv({ allErrors: true, strict: false });
    addFormats(this.ajv);
    this.validateFn = this.ajv.compile(UGCS_SCHEMA);
  }

  validate(input: unknown): ValidationResult {
    const errors: ValidationError[] = [];

    // ---- Layer 1: JSON Schema
    const schemaOk = this.validateFn(input);
    if (!schemaOk) {
      for (const err of this.validateFn.errors ?? []) {
        errors.push(ajvErrorToValidationError(err));
      }
      // If the basic schema fails, skip semantic checks — they assume
      // the envelope is well-formed.
      return finalize(errors, false);
    }

    // ---- Layer 2: semantic checks (input is well-shaped)
    const notice = input as PatraNotice;

    // 2a. payload.type is known
    if (!(PAYLOAD_TYPES as readonly string[]).includes(notice.payload.type)) {
      errors.push({
        field: "payload.type",
        message: `Unknown payload type "${notice.payload.type}". See PAYLOAD_TYPES.`,
        severity: "error",
      });
    }

    // 2b. payload.ugcs_code matches notice_type.ugcs_code
    const payloadUgcs = (notice.payload as { ugcs_code?: string }).ugcs_code;
    if (payloadUgcs && payloadUgcs !== notice.notice_type.ugcs_code) {
      errors.push({
        field: "payload.ugcs_code",
        message:
          `payload.ugcs_code "${payloadUgcs}" does not match ` +
          `notice_type.ugcs_code "${notice.notice_type.ugcs_code}".`,
        severity: "error",
      });
    }

    // 2c. agency registry (warning only — open-set)
    if (!getAgency(notice.issuing_agency.code)) {
      errors.push({
        field: "issuing_agency.code",
        message:
          `Agency code "${notice.issuing_agency.code}" is not in the Patra registry. ` +
          `Register it at runtime if this is an accepted adapter.`,
        severity: "warning",
      });
    }

    // 2d. domain matches registry entry
    const ntEntry = getNoticeType(notice.notice_type.ugcs_code);
    if (ntEntry && ntEntry.domain !== notice.correspondence_domain) {
      errors.push({
        field: "correspondence_domain",
        message:
          `correspondence_domain "${notice.correspondence_domain}" does not match ` +
          `the registered domain "${ntEntry.domain}" for ugcs_code ` +
          `"${notice.notice_type.ugcs_code}".`,
        severity: "warning",
      });
    }

    // 2e. deadline_basis requires response_deadline
    if (
      notice.dates.deadline_basis !== undefined &&
      notice.dates.response_deadline === undefined &&
      notice.dates.appeal_deadline === undefined
    ) {
      errors.push({
        field: "dates.response_deadline",
        message:
          "dates.deadline_basis is present but neither response_deadline " +
          "nor appeal_deadline is set.",
        severity: "error",
      });
    }

    // 2f. priority_score sanity
    if (
      notice.priority_score < 0 ||
      notice.priority_score > 100 ||
      !Number.isFinite(notice.priority_score)
    ) {
      errors.push({
        field: "priority_score",
        message: `priority_score must be in [0,100]; got ${notice.priority_score}.`,
        severity: "error",
      });
    }

    return finalize(errors, true);
  }
}

function ajvErrorToValidationError(err: ErrorObject): ValidationError {
  const field = err.instancePath || err.schemaPath || "(root)";
  const message = `${err.message ?? "validation failed"}${
    err.params ? ` (${JSON.stringify(err.params)})` : ""
  }`;
  return { field: field.replace(/^\//, "").replace(/\//g, "."), message, severity: "error" };
}

function finalize(
  errors: ValidationError[],
  passedSchema: boolean,
): ValidationResult {
  const hardErrors = errors.filter((e) => e.severity === "error").length;
  const warnings = errors.filter((e) => e.severity === "warning").length;
  const valid = passedSchema && hardErrors === 0;
  // Confidence: start at 1.0, subtract 0.2 per error, 0.05 per warning, floor 0.
  const confidence_score = Math.max(
    0,
    Math.min(1, 1 - hardErrors * 0.2 - warnings * 0.05),
  );
  return { valid, errors, confidence_score };
}

/** Singleton — cheap to keep around, Ajv compilation is amortized. */
export const patraValidator = new PatraValidator();
