# Incident Disclosure Console

A complete GenLayer application for evidence-backed vendor incident disclosure
review. Publishers register a vendor, a public disclosure URL, the sections a
buyer's policy requires, and the maximum days allowed before publication.
Anyone can run an assessment.

GenLayer validators independently fetch the public disclosure and agree on a
constrained evidence record: which sections are present (dated timeline,
technical root cause, affected scope, remediation performed, security contact),
how many days passed between incident and publication, and whether the source
is consistent. Deterministic contract code applies the policy and records an
`APPROVED`, `CONDITIONAL`, `BLOCKED`, or `REVIEW_REQUIRED` decision.

## Contract

- Contract source: [`contracts/incident_disclosure_gate.py`](./contracts/incident_disclosure_gate.py)
- Direct-mode tests: [`tests/direct`](./tests/direct) (16 passed)
- Examples: [`examples/disclosure-policy.md`](./examples/disclosure-policy.md)
  and [`examples/incident-report.md`](./examples/incident-report.md)
- Deployed on GenLayer StudioNet:
  `0x3751A413e21B9D0B6f54950244B1DF297de091Dd`

## Section bits

| Bit | Section |
| --- | --- |
| 1 | Dated timeline |
| 2 | Technical root cause (critical) |
| 4 | Affected products, data or customers |
| 8 | Remediation performed (critical) |
| 16 | Security contact or advisory reference |

Decision order:

1. Disclosure unreadable, or dates contradict themselves -> `REVIEW_REQUIRED`.
2. A critical section the policy requires (root cause / remediation) is missing
   -> `BLOCKED`.
3. Another required section is missing, or disclosure was late -> `CONDITIONAL`.
4. Every required section is present and disclosure was in time -> `APPROVED`.

`is_compliant(incident_id)` is the live compliance gate for supplier lists and
procurement flows. It returns false after the publisher withdraws the incident.

## Contract interface

| Method | Type | Purpose |
| --- | --- | --- |
| `register_incident(incident_id, vendor, disclosure_url, required_sections, max_days_to_disclose)` | write | Publisher records the vendor's public disclosure and policy requirement |
| `assess(incident_id)` | write | Permissionless; fetches the disclosure under consensus and decides |
| `withdraw(incident_id)` | write | Publisher only; removes the incident from consideration |
| `is_compliant(incident_id)` | view | Integration surface for supplier lists and procurement flows |
| `get_assessment(incident_id)` | view | Full record: sections, missing bits, days to disclose, SLA flag, summary |
| `section_bits()` | view | Bit masks and enum values for integrators |

## Live sample

`inc-2026-014` (Northwind Analytics) was assessed on StudioNet with
`required_sections = 31`, `max_days_to_disclose = 7`, and decided
`APPROVED`: sections `31`, missing `0`, disclosed in `2` days. The full record
and transactions are in [`evidence/live.json`](./evidence/live.json).

## Local development

```bash
python -m pytest tests/direct -q
genvm-lint contracts/incident_disclosure_gate.py
npm install
npm run check
npm run dev
```

## Portal submission

See [`SUBMISSION.md`](./SUBMISSION.md) for the Portal-ready description and
verification steps.
