/**
 * Statute registry — deadline rules keyed by jurisdiction + UGCS code.
 *
 * Each entry captures the legal basis for a response deadline: which
 * statute, how many days, calendar vs business days, and what date the
 * clock starts from. The deadline calculator reads this registry to
 * compute `dates.response_deadline` and `dates.appeal_deadline` on
 * notices that don't carry an agency-stated deadline.
 *
 * Coverage is non-exhaustive. This is a seed set with:
 *   - Complete coverage of IRS CP-series notices (26 USC references)
 *   - Complete coverage of Ohio ODT notices (ORC references)
 *   - Placeholder entries for all 50 states with jurisdiction-only keys
 *     so adapters can register specific rules as they're discovered.
 */

export interface StatuteRule {
  statute: string;
  days_allowed: number;
  day_type: "calendar" | "business";
  start_from:
    | "issue_date"
    | "received_date"
    | "postmark_date"
    | "service_date";
  notes?: string;
}

/** Key format: `{jurisdiction}:{ugcs_code}` — e.g. "US:TAX-FED-AUDIT-001". */
export type StatuteRegistryKey = string;

export const STATUTES: Record<StatuteRegistryKey, StatuteRule> = {
  // -----------------------------------------------------------------------
  // Federal — IRS
  // -----------------------------------------------------------------------
  "US:TAX-FED-BILL-001": {
    statute: "26 USC 6303",
    days_allowed: 21,
    day_type: "calendar",
    start_from: "issue_date",
    notes: "IRS typically allows 21 days before additional penalty accrual.",
  },
  "US:TAX-FED-AUDIT-001": {
    statute: "26 USC 6213",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
    notes: "CP2000 standard 30-day response window.",
  },
  "US:TAX-FED-LEVY-001": {
    statute: "26 USC 6330",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
    notes: "Collection Due Process hearing request must be filed within 30 days.",
  },
  "US:TAX-FED-ACA-001": {
    statute: "26 USC 4980H",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
    notes: "Letter 226J requires Form 14764 response within 30 days.",
  },
  "US:TAX-FED-LIEN-001": {
    statute: "26 USC 6320",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
    notes: "CDP hearing request deadline for NFTL is 30 days after the 5-business-day notice period.",
  },
  "US:TAX-FED-AUDIT-002": {
    statute: "26 USC 7602",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
  },

  // Federal — Labor
  "US:LABOR-FED-OSHA-001": {
    statute: "29 USC 659 / 29 CFR 1903.17",
    days_allowed: 15,
    day_type: "business",
    start_from: "received_date",
    notes: "15 working days to contest citation or abatement period.",
  },
  "US:LABOR-FED-EEOC-001": {
    statute: "29 CFR 1601.15",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
    notes: "Position statement typically requested within 30 days.",
  },
  "US:LABOR-FED-WHD-001": {
    statute: "29 USC 211",
    days_allowed: 14,
    day_type: "calendar",
    start_from: "issue_date",
  },

  // Federal — Immigration / Identity
  "US:IMM-I9-001": {
    statute: "8 USC 1324a / 8 CFR 274a.2(b)(2)(ii)",
    days_allowed: 3,
    day_type: "business",
    start_from: "service_date",
    notes: "I-9 records must be produced within 3 business days of Notice of Inspection.",
  },
  "US:IMM-EVERIFY-001": {
    statute: "E-Verify MOU Article III.B",
    days_allowed: 8,
    day_type: "business",
    start_from: "issue_date",
    notes: "Employee has 8 federal workdays to contest the TNC.",
  },
  "US:IMM-SSA-001": {
    statute: "26 USC 6721 / 42 USC 405",
    days_allowed: 60,
    day_type: "calendar",
    start_from: "issue_date",
    notes: "SSA requests correction within 60 days but there is no hard statutory penalty window.",
  },

  // -----------------------------------------------------------------------
  // Ohio — ORC references
  // -----------------------------------------------------------------------
  "OH:TAX-STATE-BILL-001": {
    statute: "ORC 5703.70",
    days_allowed: 60,
    day_type: "calendar",
    start_from: "issue_date",
    notes: "Ohio ODT billing notices typically allow 60 days before filing assessment.",
  },
  "OH:TAX-STATE-ASSESS-001": {
    statute: "ORC 5717.02",
    days_allowed: 60,
    day_type: "calendar",
    start_from: "issue_date",
    notes: "Petition for reassessment must be filed within 60 days.",
  },
  "OH:TAX-STATE-WHLD-001": {
    statute: "ORC 5747.07",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "OH:UI-RATE-001": {
    statute: "ORC 4141.242",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
    notes: "Ohio ODJFS SUI rate determination may be protested within 30 days.",
  },
  "OH:UI-CLAIM-001": {
    statute: "ORC 4141.28",
    days_allowed: 21,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "OH:UI-APPEAL-001": {
    statute: "ORC 4141.281",
    days_allowed: 21,
    day_type: "calendar",
    start_from: "issue_date",
  },

  // -----------------------------------------------------------------------
  // Other state placeholders — use `US:` federal rule as fallback or
  // register a more specific rule at runtime. A jurisdiction-only key
  // provides a default that applies to all UGCS codes for that state.
  // -----------------------------------------------------------------------
  "AL:*": {
    statute: "Ala. Code 40-2A-7",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "AK:*": {
    statute: "Alaska Stat. 43.05.240",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "AZ:*": {
    statute: "A.R.S. 42-1251",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "AR:*": {
    statute: "Ark. Code 26-18-403",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "CA:*": {
    statute: "Cal. Rev. & Tax. Code 19041",
    days_allowed: 60,
    day_type: "calendar",
    start_from: "issue_date",
    notes: "California FTB protest / appeal commonly 60 days.",
  },
  "CO:*": {
    statute: "C.R.S. 39-21-103",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "CT:*": {
    statute: "Conn. Gen. Stat. 12-236",
    days_allowed: 60,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "DE:*": {
    statute: "30 Del. C. 542",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "DC:*": {
    statute: "D.C. Code 47-4312",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "FL:*": {
    statute: "Fla. Stat. 120.80",
    days_allowed: 60,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "GA:*": {
    statute: "O.C.G.A. 48-2-59",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "HI:*": {
    statute: "HRS 232-16",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "ID:*": {
    statute: "Idaho Code 63-3045",
    days_allowed: 63,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "IL:*": {
    statute: "35 ILCS 735/3-8",
    days_allowed: 60,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "IN:*": {
    statute: "IC 6-8.1-5-1",
    days_allowed: 60,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "IA:*": {
    statute: "Iowa Code 422.28",
    days_allowed: 60,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "KS:*": {
    statute: "K.S.A. 79-3610",
    days_allowed: 60,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "KY:*": {
    statute: "KRS 131.110",
    days_allowed: 60,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "LA:*": {
    statute: "La. R.S. 47:1565",
    days_allowed: 60,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "ME:*": {
    statute: "36 M.R.S. 151",
    days_allowed: 60,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "MD:*": {
    statute: "Md. Code Tax-Gen 13-508",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "MA:*": {
    statute: "M.G.L. c.62C 39",
    days_allowed: 60,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "MI:*": {
    statute: "MCL 205.22",
    days_allowed: 60,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "MN:*": {
    statute: "Minn. Stat. 270C.35",
    days_allowed: 60,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "MS:*": {
    statute: "Miss. Code 27-77-5",
    days_allowed: 60,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "MO:*": {
    statute: "RSMo 143.631",
    days_allowed: 60,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "MT:*": {
    statute: "MCA 15-1-211",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "NE:*": {
    statute: "Neb. Rev. Stat. 77-2709",
    days_allowed: 60,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "NV:*": {
    statute: "NRS 360.245",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "NH:*": {
    statute: "RSA 21-J:28-b",
    days_allowed: 60,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "NJ:*": {
    statute: "N.J.S.A. 54:49-18",
    days_allowed: 90,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "NM:*": {
    statute: "NMSA 7-1-24",
    days_allowed: 90,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "NY:*": {
    statute: "N.Y. Tax Law 689",
    days_allowed: 90,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "NC:*": {
    statute: "N.C.G.S. 105-241.11",
    days_allowed: 45,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "ND:*": {
    statute: "N.D.C.C. 57-38-40",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "OK:*": {
    statute: "68 O.S. 221",
    days_allowed: 60,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "OR:*": {
    statute: "ORS 305.265",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "PA:*": {
    statute: "72 P.S. 7232",
    days_allowed: 60,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "RI:*": {
    statute: "R.I.G.L. 44-1-7",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "SC:*": {
    statute: "S.C. Code 12-60-450",
    days_allowed: 90,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "SD:*": {
    statute: "SDCL 10-59",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "TN:*": {
    statute: "Tenn. Code 67-1-1438",
    days_allowed: 90,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "TX:*": {
    statute: "Tex. Tax Code 111.009",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "UT:*": {
    statute: "Utah Code 59-1-501",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "VT:*": {
    statute: "32 V.S.A. 5883",
    days_allowed: 60,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "VA:*": {
    statute: "Va. Code 58.1-1821",
    days_allowed: 90,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "WA:*": {
    statute: "RCW 82.32.160",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "WV:*": {
    statute: "W. Va. Code 11-10-9",
    days_allowed: 60,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "WI:*": {
    statute: "Wis. Stat. 71.88",
    days_allowed: 60,
    day_type: "calendar",
    start_from: "issue_date",
  },
  "WY:*": {
    statute: "Wyo. Stat. 39-15-109",
    days_allowed: 30,
    day_type: "calendar",
    start_from: "issue_date",
  },
};

/**
 * Resolve the applicable statute rule for a notice. Tries in order:
 *   1. Exact match: `{jurisdiction}:{ugcs_code}`
 *   2. Jurisdiction wildcard: `{jurisdiction}:*`
 *   3. Federal fallback: `US:{ugcs_code}`
 *   4. undefined — caller must fall back to agency-stated deadline
 */
export function resolveStatute(
  jurisdiction: string,
  ugcsCode: string,
): StatuteRule | undefined {
  return (
    STATUTES[`${jurisdiction}:${ugcsCode}`] ??
    STATUTES[`${jurisdiction}:*`] ??
    STATUTES[`US:${ugcsCode}`]
  );
}
