/**
 * UGCS JSON Schema — canonical TypeScript source.
 *
 * This constant is the authoritative schema. A companion file at
 * `src/schema/ugcs.schema.json` is generated from this const by the
 * `prepack` script so non-JavaScript consumers can grab the raw JSON.
 *
 * Do not edit the generated .json file directly. Edit this file and
 * re-run `npm run schema:emit` to regenerate.
 */

export const UGCS_SCHEMA_JSON = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: "https://patra.kreto.ai/schemas/ugcs/v1.0.0/ugcs.schema.json",
  title: "Universal Government Correspondence Schema (UGCS)",
  description:
    "The open standard for normalizing government notices into a single structured format.",
  type: "object",
  required: [
    "notice_id",
    "schema_version",
    "patra_version",
    "issuing_agency",
    "correspondence_domain",
    "notice_type",
    "recipient",
    "action_required",
    "urgency",
    "priority_score",
    "dates",
    "original_document",
    "ingestion",
    "parsed_fields",
    "agency_metadata",
    "payload",
    "audit_trail",
    "delivery",
  ],
  properties: {
    notice_id: {
      type: "string",
      description: "UUID assigned by Patra.",
      pattern:
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$",
    },
    schema_version: {
      type: "string",
      description: "UGCS schema version this notice conforms to.",
      pattern: "^\\d+\\.\\d+\\.\\d+$",
    },
    patra_version: {
      type: "string",
      description: "Version of the Patra library that produced this envelope.",
      pattern: "^\\d+\\.\\d+\\.\\d+$",
    },
    issuing_agency: {
      type: "object",
      required: ["level", "name", "code", "jurisdiction"],
      properties: {
        level: { type: "string", enum: ["federal", "state", "local"] },
        name: { type: "string", minLength: 1 },
        code: { type: "string", minLength: 1 },
        jurisdiction: { type: "string", minLength: 1 },
        division: { type: "string" },
        parent_agency_code: { type: "string" },
      },
      additionalProperties: false,
    },
    correspondence_domain: {
      type: "string",
      enum: [
        "UNEMPLOYMENT_INSURANCE",
        "TAXATION_FEDERAL",
        "TAXATION_STATE",
        "TAXATION_LOCAL",
        "WORKERS_COMPENSATION",
        "PAID_FAMILY_LEAVE",
        "STATE_DISABILITY",
        "WAGE_AND_HOUR",
        "OCCUPATIONAL_SAFETY",
        "EMPLOYMENT_VERIFICATION",
        "EQUAL_EMPLOYMENT",
        "ACA_HEALTHCARE",
        "ENTITY_COMPLIANCE",
        "LICENSING",
        "GENERIC",
      ],
    },
    notice_type: {
      type: "object",
      required: ["agency_code", "ugcs_code", "description", "is_recurring"],
      properties: {
        agency_code: { type: "string", minLength: 1 },
        ugcs_code: { type: "string", minLength: 1 },
        description: { type: "string", minLength: 1 },
        is_recurring: { type: "boolean" },
      },
      additionalProperties: false,
    },
    recipient: {
      type: "object",
      required: ["entity_type"],
      properties: {
        ein: {
          type: "string",
          pattern: "^\\d{2}-\\d{7}$",
          description: "Federal EIN in XX-XXXXXXX format.",
        },
        ssn_hash: {
          type: "string",
          pattern: "^[a-f0-9]{64}$",
          description: "SHA-256 hex digest of SSN. NEVER raw SSN.",
        },
        state_id: { type: "string" },
        business_name: { type: "string" },
        individual_name: { type: "string" },
        entity_type: {
          type: "string",
          enum: [
            "employer",
            "individual",
            "business",
            "nonprofit",
            "government",
          ],
        },
        managed_by: {
          type: "object",
          required: ["type"],
          properties: {
            type: {
              type: "string",
              enum: ["cpa", "peo", "tpa", "payroll_bureau", "self"],
            },
            firm_id: { type: "string" },
            firm_name: { type: "string" },
            firm_ein: { type: "string", pattern: "^\\d{2}-\\d{7}$" },
          },
          additionalProperties: false,
        },
        parent_entity_ein: { type: "string", pattern: "^\\d{2}-\\d{7}$" },
      },
      additionalProperties: false,
    },
    action_required: {
      type: "string",
      enum: [
        "NONE",
        "REVIEW",
        "RESPOND",
        "PAY",
        "APPEAR",
        "FILE",
        "APPEAL",
        "PROVIDE_DOCS",
        "CORRECT",
      ],
    },
    urgency: {
      type: "string",
      enum: ["ROUTINE", "TIME_SENSITIVE", "CRITICAL", "INFORMATIONAL"],
    },
    priority_score: {
      type: "number",
      minimum: 0,
      maximum: 100,
    },
    dates: {
      type: "object",
      required: ["issued", "received"],
      properties: {
        issued: { type: "string", format: "date" },
        received: { type: "string", format: "date-time" },
        response_deadline: { type: "string", format: "date" },
        appeal_deadline: { type: "string", format: "date" },
        effective_if_no_response: { type: "string", format: "date" },
        tax_period_start: { type: "string", format: "date" },
        tax_period_end: { type: "string", format: "date" },
        deadline_basis: {
          type: "object",
          required: [
            "statute",
            "days_allowed",
            "day_type",
            "start_from",
            "computed_by",
          ],
          properties: {
            statute: { type: "string", minLength: 1 },
            days_allowed: { type: "integer", minimum: 0 },
            day_type: { type: "string", enum: ["calendar", "business"] },
            start_from: {
              type: "string",
              enum: [
                "issue_date",
                "received_date",
                "postmark_date",
                "service_date",
              ],
            },
            computed_by: {
              type: "string",
              enum: ["patra_calculator", "agency_stated", "manual"],
            },
          },
          additionalProperties: false,
        },
      },
      additionalProperties: false,
    },
    financial: {
      type: "object",
      required: ["currency"],
      properties: {
        amount_due: { type: "number" },
        penalty_amount: { type: "number" },
        interest_amount: { type: "number" },
        tax_assessed: { type: "number" },
        credit_amount: { type: "number" },
        currency: { type: "string", enum: ["USD"] },
        tax_period: { type: "string" },
        account_balance: { type: "number" },
      },
      additionalProperties: false,
    },
    original_document: {
      type: "object",
      required: ["format", "storage_url", "document_hash"],
      properties: {
        format: {
          type: "string",
          enum: ["PDF", "SIDES_XML", "HTML", "IMAGE", "EMAIL", "PAPER_SCAN"],
        },
        storage_url: { type: "string", format: "uri" },
        document_hash: { type: "string", pattern: "^[a-f0-9]{64}$" },
        ocr_confidence: { type: "number", minimum: 0, maximum: 1 },
        page_count: { type: "integer", minimum: 1 },
      },
      additionalProperties: false,
    },
    ingestion: {
      type: "object",
      required: [
        "tier",
        "method",
        "adapter_id",
        "adapter_version",
        "ingested_at",
        "raw_payload_hash",
      ],
      properties: {
        tier: {
          type: "string",
          enum: ["DIRECT_API", "PORTAL_POLL", "MAIL_SCAN", "EMAIL", "MANUAL"],
        },
        method: { type: "string", minLength: 1 },
        adapter_id: { type: "string", minLength: 1 },
        adapter_version: { type: "string", minLength: 1 },
        ingested_at: { type: "string", format: "date-time" },
        raw_payload_hash: { type: "string", pattern: "^[a-f0-9]{64}$" },
      },
      additionalProperties: false,
    },
    parsed_fields: {
      type: "object",
      description: "Agency-extracted structured data produced by the parser.",
    },
    agency_metadata: {
      type: "object",
      description:
        "Agency-specific metadata that doesn't fit the universal envelope.",
    },
    payload: {
      type: "object",
      required: ["type", "ugcs_code"],
      properties: {
        type: { type: "string" },
        ugcs_code: { type: "string" },
      },
    },
    response: {
      type: "object",
      required: ["status"],
      properties: {
        status: {
          type: "string",
          enum: [
            "PENDING",
            "IN_PROGRESS",
            "SUBMITTED",
            "ACKNOWLEDGED",
            "RESOLVED",
          ],
        },
        submitted_at: { type: "string", format: "date-time" },
        response_method: { type: "string" },
        response_reference: { type: "string" },
      },
      additionalProperties: false,
    },
    audit_trail: {
      type: "array",
      items: {
        type: "object",
        required: ["action", "actor", "timestamp"],
        properties: {
          action: { type: "string", minLength: 1 },
          actor: { type: "string", minLength: 1 },
          timestamp: { type: "string", format: "date-time" },
          metadata: { type: "object" },
        },
        additionalProperties: false,
      },
    },
    delivery: {
      type: "object",
      required: ["status"],
      properties: {
        status: {
          type: "string",
          enum: ["PENDING", "DELIVERED", "ACKNOWLEDGED", "FAILED"],
        },
        delivered_to: { type: "string" },
        delivered_at: { type: "string", format: "date-time" },
        channel: {
          type: "string",
          enum: ["api", "webhook", "email", "sms", "portal"],
        },
      },
      additionalProperties: false,
    },
  },
  additionalProperties: false,
} as const;
