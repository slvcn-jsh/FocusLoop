# Portfolio publication — 2026-12-06

The owner explicitly authorized publishing the completed showcase through the existing portfolio serving `joshuasalvacion.dev`.

## Published entry points

- Case study and inline captioned walkthrough: https://joshuasalvacion.dev/projects/focusloop#product
- Interactive browser simulation: https://joshuasalvacion.dev/demos/focusloop/demo
- Full preview: https://joshuasalvacion.dev/demos/focusloop

Native reference remains `0.3-native-ui`, snapshot `ac54d8db9361e83a176144e19ca886f61a88334e`; the showcase represents that stable milestone while native development continues.

## Release and verification

Portfolio runtime revision `db9e72a5c55fc14a290aa5a7a3e23214dbd643df` was pushed to the portfolio's `main`. Clean hosted CI completed successfully at https://github.com/slvcn-jsh/joshua-portfolio/actions/runs/47540840880. It ran installation, lint/type/build/static/SEO checks, fifteen Chromium suites, Firefox/WebKit compatibility and dependency audit.

Vercel deployment `dpl_5rtPfdnMps9UiKWYMNN9JgbnFNzY` was built without replacing the live domain, then promoted after CI passed. The existing project, domain, DNS, security policy and access configuration were preserved. The prior deployment remains available for rollback.

Anonymous production verification passed: all fourteen existing portfolio routes and their deployment contracts; seventeen showcase asset hashes, sizes and MIME types; video byte ranges; the extensionless demo/full-preview routes. Actual FocusLoop browser flows and captioned playback passed on the public domain in Chromium, Firefox and WebKit across 320/390/768/1440px. Production responses were not mocked or intercepted. No runtime errors or failed resources were observed.

The deployment adapter mounts only the imported HTML URLs under the portfolio path and normalizes imported text to LF; original and output hashes are recorded. Runtime milestone metadata is generated under portfolio `src/content/`, since its audit `docs/` directory is excluded from Vercel uploads. The standalone author's copy remains portable. The demo's icon resolves relative to its own module.

## Scope, files and limits

Selected requirements: FR-02/03/06/07/08/09/10/12/14. The live experience is a separately implemented browser simulation and an accurately labeled native-screen presentation. It does not run the APK, collect device usage or establish behavioral effectiveness.

FocusLoop source adjustments for deployment portability: `showcase/app.mjs` and transcript formatting in `showcase/media/transcript.md` plus its authoring generator. The portfolio owns its importer, mounted public bundle, runtime metadata, case-study component, styles, validation and release records. Original native screenshots and Android code were preserved.

The initial local-delivery report remains historical. This publication record supersedes its "not published" status. Native physical-device/accessibility/notification limitations remain unchanged, and human narration-pronunciation review is not claimed. See the portfolio's `docs/RELEASE_STATUS.md` and machine-readable release record for exact deployment and verification details. Future refreshes follow `MAINTENANCE.md` and the portfolio importer instructions.
