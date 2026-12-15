import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { AuthService } from '@core/auth/auth.service';

import { routes } from './app.routes';

describe('App routes', () => {
  let harness: RouterTestingHarness;
  let authService: AuthService;

  beforeEach(async () => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter(routes)],
    });
    authService = TestBed.inject(AuthService);
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  it('redirects unauthenticated users to login with returnUrl', async () => {
    await harness.navigateByUrl('/policies');

    expect(TestBed.inject(Router).url).toBe('/login?returnUrl=%2Fpolicies');
    expect(harness.routeNativeElement?.matches('app-login-page')).toBeTrue();
  });

  it('redirects authenticated users away from login to dashboard', async () => {
    authService.signIn();

    await harness.navigateByUrl('/login');

    expect(TestBed.inject(Router).url).toBe('/dashboard');
    expect(harness.routeNativeElement?.matches('app-main-layout')).toBeTrue();
  });

  it('redirects the root URL to the dashboard when authenticated', async () => {
    authService.signIn();

    await harness.navigateByUrl('/');

    expect(TestBed.inject(Router).url).toBe('/dashboard');
  });

  for (const [url, selector] of [
    ['/dashboard', 'app-dashboard-page'],
    ['/policies', 'app-policy-list-page'],
    ['/policies/new', 'app-policy-create-page'],
    ['/claims', 'app-claim-list-page'],
    ['/claims/new', 'app-claim-create-page'],
  ]) {
    it(`renders ${url} inside the main layout when authenticated`, async () => {
      authService.signIn();

      await harness.navigateByUrl(url);

      expect(harness.routeNativeElement?.matches('app-main-layout')).toBeTrue();
      expect(harness.routeNativeElement?.querySelector(selector)).toBeTruthy();
    });
  }

  it('redirects an unknown URL to the dashboard when authenticated', async () => {
    authService.signIn();

    await harness.navigateByUrl('/unknown');

    expect(TestBed.inject(Router).url).toBe('/dashboard');
    expect(harness.routeNativeElement?.querySelector('app-dashboard-page')).toBeTruthy();
  });
});
