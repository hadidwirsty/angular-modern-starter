import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '@env/environment';

import type { PaginatedResponse } from '@core/models/pagination.model';
import type { CreatePolicyRequest, Policy } from '@core/models/policy.model';

import { PolicyService } from './policy.service';

describe('PolicyService', () => {
  let service: PolicyService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(PolicyService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('sends active filter query params and omits ALL defaults', () => {
    const mockResponse: PaginatedResponse<Policy> = {
      data: [],
      pagination: { page: 1, pageSize: 5, totalItems: 0, totalPages: 1 },
    };

    service
      .getPolicies({
        search: '  Nusantara  ',
        status: 'ACTIVE',
        insuranceType: 'ALL',
        page: 2,
        pageSize: 5,
      })
      .subscribe((res) => {
        expect(res).toEqual(mockResponse);
      });

    const req = httpMock.expectOne((r) => r.url === `${environment.apiUrl}/policies`);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('search')).toBe('Nusantara');
    expect(req.request.params.get('status')).toBe('ACTIVE');
    expect(req.request.params.has('insuranceType')).toBeFalse();
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('pageSize')).toBe('5');
    req.flush(mockResponse);
  });

  it('sends POST payload to create a new policy', () => {
    const payload: CreatePolicyRequest = {
      holderName: 'PT Sejahtera Abadi',
      insuranceType: 'VEHICLE',
      annualPremium: 8000000,
      coverageAmount: 200000000,
      effectiveDate: '2026-12-01',
      expiryDate: '2027-12-01',
    };
    const mockCreated: Policy = {
      id: 'pol-007',
      policyNumber: 'POL-2026-0006',
      status: 'ACTIVE',
      ...payload,
    };

    service.createPolicy(payload).subscribe((created) => {
      expect(created).toEqual(mockCreated);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/policies`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(mockCreated);
  });
});
