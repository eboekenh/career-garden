# Test execution report — 2026-12-04

## Automated regression

- [App revision 8ca1690](https://github.com/eboekenh/career-garden/commit/8ca1690bb6e300944d5ff5b450c9736b5e6c726d), [CI run 47363684255](https://github.com/eboekenh/career-garden/actions/runs/47363684255).
- **58 passed, 0 failed** (23.3 s, Chromium, 2 workers). Verified job log. Runs against localhost, not hosted URLs.

## Hosted smoke — first execution

[Run 47364085489](https://github.com/eboekenh/career-garden/actions/runs/47364085489) · [Evidence ZIP](https://github.com/eboekenh/career-garden/actions/runs/47364085489/artifacts/15854499037) · [test revision 96d8b2a](https://github.com/eboekenh/career-garden/commit/96d8b2ae5beeb3b1ffe24598cf20a97489a2ddaf). Chromium, isolated contexts, synthetic records only. Executed automatically against both public URLs.

| ID | Netlify | GitHub Pages | Actual evidence |
| --- | --- | --- | --- |
| M01 | PASS | PASS | Seven sections, DE/EN, no page errors; German screenshots. |
| M02 | PASS | PASS | Create, shortlist, reorder, edit, reload; KPI increments. |
| M03 | PASS | PASS | Two distinct notes persist in date order. |
| M04 | PASS | PASS | Event created, archived, restored and persisted. |
| M05 | FAIL | FAIL | Strict equality failed because normalized seed records acquire empty URL fields; not evidence of data loss. Adjust comparison for documented default and rerun. |
| M06 | PASS | PASS | Joint cross-origin check: marker isolated; explicit JSON transfer succeeds. |
| M07 | FAIL | PARTIAL | Netlify iframe/control overlap assertion failed; Pages geometry checks passed, human visual inspection outstanding. |
| M08 | PASS | PASS | Focus visible; keyboard dialog trap/return works. |
| M09 | FAIL | PASS | Pages HTML matches source; Netlify served HTML differs even after initial injection normalization. Cause not verified. |

First run: 12 PASS, 4 FAIL, 1 PARTIAL (17 checks, M06 counted once). The run failed overall. M05 is a test assertion issue requiring retest; M07 and M09 need investigation. Do not equate this evidence with full manual accessibility or production release certification. No user data changed.

## Follow-up

Retest adjusts M05 to allow only the known missing-URL default and adds diagnostic evidence for Netlify badge overlap and HTML differences. No application behavior has been changed. Results are pending verification at the time of this entry.
