/**
 * Correspondence domain — the top-level bucket a notice belongs to.
 *
 * A notice can belong to exactly one domain. Domains are stable across
 * agencies: an IRS CP2000 and a California FTB assessment are both
 * TAXATION_FEDERAL and TAXATION_STATE respectively, even though the
 * agencies are unrelated.
 */
export type CorrespondenceDomain =
  | "UNEMPLOYMENT_INSURANCE"
  | "TAXATION_FEDERAL"
  | "TAXATION_STATE"
  | "TAXATION_LOCAL"
  | "WORKERS_COMPENSATION"
  | "PAID_FAMILY_LEAVE"
  | "STATE_DISABILITY"
  | "WAGE_AND_HOUR"
  | "OCCUPATIONAL_SAFETY"
  | "EMPLOYMENT_VERIFICATION"
  | "EQUAL_EMPLOYMENT"
  | "ACA_HEALTHCARE"
  | "ENTITY_COMPLIANCE"
  | "LICENSING"
  | "GENERIC";

export const CORRESPONDENCE_DOMAINS: readonly CorrespondenceDomain[] = [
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
] as const;

export function isCorrespondenceDomain(
  value: unknown,
): value is CorrespondenceDomain {
  return (
    typeof value === "string" &&
    (CORRESPONDENCE_DOMAINS as readonly string[]).includes(value)
  );
}
