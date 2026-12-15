import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { catchError, debounceTime, EMPTY, Subject, switchMap, tap } from 'rxjs';

import { StatusBadge, type BadgeTone } from '@shared/components/status-badge/status-badge';
import { CurrencyIdrPipe } from '@shared/pipes/currency-idr-pipe';

import { ClaimService } from '../claim.service';

import type { Claim, ClaimFilterParams, ClaimStatus } from '@core/models/claim.model';

const CLAIM_STATUS_BADGE_MAP: Record<ClaimStatus, { label: string; tone: BadgeTone }> = {
  SUBMITTED: { label: 'Diajukan', tone: 'info' },
  IN_REVIEW: { label: 'Dalam Evaluasi', tone: 'warning' },
  APPROVED: { label: 'Disetujui', tone: 'success' },
  REJECTED: { label: 'Ditolak', tone: 'danger' },
};

@Component({
  selector: 'app-claim-list-page',
  imports: [
    CurrencyIdrPipe,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatSelectModule,
    MatTableModule,
    RouterLink,
    StatusBadge,
  ],
  templateUrl: './claim-list-page.html',
  styleUrl: './claim-list-page.scss',
})
export class ClaimListPage implements OnInit {
  private readonly claimService = inject(ClaimService);
  private readonly reload$ = new Subject<ClaimFilterParams>();

  protected readonly searchTerm = signal('');
  protected readonly selectedStatus = signal<ClaimStatus | 'ALL'>('ALL');
  protected readonly pageIndex = signal(0);
  protected readonly pageSize = signal(5);

  protected readonly claims = signal<readonly Claim[]>([]);
  protected readonly totalItems = signal(0);
  protected readonly isLoading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly displayedColumns = [
    'claimNumber',
    'policyNumber',
    'claimantName',
    'incidentDate',
    'claimedAmount',
    'status',
  ] as const;

  protected readonly statusOptions: readonly { value: ClaimStatus | 'ALL'; label: string }[] = [
    { value: 'ALL', label: 'Semua Status' },
    { value: 'SUBMITTED', label: 'Diajukan' },
    { value: 'IN_REVIEW', label: 'Dalam Evaluasi' },
    { value: 'APPROVED', label: 'Disetujui' },
    { value: 'REJECTED', label: 'Ditolak' },
  ];

  protected readonly hasActiveFilters = computed(
    () => this.searchTerm().trim() !== '' || this.selectedStatus() !== 'ALL',
  );

  constructor() {
    this.reload$
      .pipe(
        debounceTime(250),
        tap(() => {
          this.isLoading.set(true);
          this.errorMessage.set(null);
        }),
        switchMap((filters) =>
          this.claimService.getClaims(filters).pipe(
            catchError(() => {
              this.errorMessage.set(
                'Gagal memuat daftar klaim. Periksa koneksi Anda lalu coba kembali.',
              );
              this.claims.set([]);
              this.totalItems.set(0);
              this.isLoading.set(false);
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((response) => {
        this.claims.set(response.data);
        this.totalItems.set(response.pagination.totalItems);
        this.isLoading.set(false);
      });
  }

  ngOnInit(): void {
    this.triggerFetch();
  }

  protected onSearchChange(value: string): void {
    this.searchTerm.set(value);
    this.pageIndex.set(0);
    this.triggerFetch();
  }

  protected onStatusChange(status: ClaimStatus | 'ALL'): void {
    this.selectedStatus.set(status);
    this.pageIndex.set(0);
    this.triggerFetch();
  }

  protected onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    this.triggerFetch();
  }

  protected resetFilters(): void {
    this.searchTerm.set('');
    this.selectedStatus.set('ALL');
    this.pageIndex.set(0);
    this.triggerFetch();
  }

  protected retry(): void {
    this.triggerFetch();
  }

  protected getStatusMeta(status: ClaimStatus): { label: string; tone: BadgeTone } {
    return CLAIM_STATUS_BADGE_MAP[status];
  }

  private triggerFetch(): void {
    this.reload$.next({
      search: this.searchTerm(),
      status: this.selectedStatus(),
      page: this.pageIndex() + 1,
      pageSize: this.pageSize(),
    });
  }
}
