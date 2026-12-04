import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '@env/environment';

import { AuthService } from './auth.service';
import { createDemoJwt, extractValidUser } from './jwt.util';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    sessionStorage.clear();
  });

  it('starts unauthenticated by default', () => {
    expect(service.isAuthenticated()).toBeFalse();
    expect(service.currentUser()).toBeNull();
  });

  it('stores valid JWT token and exposes decoded user', () => {
    const token = createDemoJwt({ name: 'Budi Santoso', role: 'agent' });

    service.setSession(token);

    expect(service.isAuthenticated()).toBeTrue();
    expect(service.accessToken()).toBe(token);
    expect(service.currentUser()?.name).toBe('Budi Santoso');
    expect(service.currentUser()?.role).toBe('agent');
  });

  it('sends POST /auth/login and stores returned JWT token', () => {
    const token = createDemoJwt({ email: 'agen@asuransi.co.id', role: 'agent' });
    const expectedUser = extractValidUser(token)!;

    service.login({ email: 'agen@asuransi.co.id', password: 'password123' }).subscribe((res) => {
      expect(res.accessToken).toBe(token);
      expect(res.user.email).toBe('agen@asuransi.co.id');
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: 'agen@asuransi.co.id', password: 'password123' });
    req.flush({ accessToken: token, user: expectedUser });

    expect(service.isAuthenticated()).toBeTrue();
    expect(service.accessToken()).toBe(token);
  });

  it('rejects expired or malformed tokens', () => {
    const expiredToken = createDemoJwt({}, -60);

    service.setSession(expiredToken);
    expect(service.isAuthenticated()).toBeFalse();

    service.setSession('invalid-token');
    expect(service.isAuthenticated()).toBeFalse();
  });

  it('clears token and state when signOut is called', () => {
    service.signIn();
    service.signOut();

    expect(service.isAuthenticated()).toBeFalse();
    expect(service.accessToken()).toBeNull();
  });
});
