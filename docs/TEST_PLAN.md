# Test plan

Scope: public static demo, English and German, clean browser profiles, synthetic data only. Never import or delete a visitor's real workspace for testing.

## Automated checks

Run from the repository root:

```bash
npm ci
npx playwright install chromium
npm test
```

[Playwright suite](../tests/app.spec.js) runs through [GitHub Actions](https://github.com/eboekenh/career-garden/actions/workflows/tests.yml) on main pushes and pull requests. CI uses Node 22 and Chromium. Tests cover opportunity CRUD/validation/search, custom categories (rename, add, delete, backup), KPI counts, priorities, mentoring, event archive/restore, compass, language, export/import/reset, older backups, unsafe content, blocked storage, responsive layout and keyboard/dialog behavior. Axe checks WCAG 2 A/AA rules on main pages; this does not certify full accessibility. See [PRODUCT.md](PRODUCT.md) for AC traceability.

## Current execution evidence

See [TEST_EXECUTION.md](TEST_EXECUTION.md) for dated results, including the latest verified local CI and hosted smoke execution. The checklist below is a reusable template, not the current release status.

## Manual release smoke checklist (template)

Run on both hosted URLs in fresh disposable profiles or isolated contexts. Record browser, viewport, date, commit, expected/actual and evidence. Do not mark PASS until executed.

| ID | Scenario | Expected | Status (blank template) |
| --- | --- | --- | --- |
| M01 | Open overview, navigate all seven sections in DE/EN | Pages render, labels switch, no uncaught errors | — |
| M02 | Create synthetic opportunity, shortlist, reorder, edit next step, reload | Entry, priority and values persist; active KPI matches statuses | — |
| M03 | Create two dated conversations and different notes; reload | Notes remain independent; date sorting correct | — |
| M04 | Create event, archive and restore | Correct list membership and persistence | — |
| M05 | Export source and destination, import valid backup, cancel first then confirm | Warning before change; cancel unchanged; confirm replaces; old destination-only entries absent; invalid file rejected | — |
| M06 | Open GitHub Pages and Netlify separately; create synthetic marker on one | No automatic sync; explicit backup transfer works | — |
| M07 | Mobile 375 px, tablet 768 px, desktop 1440 px, short desktop | No page-level horizontal overflow; controls and sidebar accessible; hosting badge does not cover controls | — |
| M08 | Keyboard Tab/Shift+Tab, Enter, Escape in forms/dialogs | Visible focus, meaningful labels, dialog focus containment and return | — |
| M10 | Rename, add and delete a category; use it for an opportunity; reload; switch language | Names update in filter, form and cards; deleted category's opportunities move to “Sonstiges/Other”; changes persist | — |
| M09 | Compare deployed revision and served HTML with main | Intended revision matches each host, or discrepancy documented | — |

## Release gate

P0/P1 failures block a release recommendation. Record PASS/FAIL/PARTIAL/NOT TESTED with repro and evidence; investigate CI failures before claiming readiness. New automated tests and documentation are not proof that a live release has passed. Record deployment and manual results in [DATA_AND_RELEASE.md](DATA_AND_RELEASE.md). For regressions, add a focused automated test where feasible.
