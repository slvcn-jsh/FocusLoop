# FocusLoop portfolio showcase

A static project page, interactive browser simulation and captioned native-screen walkthrough. The Android app remains in `android/`. No production dependencies, device access, analytics, accounts, cloud data storage, or external fonts are used. The two npm development dependencies support local browser verification only.

## Preview

With Node.js 22.12 or newer:

```powershell
cd showcase
npm run dev
```

Open `http://127.0.0.1:4280/` for the project page or `/demo.html` for the standalone demo. No dependency installation is required just to preview. Use HTTP rather than double-clicking HTML because the browser loads ES modules. The loopback development server serves only this folder, blocks test/scripts directories, sets a self-only CSP and supports video byte ranges. Any static host can serve the exported files; Node is not needed by visitors.

## What works

- Editable intention and whole-minute duration, matching the selected native validation boundaries.
- One running/paused session, monotonic browser-time projection, pause/resume, append-only five-minute extensions, original-plan preservation.
- An explicitly synthetic Skip ahead control. Reaching planned time never ends a session or infers an outcome.
- Finish, optional reflection with no default selection, summary, and per-tab demo history.
- Unavailable usage example that does not prevent manual focus.
- Confirmed reset; Escape/cancel preserves records. Reload also clears everything.
- Native-screen MP4, English captions, written alternative, safe original capture provenance, and milestone labels.

This is a separate web implementation of the selected journey. It does not run the APK, collect Android usage, request permissions, save native templates, deliver background reminders, or reproduce Room/reboot recovery. It is not the full Android app. Browser timing across OS sleep is platform-dependent; this preview is not a focus measurement instrument. Native capture screens are independent synthetic fixtures, not one recorded continuous session.

## Verification

```powershell
npm ci
npm run check
# Install local test browsers only if not already present:
npx playwright install chromium firefox webkit
npm run test:browser
```

`check` runs Node session/server tests plus asset/link/hash/milestone checks. Browser checks start their own ephemeral loopback server, close it afterward, and save results/screenshots under ignored `../tmp/showcase-qa/`. They cover Chromium, Firefox and WebKit, 320/390/768/1440px widths, the core journey, keyboard dialog behavior, reflection, empty usage, video playback/captions, runtime/resource failures, external requests, reduced motion and no-JavaScript content. Missing browser binaries fail rather than masquerading as passed checks. `npm run test:browser -- --chromium-only` is an explicit smaller run.

Automated axe scans are useful evidence, not accessibility certification or a substitute for human screen-reader review. These web checks do not refresh historical Android device-test results.

## Maintain the existing portfolio

Start with [SHOWCASE.md](../SHOWCASE.md). The showcase was published on December 6, 2026 through the existing portfolio at https://joshuasalvacion.dev/projects/focusloop#product. The authoring source stays here; a managed, reviewed copy lives in the portfolio. Ordinary Android development can continue without changing that published snapshot.

From the repository root:

```powershell
npm --prefix showcase run milestone:status
npm --prefix showcase run portfolio:check -- --portfolio "C:/path/to/joshua-portfolio"
npm --prefix showcase run portfolio:sync -- --portfolio "C:/path/to/joshua-portfolio"
```

Comparison is read-only. Sync validates source metadata and managed asset hashes, reuses the portfolio's own mounting adapter, and requires a clean/current checkout before writing. Identical bundles are a no-op. It never commits, pushes, publishes, installs dependencies or updates the saved production record. The guide separates preparing a local update from an authorized release and actual live verification.

Use the managed importer for the existing Vercel site: it mounts URLs for extensionless routes and preserves provenance. Do not hand-edit the portfolio's public copy, blindly overwrite another worktree, weaken security headers or paste credentials into this project. The original source reference remains the native app, not the web simulation.

`npm run export -- --out <new directory>` remains available for another static host. It refuses an existing destination and copies only the reviewed runtime allowlist. A raw export does not apply the existing portfolio's URL adapter; do not use manual copying as a shortcut for that integration.

## Refresh a milestone

Use [the maintenance checklist](../docs/showcase/MAINTENANCE.md). `milestone.json` identifies the selected Android snapshot, showcase date and honest current-work summary. `npm run milestone:sync` updates readable HTML fallback labels and the media storyboard metadata. This command does not invent new test evidence or automatically record/rebuild the video.

To regenerate the reviewed gallery from local originals:

```powershell
python scripts/prepare-assets.py
```

Rebuild the video following [walkthrough instructions](../docs/showcase/WALKTHROUGH.md). Pillow/ffmpeg and Windows local speech support are media-authoring tools, not website runtime dependencies. Original reference images and native source remain untouched.
