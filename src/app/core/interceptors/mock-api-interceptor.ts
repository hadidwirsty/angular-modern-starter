import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { delay, of, switchMap, throwError, timer } from 'rxjs';

import { createDemoJwt, extractValidUser } from '@core/auth/jwt.util';
import { environment } from '@env/environment';

import {
  addMockClaim,
  addMockPolicy,
  getLocalTodayIso,
  getMockClaims,
  getMockPolicies,
} from './mock-insurance.data';

import type { LoginRequest, LoginResponse } from '@core/models/auth.model';
import type { CreateClaimRequest } from '@core/models/claim.model';
import type { PaginatedResponse } from '@core/models/pagination.model';
import type { CreatePolicyRequest, InsuranceType } from '@core/models/policy.model';

const VALID_INSURANCE_TYPES: ReadonlySet<InsuranceType> = new Set([
  'HEALTH',
  'LIFE',
  'VEHICLE',
  'PROPERTY',
]);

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

function buildErrorResponse(
  url: string,
  status: number,
  statusText: string,
  error: string,
  message: string,
) {
  return timer(200).pipe(
    switchMap(() =>
      throwError(
        () =>
          new HttpErrorResponse({
            status,
            statusText,
            url,
            error: { statusCode: status, message, error },
          }),
      ),
    ),
  );
}

function handleCreatePolicy(url: string, rawBody: unknown) {
  const body = rawBody as Partial<CreatePolicyRequest> | null;
  const holderName = body?.holderName?.trim() ?? '';
  const insuranceType = body?.insuranceType;
  const annualPremium = Number(body?.annualPremium);
  const coverageAmount = Number(body?.coverageAmount);
  const effectiveDate = body?.effectiveDate?.trim() ?? '';
  const expiryDate = body?.expiryDate?.trim() ?? '';

  const isValid =
    holderName.length > 0 &&
    insuranceType !== undefined &&
    VALID_INSURANCE_TYPES.has(insuranceType) &&
    Number.isFinite(annualPremium) &&
    annualPremium > 0 &&
    Number.isFinite(coverageAmount) &&
    coverageAmount >= annualPremium * 10 &&
    effectiveDate.length > 0 &&
    expiryDate.length > 0 &&
    expiryDate > effectiveDate;

  if (!isValid || !insuranceType) {
    return buildErrorResponse(
      url,
      400,
      'Bad Request',
      'Bad Request',
      'Data penerbitan polis tidak valid.',
    );
  }

  const created = addMockPolicy({
    holderName,
    insuranceType,
    annualPremium,
    coverageAmount,
    effectiveDate,
    expiryDate,
  });

  return of(new HttpResponse({ status: 201, body: created })).pipe(delay(250));
}

function handleCreateClaim(url: string, rawBody: unknown) {
  const body = rawBody as Partial<CreateClaimRequest> | null;
  const policyNumber = body?.policyNumber?.trim().toUpperCase() ?? '';
  const claimantName = body?.claimantName?.trim() ?? '';
  const incidentDate = body?.incidentDate?.trim() ?? '';
  const claimedAmount = Number(body?.claimedAmount);
  const description = body?.description?.trim() ?? '';
  const todayIso = getLocalTodayIso();

  const isValid =
    policyNumber.length > 0 &&
    claimantName.length > 0 &&
    incidentDate.length > 0 &&
    incidentDate <= todayIso &&
    Number.isFinite(claimedAmount) &&
    claimedAmount > 0 &&
    description.length >= 10;

  if (!isValid) {
    return buildErrorResponse(
      url,
      400,
      'Bad Request',
      'Bad Request',
      'Data pengajuan klaim tidak valid.',
    );
  }

  const created = addMockClaim({
    policyNumber,
    claimantName,
    incidentDate,
    claimedAmount,
    description,
  });

  return of(new HttpResponse({ status: 201, body: created })).pipe(delay(250));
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
      return buildErrorResponse(
        req.url,
        401,
        'Unauthorized',
        'Unauthorized',
        'Email atau kata sandi tidak valid.',
      );
    }

    const accessToken = createDemoJwt({ email });
    const user = extractValidUser(accessToken)!;
    const responseBody: LoginResponse = { accessToken, user };

    return of(new HttpResponse({ status: 200, body: responseBody })).pipe(delay(250));
  }

  const authHeader = req.headers.get('Authorization') ?? '';
  if (!authHeader.startsWith('Bearer ')) {
    return buildErrorResponse(
      req.url,
      401,
      'Unauthorized',
      'Unauthorized',
      'Token autentikasi tidak ditemukan.',
    );
  }

  if (req.method === 'GET' && req.url === `${environment.apiUrl}/policies`) {
    const search = (req.params.get('search') ?? '').trim().toLowerCase();
    const status = req.params.get('status') ?? 'ALL';
    const insuranceType = req.params.get('insuranceType') ?? 'ALL';
    const page = Number(req.params.get('page') ?? 1);
    const pageSize = Number(req.params.get('pageSize') ?? 10);

    const filtered = getMockPolicies().filter((policy) => {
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

  if (req.method === 'POST' && req.url === `${environment.apiUrl}/policies`) {
    return handleCreatePolicy(req.url, req.body);
  }

  if (req.method === 'GET' && req.url === `${environment.apiUrl}/claims`) {
    const search = (req.params.get('search') ?? '').trim().toLowerCase();
    const status = req.params.get('status') ?? 'ALL';
    const page = Number(req.params.get('page') ?? 1);
    const pageSize = Number(req.params.get('pageSize') ?? 10);

    const filtered = getMockClaims().filter((claim) => {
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

  if (req.method === 'POST' && req.url === `${environment.apiUrl}/claims`) {
    return handleCreateClaim(req.url, req.body);
  }

  return next(req);
};
