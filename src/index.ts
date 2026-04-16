/**
 * @kreto/patra
 *
 * The universal schema for government correspondence. One schema.
 * Every notice. Every agency.
 *
 * Patra normalizes any government notice — IRS CP2000, Ohio SUI rate
 * notice, OSHA citation, BWC premium audit — into a single structured
 * JSON envelope. This package is the open reference implementation:
 * types, JSON Schema, registries, validator, and deadline calculator.
 *
 * Kreto Systems Inc. maintains Patra as open source. Adapters that
 * parse specific agencies live in separate packages (e.g.
 * @kreto/patra-ohio, @kreto/patra-irs).
 */

// Types
export * from "./types/index.js";

// Schema
export {
  UGCS_SCHEMA,
  UGCS_SCHEMA_VERSION,
  type UgcsSchema,
} from "./schema/index.js";

// Registries
export {
  AGENCIES,
  getAgency,
  listAgencies,
  listAgenciesByJurisdiction,
  registerAgency,
} from "./registry/agencies.js";
export {
  NOTICE_TYPES,
  getNoticeType,
  listNoticeTypes,
  listNoticeTypesByDomain,
  classifyAgencyCode,
  type NoticeTypeEntry,
} from "./registry/notice-types.js";
export {
  STATUTES,
  resolveStatute,
  type StatuteRule,
  type StatuteRegistryKey,
} from "./registry/statutes.js";

// Validator
export {
  PatraValidator,
  patraValidator,
  type ValidationError,
  type ValidationResult,
  type Severity,
} from "./validator/index.js";

// Calculator
export {
  PatraDeadlineCalculator,
  deadlineCalculator,
  type DeadlineInput,
  type DeadlineResult,
} from "./calculator/deadline.js";

// Utilities
export {
  federalHolidays,
  ohioHolidays,
  holidaysFor,
  registerHolidays,
  isHoliday,
  isWeekend,
  isBusinessDay,
  FEDERAL_HOLIDAYS_2024_2030,
  type Holiday,
} from "./utils/holidays.js";
export { computePriorityScore } from "./utils/confidence.js";

// Mapper base class (for adapter authors)
export {
  BaseSchemaMapper,
  type MapperContext,
  type MapperResult,
} from "./mapper/base.js";

/** Library version. Bumped on release; matches package.json. */
export const PATRA_VERSION = "1.0.0" as const;
