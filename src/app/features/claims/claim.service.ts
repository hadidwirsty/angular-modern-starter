import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '@env/environment';

import type { Claim, ClaimFilterParams, CreateClaimRequest } from '@core/models/claim.model';
import type { PaginatedResponse } from '@core/models/pagination.model';

@Injectable({ providedIn: 'root' })
export class ClaimService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${environment.apiUrl}/claims`;

  getClaims(filters: ClaimFilterParams = {}): Observable<PaginatedResponse<Claim>> {
    let params = new HttpParams();

    if (filters.search?.trim()) {
      params = params.set('search', filters.search.trim());
    }
    if (filters.status && filters.status !== 'ALL') {
      params = params.set('status', filters.status);
    }
    if (filters.page !== undefined) {
      params = params.set('page', String(filters.page));
    }
    if (filters.pageSize !== undefined) {
      params = params.set('pageSize', String(filters.pageSize));
    }

    return this.http.get<PaginatedResponse<Claim>>(this.endpoint, { params });
  }

  createClaim(payload: CreateClaimRequest): Observable<Claim> {
    return this.http.post<Claim>(this.endpoint, payload);
  }
}
