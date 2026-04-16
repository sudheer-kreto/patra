import { describe, it, expect } from "vitest";
import {
  PatraDeadlineCalculator,
  deadlineCalculator,
} from "../src/calculator/deadline.js";
import {
  federalHolidays,
  isBusinessDay,
  isHoliday,
  isWeekend,
} from "../src/utils/holidays.js";

describe("PatraDeadlineCalculator — calendar days", () => {
  const calc = new PatraDeadlineCalculator();

  it("adds 30 calendar days from issue date", () => {
    const res = calc.compute({
      issuedDate: "2026-02-10",
      receivedDate: "2026-02-12T10:00:00Z",
      daysAllowed: 30,
      dayType: "calendar",
      startFrom: "issue_date",
      jurisdiction: "US",
    });
    // 2026-02-10 + 30d = 2026-03-12 (Thursday). Not a holiday.
    expect(res.deadline).toBe("2026-03-12");
    expect(res.rolled_from_weekend_or_holiday).toBe(false);
  });

  it("rolls forward if deadline falls on a weekend", () => {
    const res = calc.compute({
      issuedDate: "2026-03-06", // Friday
      receivedDate: "2026-03-06T10:00:00Z",
      daysAllowed: 1, // → 2026-03-07 Saturday
      dayType: "calendar",
      startFrom: "issue_date",
      jurisdiction: "US",
    });
    expect(res.deadline).toBe("2026-03-09"); // Monday
    expect(res.rolled_from_weekend_or_holiday).toBe(true);
  });

  it("rolls forward if deadline falls on a federal holiday", () => {
    // 2026-07-03 is Fri observed for Independence Day (Jul 4 is Sat in 2026).
    // Actually Jul 4 2026 is a Saturday, so observed = Jul 3 (Friday).
    // Pick an issue date such that +N lands on Jul 3, 2026.
    const res = calc.compute({
      issuedDate: "2026-07-02", // Thursday
      receivedDate: "2026-07-02T10:00:00Z",
      daysAllowed: 1, // → 2026-07-03 (observed Independence Day)
      dayType: "calendar",
      startFrom: "issue_date",
      jurisdiction: "US",
    });
    expect(res.deadline).toBe("2026-07-06"); // Rolls to Monday
    expect(res.rolled_from_weekend_or_holiday).toBe(true);
  });
});

describe("PatraDeadlineCalculator — business days", () => {
  const calc = new PatraDeadlineCalculator();

  it("adds 3 business days skipping weekends (ICE NOI)", () => {
    // 2026-04-14 Tuesday + 3 business days = 2026-04-17 Friday.
    const res = calc.compute({
      issuedDate: "2026-04-14",
      receivedDate: "2026-04-14T15:00:00Z",
      serviceDate: "2026-04-14",
      daysAllowed: 3,
      dayType: "business",
      startFrom: "service_date",
      jurisdiction: "US",
    });
    expect(res.deadline).toBe("2026-04-17");
  });

  it("adds 15 business days skipping weekends (OSHA contest)", () => {
    // 2026-03-27 (Friday) + 15 business days.
    // Business days: Mon 3/30, Tue 3/31, Wed 4/1, Thu 4/2, Fri 4/3,
    // Mon 4/6, Tue 4/7, Wed 4/8, Thu 4/9, Fri 4/10,
    // Mon 4/13, Tue 4/14, Wed 4/15, Thu 4/16, Fri 4/17. → 2026-04-17.
    const res = calc.compute({
      issuedDate: "2026-03-25",
      receivedDate: "2026-03-27T16:45:00Z",
      daysAllowed: 15,
      dayType: "business",
      startFrom: "received_date",
      jurisdiction: "US",
    });
    expect(res.deadline).toBe("2026-04-17");
  });

  it("skips a federal holiday while counting business days", () => {
    // From 2026-05-22 (Friday), count 2 business days. Memorial Day
    // 2026 is the last Monday of May → 2026-05-25. So next two
    // business days are 5/26 (Tue), 5/27 (Wed). Deadline = 5/27.
    const res = calc.compute({
      issuedDate: "2026-05-22",
      receivedDate: "2026-05-22T10:00:00Z",
      daysAllowed: 2,
      dayType: "business",
      startFrom: "issue_date",
      jurisdiction: "US",
    });
    expect(res.deadline).toBe("2026-05-27");
  });
});

describe("PatraDeadlineCalculator — registry lookup", () => {
  it("resolves Ohio ODT billing deadline via statute registry", () => {
    const res = deadlineCalculator.computeFromRegistry({
      jurisdiction: "OH",
      ugcsCode: "TAX-STATE-BILL-001",
      issuedDate: "2026-03-15",
      receivedDate: "2026-03-18T14:22:00Z",
    });
    expect(res).toBeDefined();
    // 2026-03-15 + 60 calendar days = 2026-05-14 (Thursday).
    expect(res!.deadline).toBe("2026-05-14");
  });

  it("resolves IRS CP2000 deadline via statute registry", () => {
    const res = deadlineCalculator.computeFromRegistry({
      jurisdiction: "US",
      ugcsCode: "TAX-FED-AUDIT-001",
      issuedDate: "2026-02-10",
      receivedDate: "2026-02-18T09:15:00Z",
    });
    expect(res).toBeDefined();
    expect(res!.deadline).toBe("2026-03-12");
  });
});

describe("PatraDeadlineCalculator — daysUntil", () => {
  it("returns positive when deadline is in the future", () => {
    const days = deadlineCalculator.daysUntil(
      "2026-05-01",
      "2026-04-16T00:00:00Z",
    );
    expect(days).toBe(15);
  });

  it("returns negative when deadline has passed", () => {
    const days = deadlineCalculator.daysUntil(
      "2026-04-01",
      "2026-04-16T00:00:00Z",
    );
    expect(days).toBe(-15);
  });
});

describe("Holiday helpers", () => {
  it("computes federal holidays for 2026", () => {
    const h = federalHolidays(2026);
    expect(h).toHaveLength(11);
    const names = h.map((x) => x.name);
    expect(names).toContain("New Year's Day");
    expect(names).toContain("Juneteenth");
    expect(names).toContain("Thanksgiving Day");
  });

  it("identifies weekends", () => {
    expect(isWeekend("2026-04-18")).toBe(true); // Saturday
    expect(isWeekend("2026-04-19")).toBe(true); // Sunday
    expect(isWeekend("2026-04-20")).toBe(false); // Monday
  });

  it("identifies federal holidays", () => {
    expect(isHoliday("2026-01-01", "US")).toBe(true);
    expect(isHoliday("2026-07-04", "US")).toBe(false); // Saturday
    expect(isHoliday("2026-07-03", "US")).toBe(true); // Observed Friday
    expect(isHoliday("2026-11-26", "US")).toBe(true); // Thanksgiving 2026
  });

  it("identifies business days", () => {
    expect(isBusinessDay("2026-04-20", "US")).toBe(true); // Monday
    expect(isBusinessDay("2026-04-18", "US")).toBe(false); // Saturday
    expect(isBusinessDay("2026-01-01", "US")).toBe(false); // Holiday
  });
});
