import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { catchError, EMPTY, Subject, switchMap, tap } from 'rxjs';

import { AuthService } from '@core/auth/auth.service';
import { StatusBadge, type BadgeTone } from '@shared/components/status-badge/status-badge';
import { CurrencyIdrPipe } from '@shared/pipes/currency-idr-pipe';

import { DashboardService } from '../dashboard.service';

import type { Claim, ClaimStatus } from '@core/models/claim.model';
import type { Policy } from '@core/models/policy.model';

const CLAIM_STATUS_META: Record<ClaimStatus, { label: string; tone: BadgeTone }> = {
  SUBMITTED: { label: 'Diajukan', tone: 'info' },
  IN_REVIEW: { label: 'Dalam Evaluasi', tone: 'warning' },
  APPROVED: { label: 'Disetujui', tone: 'success' },
  REJECTED: { label: 'Ditolak', tone: 'danger' },
};

@Component({
  selector: 'app-dashboard-page',
  imports: [
    CurrencyIdrPipe,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    RouterLink,
    StatusBadge,
  ],
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.scss',
})
export class DashboardPage implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly dashboardService = inject(DashboardService);
  private readonly reload$ = new Subject<void>();

  protected readonly currentUser = this.authService.currentUser;
  protected readonly policies = signal<readonly Policy[]>([]);
  protected readonly claims = signal<readonly Claim[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly activePolicies = computed(() =>
    this.policies().filter((policy) => policy.status === 'ACTIVE'),
  );

  protected readonly totalActiveAnnualPremium = computed(() =>
    this.activePolicies().reduce((sum, policy) => sum + policy.annualPremium, 0),
  );

  protected readonly totalActiveCoverage = computed(() =>
    this.activePolicies().reduce((sum, policy) => sum + policy.coverageAmount, 0),
  );

  protected readonly pendingClaims = computed(() =>
    this.claims().filter((claim) => claim.status === 'SUBMITTED' || claim.status === 'IN_REVIEW'),
  );

  protected readonly approvedClaimCount = computed(
    () => this.claims().filter((claim) => claim.status === 'APPROVED').length,
  );

  protected readonly approvedClaimPercent = computed(() => {
    const total = this.claims().length;
    if (total === 0) {
      return 0;
    }

    return Math.round((this.approvedClaimCount() / total) * 100);
  });

  constructor() {
    this.reload$
      .pipe(
        tap(() => {
          this.isLoading.set(true);
          this.errorMessage.set(null);
        }),
        switchMap(() =>
          this.dashboardService.getPortfolioSnapshot().pipe(
            catchError(() => {
              this.errorMessage.set(
                'Gagal memuat ringkasan portofolio asuransi. Silakan coba kembali.',
              );
              this.isLoading.set(false);
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((snapshot) => {
        this.policies.set(snapshot.policies.data);
        this.claims.set(snapshot.claims.data);
        this.isLoading.set(false);
      });
  }

  ngOnInit(): void {
    this.retry();
  }

  protected retry(): void {
    this.reload$.next();
  }

  protected getClaimStatusMeta(status: ClaimStatus): { label: string; tone: BadgeTone } {
    return CLAIM_STATUS_META[status];
  }
}
