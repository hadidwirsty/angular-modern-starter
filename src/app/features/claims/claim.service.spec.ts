import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '@env/environment';

import type { Claim, CreateClaimRequest } from '@core/models/claim.model';
import type { PaginatedResponse } from '@core/models/pagination.model';

import { ClaimService } from './claim.service';

describe('ClaimService', () => {
  let service: ClaimService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ClaimService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('sends active search and status query params while omitting ALL default', () => {
    const mockResponse: PaginatedResponse<Claim> = {
      data: [],
      pagination: { page: 1, pageSize: 5, totalItems: 0, totalPages: 1 },
    };

    service
      .getClaims({ search: '  Siti  ', status: 'IN_REVIEW', page: 1, pageSize: 5 })
      .subscribe((res) => {
        expect(res).toEqual(mockResponse);
      });

    const req = httpMock.expectOne((r) => r.url === `${environment.apiUrl}/claims`);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('search')).toBe('Siti');
    expect(req.request.params.get('status')).toBe('IN_REVIEW');
    expect(req.request.params.get('page')).toBe('1');
    expect(req.request.params.get('pageSize')).toBe('5');
    req.flush(mockResponse);
  });

  it('omits status param when status is ALL', () => {
    service.getClaims({ status: 'ALL', page: 1, pageSize: 5 }).subscribe();

    const req = httpMock.expectOne((r) => r.url === `${environment.apiUrl}/claims`);
    expect(req.request.params.has('status')).toBeFalse();
    req.flush({ data: [], pagination: { page: 1, pageSize: 5, totalItems: 0, totalPages: 1 } });
  });

  it('sends POST payload to create a new claim', () => {
    const payload: CreateClaimRequest = {
      policyNumber: 'POL-2026-0001',
      claimantName: 'Budi Santoso',
      incidentDate: '2026-12-01',
      claimedAmount: 10000000,
      description: 'Perbaikan unit kendaraan operasional yang mengalami kerusakan.',
    };
    const mockCreated: Claim = {
      id: 'clm-005',
      claimNumber: 'CLM-2026-0105',
      submittedAt: '2026-12-12',
      status: 'SUBMITTED',
      ...payload,
    };

    service.createClaim(payload).subscribe((created) => {
      expect(created).toEqual(mockCreated);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/claims`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(mockCreated);
  });
});
