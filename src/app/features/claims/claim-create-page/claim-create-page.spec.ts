import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideRouter, Router } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';

import { ClaimService } from '../claim.service';

import { ClaimCreatePage } from './claim-create-page';

import type { Claim } from '@core/models/claim.model';

describe('ClaimCreatePage', () => {
  let claimServiceSpy: jasmine.SpyObj<ClaimService>;
  let snackBarSpy: jasmine.SpyObj<MatSnackBar>;

  beforeEach(() => {
    claimServiceSpy = jasmine.createSpyObj<ClaimService>('ClaimService', ['createClaim']);
    snackBarSpy = jasmine.createSpyObj<MatSnackBar>('MatSnackBar', ['open']);
  });

  const createComponent = async (): Promise<ComponentFixture<ClaimCreatePage>> => {
    await TestBed.configureTestingModule({
      imports: [ClaimCreatePage],
      providers: [
        provideRouter([]),
        { provide: ClaimService, useValue: claimServiceSpy },
        { provide: MatSnackBar, useValue: snackBarSpy },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(ClaimCreatePage);
    await fixture.whenStable();
    return fixture;
  };

  const setFieldValue = (
    fixture: ComponentFixture<ClaimCreatePage>,
    selector: string,
    value: string,
  ): void => {
    const field = (fixture.nativeElement as HTMLElement).querySelector<
      HTMLInputElement | HTMLTextAreaElement
    >(selector);
    if (!field) {
      throw new Error(`Field not found: ${selector}`);
    }
    field.value = value;
    field.dispatchEvent(new Event('input'));
  };

  it('rejects future incidentDate and invalid policyNumber format', async () => {
    const fixture = await createComponent();

    setFieldValue(fixture, 'input[formControlName="policyNumber"]', 'SALAH-123');
    setFieldValue(fixture, 'input[formControlName="claimantName"]', 'Budi Santoso');
    setFieldValue(fixture, 'input[formControlName="incidentDate"]', '2099-01-01');
    setFieldValue(fixture, 'input[formControlName="claimedAmount"]', '500000');
    setFieldValue(
      fixture,
      'textarea[formControlName="description"]',
      'Perbaikan bumper belakang akibat benturan ringan.',
    );

    const submitButton = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      'button[type="submit"]',
    );
    submitButton?.click();
    await fixture.whenStable();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(claimServiceSpy.createClaim).not.toHaveBeenCalled();
    expect(text).toContain('Gunakan format nomor polis seperti POL-2026-0001.');
    expect(text).toContain('Tanggal kejadian tidak boleh di masa depan.');
  });

  it('normalizes policyNumber, submits claim, shows snackbar, and navigates to /claims', async () => {
    const fixture = await createComponent();
    const router = TestBed.inject(Router);
    const navigateSpy = spyOn(router, 'navigate').and.resolveTo(true);

    const mockCreated: Claim = {
      id: 'clm-005',
      claimNumber: 'CLM-2026-0105',
      policyNumber: 'POL-2026-0001',
      claimantName: 'Budi Santoso',
      incidentDate: '2026-12-01',
      submittedAt: '2026-12-15',
      claimedAmount: 2500000,
      status: 'SUBMITTED',
      description: 'Perbaikan bumper belakang akibat benturan ringan.',
    };
    claimServiceSpy.createClaim.and.returnValue(of(mockCreated));

    setFieldValue(fixture, 'input[formControlName="policyNumber"]', '  pol-2026-0001  ');
    setFieldValue(fixture, 'input[formControlName="claimantName"]', '  Budi Santoso  ');
    setFieldValue(fixture, 'input[formControlName="incidentDate"]', '2026-12-01');
    setFieldValue(fixture, 'input[formControlName="claimedAmount"]', '2500000');
    setFieldValue(
      fixture,
      'textarea[formControlName="description"]',
      '  Perbaikan bumper belakang akibat benturan ringan.  ',
    );

    const submitButton = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      'button[type="submit"]',
    );
    submitButton?.click();
    await fixture.whenStable();

    expect(claimServiceSpy.createClaim).toHaveBeenCalledWith({
      policyNumber: 'POL-2026-0001',
      claimantName: 'Budi Santoso',
      incidentDate: '2026-12-01',
      claimedAmount: 2500000,
      description: 'Perbaikan bumper belakang akibat benturan ringan.',
    });
    expect(snackBarSpy.open).toHaveBeenCalledWith(
      'Klaim CLM-2026-0105 berhasil diajukan.',
      'Tutup',
      { duration: 4000 },
    );
    expect(navigateSpy).toHaveBeenCalledWith(['/claims']);
  });

  it('displays server error alert when createClaim fails', async () => {
    const fixture = await createComponent();
    claimServiceSpy.createClaim.and.returnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 400,
            error: { statusCode: 400, message: 'Data pengajuan klaim tidak valid.' },
          }),
      ),
    );

    setFieldValue(fixture, 'input[formControlName="policyNumber"]', 'POL-2026-0001');
    setFieldValue(fixture, 'input[formControlName="claimantName"]', 'Budi Santoso');
    setFieldValue(fixture, 'input[formControlName="incidentDate"]', '2026-12-01');
    setFieldValue(fixture, 'input[formControlName="claimedAmount"]', '2500000');
    setFieldValue(
      fixture,
      'textarea[formControlName="description"]',
      'Perbaikan bumper belakang akibat benturan ringan.',
    );

    const submitButton = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      'button[type="submit"]',
    );
    submitButton?.click();
    await fixture.whenStable();

    const alert = (fixture.nativeElement as HTMLElement).querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('Data pengajuan klaim tidak valid.');
  });

  it('shows fallback error message on unexpected error and guards duplicate submits', async () => {
    const fixture = await createComponent();
    const pending$ = new Subject<Claim>();
    claimServiceSpy.createClaim.and.returnValue(pending$);

    setFieldValue(fixture, 'input[formControlName="policyNumber"]', 'POL-2026-0001');
    setFieldValue(fixture, 'input[formControlName="claimantName"]', 'Budi Santoso');
    setFieldValue(fixture, 'input[formControlName="incidentDate"]', '2026-12-01');
    setFieldValue(fixture, 'input[formControlName="claimedAmount"]', '2500000');
    setFieldValue(
      fixture,
      'textarea[formControlName="description"]',
      'Perbaikan bumper belakang akibat benturan ringan.',
    );

    const submitButton = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      'button[type="submit"]',
    );
    submitButton?.click();
    submitButton?.click();
    await fixture.whenStable();

    expect(claimServiceSpy.createClaim).toHaveBeenCalledTimes(1);

    pending$.error(new Error('Unexpected'));
    await fixture.whenStable();

    const alert = (fixture.nativeElement as HTMLElement).querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('Gagal mengajukan klaim baru.');
  });
});
