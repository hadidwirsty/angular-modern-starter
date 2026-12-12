import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { DashboardService, type PortfolioSnapshot } from '../dashboard.service';

import { DashboardPage } from './dashboard-page';

describe('DashboardPage', () => {
  const sampleSnapshot: PortfolioSnapshot = {
    policies: {
      data: [
        {
          id: 'pol-1',
          policyNumber: 'POL-2026-0001',
          holderName: 'PT Nusantara Logistik',
          insuranceType: 'VEHICLE',
          status: 'ACTIVE',
          annualPremium: 10000000,
          coverageAmount: 500000000,
          effectiveDate: '2026-01-01',
          expiryDate: '2027-01-01',
        },
        {
          id: 'pol-2',
          policyNumber: 'POL-2026-0002',
          holderName: 'Hendra Wijaya',
          insuranceType: 'LIFE',
          status: 'PENDING',
          annualPremium: 5000000,
          coverageAmount: 200000000,
          effectiveDate: '2026-02-01',
          expiryDate: '2027-02-01',
        },
      ],
      pagination: { page: 1, pageSize: 100, totalItems: 2, totalPages: 1 },
    },
    claims: {
      data: [
        {
          id: 'clm-1',
          claimNumber: 'CLM-2026-0101',
          policyNumber: 'POL-2026-0001',
          claimantName: 'PT Nusantara Logistik',
          incidentDate: '2026-11-12',
          submittedAt: '2026-11-14',
          claimedAmount: 14500000,
          status: 'IN_REVIEW',
          description: 'Perbaikan armada pengiriman.',
        },
        {
          id: 'clm-2',
          claimNumber: 'CLM-2026-0102',
          policyNumber: 'POL-2026-0001',
          claimantName: 'PT Nusantara Logistik',
          incidentDate: '2026-10-01',
          submittedAt: '2026-10-02',
          claimedAmount: 8000000,
          status: 'APPROVED',
          description: 'Klaim selesai disetujui.',
        },
      ],
      pagination: { page: 1, pageSize: 100, totalItems: 2, totalPages: 1 },
    },
  };

  let dashboardServiceSpy: jasmine.SpyObj<DashboardService>;

  beforeEach(() => {
    sessionStorage.clear();
    dashboardServiceSpy = jasmine.createSpyObj<DashboardService>('DashboardService', [
      'getPortfolioSnapshot',
    ]);
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  const createComponent = async (): Promise<ComponentFixture<DashboardPage>> => {
    await TestBed.configureTestingModule({
      imports: [DashboardPage],
      providers: [
        provideHttpClient(),
        provideRouter([]),
        { provide: DashboardService, useValue: dashboardServiceSpy },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(DashboardPage);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  };

  it('computes active premium, pending claims, and approval ratio from snapshot', async () => {
    dashboardServiceSpy.getPortfolioSnapshot.and.returnValue(of(sampleSnapshot));

    const fixture = await createComponent();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';

    expect(text).toContain('10.000.000');
    expect(text).toContain('1 dari 2 polis');
    expect(text).toContain('1 klaim');
    expect(text).toContain('50%');
    expect(text).toContain('CLM-2026-0101');
    expect(text).not.toContain('CLM-2026-0102');
  });

  it('renders error alert and retries on click', async () => {
    dashboardServiceSpy.getPortfolioSnapshot.and.returnValue(
      throwError(() => new Error('Network error')),
    );

    const fixture = await createComponent();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[role="alert"]')?.textContent).toContain(
      'Gagal memuat ringkasan portofolio',
    );

    dashboardServiceSpy.getPortfolioSnapshot.and.returnValue(of(sampleSnapshot));
    (el.querySelector('[role="alert"] button') as HTMLButtonElement | null)?.click();
    await fixture.whenStable();

    expect(el.textContent).toContain('10.000.000');
  });
});
