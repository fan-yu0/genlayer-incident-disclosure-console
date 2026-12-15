import { describe, expect, it } from 'vitest'
import { normalizeIncident } from './normalize'

const incident = {
  publisher: '0x1234',
  incident_id: 'inc-2026-014',
  vendor: 'Northwind Analytics',
  disclosure_url: 'https://example.com/report.md',
  required_sections: 31,
  max_days_to_disclose: 7,
  state: 1,
  decision: 1,
  sections: 31,
  missing_sections: 0,
  disclosure_days: 2,
  within_sla: true,
  consistency: 'consistent',
  summary: 'complete disclosure',
  round: 1,
}

describe('incident response normalization', () => {
  it('reads live snake_case responses', () => {
    expect(normalizeIncident(incident)).toMatchObject({
      incidentId: 'inc-2026-014',
      requiredSections: 31,
      maxDaysToDisclose: 7,
      sections: 31,
      disclosureDays: 2,
      withinSla: true,
      consistency: 'consistent',
    })
  })

  it('reads Map responses', () => {
    expect(
      normalizeIncident(
        new Map<string, unknown>([
          ['incident_id', 'inc-map'],
          ['required_sections', 15],
          ['within_sla', false],
        ]),
      ),
    ).toMatchObject({
      incidentId: 'inc-map',
      requiredSections: 15,
      withinSla: false,
    })
  })

  it('rejects missing records', () => {
    expect(normalizeIncident({})).toBeNull()
    expect(normalizeIncident(null)).toBeNull()
    expect(normalizeIncident('not a record')).toBeNull()
  })
})
