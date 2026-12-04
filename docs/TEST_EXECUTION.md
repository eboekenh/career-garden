# Test execution report — 2026-12-04

## Automated regression (local HTTP server in CI)

- Tested app revision: [ad5ff9e](https://github.com/eboekenh/career-garden/commit/ad5ff9eed7d30653bcc204cbef32ff5a6badff47)
- [GitHub Actions run 47363057049](https://github.com/eboekenh/career-garden/actions/runs/47363057049), Chromium, Node 22.
- Result: **58 passed, 0 failed** (18.3 s; 2 workers). Verified workflow job log.
- This is not a hosted test: Playwright base URL is localhost.

## Hosted release smoke

The additional hosted suite runs against both public URLs using fresh disposable Chromium contexts, synthetic records and no real user data. It records individual results and screenshots as CI artifacts. This is automated execution of the smoke scenarios, not a human visual or accessibility certification.

Execution results pending the first hosted workflow run. See [Hosted release smoke](https://github.com/eboekenh/career-garden/actions/workflows/hosted-smoke.yml). Manual visual inspection remains separate. No unexecuted check is marked PASS.
