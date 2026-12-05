import test from "node:test";
import assert from "node:assert/strict";
import {
  MINUTE,
  MAX_TARGET,
  startSession,
  project,
  transition,
  reflect,
  outcomeLabel,
  formatTime,
} from "../session.mjs";

test("validates title and integer duration at native contract boundaries", () => {
  for (const title of ["", "   ", "x".repeat(121)])
    assert.throws(() => startSession(null, title, 25, 0));
  for (const count of [0, -1, 1.5, 1441, NaN, Infinity])
    assert.throws(() => startSession(null, "Read", count, 0));
  assert.equal(startSession(null, "  Read  ", 1, 0).title, "Read");
  assert.equal(
    startSession(null, "x".repeat(120), 1440, 0).originalPlanMs,
    1440 * MINUTE,
  );
});
test("only one running or paused session can exist", () => {
  const session = startSession(null, "Read", 25, 0);
  assert.throws(() => startSession(session, "Another", 10, 0));
  assert.throws(() =>
    startSession(transition(session, "pause", 1000), "Another", 10, 1000),
  );
  assert.equal(
    startSession(transition(session, "finish", 1000), "Another", 10, 1000)
      .title,
    "Another",
  );
});
test("projects actual delta rather than counting interval callbacks", () => {
  const session = startSession(null, "Read", 25, 100);
  const delayed = project(session, 75_100);
  assert.equal(delayed.activeMs, 75_000);
  assert.equal(delayed.elapsedMs, 75_000);
  assert.equal(project(delayed, 75_100).activeMs, 75_000);
  assert.throws(() => project(session, 99));
});
test("pause excludes paused time while elapsed time continues", () => {
  const started = startSession(null, "Read", 25, 0);
  const paused = transition(started, "pause", 10_000);
  const resumed = transition(paused, "resume", 50_000);
  const current = project(resumed, 60_000);
  assert.equal(current.activeMs, 20_000);
  assert.equal(current.elapsedMs, 60_000);
  assert.throws(() => transition(started, "resume", 100));
  assert.throws(() => transition(paused, "pause", 20_000));
});
test("extensions append events without changing the original plan or source object", () => {
  const session = startSession(null, "Read", 25, 0);
  const first = transition(session, "extend", 100, 5);
  const second = transition(first, "extend", 200, 10);
  assert.equal(second.originalPlanMs, 25 * MINUTE);
  assert.equal(second.targetMs, 40 * MINUTE);
  assert.equal(
    second.events.filter((event) => event.kind === "extend").length,
    2,
  );
  assert.equal(session.events.length, 1);
  assert.equal(
    transition(transition(session, "pause", 100), "extend", 200, 5).status,
    "paused",
  );
  assert.throws(() =>
    transition({ ...session, targetMs: MAX_TARGET }, "extend", 100, 1),
  );
  for (const invalid of [0, -1, 1.5, 1441])
    assert.throws(() => transition(session, "extend", 100, invalid));
});
test("checkpoint never auto-finishes, blocks or infers success", () => {
  const session = project(startSession(null, "Read", 1, 0), 2 * MINUTE);
  assert.equal(session.status, "running");
  assert.equal(session.outcome, null);
  assert.equal(formatTime(session.targetMs - session.activeMs), "00:00");
  assert.equal(transition(session, "finish", 2 * MINUTE).status, "finished");
});
test("skip-ahead is explicit synthetic time and is not an extension or real observation", () => {
  const paused = transition(startSession(null, "Read", 25, 0), "pause", 1000);
  assert.throws(() => transition(paused, "skip-ahead", 2000), /Resume/);
  assert.equal(paused.activeMs, 1000);
  const session = transition(
    startSession(null, "Read", 25, 0),
    "skip-ahead",
    1000,
  );
  assert.equal(session.activeMs, session.targetMs);
  assert.equal(session.skippedMs, 25 * MINUTE - 1000);
  assert.equal(session.originalPlanMs, session.targetMs);
  assert.equal(session.status, "running");
  assert.equal(session.events.at(-1).kind, "skip-ahead");
  assert.equal(
    transition(session, "skip-ahead", 1000).skippedMs,
    session.skippedMs,
  );
});
test("finishing and self-reporting are separate; skipping never means failure", () => {
  const running = startSession(null, "Read", 25, 0);
  assert.throws(() => reflect(running, "Completed"));
  const finished = transition(running, "finish", 1000);
  assert.equal(outcomeLabel(finished), "Not answered");
  assert.equal(reflect(finished, "Completed").outcome, "Completed");
  assert.equal(reflect(finished, "Not completed").reflectionSkipped, false);
  assert.equal(
    outcomeLabel(reflect(finished, null)),
    "Skipped — no outcome inferred",
  );
  assert.equal(
    outcomeLabel(reflect(finished, "Prefer not to answer")),
    "Skipped — no outcome inferred",
  );
  assert.throws(() => reflect(finished, "Successful"));
  assert.throws(() => transition(finished, "resume", 2000));
});
test("finished time stays fixed and formatting works beyond an hour", () => {
  const finished = transition(
    startSession(null, "Read", 120, 0),
    "finish",
    12_345,
  );
  assert.deepEqual(project(finished, 500_000), finished);
  assert.equal(formatTime(75 * MINUTE + 1000), "75:01");
  assert.equal(formatTime(-1), "00:00");
});
