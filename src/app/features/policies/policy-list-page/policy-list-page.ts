import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  of,
  startWith,
  switchMap,
  tap,
} from 'rxjs';

import { StatusBadge, type BadgeTone } from '@shared/components/status-badge/status-badge';
import { CurrencyIdrPipe } from '@shared/pipes/currency-idr-pipe';

import { PolicyService } from '../policy.service';

import type {
  InsuranceType,
  Policy,
  PolicyFilterParams,
  PolicyStatus,
} from '@core/models/policy.model';

const STATUS_BADGE_MAP: Record<PolicyStatus, { label: string; tone: BadgeTone }> = {
  ACTIVE: { label: 'Aktif', tone: 'success' },
  PENDING: { label: 'Menunggu', tone: 'warning' },
  EXPIRED: { label: 'Kedaluwarsa', tone: 'neutral' },
  CANCELLED: { label: 'Dibatalkan', tone: 'danger' },
};

const INSURANCE_TYPE_LABELS: Record<InsuranceType, string> = {
  HEALTH: 'Kesehatan',
  LIFE: 'Jiwa',
  VEHICLE: 'Kendaraan',
  PROPERTY: 'Properti',
};

@Component({
  selector: 'app-policy-list-page',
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
  templateUrl: './policy-list-page.html',
  styleUrl: './policy-list-page.scss',
})
export class PolicyListPage {
  private readonly policyService = inject(PolicyService);

  protected readonly searchTerm = signal('');
  protected readonly selectedStatus = signal<PolicyStatus | 'ALL'>('ALL');
  protected readonly selectedType = signal<InsuranceType | 'ALL'>('ALL');
  protected readonly pageIndex = signal(0);
  protected readonly pageSize = signal(5);
  private readonly reloadTrigger = signal(0);

  protected readonly isLoading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly displayedColumns = [
    'policyNumber',
    'holderName',
    'insuranceType',
    'annualPremium',
    'status',
  ] as const;

  protected readonly statusOptions: readonly { value: PolicyStatus | 'ALL'; label: string }[] = [
    { value: 'ALL', label: 'Semua Status' },
    { value: 'ACTIVE', label: 'Aktif' },
    { value: 'PENDING', label: 'Menunggu' },
    { value: 'EXPIRED', label: 'Kedaluwarsa' },
    { value: 'CANCELLED', label: 'Dibatalkan' },
  ];

  protected readonly typeOptions: readonly { value: InsuranceType | 'ALL'; label: string }[] = [
    { value: 'ALL', label: 'Semua Produk' },
    { value: 'HEALTH', label: 'Kesehatan' },
    { value: 'LIFE', label: 'Jiwa' },
    { value: 'VEHICLE', label: 'Kendaraan' },
    { value: 'PROPERTY', label: 'Properti' },
  ];

  private readonly queryState = computed(() => ({
    search: this.searchTerm(),
    status: this.selectedStatus(),
    insuranceType: this.selectedType(),
    page: this.pageIndex() + 1,
    pageSize: this.pageSize(),
    reload: this.reloadTrigger(),
  }));

  private readonly policiesResult = toSignal(
    toObservable(this.queryState).pipe(
      debounceTime(300),
      distinctUntilChanged((prev, curr) => JSON.stringify(prev) === JSON.stringify(curr)),
      tap(() => {
        this.isLoading.set(true);
        this.errorMessage.set(null);
      }),
      switchMap(({ reload: _reload, ...filters }: PolicyFilterParams & { reload: number }) =>
        this.policyService.getPolicies(filters).pipe(
          map((response) => ({ response, failed: false })),
          catchError(() => {
            this.errorMessage.set('Gagal memuat daftar polis. Silakan coba kembali.');
            return of({
              response: {
                data: [] as readonly Policy[],
                pagination: { page: 1, pageSize: this.pageSize(), totalItems: 0, totalPages: 1 },
              },
              failed: true,
            });
          }),
        ),
      ),
      tap(() => this.isLoading.set(false)),
      startWith({
        response: {
          data: [] as readonly Policy[],
          pagination: { page: 1, pageSize: 5, totalItems: 0, totalPages: 1 },
        },
        failed: false,
      }),
    ),
    { requireSync: true },
  );

  protected readonly policies = computed(() => this.policiesResult().response.data);
  protected readonly totalItems = computed(
    () => this.policiesResult().response.pagination.totalItems,
  );
  protected readonly hasActiveFilters = computed(
    () =>
      this.searchTerm().trim() !== '' ||
      this.selectedStatus() !== 'ALL' ||
      this.selectedType() !== 'ALL',
  );

  protected onSearchChange(value: string): void {
    this.searchTerm.set(value);
    this.pageIndex.set(0);
  }

  protected onStatusChange(status: PolicyStatus | 'ALL'): void {
    this.selectedStatus.set(status);
    this.pageIndex.set(0);
  }

  protected onTypeChange(type: InsuranceType | 'ALL'): void {
    this.selectedType.set(type);
    this.pageIndex.set(0);
  }

  protected onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }

  protected resetFilters(): void {
    this.searchTerm.set('');
    this.selectedStatus.set('ALL');
    this.selectedType.set('ALL');
    this.pageIndex.set(0);
  }

  protected retry(): void {
    this.reloadTrigger.update((count) => count + 1);
  }

  protected getStatusMeta(status: PolicyStatus): { label: string; tone: BadgeTone } {
    return STATUS_BADGE_MAP[status];
  }

  protected getInsuranceTypeLabel(type: InsuranceType): string {
    return INSURANCE_TYPE_LABELS[type];
  }
}
