import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '@env/environment';

import type { PaginatedResponse } from '@core/models/pagination.model';
import type { CreatePolicyRequest, Policy, PolicyFilterParams } from '@core/models/policy.model';

@Injectable({ providedIn: 'root' })
export class PolicyService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${environment.apiUrl}/policies`;

  getPolicies(filters: PolicyFilterParams = {}): Observable<PaginatedResponse<Policy>> {
    let params = new HttpParams();

    if (filters.search?.trim()) {
      params = params.set('search', filters.search.trim());
    }
    if (filters.status && filters.status !== 'ALL') {
      params = params.set('status', filters.status);
    }
    if (filters.insuranceType && filters.insuranceType !== 'ALL') {
      params = params.set('insuranceType', filters.insuranceType);
    }
    if (filters.page !== undefined) {
      params = params.set('page', String(filters.page));
    }
    if (filters.pageSize !== undefined) {
      params = params.set('pageSize', String(filters.pageSize));
    }

    return this.http.get<PaginatedResponse<Policy>>(this.endpoint, { params });
  }

  createPolicy(payload: CreatePolicyRequest): Observable<Policy> {
    return this.http.post<Policy>(this.endpoint, payload);
  }
}
