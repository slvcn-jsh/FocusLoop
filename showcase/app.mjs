import {
  MINUTE,
  OUTCOMES,
  startSession,
  project,
  transition,
  reflect,
  formatTime,
  outcomeLabel,
} from "./session.mjs";

const root = document.querySelector("#demo-app");
const brandIcon = new URL("./assets/loop.svg", import.meta.url).href;
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        character
      ],
  );
const icons = {
  home: '<path d="m3 10 9-7 9 7v11h-6v-7H9v7H3Z"/>',
  usage: '<path d="M5 20V10m7 10V4m7 16v-7"/>',
  focus: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  settings: '<path d="M3 7h18M3 17h18M8 4v6m8 4v6"/>',
};
const icon = (name) =>
  `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] ?? icons.focus}</svg>`;
const button = (action, label, style = "secondary", extra = "") =>
  `<button type="button" class="button ${style}" data-action="${action}" ${extra}>${label}</button>`;
let state = {
  screen: "home",
  tab: "home",
  session: null,
  history: [],
  recordIndex: null,
  usageAvailable: true,
};
let resetFocus = null;

function tell(message) {
  root.querySelector("#demo-message").textContent = message;
}

function minutes(ms) {
  return `${Math.round(ms / MINUTE)} min`;
}
function openSession() {
  return state.session && ["running", "paused"].includes(state.session.status);
}

function home() {
  return `<div class="screen-heading"><span class="eyebrow">YOUR OVERVIEW</span><h3>Today, at a glance.</h3><p>A little awareness. A plan that stays yours.</p></div>
    ${openSession() ? `<section class="app-card mint"><span class="eyebrow">YOUR SESSION · ${escape(state.session.status)}</span><h4>${escape(state.session.title)}</h4><p>Your plan is still here.</p>${button("return-session", "Return to session →", "primary")}</section>` : ""}
    <section class="app-card"><div class="card-top"><h4>Today’s app usage</h4>${button("usage", "Details →", "text-button")}</div>${state.usageAvailable ? '<span class="metric">45<span>min</span></span><span class="source-tag">Sample device observations</span><p class="quiet">Illustrative figures, not measurements from your phone.</p><div class="metric-pair"><div><span>Sample Reader</span><strong>35 min</strong></div><div><span>Sample Messages</span><strong>10 min</strong></div></div>' : '<h4 class="unavailable">Usage unavailable</h4><p>Manual sessions remain available. No missing records are replaced with zeroes.</p>'}</section>
    ${!openSession() ? `<section class="app-card mint"><span class="eyebrow">YOUR NEXT STEP</span><h4>Start with an intention.</h4><p>Choose what you want to do. Your plan stays editable in the Android app.</p>${button("create", "Create an intention →", "primary")}</section>` : ""}
    <p class="source-note">Sample device observations, demo sessions, and your reflection answers are separate sources.</p>`;
}

function editor() {
  return `<div class="screen-heading"><span class="eyebrow">MAKE A PLAN</span><h3>What’s your intention?</h3><p>One thing you’d like to make room for.</p></div>
    <form id="intention-form" class="app-card intention-form" novalidate><label for="intention-title">I want to…</label><input id="intention-title" name="title" type="text" value="Read a chapter" maxlength="120" required autocomplete="off" aria-describedby="title-help form-error"><span id="title-help" class="quiet">1–120 characters. Use a fictional task for this public preview.</span><label for="intention-duration">Planned duration <span class="quiet">(minutes)</span></label><input id="intention-duration" name="minutes" type="number" value="25" min="1" max="1440" step="1" required inputmode="numeric" aria-describedby="duration-help form-error"><span id="duration-help" class="quiet">A whole number from 1 to 1440.</span><p id="form-error" class="form-error" role="alert"></p><button class="button primary" type="submit">Start session →</button>${button("focus", "Back to Focus", "text-button")}</form><p class="source-note">No Usage Access needed. This preview does not save an Android intention template or schedule reminders.</p>`;
}

function active() {
  const current = project(state.session, performance.now());
  const reached = current.activeMs >= current.targetMs;
  return `<div class="screen-heading"><span class="eyebrow">${reached ? "A MOMENT TO CHECK IN" : "YOUR SESSION"}</span><h3>${escape(current.title)}</h3><p>${reached ? "The planned time has passed. Choose what comes next." : "Your time, with room to change your mind."}</p></div>
    <section class="app-card session-card"><span class="source-tag">Demo session · <span id="session-status">${escape(current.status)}</span></span><div class="session-timer" role="timer" aria-label="Remaining demo session time"><span id="remaining-time">${formatTime(current.targetMs - current.activeMs)}</span><span class="timer-label">REMAINING</span></div><p id="checkpoint-note" class="checkpoint-note" ${reached ? "" : "hidden"}>Checkpoint reached. No automatic lockout or outcome.</p><div class="metric-pair"><div><span>Original plan</span><strong>${minutes(current.originalPlanMs)}</strong></div><div><span>With extensions</span><strong id="target-time">${minutes(current.targetMs)}</strong></div></div><div class="session-actions">${button(current.status === "running" ? "pause" : "resume", current.status === "running" ? "Pause" : "Resume")}${button("extend", "+5 minutes")}</div>${button("finish", "Finish session", "primary")}${button("skip-ahead", "Skip ahead to checkpoint", "text-button", reached || current.status !== "running" ? "disabled" : "")}<p class="quiet">Skip ahead simulates passing time; it does not represent real focus time.</p>${current.skippedMs > 0 ? '<p class="source-note">This session includes simulated time from Skip ahead.</p>' : ""}</section>
    <details class="event-details"><summary>View session events</summary><ol>${current.events.map((event) => `<li>${escape(event.kind === "skip-ahead" ? "Skip ahead (demo only)" : event.kind)}${event.addedMs ? ` · +${minutes(event.addedMs)}` : ""}</li>`).join("")}</ol></details>`;
}

function reflection() {
  return `<div class="screen-heading"><span class="eyebrow">OPTIONAL REFLECTION</span><h3>How did it go?</h3><p>Your session has ended. Only you can say how your intention went.</p></div><form id="reflection-form" class="app-card"><fieldset><legend>Did you do what you intended?</legend><div class="outcome-options">${OUTCOMES.map((outcome, index) => `<label class="outcome-option"><input type="radio" name="outcome" value="${escape(outcome)}" id="outcome-${index}"><span>${escape(outcome)}</span></label>`).join("")}</div></fieldset><p id="reflection-error" class="form-error" role="alert"></p><button type="submit" class="button primary">Save reflection</button>${button("skip-reflection", "Skip reflection", "text-button")}</form><p class="source-note">Self-reported outcome · no answer is selected for you.</p>`;
}

function summary() {
  const session = state.session;
  return `<div class="screen-heading"><span class="eyebrow">YOUR SESSION SUMMARY</span><h3>A moment, recorded.</h3><p>${escape(session.title)}</p></div><section class="app-card"><span class="source-tag">Demo session record</span><dl class="summary-list"><div><dt>Session status</dt><dd>Finished</dd></div><div><dt>Original plan</dt><dd>${minutes(session.originalPlanMs)}</dd></div><div><dt>Added time</dt><dd>${minutes(session.targetMs - session.originalPlanMs)}</dd></div><div><dt>Active demo time</dt><dd>${formatTime(session.activeMs)}</dd></div><div><dt>Paused demo time</dt><dd>${formatTime(Math.max(0, session.elapsedMs - session.activeMs))}</dd></div></dl>${session.skippedMs > 0 ? '<p class="source-note">Includes simulated time from Skip ahead. These durations are not measured focus or device usage.</p>' : '<p class="source-note">Browser demo timing, not Android usage or a measure of attention.</p>'}<div class="outcome-result"><span class="eyebrow">SELF-REPORTED OUTCOME</span><strong>${escape(outcomeLabel(session))}</strong></div>${button("focus", "View demo history →", "primary")}${button("create", "Try another intention", "text-button")}</section>`;
}

function focus() {
  return `<div class="screen-heading"><span class="eyebrow">YOUR INTENTIONS</span><h3>Make room for what matters.</h3><p>A small plan is a place to begin.</p></div>${openSession() ? `<section class="app-card mint"><h4>${escape(state.session.title)}</h4><p>You already have an active session.</p>${button("return-session", "Return to session →", "primary")}</section>` : `<section class="app-card mint"><h4>What would you like to do?</h4><p>Set an intention and choose a duration.</p>${button("create", "Create an intention →", "primary")}</section>`}<section class="app-card"><span class="eyebrow">THIS TAB ONLY</span><h4>Demo history <span class="quiet">(${state.history.length})</span></h4>${state.history.length ? `<ul class="history-list">${state.history.map((session, index) => `<li><button type="button" class="history-item" data-action="history" data-index="${index}"><strong>${escape(session.title)}</strong><span>${minutes(session.originalPlanMs)} original · ${escape(outcomeLabel(session))}</span></button></li>`).join("")}</ul>` : "<p>Your finished demo sessions will appear here. Nothing is stored after reload.</p>"}</section>`;
}

function usage() {
  return `<div class="screen-heading"><span class="eyebrow">SAMPLE DEVICE OBSERVATIONS</span><h3>A little awareness.</h3><p>This view illustrates the source boundary. It does not access your phone.</p></div><section class="app-card"><h4>${state.usageAvailable ? "Illustrative usage" : "Usage unavailable"}</h4>${state.usageAvailable ? '<div class="usage-row"><span>Sample Reader</span><strong>35 min</strong></div><div class="usage-bar" aria-hidden="true"><span></span></div><div class="usage-row"><span>Sample Messages</span><strong>10 min</strong></div><div class="usage-bar short" aria-hidden="true"><span></span></div><p class="source-note">Fixed synthetic examples. No live metrics, app inventory, dates or behavioral conclusions.</p>' : "<p>No usage records are available in this example. That does not mean zero usage.</p><p>You can still create an intention and run a manual session.</p>"}${button("toggle-usage", state.usageAvailable ? "Preview unavailable data" : "Show sample data again")}${button("focus", "Go to manual focus →", "text-button")}</section><p class="source-note">The Android app requires optional Usage Access for available device estimates. This simulation does not request permissions or reproduce Android’s Settings screen.</p>`;
}

function settings() {
  return `<div class="screen-heading"><span class="eyebrow">ABOUT THIS PREVIEW</span><h3>Your choice. Your data.</h3><p>A small, separate simulation of FocusLoop’s core loop.</p></div><section class="app-card"><h4>What happens here?</h4><p>Demo intentions, session events, and reflection answers stay in this tab’s memory. Reloading or resetting clears them.</p><p>No analytics, accounts, device usage access, notification permissions, or cloud storage.</p><h4>What belongs to Android?</h4><p>Room persistence, app usage estimates, reminders, and recovery after a reboot are native capabilities outside this browser demo.</p>${button("reset", "Reset demo")}</section><p class="source-note">The Android development build and this portfolio simulation have separate implementations and verification.</p>`;
}

function render(moveFocus = true) {
  const screens = {
    home,
    editor,
    active,
    reflection,
    summary,
    focus,
    usage,
    settings,
  };
  root.innerHTML = `<div class="demo-toolbar"><span><span class="status-dot" aria-hidden="true"></span> Interactive demo</span>${button("reset", "Reset", "text-button", 'aria-label="Reset demo"')}</div><p class="demo-disclosure">Browser simulation · sample data · no device access</p><div class="app-brand"><img src="${escape(brandIcon)}" width="27" height="27" alt=""><strong>FocusLoop</strong><span class="source-tag">Preview</span></div><div class="app-screen" id="app-screen" tabindex="-1">${screens[state.screen]()}</div><nav class="app-navigation" aria-label="Demo app">${["home", "usage", "focus", "settings"].map((tab) => `<button type="button" data-action="${tab}" ${state.tab === tab ? 'aria-current="page"' : ""}>${icon(tab)}<span>${tab[0].toUpperCase() + tab.slice(1)}</span></button>`).join("")}</nav><p class="demo-message sr-only" id="demo-message" role="status" aria-live="polite" aria-atomic="true"></p><dialog id="reset-dialog" aria-labelledby="reset-heading"><h3 id="reset-heading">Start fresh?</h3><p>This clears this tab’s demo session, history, and reflection answers.</p><div class="button-row">${button("keep-demo", "Keep exploring", "secondary", "autofocus")}${button("confirm-reset", "Reset demo", "primary")}</div></dialog>`;
  if (moveFocus)
    root.querySelector("#app-screen").focus({ preventScroll: true });
}

function navigate(screen, tab = screen) {
  state.screen = screen;
  state.tab = tab;
  render();
}

function saveHistory() {
  if (state.recordIndex === null) {
    state.history.push(state.session);
    state.recordIndex = state.history.length - 1;
  } else state.history[state.recordIndex] = state.session;
}

root.addEventListener("click", (event) => {
  const control = event.target.closest("[data-action]");
  if (!control || control.disabled) return;
  const action = control.dataset.action;
  try {
    if (action === "reset") {
      resetFocus = control;
      root.querySelector("#reset-dialog").showModal();
    } else if (action === "keep-demo") {
      root.querySelector("#reset-dialog").close();
      resetFocus?.focus({ preventScroll: true });
    } else if (action === "confirm-reset") {
      state = {
        screen: "home",
        tab: "home",
        session: null,
        history: [],
        recordIndex: null,
        usageAvailable: true,
      };
      render();
      tell("Demo reset. All demo records have been cleared.");
    } else if (["home", "usage", "focus", "settings"].includes(action))
      navigate(action);
    else if (action === "create") {
      if (openSession()) navigate("active", "focus");
      else navigate("editor", "focus");
    } else if (action === "return-session") navigate("active", "focus");
    else if (["pause", "resume", "extend", "skip-ahead"].includes(action)) {
      state.session = transition(state.session, action, performance.now());
      render();
      const sameControl = root.querySelector(
        `[data-action="${action === "pause" ? "resume" : action === "resume" ? "pause" : action}"]`,
      );
      if (sameControl && !sameControl.disabled)
        sameControl.focus({ preventScroll: true });
      tell(
        {
          pause: "Session paused.",
          resume: "Session resumed.",
          extend: "Five minutes added. Original plan preserved.",
          "skip-ahead": "Demo time skipped to checkpoint. No outcome inferred.",
        }[action],
      );
    } else if (action === "finish") {
      state.session = transition(state.session, "finish", performance.now());
      state.recordIndex = null;
      saveHistory();
      navigate("reflection", "focus");
      tell("Session finished. Reflection is optional.");
    } else if (action === "skip-reflection") {
      state.session = reflect(state.session, null);
      saveHistory();
      navigate("summary", "focus");
    } else if (action === "history") {
      if (openSession()) {
        tell("Finish your current session before opening another summary.");
        return;
      }
      const index = Number(control.dataset.index);
      state.session = state.history[index];
      state.recordIndex = index;
      navigate("summary", "focus");
    } else if (action === "toggle-usage") {
      state.usageAvailable = !state.usageAvailable;
      render();
      root
        .querySelector('[data-action="toggle-usage"]')
        .focus({ preventScroll: true });
      tell(
        state.usageAvailable
          ? "Synthetic usage example shown."
          : "Unavailable usage example shown. Manual focus still works.",
      );
    }
  } catch (error) {
    tell(error.message);
  }
});

root.addEventListener(
  "cancel",
  (event) => {
    if (event.target.id !== "reset-dialog") return;
    event.preventDefault();
    event.target.close();
    if (resetFocus?.isConnected) resetFocus.focus({ preventScroll: true });
  },
  true,
);

root.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.target;
  const values = new FormData(form);
  if (form.id === "intention-form") {
    try {
      const title = values.get("title");
      const rawMinutes = String(values.get("minutes")).trim();
      const count = rawMinutes === "" ? NaN : Number(rawMinutes);
      state.session = startSession(
        openSession() ? state.session : null,
        title,
        count,
        performance.now(),
      );
      state.recordIndex = null;
      navigate("active", "focus");
      tell("Demo session started.");
    } catch (error) {
      form.querySelector("#form-error").textContent = error.message;
      const titleInput = form.elements.title;
      const durationInput = form.elements.minutes;
      const invalidTitle =
        !titleInput.value.trim() || titleInput.value.length > 120;
      titleInput.setAttribute("aria-invalid", String(invalidTitle));
      durationInput.setAttribute("aria-invalid", String(!invalidTitle));
      (invalidTitle ? titleInput : durationInput).focus();
    }
  } else if (form.id === "reflection-form") {
    const outcome = values.get("outcome");
    if (!outcome) {
      form.querySelector("#reflection-error").textContent =
        "Choose an outcome, or use Skip reflection.";
      form.querySelector("input").focus();
      return;
    }
    state.session = reflect(state.session, outcome);
    saveHistory();
    navigate("summary", "focus");
  }
});

let announcedCheckpoint = false;
function tick() {
  if (state.screen !== "active" || !openSession()) return;
  const current = project(state.session, performance.now());
  root.querySelector("#remaining-time").textContent = formatTime(
    current.targetMs - current.activeMs,
  );
  const reached = current.activeMs >= current.targetMs;
  root.querySelector("#checkpoint-note").hidden = !reached;
  root.querySelector('[data-action="skip-ahead"]').disabled =
    reached || current.status !== "running";
  if (reached && !announcedCheckpoint)
    tell("Planned demo time reached. You can extend or finish.");
  announcedCheckpoint = reached;
}
render(false);
setInterval(tick, 250);
document.addEventListener("visibilitychange", tick);
