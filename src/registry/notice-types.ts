import type { CorrespondenceDomain } from "../types/domains.js";
import type { PayloadType } from "../types/payload.js";

/**
 * Notice-type registry.
 *
 * Every entry describes:
 *   - ugcs_code:   the universal stable identifier
 *   - payload_type: the discriminator tag on PatraPayload
 *   - domain:      which correspondence domain this notice belongs to
 *   - typical_agencies: the agencies that most commonly issue this kind
 *   - agency_codes: known agency form/notice numbers that map to this
 *                   UGCS code (used by adapters for classification)
 *
 * The agency_codes field is NOT exhaustive. Adapters are expected to
 * register additional codes they encounter. This is a seed list with
 * the most common codes across major agencies.
 */

export interface NoticeTypeEntry {
  ugcs_code: string;
  payload_type: PayloadType;
  domain: CorrespondenceDomain;
  description: string;
  typical_agencies: string[];
  agency_codes: string[];
  is_recurring: boolean;
  typical_action: string;
}

export const NOTICE_TYPES: Record<string, NoticeTypeEntry> = {
  // -----------------------------------------------------------------------
  // UNEMPLOYMENT INSURANCE
  // -----------------------------------------------------------------------
  "UI-RATE-001": {
    ugcs_code: "UI-RATE-001",
    payload_type: "SUI_RATE_NOTICE",
    domain: "UNEMPLOYMENT_INSURANCE",
    description: "Annual SUI tax rate determination / notice.",
    typical_agencies: [
      "OH-ODJFS",
      "CA-EDD",
      "TX-TWC",
      "NY-DOL",
      "FL-DEO",
      "IL-IDES",
    ],
    agency_codes: ["DETER-RATE", "UI-1A-RATE", "FORM-UCE-151"],
    is_recurring: true,
    typical_action: "REVIEW",
  },
  "UI-CLAIM-001": {
    ugcs_code: "UI-CLAIM-001",
    payload_type: "SUI_MONETARY_DETERMINATION",
    domain: "UNEMPLOYMENT_INSURANCE",
    description: "Monetary determination / notice to base-period employer.",
    typical_agencies: [
      "OH-ODJFS",
      "CA-EDD",
      "TX-TWC",
      "NY-DOL",
      "FL-DEO",
      "IL-IDES",
    ],
    agency_codes: ["DE 1101CLMT", "DE 1101ER", "NOTICE-MONETARY"],
    is_recurring: false,
    typical_action: "RESPOND",
  },
  "UI-CHARGE-001": {
    ugcs_code: "UI-CHARGE-001",
    payload_type: "SUI_CHARGEBACK",
    domain: "UNEMPLOYMENT_INSURANCE",
    description: "Statement of benefit charges to employer account.",
    typical_agencies: ["OH-ODJFS", "CA-EDD", "TX-TWC", "NY-DOL", "IL-IDES"],
    agency_codes: ["STATEMENT-CHARGES", "DE-428T", "UI-28"],
    is_recurring: true,
    typical_action: "REVIEW",
  },
  "UI-OVERPAY-001": {
    ugcs_code: "UI-OVERPAY-001",
    payload_type: "SUI_OVERPAYMENT",
    domain: "UNEMPLOYMENT_INSURANCE",
    description: "Overpayment notice / claimant repayment demand.",
    typical_agencies: ["OH-ODJFS", "CA-EDD", "TX-TWC", "NY-DOL"],
    agency_codes: ["OVERPAY-NOTICE", "DE-1444"],
    is_recurring: false,
    typical_action: "PAY",
  },
  "UI-APPEAL-001": {
    ugcs_code: "UI-APPEAL-001",
    payload_type: "SUI_APPEAL",
    domain: "UNEMPLOYMENT_INSURANCE",
    description: "Appeal hearing notice or decision.",
    typical_agencies: ["OH-ODJFS", "CA-EDD", "TX-TWC", "NY-DOL"],
    agency_codes: ["APPEAL-NOTICE", "DE-1000M"],
    is_recurring: false,
    typical_action: "APPEAR",
  },

  // -----------------------------------------------------------------------
  // FEDERAL TAX (IRS)
  // -----------------------------------------------------------------------
  "TAX-FED-BILL-001": {
    ugcs_code: "TAX-FED-BILL-001",
    payload_type: "IRS_BALANCE_DUE",
    domain: "TAXATION_FEDERAL",
    description: "IRS balance-due / collection-series notice.",
    typical_agencies: ["IRS"],
    agency_codes: ["CP14", "CP501", "CP503", "CP504", "CP504B"],
    is_recurring: false,
    typical_action: "PAY",
  },
  "TAX-FED-AUDIT-001": {
    ugcs_code: "TAX-FED-AUDIT-001",
    payload_type: "IRS_UNDERREPORTER",
    domain: "TAXATION_FEDERAL",
    description: "IRS automated underreporter (AUR) notice — proposed changes.",
    typical_agencies: ["IRS"],
    agency_codes: ["CP2000", "CP2501"],
    is_recurring: false,
    typical_action: "RESPOND",
  },
  "TAX-FED-LEVY-001": {
    ugcs_code: "TAX-FED-LEVY-001",
    payload_type: "IRS_FINAL_LEVY_NOTICE",
    domain: "TAXATION_FEDERAL",
    description: "IRS final notice of intent to levy — CDP rights.",
    typical_agencies: ["IRS"],
    agency_codes: ["CP90", "CP91", "LT11", "Letter 1058"],
    is_recurring: false,
    typical_action: "APPEAL",
  },
  "TAX-FED-ACA-001": {
    ugcs_code: "TAX-FED-ACA-001",
    payload_type: "IRS_ACA_PENALTY",
    domain: "ACA_HEALTHCARE",
    description: "IRS ACA employer shared responsibility (ESRP) proposed penalty.",
    typical_agencies: ["IRS"],
    agency_codes: ["Letter 226J", "226J", "972CG", "5699"],
    is_recurring: false,
    typical_action: "RESPOND",
  },
  "TAX-FED-LOCK-001": {
    ugcs_code: "TAX-FED-LOCK-001",
    payload_type: "IRS_LOCK_IN_LETTER",
    domain: "TAXATION_FEDERAL",
    description: "IRS lock-in letter — employer must limit employee withholding allowances.",
    typical_agencies: ["IRS"],
    agency_codes: ["Letter 2800C", "Letter 2801C", "2800C", "2801C"],
    is_recurring: false,
    typical_action: "CORRECT",
  },
  "TAX-FED-LIEN-001": {
    ugcs_code: "TAX-FED-LIEN-001",
    payload_type: "IRS_FEDERAL_TAX_LIEN",
    domain: "TAXATION_FEDERAL",
    description: "IRS Notice of Federal Tax Lien (NFTL).",
    typical_agencies: ["IRS"],
    agency_codes: ["NFTL", "Letter 3172"],
    is_recurring: false,
    typical_action: "APPEAL",
  },
  "TAX-FED-AUDIT-002": {
    ugcs_code: "TAX-FED-AUDIT-002",
    payload_type: "IRS_AUDIT",
    domain: "TAXATION_FEDERAL",
    description: "IRS examination / audit initiation notice.",
    typical_agencies: ["IRS"],
    agency_codes: ["Letter 2205", "Letter 3572", "Letter 566"],
    is_recurring: false,
    typical_action: "PROVIDE_DOCS",
  },

  // -----------------------------------------------------------------------
  // STATE TAX
  // -----------------------------------------------------------------------
  "TAX-STATE-BILL-001": {
    ugcs_code: "TAX-STATE-BILL-001",
    payload_type: "STATE_TAX_BILLING",
    domain: "TAXATION_STATE",
    description: "Generic state tax billing / balance due notice.",
    typical_agencies: [
      "OH-ODT",
      "CA-FTB",
      "NY-DTF",
      "TX-COMPTROLLER",
      "IL-DOR",
      "PA-DOR",
    ],
    agency_codes: ["BL0001", "BILLING-NOTICE", "BALANCE-DUE"],
    is_recurring: false,
    typical_action: "PAY",
  },
  "TAX-STATE-WHLD-001": {
    ugcs_code: "TAX-STATE-WHLD-001",
    payload_type: "STATE_TAX_WITHHOLDING",
    domain: "TAXATION_STATE",
    description: "State income-tax withholding discrepancy / reconciliation notice.",
    typical_agencies: [
      "OH-ODT",
      "CA-EDD",
      "NY-DTF",
      "IL-DOR",
      "PA-DOR",
      "GA-DOR",
    ],
    agency_codes: ["WHLD-RECON", "WT-DEFICIT"],
    is_recurring: false,
    typical_action: "RESPOND",
  },
  "TAX-STATE-SALES-001": {
    ugcs_code: "TAX-STATE-SALES-001",
    payload_type: "STATE_TAX_SALES",
    domain: "TAXATION_STATE",
    description: "State sales/use tax assessment.",
    typical_agencies: [
      "OH-ODT",
      "CA-CDTFA",
      "NY-DTF",
      "TX-COMPTROLLER",
      "FL-DOR",
    ],
    agency_codes: ["SALES-ASSESS", "USE-TAX-NOTICE"],
    is_recurring: false,
    typical_action: "PAY",
  },
  "TAX-STATE-ASSESS-001": {
    ugcs_code: "TAX-STATE-ASSESS-001",
    payload_type: "STATE_TAX_ASSESSMENT",
    domain: "TAXATION_STATE",
    description: "Formal state tax assessment (proposed / final).",
    typical_agencies: ["OH-ODT", "CA-FTB", "NY-DTF", "IL-DOR"],
    agency_codes: ["FINAL-ASSESSMENT", "PROPOSED-ASSESSMENT"],
    is_recurring: false,
    typical_action: "APPEAL",
  },
  "TAX-STATE-AUDIT-001": {
    ugcs_code: "TAX-STATE-AUDIT-001",
    payload_type: "STATE_TAX_AUDIT",
    domain: "TAXATION_STATE",
    description: "State tax audit initiation / document request.",
    typical_agencies: ["OH-ODT", "CA-FTB", "NY-DTF", "TX-COMPTROLLER"],
    agency_codes: ["AUDIT-NOTICE", "IDR"],
    is_recurring: false,
    typical_action: "PROVIDE_DOCS",
  },
  "TAX-STATE-LIEN-001": {
    ugcs_code: "TAX-STATE-LIEN-001",
    payload_type: "STATE_TAX_LIEN",
    domain: "TAXATION_STATE",
    description: "State tax lien filing / notice.",
    typical_agencies: ["OH-ODT", "CA-FTB", "NY-DTF"],
    agency_codes: ["STATE-LIEN", "TAX-WARRANT"],
    is_recurring: false,
    typical_action: "APPEAL",
  },

  // -----------------------------------------------------------------------
  // WORKERS COMP
  // -----------------------------------------------------------------------
  "WC-PREM-001": {
    ugcs_code: "WC-PREM-001",
    payload_type: "WC_PREMIUM_INVOICE",
    domain: "WORKERS_COMPENSATION",
    description: "Workers compensation premium invoice.",
    typical_agencies: ["OH-BWC", "WA-LNI", "NY-WCB"],
    agency_codes: ["PREM-INV", "WC-PREMIUM"],
    is_recurring: true,
    typical_action: "PAY",
  },
  "WC-RATE-001": {
    ugcs_code: "WC-RATE-001",
    payload_type: "WC_EXPERIENCE_RATING",
    domain: "WORKERS_COMPENSATION",
    description: "Experience modification rating notice.",
    typical_agencies: ["OH-BWC", "WA-LNI"],
    agency_codes: ["EMR-NOTICE", "EXPMOD"],
    is_recurring: true,
    typical_action: "REVIEW",
  },
  "WC-AUDIT-001": {
    ugcs_code: "WC-AUDIT-001",
    payload_type: "WC_PAYROLL_AUDIT",
    domain: "WORKERS_COMPENSATION",
    description: "Workers compensation payroll audit / true-up.",
    typical_agencies: ["OH-BWC", "WA-LNI", "NY-WCB"],
    agency_codes: ["PAYROLL-AUDIT", "TRUE-UP"],
    is_recurring: true,
    typical_action: "PROVIDE_DOCS",
  },
  "WC-CLAIM-001": {
    ugcs_code: "WC-CLAIM-001",
    payload_type: "WC_CLAIM_NOTIFICATION",
    domain: "WORKERS_COMPENSATION",
    description: "Workers compensation claim filed / status update.",
    typical_agencies: [
      "OH-BWC",
      "WA-LNI",
      "NY-WCB",
      "CA-DIR",
      "TX-DWC",
      "IL-IWCC",
    ],
    agency_codes: ["CLAIM-FILING", "FROI"],
    is_recurring: false,
    typical_action: "REVIEW",
  },
  "WC-COMP-001": {
    ugcs_code: "WC-COMP-001",
    payload_type: "WC_COVERAGE_LAPSE",
    domain: "WORKERS_COMPENSATION",
    description: "Workers compensation coverage lapse / delinquent notice.",
    typical_agencies: ["OH-BWC", "WA-LNI", "NY-WCB"],
    agency_codes: ["COVERAGE-LAPSE", "DELINQ-WC"],
    is_recurring: false,
    typical_action: "PAY",
  },

  // -----------------------------------------------------------------------
  // FEDERAL LABOR
  // -----------------------------------------------------------------------
  "LABOR-FED-OSHA-001": {
    ugcs_code: "LABOR-FED-OSHA-001",
    payload_type: "OSHA_CITATION",
    domain: "OCCUPATIONAL_SAFETY",
    description: "OSHA inspection citation and notification of penalty.",
    typical_agencies: ["OSHA-FED"],
    agency_codes: ["OSHA-2", "OSHA-2B", "CITATION-NOTIFICATION"],
    is_recurring: false,
    typical_action: "APPEAL",
  },
  "LABOR-FED-EEOC-001": {
    ugcs_code: "LABOR-FED-EEOC-001",
    payload_type: "EEOC_CHARGE",
    domain: "EQUAL_EMPLOYMENT",
    description: "EEOC notice of charge of discrimination.",
    typical_agencies: ["EEOC"],
    agency_codes: ["NOC", "Form-131"],
    is_recurring: false,
    typical_action: "RESPOND",
  },
  "LABOR-FED-WHD-001": {
    ugcs_code: "LABOR-FED-WHD-001",
    payload_type: "DOL_WAGE_HOUR",
    domain: "WAGE_AND_HOUR",
    description: "DOL Wage and Hour Division investigation notice.",
    typical_agencies: ["DOL-WHD"],
    agency_codes: ["WH-1", "WH-56", "WHD-NOTICE"],
    is_recurring: false,
    typical_action: "PROVIDE_DOCS",
  },

  // -----------------------------------------------------------------------
  // IMMIGRATION / IDENTITY
  // -----------------------------------------------------------------------
  "IMM-I9-001": {
    ugcs_code: "IMM-I9-001",
    payload_type: "I9_AUDIT",
    domain: "EMPLOYMENT_VERIFICATION",
    description: "ICE Notice of Inspection (I-9 audit).",
    typical_agencies: ["ICE"],
    agency_codes: ["NOI", "I-9-AUDIT"],
    is_recurring: false,
    typical_action: "PROVIDE_DOCS",
  },
  "IMM-EVERIFY-001": {
    ugcs_code: "IMM-EVERIFY-001",
    payload_type: "EVERIFY_TNC",
    domain: "EMPLOYMENT_VERIFICATION",
    description: "E-Verify Tentative Non-Confirmation.",
    typical_agencies: ["USCIS", "SSA"],
    agency_codes: ["TNC", "EVERIFY-TNC"],
    is_recurring: false,
    typical_action: "CORRECT",
  },
  "IMM-SSA-001": {
    ugcs_code: "IMM-SSA-001",
    payload_type: "SSA_NO_MATCH",
    domain: "EMPLOYMENT_VERIFICATION",
    description: "SSA Employer Correction Request (EDCOR / no-match).",
    typical_agencies: ["SSA"],
    agency_codes: ["EDCOR", "NO-MATCH"],
    is_recurring: true,
    typical_action: "CORRECT",
  },

  // -----------------------------------------------------------------------
  // STATE DISABILITY
  // -----------------------------------------------------------------------
  "DIS-RATE-001": {
    ugcs_code: "DIS-RATE-001",
    payload_type: "STATE_DISABILITY_RATE",
    domain: "STATE_DISABILITY",
    description: "State disability insurance annual rate notice.",
    typical_agencies: ["CA-EDD", "NJ-DOL", "NY-WCB", "RI-DLT", "HI-DLIR"],
    agency_codes: ["SDI-RATE", "TDI-RATE"],
    is_recurring: true,
    typical_action: "REVIEW",
  },
  "DIS-DELIN-001": {
    ugcs_code: "DIS-DELIN-001",
    payload_type: "STATE_DISABILITY_DELINQUENT",
    domain: "STATE_DISABILITY",
    description: "State disability insurance delinquent contribution notice.",
    typical_agencies: ["CA-EDD", "NJ-DOL", "NY-WCB"],
    agency_codes: ["SDI-DELINQ"],
    is_recurring: false,
    typical_action: "PAY",
  },

  // -----------------------------------------------------------------------
  // ENTITY / COMPLIANCE
  // -----------------------------------------------------------------------
  "ENTITY-SOS-001": {
    ugcs_code: "ENTITY-SOS-001",
    payload_type: "SOS_ANNUAL_REPORT",
    domain: "ENTITY_COMPLIANCE",
    description: "Secretary of State annual report filing requirement.",
    typical_agencies: ["OH-SOS", "CA-SOS"],
    agency_codes: ["ANNUAL-REPORT"],
    is_recurring: true,
    typical_action: "FILE",
  },
  "ENTITY-SOS-002": {
    ugcs_code: "ENTITY-SOS-002",
    payload_type: "SOS_REGISTERED_AGENT",
    domain: "ENTITY_COMPLIANCE",
    description: "Secretary of State registered-agent change / delinquency.",
    typical_agencies: ["OH-SOS", "CA-SOS"],
    agency_codes: ["RA-CHANGE", "RA-DELINQ"],
    is_recurring: false,
    typical_action: "CORRECT",
  },

  // -----------------------------------------------------------------------
  // LICENSING
  // -----------------------------------------------------------------------
  "LIC-BUS-001": {
    ugcs_code: "LIC-BUS-001",
    payload_type: "BUSINESS_LICENSE",
    domain: "LICENSING",
    description: "Business license renewal / delinquency / suspension.",
    typical_agencies: [],
    agency_codes: ["BUS-LIC-RENEW", "BUS-LIC-DELINQ"],
    is_recurring: true,
    typical_action: "FILE",
  },

  // -----------------------------------------------------------------------
  // GENERIC FALLBACK
  // -----------------------------------------------------------------------
  "GENERIC-001": {
    ugcs_code: "GENERIC-001",
    payload_type: "GENERIC_NOTICE",
    domain: "GENERIC",
    description: "Unclassified or un-parseable government correspondence.",
    typical_agencies: [],
    agency_codes: [],
    is_recurring: false,
    typical_action: "REVIEW",
  },
};

/** Look up a notice type by its UGCS code. */
export function getNoticeType(ugcsCode: string): NoticeTypeEntry | undefined {
  return NOTICE_TYPES[ugcsCode];
}

/** List all notice types sorted by UGCS code. */
export function listNoticeTypes(): NoticeTypeEntry[] {
  return Object.values(NOTICE_TYPES).sort((a, b) =>
    a.ugcs_code.localeCompare(b.ugcs_code),
  );
}

/** List notice types for a given correspondence domain. */
export function listNoticeTypesByDomain(
  domain: CorrespondenceDomain,
): NoticeTypeEntry[] {
  return listNoticeTypes().filter((t) => t.domain === domain);
}

/**
 * Reverse lookup: given an agency notice code (e.g. "CP2000" or "BL0001"),
 * return the UGCS code if Patra can classify it. Case-insensitive match.
 */
export function classifyAgencyCode(agencyCode: string): string | undefined {
  const needle = agencyCode.trim().toUpperCase();
  for (const entry of Object.values(NOTICE_TYPES)) {
    for (const candidate of entry.agency_codes) {
      if (candidate.toUpperCase() === needle) return entry.ugcs_code;
    }
  }
  return undefined;
}
