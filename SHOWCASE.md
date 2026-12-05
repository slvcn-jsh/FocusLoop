# Return here for the next FocusLoop milestone

Keep developing the Android app. The portfolio can remain on the last verified demo while the next milestone takes shape. This file is the entry point when you return to refresh it.

## Ownership and current checkpoint

| Item | Source of truth |
|---|---|
| Actual app behavior and requirements | `android/`, `docs/product/`, native verification reports |
| Editable demo, screenshots and video authoring | `showcase/` in this repository |
| Next selected demo milestone | `showcase/milestone.json` |
| Last recorded published milestone | `docs/showcase/production-verification.json` and dated publication record |
| Portfolio integration and public bundle | The current `joshua-portfolio` repository, via its managed importer |
| Public destination | https://joshuasalvacion.dev/projects/focusloop#product |

The last recorded publication is December 6, 2026: native `0.3-native-ui`, snapshot `ac54d8d`. Use the status command for the saved checkpoint and native changes; it does not claim to inspect the live website.

## Files to revisit

| Milestone change | Authoring files |
|---|---|
| Intention/session/reflection behavior | `showcase/app.mjs`, `session.mjs`, affected tests |
| Visual identity or page copy | `showcase/styles.css`, `index.html`, `demo.html` |
| Native screenshot gallery | `showcase/scripts/prepare-assets.py`, reviewed native captures, generated `assets/provenance.json` |
| Walkthrough chapter or narration | `showcase/media/storyboard.json`, then `scripts/build-walkthrough.py` |
| Selected version and honest progress | `showcase/milestone.json`, then `milestone:sync` |
| Portfolio mounting/publication | Portfolio importer and its release guide; do not edit imported public assets by hand |

## While building the app

Normal fixes, refactoring and unfinished work need no portfolio maintenance. At a substantial milestone, decide whether visitors would see a meaningful difference in the demonstrated journey. Refresh changed flows or video segments, not the entire showcase by default. A browser simulation still needs a deliberate update when native behavior changes; Kotlin changes do not automatically update it.

From the repository root:

```powershell
npm --prefix showcase run milestone:status
```

This checks the selected version against the actual Git snapshot, shows the last recorded publication and lists native/product differences, including untracked native files. It does not modify anything.

## One milestone refresh

1. Select a stable native commit/version and review actual native test evidence. Update the affected requirements, preview interactions and copy. Preserve separate observations, session records and self-reported outcomes.
2. Update `showcase/milestone.json`, then run `npm --prefix showcase run milestone:sync`. Review/reimport synthetic captures and rebuild affected video content following [maintenance](docs/showcase/MAINTENANCE.md) and [video instructions](docs/showcase/WALKTHROUGH.md). Changing metadata alone is not a capture refresh or new test result.
3. Run `npm --prefix showcase run check` and `npm --prefix showcase run test:browser`. The checks reject mismatched native versions, asset hashes, video metadata and source snapshots. Review the actual visuals and captions.
4. Locate the **current** portfolio repository. Fetch its remote and reconcile the intended checkout with `origin/main` before importing. Do not assume an old worktree is latest. Do not reset, stash or overwrite another project's unfinished work just to make it clean.
5. Compare, then sync the selected local checkout:

   ```powershell
   npm --prefix showcase run portfolio:check -- --portfolio "C:/path/to/joshua-portfolio"
   npm --prefix showcase run portfolio:sync -- --portfolio "C:/path/to/joshua-portfolio"
   ```

   Check is read-only: exit 0 means matched, 2 means a reviewed local sync is needed, and 1 means a validation problem. Sync checks source assets first, refuses locally modified managed assets, and requires a clean/current portfolio checkout before writing. An already-matching bundle is a no-op. The portfolio's existing adapter handles LF endings, public URLs, hashes and runtime metadata; no duplicated deployment logic lives here.
6. In the portfolio, review the diff and run `npm run check`, `npm run check:seo`, and the focused `focusloop` browser suite in Chromium/Firefox/WebKit. Run the full clean CI before release. Its `docs/FOCUSLOOP_SHOWCASE.md` and `docs/RELEASE_STATUS.md` own the current hosting details.
7. Publish only when authorized for that milestone. Keep the prior working deployment until the replacement is verified. Check the actual public pages, demo interactions, captions, asset hashes/MIME/ranges and security headers afterward. Keep a rollback target.
8. Archive the prior publication evidence under a dated filename, then replace `production-verification.json` with actual new evidence and add a dated publication record. Sync scripts never mark a candidate as published. Commit the authoring and portfolio changes in their respective repositories.

The sync command does not install dependencies, build Android, touch a device, commit, push, deploy or alter the saved publication record. It imports only the existing reviewed public bundle into the chosen local checkout. If the public asset inventory changes, deliberately update the source export, portfolio importer and validation contracts together.

## Quick handoff for a future session

> Refresh FocusLoop's portfolio showcase for milestone **[name / native commit]**. Read `SHOWCASE.md`, compare it with the last published milestone, update only affected demo/video content, and validate the current portfolio integration. Prepare a reviewable update; publish only if I explicitly request publication.

You do not need to remember the old chat, a Vercel token, a cached CLI path or a particular worktree name. Start here and inspect the existing repositories. Do not copy deployment credentials into this project.

Requirements: FR-02/03/06/07/08/09/10/12/14 and engineering traceability. These are showcase maintenance checks; they do not replace Android device, accessibility, recovery, notification or effectiveness evidence.
