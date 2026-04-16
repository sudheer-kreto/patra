# UGCS Schema Reference

Version: `1.0.0`  (draft-07 JSON Schema)

This is the authoritative field reference for the Universal Government
Correspondence Schema. The canonical source is the JSON Schema at
[src/schema/ugcs.schema.json](src/schema/ugcs.schema.json). The
TypeScript types in [src/types/](src/types/) are hand-maintained to
match; drift is caught by the test suite's fixture-validation runs.

## Envelope (Layer 1)

Every UGCS notice has these fields. None of them depend on the
notice type.

### Identity

| Field            | Type   | Required | Description |
| ---------------- | ------ | :------: | ----------- |
| `notice_id`      | UUID   | yes      | Patra-assigned identifier. |
| `schema_version` | string | yes      | UGCS schema version (e.g. `"1.0.0"`). |
| `patra_version`  | string | yes      | Library version that produced the envelope. |

### Issuing Agency

```typescript
issuing_agency: {
  level: "federal" | "state" | "local";
  name: string;
  code: string;            // e.g. "OH-ODT" — see registry/agencies.ts
  jurisdiction: string;    // "OH", "US", "NYC", ...
  division?: string;
  parent_agency_code?: string;
}
```

### Correspondence Domain

A top-level bucket. One of:

```
UNEMPLOYMENT_INSURANCE
TAXATION_FEDERAL
TAXATION_STATE
TAXATION_LOCAL
WORKERS_COMPENSATION
PAID_FAMILY_LEAVE
STATE_DISABILITY
WAGE_AND_HOUR
OCCUPATIONAL_SAFETY
EMPLOYMENT_VERIFICATION
EQUAL_EMPLOYMENT
ACA_HEALTHCARE
ENTITY_COMPLIANCE
LICENSING
GENERIC
```

### Notice Type

```typescript
notice_type: {
  agency_code: string;     // agency's own code, e.g. "CP2000"
  ugcs_code: string;       // universal code, e.g. "TAX-FED-AUDIT-001"
  description: string;
  is_recurring: boolean;
}
```

The `ugcs_code` must match `payload.ugcs_code`. The validator rejects
mismatches.

### Recipient

```typescript
recipient: {
  ein?: string;            // "XX-XXXXXXX" pattern
  ssn_hash?: string;       // SHA-256 hex digest — NEVER raw SSN
  state_id?: string;
  business_name?: string;
  individual_name?: string;
  entity_type: "employer" | "individual" | "business" | "nonprofit" | "government";
  managed_by?: {
    type: "cpa" | "peo" | "tpa" | "payroll_bureau" | "self";
    firm_id?: string;
    firm_name?: string;
    firm_ein?: string;
  };
  parent_entity_ein?: string;
}
```

**PII rule:** Patra never stores raw SSNs. The `ssn_hash` field must
be exactly 64 hex characters (SHA-256). The validator rejects
anything else.

### Action and Urgency

| Field             | Type              | Description |
| ----------------- | ----------------- | ----------- |
| `action_required` | ActionRequired    | What the recipient must do. |
| `urgency`         | Urgency           | How soon. |
| `priority_score`  | number (0–100)    | Computed — see README §Confidence Scoring. |

```
action_required: NONE | REVIEW | RESPOND | PAY | APPEAR | FILE |
                 APPEAL | PROVIDE_DOCS | CORRECT

urgency: ROUTINE | TIME_SENSITIVE | CRITICAL | INFORMATIONAL
```

### Dates

```typescript
dates: {
  issued: string;                     // YYYY-MM-DD
  received: string;                   // ISO 8601 datetime
  response_deadline?: string;         // YYYY-MM-DD
  appeal_deadline?: string;
  effective_if_no_response?: string;
  tax_period_start?: string;
  tax_period_end?: string;
  deadline_basis?: {
    statute: string;                  // e.g. "ORC 5703.70"
    days_allowed: number;
    day_type: "calendar" | "business";
    start_from: "issue_date" | "received_date" | "postmark_date" | "service_date";
    computed_by: "patra_calculator" | "agency_stated" | "manual";
  };
}
```

If `deadline_basis` is set, at least one of `response_deadline` or
`appeal_deadline` must also be set.

### Financial

```typescript
financial?: {
  amount_due?: number;
  penalty_amount?: number;
  interest_amount?: number;
  tax_assessed?: number;
  credit_amount?: number;
  currency: "USD";
  tax_period?: string;                // "2025-Q4" | "2025" | "2025-03"
  account_balance?: number;
}
```

Only `currency` is required when the `financial` object is present.

### Original Document

```typescript
original_document: {
  format: "PDF" | "SIDES_XML" | "HTML" | "IMAGE" | "EMAIL" | "PAPER_SCAN";
  storage_url: string;                // S3 or equivalent
  document_hash: string;              // SHA-256 hex
  ocr_confidence?: number;            // 0.0–1.0
  page_count?: number;
}
```

### Ingestion

```typescript
ingestion: {
  tier: "DIRECT_API" | "PORTAL_POLL" | "MAIL_SCAN" | "EMAIL" | "MANUAL";
  method: string;                     // free-form adapter-specific tag
  adapter_id: string;
  adapter_version: string;
  ingested_at: string;                // ISO 8601 datetime
  raw_payload_hash: string;           // SHA-256 of pre-parse bytes
}
```

### Parsed Fields and Agency Metadata

Two open-set objects:

- `parsed_fields` — the normalized output of the agency parser. Keys
  are adapter-chosen; this is where adapters surface structured fields
  that don't fit the envelope.
- `agency_metadata` — anything agency-specific that isn't part of the
  normalized payload but might be useful downstream (reference IDs,
  office codes, batch numbers).

### Payload

See [payload.ts](src/types/payload.ts) for the full discriminated
union. Every payload has `type` (the discriminator) and `ugcs_code`
(must match `notice_type.ugcs_code`).

### Response, Audit Trail, Delivery

```typescript
response?: {
  status: "PENDING" | "IN_PROGRESS" | "SUBMITTED" | "ACKNOWLEDGED" | "RESOLVED";
  submitted_at?: string;
  response_method?: string;
  response_reference?: string;
}

audit_trail: Array<{
  action: string;
  actor: string;
  timestamp: string;                  // ISO 8601 datetime
  metadata?: Record<string, unknown>;
}>

delivery: {
  status: "PENDING" | "DELIVERED" | "ACKNOWLEDGED" | "FAILED";
  delivered_to?: string;
  delivered_at?: string;
  channel?: "api" | "webhook" | "email" | "sms" | "portal";
}
```

The `audit_trail` is **append-only**. Consumers should never mutate
existing entries; they only add new ones.

## Payload (Layer 2)

Each payload interface covers the fields that appear on that specific
notice type. See [src/types/payload.ts](src/types/payload.ts) for the
full definitions. Every payload's `ugcs_code` is a literal string
type, which gives you exhaustiveness checking via the discriminated
union.

### Example — SUI rate notice

```typescript
interface SuiRateNoticePayload {
  type: "SUI_RATE_NOTICE";
  ugcs_code: "UI-RATE-001";
  new_rate: number;                   // decimal — 0.027 = 2.7%
  previous_rate: number;
  effective_year: number;
  taxable_wage_base: number;
  reserve_balance: number;
  reserve_ratio: number;
  benefit_charges: number;
  taxable_payroll: number;
  rate_class?: string;
  surcharges?: Array<{
    name: string;
    rate: number;
  }>;
  protest_deadline: string;           // YYYY-MM-DD
  protest_procedure?: string;
}
```

### Example — IRS CP2000

```typescript
interface IrsUnderreporterPayload {
  type: "IRS_UNDERREPORTER";
  ugcs_code: "TAX-FED-AUDIT-001";
  notice_number: "CP2000";
  tax_year: number;
  proposed_changes: Array<{
    income_type: string;
    payer_name: string;
    amount_reported_by_payer: number;
    amount_on_return: number;
    discrepancy: number;
  }>;
  proposed_tax_change: number;
  proposed_penalty: number;
  proposed_interest: number;
  total_amount_due: number;
  agree_options: string[];
  disagree_options: string[];
  response_deadline: string;
}
```

## Validation

`PatraValidator.validate(input)` runs two layers of checks:

1. **JSON Schema** via Ajv — field types, enums, required fields,
   regex patterns (UUID, EIN, SHA-256 hex).
2. **Semantic checks** — payload/notice_type code consistency, agency
   registry membership, domain consistency, priority score range.

Returns:

```typescript
{
  valid: boolean;
  errors: Array<{
    field: string;
    message: string;
    severity: "error" | "warning";
  }>;
  confidence_score: number;           // 0.0–1.0
}
```

A notice with only warnings is still `valid: true`. Warnings surface
things like unknown agency codes that an adapter may legitimately
register at runtime.
