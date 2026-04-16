import type { CorrespondenceDomain } from "./domains.js";
import type { AgencyLevel, Jurisdiction } from "./agencies.js";
import type { PatraPayload } from "./payload.js";

/**
 * The universal envelope. Every notice Patra normalizes — regardless of
 * issuing agency or notice type — conforms to this shape.
 *
 * The envelope is intentionally stable: adding a new notice type never
 * changes the envelope, only the `payload` field.
 */

/**
 * The level of action the recipient must take in response to the notice.
 *
 * - NONE: informational, no action required
 * - REVIEW: recipient should read and confirm
 * - RESPOND: written response required
 * - PAY: payment required
 * - APPEAR: in-person / virtual appearance required (hearing, audit)
 * - FILE: a form or return must be filed
 * - APPEAL: recipient must file an appeal to contest
 * - PROVIDE_DOCS: specific documents must be produced
 * - CORRECT: an error must be corrected (e.g. TIN mismatch)
 */
export type ActionRequired =
  | "NONE"
  | "REVIEW"
  | "RESPOND"
  | "PAY"
  | "APPEAR"
  | "FILE"
  | "APPEAL"
  | "PROVIDE_DOCS"
  | "CORRECT";

export const ACTIONS_REQUIRED: readonly ActionRequired[] = [
  "NONE",
  "REVIEW",
  "RESPOND",
  "PAY",
  "APPEAR",
  "FILE",
  "APPEAL",
  "PROVIDE_DOCS",
  "CORRECT",
] as const;

/** How urgent the notice is, independent of deadline math. */
export type Urgency =
  | "ROUTINE"
  | "TIME_SENSITIVE"
  | "CRITICAL"
  | "INFORMATIONAL";

export const URGENCIES: readonly Urgency[] = [
  "ROUTINE",
  "TIME_SENSITIVE",
  "CRITICAL",
  "INFORMATIONAL",
] as const;

/** Ingestion tier — how the notice arrived in Patra. */
export type IngestionTier =
  | "DIRECT_API"
  | "PORTAL_POLL"
  | "MAIL_SCAN"
  | "EMAIL"
  | "MANUAL";

/** Source-document format. */
export type DocumentFormat =
  | "PDF"
  | "SIDES_XML"
  | "HTML"
  | "IMAGE"
  | "EMAIL"
  | "PAPER_SCAN";

/** Recipient entity type. */
export type EntityType =
  | "employer"
  | "individual"
  | "business"
  | "nonprofit"
  | "government";

/** Who manages the recipient's compliance, if any. */
export type ManagedByType =
  | "cpa"
  | "peo"
  | "tpa"
  | "payroll_bureau"
  | "self";

export interface ManagedBy {
  type: ManagedByType;
  firm_id?: string;
  firm_name?: string;
  firm_ein?: string;
}

export interface Recipient {
  ein?: string;
  /** SHA-256 hex digest of the SSN. Never the raw SSN. */
  ssn_hash?: string;
  state_id?: string;
  business_name?: string;
  individual_name?: string;
  entity_type: EntityType;
  managed_by?: ManagedBy;
  parent_entity_ein?: string;
}

export interface IssuingAgency {
  level: AgencyLevel;
  name: string;
  code: string;
  jurisdiction: Jurisdiction;
  division?: string;
  parent_agency_code?: string;
}

export interface NoticeTypeRef {
  /** Agency's own form/notice number e.g. "BL0001" or "CP2000". */
  agency_code: string;
  /** Universal UGCS code e.g. "TAX-BILL-001" or "TAX-FED-AUDIT-001". */
  ugcs_code: string;
  description: string;
  is_recurring: boolean;
}

export interface DeadlineBasis {
  /** Statutory reference, e.g. "ORC 5703.70" or "26 USC 6213". */
  statute: string;
  days_allowed: number;
  day_type: "calendar" | "business";
  start_from: "issue_date" | "received_date" | "postmark_date" | "service_date";
  computed_by: "patra_calculator" | "agency_stated" | "manual";
}

export interface NoticeDates {
  /** ISO 8601 date (YYYY-MM-DD) of the notice itself. */
  issued: string;
  /** ISO 8601 datetime (UTC) when Patra ingested the notice. */
  received: string;
  response_deadline?: string;
  appeal_deadline?: string;
  effective_if_no_response?: string;
  tax_period_start?: string;
  tax_period_end?: string;
  deadline_basis?: DeadlineBasis;
}

export interface NoticeFinancial {
  amount_due?: number;
  penalty_amount?: number;
  interest_amount?: number;
  tax_assessed?: number;
  credit_amount?: number;
  currency: "USD";
  /** e.g. "2025-Q4", "2025", "2025-03". */
  tax_period?: string;
  account_balance?: number;
}

export interface OriginalDocument {
  format: DocumentFormat;
  /** S3 or equivalent storage URL. */
  storage_url: string;
  /** SHA-256 hex digest of the source bytes. */
  document_hash: string;
  ocr_confidence?: number;
  page_count?: number;
}

export interface IngestionMetadata {
  tier: IngestionTier;
  /** Adapter-specific method tag e.g. "ohtax_eservices_authenticated". */
  method: string;
  /** Stable adapter id e.g. "ohio-odt". */
  adapter_id: string;
  adapter_version: string;
  /** ISO 8601 datetime (UTC). */
  ingested_at: string;
  /** SHA-256 hex digest of the raw pre-parse payload. */
  raw_payload_hash: string;
}

export type ResponseStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "SUBMITTED"
  | "ACKNOWLEDGED"
  | "RESOLVED";

export interface NoticeResponse {
  status: ResponseStatus;
  submitted_at?: string;
  response_method?: string;
  response_reference?: string;
}

export interface AuditTrailEntry {
  action: string;
  actor: string;
  /** ISO 8601 datetime (UTC). */
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export type DeliveryStatus =
  | "PENDING"
  | "DELIVERED"
  | "ACKNOWLEDGED"
  | "FAILED";

export type DeliveryChannel =
  | "api"
  | "webhook"
  | "email"
  | "sms"
  | "portal";

export interface DeliveryMetadata {
  status: DeliveryStatus;
  delivered_to?: string;
  delivered_at?: string;
  channel?: DeliveryChannel;
}

/**
 * The complete Patra envelope. Every field is either present or
 * explicitly optional — there are no undefined-by-convention fields.
 */
export interface PatraNotice {
  notice_id: string;
  schema_version: string;
  patra_version: string;

  issuing_agency: IssuingAgency;
  correspondence_domain: CorrespondenceDomain;
  notice_type: NoticeTypeRef;

  recipient: Recipient;

  action_required: ActionRequired;
  urgency: Urgency;
  /** 0-100 computed from urgency + deadline proximity + action + amount. */
  priority_score: number;

  dates: NoticeDates;

  financial?: NoticeFinancial;

  original_document: OriginalDocument;
  ingestion: IngestionMetadata;

  parsed_fields: Record<string, unknown>;
  agency_metadata: Record<string, unknown>;

  payload: PatraPayload;

  response?: NoticeResponse;

  audit_trail: AuditTrailEntry[];
  delivery: DeliveryMetadata;
}
