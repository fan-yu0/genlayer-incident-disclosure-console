import type { IncidentRecord } from '../types'

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value instanceof Map) return Object.fromEntries(value.entries())
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  return null
}

function numberValue(value: unknown): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

export function normalizeIncident(raw: unknown): IncidentRecord | null {
  const record = asRecord(raw)
  const incidentId = String(
    record?.incident_id ?? record?.incidentId ?? '',
  ).trim()
  if (!record || !incidentId) return null
  return {
    publisher: String(record.publisher ?? ''),
    incidentId,
    vendor: String(record.vendor ?? ''),
    disclosureUrl: String(
      record.disclosure_url ?? record.disclosureUrl ?? '',
    ),
    requiredSections: numberValue(
      record.required_sections ?? record.requiredSections,
    ),
    maxDaysToDisclose: numberValue(
      record.max_days_to_disclose ?? record.maxDaysToDisclose,
    ),
    state: numberValue(record.state),
    decision: numberValue(record.decision),
    sections: numberValue(record.sections),
    missingSections: numberValue(
      record.missing_sections ?? record.missingSections,
    ),
    disclosureDays: numberValue(record.disclosure_days ?? record.disclosureDays),
    withinSla: Boolean(record.within_sla ?? record.withinSla),
    consistency: String(record.consistency ?? ''),
    summary: String(record.summary ?? ''),
    round: numberValue(record.round),
  }
}
