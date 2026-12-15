import {
  ArrowUpRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  CircleAlert,
  CircleSlash,
  FileSearch,
  LoaderCircle,
  RotateCcw,
  ShieldQuestion,
  XCircle,
} from 'lucide-react'
import { CONTRACT_SOURCE_URL, SECTIONS, decisionMeta } from '../config'
import type { IncidentRecord } from '../types'

interface IncidentResultProps {
  incident: IncidentRecord | null
  compliant: boolean
  reading: boolean
  busy: boolean
  canWithdraw: boolean
  onWithdraw: () => void
}

function sectionState(bit: number, incident: IncidentRecord) {
  const present = Boolean(incident.sections & bit)
  const required = Boolean(incident.requiredSections & bit)
  if (present && required) return { label: 'Present', tone: 'ok' }
  if (present) return { label: 'Extra', tone: 'ok' }
  if (required) return { label: 'Missing', tone: 'warn' }
  return { label: 'Not required', tone: 'muted' }
}

export function IncidentResult({
  incident,
  compliant,
  reading,
  busy,
  canWithdraw,
  onWithdraw,
}: IncidentResultProps) {
  if (reading) {
    return (
      <section className="result-panel loading-state">
        <LoaderCircle className="spin" size={23} /> Reading the live incident...
      </section>
    )
  }
  if (!incident) {
    return (
      <section className="result-panel empty-state">
        <span className="empty-icon">
          <FileSearch size={24} />
        </span>
        <div>
          <h2>No on-chain incident loaded</h2>
          <p>
            Load the live sample or enter an incident ID. Public reads never
            require a wallet.
          </p>
        </div>
      </section>
    )
  }

  const withdrawn = incident.state === 2
  const meta = decisionMeta(incident.decision, incident.state)
  const title = withdrawn ? 'Incident withdrawn' : meta.label
  const Icon = withdrawn
    ? CircleSlash
    : incident.decision === 1
      ? CheckCircle2
      : incident.decision === 2
        ? BadgeCheck
        : incident.decision === 3
          ? XCircle
          : incident.decision === 4
            ? ShieldQuestion
            : CircleAlert
  const tone = withdrawn ? 'blocked' : meta.tone

  return (
    <section className={`result-panel decision-${tone}`}>
      <div className="decision-hero">
        <span className="decision-icon">
          <Icon size={27} />
        </span>
        <div className="decision-copy">
          <p className="eyebrow">Validator-backed disclosure verdict</p>
          <h2>{title}</h2>
          <p>
            {withdrawn
              ? 'The publisher withdrew this incident, so the compliance gate is closed.'
              : incident.summary || meta.description}
          </p>
        </div>
        <div className="decision-release">
          <span>Compliance gate</span>
          <strong>{compliant ? 'Open' : 'Closed'}</strong>
          <code>{incident.incidentId}</code>
        </div>
      </div>

      <div className="metric-strip">
        <div>
          <span>Vendor</span>
          <strong className="metric-small">{incident.vendor || 'Unknown'}</strong>
          <small>incident publisher</small>
        </div>
        <div>
          <span>Required mask</span>
          <strong>{incident.requiredSections}</strong>
          <small>policy sections</small>
        </div>
        <div>
          <span>Sections present</span>
          <strong>{incident.sections}</strong>
          <small>{incident.missingSections ? `${incident.missingSections} required missing` : 'none required missing'}</small>
        </div>
        <div>
          <span>Disclosure days</span>
          <strong>{incident.disclosureDays}</strong>
          <small>SLA {incident.maxDaysToDisclose} days</small>
        </div>
        <div>
          <span>Within SLA</span>
          <strong className="metric-small">{incident.withinSla ? 'Yes' : 'No'}</strong>
          <small>{incident.withinSla ? 'published in time' : 'late disclosure'}</small>
        </div>
        <div>
          <span>Round</span>
          <strong>{incident.round}</strong>
          <small>
            {incident.state === 1 ? 'Assessed' : incident.state === 2 ? 'Withdrawn' : 'Draft'}
          </small>
        </div>
      </div>

      <div className="result-grid">
        <section className="result-section">
          <div className="section-title-row">
            <h3>Disclosure sections proven</h3>
            <span>{incident.consistency || 'unknown'} consistency</span>
          </div>
          <dl className="evidence-list">
            {SECTIONS.map((section) => {
              const state = sectionState(section.bit, incident)
              return (
                <div key={section.key}>
                  <dt>
                    {section.label} <code>{section.bit}</code>
                  </dt>
                  <dd className={state.tone}>
                    {state.tone === 'ok' && <Check size={12} />}
                    {state.label}
                  </dd>
                </div>
              )
            })}
          </dl>
          <p className="muted-copy">
            Present mask {incident.sections}; required mask {incident.requiredSections};
            missing mask {incident.missingSections}. Evidence consistency: {incident.consistency || 'unknown'}.
          </p>
          <div className="result-links">
            <a href={incident.disclosureUrl} target="_blank" rel="noreferrer">
              Public disclosure <ArrowUpRight size={13} />
            </a>
            <a href={CONTRACT_SOURCE_URL} target="_blank" rel="noreferrer">
              Contract source <ArrowUpRight size={13} />
            </a>
          </div>
        </section>

        <section className="result-section quote-section">
          <div className="section-title-row">
            <h3>Compliance gate</h3>
            <span>is_compliant()</span>
          </div>
          <div className="quote-result">
            <span>Current on-chain signal</span>
            <strong>{compliant ? 'APPROVED' : 'BLOCKED'}</strong>
            <small>
              {compliant
                ? 'Every required section is present and disclosure was within SLA.'
                : 'The disclosure does not currently satisfy the policy.'}
            </small>
          </div>
          <dl className="evidence-list award-facts">
            <div>
              <dt>Disclosure state</dt>
              <dd className={withdrawn ? 'warn' : 'ok'}>
                {incident.state === 1 ? 'Assessed' : incident.state === 2 ? 'Withdrawn' : 'Draft'}
              </dd>
            </div>
            <div>
              <dt>Publisher</dt>
              <dd>{incident.publisher || 'unavailable'}</dd>
            </div>
          </dl>
          {canWithdraw && !withdrawn && (
            <button
              type="button"
              className="withdraw-button"
              disabled={busy}
              onClick={onWithdraw}
            >
              <RotateCcw size={13} /> Withdraw incident as publisher
            </button>
          )}
        </section>
      </div>
    </section>
  )
}
