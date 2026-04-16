/**
 * Agency-related types.
 *
 * Every notice originates from exactly one issuing agency. Agencies
 * are identified by a stable code (e.g. "OH-ODT", "IRS", "CA-EDD") and
 * scoped to a jurisdiction (two-letter state code, "US" for federal,
 * or a city/county code for local agencies).
 */

export type AgencyLevel = "federal" | "state" | "local";

/**
 * Two-letter US state code, "US" for federal, or local jurisdiction
 * identifiers (e.g. "NYC", "LA-COUNTY"). Non-exhaustive intentionally —
 * local codes are open-set.
 */
export type Jurisdiction = string;

export interface AgencyDescriptor {
  /** Stable agency code, e.g. "OH-ODT" or "IRS". */
  code: string;
  /** Human-readable name. */
  name: string;
  /** Federal / state / local. */
  level: AgencyLevel;
  /** Two-letter state code, "US", or local identifier. */
  jurisdiction: Jurisdiction;
  /** Optional — parent agency code if this is a sub-agency. */
  parent_agency_code?: string;
  /** Optional division within the agency, e.g. "Employer Withholding". */
  division?: string;
  /** Optional canonical website for the agency. */
  website?: string;
}

/** A registry of agencies, keyed by agency code. */
export type AgencyRegistry = Record<string, AgencyDescriptor>;
