import { describe, expect, it } from 'vitest';
import { findAmountConflict, hasOtherAmount } from '@/lib/case/held-amount';

const row = (paise: number | null, intake = {}) => ({ frozen_amount_paise: paise, intake_json: intake });

describe('held amount', () => {
  it('flags a notice that disagrees with the user', () => {
    expect(findAmountConflict(row(1_800_000), 180_000)).toEqual({
      yoursInr: 18000,
      noticeInr: 1800,
      noticePaise: 180_000,
    });
  });

  it('stays quiet when they agree or one is unknown', () => {
    expect(findAmountConflict(row(180_000), 180_000)).toBeNull();
    expect(findAmountConflict(row(null), 180_000)).toBeNull();
    expect(findAmountConflict(row(180_000), null)).toBeNull();
  });

  it('asks once per notice amount', () => {
    const confirmed = row(1_800_000, { amount_checked_paise: 180_000 });
    expect(findAmountConflict(confirmed, 180_000)).toBeNull();
    expect(findAmountConflict(confirmed, 250_000)).not.toBeNull();
  });

  it('spots a draft with an amount nobody confirmed', () => {
    expect(hasOtherAmount('about Rs. 1,800 is held', '1800')).toBe(false);
    expect(hasOtherAmount('about ₹18,000 is held', '1800')).toBe(true);
    expect(hasOtherAmount('about Rs 500 is held', '')).toBe(true);
  });
});
