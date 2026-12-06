# Data and release

## Public demo architecture

A single static [index.html](../index.html) contains HTML, CSS, JS and synthetic seed data. No app API, account or runtime database. Language preference uses a separate localStorage key (`career-garden-language`); workspace storage uses `career-garden-demo-v1`. Storage is scoped to the browser profile and origin. GitHub Pages and Netlify do not share it. Blocked storage can fall back to memory; export before reloading. The app does not send workspace data to the creator, but hosting/browser behavior is outside this guarantee.

## Workspace model

| Field | Contents / constraints |
| --- | --- |
| categories | Ordered list of up to 40 categories with safe IDs. Built-in IDs (engineering, training, consulting, other) use translated labels unless renamed; custom categories need a name (max. 60 characters). “other” is always present. Backups without categories get the four defaults. |
| jobs | Unique safe IDs, company, category (one of the workspace categories, otherwise “other”)/status, fit score 0–10 in half steps, HTTP(S) URL, created date, EN/DE title/location/fit/watch/next; custom flag. |
| priorities | Ordered, deduplicated job IDs referencing existing jobs. |
| sessions | Unique IDs, date, topics, insights, actions, optional example flag; import normalizes up to 500 sessions and limits each note to 10,000 characters. |
| events | Unique IDs, date, status, EN/DE name/location/description, optional archived/custom flags. |
| compass | Optional EN/DE role themes, strengths, conditions and boundaries text. |
| quoteIndex | Non-negative integer for the thought rotation. |

A JSON backup contains workspace state, not the separate language preference. It is plain text and may contain personal notes. Do not publish or commit real backups. Export source and destination workspaces before moving data. Confirming import replaces the destination workspace, not merges it; cancelling preserves it. Reset restores synthetic data after confirmation.

Import rejects files over 1 MiB, invalid JSON and unsupported top-level shapes. A valid shape includes jobs, priorities, events and sessions or legacy notes. Normalization may drop malformed/duplicate records, repair defaults, truncate text, discard unsafe URLs or dangling priority IDs. Dates are checked for YYYY-MM-DD format; this is not a full calendar validity guarantee. Legacy single notes are migrated into one session; no promise of arbitrary legacy or future schema compatibility. Keep the original file and check restored data.

## Release procedure

See [TEST_EXECUTION.md](TEST_EXECUTION.md) for dated test evidence. The hosted smoke workflow is available for on-demand checks; manual visual verification is still required.

Canonical portfolio URL for this release process: [Netlify](https://karrieregarten.netlify.app/). [GitHub Pages](https://eboekenh.github.io/career-garden/) is an alternate deployment with independent storage. This designation is a documentation convention; it does not change hosting configuration.

1. Record the intended main commit SHA and scope. Inspect the diff; avoid secrets and real records.
2. Run `npm ci`, `npx playwright install chromium`, `npm test` locally or verify the exact commit's [GitHub Actions run](https://github.com/eboekenh/career-garden/actions/workflows/tests.yml).
3. Complete the manual checks in [TEST_PLAN.md](TEST_PLAN.md) using disposable synthetic data only.
4. Verify the hosting deployment points to the intended SHA using provider metadata. If unavailable, compare the served HTML with that commit, accounting only for identified host-injected markup. Verify both URLs separately and record deviations.
5. Record release date, commit, test run link, each URL's verified revision, smoke results and remaining issues. Mark unknown results as NOT VERIFIED. Do not claim a green release from old CI alone.

### Evidence log

| Date | Revision | Evidence | Status |
| --- | --- | --- | --- |
| 2026-12-04 | 0afd049569e5bde2b538f7e8c1ddb91ff689a5de | [Earlier CI run](https://github.com/eboekenh/career-garden/actions/runs/47350142476); review reported matching Netlify HTML after host additions and navigation only. | Historical review; not evidence for later commits. |
| 2026-12-04 | b569c3ae799e81da476c76283c176caa94c5e08e | [Hosted run](https://github.com/eboekenh/career-garden/actions/runs/47365219363): 15 PASS, 0 FAIL, 2 PARTIAL; both HTML checks pass. | Hosted smoke successful; real-device M07 open. |
| 2026-12-04 | 46a320c7d1cea1a917be4caa684ea509071f0aaa | [Regression CI](https://github.com/eboekenh/career-garden/actions/runs/47365788054): 58 passed. | Later app revision; hosted verification pending. |
| Next release | Record exact SHA after commit | Add CI run and independent host checks. | Pending verification |

## Rollback

Identify the last verified good revision. Prefer reverting the offending commit on main (preserving history), rerun CI and deploy the revert. For Netlify, an authorized maintainer may also republish a known-good deploy using its dashboard, then reconcile main to avoid drift. GitHub Pages follows its configured publishing source; verify actual deployment. Do not reset visitors' browser state. Export data before changing storage schema; code rollback is not data rollback. Verify both URLs, navigation, backup compatibility and record the rollback SHA and results.
