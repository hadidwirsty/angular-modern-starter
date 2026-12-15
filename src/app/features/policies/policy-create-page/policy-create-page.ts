import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, RouterLink } from '@angular/router';
import { finalize, startWith } from 'rxjs';

import { CurrencyIdrPipe } from '@shared/pipes/currency-idr-pipe';

import { PolicyService } from '../policy.service';
import { dateRangeValidator, minimumCoverageValidator } from '../policy.validators';

import type { ApiErrorResponse } from '@core/models/api-error.model';
import type { InsuranceType } from '@core/models/policy.model';

const INSURANCE_TYPE_OPTIONS: readonly { value: InsuranceType; label: string }[] = [
  { value: 'HEALTH', label: 'Asuransi Kesehatan' },
  { value: 'LIFE', label: 'Asuransi Jiwa' },
  { value: 'VEHICLE', label: 'Asuransi Kendaraan' },
  { value: 'PROPERTY', label: 'Asuransi Properti' },
];

@Component({
  selector: 'app-policy-create-page',
  imports: [
    CurrencyIdrPipe,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    ReactiveFormsModule,
    RouterLink,
  ],
  templateUrl: './policy-create-page.html',
  styleUrl: './policy-create-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PolicyCreatePage {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly policyService = inject(PolicyService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly insuranceTypeOptions = INSURANCE_TYPE_OPTIONS;
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly policyForm = this.fb.group(
    {
      holderName: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(120)]],
      insuranceType: ['HEALTH' as InsuranceType, [Validators.required]],
      annualPremium: [0, [Validators.required, Validators.min(100000)]],
      coverageAmount: [0, [Validators.required, Validators.min(1000000)]],
      effectiveDate: ['', [Validators.required]],
      expiryDate: ['', [Validators.required]],
    },
    {
      validators: [
        dateRangeValidator('effectiveDate', 'expiryDate'),
        minimumCoverageValidator('annualPremium', 'coverageAmount', 10),
      ],
    },
  );

  private readonly formValue = toSignal(
    this.policyForm.valueChanges.pipe(startWith(this.policyForm.getRawValue())),
    { initialValue: this.policyForm.getRawValue() },
  );

  protected readonly minimumCoverageRequired = computed(() => {
    const premium = Number(this.formValue().annualPremium ?? 0);
    return Number.isFinite(premium) && premium > 0 ? premium * 10 : 0;
  });

  protected get showDateRangeError(): boolean {
    const start = this.policyForm.controls.effectiveDate;
    const end = this.policyForm.controls.expiryDate;
    return (
      this.policyForm.hasError('dateRangeInvalid') &&
      (start.touched || start.dirty) &&
      (end.touched || end.dirty)
    );
  }

  protected get showCoverageRatioError(): boolean {
    const premium = this.policyForm.controls.annualPremium;
    const coverage = this.policyForm.controls.coverageAmount;
    return (
      this.policyForm.hasError('coverageBelowMinimum') &&
      (premium.touched || premium.dirty) &&
      (coverage.touched || coverage.dirty)
    );
  }

  protected onSubmit(): void {
    if (this.isSubmitting()) {
      return;
    }

    if (this.policyForm.invalid) {
      this.policyForm.markAllAsTouched();
      return;
    }

    this.errorMessage.set(null);
    this.isSubmitting.set(true);

    const raw = this.policyForm.getRawValue();

    this.policyService
      .createPolicy({
        holderName: raw.holderName.trim(),
        insuranceType: raw.insuranceType,
        annualPremium: Number(raw.annualPremium),
        coverageAmount: Number(raw.coverageAmount),
        effectiveDate: raw.effectiveDate,
        expiryDate: raw.expiryDate,
      })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isSubmitting.set(false)),
      )
      .subscribe({
        next: (created) => {
          this.snackBar.open(`Polis ${created.policyNumber} berhasil diterbitkan.`, 'Tutup', {
            duration: 4000,
          });
          void this.router.navigate(['/policies']);
        },
        error: (err: unknown) => {
          this.errorMessage.set(this.extractErrorMessage(err));
        },
      });
  }

  private extractErrorMessage(err: unknown): string {
    if (err instanceof HttpErrorResponse) {
      const payload = err.error as Partial<ApiErrorResponse> | null;
      if (payload && typeof payload.message === 'string' && payload.message.trim().length > 0) {
        return payload.message;
      }
    }

    return 'Gagal menerbitkan polis baru. Periksa kembali isian formulir Anda.';
  }
}
