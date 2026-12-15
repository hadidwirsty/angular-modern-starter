import { Routes } from '@angular/router';

import { authGuard } from '@core/guards/auth-guard';
import { guestGuard } from '@core/guards/guest-guard';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Masuk — Portal Operasional Asuransi',
    canActivate: [guestGuard],
    loadComponent: () => import('@features/auth/login-page/login-page').then((m) => m.LoginPage),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('@core/layout/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        title: 'Dasbor — Portal Operasional Asuransi',
        loadComponent: () =>
          import('@features/dashboard/dashboard-page/dashboard-page').then((m) => m.DashboardPage),
      },
      {
        path: 'policies',
        title: 'Polis Asuransi — Portal Operasional Asuransi',
        loadComponent: () =>
          import('@features/policies/policy-list-page/policy-list-page').then(
            (m) => m.PolicyListPage,
          ),
      },
      {
        path: 'policies/new',
        title: 'Terbitkan Polis Baru — Portal Operasional Asuransi',
        loadComponent: () =>
          import('@features/policies/policy-create-page/policy-create-page').then(
            (m) => m.PolicyCreatePage,
          ),
      },
      {
        path: 'claims',
        title: 'Klaim — Portal Operasional Asuransi',
        loadComponent: () =>
          import('@features/claims/claim-list-page/claim-list-page').then((m) => m.ClaimListPage),
      },
      {
        path: 'claims/new',
        title: 'Ajukan Klaim Baru — Portal Operasional Asuransi',
        loadComponent: () =>
          import('@features/claims/claim-create-page/claim-create-page').then(
            (m) => m.ClaimCreatePage,
          ),
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
