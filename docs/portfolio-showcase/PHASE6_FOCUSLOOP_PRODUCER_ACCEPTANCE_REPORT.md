# FocusLoop Phase 6 producer acceptance report

Date: 2026-12-08, Asia/Manila. Assignment B producer scope from the consolidated coordinated implementation handoff and integration readiness record. **Producer implementation and actual canonical package validation completed with the limitations below. Consumer intake and release acceptance are not established.**

## Baseline decision and revision attribution

- Existing workspace branch: `slvcn-jsh/feat-web-portfolio-demo`. Initial tree clean; initial and final HEAD `b0990281300f868dc826fc8d8808ad52f652c64f`. No synchronization or unrelated changes were needed. This delivery remains uncommitted.
- Current remote checked with `git ls-remote --heads origin`: only `master`, at `ac54d8db9361e83a176144e19ca886f61a88334e`. No fetch, reset or remote write performed.
- Separate local development master: `d2a8fe904cba9125daa65a0a3afa52fa541b1c03`, version `0.7-deliberate-loop`, clean when inspected and 13 commits ahead of the remote. Read-only observation; these native changes are **not included** and their test counts are not borrowed.
- Historical native/media reference remains `ac54d8db9361e83a176144e19ca886f61a88334e`, native `0.3-native-ui`. Capture tree is identical between that historical revision and the packaging baseline; all **19 original PNGs** also matched raw historical Git blobs during this acceptance. This proves preservation, not new device execution.
- Historical test record: executed 2026-11-17, implementation `6ce57556b8137b8bae87ece67d28b6c40c2b649f`; 36 JVM and 26 instrumentation tests. Source documentation was included in the later native reference. No native test rerun occurred.
- The showcase/AVP artifacts first entered Git in `9c0ac17d58225aa775cbbf96bc5269ebbd2b185c`; retained build metadata records media assembly date 2026-12-05. Do not call the AVP an artifact built at ac54d8d or at today's packaging revision. Precise assembly/capture times remain unknown.
- Current producer verification applies to baseline b099028 **plus the modified source-input identity below**, not the historical native test run. Observed deployed revision/time remain null. The prior production-verification record is unchanged.

## Delivered package and identities

Actual directory: `tmp/phase6/focusloop-canonical/` (inside this producer workspace). A separately assembled matching copy is in `tmp/phase6/focusloop-canonical-repeat/`. Both are ignored local delivery artifacts, not committed/public assets.

| Identity | Value |
|---|---|
| Manifest schema / application | 1 / focusloop |
| Transport inventory | 21 payloads + manifest.json + README.md = 23 regular files |
| Manifest raw bytes | 20140 |
| Manifest raw SHA-256 | `edfe11c199881858412810877033b85855eee8f8a8737b454bb950ccee154a98` |
| Producer baseline | `b0990281300f868dc826fc8d8808ad52f652c64f` |
| Producer working tree | modified |
| Exact raw source-input count | 33 |
| Source-input changesSha256 | `88ce6715619209f5574e71074dcd4a3abc59b56d0704fbde19cf12c2f08f65e0` |
| Source visibility | private; no public source repository link |
| AVP duration / presentation | 86.021333 seconds, 1280×720 H.264 yuv420p + AAC, faststart |
| Captions / transcript | 22 retained VTT cues; all eight authentic narration chapters in standalone HTML |

The input digest is SHA-256 over concatenated UTF-8 lines `<repository-relative-path>:<raw-file-sha256>\n`, using the exact sorted `packageSource.sourceInputs` subset. The subset includes the new producer code, tests, package control inputs and retained source evidence. It excludes generated evidence, output directories, reports and browser logs to avoid recursive identities. Changes to included inputs require a new reviewed package identity; documentation-only acceptance notes do not rewrite package metadata. No clock is consulted during package assembly. The recorded baseline observation date is a fixed reviewed input, not an export timestamp.

The complete source-input byte/hash table is below. This is an explicit uncommitted snapshot; if HEAD changes, the producer deliberately requires baseline review rather than silently attributing different code to b099028.

## Complete 21-role mapping and raw identities

Paths are fixed by the FocusLoop profile. HTML stays relative/portable in this package. `focusloop-html-mount-v1` declares the consumer's one-time mount; **consumer-mounted hashes and public/dist parity have not been produced here**. All remaining mappings are verbatim. The two control files are excluded from public runtime delivery.

| Role | Package source | Intended consumer target | Raw bytes | Raw SHA-256 | Encoding; consumer transform |
|---|---|---|---:|---|---|
| demo-module | `app.mjs` | `public/demos/focusloop/app.mjs` | 18861 | `7238b3cf9f898fe459de3f2d8440e0b697eb16db2f5b81321947da4295ebbbca` | utf8-lf; none |
| logo | `assets/loop.svg` | `public/demos/focusloop/assets/loop.svg` | 278 | `0e8f88328ebc2188b67f66ee17cf8cce5e1c8630616ea59376fe0983f0d2f0d8` | utf8-lf; none |
| native-active | `assets/native-active.webp` | `public/demos/focusloop/assets/native-active.webp` | 38932 | `3efb955a5861431c7c4085b986cdc84aadf65b14e9063d0c2ee5c0150f524a88` | binary; none |
| native-expanded | `assets/native-expanded.webp` | `public/demos/focusloop/assets/native-expanded.webp` | 58622 | `b89eb3417372ef20ab6eb61d15450787609df44b243f5ad5bfe47acf46216c16` | binary; none |
| native-home | `assets/native-home.webp` | `public/demos/focusloop/assets/native-home.webp` | 53552 | `55a93747cd69cb9627d439bb38e0452d4316c9e02bedfadc1d2aa81c401fc4a1` | binary; none |
| capture-provenance | `assets/provenance.json` | `public/demos/focusloop/assets/provenance.json` | 1470 | `c5a7be61624d04bd20ecea0622dc6f70acea5340c4addda940b97b4dc03a0ce4` | utf8-lf; none |
| screenshot-home | `captures/focusloop-home.webp` | `public/images/projects/focusloop-home.webp` | 81424 | `4c376dc596e7b1791fc30ba6fa7bd5868e722e87f1bc9eeabf3cfbb3927296c5` | binary; none |
| screenshot-session | `captures/focusloop-session.webp` | `public/images/projects/focusloop-session.webp` | 60792 | `8dc95f26ca29e970644f4b02a9b7885fe25c1d4fb9be4b9727a4d045cfa31de4` | binary; none |
| demo | `demo.html` | `public/demos/focusloop/demo.html` | 1360 | `32a79c3dda912a7bf7e4f8ba5911d70b905146f1bf51112c71066b40fd3df946` | utf8-lf; focusloop-html-mount-v1 |
| verification | `evidence/focusloop-verification.json` | `public/evidence/focusloop-verification.json` | 2988 | `4303b71c9bfa958e1021857586ef2e00fe4ecddc7ffe23e340840eeba775a686` | utf8-lf; none |
| page | `index.html` | `public/demos/focusloop/index.html` | 14254 | `5e8cb65903466aa117d32d4dc0160367e4025b1015f082fc5b93d3ce29a5561a` | utf8-lf; focusloop-html-mount-v1 |
| metadata | `media/build-info.json` | `public/demos/focusloop/media/build-info.json` | 1620 | `918c5f2c2ffb2011f669f51297f4ec8be150e96d96cc4af8b1bff1f737c92573` | utf8-lf; none |
| transcript | `media/transcript.html` | `public/demos/focusloop/media/transcript.html` | 4893 | `18030453c224ce35c1227523eec7ba8c55fd9e894e38a478aea91d120dace73b` | utf8-lf; focusloop-html-mount-v1 |
| transcript-markdown | `media/transcript.md` | `public/demos/focusloop/media/transcript.md` | 3268 | `f081997f980d8816ae0f3b2677127c7b8f71ef3eca7c1d08eb1476c408264e25` | utf8-lf; none |
| poster | `media/walkthrough-poster.jpg` | `public/demos/focusloop/media/walkthrough-poster.jpg` | 90534 | `6df849831f88d94d656375512745eef76d66ced0b6be0f10405cbbd82ea56f44` | binary; none |
| avp | `media/walkthrough.mp4` | `public/demos/focusloop/media/walkthrough.mp4` | 1619179 | `be5effc45232d6a79446d626b89a4a6499174b61a150221d0348af9a83219c30` | binary; none |
| captions | `media/walkthrough.vtt` | `public/demos/focusloop/media/walkthrough.vtt` | 2102 | `e9469412f3489581a9c0fc410d8583b3ad4720ba881ceb7be172f28526a7de22` | utf8-lf; none |
| compatibility | `milestone.json` | `public/demos/focusloop/milestone.json` | 604 | `3144182b5e815257595dce1a025d3159454dac907c313138cfe1fb6b7d2ff2b0` | utf8-lf; none |
| model-module | `session.mjs` | `public/demos/focusloop/session.mjs` | 4213 | `d2c1ced9762fe100f7387faff292da76065bd2e1b0eb1c8a4d48a7a935a6525e` | utf8-lf; none |
| showcase-module | `site.mjs` | `public/demos/focusloop/site.mjs` | 817 | `d31c2989c4218310f239aeb36f356a9768d8939cc0fa86e1563b6ac60f06256f` | utf8-lf; none |
| stylesheet | `styles.css` | `public/demos/focusloop/styles.css` | 22917 | `9fc8e6061044cfb79dab115a9b11bda84629ff4b0333237b2aeb864cd5247d79` | utf8-lf; none |

| Control | Raw bytes | Raw SHA-256 | Ownership |
|---|---:|---|---|
| `manifest.json` | 20140 | `edfe11c199881858412810877033b85855eee8f8a8737b454bb950ccee154a98` | maintainer only; never publish |
| `README.md` | 1811 | `6df66f44b9aefd82766ba35363688a70b1af39978144b26dde987a270e4f3ec0` | maintainer only; never publish |

The two card WebPs were read from the existing Portfolio V2 `public/images/projects/` assets through a pinned-byte, read-only bootstrap. Their hashes above retain the accepted encodings reviewed 2026-11-18. Existing portfolio provenance names `compact-home.png` / `compact-active.png`; exact encoding-input hashes, capture timestamps and capture-worktree revision were not established by that import. Those fields remain null. Current matching native PNGs are not retroactively declared proven encoding inputs. These cards remain separate from the three bundled `assets/native-*.webp` encodings.

## Text migration and preservation

The legacy `export --out` continues copying exactly the original 17 files byte-for-byte and refuses an existing directory. Only the canonical transport derives LF text from approved CRLF sources. The validator hashes stored raw bytes first and rejects CRLF/BOM/invalid UTF-8 in canonical LF payloads, even after an attacker updates declared hashes. It never normalizes integrity inputs.

4 explicit export-only derivatives are declared in `migration.textDerivatives`; initial Windows bytes, output bytes and historical Git blob identities remain available. Existing authoring files are not renormalized. New producer files/generated JSON use narrowly scoped LF attributes, and card WebPs are binary.

| Payload | Preserved original bytes / raw SHA-256 | Canonical output bytes / raw SHA-256 | Replaced CRLF pairs |
|---|---|---|---:|
| `assets/provenance.json` | 1503 / `3c28589d8a7a54a6999b83641b5a084b04604e021baab442b9e50d84e791ffdd` | 1470 / `c5a7be61624d04bd20ecea0622dc6f70acea5340c4addda940b97b4dc03a0ce4` | 33 |
| `media/walkthrough.vtt` | 2178 / `4f27f2bb010da5aa8969e17f1ffea1b7c414ca84a3b71fe8dd6eac822747e4dd` | 2102 / `e9469412f3489581a9c0fc410d8583b3ad4720ba881ceb7be172f28526a7de22` | 76 |
| `media/transcript.md` | 3345 / `ffc162f8751df47af2354f5a688c767430f1d75b5ef4717f92008951cd1840bf` | 3268 / `f081997f980d8816ae0f3b2677127c7b8f71ef3eca7c1d08eb1476c408264e25` | 77 |
| `media/build-info.json` | 1697 / `a6cbdc924c93f53a1a427df2fae66de1e243d45b9cddc9cbe4f21b22efb20c45` | 1620 / `918c5f2c2ffb2011f669f51297f4ec8be150e96d96cc4af8b1bff1f737c92573` | 77 |

All **19** initially recorded showcase/storyboard/native-evidence originals matched their initial raw length/SHA-256 after implementation. This includes the approved film, poster, VTT, Markdown, native WebPs and provenance/build metadata. All 19 native source PNGs additionally matched ac54d8d raw blobs. No audiovisual file or screenshot was regenerated. Android source, product requirements and historical verification/publication files have no changes.

## Implementation and accessible transcript

- Adapted the accepted FreshKeep canonical directory architecture to FocusLoop without adding a runtime service or dependency: fixed inventory/profile, stable JSON, raw identities, source projection validation, staged assembly, prior-edit protection, no-op repeats and rollback/cleanup.
- Exact schema/roles/paths/order/encodings/transforms/metadata are reconstructed from trusted producer rules, not arbitrary manifest hashes. Rejects unknown keys/duplicate keys, missing/extra files or directories, unsafe paths, bad lengths/hashes and changed approved media. Producer freshness requires `--check-producer-inputs`; validation without it still checks trusted projections but deliberately permits a prior input-digest attribution for prior-package ownership checks. This is not a signed or standalone provenance attestation.
- Refuses symlink/junction ancestors and nonregular source/destination files. Writes only beneath this producer's `tmp/` or `output/`; validates a same-filesystem stage before replacement, rechecks prior bytes, detects concurrent edits, restores prior output on an injected publication failure, and cleans its own temporary directories. No claim of protection against arbitrary hostile OS-level races is made.
- Standalone `media/transcript.html` comes from existing authentic storyboard narration and actual retained build timings. Validator compares all eight paragraphs with narration, all 22 caption cues with combined narration, Markdown content and chapter timings; no summary is substituted for missing speech. Includes a page title/language, main landmark, skip link, chapter links, relative stylesheet, VTT link and return link. Consumer discovers it through `avp.captions.transcriptHref`; existing approved overview markup is preserved.
- Sanitized verification uses a dated allowlist: historical results/revisions/limitations and current package-input attribution. Excludes device metadata, application ID, APK hash, private-row comparison details, raw logs, absolute machine paths and private repository links. Current producer commands/results live in this report, avoiding fabricated new native counts.
- The browser preview is a **separate, memory-only simulation**. It does not execute the APK or prove native Room storage, usage access, alarms/reminders, reboot/process recovery, physical folding, TalkBack or effectiveness. The AVP uses independent synthetic native screen fixtures and local synthetic speech, not continuous interaction.

## Executed verification

Environment: Windows/PowerShell; Node v22.22.2; npm 10.9.7; FFmpeg/ffprobe 9.0.2. Browser versions: chromium 158.0.8127.18, firefox 159.0, webkit 27.2. No Linux run or native-device run.

Commands below run from the repository root. npm changes the script working directory to `showcase/`, hence the `../tmp` arguments.

| Command / check | Actual result |
|---|---|
| `npm --prefix showcase run check` | Exit 0; 64 Node test entries including container: **61 pass, 0 fail, 3 skip**. Canonical suite has 47 scenarios (44 pass, 3 skip), plus the existing 16 tests and parent entry. Asset validator: 22 local links/assets and three native WebP hashes; milestone 0.3-native-ui/ac54d8d. |
| `npm --prefix showcase run test:browser` | Exit 0; all **36 existing grouped checks** passed across Chromium/Firefox/WebKit: responsive page, session journey/pause/extension/reflection/reset, keyboard dialog behavior, independent usage state, media/caption loading, no-JS fallback and runtime/resource/storage boundaries. No deep caption-fault acceptance claim. |
| `npm --prefix showcase run export -- --canonical --out ../tmp/phase6/focusloop-canonical` | Exit 0; actual 21-payload/23-file package assembled and fully probed. |
| `npm --prefix showcase run package:validate -- --package ../tmp/phase6/focusloop-canonical --check-producer-inputs` | Exit 0; exact raw byte identities, trusted source projections, current 33-input digest, dependencies, narration, AVP stream/duration/faststart checks. |
| `npm --prefix showcase run package:browser -- --package ../tmp/phase6/focusloop-canonical` | Exit 0; **21 scoped grouped checks** on the actual package across all three browsers. Complete narration, 320/390/768/1440px layouts with no horizontal overflow, axe WCAG tag scans (zero violations/incomplete rules for transcript), chapter links, no console/network errors, no-JS transcript and return fallback. Chromium/Firefox Tab/Enter checked; Windows WebKit only programmatic focus/Enter (Tab unverified). |
| `node tmp/phase6/final-producer-check.mjs` | Exit 0; repeated real export has `changedFiles: []`; **23/23 bytes and mtimes unchanged**. Independently assembled directory matches all 23 raw files including manifest and evidence. All 19 initial originals retained. |
| Legacy export regression | Real CLI call exports exactly 17 original raw files; second call to an existing directory fails without replacing contents. |
| `ffmpeg -v error -i tmp/phase6/focusloop-canonical/media/walkthrough.mp4 -f null -` | Exit 0; complete retained AVP decodes without error; no regeneration. |
| `gitleaks dir tmp/phase6/focusloop-canonical --redact --no-banner --report-format json --report-path tmp/phase6/gitleaks-report.json` | Exit 0; ~2.01 MB scanned, zero findings. Targeted content hygiene additionally rejects private source URLs, machine paths and credential-like strings. This is bounded scanning, not a comprehensive security audit. |
| Native preservation | Historical capture-tree Git diff exit 0; 19 PNG raw blobs matched; no status changes under `android/` or `docs/qa/evidence/`. Historical source evidence retained. |
| `git diff --check` | Exit 0; existing Git EOL checkout warnings are not normalized away. No native Gradle/ADB checks performed or claimed. |

Meaningful canonical regressions cover schema/profile/visibility; duplicate/missing/unknown roles/fields; traversal/backslash/absolute/wrong-target/mount paths; missing/unlisted files and directories; raw length/hash drift; BOM/CRLF/duplicate-key/invalid-UTF8 input; self-rehashed altered HTML/film/captions/transcript/evidence; stale source-input identity; independently edited controls; exact legacy compatibility; two-directory repeats and mtime preservation; staged validation failures; prior-package rollback; valid prior-package advance; concurrent edits; output ownership and real link cases. Injected faults operate only on disposable local fixtures.

### Executed link cases and explicit skips

| Case | Actual Windows result |
|---|---|
| Regular source file symlink, sentinel retained | **SKIPPED: EPERM during actual file-symlink creation**; rejection was not executed. |
| Destination payload `app.mjs` symlink, sentinel retained | **SKIPPED: EPERM during actual file-symlink creation**; rejection was not executed. |
| Destination manifest control symlink, sentinel retained | **SKIPPED: EPERM during actual file-symlink creation**; rejection was not executed. This is a producer control, not the consumer receipt. |
| Destination directory junction to full package | **PASSED**: rejected; all 23 sentinel files preserved. |
| Source ancestor directory junction | **PASSED**: rejected; original source sentinel preserved. |

No mocked success replaces the three skips. P7-LINK still requires the supported actual file/receipt cases in the broader release assignment.

### Browser/accessibility limitations

Windows WebKit link Tab traversal is unverified: direct Tab and Alt+Tab diagnostic left BODY focused. Programmatic anchor focus and Enter activation checked separately.

The initial direct WebKit Tab assertion failed and a focused Tab/Alt+Tab diagnostic left BODY active. The harness explicitly reports that limitation and separately tests programmatic anchor focus plus Enter, rather than claiming tab traversal. Console/resource assertions remain strict. Automated axe results are not accessibility certification; manual screen-reader/TalkBack, real native font/fold testing and human media review remain outside this package acceptance.

## Requirement impact and files

Affected references: consolidated Phase 6 **Assignment B / FocusLoop producer** inventory, transcript, evidence, provenance, determinism and raw-validation requirements; product **FR-02** privacy/local-first disclosure, **FR-10** distinct data-source disclosure and **FR-12** accessible responsive web presentation. Existing FR-07/FR-08/FR-09 session/extension/reflection browser behavior is regression-checked; no native requirement is newly certified. P5/P7 statuses below remain binding.

- Modified: `showcase/scripts/export.mjs` (opt-in canonical path; legacy copy preserved), `showcase/scripts/serve.mjs` (optional test root, default serving/security unchanged), `showcase/package.json` (commands), `showcase/README.md` (maintenance instructions).
- Added controls/tooling: scoped `.gitattributes`; `showcase/scripts/canonical-package.mjs`, `canonical-cli.mjs`, `canonical-browser-check.mjs`, `phase6-approved-inputs.json`, `prepare-phase6-inputs.mjs`, `prepare-transcript.mjs`; `showcase/tests/canonical-package.test.mjs`.
- Added source payloads: `showcase/media/transcript.html`, `showcase/captures/focusloop-home.webp`, `showcase/captures/focusloop-session.webp`. Sanitized `evidence/focusloop-verification.json` is generated deterministically into the package from retained allowlisted evidence.
- Added documentation: this acceptance report. Local package copies, diagnostic scripts and verification logs live under ignored `tmp/phase6/`; old browser harness evidence lives under ignored `tmp/showcase-qa/`.
- No portfolio/other application repository edits; no native source edits; no new worktrees/agent dispatch; no commit, push, merge, publication or deployment.

## Deferred and release-blocking gates

| Gate | Preserved status and remaining work |
|---|---|
| P5-L01 | **DEFERRED / DOCUMENTED LIMITATION**. WebKit deep caption-fault/native stylesheet CSP diagnostics remain deferred. Existing basic local media checks do not close them. No CSP weakening or console suppression. |
| P7-LINUX | **OPEN / UNVERIFIED / RELEASE-BLOCKING**. Actual authorized Linux work across all six packages must prove case-sensitive dependencies, historical/current EOL attribution, repeat assembly, real consumer import/reimport and raw/mounted public/dist parity. This Windows producer run is insufficient. |
| P7-LINK | **OPEN / UNVERIFIED / RELEASE-BLOCKING**. Three real regular-file symlink attempts were skipped with EPERM. Consumer destination/receipt and broader supported link/sentinel cases remain unverified. Junction passes do not close this gate. |

Consumer dependency: accepted Stage 0 plus this validated actual package, then the separately authorized Portfolio V2 consumer assignment. Consumer must independently validate raw identities; apply/reverse-check the fixed HTML mount; preserve prior-state ownership and compatibility metadata; complete actual dry-run/import/build/reimport/public-dist parity and its acceptance report. No consumer acceptance is inferred here. Stop point reached: producer implementation and package validation only.

## Exact source-input subset and raw identities

| Repository-relative input | Raw bytes | Raw SHA-256 |
|---|---:|---|
| `.gitattributes` | 415 | `1a3a026c4fcd819a71d5670c26c0cbe36bdb363088cdacee8d553cefb10f4a55` |
| `docs/qa/evidence/native-ui-verification.json` | 5025 | `157eb9bf32e3c3ea914dc27bdf20ebfc983d4e17c65ec45a31470a9a9976ab25` |
| `showcase/app.mjs` | 18861 | `7238b3cf9f898fe459de3f2d8440e0b697eb16db2f5b81321947da4295ebbbca` |
| `showcase/assets/loop.svg` | 278 | `0e8f88328ebc2188b67f66ee17cf8cce5e1c8630616ea59376fe0983f0d2f0d8` |
| `showcase/assets/native-active.webp` | 38932 | `3efb955a5861431c7c4085b986cdc84aadf65b14e9063d0c2ee5c0150f524a88` |
| `showcase/assets/native-expanded.webp` | 58622 | `b89eb3417372ef20ab6eb61d15450787609df44b243f5ad5bfe47acf46216c16` |
| `showcase/assets/native-home.webp` | 53552 | `55a93747cd69cb9627d439bb38e0452d4316c9e02bedfadc1d2aa81c401fc4a1` |
| `showcase/assets/provenance.json` | 1503 | `3c28589d8a7a54a6999b83641b5a084b04604e021baab442b9e50d84e791ffdd` |
| `showcase/captures/focusloop-home.webp` | 81424 | `4c376dc596e7b1791fc30ba6fa7bd5868e722e87f1bc9eeabf3cfbb3927296c5` |
| `showcase/captures/focusloop-session.webp` | 60792 | `8dc95f26ca29e970644f4b02a9b7885fe25c1d4fb9be4b9727a4d045cfa31de4` |
| `showcase/demo.html` | 1360 | `32a79c3dda912a7bf7e4f8ba5911d70b905146f1bf51112c71066b40fd3df946` |
| `showcase/index.html` | 14254 | `5e8cb65903466aa117d32d4dc0160367e4025b1015f082fc5b93d3ce29a5561a` |
| `showcase/media/build-info.json` | 1697 | `a6cbdc924c93f53a1a427df2fae66de1e243d45b9cddc9cbe4f21b22efb20c45` |
| `showcase/media/storyboard.json` | 6023 | `10c0677ffcc5cdceb0f9f6d523118fe2027f8119128342bcb3508c7e7a2495b4` |
| `showcase/media/transcript.html` | 4893 | `18030453c224ce35c1227523eec7ba8c55fd9e894e38a478aea91d120dace73b` |
| `showcase/media/transcript.md` | 3345 | `ffc162f8751df47af2354f5a688c767430f1d75b5ef4717f92008951cd1840bf` |
| `showcase/media/walkthrough-poster.jpg` | 90534 | `6df849831f88d94d656375512745eef76d66ced0b6be0f10405cbbd82ea56f44` |
| `showcase/media/walkthrough.mp4` | 1619179 | `be5effc45232d6a79446d626b89a4a6499174b61a150221d0348af9a83219c30` |
| `showcase/media/walkthrough.vtt` | 2178 | `4f27f2bb010da5aa8969e17f1ffea1b7c414ca84a3b71fe8dd6eac822747e4dd` |
| `showcase/milestone.json` | 604 | `3144182b5e815257595dce1a025d3159454dac907c313138cfe1fb6b7d2ff2b0` |
| `showcase/package.json` | 914 | `a3cc6cb780cf5378c02a8461f771fc2cc80e3561e4f44a73ab944e31195097cb` |
| `showcase/scripts/canonical-browser-check.mjs` | 6391 | `becba810a39e7e7a65d2c62c1c610359f6f7ebcbeb5689e9cee382a9ea595483` |
| `showcase/scripts/canonical-cli.mjs` | 1510 | `4510dd93df4f12c11bf4d90cfd7731eedf8b1940dcfdeae65e958d8bd16c10e2` |
| `showcase/scripts/canonical-package.mjs` | 28082 | `c75c9932131d3abb6c3f9b970815076f9efa7fb11b09e4fd2192a79e9947c810` |
| `showcase/scripts/export.mjs` | 1638 | `b8c9caae1aa2817117a7905570b53e023342a9b94afe7018003d447461fe7bca` |
| `showcase/scripts/phase6-approved-inputs.json` | 7835 | `b10a5cc2c2c635c3277a3b051b95048cd8ccdbb3621ae7f77d9a27e4a1bf5636` |
| `showcase/scripts/prepare-phase6-inputs.mjs` | 1360 | `130650f8fa68cff5a9ed9d1861c9e969bc6a45f6868b8167469e0dfc9e91809d` |
| `showcase/scripts/prepare-transcript.mjs` | 3076 | `8dfe0b555616c47ff11ff0faffba8e0fc594ffcca8ad10ca2c0ec55d975ec0ef` |
| `showcase/scripts/serve.mjs` | 3994 | `8c1b34b5c95d607920c6d7fd7ff16b2291376d11794d9dd1fa4ce1bb853a5852` |
| `showcase/session.mjs` | 4213 | `d2c1ced9762fe100f7387faff292da76065bd2e1b0eb1c8a4d48a7a935a6525e` |
| `showcase/site.mjs` | 817 | `d31c2989c4218310f239aeb36f356a9768d8939cc0fa86e1563b6ac60f06256f` |
| `showcase/styles.css` | 22917 | `9fc8e6061044cfb79dab115a9b11bda84629ff4b0333237b2aeb864cd5247d79` |
| `showcase/tests/canonical-package.test.mjs` | 14317 | `594907373ea39d03a644cc6135575f8b1fdd6fcb358b42101e188b8778110c76` |

## Local verification evidence

- `tmp/phase6/check.log` — final Node suite/asset results and honest link skips.
- `tmp/phase6/final-producer-check.json` — final manifest/input identities, exact package controls, source input hashes, preserved originals and actual independent-repeat proof.
- `tmp/phase6/canonical-browser-results.json` — final package browser evidence bound to manifest `edfe11c199881858412810877033b85855eee8f8a8737b454bb950ccee154a98`, including explicit WebKit Tab limitation.
- `tmp/phase6/native-capture-preservation.json` — 19 native PNG identities checked against ac54d8d blobs.
- `tmp/phase6/gitleaks-report.json` — zero findings; raw/private logs were never included in the payload.
- `tmp/showcase-qa/browser-results.json` — 36 preserved existing preview checks; no Android verification.

These ignored local artifacts support this repository report's claims but are not public package payloads. The canonical package manifest and report identities above are the producer handoff anchors. The report and implementation remain uncommitted.
