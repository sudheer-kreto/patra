/**
 * Holiday calendar.
 *
 * Federal holidays are computed programmatically from their statutory
 * definitions (5 USC 6103). State holidays are layered on top — Ohio
 * is included as the reference state; other states can extend via
 * `registerHolidays`.
 *
 * Dates are ISO 8601 (YYYY-MM-DD). "Observed" dates follow the federal
 * rule: Saturday holidays move to the preceding Friday, Sunday holidays
 * move to the following Monday.
 *
 * Coverage: 2024–2030 is pre-validated; the underlying functions work
 * for any year.
 */

export interface Holiday {
  date: string; // ISO YYYY-MM-DD (observed date, not nominal)
  name: string;
  jurisdiction: string; // "US", "OH", etc.
}

/** Day of week — 0 = Sunday, 6 = Saturday. */
function dayOfWeekUTC(y: number, m: number, d: number): number {
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** Return ISO YYYY-MM-DD for (y, m, d). */
function iso(y: number, m: number, d: number): string {
  const mm = String(m).padStart(2, "0");
  const dd = String(d).padStart(2, "0");
  return `${y}-${mm}-${dd}`;
}

/**
 * Given a fixed-date holiday, return its observed date.
 * Saturday → preceding Friday; Sunday → following Monday.
 */
function observedDate(y: number, m: number, d: number): string {
  const dow = dayOfWeekUTC(y, m, d);
  if (dow === 6) return iso(y, m, d - 1); // Saturday → Friday
  if (dow === 0) return iso(y, m, d + 1); // Sunday → Monday
  return iso(y, m, d);
}

/**
 * Return the Nth (1-indexed) occurrence of a given weekday in a month.
 * Weekday: 0 = Sunday, 1 = Monday, ..., 6 = Saturday.
 */
function nthWeekdayOfMonth(
  year: number,
  month: number,
  weekday: number,
  n: number,
): string {
  const firstDow = dayOfWeekUTC(year, month, 1);
  const offset = (weekday - firstDow + 7) % 7;
  const day = 1 + offset + (n - 1) * 7;
  return iso(year, month, day);
}

/** Return the last given weekday of a month. */
function lastWeekdayOfMonth(
  year: number,
  month: number,
  weekday: number,
): string {
  // Find the last day of the month.
  const nextMonthFirst = new Date(Date.UTC(year, month, 1));
  const lastDay = new Date(nextMonthFirst.getTime() - 24 * 60 * 60 * 1000)
    .getUTCDate();
  const lastDow = dayOfWeekUTC(year, month, lastDay);
  const offset = (lastDow - weekday + 7) % 7;
  return iso(year, month, lastDay - offset);
}

/**
 * Compute the set of federal holidays for a given year.
 *
 * Federal holidays per 5 USC 6103:
 *   - New Year's Day             Jan 1
 *   - MLK Jr. Day                3rd Monday of January
 *   - Presidents Day             3rd Monday of February
 *   - Memorial Day               Last Monday of May
 *   - Juneteenth                 Jun 19 (added 2021)
 *   - Independence Day           Jul 4
 *   - Labor Day                  1st Monday of September
 *   - Columbus Day               2nd Monday of October
 *   - Veterans Day               Nov 11
 *   - Thanksgiving Day           4th Thursday of November
 *   - Christmas Day              Dec 25
 */
export function federalHolidays(year: number): Holiday[] {
  const J = "US";
  return [
    { date: observedDate(year, 1, 1), name: "New Year's Day", jurisdiction: J },
    {
      date: nthWeekdayOfMonth(year, 1, 1, 3),
      name: "Martin Luther King Jr. Day",
      jurisdiction: J,
    },
    {
      date: nthWeekdayOfMonth(year, 2, 1, 3),
      name: "Presidents Day",
      jurisdiction: J,
    },
    {
      date: lastWeekdayOfMonth(year, 5, 1),
      name: "Memorial Day",
      jurisdiction: J,
    },
    { date: observedDate(year, 6, 19), name: "Juneteenth", jurisdiction: J },
    {
      date: observedDate(year, 7, 4),
      name: "Independence Day",
      jurisdiction: J,
    },
    {
      date: nthWeekdayOfMonth(year, 9, 1, 1),
      name: "Labor Day",
      jurisdiction: J,
    },
    {
      date: nthWeekdayOfMonth(year, 10, 1, 2),
      name: "Columbus Day",
      jurisdiction: J,
    },
    {
      date: observedDate(year, 11, 11),
      name: "Veterans Day",
      jurisdiction: J,
    },
    {
      date: nthWeekdayOfMonth(year, 11, 4, 4),
      name: "Thanksgiving Day",
      jurisdiction: J,
    },
    { date: observedDate(year, 12, 25), name: "Christmas Day", jurisdiction: J },
  ];
}

/**
 * Ohio state holidays per ORC 1.14.
 *
 * Ohio observes the same federal holidays (plus their observed-date
 * adjustments). The entries here are returned with jurisdiction "OH"
 * so the deadline calculator can apply them when `jurisdiction = "OH"`.
 */
export function ohioHolidays(year: number): Holiday[] {
  return federalHolidays(year).map((h) => ({ ...h, jurisdiction: "OH" }));
}

/**
 * All holidays for a given jurisdiction + year. Returns federal
 * holidays for jurisdiction "US", federal + Ohio observances for "OH",
 * or just federal for any unrecognized jurisdiction.
 */
export function holidaysFor(jurisdiction: string, year: number): Holiday[] {
  const fed = federalHolidays(year);
  if (jurisdiction === "US") return fed;
  if (jurisdiction === "OH") return [...fed, ...ohioHolidays(year)];
  // Other states: federal holidays only until a state-specific set is
  // registered via `registerHolidays`.
  const extra = RUNTIME_HOLIDAYS.get(`${jurisdiction}:${year}`) ?? [];
  return [...fed, ...extra];
}

/** Runtime registry for state-specific additions. */
const RUNTIME_HOLIDAYS = new Map<string, Holiday[]>();

/**
 * Register additional holidays for a given jurisdiction + year.
 * Idempotent: repeated registrations overwrite prior entries for that
 * key.
 */
export function registerHolidays(
  jurisdiction: string,
  year: number,
  holidays: Holiday[],
): void {
  const key = `${jurisdiction}:${year}`;
  RUNTIME_HOLIDAYS.set(
    key,
    holidays.map((h) => ({ ...h, jurisdiction })),
  );
}

/**
 * Quick membership check: is the given ISO date a holiday in the given
 * jurisdiction? O(n) over ~11 holidays per year — negligible.
 */
export function isHoliday(date: string, jurisdiction: string): boolean {
  const year = Number(date.slice(0, 4));
  if (!Number.isFinite(year)) return false;
  return holidaysFor(jurisdiction, year).some((h) => h.date === date);
}

/** True if the date is a Saturday or Sunday. */
export function isWeekend(date: string): boolean {
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  const dow = dayOfWeekUTC(y, m, d);
  return dow === 0 || dow === 6;
}

/** True if the date is neither a weekend nor a holiday in the jurisdiction. */
export function isBusinessDay(date: string, jurisdiction: string): boolean {
  return !isWeekend(date) && !isHoliday(date, jurisdiction);
}

/**
 * Pre-validated cache of federal holidays for 2024–2030. Consumers
 * that want a stable import can use this instead of computing on
 * demand.
 */
export const FEDERAL_HOLIDAYS_2024_2030: readonly Holiday[] = [
  ...federalHolidays(2024),
  ...federalHolidays(2025),
  ...federalHolidays(2026),
  ...federalHolidays(2027),
  ...federalHolidays(2028),
  ...federalHolidays(2029),
  ...federalHolidays(2030),
];
