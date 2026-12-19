/* Client-side progress logger: posts to Google Apps Script when configured,
   and seamlessly stores everything in localStorage during preview & offline use. */
(function (global) {
  const STORAGE_KEY = "coy_practice_site_v1";
  const CONFIG = global.PRACTICE_CONFIG || {
    appsScriptUrl: "", // Paste deployed Google Apps Script Web App URL before publishing
    mode: "preview"
  };

  function defaultState() {
    return {
      toggles: {
        isaiah:  { learn: true, review: true, catechism: true, faith: true, catPace: 2 },
        jordyn:  { learn: true, review: true, catechism: true, faith: true, catPace: 2 },
        madison: { learn: true, review: true, catechism: true, faith: true, catPace: 2 },
        silas:   { learn: true, review: true, catechism: true, faith: true, catPace: 2 },
        jasmine: { learn: false, review: false, catechism: true, faith: true, catPace: 2 }
      },
      readingChecks: {},
      sessions: {},
      events: [],
      checkoffs: [],
      extraHelpFlags: [],
      factSlips: [],
      completedLessons: {},
      catechismProgress: {}
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed);
    } catch (_) {
      return defaultState();
    }
  }

  function save(state) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  async function postToSheet(payload) {
    if (!CONFIG.appsScriptUrl) return { ok: true, localOnly: true };
    try {
      await fetch(CONFIG.appsScriptUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      return { ok: true };
    } catch (err) {
      return { ok: false, error: String(err) };
    }
  }

  const PracticeLogger = {
    getState: load,

    getToggles(student) {
      const st = load();
      return (st.toggles && st.toggles[student]) || { learn: true, review: true, catechism: true, faith: true, catPace: 2 };
    },

    setToggle(student, key, value) {
      const st = load();
      if (!st.toggles[student]) st.toggles[student] = { learn: true, review: true, catechism: true, faith: true, catPace: 2 };
      st.toggles[student][key] = value;
      save(st);
      postToSheet({ type: "parent_toggle", student, key, value, ts: new Date().toISOString() });
      return st.toggles[student];
    },

    logEvent(student, eventType, details) {
      const st = load();
      const entry = Object.assign({
        student,
        type: eventType,
        ts: new Date().toISOString()
      }, details || {});
      st.events.push(entry);
      if (st.events.length > 400) st.events = st.events.slice(-400);
      save(st);
      postToSheet(entry);
      return entry;
    },

    logSubjectTime(student, date, subject, seconds) {
      const st = load();
      const k = student + ":" + date;
      if (!st.sessions[k]) st.sessions[k] = { student, date, totalSec: 0, overtime: false, bySubject: {} };
      st.sessions[k].totalSec += seconds;
      st.sessions[k].bySubject[subject] = (st.sessions[k].bySubject[subject] || 0) + seconds;
      save(st);
    },

    logOvertime(student, date, activeSkill) {
      const st = load();
      const k = student + ":" + date;
      if (!st.sessions[k]) st.sessions[k] = { student, date, totalSec: 1200, overtime: true, bySubject: {} };
      st.sessions[k].overtime = true;
      st.sessions[k].overtimeSkill = activeSkill || "";
      save(st);
      this.logEvent(student, "overtime", { date, skill: activeSkill || "" });
    },

    logExtraHelpStep(student, date, subject, skill, stepName, tries) {
      const st = load();
      const item = { student, date, subject, skill, stepName, tries, ts: new Date().toISOString() };
      st.extraHelpFlags.push(item);
      if (st.extraHelpFlags.length > 100) st.extraHelpFlags = st.extraHelpFlags.slice(-100);
      save(st);
      postToSheet(Object.assign({ type: "extra_help_step" }, item));
    },

    logFactSlip(student, factPrompt, expected) {
      const st = load();
      const item = { student, factPrompt, expected, ts: new Date().toISOString() };
      st.factSlips.push(item);
      save(st);
      postToSheet(Object.assign({ type: "basic_fact_slip" }, item));
    },

    logMonarchCheckoff(student, date, subject, lessonTitle, checked) {
      const st = load();
      const id = student + "|" + date + "|" + lessonTitle;
      st.checkoffs = st.checkoffs.filter(c => c.id !== id);
      if (checked) {
        st.checkoffs.push({ id, student, date, subject, lessonTitle, ts: new Date().toISOString() });
      }
      save(st);
      postToSheet({ type: "monarch_checkoff", student, date, subject, lessonTitle, checked, ts: new Date().toISOString() });
    },

    hasMonarchCheckoff(student, date, lessonTitle) {
      const st = load();
      const id = student + "|" + date + "|" + lessonTitle;
      return st.checkoffs.some(c => c.id === id);
    },

    markLessonDone(student, date, slug) {
      const st = load();
      const k = student + ":" + date;
      if (!st.completedLessons[k]) st.completedLessons[k] = [];
      if (!st.completedLessons[k].includes(slug)) st.completedLessons[k].push(slug);
      save(st);
      postToSheet({ type: "lesson_done", student, date, slug, ts: new Date().toISOString() });
    },

    getCompletedLessons(student, date) {
      const st = load();
      return st.completedLessons[student + ":" + date] || [];
    },

    markReadingCheck(student, key) {
      const st = load();
      if (!st.readingChecks) st.readingChecks = {};
      st.readingChecks[key] = { ts: new Date().toISOString() };
      save(st);
      postToSheet({ type: "catechism_reading_check", student, key, ts: new Date().toISOString() });
    },

    logCatechismResult(student, pieceId, result) {
      const st = load();
      if (!st.catechismProgress[student]) st.catechismProgress[student] = {};
      st.catechismProgress[student][pieceId] = { result, ts: new Date().toISOString() };
      save(st);
      postToSheet({ type: "catechism_check", student, pieceId, result, ts: new Date().toISOString() });
    }
  };

  global.PracticeLogger = PracticeLogger;
})(window);
