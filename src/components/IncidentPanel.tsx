import { ClipboardList, RotateCcw } from 'lucide-react'
import { SECTIONS } from '../config'
import type { IncidentErrors } from '../lib/validation'
import type { IncidentForm } from '../types'
import { Field } from './Field'

interface IncidentPanelProps {
  form: IncidentForm
  errors: IncidentErrors
  busy: boolean
  connected: boolean
  onChange: (field: keyof IncidentForm, value: string) => void
  onReset: () => void
  onSubmit: () => void
}

function toggleBit(mask: string, bit: number): string {
  const current = Number(mask) || 0
  return String(current & bit ? current & ~bit : current | bit)
}

export function IncidentPanel({
  form,
  errors,
  busy,
  connected,
  onChange,
  onReset,
  onSubmit,
}: IncidentPanelProps) {
  const mask = Number(form.requiredSections) || 0
  return (
    <section className="tool-panel">
      <div className="panel-heading">
        <span className="panel-icon">
          <ClipboardList size={20} />
        </span>
        <div>
          <h2>Register an incident</h2>
          <p>Anchor the vendor, public disclosure URL, required sections, and SLA.</p>
        </div>
        <button type="button" className="text-button" onClick={onReset}>
          <RotateCcw size={13} /> Reset
        </button>
      </div>
      <div className="form-stack">
        <div className="form-grid">
          <Field label="Incident ID" error={errors.incidentId}>
            <input
              value={form.incidentId}
              onChange={(event) => onChange('incidentId', event.target.value)}
              placeholder="inc-2026-015"
            />
          </Field>
          <Field label="Vendor" error={errors.vendor}>
            <input
              value={form.vendor}
              onChange={(event) => onChange('vendor', event.target.value)}
            />
          </Field>
        </div>
        <Field label="Public disclosure URL" hint="HTTPS" error={errors.disclosureUrl}>
          <input
            type="url"
            value={form.disclosureUrl}
            onChange={(event) => onChange('disclosureUrl', event.target.value)}
          />
        </Field>
        <div className="field">
          <div className="field-heading">
            <label>Required sections</label>
            <span>Mask {mask || 0}</span>
          </div>
          <div className="condition-grid criteria-grid">
            {SECTIONS.map((section) => (
              <label className="condition-item" key={section.key}>
                <input
                  type="checkbox"
                  checked={Boolean(mask & section.bit)}
                  onChange={() =>
                    onChange('requiredSections', toggleBit(form.requiredSections, section.bit))
                  }
                />
                <span>{section.short}</span>
              </label>
            ))}
          </div>
          {errors.requiredSections && (
            <p className="field-message">{errors.requiredSections}</p>
          )}
        </div>
        <Field
          label="Max days to disclose"
          hint="1-3650"
          error={errors.maxDays}
        >
          <input
            type="number"
            min="1"
            value={form.maxDays}
            onChange={(event) => onChange('maxDays', event.target.value)}
          />
        </Field>
      </div>
      <button
        type="button"
        className="primary-button full-width"
        disabled={busy || !connected}
        onClick={onSubmit}
      >
        {connected ? 'Register incident on GenLayer' : 'Connect wallet to register'}
      </button>
      <p className="panel-footnote">
        Validators only extract which sections the public disclosure proves and
        how many days passed before publication.
      </p>
    </section>
  )
}
