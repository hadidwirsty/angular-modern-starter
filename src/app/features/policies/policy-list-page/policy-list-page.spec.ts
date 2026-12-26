import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { PolicyService } from '../policy.service';

import { PolicyListPage } from './policy-list-page';

import type { PaginatedResponse } from '@core/models/pagination.model';
import type { Policy } from '@core/models/policy.model';

describe('PolicyListPage', () => {
  const samplePolicies: readonly Policy[] = [
    {
      id: 'pol-001',
      policyNumber: 'POL-2026-0001',
      holderName: 'PT Nusantara Logistik',
      insuranceType: 'VEHICLE',
      status: 'ACTIVE',
      annualPremium: 18500000,
      coverageAmount: 850000000,
      effectiveDate: '2026-01-15',
      expiryDate: '2027-01-15',
    },
  ];

  let policyServiceSpy: jasmine.SpyObj<PolicyService>;

  beforeEach(() => {
    policyServiceSpy = jasmine.createSpyObj<PolicyService>('PolicyService', ['getPolicies']);
  });

  const createComponent = async (): Promise<ComponentFixture<PolicyListPage>> => {
    await TestBed.configureTestingModule({
      imports: [PolicyListPage],
      providers: [provideRouter([]), { provide: PolicyService, useValue: policyServiceSpy }],
    }).compileComponents();

    const fixture = TestBed.createComponent(PolicyListPage);
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 350));
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  };

  it('renders policies returned by PolicyService', async () => {
    const response: PaginatedResponse<Policy> = {
      data: samplePolicies,
      pagination: { page: 1, pageSize: 5, totalItems: 1, totalPages: 1 },
    };
    policyServiceSpy.getPolicies.and.returnValue(of(response));

    const fixture = await createComponent();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';

    expect(text).toContain('POL-2026-0001');
    expect(text).toContain('PT Nusantara Logistik');
    expect(text).toContain('Aktif');
  });

  it('renders empty state when no policies exist', async () => {
    policyServiceSpy.getPolicies.and.returnValue(
      of({ data: [], pagination: { page: 1, pageSize: 5, totalItems: 0, totalPages: 1 } }),
    );

    const fixture = await createComponent();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';

    expect(text).toContain('Belum ada polis terdaftar');
  });

  it('renders error alert and retries on button click', async () => {
    policyServiceSpy.getPolicies.and.returnValue(throwError(() => new Error('Network error')));

    const fixture = await createComponent();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('Gagal memuat daftar polis');

    policyServiceSpy.getPolicies.and.returnValue(
      of({
        data: samplePolicies,
        pagination: { page: 1, pageSize: 5, totalItems: 1, totalPages: 1 },
      }),
    );
    (el.querySelector('[role="alert"] button') as HTMLButtonElement | null)?.click();
    await new Promise((resolve) => setTimeout(resolve, 350));
    fixture.detectChanges();

    expect(el.textContent).toContain('POL-2026-0001');
  });

  it('updates query filters, pagination, and resets filters back to defaults', async () => {
    policyServiceSpy.getPolicies.and.returnValue(
      of({
        data: samplePolicies,
        pagination: { page: 1, pageSize: 5, totalItems: 12, totalPages: 3 },
      }),
    );

    const fixture = await createComponent();
    const instance = fixture.componentInstance as unknown as {
      onSearchChange(value: string): void;
      onStatusChange(status: 'ACTIVE' | 'ALL'): void;
      onTypeChange(type: 'VEHICLE' | 'ALL'): void;
      onPageChange(event: { pageIndex: number; pageSize: number; length: number }): void;
      resetFilters(): void;
    };

    instance.onSearchChange('Nusantara');
    instance.onStatusChange('ACTIVE');
    instance.onTypeChange('VEHICLE');
    await new Promise((resolve) => setTimeout(resolve, 350));
    fixture.detectChanges();

    expect(policyServiceSpy.getPolicies).toHaveBeenCalledWith({
      search: 'Nusantara',
      status: 'ACTIVE',
      insuranceType: 'VEHICLE',
      page: 1,
      pageSize: 5,
    });

    instance.onPageChange({ pageIndex: 1, pageSize: 10, length: 12 });
    await new Promise((resolve) => setTimeout(resolve, 350));
    fixture.detectChanges();

    expect(policyServiceSpy.getPolicies).toHaveBeenCalledWith({
      search: 'Nusantara',
      status: 'ACTIVE',
      insuranceType: 'VEHICLE',
      page: 2,
      pageSize: 10,
    });

    instance.resetFilters();
    await new Promise((resolve) => setTimeout(resolve, 350));
    fixture.detectChanges();

    expect(policyServiceSpy.getPolicies).toHaveBeenCalledWith({
      search: '',
      status: 'ALL',
      insuranceType: 'ALL',
      page: 1,
      pageSize: 10,
    });
  });
});
