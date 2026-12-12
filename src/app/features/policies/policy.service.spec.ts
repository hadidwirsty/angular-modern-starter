import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '@env/environment';

import type { PaginatedResponse } from '@core/models/pagination.model';
import type { Policy } from '@core/models/policy.model';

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
});
