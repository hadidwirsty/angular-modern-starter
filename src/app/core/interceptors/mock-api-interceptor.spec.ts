import {
  HttpErrorResponse,
  HttpHeaders,
  HttpParams,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';

import { environment } from '@env/environment';

import type { LoginResponse } from '@core/models/auth.model';
import type { Claim } from '@core/models/claim.model';
import type { PaginatedResponse } from '@core/models/pagination.model';
import type { Policy } from '@core/models/policy.model';

import { mockApiInterceptor } from './mock-api-interceptor';
import { resetMockInsuranceStore } from './mock-insurance.data';

describe('mockApiInterceptor', () => {
  const authHeaders = new HttpHeaders({ Authorization: 'Bearer demo.token.sig' });

  beforeEach(() => {
    TestBed.configureTestingModule({});
    resetMockInsuranceStore();
  });

  afterEach(() => {
    resetMockInsuranceStore();
  });

  it('returns 200 with JWT accessToken and user for valid login credentials', async () => {
    const req = new HttpRequest('POST', `${environment.apiUrl}/auth/login`, {
      email: 'agen@asuransi.co.id',
      password: 'password123',
    });

    const event = await firstValueFrom(
      TestBed.runInInjectionContext(() =>
        mockApiInterceptor(req, () => of(new HttpResponse({ status: 404 }))),
      ),
    );

    expect(event instanceof HttpResponse).toBeTrue();
    const response = event as HttpResponse<LoginResponse>;
    expect(response.status).toBe(200);
    expect(response.body?.accessToken.split('.').length).toBe(3);
    expect(response.body?.user.email).toBe('agen@asuransi.co.id');
  });

  it('returns 401 error for invalid login credentials', async () => {
    const req = new HttpRequest('POST', `${environment.apiUrl}/auth/login`, {
      email: 'agen@asuransi.co.id',
      password: '123',
    });

    await expectAsync(
      firstValueFrom(
        TestBed.runInInjectionContext(() =>
          mockApiInterceptor(req, () => of(new HttpResponse({ status: 200 }))),
        ),
      ),
    ).toBeRejectedWith(jasmine.objectContaining({ status: 401 } as Partial<HttpErrorResponse>));
  });

  it('returns 401 for protected mock endpoints without Authorization header', async () => {
    const req = new HttpRequest('GET', `${environment.apiUrl}/policies`);

    await expectAsync(
      firstValueFrom(
        TestBed.runInInjectionContext(() =>
          mockApiInterceptor(req, () => of(new HttpResponse({ status: 200 }))),
        ),
      ),
    ).toBeRejectedWith(jasmine.objectContaining({ status: 401 } as Partial<HttpErrorResponse>));
  });

  it('returns filtered paginated policies for authenticated requests', async () => {
    const req = new HttpRequest('GET', `${environment.apiUrl}/policies`, {
      headers: authHeaders,
      params: new HttpParams().set('status', 'ACTIVE').set('page', '1').set('pageSize', '2'),
    });

    const event = await firstValueFrom(
      TestBed.runInInjectionContext(() =>
        mockApiInterceptor(req, () => of(new HttpResponse({ status: 404 }))),
      ),
    );

    const response = event as HttpResponse<PaginatedResponse<Policy>>;
    expect(response.status).toBe(200);
    expect(response.body?.data.length).toBe(2);
    expect(response.body?.data.every((p) => p.status === 'ACTIVE')).toBeTrue();
    expect(response.body?.pagination.totalItems).toBeGreaterThanOrEqual(2);
  });

  it('passes through unhandled authenticated requests to next handler', async () => {
    const req = new HttpRequest('GET', `${environment.apiUrl}/unhandled`, {
      headers: authHeaders,
    });
    const nextSpy = jasmine
      .createSpy('next')
      .and.returnValue(of(new HttpResponse({ status: 200 })));

    await firstValueFrom(TestBed.runInInjectionContext(() => mockApiInterceptor(req, nextSpy)));

    expect(nextSpy).toHaveBeenCalledWith(req);
  });

  it('returns filtered paginated claims for authenticated requests', async () => {
    const req = new HttpRequest('GET', `${environment.apiUrl}/claims`, {
      headers: authHeaders,
      params: new HttpParams().set('status', 'IN_REVIEW').set('page', '1').set('pageSize', '5'),
    });

    const event = await firstValueFrom(
      TestBed.runInInjectionContext(() =>
        mockApiInterceptor(req, () => of(new HttpResponse({ status: 404 }))),
      ),
    );

    const response = event as HttpResponse<PaginatedResponse<Claim>>;
    expect(response.status).toBe(200);
    expect(response.body?.data.length).toBeGreaterThanOrEqual(1);
    expect(response.body?.data.every((c) => c.status === 'IN_REVIEW')).toBeTrue();
  });

  it('creates a new policy and returns it at the top of subsequent GET /policies', async () => {
    const postReq = new HttpRequest(
      'POST',
      `${environment.apiUrl}/policies`,
      {
        holderName: 'PT Sejahtera Abadi',
        insuranceType: 'PROPERTY',
        annualPremium: 15000000,
        coverageAmount: 500000000,
        effectiveDate: '2026-12-01',
        expiryDate: '2027-12-01',
      },
      { headers: authHeaders },
    );

    const postEvent = await firstValueFrom(
      TestBed.runInInjectionContext(() =>
        mockApiInterceptor(postReq, () => of(new HttpResponse({ status: 404 }))),
      ),
    );
    const created = postEvent as HttpResponse<Policy>;
    expect(created.status).toBe(201);
    expect(created.body?.policyNumber).toBe('POL-2026-0006');
    expect(created.body?.status).toBe('ACTIVE');

    const getReq = new HttpRequest('GET', `${environment.apiUrl}/policies`, {
      headers: authHeaders,
      params: new HttpParams().set('page', '1').set('pageSize', '10'),
    });
    const getEvent = await firstValueFrom(
      TestBed.runInInjectionContext(() =>
        mockApiInterceptor(getReq, () => of(new HttpResponse({ status: 404 }))),
      ),
    );
    const list = getEvent as HttpResponse<PaginatedResponse<Policy>>;
    expect(list.body?.data[0].holderName).toBe('PT Sejahtera Abadi');
  });

  it('returns 400 when creating a policy with invalid coverage or date range', async () => {
    const postReq = new HttpRequest(
      'POST',
      `${environment.apiUrl}/policies`,
      {
        holderName: 'PT Uji Gagal',
        insuranceType: 'HEALTH',
        annualPremium: 10000000,
        coverageAmount: 20000000,
        effectiveDate: '2027-01-01',
        expiryDate: '2026-01-01',
      },
      { headers: authHeaders },
    );

    await expectAsync(
      firstValueFrom(
        TestBed.runInInjectionContext(() =>
          mockApiInterceptor(postReq, () => of(new HttpResponse({ status: 200 }))),
        ),
      ),
    ).toBeRejectedWith(jasmine.objectContaining({ status: 400 } as Partial<HttpErrorResponse>));
  });

  it('creates a new claim with SUBMITTED status and lists it in GET /claims', async () => {
    const postReq = new HttpRequest(
      'POST',
      `${environment.apiUrl}/claims`,
      {
        policyNumber: 'pol-2026-0001',
        claimantName: 'Budi Santoso',
        incidentDate: '2026-12-01',
        claimedAmount: 12000000,
        description: 'Kerusakan kaca depan kendaraan operasional saat pengiriman.',
      },
      { headers: authHeaders },
    );

    const postEvent = await firstValueFrom(
      TestBed.runInInjectionContext(() =>
        mockApiInterceptor(postReq, () => of(new HttpResponse({ status: 404 }))),
      ),
    );
    const created = postEvent as HttpResponse<Claim>;
    expect(created.status).toBe(201);
    expect(created.body?.policyNumber).toBe('POL-2026-0001');
    expect(created.body?.status).toBe('SUBMITTED');

    const getReq = new HttpRequest('GET', `${environment.apiUrl}/claims`, {
      headers: authHeaders,
      params: new HttpParams().set('page', '1').set('pageSize', '10'),
    });
    const getEvent = await firstValueFrom(
      TestBed.runInInjectionContext(() =>
        mockApiInterceptor(getReq, () => of(new HttpResponse({ status: 404 }))),
      ),
    );
    const list = getEvent as HttpResponse<PaginatedResponse<Claim>>;
    expect(list.body?.data[0].claimantName).toBe('Budi Santoso');
  });

  it('returns 400 when creating a claim with future incidentDate or short description', async () => {
    const postReq = new HttpRequest(
      'POST',
      `${environment.apiUrl}/claims`,
      {
        policyNumber: 'POL-2026-0001',
        claimantName: 'Budi Santoso',
        incidentDate: '2099-01-01',
        claimedAmount: 500000,
        description: 'Singkat',
      },
      { headers: authHeaders },
    );

    await expectAsync(
      firstValueFrom(
        TestBed.runInInjectionContext(() =>
          mockApiInterceptor(postReq, () => of(new HttpResponse({ status: 200 }))),
        ),
      ),
    ).toBeRejectedWith(jasmine.objectContaining({ status: 400 } as Partial<HttpErrorResponse>));
  });

  it('passes through external non-API URLs directly to next handler', async () => {
    const externalReq = new HttpRequest('GET', 'https://external.example.com/status');
    const nextSpy = jasmine
      .createSpy('next')
      .and.returnValue(of(new HttpResponse({ status: 200 })));

    await firstValueFrom(
      TestBed.runInInjectionContext(() => mockApiInterceptor(externalReq, nextSpy)),
    );

    expect(nextSpy).toHaveBeenCalledWith(externalReq);
  });

  it('filters policies by search query and insuranceType', async () => {
    const req = new HttpRequest('GET', `${environment.apiUrl}/policies`, {
      headers: authHeaders,
      params: new HttpParams().set('search', 'POL-2026-0002').set('insuranceType', 'HEALTH'),
    });

    const event = await firstValueFrom(
      TestBed.runInInjectionContext(() =>
        mockApiInterceptor(req, () => of(new HttpResponse({ status: 404 }))),
      ),
    );

    const response = event as HttpResponse<PaginatedResponse<Policy>>;
    expect(response.status).toBe(200);
    expect(response.body?.data.length).toBe(1);
    expect(response.body?.data[0].policyNumber).toBe('POL-2026-0002');
    expect(response.body?.data[0].insuranceType).toBe('HEALTH');
  });

  it('filters claims by search query across claimNumber, policyNumber, or claimantName', async () => {
    const req = new HttpRequest('GET', `${environment.apiUrl}/claims`, {
      headers: authHeaders,
      params: new HttpParams().set('search', 'CLM-2026'),
    });

    const event = await firstValueFrom(
      TestBed.runInInjectionContext(() =>
        mockApiInterceptor(req, () => of(new HttpResponse({ status: 404 }))),
      ),
    );

    const response = event as HttpResponse<PaginatedResponse<Claim>>;
    expect(response.status).toBe(200);
    expect(response.body?.data.length).toBeGreaterThanOrEqual(1);
    expect(response.body?.data.every((c) => c.claimNumber.includes('CLM-2026'))).toBeTrue();
  });
});
