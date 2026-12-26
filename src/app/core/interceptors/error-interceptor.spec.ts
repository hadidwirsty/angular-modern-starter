import {
  HttpClient,
  HttpErrorResponse,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideRouter, Router } from '@angular/router';

import { AuthService } from '@core/auth/auth.service';
import { createDemoJwt } from '@core/auth/jwt.util';
import { environment } from '@env/environment';

import { errorInterceptor } from './error-interceptor';

describe('errorInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let authService: AuthService;
  let router: Router;
  let snackBarSpy: jasmine.SpyObj<MatSnackBar>;

  beforeEach(() => {
    sessionStorage.clear();
    snackBarSpy = jasmine.createSpyObj<MatSnackBar>('MatSnackBar', ['open']);

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        { provide: MatSnackBar, useValue: snackBarSpy },
      ],
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
    sessionStorage.clear();
  });

  it('signs out, notifies, redirects to /login, and rethrows on 401 for protected endpoints', () => {
    authService.setSession(createDemoJwt());
    const navigateSpy = spyOn(router, 'navigate').and.resolveTo(true);
    let capturedError: HttpErrorResponse | undefined;

    http.get(`${environment.apiUrl}/policies`).subscribe({
      error: (err: HttpErrorResponse) => {
        capturedError = err;
      },
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/policies`);
    req.flush(
      { statusCode: 401, message: 'Unauthorized' },
      { status: 401, statusText: 'Unauthorized' },
    );

    expect(authService.isAuthenticated()).toBeFalse();
    expect(snackBarSpy.open).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
    expect(capturedError?.status).toBe(401);
  });

  it('does not redirect on 401 from /auth/login endpoint', () => {
    const navigateSpy = spyOn(router, 'navigate').and.resolveTo(true);
    let capturedError: HttpErrorResponse | undefined;

    http.post(`${environment.apiUrl}/auth/login`, {}).subscribe({
      error: (err: HttpErrorResponse) => {
        capturedError = err;
      },
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
    req.flush(
      { statusCode: 401, message: 'Invalid credentials' },
      { status: 401, statusText: 'Unauthorized' },
    );

    expect(navigateSpy).not.toHaveBeenCalled();
    expect(snackBarSpy.open).not.toHaveBeenCalled();
    expect(capturedError?.status).toBe(401);
  });

  it('shows forbidden notification and rethrows on 403', () => {
    let capturedError: HttpErrorResponse | undefined;

    http.get(`${environment.apiUrl}/admin/audit`).subscribe({
      error: (err: HttpErrorResponse) => {
        capturedError = err;
      },
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/admin/audit`);
    req.flush({ statusCode: 403, message: 'Forbidden' }, { status: 403, statusText: 'Forbidden' });

    expect(snackBarSpy.open).toHaveBeenCalled();
    expect(capturedError?.status).toBe(403);
  });

  it('shows connection error notification and rethrows on status 0', () => {
    let capturedError: HttpErrorResponse | undefined;

    http.get(`${environment.apiUrl}/policies`).subscribe({
      error: (err: HttpErrorResponse) => {
        capturedError = err;
      },
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/policies`);
    req.error(new ProgressEvent('error'));

    expect(snackBarSpy.open).toHaveBeenCalledWith(
      'Tidak dapat terhubung ke server. Periksa koneksi Anda.',
      'Tutup',
      { duration: 4000 },
    );
    expect(capturedError?.status).toBe(0);
  });

  it('shows server error notification and rethrows on 5xx responses', () => {
    let capturedError: HttpErrorResponse | undefined;

    http.get(`${environment.apiUrl}/policies`).subscribe({
      error: (err: HttpErrorResponse) => {
        capturedError = err;
      },
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/policies`);
    req.flush(
      { statusCode: 500, message: 'Internal Server Error' },
      { status: 500, statusText: 'Internal Server Error' },
    );

    expect(snackBarSpy.open).toHaveBeenCalledWith(
      'Terjadi gangguan pada server. Silakan coba lagi nanti.',
      'Tutup',
      { duration: 4000 },
    );
    expect(capturedError?.status).toBe(500);
  });
});
