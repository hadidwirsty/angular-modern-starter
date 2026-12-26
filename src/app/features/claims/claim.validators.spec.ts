import { FormControl } from '@angular/forms';
import { getLocalTodayIso, notFutureDateValidator } from './claim.validators';

describe('claim.validators', () => {
  describe('getLocalTodayIso', () => {
    it('formats local date as YYYY-MM-DD', () => {
      expect(getLocalTodayIso()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });

  describe('notFutureDateValidator', () => {
    const validator = notFutureDateValidator(() => '2026-12-15');

    it('returns null when control value is empty', () => {
      expect(validator(new FormControl(''))).toBeNull();
      expect(validator(new FormControl('   '))).toBeNull();
      expect(validator(new FormControl<string | null>(null))).toBeNull();
    });

    it('returns null for past dates and today', () => {
      expect(validator(new FormControl('2026-12-14'))).toBeNull();
      expect(validator(new FormControl('2026-12-15'))).toBeNull();
    });

    it('returns futureDate error when date is after today', () => {
      expect(validator(new FormControl('2026-12-16'))).toEqual({ futureDate: true });
    });
  });
});
