import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { ClaimService } from '../claim.service';
import { getLocalTodayIso, notFutureDateValidator } from '../claim.validators';

import type { ApiErrorResponse } from '@core/models/api-error.model';

const POLICY_NUMBER_PATTERN = /^\s*POL-\d{4}-\d{4,}\s*$/i;

@Component({
  selector: 'app-claim-create-page',
  imports: [
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    ReactiveFormsModule,
    RouterLink,
  ],
  templateUrl: './claim-create-page.html',
  styleUrl: './claim-create-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClaimCreatePage {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly claimService = inject(ClaimService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly todayIso = getLocalTodayIso();
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly claimForm = this.fb.group({
    policyNumber: ['', [Validators.required, Validators.pattern(POLICY_NUMBER_PATTERN)]],
    claimantName: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(120)]],
    incidentDate: ['', [Validators.required, notFutureDateValidator()]],
    claimedAmount: [0, [Validators.required, Validators.min(100000)]],
    description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
  });

  protected onSubmit(): void {
    if (this.isSubmitting()) {
      return;
    }

    if (this.claimForm.invalid) {
      this.claimForm.markAllAsTouched();
      return;
    }

    this.errorMessage.set(null);
    this.isSubmitting.set(true);

    const raw = this.claimForm.getRawValue();

    this.claimService
      .createClaim({
        policyNumber: raw.policyNumber.trim().toUpperCase(),
        claimantName: raw.claimantName.trim(),
        incidentDate: raw.incidentDate,
        claimedAmount: Number(raw.claimedAmount),
        description: raw.description.trim(),
      })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isSubmitting.set(false)),
      )
      .subscribe({
        next: (created) => {
          this.snackBar.open(`Klaim ${created.claimNumber} berhasil diajukan.`, 'Tutup', {
            duration: 4000,
          });
          void this.router.navigate(['/claims']);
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

    return 'Gagal mengajukan klaim baru. Periksa kembali isian formulir Anda.';
  }
}
