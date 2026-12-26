import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideRouter, Router } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';

import { PolicyService } from '../policy.service';

import { PolicyCreatePage } from './policy-create-page';

import type { Policy } from '@core/models/policy.model';

describe('PolicyCreatePage', () => {
  let policyServiceSpy: jasmine.SpyObj<PolicyService>;
  let snackBarSpy: jasmine.SpyObj<MatSnackBar>;

  beforeEach(() => {
    policyServiceSpy = jasmine.createSpyObj<PolicyService>('PolicyService', ['createPolicy']);
    snackBarSpy = jasmine.createSpyObj<MatSnackBar>('MatSnackBar', ['open']);
  });

  const createComponent = async (): Promise<ComponentFixture<PolicyCreatePage>> => {
    await TestBed.configureTestingModule({
      imports: [PolicyCreatePage],
      providers: [
        provideRouter([]),
        { provide: PolicyService, useValue: policyServiceSpy },
        { provide: MatSnackBar, useValue: snackBarSpy },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(PolicyCreatePage);
    await fixture.whenStable();
    return fixture;
  };

  const setInputValue = (
    fixture: ComponentFixture<PolicyCreatePage>,
    controlName: string,
    value: string,
  ): void => {
    const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
      `input[formControlName="${controlName}"]`,
    );
    if (!input) {
      throw new Error(`Input not found: ${controlName}`);
    }
    input.value = value;
    input.dispatchEvent(new Event('input'));
  };

  it('shows cross-field validation errors for invalid coverage ratio and date range', async () => {
    const fixture = await createComponent();

    setInputValue(fixture, 'holderName', 'PT Uji Asuransi');
    setInputValue(fixture, 'annualPremium', '10000000');
    setInputValue(fixture, 'coverageAmount', '50000000');
    setInputValue(fixture, 'effectiveDate', '2027-01-10');
    setInputValue(fixture, 'expiryDate', '2026-01-10');

    const submitButton = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      'button[type="submit"]',
    );
    submitButton?.click();
    await fixture.whenStable();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(policyServiceSpy.createPolicy).not.toHaveBeenCalled();
    expect(text).toContain('Uang pertanggungan minimal 10 kali premi tahunan');
    expect(text).toContain('Tanggal berakhir harus lebih lambat daripada tanggal mulai berlaku.');
  });

  it('submits valid policy payload, shows snackbar, and navigates back to /policies', async () => {
    const fixture = await createComponent();
    const router = TestBed.inject(Router);
    const navigateSpy = spyOn(router, 'navigate').and.resolveTo(true);

    const mockCreated: Policy = {
      id: 'pol-007',
      policyNumber: 'POL-2026-0006',
      holderName: 'PT Sejahtera Logistik',
      insuranceType: 'HEALTH',
      status: 'ACTIVE',
      annualPremium: 5000000,
      coverageAmount: 100000000,
      effectiveDate: '2026-12-01',
      expiryDate: '2027-12-01',
    };
    policyServiceSpy.createPolicy.and.returnValue(of(mockCreated));

    setInputValue(fixture, 'holderName', '  PT Sejahtera Logistik  ');
    setInputValue(fixture, 'annualPremium', '5000000');
    setInputValue(fixture, 'coverageAmount', '100000000');
    setInputValue(fixture, 'effectiveDate', '2026-12-01');
    setInputValue(fixture, 'expiryDate', '2027-12-01');

    const submitButton = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      'button[type="submit"]',
    );
    submitButton?.click();
    await fixture.whenStable();

    expect(policyServiceSpy.createPolicy).toHaveBeenCalledWith({
      holderName: 'PT Sejahtera Logistik',
      insuranceType: 'HEALTH',
      annualPremium: 5000000,
      coverageAmount: 100000000,
      effectiveDate: '2026-12-01',
      expiryDate: '2027-12-01',
    });
    expect(snackBarSpy.open).toHaveBeenCalledWith(
      'Polis POL-2026-0006 berhasil diterbitkan.',
      'Tutup',
      { duration: 4000 },
    );
    expect(navigateSpy).toHaveBeenCalledWith(['/policies']);
  });

  it('displays error alert when createPolicy fails', async () => {
    const fixture = await createComponent();
    policyServiceSpy.createPolicy.and.returnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 400,
            error: { statusCode: 400, message: 'Data penerbitan polis tidak valid.' },
          }),
      ),
    );

    setInputValue(fixture, 'holderName', 'PT Sejahtera Logistik');
    setInputValue(fixture, 'annualPremium', '5000000');
    setInputValue(fixture, 'coverageAmount', '100000000');
    setInputValue(fixture, 'effectiveDate', '2026-12-01');
    setInputValue(fixture, 'expiryDate', '2027-12-01');

    const submitButton = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      'button[type="submit"]',
    );
    submitButton?.click();
    await fixture.whenStable();

    const alert = (fixture.nativeElement as HTMLElement).querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('Data penerbitan polis tidak valid.');
  });

  it('shows fallback error message on unexpected error and guards duplicate submits', async () => {
    const fixture = await createComponent();
    const pending$ = new Subject<Policy>();
    policyServiceSpy.createPolicy.and.returnValue(pending$);

    setInputValue(fixture, 'holderName', 'PT Sejahtera Logistik');
    setInputValue(fixture, 'annualPremium', '5000000');
    setInputValue(fixture, 'coverageAmount', '100000000');
    setInputValue(fixture, 'effectiveDate', '2026-12-01');
    setInputValue(fixture, 'expiryDate', '2027-12-01');

    const submitButton = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      'button[type="submit"]',
    );
    submitButton?.click();
    submitButton?.click();
    await fixture.whenStable();

    expect(policyServiceSpy.createPolicy).toHaveBeenCalledTimes(1);

    pending$.error(new Error('Unexpected'));
    await fixture.whenStable();

    const alert = (fixture.nativeElement as HTMLElement).querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('Gagal menerbitkan polis baru.');
  });
});
