import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { ClaimService } from '../claim.service';

import { ClaimListPage } from './claim-list-page';

import type { Claim } from '@core/models/claim.model';
import type { PaginatedResponse } from '@core/models/pagination.model';

describe('ClaimListPage', () => {
  const sampleClaims: readonly Claim[] = [
    {
      id: 'clm-001',
      claimNumber: 'CLM-2026-0101',
      policyNumber: 'POL-2026-0002',
      claimantName: 'Siti Rahmawati',
      incidentDate: '2026-11-12',
      submittedAt: '2026-11-14',
      claimedAmount: 14500000,
      status: 'IN_REVIEW',
      description: 'Rawat inap 4 hari akibat demam berdarah.',
    },
  ];

  let claimServiceSpy: jasmine.SpyObj<ClaimService>;

  beforeEach(() => {
    claimServiceSpy = jasmine.createSpyObj<ClaimService>('ClaimService', ['getClaims']);
  });

  const createComponent = async (): Promise<ComponentFixture<ClaimListPage>> => {
    await TestBed.configureTestingModule({
      imports: [ClaimListPage],
      providers: [provideRouter([]), { provide: ClaimService, useValue: claimServiceSpy }],
    }).compileComponents();

    const fixture = TestBed.createComponent(ClaimListPage);
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 300));
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  };

  it('renders claims returned by ClaimService', async () => {
    const response: PaginatedResponse<Claim> = {
      data: sampleClaims,
      pagination: { page: 1, pageSize: 5, totalItems: 1, totalPages: 1 },
    };
    claimServiceSpy.getClaims.and.returnValue(of(response));

    const fixture = await createComponent();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';

    expect(text).toContain('CLM-2026-0101');
    expect(text).toContain('Siti Rahmawati');
    expect(text).toContain('Dalam Evaluasi');
  });

  it('renders empty state when no claims exist', async () => {
    claimServiceSpy.getClaims.and.returnValue(
      of({ data: [], pagination: { page: 1, pageSize: 5, totalItems: 0, totalPages: 1 } }),
    );

    const fixture = await createComponent();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';

    expect(text).toContain('Belum ada pengajuan klaim');
  });

  it('renders error alert and retries on button click', async () => {
    claimServiceSpy.getClaims.and.returnValue(throwError(() => new Error('Network error')));

    const fixture = await createComponent();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('Gagal memuat daftar klaim');

    claimServiceSpy.getClaims.and.returnValue(
      of({
        data: sampleClaims,
        pagination: { page: 1, pageSize: 5, totalItems: 1, totalPages: 1 },
      }),
    );
    (el.querySelector('[role="alert"] button') as HTMLButtonElement | null)?.click();
    await new Promise((resolve) => setTimeout(resolve, 300));
    fixture.detectChanges();

    expect(el.textContent).toContain('CLM-2026-0101');
  });
});
