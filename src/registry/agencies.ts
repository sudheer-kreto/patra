import type { AgencyDescriptor, AgencyRegistry } from "../types/agencies.js";

/**
 * The known-agencies registry.
 *
 * Coverage: federal agencies most relevant to employer compliance
 * (IRS, DOL, EEOC, OSHA, USCIS, SSA) plus the core state agencies
 * in each of the 50 states + DC — at minimum the state tax, state
 * unemployment, and state workers compensation authorities. Some
 * states combine these (e.g. Texas TWC handles both tax and UI);
 * entries are de-duplicated accordingly.
 *
 * The registry is open-set: adapters may extend it at runtime. See
 * `registerAgency` below.
 *
 * Naming convention for codes:
 *   - Federal: plain uppercase name ("IRS", "DOL-WHD", "OSHA-FED")
 *   - State:   "{STATE}-{AGENCY}" using the two-letter postal code
 *     and the agency's common acronym ("OH-ODT", "CA-EDD", "TX-TWC")
 *   - Local:   "{JURISDICTION}-{AGENCY}" ("NYC-DOF", "PHL-DOR")
 */

const agency = (a: AgencyDescriptor): AgencyDescriptor => a;

export const AGENCIES: AgencyRegistry = {
  // -----------------------------------------------------------------------
  // Federal
  // -----------------------------------------------------------------------
  IRS: agency({
    code: "IRS",
    name: "Internal Revenue Service",
    level: "federal",
    jurisdiction: "US",
    website: "https://www.irs.gov",
  }),
  "DOL-WHD": agency({
    code: "DOL-WHD",
    name: "DOL Wage and Hour Division",
    level: "federal",
    jurisdiction: "US",
    parent_agency_code: "DOL",
    website: "https://www.dol.gov/agencies/whd",
  }),
  DOL: agency({
    code: "DOL",
    name: "U.S. Department of Labor",
    level: "federal",
    jurisdiction: "US",
    website: "https://www.dol.gov",
  }),
  EEOC: agency({
    code: "EEOC",
    name: "Equal Employment Opportunity Commission",
    level: "federal",
    jurisdiction: "US",
    website: "https://www.eeoc.gov",
  }),
  "OSHA-FED": agency({
    code: "OSHA-FED",
    name: "Federal Occupational Safety and Health Administration",
    level: "federal",
    jurisdiction: "US",
    parent_agency_code: "DOL",
    website: "https://www.osha.gov",
  }),
  USCIS: agency({
    code: "USCIS",
    name: "U.S. Citizenship and Immigration Services",
    level: "federal",
    jurisdiction: "US",
    website: "https://www.uscis.gov",
  }),
  ICE: agency({
    code: "ICE",
    name: "U.S. Immigration and Customs Enforcement",
    level: "federal",
    jurisdiction: "US",
    website: "https://www.ice.gov",
  }),
  SSA: agency({
    code: "SSA",
    name: "Social Security Administration",
    level: "federal",
    jurisdiction: "US",
    website: "https://www.ssa.gov",
  }),

  // -----------------------------------------------------------------------
  // Alabama
  // -----------------------------------------------------------------------
  "AL-DOR": agency({
    code: "AL-DOR",
    name: "Alabama Department of Revenue",
    level: "state",
    jurisdiction: "AL",
  }),
  "AL-DOL": agency({
    code: "AL-DOL",
    name: "Alabama Department of Labor",
    level: "state",
    jurisdiction: "AL",
  }),

  // -----------------------------------------------------------------------
  // Alaska
  // -----------------------------------------------------------------------
  "AK-DOR": agency({
    code: "AK-DOR",
    name: "Alaska Department of Revenue",
    level: "state",
    jurisdiction: "AK",
  }),
  "AK-DOLWD": agency({
    code: "AK-DOLWD",
    name: "Alaska Department of Labor and Workforce Development",
    level: "state",
    jurisdiction: "AK",
  }),

  // -----------------------------------------------------------------------
  // Arizona
  // -----------------------------------------------------------------------
  "AZ-DOR": agency({
    code: "AZ-DOR",
    name: "Arizona Department of Revenue",
    level: "state",
    jurisdiction: "AZ",
  }),
  "AZ-DES": agency({
    code: "AZ-DES",
    name: "Arizona Department of Economic Security",
    level: "state",
    jurisdiction: "AZ",
  }),
  "AZ-ICA": agency({
    code: "AZ-ICA",
    name: "Industrial Commission of Arizona",
    level: "state",
    jurisdiction: "AZ",
  }),

  // -----------------------------------------------------------------------
  // Arkansas
  // -----------------------------------------------------------------------
  "AR-DFA": agency({
    code: "AR-DFA",
    name: "Arkansas Department of Finance and Administration",
    level: "state",
    jurisdiction: "AR",
  }),
  "AR-DWS": agency({
    code: "AR-DWS",
    name: "Arkansas Division of Workforce Services",
    level: "state",
    jurisdiction: "AR",
  }),
  "AR-WCC": agency({
    code: "AR-WCC",
    name: "Arkansas Workers' Compensation Commission",
    level: "state",
    jurisdiction: "AR",
  }),

  // -----------------------------------------------------------------------
  // California
  // -----------------------------------------------------------------------
  "CA-FTB": agency({
    code: "CA-FTB",
    name: "California Franchise Tax Board",
    level: "state",
    jurisdiction: "CA",
  }),
  "CA-EDD": agency({
    code: "CA-EDD",
    name: "California Employment Development Department",
    level: "state",
    jurisdiction: "CA",
    division: "Tax / UI / SDI / PFL",
  }),
  "CA-CDTFA": agency({
    code: "CA-CDTFA",
    name: "California Department of Tax and Fee Administration",
    level: "state",
    jurisdiction: "CA",
  }),
  "CA-DIR": agency({
    code: "CA-DIR",
    name: "California Department of Industrial Relations",
    level: "state",
    jurisdiction: "CA",
  }),
  "CA-SOS": agency({
    code: "CA-SOS",
    name: "California Secretary of State",
    level: "state",
    jurisdiction: "CA",
  }),

  // -----------------------------------------------------------------------
  // Colorado
  // -----------------------------------------------------------------------
  "CO-DOR": agency({
    code: "CO-DOR",
    name: "Colorado Department of Revenue",
    level: "state",
    jurisdiction: "CO",
  }),
  "CO-CDLE": agency({
    code: "CO-CDLE",
    name: "Colorado Department of Labor and Employment",
    level: "state",
    jurisdiction: "CO",
  }),

  // -----------------------------------------------------------------------
  // Connecticut
  // -----------------------------------------------------------------------
  "CT-DRS": agency({
    code: "CT-DRS",
    name: "Connecticut Department of Revenue Services",
    level: "state",
    jurisdiction: "CT",
  }),
  "CT-DOL": agency({
    code: "CT-DOL",
    name: "Connecticut Department of Labor",
    level: "state",
    jurisdiction: "CT",
  }),
  "CT-WCC": agency({
    code: "CT-WCC",
    name: "Connecticut Workers' Compensation Commission",
    level: "state",
    jurisdiction: "CT",
  }),

  // -----------------------------------------------------------------------
  // Delaware
  // -----------------------------------------------------------------------
  "DE-DOR": agency({
    code: "DE-DOR",
    name: "Delaware Division of Revenue",
    level: "state",
    jurisdiction: "DE",
  }),
  "DE-DOL": agency({
    code: "DE-DOL",
    name: "Delaware Department of Labor",
    level: "state",
    jurisdiction: "DE",
  }),

  // -----------------------------------------------------------------------
  // District of Columbia
  // -----------------------------------------------------------------------
  "DC-OTR": agency({
    code: "DC-OTR",
    name: "DC Office of Tax and Revenue",
    level: "state",
    jurisdiction: "DC",
  }),
  "DC-DOES": agency({
    code: "DC-DOES",
    name: "DC Department of Employment Services",
    level: "state",
    jurisdiction: "DC",
  }),

  // -----------------------------------------------------------------------
  // Florida
  // -----------------------------------------------------------------------
  "FL-DOR": agency({
    code: "FL-DOR",
    name: "Florida Department of Revenue",
    level: "state",
    jurisdiction: "FL",
  }),
  "FL-DEO": agency({
    code: "FL-DEO",
    name: "Florida Department of Economic Opportunity",
    level: "state",
    jurisdiction: "FL",
  }),

  // -----------------------------------------------------------------------
  // Georgia
  // -----------------------------------------------------------------------
  "GA-DOR": agency({
    code: "GA-DOR",
    name: "Georgia Department of Revenue",
    level: "state",
    jurisdiction: "GA",
  }),
  "GA-DOL": agency({
    code: "GA-DOL",
    name: "Georgia Department of Labor",
    level: "state",
    jurisdiction: "GA",
  }),
  "GA-SBWC": agency({
    code: "GA-SBWC",
    name: "Georgia State Board of Workers' Compensation",
    level: "state",
    jurisdiction: "GA",
  }),

  // -----------------------------------------------------------------------
  // Hawaii
  // -----------------------------------------------------------------------
  "HI-DOTAX": agency({
    code: "HI-DOTAX",
    name: "Hawaii Department of Taxation",
    level: "state",
    jurisdiction: "HI",
  }),
  "HI-DLIR": agency({
    code: "HI-DLIR",
    name: "Hawaii Department of Labor and Industrial Relations",
    level: "state",
    jurisdiction: "HI",
  }),

  // -----------------------------------------------------------------------
  // Idaho
  // -----------------------------------------------------------------------
  "ID-STC": agency({
    code: "ID-STC",
    name: "Idaho State Tax Commission",
    level: "state",
    jurisdiction: "ID",
  }),
  "ID-IDOL": agency({
    code: "ID-IDOL",
    name: "Idaho Department of Labor",
    level: "state",
    jurisdiction: "ID",
  }),

  // -----------------------------------------------------------------------
  // Illinois
  // -----------------------------------------------------------------------
  "IL-DOR": agency({
    code: "IL-DOR",
    name: "Illinois Department of Revenue",
    level: "state",
    jurisdiction: "IL",
  }),
  "IL-IDES": agency({
    code: "IL-IDES",
    name: "Illinois Department of Employment Security",
    level: "state",
    jurisdiction: "IL",
  }),
  "IL-IWCC": agency({
    code: "IL-IWCC",
    name: "Illinois Workers' Compensation Commission",
    level: "state",
    jurisdiction: "IL",
  }),

  // -----------------------------------------------------------------------
  // Indiana
  // -----------------------------------------------------------------------
  "IN-DOR": agency({
    code: "IN-DOR",
    name: "Indiana Department of Revenue",
    level: "state",
    jurisdiction: "IN",
  }),
  "IN-DWD": agency({
    code: "IN-DWD",
    name: "Indiana Department of Workforce Development",
    level: "state",
    jurisdiction: "IN",
  }),

  // -----------------------------------------------------------------------
  // Iowa
  // -----------------------------------------------------------------------
  "IA-IDR": agency({
    code: "IA-IDR",
    name: "Iowa Department of Revenue",
    level: "state",
    jurisdiction: "IA",
  }),
  "IA-IWD": agency({
    code: "IA-IWD",
    name: "Iowa Workforce Development",
    level: "state",
    jurisdiction: "IA",
  }),

  // -----------------------------------------------------------------------
  // Kansas
  // -----------------------------------------------------------------------
  "KS-KDOR": agency({
    code: "KS-KDOR",
    name: "Kansas Department of Revenue",
    level: "state",
    jurisdiction: "KS",
  }),
  "KS-KDOL": agency({
    code: "KS-KDOL",
    name: "Kansas Department of Labor",
    level: "state",
    jurisdiction: "KS",
  }),

  // -----------------------------------------------------------------------
  // Kentucky
  // -----------------------------------------------------------------------
  "KY-DOR": agency({
    code: "KY-DOR",
    name: "Kentucky Department of Revenue",
    level: "state",
    jurisdiction: "KY",
  }),
  "KY-OET": agency({
    code: "KY-OET",
    name: "Kentucky Office of Employment and Training",
    level: "state",
    jurisdiction: "KY",
  }),

  // -----------------------------------------------------------------------
  // Louisiana
  // -----------------------------------------------------------------------
  "LA-LDR": agency({
    code: "LA-LDR",
    name: "Louisiana Department of Revenue",
    level: "state",
    jurisdiction: "LA",
  }),
  "LA-LWC": agency({
    code: "LA-LWC",
    name: "Louisiana Workforce Commission",
    level: "state",
    jurisdiction: "LA",
  }),

  // -----------------------------------------------------------------------
  // Maine
  // -----------------------------------------------------------------------
  "ME-MRS": agency({
    code: "ME-MRS",
    name: "Maine Revenue Services",
    level: "state",
    jurisdiction: "ME",
  }),
  "ME-MDOL": agency({
    code: "ME-MDOL",
    name: "Maine Department of Labor",
    level: "state",
    jurisdiction: "ME",
  }),

  // -----------------------------------------------------------------------
  // Maryland
  // -----------------------------------------------------------------------
  "MD-COMPTROLLER": agency({
    code: "MD-COMPTROLLER",
    name: "Comptroller of Maryland",
    level: "state",
    jurisdiction: "MD",
  }),
  "MD-DLLR": agency({
    code: "MD-DLLR",
    name: "Maryland Department of Labor",
    level: "state",
    jurisdiction: "MD",
  }),
  "MD-WCC": agency({
    code: "MD-WCC",
    name: "Maryland Workers' Compensation Commission",
    level: "state",
    jurisdiction: "MD",
  }),

  // -----------------------------------------------------------------------
  // Massachusetts
  // -----------------------------------------------------------------------
  "MA-DOR": agency({
    code: "MA-DOR",
    name: "Massachusetts Department of Revenue",
    level: "state",
    jurisdiction: "MA",
  }),
  "MA-DUA": agency({
    code: "MA-DUA",
    name: "Massachusetts Department of Unemployment Assistance",
    level: "state",
    jurisdiction: "MA",
  }),
  "MA-DIA": agency({
    code: "MA-DIA",
    name: "Massachusetts Department of Industrial Accidents",
    level: "state",
    jurisdiction: "MA",
  }),

  // -----------------------------------------------------------------------
  // Michigan
  // -----------------------------------------------------------------------
  "MI-TREAS": agency({
    code: "MI-TREAS",
    name: "Michigan Department of Treasury",
    level: "state",
    jurisdiction: "MI",
  }),
  "MI-UIA": agency({
    code: "MI-UIA",
    name: "Michigan Unemployment Insurance Agency",
    level: "state",
    jurisdiction: "MI",
  }),

  // -----------------------------------------------------------------------
  // Minnesota
  // -----------------------------------------------------------------------
  "MN-DOR": agency({
    code: "MN-DOR",
    name: "Minnesota Department of Revenue",
    level: "state",
    jurisdiction: "MN",
  }),
  "MN-DEED": agency({
    code: "MN-DEED",
    name: "Minnesota Department of Employment and Economic Development",
    level: "state",
    jurisdiction: "MN",
  }),

  // -----------------------------------------------------------------------
  // Mississippi
  // -----------------------------------------------------------------------
  "MS-DOR": agency({
    code: "MS-DOR",
    name: "Mississippi Department of Revenue",
    level: "state",
    jurisdiction: "MS",
  }),
  "MS-MDES": agency({
    code: "MS-MDES",
    name: "Mississippi Department of Employment Security",
    level: "state",
    jurisdiction: "MS",
  }),

  // -----------------------------------------------------------------------
  // Missouri
  // -----------------------------------------------------------------------
  "MO-DOR": agency({
    code: "MO-DOR",
    name: "Missouri Department of Revenue",
    level: "state",
    jurisdiction: "MO",
  }),
  "MO-DES": agency({
    code: "MO-DES",
    name: "Missouri Division of Employment Security",
    level: "state",
    jurisdiction: "MO",
  }),

  // -----------------------------------------------------------------------
  // Montana
  // -----------------------------------------------------------------------
  "MT-DOR": agency({
    code: "MT-DOR",
    name: "Montana Department of Revenue",
    level: "state",
    jurisdiction: "MT",
  }),
  "MT-DLI": agency({
    code: "MT-DLI",
    name: "Montana Department of Labor and Industry",
    level: "state",
    jurisdiction: "MT",
  }),

  // -----------------------------------------------------------------------
  // Nebraska
  // -----------------------------------------------------------------------
  "NE-DOR": agency({
    code: "NE-DOR",
    name: "Nebraska Department of Revenue",
    level: "state",
    jurisdiction: "NE",
  }),
  "NE-DOL": agency({
    code: "NE-DOL",
    name: "Nebraska Department of Labor",
    level: "state",
    jurisdiction: "NE",
  }),

  // -----------------------------------------------------------------------
  // Nevada
  // -----------------------------------------------------------------------
  "NV-DOT": agency({
    code: "NV-DOT",
    name: "Nevada Department of Taxation",
    level: "state",
    jurisdiction: "NV",
  }),
  "NV-DETR": agency({
    code: "NV-DETR",
    name: "Nevada Department of Employment, Training and Rehabilitation",
    level: "state",
    jurisdiction: "NV",
  }),

  // -----------------------------------------------------------------------
  // New Hampshire
  // -----------------------------------------------------------------------
  "NH-DRA": agency({
    code: "NH-DRA",
    name: "New Hampshire Department of Revenue Administration",
    level: "state",
    jurisdiction: "NH",
  }),
  "NH-NHES": agency({
    code: "NH-NHES",
    name: "New Hampshire Employment Security",
    level: "state",
    jurisdiction: "NH",
  }),

  // -----------------------------------------------------------------------
  // New Jersey
  // -----------------------------------------------------------------------
  "NJ-DOT": agency({
    code: "NJ-DOT",
    name: "New Jersey Division of Taxation",
    level: "state",
    jurisdiction: "NJ",
  }),
  "NJ-DOL": agency({
    code: "NJ-DOL",
    name: "New Jersey Department of Labor and Workforce Development",
    level: "state",
    jurisdiction: "NJ",
  }),

  // -----------------------------------------------------------------------
  // New Mexico
  // -----------------------------------------------------------------------
  "NM-TRD": agency({
    code: "NM-TRD",
    name: "New Mexico Taxation and Revenue Department",
    level: "state",
    jurisdiction: "NM",
  }),
  "NM-DWS": agency({
    code: "NM-DWS",
    name: "New Mexico Department of Workforce Solutions",
    level: "state",
    jurisdiction: "NM",
  }),

  // -----------------------------------------------------------------------
  // New York
  // -----------------------------------------------------------------------
  "NY-DTF": agency({
    code: "NY-DTF",
    name: "New York State Department of Taxation and Finance",
    level: "state",
    jurisdiction: "NY",
  }),
  "NY-DOL": agency({
    code: "NY-DOL",
    name: "New York State Department of Labor",
    level: "state",
    jurisdiction: "NY",
  }),
  "NY-WCB": agency({
    code: "NY-WCB",
    name: "New York State Workers' Compensation Board",
    level: "state",
    jurisdiction: "NY",
  }),
  "NYC-DOF": agency({
    code: "NYC-DOF",
    name: "NYC Department of Finance",
    level: "local",
    jurisdiction: "NYC",
  }),

  // -----------------------------------------------------------------------
  // North Carolina
  // -----------------------------------------------------------------------
  "NC-DOR": agency({
    code: "NC-DOR",
    name: "North Carolina Department of Revenue",
    level: "state",
    jurisdiction: "NC",
  }),
  "NC-DES": agency({
    code: "NC-DES",
    name: "North Carolina Division of Employment Security",
    level: "state",
    jurisdiction: "NC",
  }),
  "NC-IC": agency({
    code: "NC-IC",
    name: "North Carolina Industrial Commission",
    level: "state",
    jurisdiction: "NC",
  }),

  // -----------------------------------------------------------------------
  // North Dakota
  // -----------------------------------------------------------------------
  "ND-OST": agency({
    code: "ND-OST",
    name: "North Dakota Office of State Tax Commissioner",
    level: "state",
    jurisdiction: "ND",
  }),
  "ND-JSND": agency({
    code: "ND-JSND",
    name: "Job Service North Dakota",
    level: "state",
    jurisdiction: "ND",
  }),

  // -----------------------------------------------------------------------
  // Ohio
  // -----------------------------------------------------------------------
  "OH-ODT": agency({
    code: "OH-ODT",
    name: "Ohio Department of Taxation",
    level: "state",
    jurisdiction: "OH",
  }),
  "OH-ODJFS": agency({
    code: "OH-ODJFS",
    name: "Ohio Department of Job and Family Services",
    level: "state",
    jurisdiction: "OH",
  }),
  "OH-BWC": agency({
    code: "OH-BWC",
    name: "Ohio Bureau of Workers' Compensation",
    level: "state",
    jurisdiction: "OH",
  }),
  "OH-SOS": agency({
    code: "OH-SOS",
    name: "Ohio Secretary of State",
    level: "state",
    jurisdiction: "OH",
  }),
  "OH-PERRP": agency({
    code: "OH-PERRP",
    name: "Ohio Public Employment Risk Reduction Program",
    level: "state",
    jurisdiction: "OH",
  }),

  // -----------------------------------------------------------------------
  // Oklahoma
  // -----------------------------------------------------------------------
  "OK-TAX": agency({
    code: "OK-TAX",
    name: "Oklahoma Tax Commission",
    level: "state",
    jurisdiction: "OK",
  }),
  "OK-OESC": agency({
    code: "OK-OESC",
    name: "Oklahoma Employment Security Commission",
    level: "state",
    jurisdiction: "OK",
  }),

  // -----------------------------------------------------------------------
  // Oregon
  // -----------------------------------------------------------------------
  "OR-DOR": agency({
    code: "OR-DOR",
    name: "Oregon Department of Revenue",
    level: "state",
    jurisdiction: "OR",
  }),
  "OR-OED": agency({
    code: "OR-OED",
    name: "Oregon Employment Department",
    level: "state",
    jurisdiction: "OR",
  }),

  // -----------------------------------------------------------------------
  // Pennsylvania
  // -----------------------------------------------------------------------
  "PA-DOR": agency({
    code: "PA-DOR",
    name: "Pennsylvania Department of Revenue",
    level: "state",
    jurisdiction: "PA",
  }),
  "PA-DLI": agency({
    code: "PA-DLI",
    name: "Pennsylvania Department of Labor and Industry",
    level: "state",
    jurisdiction: "PA",
  }),

  // -----------------------------------------------------------------------
  // Rhode Island
  // -----------------------------------------------------------------------
  "RI-DOR": agency({
    code: "RI-DOR",
    name: "Rhode Island Division of Taxation",
    level: "state",
    jurisdiction: "RI",
  }),
  "RI-DLT": agency({
    code: "RI-DLT",
    name: "Rhode Island Department of Labor and Training",
    level: "state",
    jurisdiction: "RI",
  }),

  // -----------------------------------------------------------------------
  // South Carolina
  // -----------------------------------------------------------------------
  "SC-DOR": agency({
    code: "SC-DOR",
    name: "South Carolina Department of Revenue",
    level: "state",
    jurisdiction: "SC",
  }),
  "SC-DEW": agency({
    code: "SC-DEW",
    name: "South Carolina Department of Employment and Workforce",
    level: "state",
    jurisdiction: "SC",
  }),

  // -----------------------------------------------------------------------
  // South Dakota
  // -----------------------------------------------------------------------
  "SD-DOR": agency({
    code: "SD-DOR",
    name: "South Dakota Department of Revenue",
    level: "state",
    jurisdiction: "SD",
  }),
  "SD-DLR": agency({
    code: "SD-DLR",
    name: "South Dakota Department of Labor and Regulation",
    level: "state",
    jurisdiction: "SD",
  }),

  // -----------------------------------------------------------------------
  // Tennessee
  // -----------------------------------------------------------------------
  "TN-DOR": agency({
    code: "TN-DOR",
    name: "Tennessee Department of Revenue",
    level: "state",
    jurisdiction: "TN",
  }),
  "TN-TDLWD": agency({
    code: "TN-TDLWD",
    name: "Tennessee Department of Labor and Workforce Development",
    level: "state",
    jurisdiction: "TN",
  }),

  // -----------------------------------------------------------------------
  // Texas
  // -----------------------------------------------------------------------
  "TX-COMPTROLLER": agency({
    code: "TX-COMPTROLLER",
    name: "Texas Comptroller of Public Accounts",
    level: "state",
    jurisdiction: "TX",
  }),
  "TX-TWC": agency({
    code: "TX-TWC",
    name: "Texas Workforce Commission",
    level: "state",
    jurisdiction: "TX",
  }),
  "TX-DWC": agency({
    code: "TX-DWC",
    name: "Texas Division of Workers' Compensation",
    level: "state",
    jurisdiction: "TX",
  }),

  // -----------------------------------------------------------------------
  // Utah
  // -----------------------------------------------------------------------
  "UT-USTC": agency({
    code: "UT-USTC",
    name: "Utah State Tax Commission",
    level: "state",
    jurisdiction: "UT",
  }),
  "UT-DWS": agency({
    code: "UT-DWS",
    name: "Utah Department of Workforce Services",
    level: "state",
    jurisdiction: "UT",
  }),

  // -----------------------------------------------------------------------
  // Vermont
  // -----------------------------------------------------------------------
  "VT-DOT": agency({
    code: "VT-DOT",
    name: "Vermont Department of Taxes",
    level: "state",
    jurisdiction: "VT",
  }),
  "VT-DOL": agency({
    code: "VT-DOL",
    name: "Vermont Department of Labor",
    level: "state",
    jurisdiction: "VT",
  }),

  // -----------------------------------------------------------------------
  // Virginia
  // -----------------------------------------------------------------------
  "VA-TAX": agency({
    code: "VA-TAX",
    name: "Virginia Department of Taxation",
    level: "state",
    jurisdiction: "VA",
  }),
  "VA-VEC": agency({
    code: "VA-VEC",
    name: "Virginia Employment Commission",
    level: "state",
    jurisdiction: "VA",
  }),
  "VA-WCC": agency({
    code: "VA-WCC",
    name: "Virginia Workers' Compensation Commission",
    level: "state",
    jurisdiction: "VA",
  }),

  // -----------------------------------------------------------------------
  // Washington
  // -----------------------------------------------------------------------
  "WA-DOR": agency({
    code: "WA-DOR",
    name: "Washington State Department of Revenue",
    level: "state",
    jurisdiction: "WA",
  }),
  "WA-ESD": agency({
    code: "WA-ESD",
    name: "Washington Employment Security Department",
    level: "state",
    jurisdiction: "WA",
  }),
  "WA-LNI": agency({
    code: "WA-LNI",
    name: "Washington State Department of Labor and Industries",
    level: "state",
    jurisdiction: "WA",
  }),

  // -----------------------------------------------------------------------
  // West Virginia
  // -----------------------------------------------------------------------
  "WV-TAX": agency({
    code: "WV-TAX",
    name: "West Virginia State Tax Department",
    level: "state",
    jurisdiction: "WV",
  }),
  "WV-WORKFORCE": agency({
    code: "WV-WORKFORCE",
    name: "WorkForce West Virginia",
    level: "state",
    jurisdiction: "WV",
  }),

  // -----------------------------------------------------------------------
  // Wisconsin
  // -----------------------------------------------------------------------
  "WI-DOR": agency({
    code: "WI-DOR",
    name: "Wisconsin Department of Revenue",
    level: "state",
    jurisdiction: "WI",
  }),
  "WI-DWD": agency({
    code: "WI-DWD",
    name: "Wisconsin Department of Workforce Development",
    level: "state",
    jurisdiction: "WI",
  }),

  // -----------------------------------------------------------------------
  // Wyoming
  // -----------------------------------------------------------------------
  "WY-DOR": agency({
    code: "WY-DOR",
    name: "Wyoming Department of Revenue",
    level: "state",
    jurisdiction: "WY",
  }),
  "WY-DWS": agency({
    code: "WY-DWS",
    name: "Wyoming Department of Workforce Services",
    level: "state",
    jurisdiction: "WY",
  }),
};

/**
 * Look up an agency by its code. Returns undefined if not found.
 * Prefer this over indexing directly into AGENCIES for safety under
 * `noUncheckedIndexedAccess`.
 */
export function getAgency(code: string): AgencyDescriptor | undefined {
  return AGENCIES[code];
}

/**
 * List all agencies in the registry. Stable sort order by code.
 */
export function listAgencies(): AgencyDescriptor[] {
  return Object.values(AGENCIES).sort((a, b) => a.code.localeCompare(b.code));
}

/**
 * List agencies for a given jurisdiction (e.g. "OH", "CA", "US").
 */
export function listAgenciesByJurisdiction(
  jurisdiction: string,
): AgencyDescriptor[] {
  return listAgencies().filter((a) => a.jurisdiction === jurisdiction);
}

/**
 * Runtime registry extension — lets adapters register agencies not
 * covered by the built-in set. Throws on duplicate code.
 */
export function registerAgency(
  registry: AgencyRegistry,
  descriptor: AgencyDescriptor,
): AgencyRegistry {
  if (registry[descriptor.code] !== undefined) {
    throw new Error(
      `Agency code "${descriptor.code}" is already registered. ` +
        `Use a different code or mutate the existing entry directly.`,
    );
  }
  return { ...registry, [descriptor.code]: descriptor };
}
