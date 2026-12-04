import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { AuthService } from '@core/auth/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const snackBar = inject(MatSnackBar);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        const isLoginEndpoint = req.url.includes('/auth/login');

        if (error.status === 401 && !isLoginEndpoint) {
          authService.signOut();
          snackBar.open('Sesi Anda telah berakhir. Silakan masuk kembali.', 'Tutup', {
            duration: 4000,
          });
          void router.navigate(['/login']);
        } else if (error.status === 403) {
          snackBar.open('Anda tidak memiliki izin untuk mengakses fitur ini.', 'Tutup', {
            duration: 4000,
          });
        } else if (error.status === 0) {
          snackBar.open('Tidak dapat terhubung ke server. Periksa koneksi Anda.', 'Tutup', {
            duration: 4000,
          });
        } else if (error.status >= 500) {
          snackBar.open('Terjadi gangguan pada server. Silakan coba lagi nanti.', 'Tutup', {
            duration: 4000,
          });
        }
      }

      return throwError(() => error);
    }),
  );
};
