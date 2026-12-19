/* Coy Family Homeschool Site — Parent Page Controller  */
(function () {
  const KIDS = [
    { id: "isaiah",  name: "Isaiah",  grade: "7th Grade", initial: "I" },
    { id: "jordyn",  name: "Jordyn",  grade: "9th Grade", initial: "J" },
    { id: "madison", name: "Madison", grade: "4th Grade", initial: "M" },
    { id: "silas",   name: "Silas",   grade: "5th Grade", initial: "S" },
    { id: "jasmine", name: "Jasmine", grade: "Bible & Catechism", initial: "J", catechismOnly: true }
  ];

  const pState = {
    activeKid: "isaiah",
    readiness: {},
    schedules: {}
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

  async function loadAll() {
    await Promise.all(KIDS.map(async k => {
      if (k.catechismOnly) { pState.readiness[k.id] = { topics: [] }; pState.schedules[k.id] = { days: [] }; return; }
      const [rm, sc] = await Promise.all([
        fetch("data/parent/" + k.id + "-readiness-map.json").then(r => r.json()),
        fetch("data/topics/" + k.id + "/schedule.json").then(r => r.json())
      ]);
      pState.readiness[k.id] = rm;
      pState.schedules[k.id] = sc;
    }));
  }

  function catechismStatusHtml(kid) {
    const data = window.CATECHISM_AND_SCRIPTURE;
    const log = PracticeLogger.getState();
    const checks = log.readingChecks || {};
    const lighter = kid.id === "madison" || kid.id === "silas";
    return ["cmd-1", "cmd-2"].map(cid => {
      const piece = data.commandments.find(c => c.id === cid);
      const all = piece.cphExplanationQuestions || [];
      const track = lighter ? all.filter(q => (piece.lighterTrackQuestions || []).includes(q.number)) : all;
      const done = track.filter(q => checks[kid.id + "|" + cid + "|Q" + q.number]).length;
      const pct = track.length ? Math.round(done / track.length * 100) : 0;
      return `
        <div class="readiness-item">
          <strong>${esc(piece.title)} · ${lighter ? "Lighter bite (A Closer Reading)" : "Full track"}</strong>
          <div>Explanation Q${track[0].number}–Q${track[track.length - 1].number} · reading checks: ${done} of ${track.length}</div>
          <div class="progress-track" style="margin-top:6px;"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>`;
    }).join("");
  }

  function renderKidPanel(kid) {
    if (kid.catechismOnly) {
      const tog = PracticeLogger.getToggles(kid.id);
      const log = PracticeLogger.getState();
      const selfChecks = (log.catechismProgress && log.catechismProgress[kid.id]) || {};
      return `
        <div class="parent-grid">
          <div class="parent-card">
            <h3>Bible &amp; Catechism Status (Jasmine)</h3>
            <p style="font-size:13px;color:var(--ink-muted);margin:0 0 12px;">Jasmine's Phase 1 page is Bible &amp; Catechism only — no Monarch Learn or Daily Review.</p>
            ${catechismStatusHtml(kid)}
            <h4 style="margin:14px 0 6px;font-size:14px;">Say-aloud self-checks</h4>
            ${Object.keys(selfChecks).length ? Object.entries(selfChecks).map(([k, v]) => `<div style="font-size:13.5px;">${esc(k)}: ${esc(String(v.result).replace(/_/g, " "))}</div>`).join("") : '<p style="font-size:13.5px;color:var(--ink-muted);margin:0;">No self-checks recorded yet.</p>'}
          </div>
          <div class="parent-card">
            <h3>Per-Student Toggles (Jasmine)</h3>
            <div class="toggle-row">
              <span>Bible &amp; Catechism</span>
              <label class="switch">
                <input type="checkbox" data-toggle-kid="jasmine" data-toggle-key="catechism" ${tog.catechism ? "checked" : ""} />
                <span class="slider"></span>
              </label>
            </div>
            <div class="toggle-row">
              <span>Catechism weekly pace</span>
              <select data-pace-kid="jasmine" style="padding:5px 10px;border-radius:8px;border:1.5px solid var(--border);font-weight:700;">
                <option value="1" ${tog.catPace === 1 ? "selected" : ""}>1 piece / week</option>
                <option value="2" ${tog.catPace === 2 ? "selected" : ""}>2 pieces / week</option>
                <option value="3" ${tog.catPace === 3 ? "selected" : ""}>3 pieces / week</option>
              </select>
            </div>
          </div>
        </div>
      `;
    }
    const rm = pState.readiness[kid.id] || { topics: [] };
    const sc = pState.schedules[kid.id] || { days: [] };
    const log = PracticeLogger.getState();
    const tog = PracticeLogger.getToggles(kid.id);

    const kidCheckoffs = (log.checkoffs || []).filter(c => c.student === kid.id);
    const kidExtraHelp = (log.extraHelpFlags || []).filter(s => s.student === kid.id);
    const kidFacts = (log.factSlips || []).filter(f => f.student === kid.id);

    // Subject counts from Jan 4–8 schedule
    const subjCounts = {};
    (sc.days || []).slice(0, 5).forEach(d => {
      ((d.todaysLessons && d.todaysLessons.groups) || []).forEach(g => {
        subjCounts[g.subject] = (subjCounts[g.subject] || 0) + 1;
      });
    });

    const missedTopics = (rm.topics || []).filter(t => t.missedSkill);

    return `
      <div class="parent-grid">
        <div class="parent-card">
          <h3>Per-Student Toggles (${kid.name})</h3>
          <p style="font-size:13px;color:var(--ink-muted);margin:0 0 12px;">Changes apply immediately to ${kid.name}'s page (saved on this device).</p>
          ${[
            ["learn", "Today's Lessons (Learn overlay)"],
            ["review", "Daily Review (Facts + Problem Solving)"],
            ["catechism", "Bible & Catechism"],
            ["faith", "Short Faith connections (max 1/section)"]
          ].map(([k, lbl]) => `
            <div class="toggle-row">
              <span>${lbl}</span>
              <label class="switch">
                <input type="checkbox" data-toggle-kid="${kid.id}" data-toggle-key="${k}" ${tog[k] ? "checked" : ""} />
                <span class="slider"></span>
              </label>
            </div>
          `).join("")}
          <div class="toggle-row">
            <span>Catechism weekly pace</span>
            <select data-pace-kid="${kid.id}" style="padding:5px 10px;border-radius:8px;border:1.5px solid var(--border);font-weight:700;">
              <option value="1" ${tog.catPace === 1 ? "selected" : ""}>1 piece / week</option>
              <option value="2" ${tog.catPace === 2 ? "selected" : ""}>2 pieces / week</option>
              <option value="3" ${tog.catPace === 3 ? "selected" : ""}>3 pieces / week</option>
            </select>
          </div>
        </div>

        <div class="parent-card">
          <h3>Subject Breakdown &amp; Session Status</h3>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
            ${Object.entries(subjCounts).map(([subj, cnt]) => `
              <span class="subject-pill ${subjectClass(subj)}">${esc(subj)}: ${cnt} lessons (Jan 4–8)</span>
            `).join("")}
          </div>

          <h4 style="margin:12px 0 6px;font-size:14px;">Overtime &amp; Extra-Help Flags</h4>
          ${kidExtraHelp.length ? kidExtraHelp.slice(-4).map(s => `
            <div class="readiness-item" style="border-color:#f2b8b8;background:#fff5f5;">
              <strong>${esc(s.skill)}</strong>
              <span>Step missed: ${esc(s.stepName)} (${s.tries} tries) · ${esc(s.date)}</span>
            </div>
          `).join("") : (missedTopics.length ? missedTopics.map(m => `
            <div class="readiness-item" style="border-color:#ebd099;background:#fffaf0;">
              <strong>Carried Missed Skill: ${esc(m.missedSkill.skill)}</strong>
              <span>Logged ${esc(m.missedSkill.date)} — weighted first in Daily Review.</span>
            </div>
          `).join("") : '<p style="font-size:13.5px;color:var(--ink-muted);margin:0;">No extra-help steps or overtime flags yet.</p>')}

          ${kidFacts.length ? `
            <div style="margin-top:10px;font-size:13px;color:var(--ink-muted);">
              <strong>Basic-fact slips routed to Facts:</strong> ${kidFacts.slice(-3).map(f => esc(f.factPrompt)).join(", ")}
            </div>
          ` : ""}

          <h4 style="margin:14px 0 6px;font-size:14px;">Catechism Explanation Reading Checks</h4>
          ${catechismStatusHtml(kid)}

          <h4 style="margin:14px 0 6px;font-size:14px;">Monarch Media Check-Offs</h4>
          ${kidCheckoffs.length ? kidCheckoffs.map(c => `
            <div style="font-size:13.5px;margin-bottom:4px;">✓ <strong>${esc(c.lessonTitle)}</strong> (${esc(c.subject)} · ${esc(c.date)})</div>
          `).join("") : '<p style="font-size:13.5px;color:var(--ink-muted);margin:0;">No Monarch check-offs recorded yet — check-offs appear here when the student taps "I watched/completed this in Monarch".</p>'}
        </div>
      </div>

      <div class="parent-card" style="margin-bottom:20px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <h3 style="margin:0;">Parent-Only Readiness Map — ${kid.name} (Jan 4–15)</h3>
          <span class="status-tag ok">Hidden from kids (never names quizzes/tests)</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:12px;">
          ${(rm.topics || []).map(t => `
            <div class="readiness-item">
              <strong>${esc(t.topic.replace(/-/g, " "))}</strong>
              <div style="color:#1f54bd;font-weight:600;margin-bottom:4px;">Feeds: ${esc((t.feeds || []).join(" · "))}</div>
              <div style="color:var(--ink-muted);"><strong>Skills:</strong> ${esc((t.skills || []).join(", "))}</div>
              ${t.readinessSignals && t.readinessSignals.length ? `<div style="color:#126642;margin-top:3px;"><strong>Watch for:</strong> ${esc(t.readinessSignals.join("; "))}</div>` : ""}
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  function render() {
    const root = document.getElementById("parent-root");
    const active = KIDS.find(k => k.id === pState.activeKid) || KIDS[0];
    root.innerHTML = `
      <div class="topbar">
        <div class="brand-row">
          <a class="back-btn" href="index.html">← Home</a>
          <div class="student-badge">
            <div class="avatar parent">P</div>
            <div>
              <h1 class="student-title">Parent Page</h1>
              <p class="student-sub">Readiness Maps · Overtime &amp; Extra-Help Flags · Monarch Check-Offs · Per-Student Toggles</p>
            </div>
          </div>
        </div>
      </div>

      <div class="parent-card" style="margin-bottom:18px;background:#fdfaf1;border-color:#ead9a7;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
          <div>
            <strong style="font-size:16px;color:#7a5108;">✝️ Family Devotions This Week (Dec 21–25 Launch)</strong>
            <div style="font-size:14px;color:#5a4319;margin-top:3px;">
              <strong>Catechism:</strong> 1st &amp; 2nd Commandments (2 pieces/week) · <strong>Prayers:</strong> Luther's Morning, Evening &amp; Meal Prayers · <strong>Scripture:</strong> Psalm 23:1–3 (ESV)
            </div>
          </div>
          <span class="status-tag ok">✓ Commandments 1–4 ending prayers added from Jeff's 2017 CPH screenshots</span>
          <span class="status-tag warn">✓ 2017 CPH “with Explanation” Q24–47 (Commandments 1–2) added · Commandments 3–4 Q&amp;A ready to drop in once supplied</span>
        </div>
      </div>

      <div class="sub-tabs">
        ${KIDS.map(k => `
          <button class="sub-tab ${k.id === pState.activeKid ? "active" : ""}" data-select-kid="${k.id}">
            ${k.name} (${k.grade})
          </button>
        `).join("")}
      </div>

      ${renderKidPanel(active)}
    `;

    root.querySelectorAll("[data-select-kid]").forEach(b => {
      b.addEventListener("click", () => { pState.activeKid = b.dataset.selectKid; render(); });
    });
    root.querySelectorAll("[data-toggle-kid]").forEach(chk => {
      chk.addEventListener("change", () => {
        PracticeLogger.setToggle(chk.dataset.toggleKid, chk.dataset.toggleKey, chk.checked);
      });
    });
    root.querySelectorAll("[data-pace-kid]").forEach(sel => {
      sel.addEventListener("change", () => {
        PracticeLogger.setToggle(sel.dataset.paceKid, "catPace", Number(sel.value));
      });
    });
  }

  loadAll().then(render).catch(err => {
    document.getElementById("parent-root").innerHTML = '<div class="work-card"><h2>Error loading Parent Page</h2><p>' + esc(err) + '</p></div>';
  });
})();
