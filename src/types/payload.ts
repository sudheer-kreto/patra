/**
 * Typed payloads — notice-type-specific structured data.
 *
 * Each payload is a discriminated-union member keyed on `type`. The
 * envelope (PatraNotice) is identical across all notices; the payload
 * is where the notice-type-specific fields live.
 *
 * UGCS codes are stable across minor schema versions. Fields may be
 * added in minor releases; removing or renaming a field is a major
 * version bump.
 */

// ---------------------------------------------------------------------------
// UNEMPLOYMENT INSURANCE (UI-*)
// ---------------------------------------------------------------------------

export interface SuiRateNoticePayload {
  type: "SUI_RATE_NOTICE";
  ugcs_code: "UI-RATE-001";
  /** Tax rate as a decimal (0.027 = 2.7%). */
  new_rate: number;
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
  /** ISO 8601 date. */
  protest_deadline: string;
  protest_procedure?: string;
}

export interface SuiMonetaryDetermPayload {
  type: "SUI_MONETARY_DETERMINATION";
  ugcs_code: "UI-CLAIM-001";
  claimant_ssn_hash: string;
  claimant_name_redacted?: string;
  /** First four + last four SSN, if agency provides it that way. */
  claim_effective_date: string;
  base_period_start: string;
  base_period_end: string;
  weekly_benefit_amount: number;
  maximum_benefit_amount: number;
  base_period_wages_by_quarter: Array<{
    quarter: string; // e.g. "2024-Q1"
    reported_wages: number;
    agency_computed_wages?: number;
  }>;
  separation_reason_claimant?: string;
  separation_reason_employer?: string;
  employer_response_deadline: string;
  is_chargeable: boolean;
}

export interface SuiChargebackPayload {
  type: "SUI_CHARGEBACK";
  ugcs_code: "UI-CHARGE-001";
  claimant_ssn_hash: string;
  claim_effective_date: string;
  charge_period_start: string;
  charge_period_end: string;
  total_charges: number;
  weekly_charges: Array<{
    week_ending: string;
    benefit_amount: number;
    charge_amount: number;
  }>;
  relief_available: boolean;
  protest_deadline?: string;
}

export interface SuiOverpaymentPayload {
  type: "SUI_OVERPAYMENT";
  ugcs_code: "UI-OVERPAY-001";
  claimant_ssn_hash: string;
  overpayment_amount: number;
  overpayment_reason: string;
  fraud_determination: "fraud" | "non_fraud" | "pending";
  penalty_amount: number;
  repayment_deadline: string;
  repayment_options: string[];
}

export interface SuiAppealPayload {
  type: "SUI_APPEAL";
  ugcs_code: "UI-APPEAL-001";
  appeal_number: string;
  underlying_determination_id: string;
  appellant: "employer" | "claimant" | "agency";
  hearing_scheduled: boolean;
  hearing_date?: string;
  hearing_format?: "in_person" | "telephone" | "video";
  response_deadline: string;
  exhibits_required: string[];
}

// ---------------------------------------------------------------------------
// FEDERAL TAX (TAX-FED-*)
// ---------------------------------------------------------------------------

export interface IrsBalanceDuePayload {
  type: "IRS_BALANCE_DUE";
  ugcs_code: "TAX-FED-BILL-001";
  /** CP501 / CP503 / CP504 / CP504B etc. */
  notice_number: string;
  tax_year: number;
  tax_form: string; // "1040", "941", "940" etc.
  tax_assessed: number;
  penalty: number;
  interest: number;
  total_amount_due: number;
  pay_by_date: string;
  is_final_notice: boolean;
  levy_warning: boolean;
}

export interface IrsUnderreporterPayload {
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

export interface IrsFinalLevyNoticePayload {
  type: "IRS_FINAL_LEVY_NOTICE";
  ugcs_code: "TAX-FED-LEVY-001";
  /** CP90 / CP91 / LT11 / Letter 1058 etc. */
  notice_number: string;
  tax_year: number;
  total_unpaid_balance: number;
  /** 30-day CDP hearing deadline. */
  cdp_hearing_deadline: string;
  right_to_hearing_text?: string;
  /** True for CP90/LT11; false for the prior intent-to-levy notices. */
  is_final_notice_of_intent: true;
}

export interface IrsAcaPenaltyPayload {
  type: "IRS_ACA_PENALTY";
  ugcs_code: "TAX-FED-ACA-001";
  notice_number: "226J" | "972CG" | "5699";
  tax_year: number;
  proposed_esrp: number; // Employer Shared Responsibility Payment
  section_4980h_category: "A" | "B" | "both";
  employee_count_ftes: number;
  months_subject_to_penalty: string[]; // ISO YYYY-MM
  response_deadline: string;
  form_14764_required: boolean;
}

export interface IrsLockInLetterPayload {
  type: "IRS_LOCK_IN_LETTER";
  ugcs_code: "TAX-FED-LOCK-001";
  /** Letter 2800C / 2801C. */
  letter_number: string;
  employee_ssn_hash: string;
  /** Maximum withholding allowances the employer may honor. */
  maximum_allowances: number;
  /** Filing status IRS requires the employer to apply. */
  required_filing_status: string;
  effective_date: string;
  employee_appeal_deadline: string;
}

export interface IrsFederalTaxLienPayload {
  type: "IRS_FEDERAL_TAX_LIEN";
  ugcs_code: "TAX-FED-LIEN-001";
  notice_number: "NFTL";
  tax_periods: string[];
  total_lien_amount: number;
  recording_office?: string;
  recording_date?: string;
  cdp_hearing_deadline: string;
  lien_release_path?: string;
}

export interface IrsAuditPayload {
  type: "IRS_AUDIT";
  ugcs_code: "TAX-FED-AUDIT-002";
  audit_type: "correspondence" | "office" | "field";
  tax_years: number[];
  issues_examined: string[];
  documents_requested: string[];
  response_deadline: string;
  examiner_name?: string;
  examiner_phone?: string;
}

// ---------------------------------------------------------------------------
// STATE TAX (TAX-STATE-*)
// ---------------------------------------------------------------------------

export interface StateTaxBillingPayload {
  type: "STATE_TAX_BILLING";
  ugcs_code: "TAX-STATE-BILL-001";
  state_notice_id: string;
  tax_type: string; // "income", "franchise", "excise"
  tax_period: string;
  tax_assessed: number;
  penalty: number;
  interest: number;
  total_amount_due: number;
  pay_by_date: string;
  appeal_deadline?: string;
}

export interface StateTaxWithholdingPayload {
  type: "STATE_TAX_WITHHOLDING";
  ugcs_code: "TAX-STATE-WHLD-001";
  state_notice_id: string;
  tax_period: string;
  wages_reported: number;
  withholding_reported: number;
  withholding_required: number;
  deficiency: number;
  penalty: number;
  interest: number;
  response_deadline: string;
  reconciliation_required: boolean;
}

export interface StateTaxSalesPayload {
  type: "STATE_TAX_SALES";
  ugcs_code: "TAX-STATE-SALES-001";
  state_notice_id: string;
  tax_period: string;
  gross_sales_reported: number;
  taxable_sales_assessed: number;
  tax_assessed: number;
  use_tax_assessed?: number;
  penalty: number;
  interest: number;
  response_deadline: string;
}

export interface StateTaxAssessmentPayload {
  type: "STATE_TAX_ASSESSMENT";
  ugcs_code: "TAX-STATE-ASSESS-001";
  assessment_number: string;
  tax_type: string;
  tax_periods: string[];
  total_assessment: number;
  basis_for_assessment: string;
  protest_deadline: string;
  protest_procedure: string;
}

export interface StateTaxAuditPayload {
  type: "STATE_TAX_AUDIT";
  ugcs_code: "TAX-STATE-AUDIT-001";
  audit_number: string;
  tax_type: string;
  audit_period_start: string;
  audit_period_end: string;
  documents_requested: string[];
  response_deadline: string;
  field_audit: boolean;
}

export interface StateTaxLienPayload {
  type: "STATE_TAX_LIEN";
  ugcs_code: "TAX-STATE-LIEN-001";
  lien_number: string;
  tax_periods: string[];
  lien_amount: number;
  recording_office?: string;
  recording_date: string;
  release_conditions: string;
}

// ---------------------------------------------------------------------------
// WORKERS COMPENSATION (WC-*)
// ---------------------------------------------------------------------------

export interface WcPremiumInvoicePayload {
  type: "WC_PREMIUM_INVOICE";
  ugcs_code: "WC-PREM-001";
  policy_number: string;
  policy_period_start: string;
  policy_period_end: string;
  /** Annual or installment amount. */
  premium_due: number;
  class_codes: Array<{
    code: string;
    description: string;
    payroll: number;
    rate: number;
    premium: number;
  }>;
  experience_modifier?: number;
  due_date: string;
  grace_period_days?: number;
}

export interface WcExperienceRatingPayload {
  type: "WC_EXPERIENCE_RATING";
  ugcs_code: "WC-RATE-001";
  policy_number: string;
  rating_effective_date: string;
  /** e.g. 1.12 means 12% over the industry average. */
  experience_modifier: number;
  previous_modifier: number;
  experience_period_start: string;
  experience_period_end: string;
  actual_losses: number;
  expected_losses: number;
}

export interface WcPayrollAuditPayload {
  type: "WC_PAYROLL_AUDIT";
  ugcs_code: "WC-AUDIT-001";
  policy_number: string;
  audit_period_start: string;
  audit_period_end: string;
  estimated_payroll: number;
  actual_payroll: number;
  additional_premium: number;
  refund_due?: number;
  documents_requested: string[];
  response_deadline: string;
}

export interface WcClaimNotificationPayload {
  type: "WC_CLAIM_NOTIFICATION";
  ugcs_code: "WC-CLAIM-001";
  claim_number: string;
  claimant_ssn_hash: string;
  injury_date: string;
  injury_description: string;
  body_parts?: string[];
  /** As of notice date. */
  claim_status:
    | "reported"
    | "accepted"
    | "denied"
    | "contested"
    | "closed"
    | "reopened";
  total_paid_to_date?: number;
  reserves?: number;
  employer_response_deadline?: string;
}

export interface WcCoverageLapsePayload {
  type: "WC_COVERAGE_LAPSE";
  ugcs_code: "WC-COMP-001";
  policy_number?: string;
  lapse_effective_date: string;
  reason: string;
  penalty_amount?: number;
  reinstatement_deadline?: string;
  reinstatement_requirements: string[];
}

// ---------------------------------------------------------------------------
// FEDERAL LABOR (LABOR-FED-*)
// ---------------------------------------------------------------------------

export interface OshaCitationPayload {
  type: "OSHA_CITATION";
  ugcs_code: "LABOR-FED-OSHA-001";
  inspection_number: string;
  inspection_date: string;
  establishment_address?: string;
  violations: Array<{
    item_number: string;
    standard_cited: string; // e.g. "29 CFR 1910.132(a)"
    classification:
      | "other-than-serious"
      | "serious"
      | "willful"
      | "repeat"
      | "failure-to-abate";
    description: string;
    proposed_penalty: number;
    abatement_date?: string;
  }>;
  total_proposed_penalty: number;
  informal_conference_deadline: string;
  contest_deadline: string; // Typically 15 working days.
}

export interface EeocChargePayload {
  type: "EEOC_CHARGE";
  ugcs_code: "LABOR-FED-EEOC-001";
  charge_number: string;
  charging_party_name_redacted?: string;
  basis: string[]; // ["race", "sex", "disability"] etc.
  issues: string[]; // ["termination", "harassment", "failure_to_hire"]
  date_of_harm: string;
  /** Usually 30 days for position statement. */
  response_deadline: string;
  mediation_offered: boolean;
}

export interface DolWageHourPayload {
  type: "DOL_WAGE_HOUR";
  ugcs_code: "LABOR-FED-WHD-001";
  case_number: string;
  investigation_type:
    | "flsa"
    | "fmla"
    | "davis_bacon"
    | "sca"
    | "h1b"
    | "h2a"
    | "h2b";
  period_under_review_start: string;
  period_under_review_end: string;
  documents_requested: string[];
  response_deadline: string;
  on_site_visit_scheduled: boolean;
  investigator_name?: string;
}

// ---------------------------------------------------------------------------
// IMMIGRATION / IDENTITY (IMM-*)
// ---------------------------------------------------------------------------

export interface I9AuditPayload {
  type: "I9_AUDIT";
  ugcs_code: "IMM-I9-001";
  nif_number: string; // Notice of Inspection Form number
  inspection_date: string;
  documents_requested: string[];
  /** Typically 3 business days. */
  response_deadline: string;
  employee_sample_size?: number;
  agent_name?: string;
}

export interface EverifyTncPayload {
  type: "EVERIFY_TNC";
  ugcs_code: "IMM-EVERIFY-001";
  case_number: string;
  /** Tentative Non-Confirmation source. */
  tnc_source: "SSA" | "DHS";
  employee_ssn_hash: string;
  referral_deadline: string; // 8 federal workdays
  reasons: string[];
}

export interface SsaNoMatchPayload {
  type: "SSA_NO_MATCH";
  ugcs_code: "IMM-SSA-001";
  /** EDCOR notice identifier. */
  notice_id: string;
  tax_year: number;
  mismatch_count: number;
  /** SSA requests employers check records and update forms. */
  recommended_steps: string[];
}

// ---------------------------------------------------------------------------
// STATE DISABILITY (DIS-*)
// ---------------------------------------------------------------------------

export interface StateDisabilityRatePayload {
  type: "STATE_DISABILITY_RATE";
  ugcs_code: "DIS-RATE-001";
  effective_year: number;
  employer_rate: number;
  employee_rate: number;
  taxable_wage_base: number;
  previous_employer_rate?: number;
  previous_employee_rate?: number;
}

export interface StateDisabilityDelinqPayload {
  type: "STATE_DISABILITY_DELINQUENT";
  ugcs_code: "DIS-DELIN-001";
  period: string;
  amount_due: number;
  penalty: number;
  interest: number;
  pay_by_date: string;
}

// ---------------------------------------------------------------------------
// ENTITY / COMPLIANCE (ENTITY-*)
// ---------------------------------------------------------------------------

export interface SosAnnualReportPayload {
  type: "SOS_ANNUAL_REPORT";
  ugcs_code: "ENTITY-SOS-001";
  filing_year: number;
  filing_deadline: string;
  fee_amount: number;
  late_penalty?: number;
  dissolution_risk: boolean;
  required_fields: string[];
}

export interface SosRegisteredAgentPayload {
  type: "SOS_REGISTERED_AGENT";
  ugcs_code: "ENTITY-SOS-002";
  action_type: "resignation" | "change" | "delinquent" | "revocation";
  effective_date: string;
  cure_deadline?: string;
  previous_agent_name?: string;
}

// ---------------------------------------------------------------------------
// LICENSING (LIC-*)
// ---------------------------------------------------------------------------

export interface BusinessLicensePayload {
  type: "BUSINESS_LICENSE";
  ugcs_code: "LIC-BUS-001";
  license_number: string;
  license_type: string;
  action_type: "renewal" | "delinquent" | "suspension" | "revocation";
  renewal_fee?: number;
  renewal_deadline?: string;
  cure_requirements?: string[];
}

// ---------------------------------------------------------------------------
// GENERIC FALLBACK
// ---------------------------------------------------------------------------

export interface GenericNoticePayload {
  type: "GENERIC_NOTICE";
  ugcs_code: "GENERIC-001";
  subject: string;
  summary: string;
  structured_fields?: Record<string, unknown>;
  requires_human_review: boolean;
  reason_for_fallback: string;
}

// ---------------------------------------------------------------------------
// DISCRIMINATED UNION
// ---------------------------------------------------------------------------

export type PatraPayload =
  // unemployment
  | SuiRateNoticePayload
  | SuiMonetaryDetermPayload
  | SuiChargebackPayload
  | SuiOverpaymentPayload
  | SuiAppealPayload
  // federal tax
  | IrsBalanceDuePayload
  | IrsUnderreporterPayload
  | IrsFinalLevyNoticePayload
  | IrsAcaPenaltyPayload
  | IrsLockInLetterPayload
  | IrsFederalTaxLienPayload
  | IrsAuditPayload
  // state tax
  | StateTaxBillingPayload
  | StateTaxWithholdingPayload
  | StateTaxSalesPayload
  | StateTaxAssessmentPayload
  | StateTaxAuditPayload
  | StateTaxLienPayload
  // workers comp
  | WcPremiumInvoicePayload
  | WcExperienceRatingPayload
  | WcPayrollAuditPayload
  | WcClaimNotificationPayload
  | WcCoverageLapsePayload
  // federal labor
  | OshaCitationPayload
  | EeocChargePayload
  | DolWageHourPayload
  // immigration
  | I9AuditPayload
  | EverifyTncPayload
  | SsaNoMatchPayload
  // state disability
  | StateDisabilityRatePayload
  | StateDisabilityDelinqPayload
  // entity
  | SosAnnualReportPayload
  | SosRegisteredAgentPayload
  // licensing
  | BusinessLicensePayload
  // generic
  | GenericNoticePayload;

/**
 * Every payload type tag. Kept in sync with the discriminated union above —
 * exhaustiveness-checked at the type level via the AssertAllPayloadTags helper.
 */
export const PAYLOAD_TYPES = [
  "SUI_RATE_NOTICE",
  "SUI_MONETARY_DETERMINATION",
  "SUI_CHARGEBACK",
  "SUI_OVERPAYMENT",
  "SUI_APPEAL",
  "IRS_BALANCE_DUE",
  "IRS_UNDERREPORTER",
  "IRS_FINAL_LEVY_NOTICE",
  "IRS_ACA_PENALTY",
  "IRS_LOCK_IN_LETTER",
  "IRS_FEDERAL_TAX_LIEN",
  "IRS_AUDIT",
  "STATE_TAX_BILLING",
  "STATE_TAX_WITHHOLDING",
  "STATE_TAX_SALES",
  "STATE_TAX_ASSESSMENT",
  "STATE_TAX_AUDIT",
  "STATE_TAX_LIEN",
  "WC_PREMIUM_INVOICE",
  "WC_EXPERIENCE_RATING",
  "WC_PAYROLL_AUDIT",
  "WC_CLAIM_NOTIFICATION",
  "WC_COVERAGE_LAPSE",
  "OSHA_CITATION",
  "EEOC_CHARGE",
  "DOL_WAGE_HOUR",
  "I9_AUDIT",
  "EVERIFY_TNC",
  "SSA_NO_MATCH",
  "STATE_DISABILITY_RATE",
  "STATE_DISABILITY_DELINQUENT",
  "SOS_ANNUAL_REPORT",
  "SOS_REGISTERED_AGENT",
  "BUSINESS_LICENSE",
  "GENERIC_NOTICE",
] as const;

export type PayloadType = (typeof PAYLOAD_TYPES)[number];

/** Compile-time check: every PatraPayload.type appears in PAYLOAD_TYPES. */
export type AssertAllPayloadTags = PatraPayload["type"] extends PayloadType
  ? PayloadType extends PatraPayload["type"]
    ? true
    : never
  : never;

/**
 * Exhaustiveness witness — exported so tree-shakers treat it as live
 * and TypeScript's noUnusedLocals doesn't flag it. Consumers should
 * not import this directly.
 */
export const __PAYLOAD_TAGS_EXHAUSTIVE__: AssertAllPayloadTags = true;
