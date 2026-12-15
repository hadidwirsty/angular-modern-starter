import type { Claim, CreateClaimRequest } from '@core/models/claim.model';
import type { CreatePolicyRequest, Policy } from '@core/models/policy.model';

export const MOCK_POLICIES: readonly Policy[] = [
  {
    id: 'pol-001',
    policyNumber: 'POL-2026-0001',
    holderName: 'PT Nusantara Logistik',
    insuranceType: 'VEHICLE',
    status: 'ACTIVE',
    annualPremium: 18500000,
    coverageAmount: 850000000,
    effectiveDate: '2026-01-15',
    expiryDate: '2027-01-15',
  },
  {
    id: 'pol-002',
    policyNumber: 'POL-2026-0002',
    holderName: 'Siti Rahmawati',
    insuranceType: 'HEALTH',
    status: 'ACTIVE',
    annualPremium: 7200000,
    coverageAmount: 300000000,
    effectiveDate: '2026-02-01',
    expiryDate: '2027-02-01',
  },
  {
    id: 'pol-003',
    policyNumber: 'POL-2026-0003',
    holderName: 'Hendra Wijaya',
    insuranceType: 'LIFE',
    status: 'PENDING',
    annualPremium: 12000000,
    coverageAmount: 1000000000,
    effectiveDate: '2026-12-10',
    expiryDate: '2027-12-10',
  },
  {
    id: 'pol-004',
    policyNumber: 'POL-2026-0004',
    holderName: 'CV Karya Mandiri',
    insuranceType: 'PROPERTY',
    status: 'ACTIVE',
    annualPremium: 24000000,
    coverageAmount: 2500000000,
    effectiveDate: '2026-03-20',
    expiryDate: '2027-03-20',
  },
  {
    id: 'pol-005',
    policyNumber: 'POL-2025-0089',
    holderName: 'Dewi Kusuma',
    insuranceType: 'HEALTH',
    status: 'EXPIRED',
    annualPremium: 6500000,
    coverageAmount: 250000000,
    effectiveDate: '2025-04-01',
    expiryDate: '2026-04-01',
  },
  {
    id: 'pol-006',
    policyNumber: 'POL-2026-0005',
    holderName: 'Ahmad Fauzi',
    insuranceType: 'VEHICLE',
    status: 'CANCELLED',
    annualPremium: 4800000,
    coverageAmount: 220000000,
    effectiveDate: '2026-05-10',
    expiryDate: '2027-05-10',
  },
];

export const MOCK_CLAIMS: readonly Claim[] = [
  {
    id: 'clm-001',
    claimNumber: 'CLM-2026-0101',
    policyNumber: 'POL-2026-0002',
    claimantName: 'Siti Rahmawati',
    incidentDate: '2026-11-12',
    submittedAt: '2026-11-14',
    claimedAmount: 14500000,
    status: 'IN_REVIEW',
    description: 'Rawat inap 4 hari akibat demam berdarah di RS Karyadi Semarang.',
  },
  {
    id: 'clm-002',
    claimNumber: 'CLM-2026-0102',
    policyNumber: 'POL-2026-0001',
    claimantName: 'PT Nusantara Logistik',
    incidentDate: '2026-10-28',
    submittedAt: '2026-10-29',
    claimedAmount: 32000000,
    status: 'APPROVED',
    description: 'Perbaikan bodi dan bumper armada pengiriman akibat tabrakan ringan.',
  },
  {
    id: 'clm-003',
    claimNumber: 'CLM-2026-0103',
    policyNumber: 'POL-2026-0004',
    claimantName: 'CV Karya Mandiri',
    incidentDate: '2026-11-25',
    submittedAt: '2026-11-27',
    claimedAmount: 48000000,
    status: 'SUBMITTED',
    description: 'Kerusakan atap gudang penyimpanan akibat hujan angin kencang.',
  },
  {
    id: 'clm-004',
    claimNumber: 'CLM-2026-0104',
    policyNumber: 'POL-2025-0089',
    claimantName: 'Dewi Kusuma',
    incidentDate: '2026-09-05',
    submittedAt: '2026-09-08',
    claimedAmount: 5500000,
    status: 'REJECTED',
    description: 'Pengajuan melewati masa berlaku polis yang berakhir pada 1 April 2026.',
  },
];

const INITIAL_POLICY_SEQUENCE = 6;
const INITIAL_CLAIM_SEQUENCE = 105;

let policyStore: Policy[] = [...MOCK_POLICIES];
let claimStore: Claim[] = [...MOCK_CLAIMS];
let nextPolicySequence = INITIAL_POLICY_SEQUENCE;
let nextClaimSequence = INITIAL_CLAIM_SEQUENCE;

export function getLocalTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getMockPolicies(): readonly Policy[] {
  return policyStore;
}

export function addMockPolicy(payload: CreatePolicyRequest): Policy {
  const year = payload.effectiveDate.slice(0, 4) || String(new Date().getFullYear());
  const created: Policy = {
    id: `pol-${String(policyStore.length + 1).padStart(3, '0')}`,
    policyNumber: `POL-${year}-${String(nextPolicySequence++).padStart(4, '0')}`,
    holderName: payload.holderName,
    insuranceType: payload.insuranceType,
    status: 'ACTIVE',
    annualPremium: payload.annualPremium,
    coverageAmount: payload.coverageAmount,
    effectiveDate: payload.effectiveDate,
    expiryDate: payload.expiryDate,
  };

  policyStore = [created, ...policyStore];
  return created;
}

export function getMockClaims(): readonly Claim[] {
  return claimStore;
}

export function addMockClaim(payload: CreateClaimRequest): Claim {
  const submittedAt = getLocalTodayIso();
  const year = submittedAt.slice(0, 4);
  const created: Claim = {
    id: `clm-${String(claimStore.length + 1).padStart(3, '0')}`,
    claimNumber: `CLM-${year}-${String(nextClaimSequence++).padStart(4, '0')}`,
    policyNumber: payload.policyNumber,
    claimantName: payload.claimantName,
    incidentDate: payload.incidentDate,
    submittedAt,
    claimedAmount: payload.claimedAmount,
    status: 'SUBMITTED',
    description: payload.description,
  };

  claimStore = [created, ...claimStore];
  return created;
}

export function resetMockInsuranceStore(): void {
  policyStore = [...MOCK_POLICIES];
  claimStore = [...MOCK_CLAIMS];
  nextPolicySequence = INITIAL_POLICY_SEQUENCE;
  nextClaimSequence = INITIAL_CLAIM_SEQUENCE;
}
