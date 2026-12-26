/* =====================================================================
 * CCNA 200-301 Exam Studio — Lightweight Static Engine (Zero Dependencies)
 * Works seamlessly on GitHub Pages, localhost, and direct file:// open
 * ===================================================================== */
(function () {
  "use strict";

  const STORAGE_KEY = "ccna_studio_state_v1";
  const META = window.CCNA_META;
  const STATIC_BANK = Array.isArray(window.CCNA_QUESTIONS) ? window.CCNA_QUESTIONS : [];
  const FLASHCARDS = Array.isArray(window.CCNA_FLASHCARDS) ? window.CCNA_FLASHCARDS : [];
  const GENERATOR = window.CCNAGenerator;

  const TYPE_LABELS = {
    single: "Single Choice",
    multi: "Multi-Select",
    cli: "CLI / Written",
    matching: "Matching",
    ordering: "Ordering",
    truefalse: "True / False"
  };

  const LETTERS = ["A", "B", "C", "D", "E", "F"];

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Safe inline markdown renderer for **bold** and `code`
  function fmtText(raw) {
    let s = escapeHtml(raw);
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\n/g, "<br>");
    return s;
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.floor(sec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function domainById(id) {
    return META.domains.find((d) => d.id === id) || META.domains[0];
  }

  function defaultState() {
    return {
      theme: "light",
      fontSize: "md",  // sm | md | lg
      showDetails: true, // Enable / Disable "Why Correct / Why Wrong" details across exams
      stats: {},       // { qId: { attempts, correct, lastResult, lastSeen, domain, subtopic } }
      bookmarks: {},   // { qId: true }
      notes: {},       // { qId: "note text" }
      seenOrder: [],   // recent static question IDs (oldest -> newest)
      history: [],     // past test reports
      inProgress: null,// active session snapshot
      dailyGoal: 20,   // questions per day goal
      dailyLog: {},    // { "YYYY-MM-DD": answeredCount }
      streak: { current: 0, best: 0, lastDate: null },
      targetExamDate: null,
      fcProgress: {}   // { fcId: "again" | "hard" | "good" }
    };
  }

  function todayKey(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function recordDailyProgress() {
    const tk = todayKey();
    state.dailyLog = state.dailyLog || {};
    state.dailyLog[tk] = (state.dailyLog[tk] || 0) + 1;
    state.streak = state.streak || { current: 0, best: 0, lastDate: null };
    if (state.streak.lastDate !== tk) {
      const yk = todayKey(-1);
      state.streak.current = state.streak.lastDate === yk ? state.streak.current + 1 : 1;
      state.streak.lastDate = tk;
      if (state.streak.current > (state.streak.best || 0)) state.streak.best = state.streak.current;
    }
  }

  function getActiveStreak() {
    const st = state.streak || { current: 0, best: 0, lastDate: null };
    if (st.lastDate === todayKey() || st.lastDate === todayKey(-1)) return st.current || 0;
    return 0;
  }

  function getDaysUntilExam() {
    if (!state.targetExamDate) return null;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const tgt = new Date(state.targetExamDate + "T00:00:00");
    if (Number.isNaN(tgt.getTime())) return null;
    return Math.ceil((tgt - now) / 86400000);
  }

  function copyText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => showToast("Copied to clipboard!")).catch(() => showToast("Copy failed"));
    } else {
      showToast("Copy unavailable in this browser");
    }
  }

  function speakText(txt) {
    if (!("speechSynthesis" in window)) {
      showToast("Text-to-speech not supported in this browser");
      return;
    }
    window.speechSynthesis.cancel();
    const clean = String(txt || "").replace(/[`*_#]/g, "");
    const u = new SpeechSynthesisUtterance(clean);
    u.rate = 1.02;
    window.speechSynthesis.speak(u);
    showToast("Reading question aloud...");
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed || {});
    } catch {
      return defaultState();
    }
  }

  let state = loadState();
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  }

  // Runtime UI state
  let currentView = "dashboard";
  let session = null;          // Active exam/practice session
  let lastReport = null;       // Completed report being reviewed
  let reviewFilter = "all";
  let timerHandle = null;
  let expandedWhy = {};        // { "qKey:optId": true }
  let expandedWrongEx = {};    // { "qKey:idx": true }
  let hintShown = {};          // { qKey: true }
  let eliminatedOpts = {};     // { "qKey:optId": true } — Pearson VUE strike-through
  let sessionPaused = false;
  let focusMode = false;
  let activeMatchLeft = null;  // For click-to-pair matching
  let toastTimer = null;

  // Flashcards UI state
  let fcState = {
    domain: "all",
    onlyReview: false,
    deck: [],
    index: 0,
    flipped: false
  };

  // Test Builder filter state
  let builder = {
    mode: "practice",          // practice | exam | drill
    domains: [],               // empty = all
    subtopics: [],             // empty = all
    types: [],                 // empty = all
    difficulties: [],          // empty = all
    status: "all",             // all | unanswered | incorrect | correct | bookmarked
    count: 15,                 // number or "all"
    smartFresh: true,
    includeDynamic: true,
    dynamicRatio: 50,          // % fresh procedurally generated questions every test!
    shuffleQuestions: true,
    shuffleOptions: true,
    showDetails: true,
    timed: false,
    durationMin: 20
  };

  // Question Bank Explorer filter state
  let bankFilters = {
    search: "",
    domain: "all",
    type: "all",
    difficulty: "all",
    status: "all",
    expandedId: null,
    dynamicSample: null
  };

  const mainEl = document.getElementById("main-content");
  const modalRoot = document.getElementById("modal-root");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("hidden"), 2500);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    document.getElementById("theme-icon").textContent = theme === "dark" ? "☀️" : "🌙";
    state.theme = theme;
    saveState();
  }

  function stopTimer() {
    if (timerHandle) {
      clearInterval(timerHandle);
      timerHandle = null;
    }
  }

  function startTimerIfNeeded() {
    stopTimer();
    if (!session || session.finished || !session.timed) return;
    timerHandle = setInterval(() => {
      if (!session || session.finished) { stopTimer(); return; }
      if (sessionPaused) return;
      session.remainingSec = Math.max(0, session.remainingSec - 1);
      session.elapsedSec = (session.elapsedSec || 0) + 1;
      const pill = document.getElementById("exam-timer");
      if (pill) {
        pill.textContent = "⏱ " + formatDuration(session.remainingSec);
        pill.classList.toggle("warning", session.remainingSec <= 120);
      }
      if (session.remainingSec <= 0) {
        stopTimer();
        showToast("Time is up! Submitting exam...");
        finishSession();
      }
    }, 1000);
  }

  // Clone question & optionally shuffle options / matching right column / ordering items
  function prepareQuestion(rawQ, idx, shuffleOpts) {
    const q = JSON.parse(JSON.stringify(rawQ));
    q._key = `${q.id}_${idx}`;

    if ((q.type === "single" || q.type === "multi") && shuffleOpts && Array.isArray(q.options)) {
      const tagged = q.options.map((o) => ({
        text: o.text,
        why: o.why,
        isCorrect: q.correct.includes(o.id)
      }));
      const sh = shuffle(tagged);
      q.options = sh.map((item, i) => ({ id: LETTERS[i], text: item.text, why: item.why }));
      q.correct = sh.map((item, i) => (item.isCorrect ? LETTERS[i] : null)).filter(Boolean);
    }

    if (q.type === "matching" && Array.isArray(q.pairs)) {
      q._leftOrder = q.pairs.map((p, i) => i);
      q._rightOrder = shuffle(q.pairs.map((p, i) => i));
    }

    if (q.type === "ordering" && Array.isArray(q.items)) {
      let ord = q.items.map((_, i) => i);
      // Guarantee initial shuffle differs from correct order when length > 1
      if (ord.length > 1) {
        let tries = 0;
        do {
          ord = shuffle(ord);
          tries++;
        } while (ord.every((v, i) => v === i) && tries < 10);
      }
      q._initialOrder = ord;
    }

    return q;
  }

  // Grading helpers
  function normalizeCli(val) {
    return String(val || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");
  }

  function gradeQuestion(q, ans) {
    if (ans === undefined || ans === null) return { answered: false, correct: false };

    if (q.type === "single" || q.type === "truefalse") {
      if (!Array.isArray(ans) || ans.length === 0) return { answered: false, correct: false };
      return { answered: true, correct: ans.length === 1 && ans[0] === q.correct[0] };
    }

    if (q.type === "multi") {
      if (!Array.isArray(ans) || ans.length === 0) return { answered: false, correct: false };
      const sortedA = ans.slice().sort().join(",");
      const sortedC = q.correct.slice().sort().join(",");
      return { answered: true, correct: sortedA === sortedC };
    }

    if (q.type === "cli") {
      const cleaned = normalizeCli(ans);
      if (!cleaned) return { answered: false, correct: false };
      const ok = q.acceptedAnswers.some((acc) => normalizeCli(acc) === cleaned);
      return { answered: true, correct: ok };
    }

    if (q.type === "matching") {
      const pairsMap = ans && typeof ans === "object" ? ans : {};
      const keys = Object.keys(pairsMap);
      if (keys.length === 0) return { answered: false, correct: false };
      const allMatched = q.pairs.every((_, idx) => pairsMap[idx] === idx);
      return { answered: true, correct: keys.length === q.pairs.length && allMatched };
    }

    if (q.type === "ordering") {
      if (!Array.isArray(ans) || ans.length !== q.items.length) return { answered: false, correct: false };
      const ok = ans.every((itemIdx, pos) => itemIdx === pos);
      return { answered: true, correct: ok };
    }

    return { answered: false, correct: false };
  }

  function hasAnyAnswer(q, ans) {
    if (ans === undefined || ans === null) return false;
    if (q.type === "single" || q.type === "multi" || q.type === "truefalse") return Array.isArray(ans) && ans.length > 0;
    if (q.type === "cli") return normalizeCli(ans).length > 0;
    if (q.type === "matching") return ans && Object.keys(ans).length > 0;
    if (q.type === "ordering") return Array.isArray(ans) && ans.length === q.items.length;
    return false;
  }

  // Filtering & Smart Non-Repeating Selection
  function getMatchingStaticQuestions(cfg) {
    return STATIC_BANK.filter((q) => {
      if (cfg.domains.length > 0 && !cfg.domains.includes(q.domain)) return false;
      if (cfg.subtopics.length > 0 && !cfg.subtopics.includes(q.subtopic)) return false;
      if (cfg.types.length > 0 && !cfg.types.includes(q.type)) return false;
      if (cfg.difficulties.length > 0 && !cfg.difficulties.includes(q.difficulty)) return false;
      if (cfg.status === "unanswered" && state.stats[q.id]) return false;
      if (cfg.status === "incorrect" && (!state.stats[q.id] || state.stats[q.id].lastResult !== false)) return false;
      if (cfg.status === "correct" && (!state.stats[q.id] || state.stats[q.id].lastResult !== true)) return false;
      if (cfg.status === "bookmarked" && !state.bookmarks[q.id]) return false;
      return true;
    });
  }

  function smartSortFresh(list) {
    // Score lower = show sooner: unanswered first, then missed, then least-recently-seen
    const seenIndex = new Map();
    state.seenOrder.forEach((id, i) => seenIndex.set(id, i + 1));

    return list
      .map((q) => {
        const st = state.stats[q.id];
        let tier = 1; // unanswered
        if (st && st.lastResult === false) tier = 0; // missed gets priority? Actually keep fresh unseen = 0, missed = 1, correct = 2
        if (!st) tier = 0;
        else if (st.lastResult === false) tier = 1;
        else tier = 2;
        const recency = seenIndex.get(q.id) || 0;
        return { q, key: tier * 100000 + recency + Math.random() * 5 };
      })
      .sort((a, b) => a.key - b.key)
      .map((x) => x.q);
  }

  function getAllSubtopics(domainsFilter) {
    const set = new Set();
    STATIC_BANK.forEach((q) => {
      if (domainsFilter.length === 0 || domainsFilter.includes(q.domain)) {
        set.add(q.subtopic);
      }
    });
    return Array.from(set).sort();
  }

  function launchSessionFromConfig(cfg, titleOverride) {
    let pool = getMatchingStaticQuestions(cfg);
    if (cfg.smartFresh) pool = smartSortFresh(pool);
    else if (cfg.shuffleQuestions) pool = shuffle(pool);

    const canUseDynamic =
      cfg.includeDynamic &&
      GENERATOR &&
      cfg.status === "all" &&
      (cfg.types.length === 0 || cfg.types.includes("single") || cfg.types.includes("cli"));

    const targetCount = cfg.count === "all" ? pool.length : Math.max(1, Number(cfg.count));
    let chosen = [];

    if (canUseDynamic && cfg.count !== "all") {
      const desiredDyn = Math.max(
        pool.length < targetCount ? targetCount - pool.length : 0,
        Math.round(targetCount * ((cfg.dynamicRatio || 25) / 100))
      );
      const dynQs = GENERATOR.generateBatch(desiredDyn, {
        domains: cfg.domains,
        subtopics: cfg.subtopics,
        types: cfg.types,
        difficulties: cfg.difficulties
      });
      const staticNeed = Math.max(0, targetCount - dynQs.length);
      chosen = pool.slice(0, staticNeed).concat(dynQs);
    } else {
      chosen = pool.slice(0, targetCount);
    }

    if (chosen.length === 0) {
      showToast("No questions match your current filters. Try widening them!");
      return;
    }

    if (cfg.shuffleQuestions) chosen = shuffle(chosen);

    const prepared = chosen.map((q, i) => prepareQuestion(q, i, cfg.shuffleOptions));
    const isTimed = Boolean(cfg.timed || cfg.mode === "exam");
    const durationSec = isTimed
      ? Math.max(60, Math.round((cfg.durationMin || Math.max(10, Math.round(prepared.length * 1.2))) * 60))
      : 0;

    session = {
      id: "S-" + Date.now(),
      title: titleOverride || (cfg.mode === "exam" ? "Timed CCNA Mock Exam" : cfg.mode === "drill" ? "Focused Topic Drill" : "Custom Practice Test"),
      mode: cfg.mode,
      showDetails: cfg.showDetails !== false,
      timed: isTimed,
      totalSec: durationSec,
      remainingSec: durationSec,
      elapsedSec: 0,
      startedAt: new Date().toISOString(),
      index: 0,
      questions: prepared,
      answers: {},
      checked: {}, // { qKey: true }
      flagged: {},
      finished: false
    };

    // Remember static IDs in seenOrder for smart non-repeating rotation
    prepared.forEach((q) => {
      if (!q.dynamic) {
        state.seenOrder = state.seenOrder.filter((id) => id !== q.id);
        state.seenOrder.push(q.id);
      }
    });
    if (state.seenOrder.length > 500) {
      state.seenOrder = state.seenOrder.slice(-500);
    }

    expandedWhy = {};
    expandedWrongEx = {};
    hintShown = {};
    eliminatedOpts = {};
    sessionPaused = false;
    activeMatchLeft = null;
    persistInProgress();
    switchView("exam");
    startTimerIfNeeded();
  }

  function launchQuickPreset(preset) {
    if (preset === "mock-30") {
      launchSessionFromConfig(
        Object.assign({}, builder, {
          mode: "exam", domains: [], subtopics: [], types: [], difficulties: [],
          status: "all", count: 30, smartFresh: true, includeDynamic: true,
          dynamicRatio: 50, shuffleQuestions: true, shuffleOptions: true, timed: true, durationMin: 36
        }),
        "30-Question Timed CCNA Mock"
      );
    } else if (preset === "full-bank") {
      launchSessionFromConfig(
        Object.assign({}, builder, {
          mode: "exam", domains: [], subtopics: [], types: [], difficulties: [],
          status: "all", count: 60, smartFresh: true, includeDynamic: true,
          dynamicRatio: 20, shuffleQuestions: true, shuffleOptions: true, timed: true, durationMin: 72
        }),
        "60-Question Full Blueprint Mock"
      );
    } else if (preset === "mixed-types") {
      launchSessionFromConfig(
        Object.assign({}, builder, {
          mode: "practice", domains: [], subtopics: [],
          types: ["cli", "matching", "ordering", "truefalse", "multi"],
          difficulties: [], status: "all", count: 15, smartFresh: true,
          includeDynamic: true, dynamicRatio: 20, shuffleQuestions: true, shuffleOptions: true, timed: false
        }),
        "Mixed Format Challenge (CLI, Match, Order, Multi)"
      );
    } else if (preset === "infinite-lab") {
      const dynQs = GENERATOR.generateBatch(12, {});
      if (dynQs.length === 0) return;
      const prepared = dynQs.map((q, i) => prepareQuestion(q, i, true));
      session = {
        id: "S-" + Date.now(),
        title: "Infinite Dynamic Lab (Brand-New Qs Every Time)",
        mode: "practice",
        timed: false,
        totalSec: 0,
        remainingSec: 0,
        elapsedSec: 0,
        startedAt: new Date().toISOString(),
        index: 0,
        questions: prepared,
        answers: {},
        checked: {},
        flagged: {},
        finished: false
      };
      expandedWhy = {};
      expandedWrongEx = {};
      hintShown = {};
      activeMatchLeft = null;
      persistInProgress();
      switchView("exam");
    } else if (preset === "missed") {
      const missedCount = Object.values(state.stats).filter((s) => s.lastResult === false).length;
      if (missedCount === 0) {
        showToast("No missed questions yet! Take a practice test first.");
        return;
      }
      launchSessionFromConfig(
        Object.assign({}, builder, {
          mode: "practice", domains: [], subtopics: [], types: [], difficulties: [],
          status: "incorrect", count: "all", smartFresh: false, includeDynamic: false,
          shuffleQuestions: true, shuffleOptions: true, timed: false
        }),
        "Retry Missed Questions"
      );
    } else if (preset === "bookmarks") {
      if (Object.keys(state.bookmarks).length === 0) {
        showToast("No bookmarked questions yet! Tap ★ while studying.");
        return;
      }
      launchSessionFromConfig(
        Object.assign({}, builder, {
          mode: "practice", domains: [], subtopics: [], types: [], difficulties: [],
          status: "bookmarked", count: "all", smartFresh: false, includeDynamic: false,
          shuffleQuestions: true, shuffleOptions: true, timed: false
        }),
        "Bookmarked Questions Review"
      );
    }
  }

  function persistInProgress() {
    if (session && !session.finished) {
      state.inProgress = session;
      saveState();
    } else {
      state.inProgress = null;
      saveState();
    }
  }

  function recordQuestionStat(q, isCorrect) {
    if (!q.dynamic) {
      const prev = state.stats[q.id] || { attempts: 0, correct: 0, domain: q.domain, subtopic: q.subtopic };
      prev.attempts += 1;
      if (isCorrect) prev.correct += 1;
      prev.lastResult = isCorrect;
      prev.lastSeen = new Date().toISOString();
      prev.domain = q.domain;
      prev.subtopic = q.subtopic;
      state.stats[q.id] = prev;
    } else {
      // Track dynamic stats by domain/subtopic summary under dynamic history id
      const prev = state.stats[q.id] || { attempts: 0, correct: 0, domain: q.domain, subtopic: q.subtopic, dynamic: true };
      prev.attempts += 1;
      if (isCorrect) prev.correct += 1;
      prev.lastResult = isCorrect;
      prev.lastSeen = new Date().toISOString();
      prev.domain = q.domain;
      prev.subtopic = q.subtopic;
      state.stats[q.id] = prev;
    }
    recordDailyProgress();
    saveState();
  }

  function finishSession() {
    if (!session) return;
    stopTimer();
    session.finished = true;

    let correctCount = 0;
    let answeredCount = 0;
    const byDomain = {};
    META.domains.forEach((d) => { byDomain[d.id] = { total: 0, correct: 0 }; });

    const details = session.questions.map((q) => {
      const ans = session.answers[q._key];
      const g = gradeQuestion(q, ans);
      if (g.answered) {
        answeredCount++;
        if (!session.checked[q._key]) {
          recordQuestionStat(q, g.correct);
        }
      }
      if (g.correct) correctCount++;
      if (byDomain[q.domain]) {
        byDomain[q.domain].total++;
        if (g.correct) byDomain[q.domain].correct++;
      }
      session.checked[q._key] = true;
      return {
        question: q,
        answer: ans,
        answered: g.answered,
        correct: g.correct,
        flagged: Boolean(session.flagged[q._key])
      };
    });

    const total = session.questions.length;
    const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    // CCNA scaled score approximation (300 - 1000, pass = 825)
    const scaled = Math.round(300 + (correctCount / Math.max(1, total)) * 700);
    const passed = scaled >= META.passingScaledScore;

    const elapsedSec = session.timed
      ? Math.max(1, session.totalSec - session.remainingSec)
      : Math.max(1, session.elapsedSec || 0);

    lastReport = {
      id: session.id,
      title: session.title,
      mode: session.mode,
      date: new Date().toISOString(),
      total,
      answered: answeredCount,
      correct: correctCount,
      wrong: total - correctCount,
      pct,
      scaled,
      passed,
      elapsedSec,
      byDomain,
      details
    };

    state.history.unshift({
      id: lastReport.id,
      title: lastReport.title,
      mode: lastReport.mode,
      date: lastReport.date,
      total: lastReport.total,
      correct: lastReport.correct,
      pct: lastReport.pct,
      scaled: lastReport.scaled,
      passed: lastReport.passed,
      elapsedSec: lastReport.elapsedSec,
      byDomain: lastReport.byDomain
    });
    if (state.history.length > 50) state.history = state.history.slice(0, 50);

    state.inProgress = null;
    saveState();

    // Auto-expand option explanations for missed answers? Keep clickable & clean
    reviewFilter = "all";
    switchView("report");
  }

  function switchView(view) {
    currentView = view;
    document.body.classList.toggle("in-exam", view === "exam");
    if (view !== "exam") {
      stopTimer();
      sessionPaused = false;
      focusMode = false;
      document.body.classList.remove("focus-mode");
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    }
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === view);
    });
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function computeOverallStats() {
    const staticIds = new Set(STATIC_BANK.map((q) => q.id));
    let uniqueAnswered = 0;
    let totalAttempts = 0;
    let totalCorrect = 0;
    const byDomain = {};
    const bySubtopic = {};

    META.domains.forEach((d) => {
      byDomain[d.id] = {
        totalBank: STATIC_BANK.filter((q) => q.domain === d.id).length,
        uniqueAnswered: 0,
        attempts: 0,
        correct: 0
      };
    });

    Object.entries(state.stats).forEach(([id, st]) => {
      totalAttempts += st.attempts || 0;
      totalCorrect += st.correct || 0;
      if (staticIds.has(id)) {
        uniqueAnswered++;
        if (byDomain[st.domain]) byDomain[st.domain].uniqueAnswered++;
      }
      if (byDomain[st.domain]) {
        byDomain[st.domain].attempts += st.attempts || 0;
        byDomain[st.domain].correct += st.correct || 0;
      }
      const subKey = `${st.domain}::${st.subtopic}`;
      if (!bySubtopic[subKey]) {
        bySubtopic[subKey] = { domain: st.domain, subtopic: st.subtopic, attempts: 0, correct: 0 };
      }
      bySubtopic[subKey].attempts += st.attempts || 0;
      bySubtopic[subKey].correct += st.correct || 0;
    });

    const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
    const missedCount = Object.values(state.stats).filter((s) => s.lastResult === false).length;
    const bookmarkedCount = Object.keys(state.bookmarks).length;

    return {
      totalBank: STATIC_BANK.length,
      uniqueAnswered,
      totalAttempts,
      totalCorrect,
      accuracy,
      missedCount,
      bookmarkedCount,
      byDomain,
      bySubtopic: Object.values(bySubtopic)
    };
  }

  /* =========================================================
   * RENDER: DASHBOARD
   * ========================================================= */
  function renderDashboard() {
    const os = computeOverallStats();
    const readiness = os.totalAttempts === 0
      ? 0
      : Math.min(100, Math.round(os.accuracy * 0.72 + Math.min(1, os.uniqueAnswered / os.totalBank) * 28));

    const resumeHtml = state.inProgress
      ? `
        <div class="resume-banner">
          <div>
            <strong>In-Progress Session:</strong> ${escapeHtml(state.inProgress.title)}
            <span style="color:var(--text-muted); font-size:0.85rem;"> · Q${state.inProgress.index + 1} of ${state.inProgress.questions.length}</span>
          </div>
          <div style="display:flex; gap:0.5rem;">
            <button class="btn btn-primary btn-sm" id="btn-resume-session">Resume Test</button>
            <button class="btn btn-secondary btn-sm" id="btn-discard-session">Discard</button>
          </div>
        </div>
      `
      : "";

    const weakTopics = os.bySubtopic
      .filter((t) => t.attempts >= 1 && t.correct / t.attempts < 0.7)
      .sort((a, b) => a.correct / a.attempts - b.correct / b.attempts)
      .slice(0, 4);

    const weakHtml = weakTopics.length > 0
      ? `
        <div class="card" style="margin-top:1.25rem;">
          <div class="section-header" style="margin-bottom:0.75rem;">
            <div>
              <h3 class="section-title">Recommended Focus Areas</h3>
              <p class="section-subtitle">Subtopics below 70% accuracy — click to launch a targeted drill</p>
            </div>
          </div>
          <div class="chip-grid">
            ${weakTopics
              .map((t) => {
                const p = Math.round((t.correct / t.attempts) * 100);
                return `<button class="chip-toggle selected" data-drill-domain="${t.domain}" data-drill-sub="${escapeHtml(t.subtopic)}" style="background:var(--danger-bg); border-color:var(--danger-border); color:var(--danger);">
                  ${escapeHtml(t.subtopic)} <span class="chip-count">${p}%</span>
                </button>`;
              })
              .join("")}
          </div>
        </div>
      `
      : "";

    const todayCount = (state.dailyLog && state.dailyLog[todayKey()]) || 0;
    const goalTarget = state.dailyGoal || 20;
    const goalPct = Math.min(100, Math.round((todayCount / Math.max(1, goalTarget)) * 100));
    const curStreak = getActiveStreak();
    const bestStreak = (state.streak && state.streak.best) || 0;
    const daysLeft = getDaysUntilExam();
    const fcMastered = FLASHCARDS.filter((c) => (state.fcProgress || {})[c.id] === "good").length;

    mainEl.innerHTML = `
      ${resumeHtml}

      <section class="hero">
        <div style="position:relative; z-index:1; max-width:650px;">
          <div class="hero-badge">CCNA 200-301 v1.1 · Official Blueprint Weights</div>
          <h1>Master CCNA with Fresh Questions Every Time</h1>
          <p>
            Practice across <strong>${os.totalBank}+ handcrafted questions</strong> plus an <strong>infinite dynamic lab generator</strong>
            featuring Single Choice, Multi-Select, CLI Written, Matching, Ordering &amp; True/False — with clickable
            <strong>Why Correct / Why Wrong</strong> explanations for every single option.
          </p>
          <div class="hero-actions">
            <button class="btn btn-hero-white btn-lg" id="hero-start-builder">Build Custom Test</button>
            <button class="btn btn-hero-ghost btn-lg" id="hero-start-mock">Start 30-Q Timed Mock</button>
            <button class="btn btn-hero-ghost btn-lg" id="hero-start-infinite">Infinite Dynamic Lab</button>
            <button class="btn btn-hero-ghost btn-lg" id="hero-exam-guide">Exam-Day Guide &amp; Plan</button>
          </div>
        </div>
        <div class="hero-stat-ring">
          <div class="ring-val">${readiness}%</div>
          <div class="ring-lbl">Exam Readiness Index</div>
          <div class="progress-track" style="margin-top:0.65rem; background:rgba(255,255,255,0.22);">
            <div class="progress-fill" style="width:${readiness}%; background:#38bdf8;"></div>
          </div>
          <div class="ring-lbl" style="margin-top:0.45rem;">Pass target: 825 / 1000</div>
        </div>
      </section>

      <section class="goal-strip">
        <div class="goal-card">
          <div class="goal-card-top">
            <span>📅 Today’s Study Goal</span>
            <button class="link-btn" id="btn-edit-goal" type="button">Edit (${goalTarget}/day)</button>
          </div>
          <div class="goal-value">${todayCount} / ${goalTarget} <small>${goalPct >= 100 ? "🎉 Goal reached!" : "questions today"}</small></div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${goalPct}%; background:${goalPct >= 100 ? "var(--success)" : "var(--primary)"};"></div>
          </div>
        </div>
        <div class="goal-card">
          <div class="goal-card-top">
            <span>🔥 Study Streak</span>
            <span style="font-size:0.72rem; text-transform:none;">Best: ${bestStreak}d</span>
          </div>
          <div class="goal-value">${curStreak} <small>${curStreak === 1 ? "day" : "days"} in a row</small></div>
          <div style="font-size:0.76rem; color:var(--text-muted);">Flashcards mastered: <strong>${fcMastered}/${FLASHCARDS.length}</strong></div>
        </div>
        <div class="goal-card">
          <div class="goal-card-top">
            <span>🎯 Exam Countdown</span>
            <button class="link-btn" id="btn-edit-examdate" type="button">${state.targetExamDate ? "Change" : "Set date"}</button>
          </div>
          <div class="goal-value">${
            daysLeft === null
              ? `— <small>Pick target date</small>`
              : daysLeft > 0
                ? `${daysLeft} <small>${daysLeft === 1 ? "day" : "days"} left</small>`
                : daysLeft === 0
                  ? `Today! <small>You got this!</small>`
                  : `Passed <small>Update date</small>`
          }</div>
          <div style="font-size:0.76rem; color:var(--text-muted);">${state.targetExamDate ? "Target: " + escapeHtml(state.targetExamDate) : "Stay on track toward 825/1000"}</div>
        </div>
      </section>

      <section class="stats-grid">
        <div class="stat-card">
          <span class="stat-label">Question Bank</span>
          <span class="stat-value">${os.totalBank}<span style="font-size:0.95rem; color:var(--primary);"> + ∞</span></span>
          <span class="stat-sub">6 question formats + generator</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Coverage</span>
          <span class="stat-value">${os.uniqueAnswered} / ${os.totalBank}</span>
          <span class="stat-sub">${Math.round((os.uniqueAnswered / Math.max(1, os.totalBank)) * 100)}% static bank seen</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Overall Accuracy</span>
          <span class="stat-value" style="color:${os.totalAttempts === 0 ? "var(--text)" : os.accuracy >= 80 ? "var(--success)" : os.accuracy >= 65 ? "var(--warn)" : "var(--danger)"};">
            ${os.totalAttempts === 0 ? "—" : os.accuracy + "%"}
          </span>
          <span class="stat-sub">${os.totalCorrect} right of ${os.totalAttempts} attempts</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">To Review</span>
          <span class="stat-value">${os.missedCount}</span>
          <span class="stat-sub">${os.bookmarkedCount} bookmarked · ${state.history.length} tests</span>
        </div>
      </section>

      <div class="section-header">
        <div>
          <h2 class="section-title">Quick Start Exam Modes</h2>
          <p class="section-subtitle">Fresh non-repeating questions selected automatically on every run</p>
        </div>
      </div>

      <section class="presets-grid">
        <button class="preset-card" data-preset="mock-30">
          <span class="preset-icon">⏱️</span>
          <strong>30-Q Timed Mock Exam</strong>
          <p>Pearson VUE-style countdown, flag for review &amp; scaled 300–1000 score report.</p>
        </button>
        <button class="preset-card" data-preset="full-bank">
          <span class="preset-icon">🎯</span>
          <strong>60-Q Blueprint Exam</strong>
          <p>Full cross-domain simulation blending static + freshly generated items.</p>
        </button>
        <button class="preset-card" data-preset="mixed-types">
          <span class="preset-icon">🧩</span>
          <strong>Mixed Formats Drill</strong>
          <p>CLI Written, Drag-Match Pairs, Ordering, Multi-Select &amp; True/False.</p>
        </button>
        <button class="preset-card" data-preset="infinite-lab">
          <span class="preset-icon">♾️</span>
          <strong>Infinite Dynamic Lab</strong>
          <p>12 brand-new subnetting, VLSM, wildcard, EUI-64, LPM &amp; CLI questions.</p>
        </button>
        <button class="preset-card" data-preset="missed">
          <span class="preset-icon">🔁</span>
          <strong>Retry Missed (${os.missedCount})</strong>
          <p>Zero in on every question you previously answered incorrectly.</p>
        </button>
        <button class="preset-card" data-preset="bookmarks">
          <span class="preset-icon">⭐</span>
          <strong>Bookmarked (${os.bookmarkedCount})</strong>
          <p>Review tricky questions you starred while practicing.</p>
        </button>
      </section>

      <div class="section-header">
        <div>
          <h2 class="section-title">Official CCNA 200-301 Domains</h2>
          <p class="section-subtitle">Click any domain to launch a focused topic test immediately</p>
        </div>
      </div>

      <section class="domain-grid">
        ${META.domains
          .map((d) => {
            const ds = os.byDomain[d.id];
            const acc = ds.attempts > 0 ? Math.round((ds.correct / ds.attempts) * 100) : 0;
            const cov = Math.round((ds.uniqueAnswered / Math.max(1, ds.totalBank)) * 100);
            return `
              <div class="domain-card">
                <div class="domain-card-top">
                  <div>
                    <span class="domain-pill" style="background:${d.color};">Domain ${d.number} · ${d.weight}%</span>
                    <h4>${escapeHtml(d.name)}</h4>
                  </div>
                  <strong style="font-size:1.1rem; color:${ds.attempts === 0 ? "var(--text-muted)" : acc >= 80 ? "var(--success)" : acc >= 65 ? "var(--warn)" : "var(--danger)"};">
                    ${ds.attempts === 0 ? "New" : acc + "%"}
                  </strong>
                </div>
                <p>${escapeHtml(d.description)}</p>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${ds.attempts === 0 ? cov : acc}%; background:${d.color};"></div>
                </div>
                <div class="domain-meta">
                  <span>${ds.uniqueAnswered}/${ds.totalBank} seen · ${ds.attempts} tries</span>
                  <button class="btn btn-secondary btn-sm" data-quick-domain="${d.id}">Practice →</button>
                </div>
              </div>
            `;
          })
          .join("")}
      </section>

      ${weakHtml}
    `;

    document.getElementById("hero-start-builder").onclick = () => switchView("builder");
    document.getElementById("hero-start-mock").onclick = () => launchQuickPreset("mock-30");
    document.getElementById("hero-start-infinite").onclick = () => launchQuickPreset("infinite-lab");
    document.getElementById("hero-exam-guide").onclick = openExamGuideModal;
    document.getElementById("btn-edit-goal").onclick = () => {
      openModal(
        "Set Daily Study Goal",
        `<p style="margin-top:0; font-size:0.88rem; color:var(--text-secondary);">Choose how many practice questions you want to answer each day:</p>
         <div class="chip-grid" style="margin-bottom:1rem;">
           ${[10, 15, 20, 30, 50, 75].map((n) => `<button class="chip-toggle ${goalTarget === n ? "selected" : ""}" data-set-goal="${n}" type="button">${n} / day</button>`).join("")}
         </div>`
      );
      modalBody.querySelectorAll("[data-set-goal]").forEach((b) => {
        b.onclick = () => {
          state.dailyGoal = Number(b.dataset.setGoal);
          saveState();
          closeModal();
          renderDashboard();
          showToast(`Daily goal updated to ${state.dailyGoal} questions!`);
        };
      });
    };
    document.getElementById("btn-edit-examdate").onclick = () => {
      openModal(
        "Target CCNA Exam Date",
        `<p style="margin-top:0; font-size:0.88rem; color:var(--text-secondary);">Set your exam date to display a live countdown on your Dashboard:</p>
         <div style="display:flex; gap:0.6rem; flex-wrap:wrap; align-items:center;">
           <input class="text-input" id="inp-exam-date" type="date" value="${escapeHtml(state.targetExamDate || "")}" style="max-width:240px;" />
           <button class="btn btn-primary" id="btn-save-examdate" type="button">Save Date</button>
           ${state.targetExamDate ? `<button class="btn btn-secondary" id="btn-clear-examdate" type="button">Clear</button>` : ""}
         </div>`
      );
      document.getElementById("btn-save-examdate").onclick = () => {
        state.targetExamDate = document.getElementById("inp-exam-date").value || null;
        saveState();
        closeModal();
        renderDashboard();
        showToast("Exam date saved!");
      };
      const clr = document.getElementById("btn-clear-examdate");
      if (clr) {
        clr.onclick = () => {
          state.targetExamDate = null;
          saveState();
          closeModal();
          renderDashboard();
        };
      }
    };

    if (state.inProgress) {
      document.getElementById("btn-resume-session").onclick = () => {
        session = state.inProgress;
        switchView("exam");
        startTimerIfNeeded();
      };
      document.getElementById("btn-discard-session").onclick = () => {
        state.inProgress = null;
        saveState();
        render();
        showToast("Saved session discarded.");
      };
    }

    mainEl.querySelectorAll("[data-preset]").forEach((el) => {
      el.onclick = () => launchQuickPreset(el.dataset.preset);
    });

    mainEl.querySelectorAll("[data-quick-domain]").forEach((el) => {
      el.onclick = () => {
        const dId = el.dataset.quickDomain;
        const d = domainById(dId);
        launchSessionFromConfig(
          Object.assign({}, builder, {
            mode: "practice", domains: [dId], subtopics: [], types: [], difficulties: [],
            status: "all", count: 15, smartFresh: true, includeDynamic: true,
            dynamicRatio: 20, shuffleQuestions: true, shuffleOptions: true, timed: false
          }),
          `Domain ${d.number}: ${d.shortName}`
        );
      };
    });

    mainEl.querySelectorAll("[data-drill-domain]").forEach((el) => {
      el.onclick = () => {
        const dId = el.dataset.drillDomain;
        const sub = el.dataset.drillSub;
        launchSessionFromConfig(
          Object.assign({}, builder, {
            mode: "drill", domains: [dId], subtopics: [sub], types: [], difficulties: [],
            status: "all", count: "all", smartFresh: true, includeDynamic: true,
            dynamicRatio: 30, shuffleQuestions: true, shuffleOptions: true, timed: false
          }),
          `Focus Drill: ${sub}`
        );
      };
    });
  }

  /* =========================================================
   * RENDER: CUSTOM TEST BUILDER (ALL FILTERS)
   * ========================================================= */
  function toggleArrayItem(arr, val) {
    const i = arr.indexOf(val);
    if (i >= 0) arr.splice(i, 1);
    else arr.push(val);
  }

  function renderBuilder() {
    const availSubs = getAllSubtopics(builder.domains);
    // Prune selected subtopics no longer in selected domains
    builder.subtopics = builder.subtopics.filter((s) => availSubs.includes(s));

    const matchingStatic = getMatchingStaticQuestions(builder);
    const canDyn =
      builder.includeDynamic &&
      builder.status === "all" &&
      (builder.types.length === 0 || builder.types.includes("single") || builder.types.includes("cli"));
    const previewCount =
      builder.count === "all"
        ? matchingStatic.length
        : canDyn
          ? Number(builder.count)
          : Math.min(Number(builder.count), matchingStatic.length);

    mainEl.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="section-title" style="font-size:1.45rem;">Custom Test &amp; Filter Builder</h1>
          <p class="section-subtitle">Combine domains, exact subtopics, question formats, difficulty, freshness &amp; timer rules.</p>
        </div>
        <button class="btn btn-secondary btn-sm" id="builder-reset">Reset All Filters</button>
      </div>

      <div class="builder-grid">
        <div class="card">
          <!-- Mode -->
          <div class="filter-group">
            <div class="filter-label">1. Exam Mode</div>
            <div class="mode-cards">
              <button class="mode-card ${builder.mode === "practice" ? "selected" : ""}" data-bmode="practice" type="button">
                <strong>💡 Practice / Tutor Mode</strong>
                <span>Instant grading after each question + clickable "Why Correct / Why Wrong" for every option.</span>
              </button>
              <button class="mode-card ${builder.mode === "exam" ? "selected" : ""}" data-bmode="exam" type="button">
                <strong>⏱️ Timed Exam Simulation</strong>
                <span>Strict Pearson VUE style: no hints, countdown timer, review all answers &amp; explanations at the end.</span>
              </button>
              <button class="mode-card ${builder.mode === "drill" ? "selected" : ""}" data-bmode="drill" type="button">
                <strong>🎯 Topic Drill Mode</strong>
                <span>Rapid untimed mastery session targeting specific subtopics or written CLI commands.</span>
              </button>
            </div>
          </div>

          <!-- Domains -->
          <div class="filter-group">
            <div class="filter-label">
              <span>2. Exam Domains <small style="color:var(--text-muted); font-weight:500;">(leave empty for all 6 domains)</small></span>
              <button class="link-btn" id="b-clear-domains" type="button">All</button>
            </div>
            <div class="chip-grid">
              ${META.domains
                .map((d) => {
                  const cnt = STATIC_BANK.filter((q) => q.domain === d.id).length;
                  const sel = builder.domains.includes(d.id);
                  return `<button class="chip-toggle ${sel ? "selected" : ""}" data-bdomain="${d.id}" type="button">
                    D${d.number}: ${escapeHtml(d.shortName)} <span class="chip-count">${cnt}</span>
                  </button>`;
                })
                .join("")}
            </div>
          </div>

          <!-- Subtopics -->
          <div class="filter-group">
            <div class="filter-label">
              <span>3. Specific Subtopics</span>
              <button class="link-btn" id="b-clear-subs" type="button">Clear (${builder.subtopics.length})</button>
            </div>
            <div class="chip-grid">
              ${availSubs
                .map((sub) => {
                  const cnt = STATIC_BANK.filter((q) => (builder.domains.length === 0 || builder.domains.includes(q.domain)) && q.subtopic === sub).length;
                  const sel = builder.subtopics.includes(sub);
                  return `<button class="chip-toggle ${sel ? "selected" : ""}" data-bsub="${escapeHtml(sub)}" type="button">
                    ${escapeHtml(sub)} <span class="chip-count">${cnt}</span>
                  </button>`;
                })
                .join("")}
            </div>
          </div>

          <!-- Question Types -->
          <div class="filter-group">
            <div class="filter-label">
              <span>4. Question Format Types</span>
              <button class="link-btn" id="b-clear-types" type="button">All Types</button>
            </div>
            <div class="chip-grid">
              ${Object.entries(TYPE_LABELS)
                .map(([key, label]) => {
                  const cnt = STATIC_BANK.filter((q) => q.type === key).length;
                  const sel = builder.types.includes(key);
                  return `<button class="chip-toggle ${sel ? "selected" : ""}" data-btype="${key}" type="button">
                    ${label} <span class="chip-count">${cnt}</span>
                  </button>`;
                })
                .join("")}
            </div>
          </div>

          <!-- Difficulty & Status -->
          <div class="filter-group builder-two-col">
            <div>
              <div class="filter-label">5. Difficulty</div>
              <div class="chip-grid">
                ${["easy", "medium", "hard"]
                  .map((diff) => {
                    const sel = builder.difficulties.includes(diff);
                    return `<button class="chip-toggle ${sel ? "selected" : ""}" data-bdiff="${diff}" type="button">${diff[0].toUpperCase() + diff.slice(1)}</button>`;
                  })
                  .join("")}
              </div>
            </div>
            <div>
              <div class="filter-label">6. Question Status</div>
              <select id="b-status" class="select-input">
                <option value="all" ${builder.status === "all" ? "selected" : ""}>All Questions</option>
                <option value="unanswered" ${builder.status === "unanswered" ? "selected" : ""}>Unanswered Only (Fresh)</option>
                <option value="incorrect" ${builder.status === "incorrect" ? "selected" : ""}>Previously Incorrect Only</option>
                <option value="correct" ${builder.status === "correct" ? "selected" : ""}>Previously Correct Only</option>
                <option value="bookmarked" ${builder.status === "bookmarked" ? "selected" : ""}>Bookmarked / Starred Only</option>
              </select>
            </div>
          </div>

          <!-- Count & Timer -->
          <div class="filter-group builder-two-col">
            <div>
              <div class="filter-label">7. Number of Questions</div>
              <select id="b-count" class="select-input">
                ${[5, 10, 15, 20, 30, 50, 75, "all"]
                  .map((n) => `<option value="${n}" ${String(builder.count) === String(n) ? "selected" : ""}>${n === "all" ? "All Matching Questions" : n + " Questions"}</option>`)
                  .join("")}
              </select>
            </div>
            <div>
              <div class="filter-label">8. Timer (minutes)</div>
              <input id="b-duration" class="text-input" type="number" min="1" max="240" value="${builder.durationMin}" ${builder.timed || builder.mode === "exam" ? "" : "disabled"} />
            </div>
          </div>
        </div>

        <!-- Sticky Summary Panel -->
        <aside class="card summary-sticky">
          <div style="font-size:0.78rem; text-transform:uppercase; font-weight:700; color:var(--text-muted); letter-spacing:0.05em;">Ready to Launch</div>
          <div class="match-badge" style="margin:0.3rem 0;">
            ${previewCount}
            <span style="font-size:0.9rem; font-weight:600; color:var(--text-muted);">questions</span>
          </div>
          <div style="font-size:0.81rem; color:var(--text-muted); margin-bottom:1rem;">
            ${matchingStatic.length} static bank match${matchingStatic.length === 1 ? "" : "es"}
            ${canDyn ? " + infinite dynamic generator active ♾️" : ""}
          </div>

          <div style="margin-bottom:1rem;">
            <label class="switch-row">
              <span><strong>Smart Freshness</strong><br><small style="color:var(--text-muted);">Avoid repeating recent Qs</small></span>
              <span class="toggle-switch"><input id="sw-fresh" type="checkbox" ${builder.smartFresh ? "checked" : ""}><span class="toggle-slider"></span></span>
            </label>
            <label class="switch-row">
              <span><strong>Dynamic Lab Questions</strong><br><small style="color:var(--text-muted);">Unique Qs across all 6 domains</small></span>
              <span class="toggle-switch"><input id="sw-dyn" type="checkbox" ${builder.includeDynamic ? "checked" : ""}><span class="toggle-slider"></span></span>
            </label>
            ${
              builder.includeDynamic
                ? `<div style="padding:0.4rem 0 0.6rem; border-bottom:1px solid var(--border);">
                     <label style="font-size:0.74rem; font-weight:700; color:var(--text-muted); display:block; margin-bottom:0.25rem;">Freshness Mix (Anti-Repeat)</label>
                     <select id="b-dyn-ratio" class="select-input" style="padding:0.35rem 0.6rem; font-size:0.82rem;">
                       <option value="25" ${builder.dynamicRatio === 25 ? "selected" : ""}>25% Fresh Generated + 75% Bank</option>
                       <option value="50" ${builder.dynamicRatio === 50 ? "selected" : ""}>50% Fresh Generated + 50% Bank (Default)</option>
                       <option value="80" ${builder.dynamicRatio === 80 ? "selected" : ""}>80% Fresh Generated + 20% Bank</option>
                       <option value="100" ${builder.dynamicRatio === 100 ? "selected" : ""}>100% Infinite Dynamic (Never Repeats!)</option>
                     </select>
                   </div>`
                : ""
            }
            <label class="switch-row">
              <span>Shuffle Question Order</span>
              <span class="toggle-switch"><input id="sw-shufq" type="checkbox" ${builder.shuffleQuestions ? "checked" : ""}><span class="toggle-slider"></span></span>
            </label>
            <label class="switch-row">
              <span>Shuffle Answer Choices</span>
              <span class="toggle-switch"><input id="sw-shufo" type="checkbox" ${builder.shuffleOptions ? "checked" : ""}><span class="toggle-slider"></span></span>
            </label>
            <label class="switch-row">
              <span><strong>Show Answer Details</strong><br><small style="color:var(--text-muted);">Green/Red “Why right / wrong”</small></span>
              <span class="toggle-switch"><input id="sw-details" type="checkbox" ${builder.showDetails !== false ? "checked" : ""}><span class="toggle-slider"></span></span>
            </label>
            <label class="switch-row">
              <span>Countdown Timer</span>
              <span class="toggle-switch"><input id="sw-timed" type="checkbox" ${builder.timed || builder.mode === "exam" ? "checked" : ""} ${builder.mode === "exam" ? "disabled" : ""}><span class="toggle-slider"></span></span>
            </label>
          </div>

          <button class="btn btn-primary btn-lg" id="btn-launch-custom" style="width:100%;" ${previewCount === 0 ? "disabled" : ""}>
            🚀 Start ${builder.mode === "exam" ? "Timed Exam" : "Practice Test"}
          </button>
          <button class="btn btn-secondary" id="btn-launch-dyn-only" style="width:100%; margin-top:0.55rem;">
            ♾️ Pure Dynamic Lab (10 Qs)
          </button>
        </aside>
      </div>
    `;

    // Bind events
    document.getElementById("builder-reset").onclick = () => {
      builder.domains = [];
      builder.subtopics = [];
      builder.types = [];
      builder.difficulties = [];
      builder.status = "all";
      builder.count = 15;
      builder.smartFresh = true;
      builder.includeDynamic = true;
      renderBuilder();
    };

    mainEl.querySelectorAll("[data-bmode]").forEach((el) => {
      el.onclick = () => {
        builder.mode = el.dataset.bmode;
        if (builder.mode === "exam") {
          builder.timed = true;
          builder.durationMin = Math.max(10, Math.round((builder.count === "all" ? 30 : Number(builder.count)) * 1.2));
        }
        renderBuilder();
      };
    });

    mainEl.querySelectorAll("[data-bdomain]").forEach((el) => {
      el.onclick = () => { toggleArrayItem(builder.domains, el.dataset.bdomain); renderBuilder(); };
    });
    document.getElementById("b-clear-domains").onclick = () => { builder.domains = []; renderBuilder(); };

    mainEl.querySelectorAll("[data-bsub]").forEach((el) => {
      el.onclick = () => { toggleArrayItem(builder.subtopics, el.dataset.bsub); renderBuilder(); };
    });
    document.getElementById("b-clear-subs").onclick = () => { builder.subtopics = []; renderBuilder(); };

    mainEl.querySelectorAll("[data-btype]").forEach((el) => {
      el.onclick = () => { toggleArrayItem(builder.types, el.dataset.btype); renderBuilder(); };
    });
    document.getElementById("b-clear-types").onclick = () => { builder.types = []; renderBuilder(); };

    mainEl.querySelectorAll("[data-bdiff]").forEach((el) => {
      el.onclick = () => { toggleArrayItem(builder.difficulties, el.dataset.bdiff); renderBuilder(); };
    });

    document.getElementById("b-status").onchange = (e) => { builder.status = e.target.value; renderBuilder(); };
    document.getElementById("b-count").onchange = (e) => {
      builder.count = e.target.value === "all" ? "all" : Number(e.target.value);
      if (builder.mode === "exam" && builder.count !== "all") {
        builder.durationMin = Math.max(5, Math.round(builder.count * 1.2));
      }
      renderBuilder();
    };
    document.getElementById("b-duration").onchange = (e) => {
      builder.durationMin = Math.max(1, Number(e.target.value) || 20);
    };

    document.getElementById("sw-fresh").onchange = (e) => { builder.smartFresh = e.target.checked; renderBuilder(); };
    document.getElementById("sw-dyn").onchange = (e) => { builder.includeDynamic = e.target.checked; renderBuilder(); };
    const ratioSel = document.getElementById("b-dyn-ratio");
    if (ratioSel) ratioSel.onchange = (e) => { builder.dynamicRatio = Number(e.target.value); };
    document.getElementById("sw-shufq").onchange = (e) => { builder.shuffleQuestions = e.target.checked; };
    document.getElementById("sw-shufo").onchange = (e) => { builder.shuffleOptions = e.target.checked; };
    document.getElementById("sw-details").onchange = (e) => {
      builder.showDetails = e.target.checked;
      state.showDetails = e.target.checked;
      saveState();
    };
    document.getElementById("sw-timed").onchange = (e) => { builder.timed = e.target.checked; renderBuilder(); };

    document.getElementById("btn-launch-custom").onclick = () => launchSessionFromConfig(builder);
    document.getElementById("btn-launch-dyn-only").onclick = () => launchQuickPreset("infinite-lab");
  }

  function renderExhibitHtml(exhibitText, scopeKey) {
    if (!exhibitText) return "";
    return `
      <div class="exhibit-wrap">
        <pre class="q-exhibit">${escapeHtml(exhibitText)}</pre>
        <button class="copy-btn" type="button" data-copy-exhibit="${escapeHtml(scopeKey)}" title="Copy CLI output">Copy</button>
      </div>
    `;
  }

  /* =========================================================
   * REUSABLE QUESTION BODY RENDERER (Used in Exam, Report & Bank)
   * ========================================================= */
  function renderChoiceOptionsHtml(q, userAns, isRevealed, interactive, scopeKey, showDetails = true) {
    const selected = Array.isArray(userAns) ? userAns : [];
    const correctSet = new Set(q.correct || []);

    return `
      ${q.type === "multi" ? `<div class="multi-hint">✓ Multi-Select: Choose ${q.correct.length} answers ${!isRevealed && interactive ? `(Selected ${selected.length}/${q.correct.length})` : ""}</div>` : ""}
      <div class="options-list">
        ${q.options
          .map((opt) => {
            const isSel = selected.includes(opt.id);
            const isCorr = correctSet.has(opt.id);
            const whyKey = `${scopeKey}:${opt.id}`;
            const isWhyOpen = Boolean(expandedWhy[whyKey]);
            const isElim = !isRevealed && Boolean(eliminatedOpts[whyKey]);

            let cls = "";
            let pillHtml = "";
            let statusTag = "";
            if (isRevealed) {
              if (isCorr && isSel) {
                cls = "state-correct locked";
                statusTag = `<span class="choice-status-tag yours-ok">Your choice ✓</span>`;
              } else if (!isCorr && isSel) {
                cls = "state-wrong locked";
                statusTag = `<span class="choice-status-tag yours-bad">Your choice ✗</span>`;
              } else if (isCorr && !isSel) {
                cls = "state-missed locked";
                statusTag = `<span class="choice-status-tag missed">Correct answer</span>`;
              } else {
                cls = "state-neutral-wrong locked";
              }

              pillHtml = showDetails
                ? isCorr
                  ? `<span class="why-pill correct" data-toggle-why="${whyKey}">✓ Why correct? ${isWhyOpen ? "▲" : "▼"}</span>`
                  : `<span class="why-pill wrong" data-toggle-why="${whyKey}">✗ Why wrong? ${isWhyOpen ? "▲" : "▼"}</span>`
                : isCorr
                  ? `<span class="choice-status-tag yours-ok">Correct</span>`
                  : "";
            } else {
              if (isSel) cls = "selected";
              if (isElim) cls += " eliminated";
            }

            return `
              <div class="option-wrapper ${cls}">
                <div style="display:flex; align-items:center; padding-right:${!isRevealed && interactive ? "0.6rem" : "0"};">
                  <button class="option-main" type="button" style="flex:1;" ${
                    isRevealed
                      ? showDetails ? `data-toggle-why="${whyKey}"` : "disabled"
                      : interactive
                        ? `data-select-opt="${opt.id}"`
                        : "disabled"
                  }>
                    <span class="option-key">${opt.id}</span>
                    <span class="option-text">${fmtText(opt.text)}${statusTag}</span>
                    ${pillHtml}
                  </button>
                  ${
                    !isRevealed && interactive
                      ? `<button class="strike-btn" type="button" data-elim-opt="${whyKey}" title="${isElim ? "Restore option" : "Strike out / eliminate option"}">${isElim ? "↩" : "×"}</button>`
                      : ""
                  }
                </div>
                ${
                  isRevealed && showDetails && isWhyOpen
                    ? `
                      <div class="option-why-panel ${isCorr ? "why-correct" : "why-wrong"}">
                        <div class="why-heading ${isCorr ? "correct" : "wrong"}">
                          ${isCorr ? "✅ CORRECT — Why this answer is right:" : "❌ WRONG — Why this answer is wrong:"}
                        </div>
                        <div>${fmtText(opt.why)}</div>
                      </div>
                    `
                    : ""
                }
              </div>
            `;
          })
          .join("")}
      </div>
      ${
        isRevealed && showDetails
          ? `
            <div class="color-guide-bar">
              <div class="color-guide-items">
                <span class="cg-dot green"><i></i> Green = Correct Answer (click to toggle detail)</span>
                <span class="cg-dot red"><i></i> Red = Wrong Answer (click to toggle detail)</span>
              </div>
              <button class="btn btn-secondary btn-sm" type="button" data-expand-all-why="${scopeKey}">
                ${q.options.every((o) => expandedWhy[`${scopeKey}:${o.id}`]) ? "Hide All Details" : "Show All Green/Red Details"}
              </button>
            </div>
          `
          : ""
      }
    `;
  }

  function renderCliHtml(q, userAns, isRevealed, interactive, scopeKey, showDetails = true) {
    const val = typeof userAns === "string" ? userAns : "";
    const g = gradeQuestion(q, val);
    const wrongExList = Array.isArray(q.wrongExamples) ? q.wrongExamples : [];

    return `
      <div class="cli-box">
        <div class="cli-prompt-row">
          <span class="cli-prefix">IOS&gt;</span>
          <input
            type="text"
            class="cli-input"
            id="cli-answer-input"
            value="${escapeHtml(val)}"
            placeholder="${escapeHtml(q.placeholder || "Type your answer or Cisco IOS command...")}"
            autocomplete="off"
            spellcheck="false"
            ${isRevealed || !interactive ? "disabled" : ""}
          />
        </div>
      </div>

      ${
        !isRevealed && interactive && q.hint
          ? `
            <div style="margin-bottom:0.8rem;">
              <button class="btn btn-secondary btn-sm" type="button" data-toggle-hint="${scopeKey}">
                ${hintShown[scopeKey] ? "Hide Hint" : "💡 Show Hint"}
              </button>
              ${hintShown[scopeKey] ? `<div class="tip-callout" style="margin-top:0.45rem;"><strong>Hint:</strong> ${fmtText(q.hint)}</div>` : ""}
            </div>
          `
          : ""
      }

      ${
        isRevealed
          ? `
            <div class="bd-row ${g.correct ? "ok" : "bad"}" style="margin-bottom:0.75rem;">
              <strong class="bd-title">${g.correct ? "✅ CORRECT COMMAND / ANSWER" : "❌ WRONG COMMAND / ANSWER"}</strong>
              <div style="font-size:0.87rem; margin-bottom:0.25rem;">
                <strong>Your answer:</strong> <code>${escapeHtml(val || "(blank)")}</code>
              </div>
              <div style="font-size:0.87rem;">
                <strong>Accepted correct answer(s):</strong> ${q.acceptedAnswers.map((a) => `<code>${escapeHtml(a)}</code>`).join(" or ")}
              </div>
            </div>
            ${
              showDetails && wrongExList.length > 0
                ? `
                  <div style="font-size:0.8rem; font-weight:700; color:var(--text-secondary); margin-bottom:0.25rem;">
                    Common Wrong Answers — click any to see why it fails:
                  </div>
                  <div class="wrong-examples-grid">
                    ${wrongExList
                      .map((ex, i) => {
                        const wk = `${scopeKey}:wx:${i}`;
                        const open = Boolean(expandedWrongEx[wk]);
                        return `
                          <div class="wrong-ex-card" data-toggle-wx="${wk}">
                            <div class="wrong-ex-top">
                              <span><code>${escapeHtml(ex.answer)}</code></span>
                              <span style="font-size:0.75rem; font-weight:700; color:var(--danger);">Why wrong? ${open ? "▲" : "▼"}</span>
                            </div>
                            ${open ? `<div class="wrong-ex-why">${fmtText(ex.why)}</div>` : ""}
                          </div>
                        `;
                      })
                      .join("")}
                  </div>
                `
                : ""
            }
          `
          : ""
      }
    `;
  }

  function renderMatchingHtml(q, userAns, isRevealed, interactive, showDetails = true) {
    const map = userAns && typeof userAns === "object" ? userAns : {};
    const leftOrd = q._leftOrder || q.pairs.map((_, i) => i);
    const rightOrd = q._rightOrder || q.pairs.map((_, i) => i);

    // Reverse lookup: which leftIdx paired to rightIdx
    const rightToLeft = {};
    Object.entries(map).forEach(([l, r]) => { rightToLeft[r] = Number(l); });

    return `
      ${
        !isRevealed && interactive
          ? `<div style="font-size:0.83rem; color:var(--text-muted); margin-bottom:0.65rem;">
               Click an item on the <strong>left</strong>, then click its match on the <strong>right</strong> (or drag left onto right).
               ${Object.keys(map).length > 0 ? `<button class="link-btn" type="button" id="btn-clear-match" style="margin-left:0.5rem;">Reset pairs</button>` : ""}
             </div>`
          : ""
      }
      <div class="match-board">
        <div>
          <div class="match-col-title">Column A (Term / Protocol)</div>
          ${leftOrd
            .map((li) => {
              const p = q.pairs[li];
              const mappedRight = map[li];
              const isPaired = mappedRight !== undefined;
              const isOk = isRevealed && mappedRight === li;
              const isBad = isRevealed && mappedRight !== li;
              let cls = "";
              if (isRevealed) cls = isOk ? "match-ok" : "match-bad";
              else if (activeMatchLeft === li) cls = "active-left";
              else if (isPaired) cls = "paired";

              return `
                <div class="match-item ${cls}" ${interactive && !isRevealed ? `draggable="true" data-match-left="${li}"` : ""}>
                  <div>${fmtText(p.left)}</div>
                  ${
                    isPaired
                      ? `<span class="match-pair-tag">→ ${escapeHtml(q.pairs[mappedRight].right)} ${isRevealed ? (isOk ? "✓" : "✗") : ""}</span>`
                      : isRevealed
                        ? `<span class="match-pair-tag">Unmatched ✗ · Correct: ${escapeHtml(p.right)}</span>`
                        : ""
                  }
                  ${
                    isRevealed && showDetails
                      ? `<div class="match-why"><strong>Correct match:</strong> ${escapeHtml(p.right)} — ${fmtText(p.why)}</div>`
                      : ""
                  }
                </div>
              `;
            })
            .join("")}
        </div>
        <div>
          <div class="match-col-title">Column B (Match Target)</div>
          ${rightOrd
            .map((ri) => {
              const p = q.pairs[ri];
              const usedByLeft = rightToLeft[ri];
              const isUsed = usedByLeft !== undefined;
              const cls = !isRevealed && isUsed ? "paired" : isRevealed ? (usedByLeft === ri ? "match-ok" : "match-bad") : "";
              return `
                <div class="match-item ${cls}" ${interactive && !isRevealed ? `data-match-right="${ri}"` : ""}>
                  <div>${fmtText(p.right)}</div>
                  ${isUsed && !isRevealed ? `<span class="match-pair-tag">← ${escapeHtml(q.pairs[usedByLeft].left)}</span>` : ""}
                </div>
              `;
            })
            .join("")}
        </div>
      </div>
    `;
  }

  function renderOrderingHtml(q, userAns, isRevealed, interactive) {
    const order = Array.isArray(userAns) ? userAns : q._initialOrder || q.items.map((_, i) => i);
    return `
      ${
        !isRevealed && interactive
          ? `<div style="font-size:0.83rem; color:var(--text-muted); margin-bottom:0.65rem;">
               Use the <strong>▲ / ▼</strong> buttons (or drag rows) to arrange in exact order from first (1) to last (${q.items.length}).
             </div>`
          : ""
      }
      <div class="order-list">
        ${order
          .map((itemIdx, pos) => {
            const isOk = isRevealed && itemIdx === pos;
            const cls = isRevealed ? (isOk ? "order-ok" : "order-bad") : "";
            return `
              <div class="order-row ${cls}" ${interactive && !isRevealed ? `draggable="true" data-order-pos="${pos}"` : ""}>
                <span class="order-num">${pos + 1}</span>
                <span class="order-text">${fmtText(q.items[itemIdx])}</span>
                ${
                  isRevealed
                    ? `<span class="badge ${isOk ? "badge-easy" : "badge-hard"}">${isOk ? "✓ Correct pos" : `Should be #${itemIdx + 1}`}</span>`
                    : interactive
                      ? `
                        <div class="order-btns">
                          <button class="icon-btn icon-only" type="button" data-order-move="${pos}" data-dir="-1" ${pos === 0 ? "disabled" : ""} title="Move up">▲</button>
                          <button class="icon-btn icon-only" type="button" data-order-move="${pos}" data-dir="1" ${pos === order.length - 1 ? "disabled" : ""} title="Move down">▼</button>
                        </div>
                      `
                      : ""
                }
              </div>
            `;
          })
          .join("")}
      </div>
      ${
        isRevealed
          ? `<div class="card card-tight" style="font-size:0.84rem; margin-bottom:0.75rem;">
               <strong>Exact Correct Sequence:</strong>
               <ol style="margin:0.4rem 0 0; padding-left:1.3rem;">
                 ${q.items.map((txt) => `<li>${fmtText(txt)}</li>`).join("")}
               </ol>
             </div>`
          : ""
      }
    `;
  }

  function renderExplanationSummary(q, g, scopeKey, showDetails = true) {
    if (!showDetails) {
      return `
        <div class="explanation-box ${g.answered ? (g.correct ? "result-ok" : "result-bad") : ""}">
          <div class="exp-header" style="margin-bottom:0;">
            <span class="exp-verdict ${g.correct ? "ok" : "bad"}">
              ${g.answered ? (g.correct ? "✅ Correct Answer!" : "❌ Wrong Answer") : "⏭️ Unanswered"}
            </span>
            <span style="font-size:0.78rem; color:var(--text-muted);">Details disabled — turn <strong>Details: ON</strong> to view explanations</span>
          </div>
        </div>
      `;
    }
    return `
      <div class="explanation-box ${g.answered ? (g.correct ? "result-ok" : "result-bad") : ""}">
        <div class="exp-header">
          <span class="exp-verdict ${g.correct ? "ok" : "bad"}">
            ${g.answered ? (g.correct ? "✅ Correct Answer! Click any option above to see details." : "❌ Wrong Answer — click any option above (Green = Right, Red = Wrong).") : "⏭️ Unanswered"}
          </span>
        </div>
        <div style="font-size:0.9rem; line-height:1.55;">
          <strong>Overall Explanation:</strong> ${fmtText(q.explanation)}
        </div>
        ${q.tip ? `<div class="tip-callout"><strong>⚡ Exam Tip:</strong> ${fmtText(q.tip)}</div>` : ""}
      </div>
    `;
  }

  function renderQuestionBadges(q) {
    const d = domainById(q.domain);
    return `
      <div class="q-tags">
        <span class="badge badge-domain" style="background:${d.color};">D${d.number} · ${escapeHtml(d.shortName)}</span>
        <span class="badge badge-sub">${escapeHtml(q.subtopic)}</span>
        <span class="badge badge-type">${TYPE_LABELS[q.type] || q.type}</span>
        <span class="badge badge-${q.difficulty}">${q.difficulty.toUpperCase()}</span>
        ${q.dynamic ? `<span class="badge badge-dyn">∞ Dynamic</span>` : `<span class="badge badge-sub" style="font-family:var(--font-mono);">${escapeHtml(q.id)}</span>`}
      </div>
    `;
  }

  /* =========================================================
   * RENDER: ACTIVE EXAM / PRACTICE RUNNER
   * ========================================================= */
  function renderExam() {
    if (!session || !session.questions.length) {
      switchView("dashboard");
      return;
    }
    const q = session.questions[session.index];
    const key = q._key;
    const total = session.questions.length;
    const userAns = session.answers[key];
    const showDetails = session.showDetails !== false;
    const feedbackActive = showDetails || session.mode !== "exam";
    const isRevealed = Boolean(session.checked[key]) && feedbackActive;
    const g = gradeQuestion(q, userAns);
    const isStarred = Boolean(state.bookmarks[q.id]);
    const isFlagged = Boolean(session.flagged[key]);
    const answeredCount = session.questions.filter((item) => hasAnyAnswer(item, session.answers[item._key])).length;

    let bodyHtml = "";
    if (q.type === "single" || q.type === "multi" || q.type === "truefalse") {
      bodyHtml = renderChoiceOptionsHtml(q, userAns, isRevealed, true, key, showDetails);
    } else if (q.type === "cli") {
      bodyHtml = renderCliHtml(q, userAns, isRevealed, true, key, showDetails);
    } else if (q.type === "matching") {
      bodyHtml = renderMatchingHtml(q, userAns, isRevealed, true, showDetails);
    } else if (q.type === "ordering") {
      bodyHtml = renderOrderingHtml(q, userAns, isRevealed, true);
    }

    // For ordering questions initialize answer state immediately when first viewed so user can submit untouched order if desired
    if (q.type === "ordering" && !Array.isArray(session.answers[key])) {
      session.answers[key] = (q._initialOrder || q.items.map((_, i) => i)).slice();
    }

    // Live tutor score stats
    let liveRight = 0, liveWrong = 0;
    if (feedbackActive) {
      session.questions.forEach((item) => {
        if (session.checked[item._key]) {
          if (gradeQuestion(item, session.answers[item._key]).correct) liveRight++;
          else liveWrong++;
        }
      });
    }

    const fontCls = state.fontSize === "sm" ? "q-font-sm" : state.fontSize === "lg" ? "q-font-lg" : "";

    mainEl.innerHTML = `
      <div class="exam-topbar">
        <div style="font-weight:700; font-size:0.93rem;">${escapeHtml(session.title)}</div>
        <div class="exam-progress-wrap">
          <div class="exam-progress-label">
            <span>Question ${session.index + 1} of ${total}</span>
            <span>${answeredCount} / ${total} answered</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${Math.round(((session.index + 1) / total) * 100)}%; background:var(--primary);"></div>
          </div>
        </div>
        ${
          feedbackActive
            ? `<div class="live-score-pill" title="Current session score"><span style="color:var(--success);">✓ ${liveRight}</span><span style="color:var(--danger);">✗ ${liveWrong}</span></div>`
            : ""
        }
        ${session.timed ? `<div class="timer-pill ${session.remainingSec <= 120 ? "warning" : ""}" id="exam-timer">⏱ ${formatDuration(session.remainingSec)}</div>` : ""}
        <div class="exam-tools-row">
          <button class="icon-btn" id="btn-toggle-details" type="button" title="Enable or disable Green/Red answer explanations" style="${showDetails ? "background:var(--success-bg); border-color:var(--success-border); color:var(--success);" : "background:var(--bg-subtle); color:var(--text-muted);"}">
            ${showDetails ? "Details: ON" : "Details: OFF"}
          </button>
          ${session.timed ? `<button class="icon-btn icon-only" id="btn-pause-timer" type="button" title="${sessionPaused ? "Resume timer" : "Pause timer"}">${sessionPaused ? "▶" : "⏸"}</button>` : ""}
          <button class="icon-btn icon-only" id="btn-font-dec" type="button" title="Decrease font size">A-</button>
          <button class="icon-btn icon-only" id="btn-font-inc" type="button" title="Increase font size">A+</button>
          <button class="icon-btn icon-only" id="btn-speak" type="button" title="Read question aloud">🔊</button>
          <button class="icon-btn icon-only" id="btn-focus" type="button" title="${focusMode ? "Exit focus mode" : "Distraction-free focus mode"}">${focusMode ? "⤢" : "⛶"}</button>
          <button class="btn btn-secondary btn-sm" id="btn-exit-exam" type="button">Save &amp; Exit</button>
        </div>
      </div>

      ${
        sessionPaused
          ? `
            <div class="paused-banner">
              <h2 style="margin:0 0 0.45rem;">⏸ Session Paused</h2>
              <p style="margin:0 0 1rem; color:var(--text-secondary);">Question content is hidden while your timer is paused at <strong>${formatDuration(session.remainingSec)}</strong>.</p>
              <button class="btn btn-primary btn-lg" id="btn-resume-paused" type="button">▶ Resume Exam</button>
            </div>
          `
          : `
      <div class="exam-layout ${fontCls}">
        <section class="card">
          <div class="q-meta-row">
            ${renderQuestionBadges(q)}
            <div style="display:flex; gap:0.4rem;">
              ${!q.dynamic ? `<button class="icon-btn btn-sm" id="btn-bookmark" type="button" title="Bookmark question (B)">${isStarred ? "★ Saved" : "☆ Save"}</button>` : ""}
              <button class="icon-btn btn-sm" id="btn-flag" type="button" style="${isFlagged ? "background:var(--warn-bg); border-color:var(--warn-border); color:var(--warn);" : ""}" title="Flag for review (F)">
                ${isFlagged ? "🚩 Flagged" : "⚑ Flag"}
              </button>
            </div>
          </div>

          <h2 class="q-prompt">${fmtText(q.prompt)}</h2>
          ${renderExhibitHtml(q.exhibit, key)}

          ${bodyHtml}

          ${isRevealed ? renderExplanationSummary(q, g, key, showDetails) : ""}

          ${
            isRevealed && !q.dynamic
              ? `
                <div style="margin-top:0.85rem;">
                  <label style="font-size:0.78rem; font-weight:700; color:var(--text-muted);">Personal Study Note (auto-saved)</label>
                  <textarea class="notes-area" id="q-personal-note" placeholder="Write your memory trick or reminder for ${escapeHtml(q.id)}...">${escapeHtml(state.notes[q.id] || "")}</textarea>
                </div>
              `
              : ""
          }

          <div class="q-actions">
            <div class="q-actions-group">
              <button class="btn btn-secondary" id="btn-prev" type="button" ${session.index === 0 ? "disabled" : ""}>← Previous</button>
            </div>
            <div class="q-actions-group">
              ${
                feedbackActive && !isRevealed
                  ? `<button class="btn btn-primary" id="btn-check" type="button">Check Answer ✓</button>`
                  : ""
              }
              ${
                session.index < total - 1
                  ? `<button class="btn ${!feedbackActive || isRevealed ? "btn-primary" : "btn-secondary"}" id="btn-next" type="button">Next →</button>`
                  : `<button class="btn btn-success" id="btn-finish" type="button">Finish &amp; Score Report ✓</button>`
              }
            </div>
          </div>
        </section>

        <aside class="card card-tight nav-panel">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong style="font-size:0.9rem;">Question Navigator</strong>
            <span style="font-size:0.76rem; color:var(--text-muted);">${answeredCount}/${total}</span>
          </div>
          <div class="nav-grid">
            ${session.questions
              .map((item, i) => {
                const k = item._key;
                let cls = "";
                if (i === session.index) cls += " current";
                else if (feedbackActive && session.checked[k]) {
                  cls += gradeQuestion(item, session.answers[k]).correct ? " correct" : " wrong";
                } else if (hasAnyAnswer(item, session.answers[k])) {
                  cls += " answered";
                }
                if (session.flagged[k]) cls += " flagged";
                return `<button class="nav-dot ${cls}" data-jump="${i}" type="button">${i + 1}</button>`;
              })
              .join("")}
          </div>
          <div class="nav-legend">
            <span><span class="legend-dot" style="background:var(--primary);"></span>Current</span>
            <span><span class="legend-dot" style="background:var(--primary-soft); border:1px solid var(--primary);"></span>Answered</span>
            <span><span class="legend-dot" style="background:var(--success-bg); border:1px solid var(--success);"></span>Correct</span>
            <span><span class="legend-dot" style="background:var(--warn); border-radius:50%;"></span>Flagged</span>
          </div>
          <button class="btn btn-success" id="btn-submit-side" type="button" style="width:100%;">Submit Test &amp; Review</button>
        </aside>
      </div>
      `}
    `;

    // Bind exam controls
    document.getElementById("btn-exit-exam").onclick = () => {
      persistInProgress();
      showToast("Progress saved! Resume anytime from Dashboard.");
      switchView("dashboard");
    };

    const toggleDetailsBtn = document.getElementById("btn-toggle-details");
    if (toggleDetailsBtn) {
      toggleDetailsBtn.onclick = () => {
        session.showDetails = !showDetails;
        state.showDetails = session.showDetails;
        builder.showDetails = session.showDetails;
        saveState();
        // If user turns Details ON while an answer is already selected, immediately reveal its Green/Red explanation!
        if (session.showDetails && hasAnyAnswer(q, session.answers[key])) {
          doCheckCurrent();
          showToast("Answer details ENABLED");
          return;
        }
        persistInProgress();
        renderExam();
        showToast(session.showDetails ? "Answer details ENABLED" : "Answer details DISABLED");
      };
    }

    const pauseBtn = document.getElementById("btn-pause-timer");
    if (pauseBtn) {
      pauseBtn.onclick = () => { sessionPaused = !sessionPaused; renderExam(); };
    }
    const resumePausedBtn = document.getElementById("btn-resume-paused");
    if (resumePausedBtn) {
      resumePausedBtn.onclick = () => { sessionPaused = false; renderExam(); };
    }
    document.getElementById("btn-font-dec").onclick = () => {
      state.fontSize = state.fontSize === "lg" ? "md" : "sm";
      saveState();
      renderExam();
    };
    document.getElementById("btn-font-inc").onclick = () => {
      state.fontSize = state.fontSize === "sm" ? "md" : "lg";
      saveState();
      renderExam();
    };
    document.getElementById("btn-speak").onclick = () => speakText(q.prompt);
    document.getElementById("btn-focus").onclick = () => {
      focusMode = !focusMode;
      document.body.classList.toggle("focus-mode", focusMode);
      renderExam();
    };

    if (sessionPaused) return;

    // Exhibit Copy buttons
    mainEl.querySelectorAll("[data-copy-exhibit]").forEach((btn) => {
      btn.onclick = () => copyText(q.exhibit || "");
    });

    // Option strike-through elimination buttons
    mainEl.querySelectorAll("[data-elim-opt]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const ek = btn.dataset.elimOpt;
        eliminatedOpts[ek] = !eliminatedOpts[ek];
        renderExam();
      };
    });

    const bmBtn = document.getElementById("btn-bookmark");
    if (bmBtn) {
      bmBtn.onclick = () => {
        if (state.bookmarks[q.id]) delete state.bookmarks[q.id];
        else state.bookmarks[q.id] = true;
        saveState();
        renderExam();
      };
    }

    document.getElementById("btn-flag").onclick = () => {
      session.flagged[key] = !session.flagged[key];
      persistInProgress();
      renderExam();
    };

    // Single / Multi / TF option selection
    mainEl.querySelectorAll("[data-select-opt]").forEach((btn) => {
      btn.onclick = () => {
        const oid = btn.dataset.selectOpt;
        if (q.type === "single" || q.type === "truefalse") {
          session.answers[key] = [oid];
          // Instant Green (Correct) / Red (Wrong) feedback whenever Details: ON OR in Practice/Drill mode
          if (showDetails || session.mode !== "exam") {
            doCheckCurrent();
            return;
          }
        } else if (q.type === "multi") {
          const cur = Array.isArray(session.answers[key]) ? session.answers[key].slice() : [];
          const idx = cur.indexOf(oid);
          if (idx >= 0) cur.splice(idx, 1);
          else {
            if (cur.length >= q.correct.length) cur.shift();
            cur.push(oid);
          }
          session.answers[key] = cur;
        }
        persistInProgress();
        renderExam();
      };
    });

    // CLI input tracking
    const cliInput = document.getElementById("cli-answer-input");
    if (cliInput) {
      cliInput.oninput = (e) => {
        session.answers[key] = e.target.value;
      };
      cliInput.onkeydown = (e) => {
        if (e.key === "Enter" && !isRevealed) {
          e.preventDefault();
          if (!feedbackActive) goNext();
          else doCheckCurrent();
        }
      };
      if (!isRevealed) cliInput.focus();
    }

    // Matching click & drag-drop handlers
    bindMatchingHandlers(q, key, () => { persistInProgress(); renderExam(); });
    // Ordering move & drag-drop handlers
    bindOrderingHandlers(q, key, () => { persistInProgress(); renderExam(); });

    // Why Correct / Why Wrong toggles
    bindExplanationToggles(q, key, renderExam);

    // Note saving
    const noteEl = document.getElementById("q-personal-note");
    if (noteEl) {
      noteEl.oninput = (e) => {
        state.notes[q.id] = e.target.value;
        saveState();
      };
    }

    document.getElementById("btn-prev").onclick = () => {
      if (session.index > 0) {
        session.index--;
        activeMatchLeft = null;
        persistInProgress();
        renderExam();
      }
    };
    const nextBtn = document.getElementById("btn-next");
    if (nextBtn) nextBtn.onclick = goNext;

    const checkBtn = document.getElementById("btn-check");
    if (checkBtn) checkBtn.onclick = doCheckCurrent;

    const finishBtn = document.getElementById("btn-finish");
    if (finishBtn) finishBtn.onclick = finishSession;

    document.getElementById("btn-submit-side").onclick = finishSession;

    mainEl.querySelectorAll("[data-jump]").forEach((el) => {
      el.onclick = () => {
        session.index = Number(el.dataset.jump);
        activeMatchLeft = null;
        persistInProgress();
        renderExam();
      };
    });
  }

  function doCheckCurrent() {
    if (!session) return;
    const q = session.questions[session.index];
    const key = q._key;
    const g = gradeQuestion(q, session.answers[key]);
    if (!g.answered) {
      showToast("Please select or enter an answer first!");
      return;
    }
    session.checked[key] = true;
    recordQuestionStat(q, g.correct);
    // Open ONLY the option(s) the user actually clicked (when details are enabled)
    if (session.showDetails !== false && (q.type === "single" || q.type === "multi" || q.type === "truefalse")) {
      q.options.forEach((o) => { delete expandedWhy[`${key}:${o.id}`]; });
      const sel = Array.isArray(session.answers[key]) ? session.answers[key] : [];
      sel.forEach((oid) => { expandedWhy[`${key}:${oid}`] = true; });
    }
    persistInProgress();
    renderExam();
  }

  function goNext() {
    if (!session) return;
    if (session.index < session.questions.length - 1) {
      session.index++;
      activeMatchLeft = null;
      persistInProgress();
      renderExam();
    }
  }

  function bindMatchingHandlers(q, key, onChange) {
    if (q.type !== "matching") return;
    const clearBtn = document.getElementById("btn-clear-match");
    if (clearBtn) {
      clearBtn.onclick = () => {
        session.answers[key] = {};
        activeMatchLeft = null;
        onChange();
      };
    }

    mainEl.querySelectorAll("[data-match-left]").forEach((el) => {
      const li = Number(el.dataset.matchLeft);
      el.onclick = () => {
        activeMatchLeft = activeMatchLeft === li ? null : li;
        onChange();
      };
      el.ondragstart = (e) => {
        activeMatchLeft = li;
        e.dataTransfer.setData("text/plain", String(li));
      };
    });

    mainEl.querySelectorAll("[data-match-right]").forEach((el) => {
      const ri = Number(el.dataset.matchRight);
      const pairNow = (li) => {
        if (li === null || Number.isNaN(li)) return;
        const map = Object.assign({}, session.answers[key] || {});
        // Remove previous owner of ri
        Object.keys(map).forEach((k) => { if (map[k] === ri) delete map[k]; });
        map[li] = ri;
        session.answers[key] = map;
        activeMatchLeft = null;
        onChange();
      };
      el.onclick = () => pairNow(activeMatchLeft);
      el.ondragover = (e) => e.preventDefault();
      el.ondrop = (e) => {
        e.preventDefault();
        const li = Number(e.dataTransfer.getData("text/plain"));
        pairNow(li);
      };
    });
  }

  function bindOrderingHandlers(q, key, onChange) {
    if (q.type !== "ordering") return;
    mainEl.querySelectorAll("[data-order-move]").forEach((btn) => {
      btn.onclick = () => {
        const pos = Number(btn.dataset.orderMove);
        const dir = Number(btn.dataset.dir);
        const arr = (session.answers[key] || q._initialOrder).slice();
        const target = pos + dir;
        if (target < 0 || target >= arr.length) return;
        [arr[pos], arr[target]] = [arr[target], arr[pos]];
        session.answers[key] = arr;
        onChange();
      };
    });

    let dragFrom = null;
    mainEl.querySelectorAll("[data-order-pos]").forEach((row) => {
      const pos = Number(row.dataset.orderPos);
      row.ondragstart = () => { dragFrom = pos; };
      row.ondragover = (e) => e.preventDefault();
      row.ondrop = (e) => {
        e.preventDefault();
        if (dragFrom === null || dragFrom === pos) return;
        const arr = (session.answers[key] || q._initialOrder).slice();
        const [moved] = arr.splice(dragFrom, 1);
        arr.splice(pos, 0, moved);
        session.answers[key] = arr;
        dragFrom = null;
        onChange();
      };
    });
  }

  function bindExplanationToggles(q, scopeKey, rerenderFn) {
    mainEl.querySelectorAll(`[data-toggle-why]`).forEach((el) => {
      el.onclick = (e) => {
        e.stopPropagation();
        const wk = el.dataset.toggleWhy;
        expandedWhy[wk] = !expandedWhy[wk];
        rerenderFn();
      };
    });
    mainEl.querySelectorAll(`[data-toggle-wx]`).forEach((el) => {
      el.onclick = () => {
        const wk = el.dataset.toggleWx;
        expandedWrongEx[wk] = !expandedWrongEx[wk];
        rerenderFn();
      };
    });
    mainEl.querySelectorAll(`[data-toggle-hint]`).forEach((el) => {
      el.onclick = () => {
        const hk = el.dataset.toggleHint;
        hintShown[hk] = !hintShown[hk];
        rerenderFn();
      };
    });
    mainEl.querySelectorAll(`[data-expand-all-why]`).forEach((el) => {
      el.onclick = () => {
        const sk = el.dataset.expandAllWhy;
        const targetQ =
          (currentView === "exam" && session?.questions.find((x) => x._key === sk)) ||
          (currentView === "report" && lastReport?.details.find((d) => d.question._key === sk)?.question) ||
          STATIC_BANK.find((x) => x.id === sk) ||
          (bankFilters.dynamicSample && bankFilters.dynamicSample.id === sk ? bankFilters.dynamicSample : null);
        if (!targetQ || !Array.isArray(targetQ.options)) return;
        const allOpen = targetQ.options.every((o) => expandedWhy[`${sk}:${o.id}`]);
        targetQ.options.forEach((o) => { expandedWhy[`${sk}:${o.id}`] = !allOpen; });
        rerenderFn();
      };
    });
  }

  /* =========================================================
   * RENDER: SCORE REPORT & FULL "WHY RIGHT / WRONG" REVIEW
   * ========================================================= */
  function renderReport() {
    if (!lastReport) {
      switchView("dashboard");
      return;
    }
    const r = lastReport;
    const radius = 78;
    const circ = 2 * Math.PI * radius;
    const dashOffset = circ * (1 - r.pct / 100);
    const gaugeColor = r.passed ? "var(--success)" : r.pct >= 65 ? "var(--warn)" : "var(--danger)";

    const filteredDetails = r.details.filter((d) => {
      if (reviewFilter === "wrong") return !d.correct;
      if (reviewFilter === "correct") return d.correct;
      if (reviewFilter === "flagged") return d.flagged;
      if (reviewFilter === "skipped") return !d.answered;
      return true;
    });

    mainEl.innerHTML = `
      ${
        r.passed
          ? `<div class="pass-banner">🏆 Congratulations! Your scaled score of <strong>${r.scaled}/1000</strong> clears the CCNA 200-301 passing benchmark (825). Keep polishing weak subtopics!</div>`
          : ""
      }
      <div class="card" style="margin-bottom:1.25rem;">
        <div class="report-hero">
          <div class="score-gauge">
            <svg width="190" height="190" viewBox="0 0 190 190">
              <circle cx="95" cy="95" r="${radius}" fill="none" stroke="var(--bg-subtle)" stroke-width="14"/>
              <circle cx="95" cy="95" r="${radius}" fill="none" stroke="${gaugeColor}" stroke-width="14" stroke-linecap="round"
                stroke-dasharray="${circ}" stroke-dashoffset="${dashOffset}" />
            </svg>
            <div class="score-gauge-text">
              <strong style="color:${gaugeColor};">${r.scaled}</strong>
              <span>/ 1000 Scaled</span>
              <span style="color:var(--text);">${r.pct}% (${r.correct}/${r.total})</span>
            </div>
          </div>
          <div>
            <span class="badge ${r.passed ? "badge-easy" : "badge-hard"}" style="font-size:0.82rem; padding:0.3rem 0.75rem;">
              ${r.passed ? "🎉 PASSING SCORE (≥ 825)" : "📘 KEEP PRACTICING (< 825)"}
            </span>
            <h1 style="margin:0.55rem 0 0.35rem; font-size:1.55rem;">${escapeHtml(r.title)}</h1>
            <p style="margin:0 0 1rem; color:var(--text-secondary); font-size:0.9rem;">
              Time taken: <strong>${formatDuration(r.elapsedSec)}</strong> ·
              Correct: <strong style="color:var(--success);">${r.correct}</strong> ·
              Incorrect/Missed: <strong style="color:var(--danger);">${r.wrong}</strong> ·
              Answered: <strong>${r.answered}/${r.total}</strong>
            </p>
            <div style="display:flex; gap:0.55rem; flex-wrap:wrap;" class="no-print">
              ${r.wrong > 0 ? `<button class="btn btn-primary" id="rep-retake-missed">Retake Missed (${r.wrong})</button>` : ""}
              <button class="btn btn-secondary" id="rep-new-fresh">Take New Fresh Test</button>
              <button class="btn btn-secondary" id="rep-print">Print Report</button>
              <button class="btn btn-secondary" id="rep-dashboard">Dashboard</button>
            </div>
          </div>
        </div>

        <h3 class="section-title" style="margin-bottom:0.7rem;">Domain Score Breakdown</h3>
        <div class="domain-grid">
          ${META.domains
            .filter((d) => r.byDomain[d.id] && r.byDomain[d.id].total > 0)
            .map((d) => {
              const bd = r.byDomain[d.id];
              const p = Math.round((bd.correct / bd.total) * 100);
              return `
                <div style="background:var(--bg-subtle); border:1px solid var(--border); border-radius:var(--radius-sm); padding:0.75rem;">
                  <div style="display:flex; justify-content:space-between; font-size:0.84rem; font-weight:700; margin-bottom:0.35rem;">
                    <span>D${d.number}: ${escapeHtml(d.shortName)}</span>
                    <span>${bd.correct}/${bd.total} (${p}%)</span>
                  </div>
                  <div class="progress-track" style="background:var(--bg-elevated);">
                    <div class="progress-fill" style="width:${p}%; background:${d.color};"></div>
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      </div>

      <div class="section-header no-print">
        <div>
          <h2 class="section-title">Detailed Question Review</h2>
          <p class="section-subtitle">Click any option or "Why correct / Why wrong?" badge to inspect the full reasoning</p>
        </div>
        <div class="chip-grid">
          <button class="chip-toggle ${state.showDetails !== false ? "selected" : ""}" id="rep-toggle-details" type="button" style="${state.showDetails !== false ? "background:var(--success-bg); border-color:var(--success-border); color:var(--success);" : ""}">
            ${state.showDetails !== false ? "Details: ON" : "Details: OFF"}
          </button>
          ${[
            ["all", `All (${r.total})`],
            ["wrong", `Wrong (${r.wrong})`],
            ["correct", `Correct (${r.correct})`],
            ["flagged", `Flagged (${r.details.filter((d) => d.flagged).length})`],
            ["skipped", `Skipped (${r.total - r.answered})`]
          ]
            .map(([id, lbl]) => `<button class="chip-toggle ${reviewFilter === id ? "selected" : ""}" data-rfilter="${id}">${lbl}</button>`)
            .join("")}
        </div>
      </div>

      ${filteredDetails.length === 0 ? `<div class="card" style="text-align:center; color:var(--text-muted);">No questions match this review filter.</div>` : ""}

      ${filteredDetails
        .map((d, idx) => {
          const q = d.question;
          const sk = q._key;
          const repShow = state.showDetails !== false;
          let inner = "";
          if (q.type === "single" || q.type === "multi" || q.type === "truefalse") {
            inner = renderChoiceOptionsHtml(q, d.answer, true, false, sk, repShow);
          } else if (q.type === "cli") {
            inner = renderCliHtml(q, d.answer, true, false, sk, repShow);
          } else if (q.type === "matching") {
            inner = renderMatchingHtml(q, d.answer, true, false, repShow);
          } else if (q.type === "ordering") {
            inner = renderOrderingHtml(q, d.answer, true, false);
          }

          return `
            <article class="card" style="margin-bottom:1rem;">
              <div class="q-meta-row">
                <div style="display:flex; align-items:center; gap:0.5rem; flex-wrap:wrap;">
                  <span class="badge ${d.correct ? "badge-easy" : "badge-hard"}">${d.correct ? "✓ Correct" : d.answered ? "✗ Incorrect" : "— Skipped"}</span>
                  ${renderQuestionBadges(q)}
                </div>
                ${d.flagged ? `<span class="badge badge-medium">🚩 Flagged</span>` : ""}
              </div>
              <h3 class="q-prompt" style="font-size:1rem;">Q${idx + 1}. ${fmtText(q.prompt)}</h3>
              ${renderExhibitHtml(q.exhibit, sk)}
              ${inner}
              ${renderExplanationSummary(q, { answered: d.answered, correct: d.correct }, sk, repShow)}
            </article>
          `;
        })
        .join("")}
    `;

    const retakeBtn = document.getElementById("rep-retake-missed");
    if (retakeBtn) {
      retakeBtn.onclick = () => {
        const missedQs = r.details.filter((d) => !d.correct).map((d) => prepareQuestion(d.question, Math.random(), true));
        session = {
          id: "S-" + Date.now(),
          title: "Missed Questions Retry",
          mode: "practice",
          timed: false,
          totalSec: 0,
          remainingSec: 0,
          elapsedSec: 0,
          startedAt: new Date().toISOString(),
          index: 0,
          questions: missedQs,
          answers: {},
          checked: {},
          flagged: {},
          finished: false
        };
        expandedWhy = {};
        expandedWrongEx = {};
        switchView("exam");
      };
    }

    document.getElementById("rep-new-fresh").onclick = () => launchQuickPreset("mock-30");
    document.getElementById("rep-print").onclick = () => window.print();
    document.getElementById("rep-dashboard").onclick = () => switchView("dashboard");

    document.getElementById("rep-toggle-details").onclick = () => {
      state.showDetails = state.showDetails === false;
      builder.showDetails = state.showDetails;
      saveState();
      renderReport();
      showToast(state.showDetails ? "Answer details ENABLED" : "Answer details DISABLED");
    };
    mainEl.querySelectorAll("[data-rfilter]").forEach((el) => {
      el.onclick = () => { reviewFilter = el.dataset.rfilter; renderReport(); };
    });

    bindExplanationToggles(null, null, renderReport);
    mainEl.querySelectorAll("[data-copy-exhibit]").forEach((btn) => {
      btn.onclick = () => {
        const hit = r.details.find((d) => d.question._key === btn.dataset.copyExhibit);
        if (hit && hit.question.exhibit) copyText(hit.question.exhibit);
      };
    });
  }

  /* =========================================================
   * RENDER: 3D FLASHCARDS (Active Recall & Spaced Review)
   * ========================================================= */
  function buildFlashcardDeck() {
    const prog = state.fcProgress || {};
    let list = FLASHCARDS.filter((c) => {
      if (fcState.domain !== "all" && c.domain !== fcState.domain) return false;
      if (fcState.onlyReview && prog[c.id] === "good") return false;
      return true;
    });
    fcState.deck = list;
    if (fcState.index >= list.length) fcState.index = 0;
  }

  function renderFlashcards() {
    if (!fcState.deck || fcState.deck.length === 0) buildFlashcardDeck();
    const prog = state.fcProgress || {};
    const deck = fcState.deck;
    const masteredTotal = FLASHCARDS.filter((c) => prog[c.id] === "good").length;
    const reviewTotal = FLASHCARDS.filter((c) => prog[c.id] === "again" || prog[c.id] === "hard").length;
    const card = deck[fcState.index];

    mainEl.innerHTML = `
      <div class="fc-shell">
        <div class="section-header">
          <div>
            <h1 class="section-title" style="font-size:1.45rem;">Active-Recall Flashcards</h1>
            <p class="section-subtitle">${masteredTotal}/${FLASHCARDS.length} mastered · ${reviewTotal} marked for review · Press <code>Space</code> to flip, <code>1/2/3</code> to rate</p>
          </div>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            <button class="btn btn-secondary btn-sm" id="fc-shuffle" type="button">🔀 Shuffle</button>
            <button class="btn btn-secondary btn-sm" id="fc-reset-prog" type="button">Reset Deck</button>
          </div>
        </div>

        <div class="card card-tight" style="margin-bottom:0.85rem; display:flex; align-items:center; justify-content:space-between; gap:0.75rem; flex-wrap:wrap;">
          <div class="chip-grid">
            <button class="chip-toggle ${fcState.domain === "all" ? "selected" : ""}" data-fc-dom="all" type="button">All (${FLASHCARDS.length})</button>
            ${META.domains
              .map((d) => {
                const c = FLASHCARDS.filter((x) => x.domain === d.id).length;
                return `<button class="chip-toggle ${fcState.domain === d.id ? "selected" : ""}" data-fc-dom="${d.id}" type="button">D${d.number}: ${escapeHtml(d.shortName)} <span class="chip-count">${c}</span></button>`;
              })
              .join("")}
          </div>
          <label style="display:inline-flex; align-items:center; gap:0.45rem; font-size:0.82rem; font-weight:600; cursor:pointer;">
            <input type="checkbox" id="fc-only-review" ${fcState.onlyReview ? "checked" : ""} /> Need review only
          </label>
        </div>

        <div class="progress-track" style="margin-bottom:0.55rem;">
          <div class="progress-fill" style="width:${Math.round((masteredTotal / Math.max(1, FLASHCARDS.length)) * 100)}%; background:var(--success);"></div>
        </div>

        ${
          !card
            ? `<div class="card" style="text-align:center; padding:2.5rem;">
                 <h3 style="margin:0 0 0.4rem;">🎉 All cards in this filter are mastered!</h3>
                 <p style="margin:0 0 1rem; color:var(--text-muted);">Uncheck "Need review only" or switch domains to continue.</p>
                 <button class="btn btn-primary btn-sm" id="fc-show-all" type="button">Show All Cards</button>
               </div>`
            : `
              <div class="fc-stage">
                <div class="fc-card ${fcState.flipped ? "flipped" : ""}" id="fc-flip-target" role="button" tabindex="0" aria-label="Flip flashcard">
                  <div class="fc-face fc-front">
                    <div class="fc-hint-bar">
                      <span><span class="badge badge-domain" style="background:${domainById(card.domain).color};">D${domainById(card.domain).number}</span> <span class="badge badge-sub">${escapeHtml(card.category)}</span></span>
                      <span>Card ${fcState.index + 1} / ${deck.length}</span>
                    </div>
                    <div class="fc-prompt-text">${fmtText(card.front)}</div>
                    <div class="fc-hint-bar">
                      <span>${prog[card.id] === "good" ? "✅ Mastered" : prog[card.id] === "hard" ? "🟡 Hard" : prog[card.id] === "again" ? "🔴 Again" : "New card"}</span>
                      <span>Tap card or press Space to reveal →</span>
                    </div>
                  </div>
                  <div class="fc-face fc-back">
                    <div class="fc-hint-bar">
                      <span style="color:var(--primary);">ANSWER</span>
                      <span>${escapeHtml(card.category)}</span>
                    </div>
                    <div class="fc-answer-text">${fmtText(card.back)}</div>
                    <div class="fc-hint-bar">
                      <span>Rate your recall below</span>
                      <span>← Tap to flip back</span>
                    </div>
                  </div>
                </div>
              </div>

              <div class="fc-rating-row">
                <button class="fc-rate-btn again" data-fc-rate="again" type="button">1 · Again<small>Show again soon</small></button>
                <button class="fc-rate-btn hard" data-fc-rate="hard" type="button">2 · Hard<small>Needs extra review</small></button>
                <button class="fc-rate-btn good" data-fc-rate="good" type="button">3 · Good / Mastered<small>Got it instantly!</small></button>
              </div>

              <div style="display:flex; justify-content:space-between; gap:0.6rem;">
                <button class="btn btn-secondary" id="fc-prev" type="button" ${fcState.index === 0 ? "disabled" : ""}>← Previous</button>
                <button class="btn btn-primary" id="fc-flip-btn" type="button">${fcState.flipped ? "Show Question" : "Reveal Answer (Space)"}</button>
                <button class="btn btn-secondary" id="fc-next" type="button" ${fcState.index >= deck.length - 1 ? "disabled" : ""}>Next →</button>
              </div>
            `
        }
      </div>
    `;

    mainEl.querySelectorAll("[data-fc-dom]").forEach((el) => {
      el.onclick = () => {
        fcState.domain = el.dataset.fcDom;
        fcState.index = 0;
        fcState.flipped = false;
        buildFlashcardDeck();
        renderFlashcards();
      };
    });
    document.getElementById("fc-only-review").onchange = (e) => {
      fcState.onlyReview = e.target.checked;
      fcState.index = 0;
      fcState.flipped = false;
      buildFlashcardDeck();
      renderFlashcards();
    };
    document.getElementById("fc-shuffle").onclick = () => {
      fcState.deck = shuffle(fcState.deck);
      fcState.index = 0;
      fcState.flipped = false;
      renderFlashcards();
      showToast("Flashcard deck shuffled!");
    };
    document.getElementById("fc-reset-prog").onclick = () => {
      if (!confirm("Reset mastery ratings for all flashcards?")) return;
      state.fcProgress = {};
      saveState();
      fcState.index = 0;
      fcState.flipped = false;
      buildFlashcardDeck();
      renderFlashcards();
    };
    const showAll = document.getElementById("fc-show-all");
    if (showAll) {
      showAll.onclick = () => {
        fcState.onlyReview = false;
        fcState.domain = "all";
        fcState.index = 0;
        buildFlashcardDeck();
        renderFlashcards();
      };
    }

    if (!card) return;
    const flipFn = () => { fcState.flipped = !fcState.flipped; renderFlashcards(); };
    document.getElementById("fc-flip-target").onclick = flipFn;
    document.getElementById("fc-flip-btn").onclick = flipFn;
    document.getElementById("fc-prev").onclick = () => {
      if (fcState.index > 0) { fcState.index--; fcState.flipped = false; renderFlashcards(); }
    };
    document.getElementById("fc-next").onclick = () => {
      if (fcState.index < deck.length - 1) { fcState.index++; fcState.flipped = false; renderFlashcards(); }
    };
    mainEl.querySelectorAll("[data-fc-rate]").forEach((btn) => {
      btn.onclick = () => rateCurrentFlashcard(btn.dataset.fcRate);
    });
  }

  function rateCurrentFlashcard(rating) {
    const card = fcState.deck[fcState.index];
    if (!card) return;
    state.fcProgress = state.fcProgress || {};
    state.fcProgress[card.id] = rating;
    saveState();
    fcState.flipped = false;
    if (fcState.onlyReview && rating === "good") {
      buildFlashcardDeck();
    } else if (fcState.index < fcState.deck.length - 1) {
      fcState.index++;
    } else {
      fcState.index = 0;
      showToast("Deck cycle complete! Great active recall.");
    }
    renderFlashcards();
  }

  /* =========================================================
   * RENDER: QUESTION BANK EXPLORER
   * ========================================================= */
  function renderBank() {
    const query = bankFilters.search.trim().toLowerCase();
    const list = STATIC_BANK.filter((q) => {
      if (bankFilters.domain !== "all" && q.domain !== bankFilters.domain) return false;
      if (bankFilters.type !== "all" && q.type !== bankFilters.type) return false;
      if (bankFilters.difficulty !== "all" && q.difficulty !== bankFilters.difficulty) return false;
      if (bankFilters.status === "bookmarked" && !state.bookmarks[q.id]) return false;
      if (bankFilters.status === "incorrect" && (!state.stats[q.id] || state.stats[q.id].lastResult !== false)) return false;
      if (bankFilters.status === "unanswered" && state.stats[q.id]) return false;
      if (query) {
        const hay = `${q.id} ${q.subtopic} ${q.prompt} ${q.explanation || ""} ${q.exhibit || ""}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    const dynHtml = bankFilters.dynamicSample
      ? (() => {
          const q = bankFilters.dynamicSample;
          const sk = q.id;
          return `
            <div class="card" style="margin-bottom:1.1rem; border-color:var(--primary);">
              <div class="q-meta-row">
                ${renderQuestionBadges(q)}
                <button class="btn btn-secondary btn-sm" id="btn-gen-another" type="button">↻ Generate Another</button>
              </div>
              <h3 class="q-prompt" style="font-size:1rem;">${fmtText(q.prompt)}</h3>
              ${q.exhibit ? `<pre class="q-exhibit">${escapeHtml(q.exhibit)}</pre>` : ""}
              ${
                q.type === "cli"
                  ? renderCliHtml(q, q.acceptedAnswers[0], true, false, sk, state.showDetails !== false)
                  : renderChoiceOptionsHtml(q, q.correct, true, false, sk, state.showDetails !== false)
              }
              ${renderExplanationSummary(q, { answered: true, correct: true }, sk, state.showDetails !== false)}
            </div>
          `;
        })()
      : "";

    mainEl.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="section-title" style="font-size:1.45rem;">CCNA Question Bank Explorer</h1>
          <p class="section-subtitle">Search, filter &amp; study every question with instant clickable "Why Correct / Why Wrong" breakdowns.</p>
        </div>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          <button class="icon-btn" id="bk-toggle-details" type="button" style="${state.showDetails !== false ? "background:var(--success-bg); border-color:var(--success-border); color:var(--success);" : ""}">
            ${state.showDetails !== false ? "Details: ON" : "Details: OFF"}
          </button>
          <button class="btn btn-primary btn-sm" id="btn-gen-sample" type="button">♾️ Generate Fresh Dynamic Question</button>
        </div>
      </div>

      ${dynHtml}

      <div class="bank-toolbar">
        <input class="text-input" id="bk-search" type="search" placeholder="Search keyword, command, OSPF, VLAN..." value="${escapeHtml(bankFilters.search)}" />
        <select class="select-input" id="bk-domain">
          <option value="all">All Domains</option>
          ${META.domains.map((d) => `<option value="${d.id}" ${bankFilters.domain === d.id ? "selected" : ""}>D${d.number}: ${escapeHtml(d.shortName)}</option>`).join("")}
        </select>
        <select class="select-input" id="bk-type">
          <option value="all">All Formats</option>
          ${Object.entries(TYPE_LABELS).map(([k, v]) => `<option value="${k}" ${bankFilters.type === k ? "selected" : ""}>${v}</option>`).join("")}
        </select>
        <select class="select-input" id="bk-status">
          <option value="all" ${bankFilters.status === "all" ? "selected" : ""}>All Status</option>
          <option value="unanswered" ${bankFilters.status === "unanswered" ? "selected" : ""}>Unanswered</option>
          <option value="incorrect" ${bankFilters.status === "incorrect" ? "selected" : ""}>Missed</option>
          <option value="bookmarked" ${bankFilters.status === "bookmarked" ? "selected" : ""}>Bookmarked</option>
        </select>
      </div>

      <div style="font-size:0.82rem; color:var(--text-muted); margin-bottom:0.75rem;">
        Showing <strong>${list.length}</strong> of ${STATIC_BANK.length} static questions
      </div>

      ${list
        .map((q) => {
          const open = bankFilters.expandedId === q.id;
          const st = state.stats[q.id];
          const isBm = Boolean(state.bookmarks[q.id]);
          const sk = q.id;
          let body = "";
          if (open) {
            const bkShow = state.showDetails !== false;
            if (q.type === "single" || q.type === "multi" || q.type === "truefalse") {
              body = renderChoiceOptionsHtml(q, q.correct, true, false, sk, bkShow);
            } else if (q.type === "cli") {
              body = renderCliHtml(q, q.acceptedAnswers[0], true, false, sk, bkShow);
            } else if (q.type === "matching") {
              const perfect = {};
              q.pairs.forEach((_, i) => { perfect[i] = i; });
              body = renderMatchingHtml(q, perfect, true, false, bkShow);
            } else if (q.type === "ordering") {
              body = renderOrderingHtml(q, q.items.map((_, i) => i), true, false);
            }
          }
          return `
            <div class="bank-item">
              <div class="bank-item-head" data-bk-toggle="${q.id}">
                <div style="flex:1;">
                  ${renderQuestionBadges(q)}
                  <div style="margin-top:0.45rem; font-weight:600; font-size:0.95rem;">${fmtText(q.prompt)}</div>
                </div>
                <div style="display:flex; align-items:center; gap:0.45rem;">
                  ${st ? `<span class="badge ${st.lastResult ? "badge-easy" : "badge-hard"}">${st.lastResult ? "✓" : "✗"}</span>` : ""}
                  <button class="icon-btn icon-only" type="button" data-bk-star="${q.id}" title="Bookmark">${isBm ? "★" : "☆"}</button>
                  <span style="color:var(--text-muted); font-size:0.85rem;">${open ? "▲" : "▼"}</span>
                </div>
              </div>
              ${
                open
                  ? `
                    <div class="bank-item-body">
                      <div style="margin-top:0.9rem;">
                        ${q.exhibit ? `<pre class="q-exhibit">${escapeHtml(q.exhibit)}</pre>` : ""}
                        ${body}
                        ${renderExplanationSummary(q, { answered: true, correct: true }, sk, state.showDetails !== false)}
                      </div>
                    </div>
                  `
                  : ""
              }
            </div>
          `;
        })
        .join("")}
    `;

    const genFn = () => {
      const [dq] = GENERATOR.generateBatch(1, {});
      bankFilters.dynamicSample = dq;
      renderBank();
    };
    document.getElementById("bk-toggle-details").onclick = () => {
      state.showDetails = state.showDetails === false;
      builder.showDetails = state.showDetails;
      saveState();
      renderBank();
      showToast(state.showDetails ? "Answer details ENABLED" : "Answer details DISABLED");
    };
    document.getElementById("btn-gen-sample").onclick = genFn;
    const genAnother = document.getElementById("btn-gen-another");
    if (genAnother) genAnother.onclick = genFn;

    document.getElementById("bk-search").oninput = (e) => {
      bankFilters.search = e.target.value;
      const caret = e.target.selectionStart;
      renderBank();
      const inp = document.getElementById("bk-search");
      inp.focus();
      inp.setSelectionRange(caret, caret);
    };
    document.getElementById("bk-domain").onchange = (e) => { bankFilters.domain = e.target.value; renderBank(); };
    document.getElementById("bk-type").onchange = (e) => { bankFilters.type = e.target.value; renderBank(); };
    document.getElementById("bk-status").onchange = (e) => { bankFilters.status = e.target.value; renderBank(); };

    mainEl.querySelectorAll("[data-bk-toggle]").forEach((el) => {
      el.onclick = () => {
        const id = el.dataset.bkToggle;
        bankFilters.expandedId = bankFilters.expandedId === id ? null : id;
        renderBank();
      };
    });
    mainEl.querySelectorAll("[data-bk-star]").forEach((el) => {
      el.onclick = (e) => {
        e.stopPropagation();
        const id = el.dataset.bkStar;
        if (state.bookmarks[id]) delete state.bookmarks[id];
        else state.bookmarks[id] = true;
        saveState();
        renderBank();
      };
    });

    bindExplanationToggles(null, null, renderBank);
  }

  /* =========================================================
   * RENDER: ANALYTICS, HISTORY & BACKUP
   * ========================================================= */
  function renderAnalytics() {
    const os = computeOverallStats();
    const sortedSubs = os.bySubtopic.slice().sort((a, b) => a.correct / a.attempts - b.correct / b.attempts);

    mainEl.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="section-title" style="font-size:1.45rem;">Performance Analytics &amp; History</h1>
          <p class="section-subtitle">All data is stored locally in your browser. Export anytime for backup across devices.</p>
        </div>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          <button class="btn btn-secondary btn-sm" id="btn-export-json">Export JSON</button>
          <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
            Import JSON <input type="file" id="inp-import-json" accept="application/json" hidden />
          </label>
          <button class="btn btn-danger btn-sm" id="btn-reset-all">Reset Progress</button>
        </div>
      </div>

      <section class="stats-grid">
        <div class="stat-card">
          <span class="stat-label">Tests Completed</span>
          <span class="stat-value">${state.history.length}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Total Answers</span>
          <span class="stat-value">${os.totalAttempts}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Lifetime Accuracy</span>
          <span class="stat-value">${os.totalAttempts ? os.accuracy + "%" : "—"}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Best Scaled Score</span>
          <span class="stat-value">${state.history.length ? Math.max(...state.history.map((h) => h.scaled)) : "—"}</span>
        </div>
      </section>

      <div class="card" style="margin-bottom:1.25rem;">
        <h3 class="section-title" style="margin-bottom:0.85rem;">Official Blueprint Weight vs. Your Accuracy</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Domain</th><th>Exam Weight</th><th>Your Accuracy</th><th>Seen</th><th>Readiness Impact</th></tr>
            </thead>
            <tbody>
              ${META.domains
                .map((d) => {
                  const ds = os.byDomain[d.id];
                  const p = ds.attempts > 0 ? Math.round((ds.correct / ds.attempts) * 100) : null;
                  const status =
                    p === null
                      ? `<span class="badge badge-sub">Not started</span>`
                      : p >= 83
                        ? `<span class="badge badge-easy">Strong (+Pass)</span>`
                        : p >= 70
                          ? `<span class="badge badge-medium">Near target</span>`
                          : `<span class="badge badge-hard">Holding score down</span>`;
                  return `
                    <tr>
                      <td><strong>D${d.number}: ${escapeHtml(d.name)}</strong></td>
                      <td><code>${d.weight}%</code></td>
                      <td>${p === null ? "—" : `<strong>${p}%</strong> (${ds.correct}/${ds.attempts})`}</td>
                      <td>${ds.uniqueAnswered}/${ds.totalBank}</td>
                      <td>${status}</td>
                    </tr>
                  `;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card" style="margin-bottom:1.25rem;">
        <h3 class="section-title" style="margin-bottom:0.85rem;">Past Test History</h3>
        ${
          state.history.length === 0
            ? `<p style="color:var(--text-muted); margin:0;">No completed exams yet. Start a Practice Test or Timed Mock from the Dashboard!</p>`
            : `
              <div class="table-wrap">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Exam / Test</th>
                      <th>Mode</th>
                      <th>Score</th>
                      <th>Scaled</th>
                      <th>Time</th>
                      <th>Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${state.history
                      .map((h) => `
                        <tr>
                          <td>${new Date(h.date).toLocaleDateString()} ${new Date(h.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</td>
                          <td><strong>${escapeHtml(h.title)}</strong></td>
                          <td>${escapeHtml(h.mode)}</td>
                          <td>${h.correct}/${h.total} (${h.pct}%)</td>
                          <td><strong>${h.scaled}</strong></td>
                          <td>${formatDuration(h.elapsedSec)}</td>
                          <td><span class="badge ${h.passed ? "badge-easy" : "badge-hard"}">${h.passed ? "PASS" : "REVIEW"}</span></td>
                        </tr>
                      `)
                      .join("")}
                  </tbody>
                </table>
              </div>
            `
        }
      </div>

      <div class="card">
        <h3 class="section-title" style="margin-bottom:0.85rem;">Subtopic Mastery Breakdown</h3>
        ${
          sortedSubs.length === 0
            ? `<p style="color:var(--text-muted); margin:0;">Answer a few questions to unlock subtopic strength/weakness tracking.</p>`
            : `
              <div class="table-wrap">
                <table class="data-table">
                  <thead>
                    <tr><th>Subtopic</th><th>Domain</th><th>Accuracy</th><th>Attempts</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    ${sortedSubs
                      .map((s) => {
                        const p = Math.round((s.correct / s.attempts) * 100);
                        const d = domainById(s.domain);
                        return `
                          <tr>
                            <td><strong>${escapeHtml(s.subtopic)}</strong></td>
                            <td>${escapeHtml(d.shortName)}</td>
                            <td style="min-width:140px;">
                              <div style="display:flex; align-items:center; gap:0.5rem;">
                                <div class="progress-track" style="flex:1;"><div class="progress-fill" style="width:${p}%; background:${p >= 80 ? "var(--success)" : p >= 65 ? "var(--warn)" : "var(--danger)"};"></div></div>
                                <span>${p}%</span>
                              </div>
                            </td>
                            <td>${s.correct}/${s.attempts}</td>
                            <td><span class="badge ${p >= 80 ? "badge-easy" : p >= 65 ? "badge-medium" : "badge-hard"}">${p >= 80 ? "Exam Ready" : p >= 65 ? "Developing" : "Focus Here"}</span></td>
                          </tr>
                        `;
                      })
                      .join("")}
                  </tbody>
                </table>
              </div>
            `
        }
      </div>
    `;

    document.getElementById("btn-export-json").onclick = () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ccna-200-301-progress-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("Progress exported!");
    };

    document.getElementById("inp-import-json").onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          state = Object.assign(defaultState(), parsed);
          saveState();
          applyTheme(state.theme || "light");
          renderAnalytics();
          showToast("Progress imported successfully!");
        } catch {
          showToast("Invalid JSON backup file.");
        }
      };
      reader.readAsText(file);
    };

    document.getElementById("btn-reset-all").onclick = () => {
      if (!confirm("Reset all test history, accuracy stats, bookmarks, and notes? This cannot be undone.")) return;
      const keepTheme = state.theme;
      state = defaultState();
      state.theme = keepTheme;
      saveState();
      renderAnalytics();
      showToast("All progress reset.");
    };
  }

  /* =========================================================
   * MODALS: SUBNET CALCULATOR, CHEAT SHEET, SHORTCUTS
   * ========================================================= */
  function openModal(title, html) {
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modalRoot.classList.remove("hidden");
  }

  function closeModal() {
    modalRoot.classList.add("hidden");
  }

  function openSubnetCalculator() {
    openModal(
      "IPv4 Subnet & Wildcard Calculator",
      `
        <div style="display:flex; gap:0.6rem; flex-wrap:wrap; align-items:end;">
          <div style="flex:2; min-width:170px;">
            <label style="font-size:0.78rem; font-weight:700; display:block; margin-bottom:0.25rem;">IPv4 Address</label>
            <input class="text-input" id="sc-ip" value="172.16.45.138" />
          </div>
          <div style="flex:1; min-width:100px;">
            <label style="font-size:0.78rem; font-weight:700; display:block; margin-bottom:0.25rem;">CIDR Prefix</label>
            <select class="select-input" id="sc-prefix">
              ${Array.from({ length: 23 }, (_, i) => 8 + i)
                .map((p) => `<option value="${p}" ${p === 26 ? "selected" : ""}>/${p}</option>`)
                .join("")}
            </select>
          </div>
          <button class="btn btn-primary" id="sc-calc-btn" type="button">Calculate</button>
        </div>
        <div id="sc-output"></div>
      `
    );

    function runCalc() {
      const ipStr = document.getElementById("sc-ip").value.trim();
      const prefix = Number(document.getElementById("sc-prefix").value);
      const parts = ipStr.split(".").map(Number);
      const out = document.getElementById("sc-output");
      if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
        out.innerHTML = `<div class="tip-callout" style="background:var(--danger-bg); border-color:var(--danger-border);">Enter a valid IPv4 address (each octet 0–255).</div>`;
        return;
      }
      const ipInt = (((parts[0] << 24) >>> 0) + ((parts[1] << 16) >>> 0) + ((parts[2] << 8) >>> 0) + (parts[3] >>> 0)) >>> 0;
      const maskInt = (0xffffffff << (32 - prefix)) >>> 0;
      const wildInt = (~maskInt) >>> 0;
      const netInt = (ipInt & maskInt) >>> 0;
      const bcastInt = (netInt | wildInt) >>> 0;
      const total = Math.pow(2, 32 - prefix);
      const usable = prefix >= 31 ? 0 : total - 2;
      const fmt = (n) => `${(n >>> 24) & 255}.${(n >>> 16) & 255}.${(n >>> 8) & 255}.${n & 255}`;
      const bin = (n) => [24, 16, 8, 0].map((s) => ((n >>> s) & 255).toString(2).padStart(8, "0")).join(".");
      const isPrivate =
        parts[0] === 10 ||
        (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) ||
        (parts[0] === 192 && parts[1] === 168);

      out.innerHTML = `
        <div class="calc-grid">
          <div class="calc-cell"><small>Network ID</small><strong>${fmt(netInt)}/${prefix}</strong></div>
          <div class="calc-cell"><small>Broadcast Address</small><strong>${fmt(bcastInt)}</strong></div>
          <div class="calc-cell"><small>Subnet Mask</small><strong>${fmt(maskInt)}</strong></div>
          <div class="calc-cell"><small>Wildcard Mask (ACL/OSPF)</small><strong>${fmt(wildInt)}</strong></div>
          <div class="calc-cell"><small>First Usable Host</small><strong>${prefix >= 31 ? "N/A" : fmt((netInt + 1) >>> 0)}</strong></div>
          <div class="calc-cell"><small>Last Usable Host</small><strong>${prefix >= 31 ? "N/A" : fmt((bcastInt - 1) >>> 0)}</strong></div>
          <div class="calc-cell"><small>Usable / Total IPs</small><strong>${usable.toLocaleString()} / ${total.toLocaleString()}</strong></div>
          <div class="calc-cell"><small>RFC 1918 Space</small><strong>${isPrivate ? "Private" : "Public / Special"}</strong></div>
        </div>
        <pre class="q-exhibit" style="margin-top:0.85rem; margin-bottom:1rem; font-size:0.78rem;">IP   : ${bin(ipInt)}
Mask : ${bin(maskInt)}
Net  : ${bin(netInt)}
Wild : ${bin(wildInt)}</pre>
        <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin-bottom:0.4rem;">Quick CIDR Cheat Table (Click any row to apply)</div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Prefix</th><th>Subnet Mask</th><th>Wildcard</th><th>Block</th><th>Usable Hosts</th></tr></thead>
            <tbody>
              ${[21, 22, 23, 24, 25, 26, 27, 28, 29, 30]
                .map((p) => {
                  const m = (0xffffffff << (32 - p)) >>> 0;
                  const w = (~m) >>> 0;
                  const b = Math.pow(2, 32 - p);
                  return `<tr class="cidr-row-clickable" data-pick-cidr="${p}">
                    <td><code>/${p}</code></td>
                    <td><code>${fmt(m)}</code></td>
                    <td><code>${fmt(w)}</code></td>
                    <td>${b.toLocaleString()}</td>
                    <td><strong>${(b - 2).toLocaleString()}</strong></td>
                  </tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      `;
      out.querySelectorAll("[data-pick-cidr]").forEach((tr) => {
        tr.onclick = () => {
          document.getElementById("sc-prefix").value = tr.dataset.pickCidr;
          runCalc();
        };
      });
    }

    document.getElementById("sc-calc-btn").onclick = runCalc;
    document.getElementById("sc-ip").oninput = runCalc;
    document.getElementById("sc-prefix").onchange = runCalc;
    runCalc();
  }

  function openCheatSheet() {
    const qr = META.quickReference;
    openModal(
      "CCNA 200-301 Quick Reference Cheat Sheet",
      `
        <h4 style="margin:0 0 0.45rem;">Administrative Distances (Lower Wins)</h4>
        <div class="table-wrap" style="margin-bottom:1.1rem;">
          <table class="data-table"><thead><tr><th>Routing Source</th><th>AD</th></tr></thead><tbody>
            ${qr.adminDistances.map((x) => `<tr><td>${x.source}</td><td><code>${x.ad}</code></td></tr>`).join("")}
          </tbody></table>
        </div>

        <h4 style="margin:0 0 0.45rem;">Well-Known TCP / UDP Ports</h4>
        <div class="table-wrap" style="margin-bottom:1.1rem;">
          <table class="data-table"><thead><tr><th>Protocol</th><th>Transport</th><th>Port</th></tr></thead><tbody>
            ${qr.ports.map((x) => `<tr><td>${x.proto}</td><td>${x.transport}</td><td><code>${x.port}</code></td></tr>`).join("")}
          </tbody></table>
        </div>

        <h4 style="margin:0 0 0.45rem;">Syslog Severity Levels (0 = Worst, 7 = Debug)</h4>
        <div class="table-wrap" style="margin-bottom:1.1rem;">
          <table class="data-table"><thead><tr><th>Level</th><th>Keyword</th><th>Meaning</th></tr></thead><tbody>
            ${qr.syslogLevels.map((x) => `<tr><td><code>${x.level}</code></td><td><strong>${x.name}</strong></td><td>${x.desc}</td></tr>`).join("")}
          </tbody></table>
        </div>

        <h4 style="margin:0 0 0.45rem;">Essential Multicast Addresses</h4>
        <div class="table-wrap">
          <table class="data-table"><thead><tr><th>Address</th><th>Purpose</th></tr></thead><tbody>
            ${qr.multicastAddresses.map((x) => `<tr><td><code>${x.addr}</code></td><td>${x.usage}</td></tr>`).join("")}
          </tbody></table>
        </div>
      `
    );
  }

  function openExamGuideModal() {
    openModal(
      "CCNA 200-301 v1.1 — Real Exam Blueprint & 4-Week Pass Roadmap",
      `
        <div class="bd-row ok" style="margin-bottom:1rem;">
          <strong class="bd-title">📋 Official Real Exam Pattern</strong>
          <div><strong>Duration:</strong> 120 minutes (no pause) · <strong>Items:</strong> ~100–120 questions + 3–4 hands-on CLI Lab/Simlets · <strong>Passing Score:</strong> ~825 / 1000 · <strong>Important:</strong> You <strong>cannot go back</strong> to previous questions on the real Cisco exam!</div>
        </div>
        <h4 style="margin:0 0 0.45rem;">⏱️ Exam-Day Time Management Rule</h4>
        <ul style="margin:0 0 1rem; padding-left:1.3rem; font-size:0.88rem; line-height:1.6;">
          <li>Multiple-choice / drag-drop: aim for <strong>~45–60 seconds each</strong> (use our <code>×</code> strike-out button!).</li>
          <li>Hands-on CLI Labs (Simlets): budget <strong>~5–7 minutes each</strong> and always verify with <code>show</code> commands (<code>show ip int br</code>, <code>show ip ospf neighbor</code>, <code>show etherchannel summary</code>).</li>
          <li>Never leave any question blank — Cisco gives <strong>no penalty for guessing</strong>, and partial credit exists on some multi-select/drag-drop items.</li>
        </ul>
        <h4 style="margin:0 0 0.45rem;">📅 4-Week Pass Plan Using This Site</h4>
        <div class="table-wrap" style="margin-bottom:1rem;">
          <table class="data-table">
            <thead><tr><th>Week</th><th>Focus</th><th>Daily Action</th></tr></thead>
            <tbody>
              <tr><td><strong>Week 1</strong></td><td>D1 Fundamentals + D2 Access</td><td>20 Qs/day (Tutor, Details ON) + Subnetting Dynamic Lab + Flashcards</td></tr>
              <tr><td><strong>Week 2</strong></td><td>D3 IP Connectivity (25%!)</td><td>Drill Routing Table, LPM, Static/Floating, OSPF &amp; HSRP + CLI practice</td></tr>
              <tr><td><strong>Week 3</strong></td><td>D4 Services + D5 Security + D6 v1.1</td><td>ACLs, NAT, DHCP Snooping, DAI, Syslog, REST, Ansible, Terraform, AI/ML</td></tr>
              <tr><td><strong>Week 4</strong></td><td>Full Mock Exams (Target ≥ 85%)</td><td>Take 30-Q &amp; 60-Q Timed Mocks (Details OFF) → Retry Missed → Cheat Sheet review</td></tr>
            </tbody>
          </table>
        </div>
        <h4 style="margin:0 0 0.45rem;">⚡ Top 10 Real Cisco Exam Traps</h4>
        <ol style="margin:0; padding-left:1.3rem; font-size:0.86rem; line-height:1.65;">
          <li><strong>Longest Prefix Match</strong> beats AD and metric when forwarding packets!</li>
          <li><strong>OSPF Process ID</strong> is local only — doesn’t need to match (Area ID &amp; timers do!).</li>
          <li><strong>OSPF DR/BDR election</strong> is non-preemptive — higher priority joining later won’t take over.</li>
          <li><strong><code>passive-interface default</code></strong> kills neighbor adjacency on uplinks unless you run <code>no passive-interface</code>.</li>
          <li><strong><code>switchport trunk allowed vlan X</code></strong> without <code>add</code> wipes all existing VLANs!</li>
          <li><strong>Dynamic Auto + Auto</strong> = Access port (never trunk!).</li>
          <li><strong>Implicit <code>deny any</code></strong> sits invisibly at the end of EVERY ACL.</li>
          <li><strong>NAT missing <code>ip nat inside</code> / <code>outside</code></strong> = empty translation table!</li>
          <li><strong>HSRP <code>preempt</code> is OFF</strong> by default (VRRP is ON by default).</li>
          <li><strong>Syslog 0 = Emergency (worst)</strong>, 7 = Debugging (noisiest) — <code>logging trap X</code> sends 0 through X.</li>
        </ol>
      `
    );
  }

  function openShortcuts() {
    openModal(
      "Keyboard Shortcuts",
      `
        <table class="data-table">
          <tbody>
            <tr><td><code>A</code> – <code>F</code></td><td>Select answer option A through F</td></tr>
            <tr><td><code>Enter</code></td><td>Check Answer (Tutor mode) or advance Next</td></tr>
            <tr><td><code>←</code> / <code>→</code></td><td>Previous / Next question</td></tr>
            <tr><td><code>F</code></td><td>Flag / unflag current question for review</td></tr>
            <tr><td><code>B</code></td><td>Bookmark / unbookmark current question</td></tr>
            <tr><td><code>Space</code></td><td>Flip card in Flashcards mode</td></tr>
            <tr><td><code>1</code> / <code>2</code> / <code>3</code></td><td>Rate flashcard: Again / Hard / Good</td></tr>
            <tr><td><code>Esc</code></td><td>Close modal dialogs</td></tr>
          </tbody>
        </table>
      `
    );
  }

  /* =========================================================
   * GLOBAL RENDER & EVENTS
   * ========================================================= */
  function render() {
    if (currentView === "dashboard") renderDashboard();
    else if (currentView === "builder") renderBuilder();
    else if (currentView === "flashcards") renderFlashcards();
    else if (currentView === "exam") renderExam();
    else if (currentView === "report") renderReport();
    else if (currentView === "bank") renderBank();
    else if (currentView === "analytics") renderAnalytics();
  }

  // Top nav bindings
  document.getElementById("nav-brand").onclick = () => switchView("dashboard");
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.onclick = () => switchView(btn.dataset.view);
  });
  document.getElementById("btn-subnet-calc").onclick = openSubnetCalculator;
  document.getElementById("btn-cheatsheet").onclick = openCheatSheet;
  document.getElementById("btn-shortcuts").onclick = openShortcuts;
  document.getElementById("btn-theme").onclick = () => applyTheme(state.theme === "dark" ? "light" : "dark");
  document.getElementById("modal-close").onclick = closeModal;
  modalRoot.onclick = (e) => { if (e.target === modalRoot) closeModal(); };

  // Global keyboard shortcuts during active exam & flashcards
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeModal(); return; }
    const tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    if (!modalRoot.classList.contains("hidden")) return;

    // Flashcard hotkeys
    if (currentView === "flashcards" && fcState.deck.length > 0) {
      if (e.code === "Space") { e.preventDefault(); fcState.flipped = !fcState.flipped; renderFlashcards(); return; }
      if (e.key === "1") { rateCurrentFlashcard("again"); return; }
      if (e.key === "2") { rateCurrentFlashcard("hard"); return; }
      if (e.key === "3") { rateCurrentFlashcard("good"); return; }
      if (e.key === "ArrowLeft" && fcState.index > 0) { fcState.index--; fcState.flipped = false; renderFlashcards(); return; }
      if (e.key === "ArrowRight" && fcState.index < fcState.deck.length - 1) { fcState.index++; fcState.flipped = false; renderFlashcards(); return; }
      return;
    }

    if (currentView !== "exam" || !session || sessionPaused) return;

    const q = session.questions[session.index];
    const key = q._key;
    const kbFeedback = session.showDetails !== false || session.mode !== "exam";
    const isRevealed = Boolean(session.checked[key]) && kbFeedback;
    const upper = e.key.toUpperCase();

    if (e.key === "ArrowLeft" && session.index > 0) {
      session.index--; activeMatchLeft = null; renderExam(); return;
    }
    if (e.key === "ArrowRight" && session.index < session.questions.length - 1) {
      goNext(); return;
    }
    if (e.key === "Enter") {
      if (kbFeedback && !isRevealed) doCheckCurrent();
      else if (session.index < session.questions.length - 1) goNext();
      return;
    }
    if (upper === "B" && !q.dynamic) {
      if (state.bookmarks[q.id]) delete state.bookmarks[q.id];
      else state.bookmarks[q.id] = true;
      saveState(); renderExam(); return;
    }
    if (upper === "F" && !(q.options && q.options.some((o) => o.id === "F"))) {
      session.flagged[key] = !session.flagged[key];
      persistInProgress(); renderExam(); return;
    }
    if (!isRevealed && (q.type === "single" || q.type === "multi" || q.type === "truefalse")) {
      const opt = q.options.find((o) => o.id === upper);
      if (opt) {
        if (q.type === "single" || q.type === "truefalse") {
          session.answers[key] = [opt.id];
          if (kbFeedback) { doCheckCurrent(); return; }
        } else {
          const cur = Array.isArray(session.answers[key]) ? session.answers[key].slice() : [];
          const idx = cur.indexOf(opt.id);
          if (idx >= 0) cur.splice(idx, 1);
          else { if (cur.length >= q.correct.length) cur.shift(); cur.push(opt.id); }
          session.answers[key] = cur;
        }
        persistInProgress();
        renderExam();
      }
    }
  });

  // Client-side crash guard so no user ever hits a blank white screen
  function renderRecoveryScreen(errMsg) {
    mainEl.innerHTML = `
      <div class="card" style="max-width:560px; margin:3rem auto; text-align:center;">
        <h2 style="margin-top:0;">Something interrupted the view</h2>
        <p style="color:var(--text-secondary); font-size:0.9rem;">Your saved progress is safe. Click below to return cleanly to the Dashboard.</p>
        ${errMsg ? `<pre class="q-exhibit" style="text-align:left; font-size:0.76rem;">${escapeHtml(errMsg)}</pre>` : ""}
        <div style="display:flex; gap:0.6rem; justify-content:center; flex-wrap:wrap;">
          <button class="btn btn-primary" id="btn-recover-home" type="button">Return to Dashboard</button>
          <button class="btn btn-secondary" id="btn-recover-clear-session" type="button">Clear Active Session</button>
        </div>
      </div>
    `;
    document.getElementById("btn-recover-home").onclick = () => switchView("dashboard");
    document.getElementById("btn-recover-clear-session").onclick = () => {
      state.inProgress = null;
      session = null;
      saveState();
      switchView("dashboard");
    };
  }

  window.addEventListener("error", (ev) => {
    try { renderRecoveryScreen(ev.message || "Unexpected runtime error"); } catch {}
  });
  window.addEventListener("unhandledrejection", (ev) => {
    try { renderRecoveryScreen(String(ev.reason || "Unhandled promise rejection")); } catch {}
  });

  // Boot
  builder.showDetails = state.showDetails !== false;
  applyTheme(state.theme || "light");
  render();
})();
