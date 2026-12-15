import type { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function dateRangeValidator(startKey: string, endKey: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const startValue = String(group.get(startKey)?.value ?? '').trim();
    const endValue = String(group.get(endKey)?.value ?? '').trim();

    if (!startValue || !endValue) {
      return null;
    }

    return endValue > startValue ? null : { dateRangeInvalid: true };
  };
}

export function minimumCoverageValidator(
  premiumKey: string,
  coverageKey: string,
  multiplier = 10,
): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const rawPremium = group.get(premiumKey)?.value;
    const rawCoverage = group.get(coverageKey)?.value;
    const premium = Number(rawPremium);
    const coverage = Number(rawCoverage);

    if (
      rawPremium === null ||
      rawPremium === '' ||
      rawCoverage === null ||
      rawCoverage === '' ||
      !Number.isFinite(premium) ||
      !Number.isFinite(coverage) ||
      premium <= 0 ||
      coverage <= 0
    ) {
      return null;
    }

    const requiredMinimum = premium * multiplier;
    return coverage >= requiredMinimum ? null : { coverageBelowMinimum: { requiredMinimum } };
  };
}
