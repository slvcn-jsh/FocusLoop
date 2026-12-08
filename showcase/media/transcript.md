# FocusLoop — a little awareness, a plan that stays yours

Native screen walkthrough · synthetic test captures

Representative native test screens, not a continuous recording. Sample states differ between captures. No private device usage is shown.

Native milestone: `0.3-native-ui`

Source commit: `ac54d8db9361e83a176144e19ca886f61a88334e`

Showcase updated: 2026-12-05

Narration: local Windows synthetic voice when generated without --silent. No music, external voice service, private device records, or paid assets are used.

## 00:00:00 — A little awareness. A plan that stays yours.

Meet FocusLoop, a native Android project for intentional app use. This walkthrough presents representative native screens with synthetic test data. Development is still in progress.

Source: `compact-home.png`. Native Android · Kotlin + Jetpack Compose.

Requirements: FR-10, FR-14.

## 00:00:11 — Context before judgement.

The home screen brings intentions and usage context together. These numbers are examples. Android Usage Access is optional, and manual sessions remain available without it.

Source: `compact-home.png`. Example usage only · permission optional on Android.

Requirements: FR-03, FR-04, FR-10.

## 00:00:22 — Name your next intention.

Create an intention with a title and planned duration. An app target and reminders are optional. This editor capture shows the lower part of the form.

Source: `compact-editor.png`. Editor viewport · content above is outside this capture.

Requirements: FR-06, FR-11.

## 00:00:32 — Pause. Extend. Finish when ready.

Start one session at a time. Pause, resume, extend, or finish when ready. Session time is app owned, and extensions preserve the original plan.

Source: `compact-active.png`. App-owned session time · separate from device usage.

Requirements: FR-07, FR-08, FR-10, FR-14.

## 00:00:43 — Your perspective is optional.

After finishing, choose whether to reflect. Completed, partly completed, and not completed are self reported outcomes. Choosing not to answer is always a valid option.

Source: `compact-reflection.png`. Self-reported outcome · skipping is not failure.

Requirements: FR-09, FR-10, FR-14.

## 00:00:54 — Keep the plan in perspective.

Review the original plan, extensions, and recorded session time. These independent test screens use different sample states, and are not a continuous recording of one session.

Source: `compact-summary.png`. Independent sample screen · not the previous capture's session.

Requirements: FR-08, FR-09, FR-10.

## 00:01:04 — One app. More room to focus.

FocusLoop includes compact and expanded layouts. This expanded test viewport shows how panels adapt. Live folding, resizing, and assistive technology still need further manual review.

Source: `unfolded-home.png`. 680 dp synthetic viewport · real fold transitions need manual review.

Requirements: FR-12.

## 00:01:16 — Small choices. An evolving project.

Explore the interactive browser demo to try the core journey with sample data. The native Android app remains the reference as FocusLoop develops toward its next milestone.

Source: `compact-settings.png`. In development · no effectiveness or release-readiness claim.

Requirements: FR-02, FR-10, FR-13, FR-14.
