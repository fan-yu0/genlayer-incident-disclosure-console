export interface IncidentForm {
  incidentId: string
  vendor: string
  disclosureUrl: string
  requiredSections: string
  maxDays: string
}

export interface IncidentRecord {
  publisher: string
  incidentId: string
  vendor: string
  disclosureUrl: string
  requiredSections: number
  maxDaysToDisclose: number
  state: number
  decision: number
  sections: number
  missingSections: number
  disclosureDays: number
  withinSla: boolean
  consistency: string
  summary: string
  round: number
}

export type WriteAction = 'register' | 'assess' | 'withdraw'
export type TransactionPhase =
  | 'idle'
  | 'preparing'
  | 'signing'
  | 'submitted'
  | 'finalized'
  | 'error'

export interface TransactionState {
  phase: TransactionPhase
  action?: WriteAction
  hash?: string
  message?: string
}

export interface Notice {
  tone: 'success' | 'error' | 'info'
  message: string
}
