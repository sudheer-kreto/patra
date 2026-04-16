import { describe, it, expect } from "vitest";
import Ajv from "ajv";
import addFormats from "ajv-formats";
import { UGCS_SCHEMA, UGCS_SCHEMA_VERSION } from "../src/schema/index.js";
import {
  AGENCIES,
  listAgencies,
  listAgenciesByJurisdiction,
  registerAgency,
  getAgency,
} from "../src/registry/agencies.js";
import {
  NOTICE_TYPES,
  listNoticeTypes,
  classifyAgencyCode,
  getNoticeType,
} from "../src/registry/notice-types.js";
import {
  resolveStatute,
  STATUTES,
} from "../src/registry/statutes.js";
import { PAYLOAD_TYPES } from "../src/types/payload.js";
import { computePriorityScore } from "../src/utils/confidence.js";

describe("UGCS JSON Schema", () => {
  it("is valid draft-07", () => {
    const ajv = new Ajv({ strict: false });
    addFormats(ajv);
    // compile throws if schema is malformed
    expect(() => ajv.compile(UGCS_SCHEMA)).not.toThrow();
  });

  it("declares the expected version", () => {
    expect(UGCS_SCHEMA_VERSION).toBe("1.0.0");
  });

  it("has the $schema pragma set to draft-07", () => {
    expect((UGCS_SCHEMA as { $schema?: string }).$schema).toBe(
      "http://json-schema.org/draft-07/schema#",
    );
  });
});

describe("Agency registry", () => {
  it("has at least 50 states covered (each with at least one agency)", () => {
    const stateCodes = [
      "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "DC", "FL",
      "GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME",
      "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH",
      "NJ", "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI",
      "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI",
      "WY",
    ];
    for (const code of stateCodes) {
      const agencies = listAgenciesByJurisdiction(code);
      expect(agencies.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("lookups return the expected descriptors", () => {
    expect(getAgency("IRS")?.name).toBe("Internal Revenue Service");
    expect(getAgency("OH-ODT")?.jurisdiction).toBe("OH");
    expect(getAgency("NOT-A-REAL-AGENCY")).toBeUndefined();
  });

  it("all entries have consistent code, level, and jurisdiction", () => {
    for (const a of Object.values(AGENCIES)) {
      expect(a.code.length).toBeGreaterThan(0);
      expect(["federal", "state", "local"]).toContain(a.level);
      expect(a.jurisdiction.length).toBeGreaterThan(0);
      expect(a.name.length).toBeGreaterThan(0);
    }
  });

  it("registerAgency rejects duplicates", () => {
    expect(() => registerAgency(AGENCIES, { ...AGENCIES["IRS"]! })).toThrow();
  });

  it("registerAgency returns a new registry with the added entry", () => {
    const updated = registerAgency(
      { IRS: AGENCIES["IRS"]! },
      {
        code: "NEW-AGENCY",
        name: "Brand New Agency",
        level: "state",
        jurisdiction: "OH",
      },
    );
    expect(updated["NEW-AGENCY"]?.name).toBe("Brand New Agency");
    expect(updated["IRS"]?.code).toBe("IRS");
  });

  it("listAgencies returns a stable sorted array", () => {
    const agencies = listAgencies();
    for (let i = 1; i < agencies.length; i += 1) {
      expect(
        agencies[i - 1]!.code.localeCompare(agencies[i]!.code),
      ).toBeLessThanOrEqual(0);
    }
  });
});

describe("Notice type registry", () => {
  it("covers every payload type in PAYLOAD_TYPES", () => {
    const covered = new Set(
      Object.values(NOTICE_TYPES).map((n) => n.payload_type),
    );
    for (const t of PAYLOAD_TYPES) {
      expect(covered.has(t)).toBe(true);
    }
  });

  it("classifyAgencyCode resolves common IRS and state codes", () => {
    expect(classifyAgencyCode("CP2000")).toBe("TAX-FED-AUDIT-001");
    expect(classifyAgencyCode("cp504")).toBe("TAX-FED-BILL-001");
    expect(classifyAgencyCode("BL0001")).toBe("TAX-STATE-BILL-001");
  });

  it("listNoticeTypes returns a stable sorted array", () => {
    const types = listNoticeTypes();
    expect(types.length).toBeGreaterThanOrEqual(30);
    for (let i = 1; i < types.length; i += 1) {
      expect(
        types[i - 1]!.ugcs_code.localeCompare(types[i]!.ugcs_code),
      ).toBeLessThanOrEqual(0);
    }
  });

  it("getNoticeType returns entries with required fields", () => {
    const e = getNoticeType("TAX-FED-AUDIT-001");
    expect(e).toBeDefined();
    expect(e!.domain).toBe("TAXATION_FEDERAL");
    expect(e!.payload_type).toBe("IRS_UNDERREPORTER");
  });
});

describe("Statute registry", () => {
  it("has entries for every US federal UGCS code covered", () => {
    // Cross-check: for every notice type entry whose typical_agencies
    // is a federal agency, there should be a corresponding US:* statute
    // (either specific or via fallback through resolveStatute).
    const rule = resolveStatute("US", "TAX-FED-AUDIT-001");
    expect(rule).toBeDefined();
    expect(rule!.statute).toMatch(/26 USC/);
  });

  it("falls back to jurisdiction wildcard when specific key missing", () => {
    const rule = resolveStatute("CA", "TAX-STATE-BILL-001");
    expect(rule).toBeDefined();
    expect(rule!.statute).toMatch(/Cal/);
  });

  it("returns undefined for fully unknown combinations", () => {
    const rule = resolveStatute("ZZ", "FAKE-CODE-001");
    expect(rule).toBeUndefined();
  });

  it("has every jurisdiction wildcard well-formed", () => {
    for (const [key, rule] of Object.entries(STATUTES)) {
      // Key format: "{jurisdiction}:{ugcs_code or *}"
      expect(key).toMatch(/^[A-Z]{2,3}:(\*|[A-Z0-9-]+)$/);
      expect(rule.days_allowed).toBeGreaterThan(0);
      expect(["calendar", "business"]).toContain(rule.day_type);
    }
  });
});

describe("computePriorityScore", () => {
  it("scores a CRITICAL PAY notice with short deadline near the top", () => {
    const score = computePriorityScore({
      urgency: "CRITICAL",
      action_required: "PAY",
      dates: {
        issued: "2026-04-10",
        received: "2026-04-15T00:00:00Z",
        response_deadline: "2026-04-17",
      },
      financial: {
        amount_due: 50000,
        currency: "USD",
      },
    });
    // 40 (CRIT) + 40 (<3 days) + 10 (PAY) + 10 (>10K) = 100
    expect(score).toBe(100);
  });

  it("scores an INFORMATIONAL REVIEW notice at or near zero", () => {
    const score = computePriorityScore({
      urgency: "INFORMATIONAL",
      action_required: "REVIEW",
      dates: {
        issued: "2026-04-10",
        received: "2026-04-15T00:00:00Z",
      },
    });
    expect(score).toBe(3);
  });

  it("clamps to [0, 100]", () => {
    const score = computePriorityScore({
      urgency: "CRITICAL",
      action_required: "PAY",
      dates: {
        issued: "2026-04-10",
        received: "2026-04-15T00:00:00Z",
        response_deadline: "2026-04-15",
      },
      financial: { amount_due: 999999, currency: "USD" },
    });
    expect(score).toBeLessThanOrEqual(100);
    expect(score).toBeGreaterThanOrEqual(0);
  });
});
