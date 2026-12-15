import type { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function getLocalTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function notFutureDateValidator(
  todayProvider: () => string = getLocalTodayIso,
): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = String(control.value ?? '').trim();
    if (!value) {
      return null;
    }

    return value <= todayProvider() ? null : { futureDate: true };
  };
}
