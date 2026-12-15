import type { IncidentForm } from './types'

export const CONTRACT_ADDRESS =
  import.meta.env.VITE_CONTRACT_ADDRESS ||
  '0x3751A413e21B9D0B6f54950244B1DF297de091Dd'
export const GENLAYER_RPC_URL =
  import.meta.env.VITE_GENLAYER_RPC_URL || 'https://studio.genlayer.com/api'
export const EXPLORER_URL = 'https://explorer-studio.genlayer.com'
export const CONTRACT_URL = EXPLORER_URL + '/address/' + CONTRACT_ADDRESS
export const SOURCE_URL =
  'https://github.com/Fan-Yu0/genlayer-incident-disclosure-console'
export const CONTRACT_SOURCE_URL =
  SOURCE_URL + '/blob/master/contracts/incident_disclosure_gate.py'
export const SAMPLE_INCIDENT_ID = 'inc-2026-014'
export const SAMPLE_DISCLOSURE_URL =
  'https://raw.githubusercontent.com/Fan-Yu0/genlayer-incident-disclosure-gate/master/examples/incident-report.md'
export const SAMPLE_POLICY_URL =
  'https://raw.githubusercontent.com/Fan-Yu0/genlayer-incident-disclosure-gate/master/examples/disclosure-policy.md'

export const NEW_INCIDENT: IncidentForm = {
  incidentId: 'inc-2026-015',
  vendor: 'Contoso Cloud',
  disclosureUrl: SAMPLE_DISCLOSURE_URL,
  requiredSections: '31',
  maxDays: '7',
}

export const SAMPLE_INCIDENT: IncidentForm = {
  incidentId: SAMPLE_INCIDENT_ID,
  vendor: 'Northwind Analytics',
  disclosureUrl: SAMPLE_DISCLOSURE_URL,
  requiredSections: '31',
  maxDays: '7',
}

export const SECTIONS = [
  { bit: 1, key: 'timeline', label: 'Dated timeline', short: 'Timeline' },
  { bit: 2, key: 'root_cause', label: 'Technical root cause (critical)', short: 'Root cause' },
  {
    bit: 4,
    key: 'affected_scope',
    label: 'Affected products, data or customers',
    short: 'Scope',
  },
  { bit: 8, key: 'remediation', label: 'Remediation performed (critical)', short: 'Remediation' },
  { bit: 16, key: 'contact', label: 'Security contact or advisory', short: 'Contact' },
] as const

export const SECTION_LABELS: Record<string, string> = {
  timeline: 'Dated timeline',
  root_cause: 'Technical root cause',
  affected_scope: 'Affected scope',
  remediation: 'Remediation performed',
  contact: 'Security contact or advisory',
}

export const DECISION_META = {
  0: {
    label: 'Awaiting assessment',
    shortLabel: 'Draft',
    tone: 'neutral',
    description: 'The incident is registered and ready for validator review.',
  },
  1: {
    label: 'Disclosure approved',
    shortLabel: 'Approved',
    tone: 'clear',
    description: 'Every required section is present and disclosure was within SLA.',
  },
  2: {
    label: 'Conditional approval',
    shortLabel: 'Conditional',
    tone: 'review',
    description: 'A non-critical section is missing or the disclosure was late.',
  },
  3: {
    label: 'Disclosure blocked',
    shortLabel: 'Blocked',
    tone: 'blocked',
    description: 'A critical section the policy requires is missing.',
  },
  4: {
    label: 'Human review required',
    shortLabel: 'Review',
    tone: 'review',
    description: 'The disclosure is unreadable or contradicts itself.',
  },
} as const

export const WITHDRAWN_META = {
  label: 'Incident withdrawn',
  shortLabel: 'Withdrawn',
  tone: 'blocked',
  description: 'The publisher withdrew this incident from consideration.',
} as const

export function decisionMeta(decision: number, state: number) {
  if (state === 2) return WITHDRAWN_META
  return DECISION_META[decision as keyof typeof DECISION_META] || DECISION_META[0]
}
