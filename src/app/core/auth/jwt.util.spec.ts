import type { JwtPayload } from '@core/models/auth.model';

import { createDemoJwt, extractValidUser, isTokenExpired, parseJwtPayload } from './jwt.util';

function encodeSegment(payload: unknown): string {
  return btoa(JSON.stringify(payload)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

describe('jwt.util', () => {
  describe('parseJwtPayload', () => {
    it('parses a valid JWT payload', () => {
      const token = createDemoJwt({ sub: 'usr-99', name: 'Budi Santoso', role: 'agent' });

      const payload = parseJwtPayload(token);

      expect(payload).not.toBeNull();
      expect(payload?.sub).toBe('usr-99');
      expect(payload?.name).toBe('Budi Santoso');
      expect(payload?.role).toBe('agent');
    });

    it('returns null when token does not have three segments', () => {
      expect(parseJwtPayload('invalid.token')).toBeNull();
      expect(parseJwtPayload('a.b.c.d')).toBeNull();
      expect(parseJwtPayload('')).toBeNull();
    });

    it('returns null when payload segment is malformed base64 or JSON', () => {
      expect(parseJwtPayload('header.%%%invalid%%%.sig')).toBeNull();
    });

    it('returns null when required claims are missing or invalid', () => {
      const incompleteToken = `header.${encodeSegment({ sub: 'usr-1', email: 'a@b.co' })}.sig`;
      const wrongExpTypeToken = `header.${encodeSegment({
        sub: 'usr-1',
        name: 'Rina',
        email: 'rina@asuransi.co.id',
        role: 'underwriter',
        exp: '1700000000',
      })}.sig`;

      expect(parseJwtPayload(incompleteToken)).toBeNull();
      expect(parseJwtPayload(wrongExpTypeToken)).toBeNull();
    });
  });

  describe('isTokenExpired', () => {
    const basePayload: JwtPayload = {
      sub: 'usr-1',
      name: 'Rina',
      email: 'rina@asuransi.co.id',
      role: 'underwriter',
      iat: 1000,
      exp: 2000,
    };

    it('returns false before expiration time', () => {
      expect(isTokenExpired(basePayload, 1999)).toBe(false);
    });

    it('returns true at exact expiration boundary and afterward', () => {
      expect(isTokenExpired(basePayload, 2000)).toBe(true);
      expect(isTokenExpired(basePayload, 2001)).toBe(true);
    });
  });

  describe('extractValidUser', () => {
    it('returns AuthUser for a valid unexpired token', () => {
      const token = createDemoJwt(
        {
          sub: 'usr-001',
          name: 'Rina Pratama',
          email: 'rina.pratama@asuransi.co.id',
          role: 'underwriter',
        },
        3600,
      );

      expect(extractValidUser(token)).toEqual({
        id: 'usr-001',
        name: 'Rina Pratama',
        email: 'rina.pratama@asuransi.co.id',
        role: 'underwriter',
      });
    });

    it('returns null for an expired or malformed token', () => {
      const expiredToken = createDemoJwt({}, -10);

      expect(extractValidUser(expiredToken)).toBeNull();
      expect(extractValidUser('broken-token')).toBeNull();
    });
  });
});
