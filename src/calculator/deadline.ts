import { holidaysFor, isBusinessDay, isWeekend } from "../utils/holidays.js";
import { resolveStatute } from "../registry/statutes.js";

/**
 * Deadline calculator.
 *
 * Given a notice date and a statute rule (or jurisdiction + UGCS code
 * for lookup), compute the response/appeal deadline. Handles:
 *   - Calendar days vs business days
 *   - Federal holidays
 *   - State-specific holiday calendars (layered per holidaysFor())
 *   - Start-date rules (issue / received / postmark / service)
 *   - Weekend rollover: if the computed deadline falls on a weekend or
 *     holiday, it rolls forward to the next business day
 *
 * This class is side-effect free. It never mutates inputs.
 */

export interface DeadlineInput {
  issuedDate: string; // ISO YYYY-MM-DD
  receivedDate: string; // ISO YYYY-MM-DDTHH:mm:ssZ OR YYYY-MM-DD
  postmarkDate?: string;
  serviceDate?: string;
  daysAllowed: number;
  dayType: "calendar" | "business";
  startFrom: "issue_date" | "received_date" | "postmark_date" | "service_date";
  jurisdiction: string;
}

export interface DeadlineResult {
  deadline: string; // ISO YYYY-MM-DD
  computedAt: string; // ISO 8601 datetime (UTC)
  basis: string; // human-readable one-liner
  rolled_from_weekend_or_holiday: boolean;
}

/** Normalize any of YYYY-MM-DD or full ISO datetime to YYYY-MM-DD. */
function toDateOnly(input: string): string {
  return input.slice(0, 10);
}

/** ISO date → epoch ms (UTC midnight). */
function dateToMs(date: string): number {
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  return Date.UTC(y, m - 1, d);
}

/** Epoch ms → ISO YYYY-MM-DD (UTC). */
function msToDate(ms: number): string {
  const dt = new Date(ms);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Add N calendar days to an ISO date. */
function addCalendarDays(date: string, days: number): string {
  return msToDate(dateToMs(date) + days * 24 * 60 * 60 * 1000);
}

/**
 * Add N business days to an ISO date, skipping weekends and holidays
 * in the given jurisdiction.
 */
function addBusinessDays(
  date: string,
  days: number,
  jurisdiction: string,
): string {
  let current = date;
  let remaining = days;
  while (remaining > 0) {
    current = addCalendarDays(current, 1);
    if (isBusinessDay(current, jurisdiction)) remaining -= 1;
  }
  return current;
}

/**
 * If the given date is a weekend or holiday, roll it forward to the
 * next business day. Returns {date, rolled} so callers can report.
 */
function rollForwardIfNeeded(
  date: string,
  jurisdiction: string,
): { date: string; rolled: boolean } {
  if (isBusinessDay(date, jurisdiction)) return { date, rolled: false };
  let d = date;
  while (!isBusinessDay(d, jurisdiction)) d = addCalendarDays(d, 1);
  return { date: d, rolled: true };
}

export class PatraDeadlineCalculator {
  /**
   * Compute a deadline from explicit input.
   *
   * For calendar-day statutes, the weekend/holiday rollover applies
   * only to the final date (standard administrative practice).
   * For business-day statutes, weekends and holidays are skipped
   * throughout the count.
   */
  compute(input: DeadlineInput): DeadlineResult {
    const startIso = this.selectStartDate(input);

    const rawDeadline =
      input.dayType === "calendar"
        ? addCalendarDays(startIso, input.daysAllowed)
        : addBusinessDays(startIso, input.daysAllowed, input.jurisdiction);

    const { date: rolled, rolled: didRoll } = rollForwardIfNeeded(
      rawDeadline,
      input.jurisdiction,
    );

    return {
      deadline: rolled,
      computedAt: new Date().toISOString(),
      basis:
        `${input.daysAllowed} ${input.dayType} days from ${input.startFrom} ` +
        `(${startIso}) in jurisdiction ${input.jurisdiction}`,
      rolled_from_weekend_or_holiday: didRoll,
    };
  }

  /**
   * Convenience: compute a deadline by looking up the statute rule
   * from the registry. Returns undefined if no rule applies.
   */
  computeFromRegistry(args: {
    jurisdiction: string;
    ugcsCode: string;
    issuedDate: string;
    receivedDate: string;
    postmarkDate?: string;
    serviceDate?: string;
  }): DeadlineResult | undefined {
    const rule = resolveStatute(args.jurisdiction, args.ugcsCode);
    if (!rule) return undefined;
    return this.compute({
      issuedDate: args.issuedDate,
      receivedDate: args.receivedDate,
      postmarkDate: args.postmarkDate,
      serviceDate: args.serviceDate,
      daysAllowed: rule.days_allowed,
      dayType: rule.day_type,
      startFrom: rule.start_from,
      jurisdiction: args.jurisdiction,
    });
  }

  /**
   * Days remaining between "now" (UTC date) and the given deadline.
   * Negative if the deadline has passed. Ignores time-of-day.
   */
  daysUntil(deadline: string, nowIso?: string): number {
    const nowDate = toDateOnly(nowIso ?? new Date().toISOString());
    const msDelta = dateToMs(deadline) - dateToMs(nowDate);
    return Math.round(msDelta / (24 * 60 * 60 * 1000));
  }

  private selectStartDate(input: DeadlineInput): string {
    switch (input.startFrom) {
      case "issue_date":
        return toDateOnly(input.issuedDate);
      case "received_date":
        return toDateOnly(input.receivedDate);
      case "postmark_date":
        if (!input.postmarkDate) {
          throw new Error(
            "Statute requires postmark_date but none provided.",
          );
        }
        return toDateOnly(input.postmarkDate);
      case "service_date":
        if (!input.serviceDate) {
          throw new Error(
            "Statute requires service_date but none provided.",
          );
        }
        return toDateOnly(input.serviceDate);
    }
  }
}

/** Exported helpers so consumers don't have to instantiate the class. */
export const deadlineCalculator = new PatraDeadlineCalculator();

export { holidaysFor, isBusinessDay, isWeekend };
