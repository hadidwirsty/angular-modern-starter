import type { AuthUser, JwtPayload } from '@core/models/auth.model';

function decodeBase64Url(segment: string): string {
  const base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
  return atob(padded);
}

function encodeBase64Url(value: string): string {
  return btoa(value).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function parseJwtPayload(token: string): JwtPayload | null {
  const parts = token.split('.');
  if (parts.length !== 3) {
    return null;
  }

  try {
    const decoded = JSON.parse(decodeBase64Url(parts[1])) as Partial<JwtPayload>;
    if (
      typeof decoded.sub !== 'string' ||
      typeof decoded.name !== 'string' ||
      typeof decoded.email !== 'string' ||
      typeof decoded.role !== 'string' ||
      typeof decoded.exp !== 'number'
    ) {
      return null;
    }

    return decoded as JwtPayload;
  } catch {
    return null;
  }
}

export function isTokenExpired(
  payload: JwtPayload,
  nowSeconds = Math.floor(Date.now() / 1000),
): boolean {
  return payload.exp <= nowSeconds;
}

export function extractValidUser(token: string): AuthUser | null {
  const payload = parseJwtPayload(token);
  if (!payload || isTokenExpired(payload)) {
    return null;
  }

  return {
    id: payload.sub,
    name: payload.name,
    email: payload.email,
    role: payload.role,
  };
}

export function createDemoJwt(
  overrides: Partial<JwtPayload> = {},
  expiresInSeconds = 3600,
): string {
  const now = Math.floor(Date.now() / 1000);
  const header = encodeBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload: JwtPayload = {
    sub: 'usr-001',
    name: 'Rina Pratama',
    email: 'rina.pratama@asuransi.co.id',
    role: 'underwriter',
    iat: now,
    exp: now + expiresInSeconds,
    ...overrides,
  };

  return `${header}.${encodeBase64Url(JSON.stringify(payload))}.demo-signature`;
}
