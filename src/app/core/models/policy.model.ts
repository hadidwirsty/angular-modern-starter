export type PolicyStatus = 'ACTIVE' | 'PENDING' | 'EXPIRED' | 'CANCELLED';

export type InsuranceType = 'HEALTH' | 'LIFE' | 'VEHICLE' | 'PROPERTY';

export interface Policy {
  readonly id: string;
  readonly policyNumber: string;
  readonly holderName: string;
  readonly insuranceType: InsuranceType;
  readonly status: PolicyStatus;
  readonly annualPremium: number;
  readonly coverageAmount: number;
  readonly effectiveDate: string;
  readonly expiryDate: string;
}

export interface PolicyFilterParams {
  readonly search?: string;
  readonly status?: PolicyStatus | 'ALL';
  readonly insuranceType?: InsuranceType | 'ALL';
  readonly page?: number;
  readonly pageSize?: number;
}

export interface CreatePolicyRequest {
  readonly holderName: string;
  readonly insuranceType: InsuranceType;
  readonly annualPremium: number;
  readonly coverageAmount: number;
  readonly effectiveDate: string;
  readonly expiryDate: string;
}
