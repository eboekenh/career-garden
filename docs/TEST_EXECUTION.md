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

Retest adjusts M05 to allow only the known missing-URL default and adds diagnostic evidence for Netlify badge overlap and HTML differences. No application behavior has been changed. [Second run 47364438643](https://github.com/eboekenh/career-garden/actions/runs/47364438643) · [Evidence ZIP](https://github.com/eboekenh/career-garden/actions/runs/47364438643/artifacts/15854759166) · [test revision 35d64bd](https://github.com/eboekenh/career-garden/commit/35d64bdb1231b8eb48ad523942bf0f29efd55ac8).

- M05: **PASS on both hosts** — export, cancel, replacement, invalid-input rejection all verified after correcting the optional URL comparison.
- M09: Pages **PASS**; Netlify raw automated comparison failed. Independent byte comparison of the downloaded served HTML confirmed the only differences were the identified Netlify hosting comment and injected /.netlify/scripts/hud badge script. Removing exactly these two additions produced identical HTML, SHA256 002a1d229f80d6695ea0a921c8d6d15126bf7fa2ae7c6ae7f21033df9fef9129. Therefore M09 is **PASS after independent comparison** for this revision; the automation needs the precise host injection rule.
- M07: Pages **PARTIAL**; Netlify geometry assertion failed at 375×812 on Priorities because the hosting iframe intersects two controls. The captured image shows the visible pill just below the buttons; actual interaction obstruction was not established. Treat as a possible usability issue, not a confirmed broken feature. Further hit-target checks are needed.
- Combined evidence at this revision: 15 PASS, 1 FAIL (geometry assertion), 1 PARTIAL. The CI job remains red as executed; the independent M09 result is a separate adjudication.

A subsequent app commit [85fa62c](https://github.com/eboekenh/career-garden/commit/85fa62c581cbb889498d0a215bac1bb0b923c896) changes the data storage information panel. It is not covered by the preceding hosted evidence. A further run checks that revision, exact known Netlify injection, all four viewport screenshots, and overlapping enabled controls with Playwright trial clicks. No application behavior is changed by the QA update.

## Third hosted execution — successful

[Run 47365219363](https://github.com/eboekenh/career-garden/actions/runs/47365219363) · [Evidence ZIP](https://github.com/eboekenh/career-garden/actions/runs/47365219363/artifacts/15854624166) · [tested revision b569c3a](https://github.com/eboekenh/career-garden/commit/b569c3ae799e81da476c76283c176caa94c5e08e). Chromium; both public URLs; isolated browser contexts; synthetic records only.

| ID | Netlify | GitHub Pages | Actual result |
| --- | --- | --- | --- |
| M01 | PASS | PASS | All seven sections in DE/EN; no page errors. |
| M02 | PASS | PASS | Create, prioritize, reorder, edit, reload; KPI increment. |
| M03 | PASS | PASS | Independent dated notes persist and sort correctly. |
| M04 | PASS | PASS | Event creation, archive, restore, persistence. |
| M05 | PASS | PASS | Backup export, cancel, replacement, invalid-input rejection. |
| M06 | PASS | PASS | Shared cross-origin test: independent local data and explicit JSON transfer. |
| M07 | PARTIAL | PARTIAL | Four viewports and seven pages checked; no horizontal overflow. Netlify: six badge-frame intersections, overlapping enabled controls passed trial click. Pages: no intersections. Real-device visual/touch inspection outstanding. |
| M08 | PASS | PASS | Keyboard focus and dialog interaction. |
| M09 | PASS | PASS | Pages HTML matches source; Netlify matches after removing only the identified host injection. |

**15 PASS, 0 FAIL, 2 PARTIAL (17 checks; M06 counted once).** Hosted workflow concluded successfully. No confirmed functional failure remains in these executed scenarios. Trial clicks establish actionability under tested conditions, not actual touch behavior on physical devices.

### Next release — P2 Mobile UX and device verification

- Inspect the Netlify badge and adjacent controls on physical Android/iOS phones and a tablet; verify tap, scrolling and priority reordering, especially on narrow screens.
- If an actual obstruction or confusing overlap is reproduced, adjust layout or host settings and retest. Do not remove required hosting attribution without permission.
- Record device, OS/browser, viewport, screenshots, expected/actual and result. Close M07 only once manual visual and touch checks pass on both hosts.
- Re-run hosted smoke on the exact new release revision. A later commit [46a320c](https://github.com/eboekenh/career-garden/commit/46a320c7d1cea1a917be4caa684ea509071f0aaa) changed the storage panel and added a backup shortcut. Its [local regression CI](https://github.com/eboekenh/career-garden/actions/runs/47365788054) passed all 58 tests (23.8 s); hosted smoke for this later revision is not yet verified by the above run. Verify the new shortcut and deployment before claiming full current-release verification.

Release evidence is revision-specific. Physical device testing remains an open P2 validation item, not an established application defect.
