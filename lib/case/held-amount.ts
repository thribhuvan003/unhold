/** Compares the amount the user typed with the amount read from their notice. */

type CaseAmounts = {
  frozen_amount_paise: number | null;
  intake_json: unknown;
};

export type AmountConflict = { yoursInr: number; noticeInr: number; noticePaise: number };

export function heldAmountInr(row: CaseAmounts): string {
  const intake = (row.intake_json ?? {}) as Record<string, unknown>;
  return row.frozen_amount_paise != null
    ? String(Math.round(row.frozen_amount_paise / 100))
    : String(intake.amount_inr ?? '');
}

/**
 * Null when they agree, when either is unknown, or when the user has already
 * confirmed the amount against this notice. A notice with a new amount asks again.
 */
export function findAmountConflict(
  row: CaseAmounts,
  noticePaise: number | null | undefined,
): AmountConflict | null {
  const yoursInr = Number(heldAmountInr(row));
  if (!noticePaise || !Number.isFinite(yoursInr) || yoursInr <= 0) return null;
  const noticeInr = Math.round(noticePaise / 100);
  if (noticeInr === Math.round(yoursInr)) return null;
  const intake = (row.intake_json ?? {}) as Record<string, unknown>;
  if (intake.amount_checked_paise === noticePaise) return null;
  return { yoursInr, noticeInr, noticePaise };
}

/** True when a draft names a rupee amount other than the confirmed one. */
export function hasOtherAmount(text: string, amountInr: string): boolean {
  const allowed = Math.round(Number(amountInr));
  const found = text.matchAll(/(?:₹|\bRs\.?|\bINR)\s*([\d,]+(?:\.\d+)?)/gi);
  return [...found].some((m) => Math.round(Number(m[1].replace(/,/g, ''))) !== allowed);
}
