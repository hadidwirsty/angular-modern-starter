export interface AppEnvironment {
  readonly production: boolean;
  readonly apiUrl: string;
  readonly useMockApi: boolean;
}

export const environment: AppEnvironment = {
  production: false,
  apiUrl: '/api',
  useMockApi: true,
};
