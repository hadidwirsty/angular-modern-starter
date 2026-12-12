import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { forkJoin, Observable } from 'rxjs';

import { environment } from '@env/environment';

import type { Claim } from '@core/models/claim.model';
import type { PaginatedResponse } from '@core/models/pagination.model';
import type { Policy } from '@core/models/policy.model';

export interface PortfolioSnapshot {
  readonly policies: PaginatedResponse<Policy>;
  readonly claims: PaginatedResponse<Claim>;
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);

  getPortfolioSnapshot(): Observable<PortfolioSnapshot> {
    // Replace with dedicated GET /dashboard/summary aggregation endpoint when NestJS scales.
    const params = new HttpParams().set('page', '1').set('pageSize', '100');

    return forkJoin({
      policies: this.http.get<PaginatedResponse<Policy>>(`${environment.apiUrl}/policies`, {
        params,
      }),
      claims: this.http.get<PaginatedResponse<Claim>>(`${environment.apiUrl}/claims`, { params }),
    });
  }
}
