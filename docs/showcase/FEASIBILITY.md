# Portfolio showcase feasibility — 2026-12-05

User authorization: "proceed with all this process" after the phased showcase plan. This authorizes local implementation beyond feasibility. Publication and paid services are not included.

## Verified inputs and decision

- Native source snapshot: `ac54d8db9361e83a176144e19ca886f61a88334e`, Android version `0.3-native-ui`.
- Existing native result report and synthetic screenshot gallery are available. Their November test outcomes are historical, not rerun for this showcase.
- `compact-usage.png` is unusually small and unsuitable pending inspection. Select reviewed nonblank captures only, retaining synthetic-test labels.
- Node, Python, Pillow and ffmpeg are installed. Build a self-contained static showcase under `showcase/`, with no production dependencies, accounts, analytics, external fonts or cloud infrastructure.
- The matching `joshua-portfolio/char` checkout exists and documents the same FocusLoop native snapshot and case study. It was inspected first, then integrated locally as part of the user's instruction to continue the full process. No publication is included.
- Browser demo is a separate implementation of a selected workflow, not the APK, a Compose port, a device emulator or evidence of Android platform functionality.
- Produce a real playable MP4 from representative native synthetic captures, with captions/transcript and accurate disclosure. Static captures do not constitute live interaction recording; independent fixture screens do not establish a continuous session.

## Scope and acceptance

| Deliverable | Acceptance | Requirement relationship |
|---|---|---|
| Showcase | Development status, milestone provenance, working video, transcript, real native captures, progress and limitations | FR-02/10/12/14 |
| Browser journey | Intention validation; one session; monotonic active/paused timing; append-only extensions; explicit demo skip; finish; optional reflection; summary; reset | FR-06/07/08/09/10/14 |
| Sample usage | Explicit synthetic source; no device access; no permission prerequisite for sessions | FR-03/10 |
| Accessibility/adaptation | Keyboard-operable controls, accessible names/status, form errors, narrow/expanded layouts, reduced motion | FR-12 |
| Update procedure | One pinned milestone, hashes for copied assets, reproducible media, regression checklist | Traceability/quality |

No Android files, Room records, permission settings, physical device state or original reference assets need to change. Browser reload recovery, boot/clock recovery, background notification delivery and physical folding are outside this demo. Browser timing is a convenience and not an accurate substitute for the Android timing implementation across system sleep.

## Sequence

1. Record feasibility and source contract here (completed before implementation).
2. Implement the static case-study shell, native-capture walkthrough and scoped browser flow.
3. Exercise session invariants and actual browser journeys, captions/media, responsive geometry, keyboard navigation and private-data boundaries.
4. Document actual outcomes, changed files, integration steps and update triggers. Stop when the local deliverables pass their acceptance checks.
5. Integrate with the confirmed portfolio checkout when available. Public deployment requires authorization for that concrete destination.

## Platform documentation consulted

MDN documentation retrieved through Context7 `/mdn/content`: `performance.now()` is monotonic but OS-sleep behavior varies; interval callbacks must not determine elapsed time; native `<video><track kind="captions">` consumes WebVTT; ES module scripts must run in module context. The timer is projected from a monotonic anchor instead of decrementing a number on every callback.

## Limitations

The original Canva site was previously documented as inaccessible. In this run its Home visual rendered in Orca's browser inside a Canva iframe, but complete screen/interaction traversal was not performed. Existing native palette and reviewed local evidence remain the basis for this showcase. Reusing local captures does not refresh the November physical-device evidence. No new effectiveness, production readiness or release claim is authorized by making a portfolio preview.
