import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { delay, of, switchMap, throwError, timer } from 'rxjs';

import { createDemoJwt, extractValidUser } from '@core/auth/jwt.util';
import { environment } from '@env/environment';

import { MOCK_CLAIMS, MOCK_POLICIES } from './mock-insurance.data';

import type { LoginRequest, LoginResponse } from '@core/models/auth.model';
import type { PaginatedResponse } from '@core/models/pagination.model';

function paginate<T>(items: readonly T[], page: number, pageSize: number): PaginatedResponse<T> {
  const safePageSize = Math.max(1, pageSize);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * safePageSize;

  return {
    data: items.slice(start, start + safePageSize),
    pagination: {
      page: safePage,
      pageSize: safePageSize,
      totalItems,
      totalPages,
    },
  };
}

function buildUnauthorizedError(url: string, message: string) {
  return timer(200).pipe(
    switchMap(() =>
      throwError(
        () =>
          new HttpErrorResponse({
            status: 401,
            statusText: 'Unauthorized',
            url,
            error: { statusCode: 401, message, error: 'Unauthorized' },
          }),
      ),
    ),
  );
}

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
      return buildUnauthorizedError(req.url, 'Email atau kata sandi tidak valid.');
    }

    const accessToken = createDemoJwt({ email });
    const user = extractValidUser(accessToken)!;
    const responseBody: LoginResponse = { accessToken, user };

    return of(new HttpResponse({ status: 200, body: responseBody })).pipe(delay(250));
  }

  const authHeader = req.headers.get('Authorization') ?? '';
  if (!authHeader.startsWith('Bearer ')) {
    return buildUnauthorizedError(req.url, 'Token autentikasi tidak ditemukan.');
  }

  if (req.method === 'GET' && req.url === `${environment.apiUrl}/policies`) {
    const search = (req.params.get('search') ?? '').trim().toLowerCase();
    const status = req.params.get('status') ?? 'ALL';
    const insuranceType = req.params.get('insuranceType') ?? 'ALL';
    const page = Number(req.params.get('page') ?? 1);
    const pageSize = Number(req.params.get('pageSize') ?? 10);

    const filtered = MOCK_POLICIES.filter((policy) => {
      const matchesSearch =
        !search ||
        policy.policyNumber.toLowerCase().includes(search) ||
        policy.holderName.toLowerCase().includes(search);
      const matchesStatus = status === 'ALL' || policy.status === status;
      const matchesType = insuranceType === 'ALL' || policy.insuranceType === insuranceType;
      return matchesSearch && matchesStatus && matchesType;
    });

    return of(new HttpResponse({ status: 200, body: paginate(filtered, page, pageSize) })).pipe(
      delay(200),
    );
  }

  if (req.method === 'GET' && req.url === `${environment.apiUrl}/claims`) {
    const search = (req.params.get('search') ?? '').trim().toLowerCase();
    const status = req.params.get('status') ?? 'ALL';
    const page = Number(req.params.get('page') ?? 1);
    const pageSize = Number(req.params.get('pageSize') ?? 10);

    const filtered = MOCK_CLAIMS.filter((claim) => {
      const matchesSearch =
        !search ||
        claim.claimNumber.toLowerCase().includes(search) ||
        claim.policyNumber.toLowerCase().includes(search) ||
        claim.claimantName.toLowerCase().includes(search);
      const matchesStatus = status === 'ALL' || claim.status === status;
      return matchesSearch && matchesStatus;
    });

    return of(new HttpResponse({ status: 200, body: paginate(filtered, page, pageSize) })).pipe(
      delay(200),
    );
  }

  return next(req);
};
