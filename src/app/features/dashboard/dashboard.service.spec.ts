import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '@env/environment';

import { DashboardService } from './dashboard.service';

describe('DashboardService', () => {
  let service: DashboardService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(DashboardService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('fetches policies and claims in parallel via forkJoin', () => {
    let completed = false;

    service.getPortfolioSnapshot().subscribe((snapshot) => {
      expect(snapshot.policies.data.length).toBe(0);
      expect(snapshot.claims.data.length).toBe(0);
      completed = true;
    });

    const policiesReq = httpMock.expectOne(
      (r) => r.url === `${environment.apiUrl}/policies` && r.params.get('pageSize') === '100',
    );
    const claimsReq = httpMock.expectOne(
      (r) => r.url === `${environment.apiUrl}/claims` && r.params.get('pageSize') === '100',
    );

    policiesReq.flush({
      data: [],
      pagination: { page: 1, pageSize: 100, totalItems: 0, totalPages: 1 },
    });
    claimsReq.flush({
      data: [],
      pagination: { page: 1, pageSize: 100, totalItems: 0, totalPages: 1 },
    });

    expect(completed).toBeTrue();
  });
});
