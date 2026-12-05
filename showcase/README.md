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

## Add to an existing portfolio

1. Review the local preview and keep the demonstration disclosures visible.
2. Export to a **new** destination directory:

   ```powershell
   npm run export -- --out ../tmp/focusloop-public
   ```

   The parent must exist. The command refuses an existing target and never deletes files. It copies only 17 allowlisted runtime assets; no Android source, node_modules, tests, authoring scripts or private captures are exported.

3. Copy that bundle into the portfolio's static/public directory, for example `public/demos/focusloop/`. Preserve its relative paths. Link to `/demos/focusloop/index.html` for the full project preview. A dedicated link is usually easier to navigate than a nested scrolling demo.
4. To embed only the interaction, use an iframe with a descriptive title and a direct-link alternative:

   ```html
   <iframe
     src="/demos/focusloop/demo.html"
     title="FocusLoop interactive browser simulation — sample data"
     width="620"
     height="1100"
     loading="lazy"
   ></iframe>
   <a href="/demos/focusloop/demo.html">Open the FocusLoop demo separately</a>
   ```

   Put responsive sizing/borders in the portfolio's existing external stylesheet. For a same-origin iframe, check the host's existing `frame-src`/`frame-ancestors` policy and test keyboard entry/exit. Do not weaken a global CSP or add broad framing exceptions. Preserve the standalone link on small screens.

5. The video/caption/poster can alternatively be rendered using the portfolio's existing video component, with the accurate label **“Native screen walkthrough · synthetic test captures”**, written alternative and synthetic-narration disclosure. It is not a live recording.
6. Run the portfolio's own type/lint/build/link and browser checks after integration. Review its asset allowlist and prerender validators: `.mjs`, `.vtt`, `.mp4` and local demo pages may need deliberate support. Do not suppress failures or mislabel Android as a browser-hosted native app.

The existing `joshua-portfolio/char` checkout now integrates this bundle into its FocusLoop case study, with an inline captioned video and links to the same-origin browser demo and full showcase. Its security policy remains unchanged. A managed importer and hash manifest support future refreshes without silently overwriting independent edits. These are local changes; no commit, push or deployment was performed. No paid emulator service is necessary for this approach.

## Refresh a milestone

Use [the maintenance checklist](../docs/showcase/MAINTENANCE.md). `milestone.json` identifies the selected Android snapshot, showcase date and honest current-work summary. `npm run milestone:sync` updates readable HTML fallback labels and the media storyboard metadata. This command does not invent new test evidence or automatically record/rebuild the video.

To regenerate the reviewed gallery from local originals:

```powershell
python scripts/prepare-assets.py
```

Rebuild the video following [walkthrough instructions](../docs/showcase/WALKTHROUGH.md). Pillow/ffmpeg and Windows local speech support are media-authoring tools, not website runtime dependencies. Original reference images and native source remain untouched.
