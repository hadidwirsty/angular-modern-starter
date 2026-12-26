import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';

import { AuthService } from '@core/auth/auth.service';
import { createDemoJwt, extractValidUser } from '@core/auth/jwt.util';

import type { LoginResponse } from '@core/models/auth.model';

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

  const setInputValue = (
    fixture: ComponentFixture<LoginPage>,
    selector: string,
    value: string,
  ): void => {
    const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(selector);
    if (!input) {
      throw new Error(`Input not found: ${selector}`);
    }
    input.value = value;
    input.dispatchEvent(new Event('input'));
  };

  const submitForm = (fixture: ComponentFixture<LoginPage>): void => {
    const submitButton = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      'button[type="submit"]',
    );
    submitButton?.click();
  };

  it('should create', async () => {
    const { component } = await createComponent();

    expect(component).toBeTruthy();
  });

  it('does not call login when the form is invalid and shows validation errors', async () => {
    const { fixture, authService } = await createComponent();
    const loginSpy = spyOn(authService, 'login');

    setInputValue(fixture, 'input[formControlName="email"]', 'bukan-email');
    setInputValue(fixture, 'input[formControlName="password"]', '123');
    submitForm(fixture);
    await fixture.whenStable();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(loginSpy).not.toHaveBeenCalled();
    expect(text).toContain('Format email tidak valid.');
    expect(text).toContain('Kata sandi minimal 6 karakter.');
  });

  it('toggles password visibility when the suffix button is clicked', async () => {
    const { fixture } = await createComponent();
    const host = fixture.nativeElement as HTMLElement;
    const passwordInput = host.querySelector<HTMLInputElement>('input[formControlName="password"]');
    const toggleButton = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Tampilkan kata sandi"]',
    );

    expect(passwordInput?.type).toBe('password');

    toggleButton?.click();
    await fixture.whenStable();

    expect(passwordInput?.type).toBe('text');
  });

  it('signs in with trimmed email and navigates to a safe internal returnUrl', async () => {
    const { fixture, authService, router } = await createComponent('/policies');
    const token = createDemoJwt();
    const loginSpy = spyOn(authService, 'login').and.returnValue(
      of({ accessToken: token, user: extractValidUser(token)! }),
    );
    const navigateSpy = spyOn(router, 'navigateByUrl').and.resolveTo(true);

    setInputValue(fixture, 'input[formControlName="email"]', '  rina.pratama@asuransi.co.id  ');
    setInputValue(fixture, 'input[formControlName="password"]', 'password123');
    submitForm(fixture);
    await fixture.whenStable();

    expect(loginSpy).toHaveBeenCalledWith({
      email: 'rina.pratama@asuransi.co.id',
      password: 'password123',
    });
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

      setInputValue(fixture, 'input[formControlName="email"]', 'rina.pratama@asuransi.co.id');
      setInputValue(fixture, 'input[formControlName="password"]', 'password123');
      submitForm(fixture);
      await fixture.whenStable();

      expect(authService.login).toHaveBeenCalled();
      expect(navigateSpy).toHaveBeenCalledWith('/dashboard');
    });
  }

  it('displays server error alert when authentication fails with 401', async () => {
    const { fixture, authService } = await createComponent();
    spyOn(authService, 'login').and.returnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 401,
            error: { statusCode: 401, message: 'Email atau kata sandi tidak valid.' },
          }),
      ),
    );

    setInputValue(fixture, 'input[formControlName="email"]', 'rina.pratama@asuransi.co.id');
    setInputValue(fixture, 'input[formControlName="password"]', 'salah123');
    submitForm(fixture);
    await fixture.whenStable();

    const alert = (fixture.nativeElement as HTMLElement).querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('Email atau kata sandi tidak valid.');
  });

  it('populates demo credentials and clears error on subsequent input', async () => {
    const { fixture, authService } = await createComponent();
    spyOn(authService, 'login').and.returnValue(throwError(() => new Error('Unexpected failure')));

    const host = fixture.nativeElement as HTMLElement;
    const demoButton = Array.from(host.querySelectorAll('button')).find((btn) =>
      btn.textContent?.toLowerCase().includes('demo'),
    );
    expect(demoButton).toBeTruthy();

    demoButton!.click();
    await fixture.whenStable();

    const emailInput = host.querySelector<HTMLInputElement>('input[formControlName="email"]');
    expect(emailInput?.value).toBe('rina.pratama@asuransi.co.id');

    submitForm(fixture);
    await fixture.whenStable();
    expect(host.querySelector('[role="alert"]')?.textContent).toContain('Gagal masuk ke portal.');

    setInputValue(fixture, 'input[formControlName="email"]', 'baru@asuransi.co.id');
    await fixture.whenStable();
    expect(host.querySelector('[role="alert"]')).toBeNull();
  });

  it('prevents duplicate login submissions while a request is in flight', async () => {
    const { fixture, authService } = await createComponent();
    const pending$ = new Subject<LoginResponse>();
    const loginSpy = spyOn(authService, 'login').and.returnValue(pending$);

    setInputValue(fixture, 'input[formControlName="email"]', 'rina.pratama@asuransi.co.id');
    setInputValue(fixture, 'input[formControlName="password"]', 'password123');
    submitForm(fixture);
    submitForm(fixture);
    await fixture.whenStable();

    expect(loginSpy).toHaveBeenCalledTimes(1);
    pending$.complete();
  });
});
