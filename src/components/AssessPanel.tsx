import { Search } from 'lucide-react'
import { Field } from './Field'

interface AssessPanelProps {
  incidentId: string
  error?: string
  busy: boolean
  connected: boolean
  onIncidentIdChange: (value: string) => void
  onRead: () => void
  onAssess: () => void
  onSample: () => void
}

export function AssessPanel({
  incidentId,
  error,
  busy,
  connected,
  onIncidentIdChange,
  onRead,
  onAssess,
  onSample,
}: AssessPanelProps) {
  return (
    <section className="tool-panel claim-panel">
      <div className="panel-heading">
        <span className="panel-icon secondary">
          <Search size={20} />
        </span>
        <div>
          <h2>Inspect &amp; assess</h2>
          <p>Public reads need no wallet. Anyone can run adjudication.</p>
        </div>
        <button type="button" className="text-button" onClick={onSample}>
          Live sample
        </button>
      </div>
      <div className="form-stack">
        <Field label="Incident ID" error={error}>
          <input
            value={incidentId}
            onChange={(event) => onIncidentIdChange(event.target.value)}
            placeholder="inc-2026-014"
          />
        </Field>
      </div>
      <div className="screen-actions">
        <button type="button" className="secondary-button" onClick={onRead}>
          Read incident
        </button>
        <button
          type="button"
          className="primary-button"
          disabled={busy || !connected}
          onClick={onAssess}
        >
          Assess disclosure
        </button>
      </div>
      <div className="inspect-divider">
        <span>How assessment works</span>
      </div>
      <p className="panel-footnote">
        Validators independently fetch the public disclosure, agree on the
        section mask, disclosure days, and consistency, then deterministic
        contract code applies the policy.
      </p>
    </section>
  )
}
