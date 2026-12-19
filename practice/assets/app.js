/* Coy Family Homeschool Site — Kid App Controller  */
(function () {
  const STUDENT_ID = document.body.dataset.student || "isaiah";
  const STUDENT_META = {
    isaiah:  { name: "Isaiah",  grade: "7th Grade",  initial: "I" },
    jordyn:  { name: "Jordyn",  grade: "9th Grade",  initial: "J" },
    madison: { name: "Madison", grade: "4th Grade",  initial: "M" },
    silas:   { name: "Silas",   grade: "5th Grade",  initial: "S" },
    jasmine: { name: "Jasmine", grade: "Bible & Catechism", initial: "J" }
  };
  const CATECHISM_ONLY = STUDENT_ID === "jasmine";
  const LIGHTER_TRACK = STUDENT_ID === "madison" || STUDENT_ID === "silas";
  const META = STUDENT_META[STUDENT_ID] || STUDENT_META.isaiah;

  const params = new URLSearchParams(window.location.search);
  const DEMO_OVERTIME = params.get("demo") === "overtime";
  const TODAY_LOCAL = (() => { const d = new Date(); const iso = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; if (iso < "2026-12-21") return "2026-12-21"; if (d.getDay() === 6) d.setDate(d.getDate() - 1); else if (d.getDay() === 0) d.setDate(d.getDate() - 2); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; })();
  const INITIAL_DATE = params.get("date") || TODAY_LOCAL;
  const INITIAL_VIEW = params.get("view") || "dashboard"; // dashboard | learn | review | catechism

  const state = {
    schedule: null,
    topicCache: {},
    selectedDate: INITIAL_DATE,
    view: INITIAL_VIEW,
    // Learn state
    activeLessonIndex: 0,
    activeScreenIndex: 0,
    soloAnswerInput: "",
    soloFeedback: null,
    // Review state
    reviewSubSection: "facts", // facts | problemSolving
    factIndex: 0,
    factDone: {},
    factUi: {},
    psUi: {},
    psIndex: 0,
    psQueue: [],
    psCurrent: null,
    psStepIdx: 0,
    psStepTries: 0,
    psStepHelped: false,
    psMustTypeRevealed: false,
    psFeedback: null,
    psDoneCount: 0,
    // Bible & Catechism state
    catTab: "catechism", // catechism | scripture | prayers
    catPieceIdx: 0,
    catBuildMode: "full", // full | phrases | blanks | first
    catBuiltPhrases: [],
    catBuiltTextPhrases: [],
    qaUi: {},
    qaChoiceOrder: {},
    catPieceManual: false,
    catQRevealed: {},
    scriptureFade: "full", // full | blanks | first | blank
    // Session cap engine (silent until 20 min; 10 min overtime; hard stop at 30 min)
    elapsedSec: DEMO_OVERTIME ? 1265 : 0, // 21:05 in demo overtime mode -> 8:55 left in 10-min overtime
    inOvertime: DEMO_OVERTIME,
    hardStopped: false,
    timerHandle: null
  };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function subjectClass(subj) {
    const s = (subj || "").toLowerCase();
    if (s.includes("math")) return "math";
    if (s.includes("sci")) return "science";
    if (s.includes("hist") || s.includes("geo")) return "history";
    if (s.includes("lang")) return "la";
    return "faith";
  }

  function speakText(text) {
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.95;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }
  window.practiceSpeak = speakText;

  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ":" + (r < 10 ? "0" : "") + r;
  }

  function startSessionClock() {
    if (state.timerHandle) clearInterval(state.timerHandle);
    state.timerHandle = setInterval(() => {
      if (state.hardStopped) return;
      if (state.view === "learn" || state.view === "review") {
        state.elapsedSec += 1;
        if (state.elapsedSec >= 1200 && !state.inOvertime) {
          state.inOvertime = true;
          PracticeLogger.logOvertime(STUDENT_ID, state.selectedDate, state.psCurrent ? state.psCurrent.skill : "");
          updateOvertimeBanner();
        }
        if (state.elapsedSec >= 1800) {
          state.hardStopped = true;
          render();
          return;
        }
        if (state.inOvertime) updateOvertimeBanner();
      }
    }, 1000);
  }

  function updateOvertimeBanner() {
    const el = document.getElementById("overtime-banner");
    if (!el) return;
    if (!state.inOvertime) {
      el.classList.add("hidden");
      return;
    }
    el.classList.remove("hidden");
    const remaining = Math.max(0, 1800 - state.elapsedSec);
    const clock = document.getElementById("overtime-clock");
    if (clock) clock.textContent = formatMMSS(remaining) + " left";
  }

  async function loadSchedule() {
    if (CATECHISM_ONLY) { state.schedule = { days: [] }; return; }
    const resp = await fetch("data/topics/" + STUDENT_ID + "/schedule.json");
    if (!resp.ok) throw new Error("Could not load schedule for " + STUDENT_ID);
    state.schedule = await resp.json();
  }

  async function loadTopic(relPath) {
    if (state.topicCache[relPath]) return state.topicCache[relPath];
    const resp = await fetch("data/" + relPath);
    if (!resp.ok) throw new Error("Could not load " + relPath);
    const j = await resp.json();
    state.topicCache[relPath] = j;
    return j;
  }

  function getDayObj() {
    if (!state.schedule) return null;
    if (state.selectedDate < "2027-01-04") return null; // Christmas break mode
    return state.schedule.days.find(d => d.date === state.selectedDate) || state.schedule.days[0];
  }

  function buildPsQueueForDay(dayObj) {
    if (!dayObj) return [];
    const raw = (dayObj.dailyReview && dayObj.dailyReview.problemSolving && dayObj.dailyReview.problemSolving.items) || [];
    // Put step_by_step math items first when reviewing math, keeping mixed subjects intact
    return raw.map(item => Object.assign({}, item));
  }

  function initActivePsItem() {
    if (!state.psQueue.length || state.psIndex >= state.psQueue.length) {
      state.psCurrent = null;
      return;
    }
    const raw = state.psQueue[state.psIndex];
    state.psStepIdx = 0;
    state.psStepTries = 0;
    state.psStepHelped = false;
    state.psMustTypeRevealed = false;
    state.psFeedback = null;
    if (raw.mode === "step_by_step" || (raw.steps && raw.steps.length)) {
      state.psCurrent = Object.assign({ _kind: "step_by_step", _raw: raw }, MathEngine.createProblem(raw));
    } else {
      state.psCurrent = Object.assign({ _kind: "other", _raw: raw }, raw);
    }
  }

  async function selectDate(dateStr) {
    state.catPieceManual = false;
    state.selectedDate = dateStr;
    state.activeLessonIndex = 0;
    state.activeScreenIndex = 0;
    state.factIndex = 0;
    state.factDone = {};
    state.factUi = {};
    state.psIndex = 0;
    state.psDoneCount = 0;
    const dayObj = getDayObj();
    if (dayObj && dayObj.todaysLessons && dayObj.todaysLessons.groups) {
      await Promise.all(dayObj.todaysLessons.groups.map(g => loadTopic(g.topicFile)));
    }
    state.psQueue = buildPsQueueForDay(dayObj);
    initActivePsItem();
    render();
  }

  function renderTopBar() {
    const dayOptions = [
      { val: "2026-12-21", label: "Mon, Dec 21 (Break Launch)" },
      { val: "2026-12-22", label: "Tue, Dec 22 (Break)" },
      { val: "2026-12-23", label: "Wed, Dec 23 (Break)" },
      { val: "2026-12-24", label: "Thu, Dec 24 (Break)" },
      { val: "2026-12-25", label: "Fri, Dec 25 (Break)" },
      ...(state.schedule ? state.schedule.days.map(d => ({
        val: d.date,
        label: d.weekday.slice(0, 3) + ", " + d.date.replace("2027-01-", "Jan ")
      })) : [])
    ];
    return `
      <div class="topbar">
        <div class="brand-row">
          <a class="back-btn" href="index.html">← Home</a>
          <div class="student-badge">
            <div class="avatar ${STUDENT_ID}">${META.initial}</div>
            <div>
              <h1 class="student-title">${META.name}</h1>
              <p class="student-sub">${META.grade} · ${CATECHISM_ONLY ? "Bible &amp; Catechism" : (state.selectedDate.startsWith("2026-12") ? "Christmas Break Mode" : "Monarch School Day")}</p>
            </div>
          </div>
        </div>
        ${(params.get("preview") === "1" || params.get("date")) ? `<div class="preview-controls">` : `<div class="preview-controls" hidden style="display:none !important">`}
          <label for="date-picker">Preview Day</label>
          <select id="date-picker">
            ${dayOptions.map(o => `<option value="${o.val}" ${o.val === state.selectedDate ? "selected" : ""}>${o.label}</option>`).join("")}
          </select>
        </div>
      </div>
      <div id="overtime-banner" class="overtime-banner ${state.inOvertime ? "" : "hidden"}">
        <div>
          <div class="overtime-title">⏳ 10-Minute Overtime</div>
          <div class="overtime-note">Some answers needed redoing — slow down. Unfinished items will carry over cleanly to tomorrow.</div>
        </div>
        <div id="overtime-clock" class="overtime-clock">${formatMMSS(Math.max(0, 1800 - state.elapsedSec))} left</div>
      </div>
    `;
  }

  function renderDashboard() {
    if (CATECHISM_ONLY) return renderJasmineDashboard();
    const toggles = PracticeLogger.getToggles(STUDENT_ID);
    const dayObj = getDayObj();
    const isBreak = !dayObj;
    const completedLessons = PracticeLogger.getCompletedLessons(STUDENT_ID, state.selectedDate);
    const lessonGroups = (dayObj && dayObj.todaysLessons && dayObj.todaysLessons.groups) || [];
    const lessonPct = lessonGroups.length ? Math.round((completedLessons.length / lessonGroups.length) * 100) : (isBreak ? 100 : 0);

    const factsTotal = (dayObj && dayObj.dailyReview && dayObj.dailyReview.facts.items.length) || 0;
    const factsDone = Object.keys(state.factDone).length;
    const psTotal = state.psQueue.length;
    const reviewTotal = factsTotal + psTotal;
    const reviewDone = factsDone + state.psDoneCount;
    const reviewPct = reviewTotal ? Math.round((reviewDone / reviewTotal) * 100) : 0;

    return `
      <div class="section-grid">
        ${toggles.learn ? `
        <div class="section-card ${!isBreak ? "active-card" : ""}">
          <div class="section-icon" style="background:var(--subj-math-bg);color:var(--subj-math);">📘</div>
          <h3>Today's Lessons</h3>
          <p class="section-desc">
            ${isBreak
              ? "Christmas Break — no Monarch lessons scheduled today. Resume Mon, Jan 4."
              : (lessonGroups.length
                  ? lessonGroups.map(g => g.monarchLesson).join(" · ")
                  : "Review day — jump straight into Daily Review.")}
          </p>
          <div class="progress-wrap">
            <div class="progress-track"><div class="progress-fill" style="width:${lessonPct}%"></div></div>
            <div class="progress-meta"><span>${isBreak ? "Break mode" : completedLessons.length + " of " + lessonGroups.length + " lessons"}</span><span>${lessonPct}%</span></div>
          </div>
          <button class="btn btn-primary" data-go="learn" ${(!lessonGroups.length) ? "disabled style='opacity:.55;cursor:not-allowed;'" : ""}>
            ${lessonGroups.length ? "Start Today's Lessons →" : "No Learn Lessons Today"}
          </button>
        </div>
        ` : ""}

        ${toggles.review ? `
        <div class="section-card">
          <div class="section-icon" style="background:var(--subj-sci-bg);color:var(--subj-sci);">🧩</div>
          <h3>Daily Review</h3>
          <p class="section-desc">
            ${isBreak
              ? "Light break review resumes Dec 30. Daily Review starts Jan 4."
              : "Mixed Facts + Step-by-Step Problem Solving across your subjects."}
          </p>
          <div class="progress-wrap">
            <div class="progress-track"><div class="progress-fill" style="width:${reviewPct}%"></div></div>
            <div class="progress-meta"><span>${isBreak ? "Optional" : reviewDone + " of " + reviewTotal + " items"}</span><span>${reviewPct}%</span></div>
          </div>
          <button class="btn btn-primary" data-go="review" ${isBreak ? "disabled style='opacity:.55;cursor:not-allowed;'" : ""}>
            ${isBreak ? "Starts Dec 30" : "Open Daily Review →"}
          </button>
        </div>
        ` : ""}

        ${toggles.catechism ? `
        <div class="section-card ${isBreak ? "active-card" : ""}">
          <div class="section-icon" style="background:var(--subj-faith-bg);color:var(--subj-faith);">✝️</div>
          <h3>Bible &amp; Catechism</h3>
          <p class="section-desc">
            ${isBreak
              ? "Active for Dec 21 launch! 1st &amp; 2nd Commandments, Daily Prayers, and Psalm 23 (ESV)."
              : "Luther's Small Catechism, Daily Prayers, and Psalm 23 (ESV) memory work."}
          </p>
          <div class="progress-wrap">
            <div class="progress-track"><div class="progress-fill" style="width:35%"></div></div>
            <div class="progress-meta"><span>~15 min daily</span><span>Active</span></div>
          </div>
          <button class="btn btn-success" data-go="catechism">Open Bible &amp; Catechism →</button>
        </div>
        ` : ""}
      </div>

      ${!isBreak && lessonGroups.length ? `
      <div class="work-card">
        <div class="work-card-head">
          <h2 style="margin:0;font-size:18px;">Today's Monarch Lineup (${dayObj.weekday}, ${dayObj.date.replace("2027-01-", "Jan ")})</h2>
          <span class="status-tag ok">No timer — work at a steady pace</span>
        </div>
        <div style="display:grid;gap:10px;">
          ${lessonGroups.map((g, idx) => {
            const done = completedLessons.includes(g.topicFile);
            const checked = PracticeLogger.hasMonarchCheckoff(STUDENT_ID, state.selectedDate, g.monarchLesson);
            return `
              <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding:12px 14px;border:1.5px solid var(--border);border-radius:14px;background:var(--surface-soft);">
                <div>
                  <span class="subject-pill ${subjectClass(g.subject)}">${esc(g.subject)}</span>
                  <strong style="margin-left:8px;font-size:16px;">${esc(g.monarchLesson)}</strong>
                  <span style="margin-left:8px;font-size:13px;color:var(--ink-muted);">${g.screenCount} screens</span>
                </div>
                <div style="display:flex;align-items:center;gap:8px;">
                  ${done ? '<span class="status-tag ok">✓ Mini-lesson done</span>' : ""}
                  ${checked ? '<span class="status-tag ok">✓ Monarch checked off</span>' : ""}
                  <button class="btn btn-ghost btn-sm" data-open-lesson="${idx}">${done ? "Review" : "Open"} →</button>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
      ` : ""}
    `;
  }

  function splitEven(arr, n) {
    const out = [];
    const base = Math.floor(arr.length / n), rem = arr.length % n;
    let i = 0;
    for (let d = 0; d < n; d++) {
      const take = base + (d < rem ? 1 : 0);
      out.push(arr.slice(i, i + take));
      i += take;
    }
    return out;
  }

  function catechismDayPlan() {
    const data = CATECHISM_AND_SCRIPTURE;
    const sched = data.explanationSchedule || { weeks: {} };
    const date = state.selectedDate;
    let found = null;
    for (const wk of Object.values(sched.weeks)) {
      for (const [cid, days] of Object.entries(wk)) {
        const idx = days.indexOf(date);
        if (idx >= 0) found = { cid, idx, n: days.length, days };
      }
    }
    const pieceIdx = found ? data.commandments.findIndex(c => c.id === found.cid) : -1;
    return { found, pieceIdx };
  }

  function todaysExplanationItems(piece) {
    const all = piece.cphExplanationQuestions || [];
    const track = LIGHTER_TRACK ? all.filter(q => (piece.lighterTrackQuestions || []).includes(q.number)) : all;
    const plan = catechismDayPlan();
    if (!plan.found || plan.found.cid !== piece.id) return { items: track, label: "All questions for this Commandment", review: false };
    const chunks = splitEven(track, plan.found.n);
    let items = chunks[plan.found.idx];
    let review = false;
    if (!items.length) { items = track; review = true; }
    const dayName = ["Day 1", "Day 2", "Day 3", "Day 4", "Day 5"][plan.found.idx];
    return { items, label: dayName + " of " + plan.found.n + (review ? " · Review" : ""), review };
  }

  function checkKey(piece, q) { return STUDENT_ID + "|" + piece.id + "|Q" + q.number; }
  function isCheckDone(piece, q) {
    const st = PracticeLogger.getState();
    return !!(st.readingChecks && st.readingChecks[checkKey(piece, q)]);
  }

  function renderExplanationQA(piece) {
    const all = piece.cphExplanationQuestions || [];
    if (!all.length) return "";
    const plan = todaysExplanationItems(piece);
    const done = plan.items.filter(q => isCheckDone(piece, q)).length;
    const pct = plan.items.length ? Math.round((done / plan.items.length) * 100) : 0;
    return `
      <div class="expl-section">
        <div class="expl-head">
          <div>
            <h3 class="expl-title">Luther's Small Catechism with Explanation</h3>
            <div class="expl-sub">${esc(plan.label)} · ${LIGHTER_TRACK ? "A Closer Reading" : "A Closer Reading + Connections and Applications"} · ${done} of ${plan.items.length} reading checks done</div>
          </div>
        </div>
        <div class="progress-wrap" style="margin:6px 0 14px;">
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>
        ${plan.items.map(q => {
          const ui = state.qaUi[piece.id + ":" + q.number] || {};
          const complete = isCheckDone(piece, q);
          const hear = q.number + ". " + q.q + " " + q.a;
          const order = q.check.choices.map((_, i) => (i + q.number % 3) % q.check.choices.length);
          return `
          <div class="qa-card ${complete ? "done" : ""}" data-qa="${q.number}">
            <div class="qa-top">
              <span class="qa-section">${esc(q.section)}</span>
              <button class="hear-btn ${LIGHTER_TRACK ? "hear-prominent" : ""}" data-speak="${esc(hear)}">🔊 Tap to hear</button>
            </div>
            <div class="qa-q"><span class="qa-num">${q.number}.</span> ${esc(q.q)}</div>
            <div class="qa-a">${esc(q.a).replace(/\n/g, "<br>")}</div>
            <div class="qa-check">
              <div class="qa-check-prompt">${complete ? "✓ " : "🔎 "}Reading check: ${esc(q.check.prompt)}</div>
              <div class="qa-choices">
                ${order.map(ci => {
                  let cls = "";
                  if (complete && ci === q.check.correctIndex) cls = "correct";
                  else if (ui.wrong && ui.wrong.includes(ci)) cls = "wrong";
                  return `<button class="choice-btn qa-choice ${cls}" data-qa-num="${q.number}" data-qa-choice="${ci}" ${complete ? "disabled" : ""}>${esc(q.check.choices[ci])}</button>`;
                }).join("")}
              </div>
              ${complete
                ? '<div class="feedback success qa-fb">✓ Great reading! This question is complete.</div>'
                : (ui.wrong && ui.wrong.length ? '<div class="feedback warn qa-fb">Not quite — read the answer above once more and try again.</div>' : "")}
            </div>
          </div>`;
        }).join("")}
      </div>
    `;
  }

  function renderJasmineDashboard() {
    const data = CATECHISM_AND_SCRIPTURE;
    const plan = catechismDayPlan();
    const piece = plan.pieceIdx >= 0 ? data.commandments[plan.pieceIdx] : data.commandments[state.catPieceIdx];
    const todays = todaysExplanationItems(piece);
    const done = todays.items.filter(q => isCheckDone(piece, q)).length;
    const pct = todays.items.length ? Math.round((done / todays.items.length) * 100) : 0;
    return `
      <div class="section-grid jasmine-grid">
        <div class="section-card active-card">
          <div class="section-icon" style="background:var(--subj-faith-bg);color:var(--subj-faith);">✝️</div>
          <h3>Bible &amp; Catechism</h3>
          <p class="section-desc">${esc(piece.title)} · memory work for the Commandment and "What does this mean?", The Central Thought, Explanation Q&amp;A with reading checks, Psalm 23 (ESV), and the ending prayer.</p>
          <div class="progress-wrap">
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
            <div class="progress-meta"><span>${todays.items.length ? done + " of " + todays.items.length + " reading checks" : "Memory work"}</span><span>${pct}%</span></div>
          </div>
          <button class="btn btn-success" data-go="catechism">Open Bible &amp; Catechism →</button>
        </div>
      </div>
    `;
  }

  function renderLearn() {
    const dayObj = getDayObj();
    const groups = (dayObj && dayObj.todaysLessons && dayObj.todaysLessons.groups) || [];
    if (!groups.length) return `<div class="work-card"><p>No Learn mini-lessons scheduled for this day.</p><button class="btn btn-ghost" data-go="dashboard">← Back</button></div>`;

    const group = groups[state.activeLessonIndex] || groups[0];
    const topic = state.topicCache[group.topicFile];
    if (!topic || !topic.learn) return `<div class="work-card"><p>Loading lesson…</p></div>`;

    const screens = topic.learn.screens || [];
    const scrIdx = Math.min(state.activeScreenIndex, screens.length - 1);
    const scr = screens[scrIdx];
    const pct = Math.round(((scrIdx + 1) / screens.length) * 100);
    const toggles = PracticeLogger.getToggles(STUDENT_ID);
    const faith = toggles.faith && CATECHISM_AND_SCRIPTURE.faithConnections.learn[topic.subject];
    const checked = PracticeLogger.hasMonarchCheckoff(STUDENT_ID, state.selectedDate, topic.monarchLesson);

    return `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;">
        <button class="back-btn" data-go="dashboard">← Back to Dashboard</button>
        <div class="sub-tabs" style="margin:0;">
          ${groups.map((g, i) => `
            <button class="sub-tab ${i === state.activeLessonIndex ? "active" : ""}" data-open-lesson="${i}">
              ${esc(g.monarchLesson)}
            </button>
          `).join("")}
        </div>
      </div>

      <div class="work-card">
        <div class="work-card-head">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="subject-pill ${subjectClass(topic.subject)}">${esc(topic.subject)}</span>
            <span style="font-size:13.5px;color:var(--ink-muted);font-weight:600;">${esc(topic.monarchLesson)} · Screen ${scrIdx + 1} of ${screens.length}</span>
          </div>
          ${scr.tapToHear ? `<button class="hear-btn" data-speak="${esc(scr.tapToHear)}">🔊 Tap to hear</button>` : ""}
        </div>

        <div class="progress-wrap" style="margin-bottom:18px;">
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>

        ${scrIdx === 0 && topic.learn.curiosityHook ? `
          <div class="curiosity-hook">✨ ${esc(topic.learn.curiosityHook)}</div>
        ` : ""}

        <h2 class="work-title">${esc(scr.title || topic.monarchLesson)}</h2>

        ${scr.kind === "solo_flight" ? `
          <div class="feedback info" style="margin-top:0;margin-bottom:16px;">
            <strong>Solo Flight Check</strong> — One no-hint check before you open Monarch.
          </div>
          <p style="font-size:19px;font-weight:700;margin:0 0 14px;">${esc(scr.prompt)}</p>
          <input id="solo-input" class="answer-input" type="text" placeholder="Type your answer…" value="${esc(state.soloAnswerInput)}" />
          <div style="margin-top:12px;">
            <button class="btn btn-primary" id="btn-check-solo">Check Solo Flight</button>
          </div>
          ${state.soloFeedback ? `
            <div class="feedback ${state.soloFeedback.ok ? "success" : "warn"}">
              <strong>${state.soloFeedback.ok ? "✓ Ready for Monarch!" : "Good try — check the model answer:"}</strong>
              <div style="margin-top:4px;">${esc(scr.answer)}</div>
            </div>
          ` : ""}
          <label class="monarch-checkoff">
            <input type="checkbox" id="monarch-checkoff-box" ${checked ? "checked" : ""} />
            <div>
              <strong>I watched/completed this in Monarch</strong>
              <div style="font-size:13px;color:var(--ink-muted);">Simple check-off logged to the Parent Page (no extra proof question).</div>
            </div>
          </label>
        ` : `
          <div class="body-lines">
            ${(scr.body || []).map(line => `<p>${esc(line)}</p>`).join("")}
          </div>
          ${Array.isArray(scr.vocab) && scr.vocab.length ? `
            <div class="vocab-list">
              ${scr.vocab.map(v => `
                <div class="vocab-card" data-speak="${esc(v.term + '. ' + v.definition)}">
                  <div class="vocab-term"><span>${esc(v.term)}</span><span style="font-size:13px;">🔊</span></div>
                  <div class="vocab-def">${esc(v.definition)}</div>
                </div>
              `).join("")}
            </div>
          ` : ""}
          ${scr.diagram ? `
            <div class="diagram-box">
              <div class="diagram-label">Visual Guide</div>
              <div>${esc(scr.diagram.spec || JSON.stringify(scr.diagram))}</div>
            </div>
          ` : ""}
          ${scr.workedExample ? `
            <div class="worked-example">
              <div class="diagram-label" style="color:#157347;">Worked Example: ${esc(scr.workedExample.problem || "")}</div>
              <ol>
                ${(scr.workedExample.steps || []).map(st => `<li>${esc(st)}</li>`).join("")}
              </ol>
            </div>
          ` : ""}
        `}

        ${scrIdx === screens.length - 1 && faith ? `
          <div class="faith-card">
            <div class="faith-card-label">Faith Connection</div>
            <p>${esc(faith.note)} <em>${esc(faith.verse)}</em></p>
          </div>
        ` : ""}

        <div class="btn-row">
          <button class="btn btn-ghost" id="btn-prev-screen" ${scrIdx === 0 ? "disabled style='opacity:.45;cursor:not-allowed;'" : ""}>← Previous</button>
          ${scrIdx < screens.length - 1
            ? `<button class="btn btn-primary" id="btn-next-screen">Next Screen →</button>`
            : `<button class="btn btn-success" id="btn-finish-lesson">Finish Mini-Lesson ✓</button>`}
        </div>
      </div>
    `;
  }

  function renderFactItem(item, idx, uiStore) {
    const ui = (uiStore || state.factUi)[idx] || {};
    const fmt = item.format || "recall_before_choices";


    if (fmt === "tap_choice" && Array.isArray(item.choices)) {
      const order = item.choices.map((_, i) => (i + idx) % item.choices.length);
      const done = ui.tcDone;
      return `
        <p style="font-size:19px;font-weight:700;margin:0 0 8px;">${esc(item.prompt)}</p>
        <p style="font-size:13.5px;color:var(--ink-muted);margin:0 0 12px;">Tap the best answer.</p>
        <div class="choice-grid" style="grid-template-columns:1fr;">
          ${order.map(ci => {
            let cls = "";
            if (done && ci === item.correctIndex) cls = "correct";
            else if (ui.tcWrong && ui.tcWrong.includes(ci)) cls = "wrong";
            return `<button class="choice-btn ${cls}" data-tc-choice="${ci}" ${done ? "disabled" : ""}>${esc(item.choices[ci])}</button>`;
          }).join("")}
        </div>
        ${done ? `<div class="feedback success">✓ Right! That's the best answer.</div>`
          : (ui.tcWrong && ui.tcWrong.length ? `<div class="feedback warn">Not quite — think it through and tap another answer.</div>` : "")}
      `;
    }

    if (fmt === "labeling" && Array.isArray(item.labels)) {
      const opts = [...new Set(item.labels.map(l => l.label))];
      const picked = ui.labPicked || {};
      return `
        <p style="font-size:19px;font-weight:700;margin:0 0 12px;">${esc(item.prompt)}</p>
        <div style="display:grid;gap:10px;margin:12px 0;">
          ${item.labels.map((l, li) => `
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 12px;border:1.5px solid var(--border);border-radius:12px;background:var(--surface-soft);">
              <strong style="min-width:90px;">${esc(l.part)}</strong>
              ${opts.map(o => {
                let cls = picked[li] === o ? "selected" : "";
                if (ui.labChecked && picked[li] === o) cls = o === l.label ? "correct" : "wrong";
                return `<button class="choice-btn btn-sm ${cls}" data-lab-part="${li}" data-lab-opt="${esc(o)}">${esc(o)}</button>`;
              }).join("")}
            </div>
          `).join("")}
        </div>
        <button class="btn btn-primary btn-sm" id="btn-check-label">Check Labels</button>
        ${ui.labChecked ? `<div class="feedback ${ui.labCorrect ? "success" : "warn"}>${ui.labCorrect ? "✓ Every part labeled correctly!" : "Check the labels: " + esc(item.labels.map(l => l.part + " = " + l.label).join(", "))}</div>` : ""}
      `;
    }

    if (fmt === "fill_in") {
      return `
        <p style="font-size:19px;font-weight:700;margin:0 0 12px;">${esc(item.prompt)}</p>
        <input class="answer-input" id="fill-in-input" type="text" autocomplete="off" placeholder="Type one word…" value="${esc(ui.fillTyped || "")}" />
        <div style="margin-top:12px;"><button class="btn btn-primary btn-sm" id="btn-check-fill">Check</button></div>
        ${ui.fillChecked ? `<div class="feedback ${ui.fillCorrect ? "success" : "warn"}>${ui.fillCorrect ? "✓ Correct!" : "Not quite — the answer is " + esc(item.answer) + "."}</div>` : ""}
      `;
    }

    if (fmt === "true_false_fix_it") {
      return `
        <p style="font-size:19px;font-weight:700;margin:0 0 14px;">${esc(item.prompt)}</p>
        <div class="choice-grid">
          ${["True", "False"].map(opt => {
            const cls = ui.picked === opt ? (opt.toLowerCase() === String(item.answer).toLowerCase() ? "correct" : "wrong") : "";
            return `<button class="choice-btn ${cls}" data-tf="${opt}">${opt}</button>`;
          }).join("")}
        </div>
        ${ui.picked ? `
          <div class="feedback ${ui.correct ? "success" : "warn"}">
            <strong>${ui.correct ? "✓ Spot on!" : "Not quite — the answer is " + esc(item.answer) + "."}</strong>
            ${item.fix ? `<div style="margin-top:4px;"><strong>Fix it:</strong> ${esc(item.fix)}</div>` : ""}
          </div>
        ` : ""}
      `;
    }

    if (fmt === "sorting" && Array.isArray(item.items)) {
      const pickedSet = new Set(ui.selected || []);
      return `
        <p style="font-size:19px;font-weight:700;margin:0 0 12px;">${esc(item.prompt)}</p>
        <p style="font-size:13.5px;color:var(--ink-muted);margin:0 0 12px;">Tap every item that belongs, then tap Check.</p>
        <div class="choice-grid">
          ${item.items.map(it => `
            <button class="choice-btn ${pickedSet.has(it) ? "selected" : ""}" data-sort-item="${esc(it)}">${esc(it)}</button>
          `).join("")}
        </div>
        <button class="btn btn-primary btn-sm" id="btn-check-sort">Check Selection</button>
        ${ui.checked ? `
          <div class="feedback ${ui.correct ? "success" : "warn"}">
            <strong>${ui.correct ? "✓ Great sorting!" : "Check the right group:"}</strong>
            <div>${esc((item.answer || []).join(", "))}</div>
          </div>
        ` : ""}
      `;
    }

    if (fmt === "matching" && Array.isArray(item.pairs)) {
      return `
        <p style="font-size:19px;font-weight:700;margin:0 0 12px;">${esc(item.prompt)}</p>
        <div style="display:grid;gap:10px;margin:12px 0;">
          ${item.pairs.map((pair, pi) => `
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:center;">
              <div style="padding:12px 14px;background:var(--surface-soft);border:1.5px solid var(--border);border-radius:12px;font-weight:700;">${esc(pair[0])}</div>
              <select class="answer-input" style="min-height:46px;font-size:15px;" data-match-idx="${pi}">
                <option value="">Choose match…</option>
                ${item.pairs.map(p2 => `<option value="${esc(p2[1])}" ${(ui.matches && ui.matches[pi] === p2[1]) ? "selected" : ""}>${esc(p2[1])}</option>`).join("")}
              </select>
            </div>
          `).join("")}
        </div>
        <button class="btn btn-primary btn-sm" id="btn-check-match">Check Matches</button>
        ${ui.checked ? `
          <div class="feedback ${ui.correct ? "success" : "warn"}">
            ${ui.correct ? "✓ Every pair matched!" : "Check the pairs and try adjusting any mismatch."}
          </div>
        ` : ""}
      `;
    }

    if (fmt === "ordering" || fmt === "build_it") {
      const target = item.stepsInOrder || item.answer || item.items || [];
      const built = ui.built || [];
      const remaining = (item.items || target).filter(x => !built.includes(x));
      return `
        <p style="font-size:19px;font-weight:700;margin:0 0 8px;">${esc(item.prompt)}</p>
        <p style="font-size:13.5px;color:var(--ink-muted);margin:0 0 10px;">Tap each piece in the exact right order:</p>
        <div class="phrase-built">
          ${built.length ? built.map((b, bi) => `<button class="phrase-chip" data-unbuild="${bi}">${bi + 1}. ${esc(b)}</button>`).join("") : '<span style="color:var(--ink-muted);font-size:14px;">Tap pieces below to build the order…</span>'}
        </div>
        <div class="phrase-bank">
          ${remaining.map(r => `<button class="phrase-chip" data-build-add="${esc(r)}">${esc(r)}</button>`).join("")}
        </div>
        <button class="btn btn-primary btn-sm" id="btn-check-order">Check Order</button>
        ${ui.checked ? `
          <div class="feedback ${ui.correct ? "success" : "warn"}">
            <strong>${ui.correct ? "✓ Exact order!" : "Correct order:"}</strong>
            <div>${esc(target.join(" → "))}</div>
          </div>
        ` : ""}
      `;
    }

    // recall_before_choices / labeling / fill_in default
    return `
      <p style="font-size:19px;font-weight:700;margin:0 0 12px;">${esc(item.prompt)}</p>
      <p style="font-size:13.5px;color:var(--ink-muted);margin:0 0 10px;">Say or type your recall first before revealing the answer:</p>
      <input class="answer-input" id="fact-recall-input" type="text" placeholder="Type your answer (or say it aloud)…" value="${esc(ui.typed || "")}" />
      <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;">
        <button class="btn btn-primary btn-sm" id="btn-reveal-fact">Reveal Answer</button>
        ${ui.revealed ? `
          <button class="btn btn-success btn-sm" id="btn-fact-gotit">✓ Got it</button>
          <button class="btn btn-warn btn-sm" id="btn-fact-missed">Needs another pass</button>
        ` : ""}
      </div>
      ${ui.revealed ? `
        <div class="feedback info">
          <strong>Answer:</strong> ${esc(item.answer || (item.labels ? item.labels.map(l => l.part + ": " + l.label).join(" | ") : "Check diagram parts above."))}
        </div>
      ` : ""}
    `;
  }

  function renderStepByStepMath(prob) {
    const steps = prob.steps || [];
    const cur = state.psStepIdx;
    const allDone = cur >= steps.length;
    const activeStep = steps[cur];

    return `
      <div class="math-board">
        <div class="math-problem-banner">
          <span>${esc(prob.displayProblem || prob.prompt)}</span>
          ${prob.fresh ? '<span class="fresh-pill">✨ Fresh Numbers</span>' : ""}
        </div>
        <p style="margin:0 0 14px;font-size:16px;font-weight:600;color:#2c3e55;">${esc(prob.prompt)}</p>

        <div class="math-steps-list">
          ${steps.map((s, idx) => {
            const cls = idx < cur ? "done" : (idx === cur ? "current" : "locked");
            return `
              <div class="math-step-row ${cls}">
                <div class="step-num">${idx < cur ? "✓" : (idx + 1)}</div>
                <div>
                  <div class="step-label">${esc(s.step)}</div>
                  ${idx === cur && s.detail ? `<div class="step-sub">${esc(s.detail)}</div>` : ""}
                </div>
                ${idx < cur ? `<div class="step-val">${esc(s.answer)}</div>` : (idx === cur ? '<span class="status-tag warn">Current step</span>' : "")}
              </div>
            `;
          }).join("")}
        </div>

        ${!allDone && activeStep ? `
          <div class="step-input-bar">
            <input id="math-step-input" class="answer-input" type="text" placeholder="${state.psMustTypeRevealed ? ("Type " + activeStep.answer + " to continue…") : "Enter value for Step " + (cur + 1) + "…"}" />
            <button class="btn btn-primary" id="btn-check-math-step">Check Step →</button>
          </div>
        ` : `
          <div class="celebration">
            <div style="font-size:32px;">🎉</div>
            <h3>Problem Solved!</h3>
            <p style="margin:0 0 14px;color:var(--ink-muted);">
              ${state.psStepHelped
                ? "Nice persistence! Because a step needed help, a fresh look-alike with new numbers has been queued next."
                : "Every step worked cleanly on your own!"}
            </p>
            <button class="btn btn-success" id="btn-next-ps">Next Problem →</button>
          </div>
        `}

        ${state.psFeedback ? `
          <div class="feedback ${state.psFeedback.kind}">
            <strong>${esc(state.psFeedback.title)}</strong>
            <div>${esc(state.psFeedback.body)}</div>
          </div>
        ` : ""}
      </div>
    `;
  }

  function renderReview() {
    if (state.hardStopped) {
      return `
        <div class="work-card">
          <div class="celebration">
            <div style="font-size:36px;">🌿</div>
            <h3>30-Minute Cap Reached — Great Work Today!</h3>
            <p style="color:var(--ink-muted);">Any unfinished items will automatically go first tomorrow. Your progress and flagged skills have been saved to the Parent Page.</p>
            <button class="btn btn-primary" data-go="dashboard">Back to Dashboard</button>
          </div>
        </div>
      `;
    }

    const dayObj = getDayObj();
    if (!dayObj) return `<div class="work-card"><p>Daily Review starts Jan 4.</p><button class="btn btn-ghost" data-go="dashboard">← Back</button></div>`;

    const facts = dayObj.dailyReview.facts.items || [];
    const toggles = PracticeLogger.getToggles(STUDENT_ID);
    const faithReview = toggles.faith && CATECHISM_AND_SCRIPTURE.faithConnections.review;

    const isFacts = state.reviewSubSection === "facts";
    const curFact = facts[state.factIndex];
    const pct = isFacts
      ? (facts.length ? Math.round(((state.factIndex + 1) / facts.length) * 100) : 100)
      : (state.psQueue.length ? Math.round(((state.psIndex + 1) / state.psQueue.length) * 100) : 100);

    return `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;">
        <button class="back-btn" data-go="dashboard">← Back to Dashboard</button>
        <div class="sub-tabs" style="margin:0;">
          <button class="sub-tab ${isFacts ? "active" : ""}" data-review-tab="facts">Facts (${facts.length})</button>
          <button class="sub-tab ${!isFacts ? "active" : ""}" data-review-tab="problemSolving">Problem Solving (${state.psQueue.length})</button>
        </div>
      </div>

      <div class="work-card">
        ${isFacts && curFact ? `
          <div class="work-card-head">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="subject-pill ${subjectClass(curFact.subject)}">${esc(curFact.subject)}</span>
              <span style="font-size:13.5px;color:var(--ink-muted);font-weight:600;">Facts · Item ${state.factIndex + 1} of ${facts.length} · ${esc(curFact.skill || "")}</span>
            </div>
            ${curFact.tapToHear ? `<button class="hear-btn" data-speak="${esc(curFact.tapToHear)}">🔊 Tap to hear</button>` : ""}
          </div>
          <div class="progress-wrap" style="margin-bottom:18px;">
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          </div>
          ${renderFactItem(curFact, state.factIndex)}
          <div class="btn-row">
            <button class="btn btn-ghost" id="btn-prev-fact" ${state.factIndex === 0 ? "disabled style='opacity:.45;cursor:not-allowed;'" : ""}>← Previous</button>
            ${state.factIndex < facts.length - 1
              ? `<button class="btn btn-primary" id="btn-next-fact">Next Fact →</button>`
              : `<button class="btn btn-success" data-review-tab="problemSolving">Move to Problem Solving →</button>`}
          </div>
        ` : (!isFacts && state.psCurrent ? `
          <div class="work-card-head">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="subject-pill ${subjectClass(state.psCurrent.subject)}">${esc(state.psCurrent.subject)}</span>
              <span style="font-size:13.5px;color:var(--ink-muted);font-weight:600;">Problem Solving · ${state.psIndex + 1} of ${state.psQueue.length} · ${esc(state.psCurrent.skill || "")}</span>
            </div>
            ${state.psCurrent.prompt ? `<button class="hear-btn" data-speak="${esc(state.psCurrent.prompt)}">🔊 Tap to hear</button>` : ""}
          </div>
          <div class="progress-wrap" style="margin-bottom:18px;">
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          </div>
          ${state.psCurrent._kind === "step_by_step"
            ? renderStepByStepMath(state.psCurrent)
            : `

              ${renderFactItem(state.psCurrent, state.psIndex, state.psUi)}
              <div class="btn-row">
                <button class="btn btn-ghost" id="btn-prev-ps" ${state.psIndex === 0 ? "disabled style='opacity:.45;'" : ""}>← Previous</button>
                <button class="btn btn-success" id="btn-next-ps">Complete &amp; Next →</button>
              </div>
            `}
        ` : `
          <div class="celebration">
            <div style="font-size:36px;">⭐</div>
            <h3>Daily Review Complete!</h3>
            <p style="color:var(--ink-muted);">You finished today's Facts and Problem Solving review.</p>
            <button class="btn btn-primary" data-go="dashboard">Return to Dashboard</button>
          </div>
        `)}

        ${faithReview ? `
          <div class="faith-card">
            <div class="faith-card-label">Faith Connection</div>
            <p>${esc(faithReview.note)} <em>${esc(faithReview.verse)}</em></p>
          </div>
        ` : ""}
      </div>
    `;
  }

  function fadeText(text, mode) {
    if (mode === "full") return text;
    if (mode === "blank") return "Say the passage aloud from memory, then tap Full Text to check yourself.";
    const words = text.split(/\s+/);
    if (mode === "first") {
      return words.map(w => w.replace(/^([A-Za-z'"]+)(.*)$/, (_, a, b) => a[0] + "____" + b.replace(/[A-Za-z]/g, ""))).join(" ");
    }
    // blanks (every 3rd word hidden)
    return words.map((w, i) => (i % 3 === 1 && w.length > 2) ? "______" : w).join(" ");
  }

  function renderCatechism() {
    const data = CATECHISM_AND_SCRIPTURE;
    if (!state.catPieceManual) {
      const dp = catechismDayPlan();
      if (dp.pieceIdx >= 0) state.catPieceIdx = dp.pieceIdx;
    }
    const piece = data.commandments[state.catPieceIdx] || data.commandments[0];
    const shuffle = arr => arr.slice().sort((x, y) => x.length - y.length || y.localeCompare(x));
    const textPhrases = piece.textBuildPhrases || [];
    const meaningPhrases = piece.meaningBuildPhrases || [];
    const builtText = state.catBuiltTextPhrases || [];
    const builtMeaning = state.catBuiltPhrases || [];
    const remainText = shuffle(textPhrases.filter(p => !builtText.includes(p)));
    const remainMeaning = shuffle(meaningPhrases.filter(p => !builtMeaning.includes(p)));
    const mode = state.catBuildMode;
    const displayMode = (mode === "phrases" || mode === "say") ? "full" : mode;
    const cphQs = piece.cphExplanationQuestions || [];
    const ct = piece.centralThought;

    const buildPanel = (label, phrases, built, remain, addAttr, removeAttr, placeholder) => `
      <div class="mem-build-block">
        <div class="mem-block-label">${label}</div>
        <div class="phrase-built">
          ${built.length
            ? built.map((p, i) => `<button class="phrase-chip" ${removeAttr}="${i}">${esc(p)}</button>`).join("")
            : `<span style="color:var(--ink-muted);font-size:14px;">${placeholder}</span>`}
        </div>
        <div class="phrase-bank">
          ${remain.map(p => `<button class="phrase-chip" ${addAttr}="${esc(p)}">${esc(p)}</button>`).join("")}
        </div>
        ${built.length === phrases.length && phrases.length ? `
          <div class="feedback ${built.join(" ") === phrases.join(" ") ? "success" : "warn"}">
            ${built.join(" ") === phrases.join(" ") ? "✓ Word-for-word match!" : "Almost! Tap a phrase above to rearrange it."}
          </div>
        ` : ""}
      </div>
    `;

    return `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;">
        <button class="back-btn" data-go="dashboard">← Back to Dashboard</button>
        <div class="sub-tabs" style="margin:0;">
          <button class="sub-tab ${state.catTab === "catechism" ? "active" : ""}" data-cat-tab="catechism">Small Catechism</button>
          <button class="sub-tab ${state.catTab === "scripture" ? "active" : ""}" data-cat-tab="scripture">Psalm 23 (ESV)</button>
          <button class="sub-tab ${state.catTab === "prayers" ? "active" : ""}" data-cat-tab="prayers">Daily Prayers</button>
        </div>
      </div>

      ${state.catTab === "catechism" ? `
        <div class="work-card">
          <div class="work-card-head">
            <div>
              <span class="subject-pill faith">${esc(piece.part)} · ${esc(piece.weekLabel)}</span>
            </div>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <select id="cat-piece-select" class="answer-input" style="min-height:40px;width:auto;font-size:14px;padding:6px 12px;">
                ${data.commandments.map((c, i) => `<option value="${i}" ${i === state.catPieceIdx ? "selected" : ""}>${esc(c.title)}</option>`).join("")}
              </select>
              <button class="hear-btn" data-speak="${esc(piece.title + '. ' + piece.text + ' What does this mean? ' + piece.meaning)}">🔊 Tap to hear</button>
            </div>
          </div>

          <h2 class="work-title">${esc(piece.title)}</h2>

          <div class="fade-tabs">
            ${[
              ["full", "1. Full Text"],
              ["phrases", "2. Build It (Phrases)"],
              ["blanks", "3. Fill Blanks"],
              ["first", "4. First Letters"],
              ["say", "5. Say It Aloud"]
            ].map(([m, lbl]) => `
              <button class="fade-tab ${mode === m ? "active" : ""}" data-cat-mode="${m}">${lbl}</button>
            `).join("")}
          </div>

          ${mode !== "phrases" ? `
            <div class="mem-pair">
              <div class="scripture-box mem-block">
                <div class="mem-block-label">The Commandment</div>
                ${mode === "say"
                  ? '<div class="mem-say">Say the Commandment aloud from memory.</div>'
                  : `<div class="mem-commandment">${esc(fadeText(piece.text, displayMode))}</div>`}
              </div>
              <div class="scripture-box mem-block">
                <div class="mem-block-label">What does this mean?</div>
                ${mode === "say"
                  ? '<div class="mem-say">Now say Luther\'s explanation aloud from memory.</div>'
                  : `<div class="mem-meaning">${esc(fadeText(piece.meaning, displayMode))}</div>`}
              </div>
            </div>
          ` : `
            ${buildPanel("Build It · The Commandment", textPhrases, builtText, remainText, "data-cat-text-phrase", "data-cat-untext-phrase", "Tap the words below in order to build the Commandment…")}
            ${buildPanel("Build It · What does this mean?", meaningPhrases, builtMeaning, remainMeaning, "data-cat-phrase", "data-cat-unphrase", "Tap the phrases below in order to build Luther\'s explanation…")}
          `}

          ${ct ? `
            <div class="central-thought">
              <div class="cmd-prayer-head">
                <div class="central-title">${esc(ct.title)}</div>
                <button class="hear-btn" data-speak="${esc(ct.title + ". " + ct.paragraphs.map(p => p.text).join(" "))}">🔊 Tap to hear</button>
              </div>
              ${ct.paragraphs.map(p => p.core
                ? `<p class="central-core"><strong><em>${esc(p.text)}</em></strong></p>`
                : `<p>${esc(p.text)}</p>`).join("")}
            </div>
          ` : ""}

          ${piece.keyVerse ? `
            <div class="diagram-box" style="margin-top:14px;">
              <div class="diagram-label">${esc(piece.keyVerse.ref)}</div>
              <div style="font-style:italic;">"${esc(piece.keyVerse.text)}"</div>
            </div>
          ` : ""}

          ${renderExplanationQA(piece)}

          <div class="cmd-prayer">
            <div class="cmd-prayer-head">
              <div>
                <div class="faith-card-label">Prayer for ${esc(piece.title)}</div>
                <div class="cmd-psalm-hymn">${esc(piece.psalmHymn)}</div>
              </div>
              <button class="hear-btn" data-speak="${esc("Prayer: " + piece.prayer)}">🔊 Tap to hear</button>
            </div>
            <p class="cmd-prayer-text"><strong>Prayer:</strong> ${esc(piece.prayer)}</p>
          </div>

          <div class="btn-row">
            <span style="font-size:14px;color:var(--ink-muted);font-weight:600;">Say it aloud, then self-check (honor system):</span>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <button class="btn btn-success btn-sm" data-cat-self="got_it">✓ Got it</button>
              <button class="btn btn-warn btn-sm" data-cat-self="missed_some">Missed some (review again)</button>
            </div>
          </div>
        </div>
      ` : state.catTab === "scripture" ? `
        <div class="work-card">
          <div class="work-card-head">
            <span class="subject-pill faith">ESV Scripture Memory</span>
            <button class="hear-btn" data-speak="${esc(data.scriptureMemory.verses.map(v => v.text).join(' '))}">🔊 Tap to hear Psalm 23</button>
          </div>
          <h2 class="work-title">${esc(data.scriptureMemory.passageTitle)}</h2>
          <p style="margin:0 0 12px;font-size:14px;color:var(--ink-muted);">${esc(data.scriptureMemory.scheduleNote)}</p>
          <div class="fade-tabs">
            ${[
              ["full", "1. Full Text"],
              ["blanks", "2. Blanks"],
              ["first", "3. First Letters"],
              ["blank", "4. From Memory"]
            ].map(([m, lbl]) => `
              <button class="fade-tab ${state.scriptureFade === m ? "active" : ""}" data-scrip-fade="${m}">${lbl}</button>
            `).join("")}
          </div>
          <div class="scripture-box">
            ${state.scriptureFade === "blank"
              ? "<p style='margin:0;'>Recite Psalm 23 aloud from memory, then tap <strong>1. Full Text</strong> to check yourself.</p>"
              : data.scriptureMemory.verses.map(v => `
                  <p style="margin:0 0 10px;">
                    <sup style="font-weight:800;color:#855a08;margin-right:4px;">${v.v}</sup>${esc(fadeText(v.text, state.scriptureFade))}
                  </p>
                `).join("")}
            <div class="scripture-ref">Scripture quotations are from the ESV® Bible (The Holy Bible, English Standard Version®), © Crossway.</div>
          </div>
          <div class="btn-row">
            <span style="font-size:14px;color:var(--ink-muted);font-weight:600;">Honor-system self-check:</span>
            <div style="display:flex;gap:10px;">
              <button class="btn btn-success btn-sm" data-cat-self="psalm23_got_it">✓ Got it</button>
              <button class="btn btn-warn btn-sm" data-cat-self="psalm23_missed_some">Missed some</button>
            </div>
          </div>
        </div>
      ` : `
        <div class="work-card">
          <div class="work-card-head">
            <span class="subject-pill faith">Luther's Daily Prayers</span>
          </div>
          <h2 class="work-title">Morning, Evening, and Mealtime Prayers</h2>
          ${data.dailyPrayers.map(pr => `
            <div class="scripture-box" style="margin-bottom:14px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
                <strong style="font-size:17px;">${esc(pr.title)}</strong>
                <button class="hear-btn" data-speak="${esc(pr.text)}">🔊 Hear</button>
              </div>
              <p style="margin:0;font-size:16px;">${esc(pr.text)}</p>
            </div>
          `).join("")}
        </div>
      `}
    `;
  }

  function bindEvents() {
    const root = document.getElementById("app-root");
    const picker = document.getElementById("date-picker");
    if (picker) picker.addEventListener("change", e => selectDate(e.target.value));

    root.querySelectorAll("[data-go]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.view = btn.dataset.go;
        render();
      });
    });

    root.querySelectorAll("[data-open-lesson]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.activeLessonIndex = Number(btn.dataset.openLesson);
        state.activeScreenIndex = 0;
        state.soloAnswerInput = "";
        state.soloFeedback = null;
        state.view = "learn";
        render();
      });
    });

    root.querySelectorAll("[data-speak]").forEach(btn => {
      btn.addEventListener("click", () => speakText(btn.dataset.speak));
    });

    // Learn navigation
    const prevScr = document.getElementById("btn-prev-screen");
    if (prevScr) prevScr.addEventListener("click", () => { state.activeScreenIndex = Math.max(0, state.activeScreenIndex - 1); render(); });
    const nextScr = document.getElementById("btn-next-screen");
    if (nextScr) nextScr.addEventListener("click", () => { state.activeScreenIndex += 1; render(); });
    const finLes = document.getElementById("btn-finish-lesson");
    if (finLes) finLes.addEventListener("click", () => {
      const dayObj = getDayObj();
      const g = dayObj && dayObj.todaysLessons.groups[state.activeLessonIndex];
      if (g) PracticeLogger.markLessonDone(STUDENT_ID, state.selectedDate, g.topicFile);
      state.view = "dashboard";
      render();
    });

    const soloBtn = document.getElementById("btn-check-solo");
    if (soloBtn) soloBtn.addEventListener("click", () => {
      const inp = document.getElementById("solo-input");
      state.soloAnswerInput = inp ? inp.value : "";
      const dayObj = getDayObj();
      const g = dayObj.todaysLessons.groups[state.activeLessonIndex];
      const topic = state.topicCache[g.topicFile];
      const scr = topic.learn.screens[state.activeScreenIndex];
      const ok = state.soloAnswerInput.trim().length > 0 &&
        scr.answer.toLowerCase().includes(state.soloAnswerInput.trim().toLowerCase());
      state.soloFeedback = { ok };
      PracticeLogger.logEvent(STUDENT_ID, "solo_flight", { lesson: topic.monarchLesson, ok });
      render();
    });

    const checkoffBox = document.getElementById("monarch-checkoff-box");
    if (checkoffBox) checkoffBox.addEventListener("change", e => {
      const dayObj = getDayObj();
      const g = dayObj.todaysLessons.groups[state.activeLessonIndex];
      PracticeLogger.logMonarchCheckoff(STUDENT_ID, state.selectedDate, g.subject, g.monarchLesson, e.target.checked);
    });

    // Review tabs & facts
    root.querySelectorAll("[data-review-tab]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.reviewSubSection = btn.dataset.reviewTab;
        if (state.reviewSubSection === "problemSolving" && !state.psCurrent) initActivePsItem();
        render();
      });
    });

    const dayObj = getDayObj();
    const facts = (dayObj && dayObj.dailyReview && dayObj.dailyReview.facts.items) || [];
    const curFact = facts[state.factIndex];
    const psTapActive = state.view === "review" && state.reviewSubSection === "problemSolving" && state.psCurrent && state.psCurrent._kind !== "step_by_step";
    const activeItem = psTapActive ? state.psCurrent : curFact;
    const ensureFactUi = () => psTapActive
      ? (state.psUi[state.psIndex] = state.psUi[state.psIndex] || {})
      : (state.factUi[state.factIndex] = state.factUi[state.factIndex] || {});
    const markItemDone = () => { if (!psTapActive) state.factDone[state.factIndex] = true; };

    root.querySelectorAll("[data-tf]").forEach(btn => {
      btn.addEventListener("click", () => {
        const ui = ensureFactUi();
        ui.picked = btn.dataset.tf;
        ui.correct = ui.picked.toLowerCase() === String(activeItem.answer).toLowerCase();
        markItemDone();
        render();
      });
    });
    root.querySelectorAll("[data-sort-item]").forEach(btn => {
      btn.addEventListener("click", () => {
        const ui = ensureFactUi();
        ui.selected = ui.selected || [];
        const v = btn.dataset.sortItem;
        ui.selected = ui.selected.includes(v) ? ui.selected.filter(x => x !== v) : ui.selected.concat([v]);
        render();
      });
    });
    const chkSort = document.getElementById("btn-check-sort");
    if (chkSort) chkSort.addEventListener("click", () => {
      const ui = ensureFactUi();
      const a = (ui.selected || []).slice().sort().join("|");
      const b = (activeItem.answer || []).slice().sort().join("|");
      ui.checked = true;
      ui.correct = a === b;
      markItemDone();
      render();
    });
    root.querySelectorAll("[data-match-idx]").forEach(sel => {
      sel.addEventListener("change", () => {
        const ui = ensureFactUi();
        ui.matches = ui.matches || {};
        ui.matches[Number(sel.dataset.matchIdx)] = sel.value;
      });
    });
    const chkMatch = document.getElementById("btn-check-match");
    if (chkMatch) chkMatch.addEventListener("click", () => {
      const ui = ensureFactUi();
      ui.checked = true;
      ui.correct = (activeItem.pairs || []).every((p, i) => ui.matches && ui.matches[i] === p[1]);
      if (ui.correct) markItemDone();
      render();
    });
    root.querySelectorAll("[data-build-add]").forEach(btn => {
      btn.addEventListener("click", () => {
        const ui = ensureFactUi();
        ui.built = (ui.built || []).concat([btn.dataset.buildAdd]);
        render();
      });
    });
    root.querySelectorAll("[data-unbuild]").forEach(btn => {
      btn.addEventListener("click", () => {
        const ui = ensureFactUi();
        const idx = Number(btn.dataset.unbuild);
        ui.built = (ui.built || []).filter((_, i) => i !== idx);
        render();
      });
    });
    const chkOrd = document.getElementById("btn-check-order");
    if (chkOrd) chkOrd.addEventListener("click", () => {
      const ui = ensureFactUi();
      const target = activeItem.stepsInOrder || activeItem.answer || [];
      ui.checked = true;
      ui.correct = (ui.built || []).join("|") === target.join("|");
      markItemDone();
      render();
    });
    const revFact = document.getElementById("btn-reveal-fact");
    if (revFact) revFact.addEventListener("click", () => {
      const ui = ensureFactUi();
      const inp = document.getElementById("fact-recall-input");
      if (inp) ui.typed = inp.value;
      ui.revealed = true;
      render();
    });
    const gotFact = document.getElementById("btn-fact-gotit");
    if (gotFact) gotFact.addEventListener("click", () => { markItemDone(); state.factIndex = Math.min(facts.length - 1, state.factIndex + 1); render(); });
    const missFact = document.getElementById("btn-fact-missed");
    if (missFact) missFact.addEventListener("click", () => { PracticeLogger.logEvent(STUDENT_ID, "fact_repeat", { skill: activeItem.skill }); state.factIndex = Math.min(facts.length - 1, state.factIndex + 1); render(); });

    const prevF = document.getElementById("btn-prev-fact");
    root.querySelectorAll("[data-tc-choice]").forEach(btn => {
      btn.addEventListener("click", () => {
        const ui = ensureFactUi();
        const ci = Number(btn.dataset.tcChoice);
        if (ci === activeItem.correctIndex) { ui.tcDone = true; ui.tcWrong = []; markItemDone(); }
        else { ui.tcWrong = ui.tcWrong || []; if (!ui.tcWrong.includes(ci)) ui.tcWrong.push(ci); }
        render();
      });
    });
    root.querySelectorAll("[data-lab-part]").forEach(btn => {
      btn.addEventListener("click", () => {
        const ui = ensureFactUi();
        ui.labPicked = ui.labPicked || {};
        ui.labPicked[Number(btn.dataset.labPart)] = btn.dataset.labOpt;
        ui.labChecked = false;
        render();
      });
    });
    const chkLab = document.getElementById("btn-check-label");
    if (chkLab) chkLab.addEventListener("click", () => {
      const ui = ensureFactUi();
      ui.labChecked = true;
      ui.labCorrect = (activeItem.labels || []).every((l, i) => ui.labPicked && ui.labPicked[i] === l.label);
      if (ui.labCorrect) markItemDone();
      render();
    });
    const chkFill = document.getElementById("btn-check-fill");
    if (chkFill) chkFill.addEventListener("click", () => {
      const ui = ensureFactUi();
      const inp = document.getElementById("fill-in-input");
      ui.fillTyped = inp ? inp.value : "";
      const norm = v => String(v || "").trim().toLowerCase().replace(/[^a-z0-9'-]/g, "");
      ui.fillChecked = true;
      ui.fillCorrect = norm(ui.fillTyped) === norm(activeItem.answer);
      if (ui.fillCorrect) markItemDone();
      render();
    });
    if (prevF) prevF.addEventListener("click", () => { state.factIndex = Math.max(0, state.factIndex - 1); render(); });
    const nextF = document.getElementById("btn-next-fact");
    if (nextF) nextF.addEventListener("click", () => { state.factIndex = Math.min(facts.length - 1, state.factIndex + 1); render(); });

    // Step-by-step math checker (strict 1st-miss hint, 2nd-miss reveal & type-to-continue, carry right value, fresh look-alike)
    const chkMath = document.getElementById("btn-check-math-step");
    if (chkMath) chkMath.addEventListener("click", () => {
      const inp = document.getElementById("math-step-input");
      const val = inp ? inp.value : "";
      const prob = state.psCurrent;
      const step = prob.steps[state.psStepIdx];
      const ok = MathEngine.checkStepAnswer(val, step);
      if (ok) {
        state.psStepIdx += 1;
        state.psStepTries = 0;
        state.psMustTypeRevealed = false;
        state.psFeedback = { kind: "success", title: "✓ Step complete!", body: "That right value (" + step.answer + ") carries into the next step." };
        if (state.psStepIdx >= prob.steps.length && state.psStepHelped) {
          // Queue a fresh look-alike with brand-new numbers right after this item
          state.psQueue.splice(state.psIndex + 1, 0, Object.assign({}, prob._raw, { _isLookAlike: true }));
        }
      } else {
        state.psStepTries += 1;
        if (step.basicFact) {
          PracticeLogger.logFactSlip(STUDENT_ID, step.basicFact.prompt, step.basicFact.expected);
        }
        if (state.psStepTries === 1) {
          state.psFeedback = { kind: "warn", title: "Hint (Try 1 of 2)", body: step.hint || "Check this step carefully and try again." };
        } else {
          state.psStepHelped = true;
          state.psMustTypeRevealed = true;
          PracticeLogger.logExtraHelpStep(STUDENT_ID, state.selectedDate, prob.subject, prob.skill, step.step, state.psStepTries);
          state.psFeedback = {
            kind: "info",
            title: "Right value for this step: " + step.answer,
            body: (step.reasonIfShown || "") + " Type " + step.answer + " in the box to carry the right value forward."
          };
        }
      }
      render();
    });

    const nextPs = document.getElementById("btn-next-ps");
    if (nextPs) nextPs.addEventListener("click", () => {
      state.psDoneCount += 1;
      state.psIndex += 1;
      initActivePsItem();
      render();
    });
    const prevPs = document.getElementById("btn-prev-ps");
    if (prevPs) prevPs.addEventListener("click", () => {
      state.psIndex = Math.max(0, state.psIndex - 1);
      initActivePsItem();
      render();
    });

    // Bible & Catechism events
    root.querySelectorAll("[data-cat-tab]").forEach(b => b.addEventListener("click", () => { state.catTab = b.dataset.catTab; render(); }));
    const catSel = document.getElementById("cat-piece-select");
    if (catSel) catSel.addEventListener("change", e => { state.catPieceIdx = Number(e.target.value); state.catPieceManual = true; state.catBuiltPhrases = []; state.catBuiltTextPhrases = []; render(); });
    root.querySelectorAll("[data-cat-mode]").forEach(b => b.addEventListener("click", () => { state.catBuildMode = b.dataset.catMode; state.catBuiltPhrases = []; state.catBuiltTextPhrases = []; render(); }));
    root.querySelectorAll("[data-cat-phrase]").forEach(b => b.addEventListener("click", () => { state.catBuiltPhrases.push(b.dataset.catPhrase); render(); }));
    root.querySelectorAll("[data-cat-text-phrase]").forEach(b => b.addEventListener("click", () => { state.catBuiltTextPhrases = (state.catBuiltTextPhrases || []).concat([b.dataset.catTextPhrase]); render(); }));
    root.querySelectorAll("[data-cat-untext-phrase]").forEach(b => b.addEventListener("click", () => { (state.catBuiltTextPhrases || []).splice(Number(b.dataset.catUntextPhrase), 1); render(); }));
    root.querySelectorAll("[data-cat-unphrase]").forEach(b => b.addEventListener("click", () => { state.catBuiltPhrases.splice(Number(b.dataset.catUnphrase), 1); render(); }));
    root.querySelectorAll("[data-reveal-cq]").forEach(b => b.addEventListener("click", () => {
      const piece = CATECHISM_AND_SCRIPTURE.commandments[state.catPieceIdx];
      const k = piece.id + ":" + b.dataset.revealCq;
      state.catQRevealed[k] = !state.catQRevealed[k];
      render();
    }));
    root.querySelectorAll("[data-qa-choice]").forEach(b => b.addEventListener("click", () => {
      const piece = CATECHISM_AND_SCRIPTURE.commandments[state.catPieceIdx];
      const num = Number(b.dataset.qaNum);
      const q = (piece.cphExplanationQuestions || []).find(x => x.number === num);
      if (!q) return;
      const ci = Number(b.dataset.qaChoice);
      const k = piece.id + ":" + num;
      const ui = state.qaUi[k] = state.qaUi[k] || { wrong: [] };
      if (ci === q.check.correctIndex) {
        PracticeLogger.markReadingCheck(STUDENT_ID, checkKey(piece, q));
        ui.wrong = [];
      } else if (!ui.wrong.includes(ci)) {
        ui.wrong.push(ci);
      }
      render();
    }));
    root.querySelectorAll("[data-scrip-fade]").forEach(b => b.addEventListener("click", () => { state.scriptureFade = b.dataset.scripFade; render(); }));
    root.querySelectorAll("[data-cat-self]").forEach(b => b.addEventListener("click", () => {
      const piece = CATECHISM_AND_SCRIPTURE.commandments[state.catPieceIdx];
      PracticeLogger.logCatechismResult(STUDENT_ID, piece.id, b.dataset.catSelf);
      alert("Saved to Parent Page (" + b.dataset.catSelf.replace(/_/g, " ") + ").");
    }));
  }

  function render() {
    const root = document.getElementById("app-root");
    let body = "";
    if (CATECHISM_ONLY && (state.view === "learn" || state.view === "review")) state.view = "dashboard";
    if (state.view === "learn") body = renderLearn();
    else if (state.view === "review") body = renderReview();
    else if (state.view === "catechism") body = renderCatechism();
    else body = renderDashboard();

    root.innerHTML = renderTopBar() + body;
    bindEvents();
    updateOvertimeBanner();
  }

  async function boot() {
    try {
      await loadSchedule();
      await selectDate(INITIAL_DATE);
      if (params.get("reviewTab")) {
        state.reviewSubSection = params.get("reviewTab");
        initActivePsItem();
        render();
      }
      startSessionClock();
    } catch (err) {
      document.getElementById("app-root").innerHTML = '<div class="work-card"><h2>Could not load practice data</h2><p>' + esc(err) + '</p></div>';
    }
  }

  boot();
})();
