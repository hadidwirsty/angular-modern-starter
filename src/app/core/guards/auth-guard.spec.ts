import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';

import { AuthService } from '@core/auth/auth.service';

import { authGuard } from './auth-guard';

describe('authGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => authGuard(...guardParameters));

  let authService: AuthService;
  let router: Router;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideRouter([])],
    });
    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  it('allows activation when user is authenticated', () => {
    authService.signIn();

    const result = executeGuard(
      {} as ActivatedRouteSnapshot,
      { url: '/policies' } as RouterStateSnapshot,
    );

    expect(result).toBeTrue();
  });

  it('redirects to login with returnUrl when user is not authenticated', () => {
    const result = executeGuard(
      {} as ActivatedRouteSnapshot,
      { url: '/claims' } as RouterStateSnapshot,
    );

    expect(result instanceof UrlTree).toBeTrue();
    expect(router.serializeUrl(result as UrlTree)).toBe('/login?returnUrl=%2Fclaims');
  });
});
