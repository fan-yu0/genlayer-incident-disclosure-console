import type { IncidentForm } from '../types'

export type IncidentErrors = Partial<Record<keyof IncidentForm, string>>

function idError(value: string, label: string): string | undefined {
  const id = value.trim()
  if (id.length < 3 || id.length > 64) return `${label} must be 3-64 characters.`
  return undefined
}

function maskError(value: string): string | undefined {
  if (!/^\d+$/.test(value.trim())) return 'Required sections must be a whole number.'
  const number = Number(value)
  if (number < 1 || number > 31) return 'Required sections must be 1-31.'
  return undefined
}

function daysError(value: string): string | undefined {
  if (!/^\d+$/.test(value.trim())) return 'Max days must be a whole number.'
  const number = Number(value)
  if (number < 1 || number > 3650) return 'Max days must be 1-3650.'
  return undefined
}

export function validateIncident(form: IncidentForm): IncidentErrors {
  const errors: IncidentErrors = {}
  const incidentId = idError(form.incidentId, 'Incident ID')
  if (incidentId) errors.incidentId = incidentId
  const vendor = form.vendor.trim()
  if (vendor.length < 2 || vendor.length > 120) {
    errors.vendor = 'Vendor must be 2-120 characters.'
  }
  const url = form.disclosureUrl.trim()
  if (!url.startsWith('https://')) {
    errors.disclosureUrl = 'Use a public HTTPS disclosure URL.'
  } else if (url.length > 400) {
    errors.disclosureUrl = 'Disclosure URL must be 400 characters or fewer.'
  }
  const mask = maskError(form.requiredSections)
  if (mask) errors.requiredSections = mask
  const days = daysError(form.maxDays)
  if (days) errors.maxDays = days
  return errors
}

export function validateIncidentId(value: string): string | undefined {
  return idError(value, 'Incident ID')
}

export function hasErrors(errors: object): boolean {
  return Object.keys(errors).length > 0
}
