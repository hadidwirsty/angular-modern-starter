import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { AuthService } from '@core/auth/auth.service';
import { createDemoJwt } from '@core/auth/jwt.util';
import { environment } from '@env/environment';

import { authInterceptor } from './auth-interceptor';

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let authService: AuthService;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AuthService);
  });

  afterEach(() => {
    httpMock.verify();
    sessionStorage.clear();
  });

  it('attaches Bearer token for internal API requests when authenticated', () => {
    const token = createDemoJwt();
    authService.setSession(token);

    http.get(`${environment.apiUrl}/policies`).subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/policies`);
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${token}`);
    req.flush([]);
  });

  it('does not attach Authorization header when unauthenticated', () => {
    http.get(`${environment.apiUrl}/policies`).subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/policies`);
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush([]);
  });

  it('does not leak Bearer token to external URLs', () => {
    authService.setSession(createDemoJwt());

    http.get('https://external.example/public-data').subscribe();

    const req = httpMock.expectOne('https://external.example/public-data');
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({});
  });

  it('does not leak Bearer token on prefix-colliding paths', () => {
    authService.setSession(createDemoJwt());

    http.get(`${environment.apiUrl}-external/public`).subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}-external/public`);
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({});
  });
});
