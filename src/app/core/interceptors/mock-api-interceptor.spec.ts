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

describe('mockApiInterceptor', () => {
  const authHeaders = new HttpHeaders({ Authorization: 'Bearer demo.token.sig' });

  beforeEach(() => {
    TestBed.configureTestingModule({});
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
});
