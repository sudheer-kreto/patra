# Building a Patra Adapter

An **adapter** turns agency-specific data into a UGCS-shaped
`PatraNotice`. A good adapter handles one agency (or one family of
notices from one agency) and does one thing well.

## Adapter naming

Publish adapters under your own scope. Kreto's convention is
`@kreto/patra-{agency}`, e.g. `@kreto/patra-ohio`, `@kreto/patra-irs`.
You're free to use whatever scope you like; Patra doesn't gate the
ecosystem.

## Minimum adapter

Every adapter extends `BaseSchemaMapper`. The base class handles:

- UUID generation (`notice_id`)
- Priority-score computation (`priority_score`)
- Schema version pinning (`schema_version`, `patra_version`)
- Validator invocation
- Result wrapping (`MapperResult`)

You implement `map(input)`.

```typescript
import {
  BaseSchemaMapper,
  type MapperContext,
  type MapperResult,
  type StateTaxBillingPayload,
} from "@kreto/patra";

interface OdtRawInput {
  noticeNumber: string;
  employerEin: string;
  taxPeriodStart: string;
  taxPeriodEnd: string;
  taxAssessed: number;
  penalty: number;
  interest: number;
  total: number;
  issuedDate: string;
  receivedDate: string;
  payByDate: string;
  sourceUrl: string;
  documentHash: string;
  rawPayloadHash: string;
}

export class OhioOdtBillingMapper extends BaseSchemaMapper<OdtRawInput> {
  constructor() {
    super({
      adapter_id: "ohio-odt",
      adapter_version: "1.0.0",
      patra_version: "1.0.0",
    } satisfies MapperContext);
  }

  map(input: OdtRawInput): MapperResult {
    const payload: StateTaxBillingPayload = {
      type: "STATE_TAX_BILLING",
      ugcs_code: "TAX-STATE-BILL-001",
      state_notice_id: input.noticeNumber,
      tax_type: "employer_withholding",
      tax_period: `${input.taxPeriodStart}..${input.taxPeriodEnd}`,
      tax_assessed: input.taxAssessed,
      penalty: input.penalty,
      interest: input.interest,
      total_amount_due: input.total,
      pay_by_date: input.payByDate,
    };

    const notice = this.buildNotice({
      issuing_agency: {
        level: "state",
        name: "Ohio Department of Taxation",
        code: "OH-ODT",
        jurisdiction: "OH",
      },
      correspondence_domain: "TAXATION_STATE",
      notice_type: {
        agency_code: "BL0001",
        ugcs_code: "TAX-STATE-BILL-001",
        description: "Ohio ODT billing notice",
        is_recurring: false,
      },
      recipient: {
        ein: input.employerEin,
        entity_type: "employer",
      },
      action_required: "PAY",
      urgency: "TIME_SENSITIVE",
      dates: {
        issued: input.issuedDate,
        received: input.receivedDate,
        response_deadline: input.payByDate,
        tax_period_start: input.taxPeriodStart,
        tax_period_end: input.taxPeriodEnd,
      },
      financial: {
        tax_assessed: input.taxAssessed,
        penalty_amount: input.penalty,
        interest_amount: input.interest,
        amount_due: input.total,
        currency: "USD",
      },
      original_document: {
        format: "PDF",
        storage_url: input.sourceUrl,
        document_hash: input.documentHash,
      },
      ingestion: {
        tier: "PORTAL_POLL",
        method: "ohtax_eservices_authenticated",
        adapter_id: this.context.adapter_id,
        adapter_version: this.context.adapter_version,
        ingested_at: new Date().toISOString(),
        raw_payload_hash: input.rawPayloadHash,
      },
      parsed_fields: {},
      agency_metadata: {},
      payload,
      audit_trail: [
        {
          action: "ingested",
          actor: `adapter:${this.context.adapter_id}@${this.context.adapter_version}`,
          timestamp: new Date().toISOString(),
        },
      ],
      delivery: { status: "PENDING" },
    });

    return this.finalize(notice);
  }
}
```

## Registering New Agencies

If your adapter covers an agency Patra doesn't know about, register
it at runtime:

```typescript
import { AGENCIES, registerAgency } from "@kreto/patra";

const updatedRegistry = registerAgency(AGENCIES, {
  code: "CITY-DEPT-OF-WHATEVER",
  name: "City Department of Whatever",
  level: "local",
  jurisdiction: "CHICAGO",
});
```

`registerAgency` throws on duplicate codes. To avoid the throw in
"idempotent" adapter setup, check first:

```typescript
if (!AGENCIES["CITY-DEPT-OF-WHATEVER"]) {
  registerAgency(AGENCIES, { /* ... */ });
}
```

For long-term stability, open a PR to add the agency to the
upstream registry instead.

## Registering Notice Types

If your adapter needs a notice type Patra doesn't have, open a PR to
add it. Fork-local types work short-term but break interop — the
whole point of UGCS is shared codes.

When proposing a new notice type, include:

1. **UGCS code** following the existing naming convention
   (`{DOMAIN}-{SUBDOMAIN}-{NNN}`).
2. **Payload interface** in `src/types/payload.ts` with real fields
   from the actual notice.
3. **Registry entry** in `src/registry/notice-types.ts`.
4. **Statute entry** if there's a standard deadline rule.
5. **Fixture file** in `tests/fixtures/`.

See [CONTRIBUTING.md](../CONTRIBUTING.md) for the full contribution
flow.

## Error Handling

An adapter's `map()` should throw on unrecoverable parse errors. The
validator catches most structural issues, but it can't tell you that
the agency renamed a field. That's on the adapter.

When in doubt, emit a `GENERIC_NOTICE` payload with
`requires_human_review: true` and a clear `reason_for_fallback`. The
consumer can route it to manual triage.

## Testing an Adapter

Every adapter should have:

1. **Unit tests** — pure-function mapping with table-driven inputs.
2. **Fixture tests** — run the adapter against a saved raw payload
   and diff the output against a golden UGCS notice.
3. **Validation** — the output of every `map()` call should pass
   `PatraValidator.validate()`.

## Publishing

Adapters are independent npm packages. Minimum `package.json`:

```json
{
  "name": "@your-org/patra-agency-x",
  "version": "1.0.0",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "peerDependencies": {
    "@kreto/patra": "^1.0.0"
  }
}
```

Use `peerDependencies` so consumers control the `@kreto/patra`
version. If you pin it in `dependencies` you'll cause duplicate-copy
issues when multiple adapters are installed.
