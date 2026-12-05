# Milestone maintenance

Start with [SHOWCASE.md](../../SHOWCASE.md) for the quick return path, ownership map, status and guarded portfolio-sync commands. This document is the detailed asset checklist.

Publish one stable milestone while Android development continues. Update affected assets when the demonstrated experience changes, rather than recording every internal change.

| Change | Action |
|---|---|
| Internal refactor/unrelated fix | Usually no public asset change |
| Small visual change | Replace affected reviewed captures at the next useful refresh |
| Session navigation or behavior changes | Update corresponding browser transition/tests and video segment |
| New core capability | Deliberately decide whether it belongs in this narrow preview |
| Release milestone | Review whole presentation, current-work labels and limitations |

## Refresh checklist

1. Select a stable Android commit/version. Review its requirement changes and actual verification evidence. Native test results from older dates remain historical.
2. Compare the selected browser contract to `domain/Session.kt`, `Intention.kt`, and the current screen-flow specification. Browser simulation changes and native implementation changes have separate tests. Preserve original plan, events, optional reflection and source boundaries.
3. Update `showcase/milestone.json`: source commit, Android version, showcase date, current-work summary, and requirements if affected. Never describe an unfinished feature as implemented.
4. From `showcase/`, run `npm run milestone:sync`. This updates visible no-JS fallback labels and `media/storyboard.json` metadata. Inspect changes; do not treat metadata synchronization as proof assets were refreshed.
5. Capture new native screens only in an isolated synthetic fixture. Never export or clear the user's live session/database. Preserve synthetic-data labels. Keep Android platform permission/usage tests distinct from demo examples.
6. Review originals, update the explicit capture allowlist if needed, and run `python scripts/prepare-assets.py`. Update HTML dimensions/alt text for changed images. Hashes are recorded in `assets/provenance.json`.
7. Update affected script/storyboard sections; rebuild the MP4/VTT/poster using `scripts/build-walkthrough.py`. Review decoded frames, caption timing, narration, any fixture discontinuity and accurate capture descriptions.
8. Run `npm ci`, `npm run check`, and `npm run test:browser`. Review actual screenshots and outstanding manual checks. Do not count missing binaries, unsupported codecs or unrun checks as passes.
9. For the existing portfolio, run the read-only comparison and guarded local sync from `SHOWCASE.md` against the current, clean portfolio checkout. Its managed adapter mounts URLs and records source/output hashes. Manual export is available for other static hosts but is not a replacement for this adapter on Vercel. Run portfolio checks and review staging before separately authorized publication.
10. Record results and limitations. Keep the live showcase tied to the previous stable milestone until the replacement is ready; a failed refresh must not overwrite the usable published version.

## Requirements

Selected preview maps to FR-02/03/06/07/08/09/10/12/14. Native usage-collection correctness, alarm delivery, persistence, process/boot recovery, physical folding and accessibility gestures remain Android verification responsibilities. No backend, account, cloud data service or full browser port is introduced by this workflow.
