export type ClaimStatus = 'SUBMITTED' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED';

export interface Claim {
  readonly id: string;
  readonly claimNumber: string;
  readonly policyNumber: string;
  readonly claimantName: string;
  readonly incidentDate: string;
  readonly submittedAt: string;
  readonly claimedAmount: number;
  readonly status: ClaimStatus;
  readonly description: string;
}

export interface ClaimFilterParams {
  readonly search?: string;
  readonly status?: ClaimStatus | 'ALL';
  readonly page?: number;
  readonly pageSize?: number;
}

export interface CreateClaimRequest {
  readonly policyNumber: string;
  readonly claimantName: string;
  readonly incidentDate: string;
  readonly claimedAmount: number;
  readonly description: string;
}
