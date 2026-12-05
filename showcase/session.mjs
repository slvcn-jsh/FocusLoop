// Browser simulation of the selected Android SessionRules contract. No device APIs or storage.
export const MINUTE = 60_000;
export const MAX_TARGET = 7 * 24 * 60 * MINUTE;
export const OUTCOMES = Object.freeze([
  "Completed",
  "Partially completed",
  "Not completed",
  "Prefer not to answer",
]);

export function validateIntention(title, minutes) {
  if (typeof title !== "string" || !title.trim() || title.length > 120) {
    throw new Error("Enter an intention using 1–120 characters.");
  }
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) {
    throw new Error("Choose a whole number from 1 to 1440 minutes.");
  }
  return { title: title.trim(), minutes };
}

export function startSession(existing, title, minutes, now) {
  if (existing && ["running", "paused"].includes(existing.status)) {
    throw new Error("Finish the current session before starting another.");
  }
  const intention = validateIntention(title, minutes);
  return {
    title: intention.title,
    originalPlanMs: minutes * MINUTE,
    targetMs: minutes * MINUTE,
    activeMs: 0,
    elapsedMs: 0,
    anchor: now,
    status: "running",
    skippedMs: 0,
    outcome: null,
    reflectionSkipped: false,
    events: [{ kind: "start", at: now, addedMs: 0 }],
  };
}

export function project(session, now) {
  if (!session || !["running", "paused"].includes(session.status))
    return session;
  if (!Number.isFinite(now) || now < session.anchor)
    throw new Error(
      "Demo timing is unavailable. Reset the demo to start again.",
    );
  const delta = now - session.anchor;
  return {
    ...session,
    anchor: now,
    elapsedMs: session.elapsedMs + delta,
    activeMs: session.activeMs + (session.status === "running" ? delta : 0),
  };
}

export function transition(session, kind, now, addedMinutes = 5) {
  const current = project(session, now);
  if (!current || !["running", "paused"].includes(current.status))
    throw new Error("There is no active session.");
  const event = { kind, at: now, addedMs: 0 };
  let next = { ...current };
  switch (kind) {
    case "pause":
      if (current.status !== "running")
        throw new Error("Only a running session can pause.");
      next.status = "paused";
      break;
    case "resume":
      if (current.status !== "paused")
        throw new Error("Only a paused session can resume.");
      next.status = "running";
      break;
    case "extend": {
      const addedMs = addedMinutes * MINUTE;
      if (
        !Number.isInteger(addedMinutes) ||
        addedMinutes < 1 ||
        addedMs > 24 * 60 * MINUTE ||
        current.targetMs + addedMs > MAX_TARGET
      ) {
        throw new Error("That extension exceeds the session limit.");
      }
      event.addedMs = addedMs;
      next.targetMs += addedMs;
      break;
    }
    case "skip-ahead": {
      // Explicit portfolio convenience, never an Android event or real measured time.
      if (current.status !== "running")
        throw new Error("Resume the session before skipping ahead.");
      const skipped = Math.max(0, current.targetMs - current.activeMs);
      next.activeMs += skipped;
      next.elapsedMs += skipped;
      next.skippedMs += skipped;
      break;
    }
    case "finish":
      next.status = "finished";
      break;
    case "cancel":
      next.status = "cancelled";
      break;
    default:
      throw new Error("Unknown demo action.");
  }
  return { ...next, events: [...current.events, event] };
}

export function reflect(session, outcome) {
  if (session?.status !== "finished")
    throw new Error("Finish the session before reflecting.");
  if (outcome !== null && !OUTCOMES.includes(outcome))
    throw new Error("Choose one of the listed outcomes.");
  return {
    ...session,
    outcome,
    reflectionSkipped: outcome === null || outcome === "Prefer not to answer",
  };
}

export function formatTime(ms) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

export function outcomeLabel(session) {
  return session.reflectionSkipped
    ? "Skipped — no outcome inferred"
    : (session.outcome ?? "Not answered");
}
