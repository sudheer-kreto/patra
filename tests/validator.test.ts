import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { PatraValidator } from "../src/validator/index.js";
import type { PatraNotice } from "../src/types/notice.js";

const fixturesDir = join(__dirname, "fixtures");

function loadFixture(name: string): PatraNotice {
  const raw = readFileSync(join(fixturesDir, name), "utf-8");
  return JSON.parse(raw) as PatraNotice;
}

describe("PatraValidator — fixtures", () => {
  const validator = new PatraValidator();
  const fixtures = readdirSync(fixturesDir).filter((f) => f.endsWith(".json"));

  it("finds at least 10 fixtures", () => {
    expect(fixtures.length).toBeGreaterThanOrEqual(10);
  });

  for (const name of fixtures) {
    it(`validates ${name}`, () => {
      const notice = loadFixture(name);
      const result = validator.validate(notice);
      if (!result.valid) {
        // Help the author debug: surface the first 5 errors.
        const preview = result.errors.slice(0, 5);
        throw new Error(
          `Fixture ${name} failed validation:\n${JSON.stringify(preview, null, 2)}`,
        );
      }
      expect(result.valid).toBe(true);
      expect(result.confidence_score).toBeGreaterThan(0.9);
    });
  }
});

describe("PatraValidator — semantic checks", () => {
  const validator = new PatraValidator();

  it("rejects a notice with mismatched payload.ugcs_code", () => {
    const notice = loadFixture("irs-cp2000.json");
    const bad = {
      ...notice,
      payload: { ...notice.payload, ugcs_code: "UI-RATE-001" as const },
    };
    const result = validator.validate(bad);
    expect(result.valid).toBe(false);
    expect(
      result.errors.some((e) => e.field === "payload.ugcs_code"),
    ).toBe(true);
  });

  it("rejects a notice with unknown payload.type", () => {
    const notice = loadFixture("irs-cp2000.json");
    const bad = {
      ...notice,
      payload: { ...notice.payload, type: "NOT_A_REAL_TYPE" as const },
    };
    const result = validator.validate(bad);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.field === "payload.type")).toBe(true);
  });

  it("warns when agency is not in the registry", () => {
    const notice = loadFixture("irs-cp2000.json");
    const bad = {
      ...notice,
      issuing_agency: {
        ...notice.issuing_agency,
        code: "XX-UNREGISTERED",
      },
    };
    const result = validator.validate(bad);
    // Should still be valid (only a warning)
    expect(result.valid).toBe(true);
    expect(
      result.errors.some(
        (e) => e.field === "issuing_agency.code" && e.severity === "warning",
      ),
    ).toBe(true);
  });

  it("rejects a notice with priority_score out of range", () => {
    const notice = loadFixture("irs-cp2000.json");
    const bad = { ...notice, priority_score: 150 };
    const result = validator.validate(bad);
    expect(result.valid).toBe(false);
  });

  it("rejects missing required envelope fields", () => {
    const notice = loadFixture("irs-cp2000.json") as Partial<PatraNotice>;
    const bad = { ...notice };
    delete bad.notice_id;
    const result = validator.validate(bad);
    expect(result.valid).toBe(false);
  });

  it("rejects a non-UUID notice_id", () => {
    const notice = loadFixture("irs-cp2000.json");
    const bad = { ...notice, notice_id: "not-a-uuid" };
    const result = validator.validate(bad);
    expect(result.valid).toBe(false);
  });

  it("rejects a malformed EIN", () => {
    const notice = loadFixture("ohio-odt-bl0001.json");
    const bad = {
      ...notice,
      recipient: { ...notice.recipient, ein: "311234567" }, // missing hyphen
    };
    const result = validator.validate(bad);
    expect(result.valid).toBe(false);
  });

  it("rejects a raw (non-hashed) SSN in ssn_hash", () => {
    const notice = loadFixture("irs-cp2000.json");
    const bad = {
      ...notice,
      recipient: { ...notice.recipient, ssn_hash: "123-45-6789" },
    };
    const result = validator.validate(bad);
    expect(result.valid).toBe(false);
  });
});
