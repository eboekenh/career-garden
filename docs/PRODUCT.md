# Product scope and acceptance criteria

Career Garden is a non-commercial, bilingual (DE/EN), local-first career orientation workspace. This document describes the public demo, not a hosted account product.

## User and problem

Primary user: a professional exploring career directions, comparing opportunities, preparing mentoring conversations and tracking career events. Job bookmarks, notes and next steps are often scattered. The goal is to support deliberate career decisions and make the next action visible.

Core journey: capture an opportunity → assess fit and trade-offs → shortlist and order it → record the next step → revisit it after mentoring.

In scope: opportunity CRUD, search/filter/sort, user-defined categories, ordered shortlist, dated mentoring notes, event archive/restore, editable compass, overview, language switch, local persistence and JSON transfer.

Out of scope: accounts, server-side storage, automatic cross-device/site sync, automated job scraping/application submission, AI scoring, multi-user access, calendar integrations and analytics. These are not promises.

## User stories

Each story says who needs something and why. The linked acceptance criterion says when it is done. These stories were written after the first release, based on the scope above and the acceptance criteria below.

| ID | User story | Acceptance criterion |
| --- | --- | --- |
| US-01 | As a career explorer, I want to save, edit and search opportunities with a fit score, so that I can compare them in one place. | AC-01 |
| US-02 | As a career explorer, I want to shortlist and reorder opportunities, so that I know which one to focus on first. | AC-02 |
| US-03 | As a mentee, I want separate notes for each mentoring conversation, so that I can revisit what we discussed each time. | AC-03 |
| US-04 | As a career explorer, I want to add, archive and restore events, so that my list shows only what is current. | AC-04 |
| US-05 | As a career explorer, I want to see how many opportunities are active, so that I can judge my current workload. | AC-05 |
| US-06 | As a career explorer, I want to export and import a backup with a clear warning, so that I can move my data without losing it by accident. | AC-06 |
| US-07 | As a professional from another field, I want to define my own categories, so that the app fits my career area. Source: user feedback. | AC-07 |

## Acceptance criteria and traceability

These are product requirements for the current demo. Existing test names identify coverage, not a new successful test run.

| ID | Acceptance criterion (given / when / then) | Evidence in [app.spec.js](../tests/app.spec.js) |
| --- | --- | --- |
| AC-01 | Given an opportunity form, when valid company/title and fit score 0–10 are saved, then the entry survives reload, appears in search/filter results and can be edited/deleted; invalid required fields are rejected. | New opportunity; required fields; fit score; filters and sorting; delete. |
| AC-02 | Given saved opportunities, when shortlisted and reordered, then the order survives reload; deleting a job removes its priority reference. | Priorities can be added, reordered and removed; delete asks first. |
| AC-03 | Given two dated mentoring conversations, when different notes are entered and saved (including autosave), then after reload each conversation retains its own notes; switching language does not duplicate them. | Each conversation keeps its own notes; mentoring notes saved and shared between languages; audit autosave. |
| AC-04 | Given an event, when added with a name/date, then it persists and sorts by date; archiving hides it from the current list and restoring brings it back. | New event; events can be archived and restored. |
| AC-05 | Given one opportunity in each of the seven statuses, when viewing the overview, then active opportunities equals four (preparing, applied, interview, offer) in both languages. It is not a submitted-application KPI. | Overview figures; active opportunities count includes preparation, applied, interview and offer only. |
| AC-07 | Given the opportunity form, when a user picks “＋ Add new category…” at the end of the category list, then a new category can be added inline, is selected and the typed form input is kept. Given the category dialog (“✎ Edit categories” below the field), when a user renames, adds or deletes a category, then the change is saved immediately and used in filters, forms and cards; names must be unique and non-empty; deleting asks first and moves its opportunities to “Other”, which cannot be deleted; categories are part of the backup and older backups get the default categories. Source: user feedback from a person in another career field. | Custom categories (user feedback) suite, including an axe check of the dialog. |
| AC-06 | Given a workspace and valid JSON backup, when importing, then a replacement warning appears before confirmation; cancel leaves data unchanged, confirm replaces rather than merges; invalid files are rejected. Before import, help explains independent origins, export first and sensitive backups. | Backup/import/reset suite; backup help and replacement warning; manual cross-origin check in test plan. |

## Prioritized backlog

| Horizon | Priority | Item | Done when |
| --- | --- | --- | --- |
| Now | P1 | Backup safety and transparent metrics | AC-05/06 implemented, automated checks pass and manual release smoke is recorded. |
| Now | P1 | Scope and acceptance traceability | AC-01–06 linked to tests and reviewed against current behavior. |
| Done | P1 | Custom categories (user feedback) | AC-07 implemented with automated tests; users outside engineering, training and consulting can adapt categories to their own field. |
| Now | P2 | Release and test evidence | Release checklist, deployed revision and manual outcomes recorded. |
| Next | P2 | Mobile UX and real-device verification (M07) | Visual and touch checks on physical phones/tablet and both hosts; resolve reproduced badge obstruction if any; record evidence and rerun hosted smoke on the release revision. See [test execution](TEST_EXECUTION.md). |
| Next | P2 | Review backup edge cases and storage failure UX | Test malformed records, limits and storage failures; decide how to surface normalization/loss risks. |
| Later | P3 | Evaluate optional synced adaptation | Validate demand and privacy/security design separately; no delivery commitment. |

Success signals for a future evaluation: users can explain why a role is prioritized, find their next action, and correctly describe what restoring a backup does. No usage telemetry is collected by the app and no measured adoption or outcome is claimed.
