import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { environment } from '@env/environment';

import { createDemoJwt, extractValidUser } from './jwt.util';

import type { AuthUser, LoginRequest, LoginResponse } from '@core/models/auth.model';

const ACCESS_TOKEN_STORAGE_KEY = 'insurance_portal_access_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly tokenState = signal<string | null>(this.restoreValidToken());

  readonly accessToken = this.tokenState.asReadonly();
  readonly currentUser = computed<AuthUser | null>(() => {
    const token = this.tokenState();
    return token ? extractValidUser(token) : null;
  });
  readonly isAuthenticated = computed<boolean>(() => this.currentUser() !== null);

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${environment.apiUrl}/auth/login`, credentials)
      .pipe(tap((response) => this.setSession(response.accessToken)));
  }

  setSession(token: string): void {
    if (!extractValidUser(token)) {
      this.signOut();
      return;
    }

    sessionStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, token);
    this.tokenState.set(token);
  }

  signIn(): void {
    this.setSession(createDemoJwt());
  }

  signOut(): void {
    sessionStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
    this.tokenState.set(null);
  }

  private restoreValidToken(): string | null {
    const storedToken = sessionStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
    if (!storedToken) {
      return null;
    }

    if (!extractValidUser(storedToken)) {
      sessionStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
      return null;
    }

    return storedToken;
  }
}
