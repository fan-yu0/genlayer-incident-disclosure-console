import { describe, expect, it } from 'vitest'
import { NEW_INCIDENT, SAMPLE_DISCLOSURE_URL } from '../config'
import {
  hasErrors,
  validateIncident,
  validateIncidentId,
} from './validation'

describe('incident disclosure form validation', () => {
  it('accepts contract-compatible inputs', () => {
    expect(validateIncident(NEW_INCIDENT)).toEqual({})
  })

  it('enforces ID, vendor, URL, mask, and SLA constraints', () => {
    const errors = validateIncident({
      incidentId: 'x',
      vendor: '',
      disclosureUrl: 'http://example.com/report',
      requiredSections: '0',
      maxDays: '0',
    })
    expect(Object.keys(errors)).toEqual([
      'incidentId',
      'vendor',
      'disclosureUrl',
      'requiredSections',
      'maxDays',
    ])
    expect(errors.disclosureUrl).toBe('Use a public HTTPS disclosure URL.')
    expect(errors.maxDays).toBe('Max days must be 1-3650.')
  })

  it('accepts a full-mask incident and validates read IDs', () => {
    expect(
      hasErrors(
        validateIncident({
          incidentId: 'inc-2026-014',
          vendor: 'Northwind Analytics',
          disclosureUrl: SAMPLE_DISCLOSURE_URL,
          requiredSections: '31',
          maxDays: '7',
        }),
      ),
    ).toBe(false)
    expect(validateIncidentId('inc-2026-014')).toBeUndefined()
    expect(validateIncidentId('x')).toBeDefined()
  })
})
