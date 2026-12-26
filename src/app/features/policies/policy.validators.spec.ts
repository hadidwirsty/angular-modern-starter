import { FormControl, FormGroup } from '@angular/forms';
import { dateRangeValidator, minimumCoverageValidator } from './policy.validators';

describe('policy.validators', () => {
  describe('dateRangeValidator', () => {
    const validator = dateRangeValidator('effectiveDate', 'expiryDate');

    it('returns null when either date is empty', () => {
      const missingStart = new FormGroup({
        effectiveDate: new FormControl(''),
        expiryDate: new FormControl('2026-12-31'),
      });
      const missingEnd = new FormGroup({
        effectiveDate: new FormControl('2026-01-01'),
        expiryDate: new FormControl('   '),
      });

      expect(validator(missingStart)).toBeNull();
      expect(validator(missingEnd)).toBeNull();
    });

    it('returns null when expiryDate is strictly after effectiveDate', () => {
      const group = new FormGroup({
        effectiveDate: new FormControl('2026-01-01'),
        expiryDate: new FormControl('2026-12-31'),
      });

      expect(validator(group)).toBeNull();
    });

    it('returns dateRangeInvalid when expiryDate is equal to or earlier than effectiveDate', () => {
      const sameDay = new FormGroup({
        effectiveDate: new FormControl('2026-06-01'),
        expiryDate: new FormControl('2026-06-01'),
      });
      const reversed = new FormGroup({
        effectiveDate: new FormControl('2026-06-10'),
        expiryDate: new FormControl('2026-06-01'),
      });

      expect(validator(sameDay)).toEqual({ dateRangeInvalid: true });
      expect(validator(reversed)).toEqual({ dateRangeInvalid: true });
    });
  });

  describe('minimumCoverageValidator', () => {
    const validator = minimumCoverageValidator('premiumAmount', 'coverageAmount', 10);

    it('returns null when values are empty, non-positive, or non-numeric', () => {
      const emptyGroup = new FormGroup({
        premiumAmount: new FormControl<number | null>(null),
        coverageAmount: new FormControl<number | null>(null),
      });
      const zeroGroup = new FormGroup({
        premiumAmount: new FormControl(0),
        coverageAmount: new FormControl(5_000_000),
      });
      const nanGroup = new FormGroup({
        premiumAmount: new FormControl('abc'),
        coverageAmount: new FormControl(5_000_000),
      });

      expect(validator(emptyGroup)).toBeNull();
      expect(validator(zeroGroup)).toBeNull();
      expect(validator(nanGroup)).toBeNull();
    });

    it('returns null when coverage meets or exceeds the 10x multiplier boundary', () => {
      const exactBoundary = new FormGroup({
        premiumAmount: new FormControl(2_500_000),
        coverageAmount: new FormControl(25_000_000),
      });
      const aboveBoundary = new FormGroup({
        premiumAmount: new FormControl(2_500_000),
        coverageAmount: new FormControl(50_000_000),
      });

      expect(validator(exactBoundary)).toBeNull();
      expect(validator(aboveBoundary)).toBeNull();
    });

    it('returns coverageBelowMinimum with requiredMinimum when coverage is below 10x premium', () => {
      const group = new FormGroup({
        premiumAmount: new FormControl(2_500_000),
        coverageAmount: new FormControl(24_999_999),
      });

      expect(validator(group)).toEqual({
        coverageBelowMinimum: { requiredMinimum: 25_000_000 },
      });
    });
  });
});
