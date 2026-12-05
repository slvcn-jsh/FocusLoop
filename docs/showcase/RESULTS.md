# Showcase implementation results — 2026-12-05

The local portfolio showcase is implemented against native snapshot `ac54d8db9361e83a176144e19ca886f61a88334e`, Android version `0.3-native-ui`. Authorization: the owner requested the full planned process, then continuation. Android code, original references and device records were preserved. No commit, push or public deployment was performed.

## Delivered

- `showcase/index.html`: static case-study preview, explicit development status, selected native captures, working walkthrough, written alternative, provenance and progress.
- `showcase/demo.html`, `app.mjs`, `session.mjs`, `styles.css`: separate browser simulation with intention validation, one session, pause/resume, extensions, explicit skip ahead, optional reflection, summary, in-memory history and confirmed reset. Sample usage/unavailable states remain distinct from session activity and reported outcomes.
- `showcase/media/`: 86.02-second H.264/AAC MP4, English WebVTT, poster, narration transcript, storyboard and actual build metadata. Existing native synthetic fixture screenshots are clearly labeled; this is not a new continuous live recording. Narration is locally generated synthetic speech.
- `showcase/scripts/`: loopback server, focused Node/browser verification, safe asset preparation, milestone synchronization, media rebuild and allowlisted export. No production dependencies or cloud infrastructure.
- `docs/showcase/`: feasibility, media provenance, maintenance, this report and browser evidence.
- Root `README.md` links to the showcase; `.gitignore` excludes local dependencies and Python bytecode.

## Portfolio integration

The matching existing checkout at `C:/Users/salva/orca/workspaces/joshua-portfolio/char` was integrated locally. Its `/projects/focusloop` page now renders `FocusLoopShowcase`, with an inline captioned walkthrough and explicitly labeled new-tab links to the same-origin demo and full preview. The native screenshots and engineering narrative remain available.

The portfolio importer copies only 17 reviewed runtime files into `public/demos/focusloop/`, verifies existing managed assets before refreshing them, and records SHA-256 provenance. The original fifteen-page validation contract is preserved; the two extra standalone pages receive separate strict metadata/link/hash checks. Global hosting security headers remain unchanged. Native source, private data and authoring dependencies are excluded from the public bundle.

Ancillary portfolio gate fixes: restored the exact reviewed LF bytes of existing SVGs after confirming Windows line-ending conversion; pinned public asset representations with `.gitattributes`; refreshed only vulnerable transitive development packages `cross-spawn` and `minimatch`. npm audit subsequently reported zero vulnerabilities.

## Verification

| Check | Actual result | Scope |
|---|---|---|
| `npm --prefix showcase run check` | Passed, 10 Node tests; 22 local links/assets; 3 image hashes; milestone agreement | Session invariants, static-server boundaries and reviewed assets |
| `npm --prefix showcase run test:browser` | Passed, 36 grouped checks across Chromium 158, Firefox 159 and WebKit 27.2 | 320/390/768/1440px, actual journey, reset, input safety, captions/video, no-JS alternative, no external requests/storage |
| Automated accessibility scan | No violations in the scanned home widths, active flow and 320px standalone page | axe WCAG A/AA tags; incomplete rules and manual review remain distinct |
| Media generation/decoding | Passed; ffprobe confirms encoded 1280×720 H.264/yuv420p + AAC, 86.021333 seconds | See `WALKTHROUGH.md`; Windows WebKit can expose scaled presentation dimensions |
| Python authoring scripts | Compilation passed | No app/device execution |
| Portfolio `npm run check` | Passed | ESLint, TypeScript, Vite/prerender, 15 original pages + separately verified demo pages, 759 local references |
| Portfolio `npm run check:seo` | Passed | Isolated production, preview and unconfigured-origin fixtures |
| Focused portfolio browser suite | Passed in Chromium, Firefox and WebKit | Case-study panel at four widths, inline media, new-tab demo journey, production CSP replay; zero runtime errors or failed resources |
| Dependency audit | Both showcase and portfolio reported zero vulnerabilities | Current installed dependency trees; no production-release certification |

Detailed standalone evidence: `browser-verification.json`. Ignored local screenshots and full runner output are under `tmp/showcase-qa/`. Portfolio evidence and commands are documented in its `docs/FOCUSLOOP_SHOWCASE.md`; output stays under its ignored `output/playwright/`.

Early validation caught an accessible-name mismatch, paused Skip ahead timing, native-dialog Escape focus differences, disabled caption-track assumptions and host cross-document transition cancellation. Final code fixes the actionable interaction defects and uses a labeled independent demo tab without changing global security controls. Failed intermediate attempts are not counted as passed checks.

## Requirement mapping and limits

FR-02/03/06/07/08/09/10/12/14 govern privacy/manual access, intentions, state transitions, preserved original plan, optional reflection, provenance, accessibility/adaptation and autonomy. The demo covers a selected subset, not every native requirement.

The Android build and its historical November test report were not rerun. No physical phone, usage permission, Room database, alarm delivery, reboot recovery, TalkBack or actual fold transitions were exercised. Browser timing is not native timing under system sleep. Native video fixtures show independent example states. Human pronunciation/caption-pacing review, manual assistive-technology review and final owner visual review remain before publication. No study findings, effectiveness, adoption or production readiness were invented.

Future refreshes follow `MAINTENANCE.md`: select one stable native snapshot, update milestone labels and relevant demo behavior, capture only isolated synthetic states, rebuild affected media and rerun scoped verification before refreshing the portfolio bundle.
