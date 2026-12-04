import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';

import { AuthService } from '@core/auth/auth.service';
import { createDemoJwt, extractValidUser } from '@core/auth/jwt.util';

import { LoginPage } from './login-page';

describe('LoginPage', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  const createComponent = async (returnUrl: string | null = null) => {
    await TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [
        provideHttpClient(),
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: convertToParamMap(returnUrl ? { returnUrl } : {}),
            },
          },
        },
      ],
    }).compileComponents();

    const fixture: ComponentFixture<LoginPage> = TestBed.createComponent(LoginPage);
    const component = fixture.componentInstance;
    await fixture.whenStable();

    return {
      fixture,
      component,
      authService: TestBed.inject(AuthService),
      router: TestBed.inject(Router),
    };
  };

  it('should create', async () => {
    const { component } = await createComponent();

    expect(component).toBeTruthy();
  });

  it('signs in and navigates to a safe internal returnUrl', async () => {
    const { fixture, authService, router } = await createComponent('/policies');
    const token = createDemoJwt();
    spyOn(authService, 'login').and.returnValue(
      of({ accessToken: token, user: extractValidUser(token)! }),
    );
    const navigateSpy = spyOn(router, 'navigateByUrl').and.resolveTo(true);

    const button = (fixture.nativeElement as HTMLElement).querySelector('button');
    button?.click();

    expect(authService.login).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith('/policies');
  });

  for (const unsafeUrl of ['//evil.example', 'https://evil.example/phish']) {
    it(`falls back to /dashboard for unsafe returnUrl "${unsafeUrl}"`, async () => {
      const { fixture, authService, router } = await createComponent(unsafeUrl);
      const token = createDemoJwt();
      spyOn(authService, 'login').and.returnValue(
        of({ accessToken: token, user: extractValidUser(token)! }),
      );
      const navigateSpy = spyOn(router, 'navigateByUrl').and.resolveTo(true);

      const button = (fixture.nativeElement as HTMLElement).querySelector('button');
      button?.click();

      expect(authService.login).toHaveBeenCalled();
      expect(navigateSpy).toHaveBeenCalledWith('/dashboard');
    });
  }
});
