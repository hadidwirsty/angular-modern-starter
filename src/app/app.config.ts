import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';

import { authInterceptor } from '@core/interceptors/auth-interceptor';
import { errorInterceptor } from '@core/interceptors/error-interceptor';
import { mockApiInterceptor } from '@core/interceptors/mock-api-interceptor';
import { environment } from '@env/environment';

import { routes } from './app.routes';

const httpInterceptors = environment.useMockApi
  ? [authInterceptor, errorInterceptor, mockApiInterceptor]
  : [authInterceptor, errorInterceptor];

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withFetch(), withInterceptors(httpInterceptors)),
  ],
};
