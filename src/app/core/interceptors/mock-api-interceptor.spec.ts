import { HttpErrorResponse, HttpRequest, HttpResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';

import { environment } from '@env/environment';

import type { LoginResponse } from '@core/models/auth.model';

import { mockApiInterceptor } from './mock-api-interceptor';

describe('mockApiInterceptor', () => {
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

  it('passes through unhandled requests to next handler', async () => {
    const req = new HttpRequest('GET', `${environment.apiUrl}/unhandled`);
    const nextSpy = jasmine
      .createSpy('next')
      .and.returnValue(of(new HttpResponse({ status: 200 })));

    await firstValueFrom(TestBed.runInInjectionContext(() => mockApiInterceptor(req, nextSpy)));

    expect(nextSpy).toHaveBeenCalledWith(req);
  });
});
