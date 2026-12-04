import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { delay, of, switchMap, throwError, timer } from 'rxjs';

import { createDemoJwt, extractValidUser } from '@core/auth/jwt.util';
import { environment } from '@env/environment';

import type { LoginRequest, LoginResponse } from '@core/models/auth.model';

export const mockApiInterceptor: HttpInterceptorFn = (req, next) => {
  const isInternalApi =
    req.url === environment.apiUrl || req.url.startsWith(`${environment.apiUrl}/`);

  if (!environment.useMockApi || !isInternalApi) {
    return next(req);
  }

  if (req.method === 'POST' && req.url === `${environment.apiUrl}/auth/login`) {
    const body = req.body as Partial<LoginRequest> | null;
    const email = body?.email?.trim() ?? '';
    const password = body?.password ?? '';

    if (!email || password.length < 6) {
      return timer(250).pipe(
        switchMap(() =>
          throwError(
            () =>
              new HttpErrorResponse({
                status: 401,
                statusText: 'Unauthorized',
                url: req.url,
                error: {
                  statusCode: 401,
                  message: 'Email atau kata sandi tidak valid.',
                  error: 'Unauthorized',
                },
              }),
          ),
        ),
      );
    }

    const accessToken = createDemoJwt({ email });
    const user = extractValidUser(accessToken)!;
    const responseBody: LoginResponse = { accessToken, user };

    return of(new HttpResponse({ status: 200, body: responseBody })).pipe(delay(250));
  }

  return next(req);
};
