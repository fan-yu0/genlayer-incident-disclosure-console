# Portal submission — Incident Disclosure Console

## Category

Builder -> Projects

## Contribution date

2026-12-15

## Title

Incident Disclosure Console

## One-line summary

A live GenLayer console for evidence-backed vendor incident disclosure review and compliance gates.

## Description (under 1,000 characters)

Incident Disclosure Console is a complete GenLayer application for vendor risk
review. A publisher registers a vendor, a public incident disclosure URL, the
sections a buyer's policy requires, and the maximum days allowed before
publication. Anyone can run an assessment. Validators independently fetch the
public disclosure, agree on a constrained record of present sections, days to
disclose, and consistency, and deterministic contract code returns APPROVED,
CONDITIONAL, BLOCKED, or REVIEW_REQUIRED. is_compliant() is a live compliance
gate and returns false after the incident is withdrawn. The console handles
wallet connection, StudioNet switching, transaction finalization,
execution-result checks, and fresh public reads without a wallet. It shows the
section mask, missing critical sections, SLA flag, consistency, reasoning, and
publisher withdrawal. The repository is self-contained with contract source,
16 direct-mode tests, frontend tests, examples, and GitHub Pages deployment.

## Steps

1. Open the live console and inspect the sample without connecting a wallet.
2. Connect any EIP-1193 wallet, register a unique incident with a public
   disclosure URL, required sections, and a disclosure window.
3. Run adjudication and inspect the on-chain decision and compliance gate.

## Expected result

The live sample shows APPROVED, sections 31, missing_sections 0, disclosure_days
2, within_sla true, and is_compliant true. A new incident can be registered and
assessed on gasless StudioNet.

## Links

- Website: https://fan-yu0.github.io/genlayer-incident-disclosure-console/
- Repository: https://github.com/Fan-Yu0/genlayer-incident-disclosure-console
- Contract: https://explorer-studio.genlayer.com/address/0x3751A413e21B9D0B6f54950244B1DF297de091Dd
- Contract source: https://github.com/Fan-Yu0/genlayer-incident-disclosure-console/blob/master/contracts/incident_disclosure_gate.py
- Contract tests: https://github.com/Fan-Yu0/genlayer-incident-disclosure-console/tree/master/tests/direct

## Submission status

- Contract tests: `python -m pytest tests/direct -q` -> 16 passed.
- `genvm-lint contracts/incident_disclosure_gate.py` -> passed.
- Frontend check: `npm run check` -> lint clean, 16 tests passed, build OK.
