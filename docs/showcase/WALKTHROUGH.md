# FocusLoop walkthrough: media and updates

Updated: 2026-12-05. Native milestone: **0.3-native-ui**. Source snapshot: `ac54d8db9361e83a176144e19ca886f61a88334e`.

## Delivered media

| File under `showcase/media/` | Purpose |
|---|---|
| `walkthrough.mp4` | 86.02-second, 1280×720 native-screen presentation; H.264/yuv420p video, AAC audio, fast-start MP4; 1,619,179 bytes |
| `walkthrough.vtt` | 22 English subtitle cues, ending at 86.000 seconds |
| `walkthrough-poster.jpg` | 1280×720 poster; 90,534 bytes |
| `transcript.md` | Accessible narration text, per-segment screenshot provenance, and requirement IDs |
| `storyboard.json` | Editable narration, onscreen copy, source screenshots, base durations, requirements, and milestone metadata |
| `build-info.json` | Actual encoded media metadata and generated chapter timing |

The eight chapters introduce the project, usage context, intention creation, session controls, optional reflection, summary, adaptive layout, and continued development. They can be revised independently in the storyboard; the generator rebuilds the combined MP4 and captions together.

## What the video represents

The persistent label is **“Native screen walkthrough · synthetic test captures.”** These are existing screenshots from the actual Compose UI under isolated test fixtures, presented as slides with offline synthetic narration. They are **not a new live interaction recording**. Independent screenshots contain different sample states; the summary does not claim to follow the preceding session capture.

The sources are documented in [`docs/qa/evidence/native-ui/README.md`](../qa/evidence/native-ui/README.md). All original screenshots remain unchanged. Complete images are fitted into the composition, including their yellow synthetic-data banners. The editor capture shows a scrolled viewport; its caption makes that limitation explicit. The 220×210 `compact-usage.png` was excluded because it is not a full usable screen capture.

The expanded screenshot shows the prior 680 dp test viewport. It is not new evidence of live fold transitions, resizing, TalkBack behavior, notification delivery, or production readiness. Development status and the native milestone are displayed throughout. No efficacy, adoption, or research-effectiveness claims are made.

No private device records, actual user session, or connected phone was accessed. Narration uses the installed Microsoft Zira Desktop voice through local Windows System.Speech; it is synthetic speech, not the project owner's voice. No external voice API, music, paid asset, or new font file is distributed.

## Rebuild

Prerequisites: Python 3.10+, Pillow, `ffmpeg`, and `ffprobe`. The delivered build used Python 3.12, locally installed Pillow, ffmpeg 9.0.2, and installed Segoe UI fonts. No tool is installed by the generator.

From the repository root:

```powershell
python showcase/scripts/build-walkthrough.py
```

The default Windows build adds local synthetic narration. Other platforms can render a silent version:

```powershell
python showcase/scripts/build-walkthrough.py --silent
```

For a quick visual check before encoding:

```powershell
python showcase/scripts/build-walkthrough.py --frames-only
```

Intermediates stay in ignored `tmp/showcase-walkthrough/`. The generator never deletes a directory. It overwrites only its named media outputs and own intermediate files. Source screenshots are opened read-only.

After changing the app, select a stable milestone, capture only synthetic demo states in an isolated setup, update the storyboard's source metadata, and rebuild. Do not substitute personal usage screenshots. Update chapter explanations and captions when a workflow changes; small internal Android changes do not require a new video.

## Verification performed

| Check | Observed result |
|---|---|
| Python compilation | `python -m py_compile showcase/scripts/build-walkthrough.py` passed |
| Full narrated build | Passed; 8 segments totaling 86 seconds before audio container padding |
| ffprobe | H.264 1280×720 yuv420p + AAC; duration 86.021333 seconds |
| Full media decode | `ffmpeg -hide_banner -loglevel error -i showcase/media/walkthrough.mp4 -f null NUL` completed without errors |
| Streaming layout | Top-level MP4 atoms are `ftyp`, `moov`, `free`, `mdat`; metadata precedes payload |
| Caption structure/timing | All 22 cues have increasing non-overlapping timing; final cue is within 0.05 seconds of encoded duration |
| Visual review | Intro, editor, expanded layout, and decoded session/expanded frames inspected; banners, layout, copy, and labels are visible and contained |

The first draft exceeded the intended length at 93 seconds. Increasing the local speech rate and rebuilding produced the delivered 86-second version. No failed draft is counted as a successful deliverable.

Verification here establishes local file generation, decoding, caption timing, and representative visual quality. Browser playback is verified separately with the showcase. Human review of synthetic voice pronunciation and caption pacing remains useful before public publication; no human listening review is claimed.

## Requirement and file traceability

| Requirements | Media treatment |
|---|---|
| FR-02, FR-03, FR-13 | Explains local/manual operation and optional Android access without accessing actual records |
| FR-04, FR-10 | Identifies all usage values as synthetic and distinguishes observations, session records, and reported outcomes |
| FR-06, FR-07, FR-08 | Describes the existing intention and session journey; original plan and extensions remain conceptually distinct |
| FR-09, FR-14 | Reflection is optional; skipping is valid; no forced lockout or automatic achievement inference |
| FR-11 | Reminders are described as optional; no new delivery verification is claimed |
| FR-12 | Shows a representative expanded capture with explicit limits |

Files added for this media slice: `showcase/scripts/build-walkthrough.py`, the six files listed in the media table, and this document. Android code, original references, and original evidence were not modified.
