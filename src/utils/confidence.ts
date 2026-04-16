import type { ActionRequired, PatraNotice, Urgency } from "../types/notice.js";

/**
 * Priority score computation.
 *
 * Returns a 0–100 integer combining:
 *   - urgency              (weight 0–40)
 *   - deadline proximity   (weight 0–40)
 *   - action required      (weight 0–10)
 *   - amount due magnitude (weight 0–10)
 *
 * Per CLAUDE-level spec — see README §Confidence Scoring.
 */

const URGENCY_WEIGHTS: Record<Urgency, number> = {
  CRITICAL: 40,
  TIME_SENSITIVE: 30,
  ROUTINE: 10,
  INFORMATIONAL: 0,
};

const ACTION_WEIGHTS: Record<ActionRequired, number> = {
  PAY: 10,
  APPEAR: 10,
  RESPOND: 8,
  FILE: 8,
  APPEAL: 8,
  CORRECT: 5,
  PROVIDE_DOCS: 5,
  REVIEW: 3,
  NONE: 0,
};

function deadlineWeight(
  responseDeadline: string | undefined,
  receivedIso: string,
): number {
  if (!responseDeadline) return 0;
  const received = new Date(receivedIso).getTime();
  const deadline = new Date(responseDeadline + "T00:00:00Z").getTime();
  const days = Math.round((deadline - received) / (24 * 60 * 60 * 1000));
  if (days < 3) return 40;
  if (days < 7) return 25;
  if (days < 14) return 15;
  if (days < 30) return 5;
  return 0;
}

function amountWeight(amountDue: number | undefined): number {
  if (amountDue === undefined) return 0;
  if (amountDue > 10000) return 10;
  if (amountDue > 1000) return 5;
  return 0;
}

/**
 * Compute priority_score for a notice. Pure function — safe to call
 * from any context.
 */
export function computePriorityScore(
  notice: Pick<
    PatraNotice,
    "urgency" | "action_required" | "dates" | "financial"
  >,
): number {
  const raw =
    URGENCY_WEIGHTS[notice.urgency] +
    deadlineWeight(notice.dates.response_deadline, notice.dates.received) +
    ACTION_WEIGHTS[notice.action_required] +
    amountWeight(notice.financial?.amount_due);
  return Math.max(0, Math.min(100, Math.round(raw)));
}
