# Milestone-maintenance workflow — 2026-12-06

Requested outcome: make the published showcase easy to revisit at major milestones while Android development continues toward production.

## Changes

- Root `SHOWCASE.md` is the return point: ownership, selected-versus-published snapshot, edit map, update cadence, local sync, verification, release/rollback and a reusable future-session prompt.
- `AGENTS.md` links future milestone work to that guide. Ordinary app fixes do not automatically rebuild the demo or relabel captures.
- `milestone:status` reports the selected native version/commit, last saved publication and tracked/untracked Android/product differences. It reads the selected version from Git, rather than assuming the current working tree is the published build.
- `portfolio:check` compares the source with the current portfolio bundle without writing. It uses the portfolio's existing URL adapter and registry, normalizes line endings and checks actual managed-file hashes.
- `portfolio:sync` imports locally only when needed. It validates source assets first and refuses edited managed files, wrong repositories, unsafe paths, dirty checkouts and checkouts behind the last fetched `origin/main`. Matching bundles are a no-op. The guide requires a fresh fetch and current source before writing.
- Existing asset checks now reject a milestone version that disagrees with the selected native Git commit. The saved production record remains distinct from editable candidate metadata.
- `showcase/README.md` and the detailed maintenance checklist point to the canonical guide. Historical local-only integration wording and manual-copy guidance for the actual Vercel site were replaced with the current managed workflow.

No new package, service, credential store, automatic deployment or duplicated portfolio importer was added. The authoring and public-runtime file inventory is unchanged.

## Verification

`npm --prefix showcase run check` passed **16 tests** plus existing asset/link/hash/milestone checks. Six new disposable-fixture tests exercise normalized mounted assets, read-only stale detection, managed-file edits, wrong repository/path rejection, dirty/behind Git checkouts, and native-version/changed-file inspection. Fixture Git identity/signing configuration is local to the test commands.

`milestone:status` correctly reported native `0.3-native-ui` / `ac54d8d` and the last recorded December 6 publication, with no native/product differences at the time of this check. Both comparison and sync were exercised against the existing portfolio checkout and reported an exact match without changing files or import timestamps. Validation of a real future changed milestone still includes review of that new content and its actual browser/native evidence.

This is maintenance tooling and documentation. No browser UI, Android code, original capture, live portfolio, deployment configuration or published verification record was modified by the workflow. Existing UI/device checks were not rerun because those surfaces did not change. Publication still requires authorization for the milestone and actual live verification; the status command is an offline report of saved evidence.

Selected requirements: FR-02/03/06/07/08/09/10/12/14 and engineering traceability. File changes: `AGENTS.md`, root `README.md`, `SHOWCASE.md`, `showcase/README.md`, `showcase/package.json`, `showcase/scripts/check-assets.mjs`, new milestone-status/sync-portfolio scripts, `showcase/tests/maintenance.test.mjs`, the detailed maintenance checklist and this report.
