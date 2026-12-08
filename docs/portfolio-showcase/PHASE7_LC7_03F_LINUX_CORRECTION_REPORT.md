# FocusLoop Phase 7 Linux Correction Report (LC7-03F)

Date: 2026-12-08, Asia/Manila. Scope: **LC7-03F** from `C:\Users\salva\orca\workspaces\joshua-portfolio\portfolio-v2\docs\portfolio-v2-phase7\LINUX_CORRECTION_HANDOFF.md` strictly within `C:\Users\salva\orca\workspaces\FocusLoop\goby`. No edits to other repositories, no media regeneration, no commits, no pushes, and no deployment.

## 1. Identity transition and package delta

| Identity | Prior Phase 6 value | Corrected LC7-03F value |
|---|---|---|
| Baseline HEAD | `b0990281300f868dc826fc8d8808ad52f652c64f` (`modified`) | `b0990281300f868dc826fc8d8808ad52f652c64f` (`modified`) |
| `packageSource.sourceInputs` count | 33 | 33 |
| `packageSource.changesSha256` | `88ce6715619209f5574e71074dcd4a3abc59b56d0704fbde19cf12c2f08f65e0` | `2844f9204a8839d3315405f10ff38cbf5c1ebc4710c7a2ab00f98a60bff3ca2a` |
| `manifest.json` bytes / SHA-256 | 20,140 / `edfe11c199881858412810877033b85855eee8f8a8737b454bb950ccee154a98` | 20,140 / `fea2bb128855d167da9cfad59573764ec390687e30c105864e108f20d040a154` |
| `evidence/focusloop-verification.json` bytes / SHA-256 | 2,988 / `4303b71c9bfa958e1021857586ef2e00fe4ecddc7ffe23e340840eeba775a686` | 2,988 / `5003aa59347cdce1e354a9073a91d7467bfca22b92abc81dcd1eb2e490713d41` |
| Changed package files on re-export | — | `evidence/focusloop-verification.json`, `manifest.json` |
| Unchanged package files | — | All other 20 payloads + `README.md` (21/23 files byte-identical) |

Reason for identity change: `.gitattributes` (now scoping exact byte policies for all 33 capsule inputs), `showcase/scripts/canonical-package.mjs` (tightened strict raw-byte-length and `anchor.sha256` verification in `legacyPayloads` and `sanitizedEvidence`), and `showcase/tests/canonical-package.test.mjs` (added cross-platform `.gitattributes`, LF-rejection, and disposable Git checkout parity regressions) are themselves members of the 33-file `INPUTS` capsule.

## 2. Root cause and cross-platform byte policy

At `b099028`, five tracked CRLF files inside the 33-file `INPUTS` capsule (`docs/qa/evidence/native-ui-verification.json`, `showcase/assets/provenance.json`, `showcase/media/build-info.json`, `showcase/media/transcript.md`, and `showcase/media/walkthrough.vtt`) were stored as LF blobs in Git history (`i/lf w/crlf` on Windows `core.autocrlf=true`, `i/lf w/lf` on Linux `core.autocrlf=false`) because no `.gitattributes` `-text` rule preserved their original CRLF bytes. Meanwhile, the remaining 21 nonhistorical text inputs in `INPUTS` lacked explicit `text eol=lf` protection across Windows/Linux checkouts.

Applied remediation:
- `.gitattributes`: explicit exact-path policy for all 33 `INPUTS` and zero paths outside the capsule (21 `text eol=lf`, 5 `-text`, 7 `binary`), stored as UTF-8 LF without BOM (`1,715` bytes).
- `showcase/scripts/canonical-package.mjs`: replaced `[anchor.sha256, anchor.gitSha256].includes(...)` in `legacyPayloads` and `sanitizedEvidence` with strict raw `bytes === anchor.bytes` and `sha(...) === anchor.sha256` checks so LF-normalized copies of the 5 preserved CRLF inputs are rejected rather than accepted.
- `showcase/tests/canonical-package.test.mjs`: added 3 regression subtests verifying exact `.gitattributes` coverage of all 33 `INPUTS`, rejection of LF-normalized `native-ui-verification.json` and `provenance.json` alongside preserved 4-entry `migration.textDerivatives`, and disposable Git staging + `core.autocrlf=true` vs `core.autocrlf=false` clone parity for all 33 `INPUTS`.

Note for eventual authorized checkpoint commits: Windows `git status` did not automatically re-stat the 5 untouched `-text` files against the `b099028` LF index (`git ls-files --eol` reports `i/lf w/crlf attr/-text`), so an eventual authorized commit must stage and store their CRLF bytes under `-text` (proven in Docker Test B below).

## 3. Complete 33-file `INPUTS` table (pre-change vs. post-change)

| Repository-relative input | Policy (`git check-attr`) | Pre bytes | Pre SHA-256 | Post bytes | Post SHA-256 | Changed |
|---|---|---:|---|---:|---|---|
| `.gitattributes` | `text eol=lf` | 415 | `1a3a026c4fcd819a71d5670c26c0cbe36bdb363088cdacee8d553cefb10f4a55` | 1715 | `95f6a11546dc92ac43e5d629ed834f639dc834e2894c075943ea631bf8881cd9` | Yes |
| `docs/qa/evidence/native-ui-verification.json` | `-text` | 5025 | `157eb9bf32e3c3ea914dc27bdf20ebfc983d4e17c65ec45a31470a9a9976ab25` | 5025 | `157eb9bf32e3c3ea914dc27bdf20ebfc983d4e17c65ec45a31470a9a9976ab25` | No |
| `showcase/app.mjs` | `text eol=lf` | 18861 | `7238b3cf9f898fe459de3f2d8440e0b697eb16db2f5b81321947da4295ebbbca` | 18861 | `7238b3cf9f898fe459de3f2d8440e0b697eb16db2f5b81321947da4295ebbbca` | No |
| `showcase/assets/loop.svg` | `text eol=lf` | 278 | `0e8f88328ebc2188b67f66ee17cf8cce5e1c8630616ea59376fe0983f0d2f0d8` | 278 | `0e8f88328ebc2188b67f66ee17cf8cce5e1c8630616ea59376fe0983f0d2f0d8` | No |
| `showcase/assets/native-active.webp` | `binary` | 38932 | `3efb955a5861431c7c4085b986cdc84aadf65b14e9063d0c2ee5c0150f524a88` | 38932 | `3efb955a5861431c7c4085b986cdc84aadf65b14e9063d0c2ee5c0150f524a88` | No |
| `showcase/assets/native-expanded.webp` | `binary` | 58622 | `b89eb3417372ef20ab6eb61d15450787609df44b243f5ad5bfe47acf46216c16` | 58622 | `b89eb3417372ef20ab6eb61d15450787609df44b243f5ad5bfe47acf46216c16` | No |
| `showcase/assets/native-home.webp` | `binary` | 53552 | `55a93747cd69cb9627d439bb38e0452d4316c9e02bedfadc1d2aa81c401fc4a1` | 53552 | `55a93747cd69cb9627d439bb38e0452d4316c9e02bedfadc1d2aa81c401fc4a1` | No |
| `showcase/assets/provenance.json` | `-text` | 1503 | `3c28589d8a7a54a6999b83641b5a084b04604e021baab442b9e50d84e791ffdd` | 1503 | `3c28589d8a7a54a6999b83641b5a084b04604e021baab442b9e50d84e791ffdd` | No |
| `showcase/captures/focusloop-home.webp` | `binary` | 81424 | `4c376dc596e7b1791fc30ba6fa7bd5868e722e87f1bc9eeabf3cfbb3927296c5` | 81424 | `4c376dc596e7b1791fc30ba6fa7bd5868e722e87f1bc9eeabf3cfbb3927296c5` | No |
| `showcase/captures/focusloop-session.webp` | `binary` | 60792 | `8dc95f26ca29e970644f4b02a9b7885fe25c1d4fb9be4b9727a4d045cfa31de4` | 60792 | `8dc95f26ca29e970644f4b02a9b7885fe25c1d4fb9be4b9727a4d045cfa31de4` | No |
| `showcase/demo.html` | `text eol=lf` | 1360 | `32a79c3dda912a7bf7e4f8ba5911d70b905146f1bf51112c71066b40fd3df946` | 1360 | `32a79c3dda912a7bf7e4f8ba5911d70b905146f1bf51112c71066b40fd3df946` | No |
| `showcase/index.html` | `text eol=lf` | 14254 | `5e8cb65903466aa117d32d4dc0160367e4025b1015f082fc5b93d3ce29a5561a` | 14254 | `5e8cb65903466aa117d32d4dc0160367e4025b1015f082fc5b93d3ce29a5561a` | No |
| `showcase/media/build-info.json` | `-text` | 1697 | `a6cbdc924c93f53a1a427df2fae66de1e243d45b9cddc9cbe4f21b22efb20c45` | 1697 | `a6cbdc924c93f53a1a427df2fae66de1e243d45b9cddc9cbe4f21b22efb20c45` | No |
| `showcase/media/storyboard.json` | `text eol=lf` | 6023 | `10c0677ffcc5cdceb0f9f6d523118fe2027f8119128342bcb3508c7e7a2495b4` | 6023 | `10c0677ffcc5cdceb0f9f6d523118fe2027f8119128342bcb3508c7e7a2495b4` | No |
| `showcase/media/transcript.html` | `text eol=lf` | 4893 | `18030453c224ce35c1227523eec7ba8c55fd9e894e38a478aea91d120dace73b` | 4893 | `18030453c224ce35c1227523eec7ba8c55fd9e894e38a478aea91d120dace73b` | No |
| `showcase/media/transcript.md` | `-text` | 3345 | `ffc162f8751df47af2354f5a688c767430f1d75b5ef4717f92008951cd1840bf` | 3345 | `ffc162f8751df47af2354f5a688c767430f1d75b5ef4717f92008951cd1840bf` | No |
| `showcase/media/walkthrough-poster.jpg` | `binary` | 90534 | `6df849831f88d94d656375512745eef76d66ced0b6be0f10405cbbd82ea56f44` | 90534 | `6df849831f88d94d656375512745eef76d66ced0b6be0f10405cbbd82ea56f44` | No |
| `showcase/media/walkthrough.mp4` | `binary` | 1619179 | `be5effc45232d6a79446d626b89a4a6499174b61a150221d0348af9a83219c30` | 1619179 | `be5effc45232d6a79446d626b89a4a6499174b61a150221d0348af9a83219c30` | No |
| `showcase/media/walkthrough.vtt` | `-text` | 2178 | `4f27f2bb010da5aa8969e17f1ffea1b7c414ca84a3b71fe8dd6eac822747e4dd` | 2178 | `4f27f2bb010da5aa8969e17f1ffea1b7c414ca84a3b71fe8dd6eac822747e4dd` | No |
| `showcase/milestone.json` | `text eol=lf` | 604 | `3144182b5e815257595dce1a025d3159454dac907c313138cfe1fb6b7d2ff2b0` | 604 | `3144182b5e815257595dce1a025d3159454dac907c313138cfe1fb6b7d2ff2b0` | No |
| `showcase/package.json` | `text eol=lf` | 914 | `a3cc6cb780cf5378c02a8461f771fc2cc80e3561e4f44a73ab944e31195097cb` | 914 | `a3cc6cb780cf5378c02a8461f771fc2cc80e3561e4f44a73ab944e31195097cb` | No |
| `showcase/scripts/canonical-browser-check.mjs` | `text eol=lf` | 6391 | `becba810a39e7e7a65d2c62c1c610359f6f7ebcbeb5689e9cee382a9ea595483` | 6391 | `becba810a39e7e7a65d2c62c1c610359f6f7ebcbeb5689e9cee382a9ea595483` | No |
| `showcase/scripts/canonical-cli.mjs` | `text eol=lf` | 1510 | `4510dd93df4f12c11bf4d90cfd7731eedf8b1940dcfdeae65e958d8bd16c10e2` | 1510 | `4510dd93df4f12c11bf4d90cfd7731eedf8b1940dcfdeae65e958d8bd16c10e2` | No |
| `showcase/scripts/canonical-package.mjs` | `text eol=lf` | 28082 | `c75c9932131d3abb6c3f9b970815076f9efa7fb11b09e4fd2192a79e9947c810` | 28095 | `7d21436843a35747a6ec44a9ba43c6be12f680d5e21445c8d85ecc47f6a5f3d5` | Yes |
| `showcase/scripts/export.mjs` | `text eol=lf` | 1638 | `b8c9caae1aa2817117a7905570b53e023342a9b94afe7018003d447461fe7bca` | 1638 | `b8c9caae1aa2817117a7905570b53e023342a9b94afe7018003d447461fe7bca` | No |
| `showcase/scripts/phase6-approved-inputs.json` | `text eol=lf` | 7835 | `b10a5cc2c2c635c3277a3b051b95048cd8ccdbb3621ae7f77d9a27e4a1bf5636` | 7835 | `b10a5cc2c2c635c3277a3b051b95048cd8ccdbb3621ae7f77d9a27e4a1bf5636` | No |
| `showcase/scripts/prepare-phase6-inputs.mjs` | `text eol=lf` | 1360 | `130650f8fa68cff5a9ed9d1861c9e969bc6a45f6868b8167469e0dfc9e91809d` | 1360 | `130650f8fa68cff5a9ed9d1861c9e969bc6a45f6868b8167469e0dfc9e91809d` | No |
| `showcase/scripts/prepare-transcript.mjs` | `text eol=lf` | 3076 | `8dfe0b555616c47ff11ff0faffba8e0fc594ffcca8ad10ca2c0ec55d975ec0ef` | 3076 | `8dfe0b555616c47ff11ff0faffba8e0fc594ffcca8ad10ca2c0ec55d975ec0ef` | No |
| `showcase/scripts/serve.mjs` | `text eol=lf` | 3994 | `8c1b34b5c95d607920c6d7fd7ff16b2291376d11794d9dd1fa4ce1bb853a5852` | 3994 | `8c1b34b5c95d607920c6d7fd7ff16b2291376d11794d9dd1fa4ce1bb853a5852` | No |
| `showcase/session.mjs` | `text eol=lf` | 4213 | `d2c1ced9762fe100f7387faff292da76065bd2e1b0eb1c8a4d48a7a935a6525e` | 4213 | `d2c1ced9762fe100f7387faff292da76065bd2e1b0eb1c8a4d48a7a935a6525e` | No |
| `showcase/site.mjs` | `text eol=lf` | 817 | `d31c2989c4218310f239aeb36f356a9768d8939cc0fa86e1563b6ac60f06256f` | 817 | `d31c2989c4218310f239aeb36f356a9768d8939cc0fa86e1563b6ac60f06256f` | No |
| `showcase/styles.css` | `text eol=lf` | 22917 | `9fc8e6061044cfb79dab115a9b11bda84629ff4b0333237b2aeb864cd5247d79` | 22917 | `9fc8e6061044cfb79dab115a9b11bda84629ff4b0333237b2aeb864cd5247d79` | No |
| `showcase/tests/canonical-package.test.mjs` | `text eol=lf` | 14317 | `594907373ea39d03a644cc6135575f8b1fdd6fcb358b42101e188b8778110c76` | 20226 | `515d6df2eb760ad463e1f49ba5cfa02672c5acc37a61022d4a71a21beddb005b` | Yes |

## 4. Verification evidence (Windows host + isolated Docker Linux ext4)

### Windows host
Tool versions: Node `v22.22.2`, npm `10.9.7`, `git version 2.52.0.windows.1`, `ffprobe version 9.0.2-full_build-www.gyan.dev`.

| Command / check | Actual result |
|---|---|
| `npm --prefix showcase run check` | Exit 0; **67 tests: 64 pass, 0 fail, 3 skip** (only the 3 Windows `EPERM` regular-file symlink cases); asset validator: 22 local links/assets and 3 native WebP hashes; `0.3-native-ui / ac54d8d`. |
| `npm --prefix showcase run export -- --canonical --out ../tmp/phase6/focusloop-canonical` | Exit 0; `changedFiles: ["evidence/focusloop-verification.json", "manifest.json"]`. |
| `npm --prefix showcase run package:validate -- --package ../tmp/phase6/focusloop-canonical --check-producer-inputs` | Exit 0; `ok: true`, 21 payloads, 23 package files, 22 caption cues, 8 narration chapters, `86.021333s`, `producerInputsChecked: true`. |
| Repeat export + independent assembly | Re-running `export --canonical --out ../tmp/phase6/focusloop-canonical` returned `changedFiles: []` with all 23 mtimes unchanged; fresh export to `tmp/phase6/focusloop-canonical-repeat` matched all 23 files byte-for-byte. |
| Phase 6 payload preservation check | All 20 non-verification payloads + `README.md` matched their Phase 6 SHA-256 hashes byte-for-byte. |
| `git diff --check` | Exit 0; `HEAD` unchanged at `b0990281300f868dc826fc8d8808ad52f652c64f`. |

### Isolated Docker Linux ext4
Environment: `node:22-bookworm-slim` (`--memory=2560m`), named ext4 volume `p7-lc703f-focusloop-work` at `/work`, read-only mounts of host `.git` and worktree under `/ro/`. Tool versions: `Linux b195e5eac31b 6.18.33.2-microsoft-standard-WSL2 x86_64`, Node `v22.23.5`, `git version 2.39.5`, `ffprobe version 5.1.9-0+deb12u1`.

- **Test A (uncommitted `b099028` + 21-file overlay of 16 `git status` files + 5 preserved `-text` capsule files):**
  - All 33 `INPUTS` matched Windows host byte-for-byte (`changesSha256: 2844f9204a8839d3315405f10ff38cbf5c1ebc4710c7a2ab00f98a60bff3ca2a`).
  - `canonical-cli.mjs --validate --package /work/pkg-from-win --check-producer-inputs` exited 0 (`manifest.sha256`: `fea2bb128855d167da9cfad59573764ec390687e30c105864e108f20d040a154`).
  - Two independent Linux exports (`../tmp/p7-linux-r1`, `../tmp/p7-linux-r2`) and `/work/pkg-from-win` matched 23/23 byte-for-byte.
  - `npm --prefix showcase run check` exited 0: **67 tests: 67 pass, 0 fail, 0 skipped** (all 3 regular-file symlink tests executed and passed on Linux ext4).
- **Test B (disposable committed storage & fresh cross-platform clones):**
  - Staged and committed on disposable branch `p7-lc703f-sim` inside `/work/commit-sim/origin`; verified stored Git blobs (`git cat-file blob HEAD:<path>`) for all 5 `-text` paths preserved exact CRLF bytes.
  - Fresh clones with `-c core.autocrlf=false` (`clone-linux`) and `-c core.autocrlf=true` (`clone-win`) both matched Windows host 33/33 byte-for-byte with identical `changesSha256`.
  - `verifyPackage('/work/pkg-from-win', { repo: '/work/commit-sim/clone-linux', checkProducer: false })` passed.
- **Cleanup & preservation:** Removed container `p7-lc703f-focusloop` and volume `p7-lc703f-focusloop-work`. Confirmed existing `resolveops-db-1` and `procura-starter-postgres-1` containers and `procura-starter_procura_pgdata` / `resolveops_pgdata` volumes remain untouched. Host `git status --porcelain=v1 -z -uall` SHA-256 (`767ed794115e5073841ee9d80c5885f34e7d44e9e6cc408e1ff231fa08f3e82f`) remained identical before and after Docker.

## 5. Preservations, requirements, and gate status

- Preserved historical native test record (`6ce5755` / `2026-11-17` / 36 JVM + 26 instrumentation), historical media reference (`ac54d8d` / `0.3-native-ui`), 86.021333s AVP, 22 VTT cues, 8 narration chapters, 4 declared `migration.textDerivatives`, and all 20 non-verification payloads + `README.md`.
- Affected requirements/IDs: **LC7-03F** cross-platform producer-input consistency; **FR-02**, **FR-10**, **FR-12** boundary disclosures preserved; no native Android changes.
- Files changed in `FocusLoop\goby`:
  - Modified: `.gitattributes`, `showcase/scripts/canonical-package.mjs`, `showcase/tests/canonical-package.test.mjs`
  - Added: `docs/portfolio-showcase/PHASE7_LC7_03F_LINUX_CORRECTION_REPORT.md`
  - Updated local delivery artifact: `tmp/phase6/focusloop-canonical/` (and repeat `tmp/phase6/focusloop-canonical-repeat/`)
- Gate status: FocusLoop's isolated LC7-03F cross-platform input/package check passes on Windows and Docker Linux, while release gates **`P7-LINUX` and `P7-LINK` remain `FAIL / RELEASE-BLOCKING`** until sibling producer/consumer corrections, coordinated Portfolio V2 intake, and the final combined Linux verification are executed and reviewed (`P5-L01` remains `DEFERRED / DOCUMENTED LIMITATION`).
- Portfolio V2 consumer intake command (when authorized):
  `node scripts/import-focusloop-showcase.mjs --source C:\Users\salva\orca\workspaces\FocusLoop\goby\tmp\phase6\focusloop-canonical`
