# Physician review status

Every case must be reviewed by a physician of its specialty before the first final release (v1.0). MVP releases (v0.x) may ship cases that are still pending. The rule is in [MEDICAL-CONTENT.md](MEDICAL-CONTENT.md), rule 7.

**As of 2026-11-26, no case has a recorded physician review.**

## How to record a review

- The reviewer checks the case against its `references` and resolves every `TODO(medical review)` comment in it.
- Only Filipe or the reviewing physician changes a row to `reviewed`, with the reviewer's name and the date. Agents add rows as `pending` and never change the status.
- A reviewed case that changes medical content (findings, tests, diagnosis, management, doses, `harmful` flags, references) goes back to `pending`.

## Player reports

The feedback screen after each case has a "Relatar um problema neste caso" link. It opens a new GitHub issue titled `[Caso] <case id>: problema relatado`, prefilled with the case id, the unit and the player's answer (option ids and labels). The note next to the link says the issue is public. Check open `[Caso]` issues when reviewing a case.

## Release gate

v1.0 cannot be tagged while any row below is `pending` or any `TODO(medical review)` remains in `src/data`:

```bash
grep -rn "TODO(medical review)" src/data
```

## Cases

| Case id | Specialty | Where | Status | Reviewer and date |
| --- | --- | --- | --- | --- |
| `im-dengue-warning-signs` | Internal medicine | `main` | pending | - |
| `im-stemi` | Internal medicine | `main` | pending | - |
| `im-cap` | Internal medicine | `main` | pending | - |
| `im-cystitis` | Internal medicine | `main` | pending | - |
| `im-t2dm-follow-up` | Internal medicine | `main` | pending | - |
| `im-hypertensive-pseudocrisis` | Internal medicine | `main` | pending | - |
| `im-ischemic-stroke-window` | Internal medicine | `main` | pending | - |
| `im-leptospirosis-warning-signs` | Internal medicine | `main` | pending | - |
| `im-pulmonary-tb-suspect` | Internal medicine | `main` | pending | - |
| `im-acute-low-back-pain` | Internal medicine | `main` | pending | - |
| `im-copd-exacerbation` | Internal medicine | `main` | pending | - |
| `im-upper-gi-bleeding` | Internal medicine | `main` | pending | - |
| `peds-bronchiolitis` | Pediatrics | `main` | pending | - |
| `peds-acute-otitis-media` | Pediatrics | `main` | pending | - |
| `peds-gastroenteritis-plan-b` | Pediatrics | `main` | pending | - |
| `peds-strep-pharyngitis` | Pediatrics | `main` | pending | - |
| `peds-asthma` | Pediatrics | `main` | pending | - |
| `peds-febrile-uti-infant` | Pediatrics | `main` | pending | - |
| `peds-anaphylaxis` | Pediatrics | `main` | pending | - |
| `peds-minor-head-trauma-pecarn` | Pediatrics | `main` | pending | - |
| `peds-cap-outpatient` | Pediatrics | `main` | pending | - |
| `peds-impetigo` | Pediatrics | `main` | pending | - |
| `peds-croup` | Pediatrics | `main` | pending | - |
| `peds-intussusception` | Pediatrics | `main` | pending | - |
| `picu-septic-shock` | PICU | `main` | pending | - |
| `picu-dka` | PICU | `main` | pending | - |
| `picu-severe-bronchiolitis` | PICU | `main` | pending | - |
| `picu-status-epilepticus` | PICU | `main` | pending | - |
| `picu-ductal-dependent-chd` | PICU | `main` | pending | - |
| `picu-organophosphate-carbamate-poisoning` | PICU | `main` | pending | - |
| `picu-severe-asthma` | PICU | `main` | pending | - |
| `picu-dengue-shock` | PICU | `main` | pending | - |
| `picu-pertussis-infant` | PICU | `main` | pending | - |
| `picu-severe-tbi` | PICU | `main` | pending | - |
| `picu-acute-chest-syndrome` | PICU | `main` | pending | - |

Deterioration paths (P1-07) are reviewed with their case and stay `pending` with it: `im-dengue-warning-signs` (Group C to Group D shock when left waiting), `peds-gastroenteritis-plan-b` (some dehydration to severe dehydration, Plan C) and `peds-asthma` (moderate to severe exacerbation). The path's choices that need a physician's word carry `TODO(medical review)` in the case.

The open questions for the reviewer of the nine cases added in November 2026 are in the descriptions of PRs #2 (internal medicine), #3 (pediatrics) and #4 (PICU). The questions for the four internal medicine cases added in December 2026 are in the PLT-192 PR description. The questions for the four pediatrics cases added in December 2026 are in the PLT-219 PR description, and those for the four PICU cases in the PLT-220 PR description.
