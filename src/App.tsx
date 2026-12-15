import {
  BookOpenCheck,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  GitBranch,
  Info,
  ShieldCheck,
  WalletCards,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Header } from './components/Header'
import { IncidentPanel } from './components/IncidentPanel'
import { AssessPanel } from './components/AssessPanel'
import { IncidentResult } from './components/IncidentResult'
import { TransactionBanner } from './components/TransactionBanner'
import {
  CONTRACT_SOURCE_URL,
  CONTRACT_URL,
  NEW_INCIDENT,
  SAMPLE_DISCLOSURE_URL,
  SAMPLE_INCIDENT,
  SAMPLE_INCIDENT_ID,
  SAMPLE_POLICY_URL,
  SOURCE_URL,
} from './config'
import { useWallet } from './hooks/useWallet'
import {
  assessIncident,
  readCompliant,
  readIncident,
  registerIncident,
  withdrawIncident,
} from './lib/contract'
import {
  hasErrors,
  validateIncident,
  validateIncidentId,
  type IncidentErrors,
} from './lib/validation'
import type {
  IncidentForm,
  IncidentRecord,
  Notice,
  TransactionState,
} from './types'
import './App.css'

function errorMessage(cause: unknown, fallback: string): string {
  return cause instanceof Error ? cause.message : fallback
}

function App() {
  const wallet = useWallet()
  const [incidentForm, setIncidentForm] = useState<IncidentForm>(NEW_INCIDENT)
  const [incidentErrors, setIncidentErrors] = useState<IncidentErrors>({})
  const [inspectId, setInspectId] = useState(SAMPLE_INCIDENT_ID)
  const [inspectError, setInspectError] = useState<string>()
  const [incident, setIncident] = useState<IncidentRecord | null>(null)
  const [compliant, setCompliant] = useState(false)
  const [reading, setReading] = useState(true)
  const [transaction, setTransaction] = useState<TransactionState>({
    phase: 'idle',
  })
  const [notice, setNotice] = useState<Notice | null>(null)
  const busy = ['preparing', 'signing', 'submitted'].includes(
    transaction.phase,
  )

  const loadRecord = useCallback(
    async (incidentId: string, announce = true) => {
      const error = validateIncidentId(incidentId)
      if (error) {
        setInspectError(error)
        return
      }
      setInspectError(undefined)
      setReading(true)
      if (announce) setNotice(null)
      try {
        const nextIncident = await readIncident(incidentId)
        setIncident(nextIncident)
        if (!nextIncident) {
          setCompliant(false)
          if (announce) {
            setNotice({
              tone: 'info',
              message: 'No incident with this ID was found.',
            })
          }
          return
        }
        setCompliant(await readCompliant(incidentId))
      } catch (cause) {
        setNotice({
          tone: 'error',
          message: errorMessage(cause, 'Could not read the contract.'),
        })
      } finally {
        setReading(false)
      }
    },
    [],
  )

  useEffect(() => {
    const timer = setTimeout(
      () => void loadRecord(SAMPLE_INCIDENT_ID, false),
      0,
    )
    return () => clearTimeout(timer)
  }, [loadRecord])

  function updateIncident(field: keyof IncidentForm, value: string) {
    setIncidentForm((current) => ({ ...current, [field]: value }))
    setIncidentErrors((current) => ({ ...current, [field]: undefined }))
  }
  function phaseHandler(action: TransactionState['action']) {
    return (
      phase: TransactionState['phase'],
      message: string,
      hash?: string,
    ) => {
      setTransaction({ phase, action, message, hash })
    }
  }
  function requireWallet(): boolean {
    if (wallet.address) return true
    setNotice({
      tone: 'error',
      message: 'Connect a wallet before submitting a transaction.',
    })
    return false
  }

  async function handleRegister() {
    const errors = validateIncident(incidentForm)
    setIncidentErrors(errors)
    if (hasErrors(errors) || !requireWallet()) return
    setNotice(null)
    try {
      await registerIncident(wallet.address!, incidentForm, phaseHandler('register'))
      const incidentId = incidentForm.incidentId.trim().toLowerCase()
      setInspectId(incidentId)
      setNotice({
        tone: 'success',
        message: 'Incident registered. Anyone can now run assessment.',
      })
      await loadRecord(incidentId, false)
    } catch (cause) {
      setTransaction({
        phase: 'error',
        action: 'register',
        message: errorMessage(cause, 'Incident registration failed.'),
      })
    }
  }

  async function handleAssess() {
    const error = validateIncidentId(inspectId)
    setInspectError(error)
    if (error || !requireWallet()) return
    setNotice(null)
    try {
      await assessIncident(wallet.address!, inspectId, phaseHandler('assess'))
      setNotice({
        tone: 'success',
        message: 'Assessment finalized with a fresh on-chain verdict.',
      })
      await loadRecord(inspectId, false)
    } catch (cause) {
      setTransaction({
        phase: 'error',
        action: 'assess',
        message: errorMessage(cause, 'Assessment failed.'),
      })
    }
  }

  async function handleWithdraw() {
    if (!incident || !requireWallet()) return
    setNotice(null)
    try {
      await withdrawIncident(wallet.address!, incident.incidentId, phaseHandler('withdraw'))
      setNotice({
        tone: 'success',
        message: 'Incident withdrawn by the publisher; the compliance gate is closed.',
      })
      await loadRecord(incident.incidentId, false)
    } catch (cause) {
      setTransaction({
        phase: 'error',
        action: 'withdraw',
        message: errorMessage(cause, 'Withdrawal failed.'),
      })
    }
  }

  const canWithdraw = Boolean(
    wallet.address &&
      incident &&
      wallet.address.toLowerCase() === incident.publisher.toLowerCase() &&
      incident.state !== 2,
  )

  return (
    <div className="app-shell">
      <Header
        address={wallet.address}
        connecting={wallet.connecting}
        hasProvider={wallet.hasProvider}
        onConnect={wallet.connect}
        onDisconnect={wallet.disconnect}
      />
      {notice && (
        <div className={`notice notice-${notice.tone}`} role="status">
          {notice.tone === 'success' ? (
            <CheckCircle2 size={17} />
          ) : (
            <Info size={17} />
          )}
          <span>{notice.message}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss"
          >
            <X size={15} />
          </button>
        </div>
      )}
      <main className="main-content">
        <section className="page-heading">
          <div>
            <p className="eyebrow">Evidence-backed vendor risk review</p>
            <h1>Incident Disclosure Console</h1>
            <p>
              Register a vendor's public incident disclosure and the policy
              sections a buyer requires. GenLayer validators agree on what the
              disclosure proves and how quickly it was published, then contract
              code applies the compliance rules.
            </p>
          </div>
          <div className="heading-meta">
            <span>
              <ShieldCheck size={16} /> Validator-read evidence
            </span>
            <span>
              <WalletCards size={16} /> Live compliance gate
            </span>
          </div>
        </section>
        <TransactionBanner state={transaction} />
        <div className="workbench-grid">
          <IncidentPanel
            form={incidentForm}
            errors={incidentErrors}
            busy={busy}
            connected={Boolean(wallet.address)}
            onChange={updateIncident}
            onReset={() => {
              setIncidentForm(NEW_INCIDENT)
              setIncidentErrors({})
            }}
            onSubmit={() => void handleRegister()}
          />
          <AssessPanel
            incidentId={inspectId}
            error={inspectError}
            busy={busy}
            connected={Boolean(wallet.address)}
            onIncidentIdChange={(value) => {
              setInspectId(value)
              setInspectError(undefined)
            }}
            onRead={() => void loadRecord(inspectId)}
            onAssess={() => void handleAssess()}
            onSample={() => {
              setInspectId(SAMPLE_INCIDENT_ID)
              setIncidentForm(SAMPLE_INCIDENT)
              void loadRecord(SAMPLE_INCIDENT_ID)
            }}
          />
        </div>
        <IncidentResult
          incident={incident}
          compliant={compliant}
          reading={reading}
          busy={busy}
          canWithdraw={canWithdraw}
          onWithdraw={() => void handleWithdraw()}
        />
        <section className="reference-band">
          <div className="reference-intro">
            <p className="eyebrow">Disclosure to compliance gate</p>
            <h2>One section mask. Four clear outcomes.</h2>
            <p>
              Validators independently fetch the public disclosure, extract the
              section mask, the days between incident and publication, and
              consistency. Contract code applies the SLA and critical-section
              policy.
            </p>
          </div>
          <div className="policy-list">
            <div>
              <span className="policy-dot clear" />
              <div>
                <strong>Approved</strong>
                <p>Every required section is present and disclosure was within SLA.</p>
              </div>
            </div>
            <div>
              <span className="policy-dot review" />
              <div>
                <strong>Conditional or review</strong>
                <p>A non-critical section is missing or the disclosure was late; unclear evidence is never scored.</p>
              </div>
            </div>
            <div>
              <span className="policy-dot blocked" />
              <div>
                <strong>Blocked or withdrawn</strong>
                <p>A required critical section is missing; withdrawal closes the gate.</p>
              </div>
            </div>
          </div>
          <div className="reference-links">
            <a href={SOURCE_URL} target="_blank" rel="noreferrer">
              <GitBranch size={16} /> Console source
            </a>
            <a href={CONTRACT_SOURCE_URL} target="_blank" rel="noreferrer">
              <BookOpenCheck size={16} /> Contract &amp; tests
            </a>
            <a href={CONTRACT_URL} target="_blank" rel="noreferrer">
              <ExternalLink size={16} /> Deployed contract
            </a>
          </div>
        </section>
        <section className="sample-note">
          <span className="sample-live" />
          Live sample policy:{' '}
          <a href={SAMPLE_POLICY_URL} target="_blank" rel="noreferrer">
            disclosure-policy.md
          </a>
          <span aria-hidden="true">/</span>
          <a href={SAMPLE_DISCLOSURE_URL} target="_blank" rel="noreferrer">
            incident-report.md
          </a>
        </section>
      </main>
      <footer className="app-footer">
        <span>
          <FileCheck2 size={13} /> Incident Disclosure Console
        </span>
        <span>
          <WalletCards size={13} /> Public reads - wallet-signed writes - gasless StudioNet
        </span>
      </footer>
    </div>
  )
}

export default App
