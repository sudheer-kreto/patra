# Getting Started with Patra

This guide walks you through installing Patra, validating your first
notice, and picking the right extension point for your use case.

## Install

```bash
npm install @kreto/patra
```

Node 18+ is required. Patra ships both CommonJS and ESM builds; the
appropriate one is picked up automatically based on your project's
module system.

## Your First Notice

A UGCS notice is a JSON document. The smallest valid one looks like
this:

```json
{
  "notice_id": "00000000-0000-4000-8000-000000000000",
  "schema_version": "1.0.0",
  "patra_version": "1.0.0",
  "issuing_agency": {
    "level": "state",
    "name": "Ohio Department of Taxation",
    "code": "OH-ODT",
    "jurisdiction": "OH"
  },
  "correspondence_domain": "TAXATION_STATE",
  "notice_type": {
    "agency_code": "BL0001",
    "ugcs_code": "TAX-STATE-BILL-001",
    "description": "Billing notice",
    "is_recurring": false
  },
  "recipient": {
    "ein": "31-1234567",
    "business_name": "Example LLC",
    "entity_type": "employer"
  },
  "action_required": "PAY",
  "urgency": "TIME_SENSITIVE",
  "priority_score": 50,
  "dates": {
    "issued": "2026-03-15",
    "received": "2026-03-18T14:22:00Z"
  },
  "original_document": {
    "format": "PDF",
    "storage_url": "https://example.com/notice.pdf",
    "document_hash": "0000000000000000000000000000000000000000000000000000000000000000"
  },
  "ingestion": {
    "tier": "PORTAL_POLL",
    "method": "manual",
    "adapter_id": "manual",
    "adapter_version": "0.0.1",
    "ingested_at": "2026-03-18T14:22:00Z",
    "raw_payload_hash": "0000000000000000000000000000000000000000000000000000000000000000"
  },
  "parsed_fields": {},
  "agency_metadata": {},
  "payload": {
    "type": "STATE_TAX_BILLING",
    "ugcs_code": "TAX-STATE-BILL-001",
    "state_notice_id": "BL0001-EXAMPLE",
    "tax_type": "employer_withholding",
    "tax_period": "2025-Q4",
    "tax_assessed": 1000,
    "penalty": 50,
    "interest": 25,
    "total_amount_due": 1075,
    "pay_by_date": "2026-05-14"
  },
  "audit_trail": [],
  "delivery": { "status": "PENDING" }
}
```

## Validate It

```typescript
import { PatraValidator } from "@kreto/patra";

const validator = new PatraValidator();
const result = validator.validate(notice);

console.log(result.valid);              // true
console.log(result.confidence_score);   // 1.0
```

The validator returns field-level errors if anything's wrong. Errors
have a severity — `"error"` is blocking, `"warning"` is informational
(a valid notice can still have warnings).

## Compute Deadlines

```typescript
import { deadlineCalculator } from "@kreto/patra";

const result = deadlineCalculator.computeFromRegistry({
  jurisdiction: "OH",
  ugcsCode: "TAX-STATE-BILL-001",
  issuedDate: "2026-03-15",
  receivedDate: "2026-03-18T14:22:00Z",
});

console.log(result?.deadline); // "2026-05-14"
```

If a statute isn't registered for that jurisdiction + UGCS code pair,
`computeFromRegistry` returns `undefined`. You can fall back to
`compute()` with explicit days/day-type/start-from if the adapter
already knows the deadline rule.

## Next Steps

- **Building an adapter** — see [adapters.md](adapters.md).
- **Full notice taxonomy** — see [notice-types.md](notice-types.md).
- **Schema reference** — see [../SCHEMA.md](../SCHEMA.md).
