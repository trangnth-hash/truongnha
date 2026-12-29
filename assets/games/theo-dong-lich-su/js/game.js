/**
 * Theo Dòng Lịch Sử — Core Game Engine & UI Controller
 */
(() => {
  'use strict';

  const STAGE_W = 2234;
  const STAGE_H = 1080;
  const MAX_TEAM_NAME_LEN = 16;
  const POINTS_PER_QUESTION = 100;
  const WARNING_THRESHOLD_SEC = 10;
  const TEAM_TIMEOUT_DISPLAY_MS = 2000;
  const TEAM_TURN_READY_DELAY_MS = 450;
  const TEAM_TURN_READY_REDUCED_DELAY_MS = 160;

  const TEAMS_META = [
    { id: 1, defaultName: 'Kính Tròn', avatar: 'assets/common/Property%201=ava_01.png?v=2' },
    { id: 2, defaultName: 'Nơ Xinh', avatar: 'assets/common/Property%201=ava_02.png?v=2' },
    { id: 3, defaultName: 'Tóc Mai', avatar: 'assets/common/Property%201=ava_03.png?v=2' },
    { id: 4, defaultName: 'Mũ Nhỏ', avatar: 'assets/common/Property%201=ava_04.png?v=2' },
  ];

  const DIFFICULTY_LABELS = {
    easy: 'Dễ',
    normal: 'Bình thường',
    hard: 'Khó',
  };

  const ESSENTIAL_ASSETS = [
    'assets_opt/bg-splash.jpg',
    'assets_opt/bg-map.jpg',
    'assets_opt/top_team.png',
    'assets_opt/bot_dock.png',
    'assets_opt/scroll.png',
    'assets_opt/logo.png',
    'assets_opt/char.png',
    'assets_opt/card_default.png',
    'assets_opt/card_correct.png',
    'assets_opt/card_incorrect.png',
    'assets_opt/modal_big.png',
    'assets_opt/modal_mid.png',
    'assets_opt/modal_small.png',
    'assets_opt/btn_pill_orange.png',
    'assets_opt/btn_pill_light.png',
    'assets_opt/btn_pill_orange_wide.png',
    'assets_opt/year_wide.png',
    'assets/common/top_individual.png',
    'assets/common/correct.png',
    'assets/common/incorrect.png',
    'assets/common/edit.png',
    'assets/common/setup_turn.png',
    'assets/common/setup_level.png',
    'assets/common/setup_time.png',
    'assets/common/frame_1_selected.png',
    'assets/common/frame_1_unselected.png',
    'assets/common/frame_2_selected.png',
    'assets/common/frame_2_unselected.png',
    'assets/buttons/Property%201=c%C3%A1%20nh%C3%A2n.png?v=2',
    'assets/buttons/Property%201=%C4%91%E1%BB%99i%20ch%C6%A1i.png?v=2',
    'assets/buttons/Property%201=b%E1%BA%AFt%20%C4%91%E1%BA%A7u.png',
    'assets/buttons/Property%201=ti%E1%BA%BFp%20t%E1%BB%A5c.png',
    'assets/buttons/Property%201=check.png',
    'assets/buttons/Property%201=next.png',
    'assets/buttons/Property%201=sound.png',
    'assets/buttons/Property%201=suggestion.png',
    'assets/buttons/Property%201=k%E1%BA%BFt%20th%C3%BAc.png',
    'assets/buttons/Property%201=end%20game.png',
    'assets/buttons/Property%201=tutorial.png',
    'assets/buttons/Property%201=ch%C6%A1i%20ti%E1%BA%BFp.png',
    'assets/buttons/Property%201=ch%C6%A1i%20l%E1%BA%A1i.png',
    'assets/buttons/Property%201=home.png',
    'assets/buttons/back.png',
    'assets/buttons/close.png',
    'assets_opt/btn_info.png',
    'assets/buttons/btn_%C4%91a%CC%83%20hie%CC%82%CC%89u.png',
    'assets/common/Progress.png',
    'assets/common/year.png',
    'assets/common/arrow.png',
    'assets_opt/time_notch_clean.png',
    'assets/common/team%20name.png',
    'assets/common/s%E1%BB%91%20c%C3%A2u.png',
    'assets/common/popup.png',
    'assets/common/Property%201=correct.png',
    'assets/common/Property%201=incorrect.png',
    'assets/common/Property%201=tick.png',
    'assets/common/Property%201=untick.png',
    'assets/common/Property%201=ava_01.png?v=2',
    'assets/common/Property%201=ava_02.png?v=2',
    'assets/common/Property%201=ava_03.png?v=2',
    'assets/common/Property%201=ava_04.png?v=2',
    'assets/common/Property%201=rank1.png',
    'assets/common/Property%201=rank2.png',
    'assets/common/Property%201=rank3.png',
    'assets/common/Property%201=rank4.png',
    'assets/common/titile_long.png',
    'assets/common/titile_mid.png',
    'assets/common/titile_short.png',
  ];

  // ================= APPLICATION STATE =================
  const state = {
    phase: 'loading', // loading | home | setup | instruction | playing | confirm-answer | grading | timeout | review | revealed | end-confirm | results | quit
    currentScreen: 'loading',
    mode: 'individual', // 'individual' | 'team'

    // Individual setup
    indQuestionCount: 4,
    indDifficulty: 'normal',

    // Team setup
    selectedTeamIds: [1, 2],
    teamNames: {
      1: TEAMS_META[0].defaultName,
      2: TEAMS_META[1].defaultName,
      3: TEAMS_META[2].defaultName,
      4: TEAMS_META[3].defaultName,
    },
    editingTeamId: null,
    teamTurnsPerTeam: 2,
    teamTimeSec: 90,

    // Active match
    sessionToken: 0,
    turnToken: 0,
    questions: [],
    questionRecords: [], // { questionIdx, status: 'pending'|'correct'|'wrong'|'timeout'|'revealed', points, teamIdx }
    currentQuestionIdx: 0,
    questionsCompleted: 0,
    individualScore: 0,
    teams: [], // { id, name, avatar, score }
    turnTeamOrder: [],
    activeTeamIdx: 0,
    endedEarly: false,

    // Current turn board state
    slots: [],
    tray: [],
    slotGradeResults: [],
    savedSubmission: null,
    turnGraded: false,
    turnOutcome: 'pending', // 'pending' | 'correct' | 'wrong' | 'timeout' | 'revealed'
    lastAnswerCorrect: false,
    selectedCard: null,

    // Timer (Team mode)
    turnRemainingMs: 0,
    turnEndEpochMs: 0,
    timerRunning: false,
    lastWarnSec: -1,
    timerInterval: null,

    // Tracked UI timers & modals
    autoFinishTimeout: null,
    timeoutAdvanceTimeout: null,
    timeoutScoreSfxTimer: null,
    turnStartDelayTimeout: null,
    turnStartRafId: null,
    turnFocusTimer: null,
    modalCloseTimer: null,
    activeModal: null,
    pausedFromPhase: null,
    tutorialContext: 'individual',
    lastCardDetailTrigger: null,
    cardDetailOpenCount: 0,

    // Drag & responsive state
    drag: null,
    stageScale: 0.5,
    isPortraitBlocked: false,
    pausedByPortrait: false,
  };

  function prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  // ================= DOM REFERENCES =================
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  const stageEl = $('#stage');
  const viewportEl = $('#viewport');
  const safeAreaEl = $('#stage-safe-area');
  const portraitOverlayEl = $('#portrait-rotate-overlay');
  const bgSplashEl = $('#bg-splash');
  const bgMapEl = $('#bg-map');

  const screens = {
    loading: $('#screen-loading'),
    home: $('#screen-home'),
    'ind-setup': $('#screen-ind-setup'),
    'choose-team': $('#screen-choose-team'),
    'team-setup': $('#screen-team-setup'),
    game: $('#screen-game'),
    quit: $('#screen-quit'),
  };

  // ================= STAGE SCALING & RESPONSIVE =================
  function fitStage() {
    const vv = window.visualViewport;
    const rawW = window.innerWidth || document.documentElement.clientWidth || 1280;
    const rawH = window.innerHeight || document.documentElement.clientHeight || 720;
    const vw = vv ? vv.width : rawW;
    const vh = vv ? vv.height : rawH;

    const isTouchOrMobile =
      (window.matchMedia &&
        (window.matchMedia('(pointer: coarse)').matches ||
          window.matchMedia('(hover: none)').matches)) ||
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '') ||
      (navigator.maxTouchPoints > 0 && Math.min(rawW, rawH) <= 1024);

    const activeEl = document.activeElement;
    const isEditingInput = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA');

    if (viewportEl) {
      if (vv && !isEditingInput && (Math.abs(vv.width - rawW) > 1 || Math.abs(vv.height - rawH) > 1 || vv.offsetTop !== 0 || vv.offsetLeft !== 0)) {
        viewportEl.style.left = `${vv.offsetLeft}px`;
        viewportEl.style.top = `${vv.offsetTop}px`;
        viewportEl.style.width = `${vv.width}px`;
        viewportEl.style.height = `${vv.height}px`;
      } else {
        viewportEl.style.left = '';
        viewportEl.style.top = '';
        viewportEl.style.width = '';
        viewportEl.style.height = '';
      }
    }

    const basisW = isEditingInput ? rawW : vw;
    const basisH = isEditingInput ? rawH : vh;

    const wasPortraitBlocked = state.isPortraitBlocked;
    const shouldBlockPortrait =
      isEditingInput && wasPortraitBlocked && rawW < rawH
        ? true
        : basisW < basisH && (basisW <= 767 || (isTouchOrMobile && basisW < 900));

    state.isPortraitBlocked = shouldBlockPortrait;
    if (viewportEl) {
      viewportEl.classList.toggle('is-portrait-blocked', shouldBlockPortrait);
    }
    if (portraitOverlayEl) {
      portraitOverlayEl.classList.toggle('hidden', !shouldBlockPortrait);
    }

    if (!wasPortraitBlocked && shouldBlockPortrait) {
      cancelActiveDrag();
      if (isEditingInput && activeEl.blur) activeEl.blur();
      if (
        state.mode === 'team' &&
        state.phase === 'playing' &&
        (state.timerRunning || state.turnStartDelayTimeout || state.turnStartRafId)
      ) {
        state.pausedByPortrait = true;
        clearPendingTurnStartTimer();
        pauseTimer();
      }
    } else if (wasPortraitBlocked && !shouldBlockPortrait && state.pausedByPortrait) {
      state.pausedByPortrait = false;
      if (
        state.mode === 'team' &&
        state.phase === 'playing' &&
        !state.turnGraded &&
        state.activeModal === null &&
        state.turnRemainingMs > 0
      ) {
        startTimer();
      }
    }

    const availW = Math.max(200, (safeAreaEl && safeAreaEl.clientWidth) || basisW);
    const availH = Math.max(120, (safeAreaEl && safeAreaEl.clientHeight) || basisH);
    const scale = Math.min(availW / STAGE_W, availH / STAGE_H);
    const extraX = Math.max(0, (availW / scale - STAGE_W) / 2);
    const extraY = Math.max(0, (availH / scale - STAGE_H) / 2);
    state.stageScale = scale;
    state.stageExtraX = extraX;
    state.stageExtraY = extraY;
    stageEl.style.setProperty('--stage-scale', String(scale));
    stageEl.style.setProperty('--stage-extra-x', `${extraX.toFixed(4)}px`);
    stageEl.style.setProperty('--stage-extra-y', `${extraY.toFixed(4)}px`);
    stageEl.style.transform = `translate(-50%, -50%) scale(${scale})`;
  }

  // ================= AUDIO & SOUND UI =================
  function syncSoundButtons() {
    const muted = window.SoundFX.isMuted();
    $$('.sound-muted-slash').forEach((slash) => {
      slash.classList.toggle('hidden', !muted);
    });
    const label = muted ? 'Âm thanh đang tắt. Bấm để bật' : 'Âm thanh đang bật. Bấm để tắt';
    ['#btn-global-sound', '#btn-game-sound', '#btn-ind-sound', '#btn-choose-sound', '#btn-team-sound'].forEach((id) => {
      const btn = $(id);
      if (btn) {
        btn.setAttribute('aria-label', label);
        btn.setAttribute('aria-pressed', String(!muted));
      }
    });
  }

  function handleUserGestureUnlock() {
    window.SoundFX.unlock();
    if (
      !window.SoundFX.isMuted() &&
      state.currentScreen !== 'loading' &&
      state.currentScreen !== 'quit' &&
      state.phase !== 'results'
    ) {
      window.SoundFX.startBgm();
    }
  }

  // ================= TIMER & CLEANUP =================
  function clearPendingTurnStartTimer() {
    if (state.turnStartDelayTimeout) {
      clearTimeout(state.turnStartDelayTimeout);
      state.turnStartDelayTimeout = null;
    }
    if (state.turnStartRafId) {
      cancelAnimationFrame(state.turnStartRafId);
      state.turnStartRafId = null;
    }
  }

  function clearPendingTimeoutTransition() {
    if (state.timeoutAdvanceTimeout) {
      clearTimeout(state.timeoutAdvanceTimeout);
      state.timeoutAdvanceTimeout = null;
    }
    if (state.timeoutScoreSfxTimer) {
      clearTimeout(state.timeoutScoreSfxTimer);
      state.timeoutScoreSfxTimer = null;
    }
    clearPendingTurnStartTimer();
  }

  function clearAllTimers() {
    if (state.timerInterval) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
    state.timerRunning = false;
    if (state.autoFinishTimeout) {
      clearTimeout(state.autoFinishTimeout);
      state.autoFinishTimeout = null;
    }
    clearPendingTimeoutTransition();
    if (state.turnFocusTimer) {
      clearTimeout(state.turnFocusTimer);
      state.turnFocusTimer = null;
    }
    if (state.modalCloseTimer) {
      clearTimeout(state.modalCloseTimer);
      state.modalCloseTimer = null;
    }
    clearFxLayer();
  }

  function hideTurnFocusToast() {
    if (state.turnFocusTimer) {
      clearTimeout(state.turnFocusTimer);
      state.turnFocusTimer = null;
    }
    const toast = $('#turn-focus-toast');
    if (toast) {
      toast.classList.add('hidden');
      toast.classList.remove('is-animating');
    }
  }

  function clearFxLayer() {
    const fx = $('#fx-layer');
    if (fx) fx.innerHTML = '';
    hideTurnFocusToast();
  }

  function showTurnFocusToast(team, { force = false } = {}) {
    if (!team) return;
    if (!force && (prefersReducedMotion() || window.__TDLS_FAST_LOAD__)) return;
    const toast = $('#turn-focus-toast');
    const ava = $('#turn-focus-avatar');
    const nameEl = $('#turn-focus-name');
    if (!toast || !ava || !nameEl) return;

    ava.src = team.avatar;
    nameEl.textContent = team.name;
    hideTurnFocusToast();
    toast.classList.remove('hidden');
    void toast.offsetWidth;
    toast.classList.add('is-animating');
    state.turnFocusTimer = setTimeout(() => {
      hideTurnFocusToast();
    }, 1480);
  }

  function spawnCelebrationBurst({ originX = 1117, originY = 430, count = 28, spreadX = 560, spreadY = 260 } = {}) {
    if (prefersReducedMotion()) return;
    const fx = $('#fx-layer');
    if (!fx) return;
    const palette = ['#ffd447', '#ff9424', '#e5471c', '#58c918', '#fff3c4', '#f7b731'];
    const created = [];
    for (let i = 0; i < count; i += 1) {
      const p = document.createElement('span');
      const isDiamond = i % 3 === 0;
      p.className = `fx-confetti${isDiamond ? ' is-diamond' : ''}`;
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const dist = 0.4 + Math.random() * 0.65;
      const x0 = originX + (Math.random() - 0.5) * 64;
      const y0 = originY + (Math.random() - 0.5) * 32;
      const x1 = x0 + Math.cos(angle) * spreadX * dist;
      const y1 = y0 + Math.sin(angle) * spreadY * dist + 140 + Math.random() * 140;
      const rot = (Math.random() > 0.5 ? 1 : -1) * (240 + Math.round(Math.random() * 320));
      const w = 12 + Math.round(Math.random() * 10);
      const h = isDiamond ? w : 8 + Math.round(Math.random() * 7);
      const dur = 0.95 + Math.random() * 0.55;

      p.style.setProperty('--fx-w', `${w}px`);
      p.style.setProperty('--fx-h', `${h}px`);
      p.style.setProperty('--fx-color', palette[i % palette.length]);
      p.style.setProperty('--fx-x0', `${Math.round(x0)}px`);
      p.style.setProperty('--fx-y0', `${Math.round(y0)}px`);
      p.style.setProperty('--fx-x1', `${Math.round(x1)}px`);
      p.style.setProperty('--fx-y1', `${Math.round(y1)}px`);
      p.style.setProperty('--fx-rot', `${rot}deg`);
      p.style.setProperty('--fx-dur', `${dur.toFixed(2)}s`);
      fx.appendChild(p);
      created.push(p);
    }
    setTimeout(() => {
      created.forEach((node) => node.remove());
    }, 1650);
  }

  function spawnSlotSparkle(slotIdx) {
    if (prefersReducedMotion()) return;
    const fx = $('#fx-layer');
    const slotEl = $(`#drop-slots-row .drop-slot[data-slot-idx="${slotIdx}"]`);
    const stageRect = stageEl.getBoundingClientRect();
    if (!fx || !slotEl || stageRect.width === 0 || stageRect.height === 0) return;

    const r = slotEl.getBoundingClientRect();
    const center = clientToStageXY(r.left + r.width / 2, r.top + r.height / 2);
    const created = [];
    const total = 6;
    for (let i = 0; i < total; i += 1) {
      const sp = document.createElement('span');
      sp.className = 'fx-slot-sparkle';
      const angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.3;
      const r0 = 40 + Math.random() * 35;
      const r1 = 125 + Math.random() * 65;
      const size = 12 + Math.round(Math.random() * 10);
      sp.style.setProperty('--sp-size', `${size}px`);
      sp.style.setProperty('--sp-x0', `${Math.round(center.x + Math.cos(angle) * r0)}px`);
      sp.style.setProperty('--sp-y0', `${Math.round(center.y + Math.sin(angle) * r0)}px`);
      sp.style.setProperty('--sp-x1', `${Math.round(center.x + Math.cos(angle) * r1)}px`);
      sp.style.setProperty('--sp-y1', `${Math.round(center.y + Math.sin(angle) * r1)}px`);
      fx.appendChild(sp);
      created.push(sp);
    }
    setTimeout(() => {
      created.forEach((node) => node.remove());
    }, 520);
  }

  function triggerScoreBump() {
    if (prefersReducedMotion()) return;
    const target =
      state.mode === 'individual'
        ? $('#ind-score-value')
        : $(`.hud-team-pill[data-team-idx="${state.activeTeamIdx}"] .hud-team-score`);
    if (!target) return;
    target.classList.remove('is-score-bump');
    void target.offsetWidth;
    target.classList.add('is-score-bump');
    target.addEventListener(
      'animationend',
      () => target.classList.remove('is-score-bump'),
      { once: true }
    );
  }

  function formatMMSS(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function renderTimerDisplay() {
    const timerText = $('#team-timer-text');
    const timerNotch = $('#team-timer-notch');
    if (!timerText || !timerNotch) return;
    const sec = Math.max(0, Math.ceil(state.turnRemainingMs / 1000));
    timerText.textContent = formatMMSS(state.turnRemainingMs);
    const warn = state.phase === 'playing' && sec > 0 && sec <= WARNING_THRESHOLD_SEC;
    timerNotch.classList.toggle('is-warning', warn);
    timerNotch.classList.toggle('is-running', Boolean(state.timerRunning && state.phase === 'playing'));
  }

  function startTimer() {
    if (
      state.mode !== 'team' ||
      state.timerRunning ||
      state.phase !== 'playing' ||
      state.currentScreen !== 'game' ||
      state.turnGraded ||
      state.activeModal !== null
    ) {
      return;
    }
    if (state.isPortraitBlocked) {
      state.pausedByPortrait = true;
      return;
    }
    if (state.turnRemainingMs <= 0) {
      handleTurnTimeout(state.turnToken);
      return;
    }
    state.turnEndEpochMs = Date.now() + state.turnRemainingMs;
    state.timerRunning = true;
    if (state.timerInterval) clearInterval(state.timerInterval);
    state.timerInterval = setInterval(tickTimer, 100);
    renderTimerDisplay();
  }

  function pauseTimer() {
    if (!state.timerRunning) return;
    state.turnRemainingMs = Math.max(0, state.turnEndEpochMs - Date.now());
    state.timerRunning = false;
    if (state.timerInterval) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
    renderTimerDisplay();
  }

  function tickTimer() {
    if (
      !state.timerRunning ||
      state.mode !== 'team' ||
      state.phase !== 'playing' ||
      state.turnGraded ||
      state.currentScreen !== 'game'
    ) {
      return;
    }
    const rem = Math.max(0, state.turnEndEpochMs - Date.now());
    state.turnRemainingMs = rem;
    renderTimerDisplay();

    const sec = Math.ceil(rem / 1000);
    if (sec > 0 && sec <= WARNING_THRESHOLD_SEC && sec !== state.lastWarnSec) {
      state.lastWarnSec = sec;
      window.SoundFX.warnTick();
    }

    if (rem <= 0) {
      handleTurnTimeout(state.turnToken);
    }
  }

  // ================= SCREEN NAVIGATION =================
  function showScreen(name) {
    if (name !== 'game') {
      clearPendingTimeoutTransition();
      pauseTimer();
    }
    state.currentScreen = name;
    Object.entries(screens).forEach(([key, el]) => {
      if (el) el.classList.toggle('active', key === name);
    });

    // Full-bleed viewport background selection:
    // - Loading & Home: bg-splash.jpg
    // - Setup, Choose Team, Quit, Individual & Team Gameplay: seamless bg-map.jpg (Team HUD overlays top_team.png inside #stage)
    const useSplashBg = name === 'loading' || name === 'home';

    if (bgSplashEl) bgSplashEl.classList.toggle('hidden', !useSplashBg);
    if (bgMapEl) bgMapEl.classList.toggle('hidden', useSplashBg);

    // Top-right sound button ONLY shown on Home screen per home.jpg mockup
    const globalSound = $('#btn-global-sound');
    if (globalSound) {
      globalSound.classList.toggle('hidden', name !== 'home');
    }
  }

  function closeModals() {
    if (state.modalCloseTimer) {
      clearTimeout(state.modalCloseTimer);
      state.modalCloseTimer = null;
    }
    const backdrop = $('#modal-backdrop');
    backdrop.classList.remove('is-closing');
    backdrop.classList.add('hidden');
    $$('.modal-box').forEach((m) => {
      m.classList.remove('is-closing');
      m.classList.add('hidden');
    });
    const detailImg = $('#card-detail-img');
    if (detailImg) {
      detailImg.onload = null;
      detailImg.onerror = null;
      detailImg.removeAttribute('src');
    }
    state.activeModal = null;
  }

  function openModal(modalId, modalName) {
    if (state.modalCloseTimer) {
      clearTimeout(state.modalCloseTimer);
      state.modalCloseTimer = null;
    }
    hideTurnFocusToast();
    const backdrop = $('#modal-backdrop');
    backdrop.classList.remove('is-closing');
    $$('.modal-box').forEach((m) => {
      m.classList.remove('is-closing');
      m.classList.add('hidden');
    });
    const target = $(`#${modalId}`);
    if (target) target.classList.remove('hidden');
    backdrop.classList.remove('hidden');
    state.activeModal = modalName;
  }

  // ================= PRELOADING =================
  function preloadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(src);
      img.onerror = () => reject(new Error(`Failed to load ${src}`));
      img.src = src;
    });
  }

  async function runPreload() {
    const statusRow = $('#loading-status-row');
    const errorBox = $('#loading-error-box');
    statusRow.classList.remove('hidden');
    errorBox.classList.add('hidden');
    state.phase = 'loading';
    showScreen('loading');

    try {
      const fontPromise =
        document.fonts && document.fonts.load
          ? Promise.all([
              document.fonts.load('400 48px "SVN-A Love Of Thunder"', 'THIẾT LẬP TRÒ CHƠI ĐỘI'),
              document.fonts.load('600 32px "Barlow"', 'Khởi nghĩa Tiếng Việt'),
              document.fonts.load('700 32px "Barlow"', 'Khởi nghĩa Tiếng Việt'),
              document.fonts.load('800 48px "Barlow"', 'Khởi nghĩa Tiếng Việt'),
              document.fonts.ready,
            ])
          : Promise.resolve();
      const reducedMotion =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const unrollIntroPromise =
        reducedMotion || window.__TDLS_FAST_LOAD__
          ? Promise.resolve()
          : new Promise((resolve) => setTimeout(resolve, 1480));
      await Promise.all([fontPromise, unrollIntroPromise, ...ESSENTIAL_ASSETS.map(preloadImage)]);
      if (state.currentScreen !== 'loading') return;
      state.phase = 'home';
      showScreen('home');
      syncSoundButtons();
    } catch (err) {
      console.error('[Theo Dòng Lịch Sử] Preload error:', err);
      statusRow.classList.add('hidden');
      errorBox.classList.remove('hidden');
    }
  }

  // ================= SETUP SCREENS =================
  function syncSetupGroup(containerId, value, { animate = false } = {}) {
    const container = $(`#${containerId}`);
    if (!container) return;
    Array.from(container.querySelectorAll('.setup-option-pill')).forEach((btn) => {
      const wasSelected = btn.classList.contains('selected');
      const selected = String(btn.dataset.value) === String(value);
      btn.classList.toggle('selected', selected);
      btn.setAttribute('aria-checked', String(selected));
      const badgeImg = btn.querySelector('.radio-badge img');
      if (badgeImg) {
        badgeImg.src = selected
          ? 'assets/common/Property%201=tick.png'
          : 'assets/common/Property%201=untick.png';
      }
      if (animate && selected && !wasSelected) {
        btn.classList.remove('is-just-selected');
        void btn.offsetWidth;
        btn.classList.add('is-just-selected');
        btn.addEventListener(
          'animationend',
          (ev) => {
            if (ev.target === btn) btn.classList.remove('is-just-selected');
          },
          { once: true }
        );
      } else if (!selected) {
        btn.classList.remove('is-just-selected');
      }
    });
  }

  function renderIndividualSetup({ animateContainerId = null } = {}) {
    syncSetupGroup('ind-count-options', state.indQuestionCount, {
      animate: animateContainerId === 'ind-count-options',
    });
    syncSetupGroup('ind-diff-options', state.indDifficulty, {
      animate: animateContainerId === 'ind-diff-options',
    });
  }

  function setTeamFeedback(msg = '') {
    const el = $('#team-select-feedback');
    if (el) el.textContent = msg;
  }

  function renderCardNameView(nameArea, meta, teamName) {
    nameArea.innerHTML = '';
    const nameSpan = document.createElement('span');
    nameSpan.className = 'team-name-display';
    if (teamName.length >= 15) nameSpan.classList.add('is-very-long-name');
    else if (teamName.length >= 12) nameSpan.classList.add('is-long-name');
    nameSpan.textContent = teamName;
    nameSpan.title = 'Bấm để sửa tên đội';

    const beginEdit = (ev) => {
      ev.stopPropagation();
      handleUserGestureUnlock();
      window.SoundFX.click();
      state.editingTeamId = meta.id;
      setTeamFeedback('');
      renderChooseTeam();
    };

    nameSpan.addEventListener('pointerdown', (ev) => ev.stopPropagation());
    nameSpan.addEventListener('click', beginEdit);

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'team-edit-btn';
    editBtn.title = 'Sửa tên đội';
    editBtn.setAttribute('aria-label', `Sửa tên đội ${teamName}`);
    editBtn.innerHTML = '<img src="assets/common/edit.png" alt="" draggable="false" />';
    editBtn.addEventListener('pointerdown', (ev) => ev.stopPropagation());
    editBtn.addEventListener('click', beginEdit);

    nameArea.appendChild(nameSpan);
    nameArea.appendChild(editBtn);
  }

  function renderChooseTeam({ entering = false, toggledTeamId = null } = {}) {
    const grid = $('#team-select-grid');

    if (grid.querySelectorAll('.team-select-card').length !== TEAMS_META.length) {
      grid.innerHTML = '';
      TEAMS_META.forEach((meta, idx) => {
        const card = document.createElement('div');
        card.className = 'team-select-card';
        card.dataset.teamId = String(meta.id);
        card.style.setProperty('--stagger-idx', String(idx));
        card.setAttribute('role', 'checkbox');
        card.tabIndex = 0;

        const unselFrame = document.createElement('img');
        unselFrame.className = 'team-card-frame is-unselected';
        unselFrame.src = 'assets/common/frame_1_unselected.png';
        unselFrame.alt = '';
        unselFrame.draggable = false;

        const selFrame = document.createElement('img');
        selFrame.className = 'team-card-frame is-selected';
        selFrame.src = 'assets/common/frame_1_selected.png';
        selFrame.alt = '';
        selFrame.draggable = false;

        const focusRing = document.createElement('div');
        focusRing.className = 'team-focus-ring';
        focusRing.setAttribute('aria-hidden', 'true');

        const shimmer = document.createElement('div');
        shimmer.className = 'team-card-shimmer';
        shimmer.setAttribute('aria-hidden', 'true');

        const avatarRing = document.createElement('div');
        avatarRing.className = 'team-avatar-ring';
        const avaImg = document.createElement('img');
        avaImg.src = meta.avatar;
        avaImg.alt = state.teamNames[meta.id];
        avaImg.draggable = false;
        avatarRing.appendChild(avaImg);

        const nameArea = document.createElement('div');
        nameArea.className = 'team-name-area';
        renderCardNameView(nameArea, meta, state.teamNames[meta.id]);

        const tickWrap = document.createElement('div');
        tickWrap.className = 'team-tick-badge';
        const tickImg = document.createElement('img');
        tickImg.draggable = false;
        tickWrap.appendChild(tickImg);

        const toggleTeam = () => {
          if (state.editingTeamId !== null) return;
          handleUserGestureUnlock();
          window.SoundFX.select();
          if (state.selectedTeamIds.includes(meta.id)) {
            state.selectedTeamIds = state.selectedTeamIds.filter((id) => id !== meta.id);
          } else {
            state.selectedTeamIds = [...state.selectedTeamIds, meta.id].sort((a, b) => a - b);
          }
          if (state.selectedTeamIds.length < 2) {
            setTeamFeedback('Cần chọn ít nhất 2 đội chơi để tiếp tục.');
          } else {
            setTeamFeedback('');
          }
          renderChooseTeam({ toggledTeamId: meta.id });
        };

        card.addEventListener('click', toggleTeam);
        card.addEventListener('keydown', (ev) => {
          if (state.editingTeamId !== null) return;
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            toggleTeam();
          }
        });

        card.appendChild(unselFrame);
        card.appendChild(selFrame);
        card.appendChild(focusRing);
        card.appendChild(shimmer);
        card.appendChild(avatarRing);
        card.appendChild(nameArea);
        card.appendChild(tickWrap);
        grid.appendChild(card);
      });
    }

    const cards = Array.from(grid.querySelectorAll('.team-select-card'));
    TEAMS_META.forEach((meta, idx) => {
      const card = cards[idx];
      if (!card) return;
      const isSelected = state.selectedTeamIds.includes(meta.id);
      const isEditing = state.editingTeamId === meta.id;
      const teamName = state.teamNames[meta.id];

      card.classList.toggle('selected', isSelected);
      card.classList.toggle('is-editing', isEditing);
      card.setAttribute('aria-checked', String(isSelected));

      const avaImg = card.querySelector('.team-avatar-ring img');
      if (avaImg) avaImg.alt = teamName;

      const tickImg = card.querySelector('.team-tick-badge img');
      if (tickImg) {
        tickImg.src = isSelected
          ? 'assets/common/Property%201=tick.png'
          : 'assets/common/Property%201=untick.png';
        tickImg.alt = isSelected ? 'Đã chọn' : 'Chưa chọn';
      }

      const nameArea = card.querySelector('.team-name-area');
      const activeInput = nameArea ? nameArea.querySelector('.team-name-input') : null;
      if (isEditing) {
        if (!activeInput) {
          nameArea.innerHTML = '';
          const input = document.createElement('input');
          input.type = 'text';
          input.className = 'team-name-input';
          input.value = teamName;
          input.maxLength = MAX_TEAM_NAME_LEN;
          input.setAttribute('aria-label', `Sửa tên ${meta.defaultName}`);

          const stopOnly = (ev) => ev.stopPropagation();
          input.addEventListener('pointerdown', stopOnly);
          input.addEventListener('mousedown', stopOnly);
          input.addEventListener('click', stopOnly);

          input.addEventListener('input', () => {
            if (input.value.length >= MAX_TEAM_NAME_LEN) {
              setTeamFeedback(`Tên đội tối đa ${MAX_TEAM_NAME_LEN} ký tự.`);
            } else {
              setTeamFeedback('');
            }
          });

          let committed = false;
          const commitName = () => {
            if (committed) return;
            committed = true;
            const trimmed = input.value.trim();
            if (!trimmed) {
              setTeamFeedback('Tên đội không được để trống.');
              state.editingTeamId = null;
              renderChooseTeam();
              return;
            }
            if (trimmed.length > MAX_TEAM_NAME_LEN) {
              state.teamNames[meta.id] = trimmed.slice(0, MAX_TEAM_NAME_LEN);
              setTeamFeedback(`Tên đội tối đa ${MAX_TEAM_NAME_LEN} ký tự.`);
            } else {
              state.teamNames[meta.id] = trimmed;
              setTeamFeedback('');
            }
            state.editingTeamId = null;
            renderChooseTeam();
          };

          input.addEventListener('keydown', (ev) => {
            ev.stopPropagation();
            if (ev.key === 'Enter') {
              ev.preventDefault();
              commitName();
            } else if (ev.key === 'Escape') {
              ev.preventDefault();
              committed = true;
              state.editingTeamId = null;
              setTeamFeedback('');
              renderChooseTeam();
            }
          });
          input.addEventListener('blur', commitName);
          nameArea.appendChild(input);

          requestAnimationFrame(() => {
            input.focus();
            input.select();
          });
        }
      } else if (activeInput || !nameArea.querySelector('.team-name-display')) {
        renderCardNameView(nameArea, meta, teamName);
      } else {
        const disp = nameArea.querySelector('.team-name-display');
        if (disp && disp.textContent !== teamName) disp.textContent = teamName;
        const editBtn = nameArea.querySelector('.team-edit-btn');
        if (editBtn) editBtn.setAttribute('aria-label', `Sửa tên đội ${teamName}`);
      }

      if (entering) {
        card.classList.remove('is-just-selected', 'is-just-deselected', 'is-card-entering');
        void card.offsetWidth;
        card.classList.add('is-card-entering');
        card.addEventListener(
          'animationend',
          (ev) => {
            if (ev.target === card && ev.animationName === 'cardGridEnter') {
              card.classList.remove('is-card-entering');
            }
          },
          { once: true }
        );
      } else if (toggledTeamId === meta.id) {
        card.classList.remove('is-card-entering', 'is-just-selected', 'is-just-deselected');
        void card.offsetWidth;
        const animClass = isSelected ? 'is-just-selected' : 'is-just-deselected';
        card.classList.add(animClass);
        card.addEventListener(
          'animationend',
          (ev) => {
            if (ev.target === card && (ev.animationName === 'teamSelectPop' || ev.animationName === 'teamDeselectSettle')) {
              card.classList.remove(animClass);
            }
          },
          { once: true }
        );
      }
    });

    const nextBtn = $('#btn-choose-next');
    nextBtn.disabled = state.selectedTeamIds.length < 2;
  }

  function renderTeamSetup({ animateContainerId = null } = {}) {
    const teamCount = state.selectedTeamIds.length;
    const totalQuestions = teamCount * state.teamTurnsPerTeam;
    $('#team-setup-summary').textContent = `Số đội đã chọn: ${teamCount} • Tổng số câu: ${totalQuestions}`;
    syncSetupGroup('team-turns-options', state.teamTurnsPerTeam, {
      animate: animateContainerId === 'team-turns-options',
    });
    syncSetupGroup('team-time-options', state.teamTimeSec, {
      animate: animateContainerId === 'team-time-options',
    });
  }

  // ================= TUTORIAL MODAL (per tutorial_individual.jpg & tutorial_team.jpg) =================
  function openTutorialModal(context) {
    if (state.activeModal !== null || state.phase === 'timeout' || state.phase === 'grading') return;
    state.tutorialContext = context;
    const listEl = $('#tutorial-steps-list');
    const titleEl = $('#tutorial-modal-title');
    listEl.innerHTML = '';

    const steps =
      context === 'team'
        ? [
            'Chọn 2–4 đội và chỉnh tên đội nếu muốn.',
            'Chọn số lượt mỗi đội, thời gian mỗi lượt, rồi nhấn <img class="tut-inline-pill" src="assets/buttons/Property%201=b%E1%BA%AFt%20%C4%91%E1%BA%A7u.png" alt="Bắt đầu" />.',
            'Các đội lần lượt kéo thẻ sự kiện vào đúng mốc thời gian. Có thể đổi vị trí trước khi chốt.',
            'Nhấn <img class="tut-inline-round" src="assets/buttons/Property%201=check.png" alt="Kiểm tra" /> để kiểm tra. Đúng toàn bộ được <strong>100 điểm</strong>; sai hoặc hết giờ chưa đặt đủ thẻ được <strong>0 điểm</strong>.',
            'Sau khi kiểm tra, cùng xem kết quả rồi nhấn <img class="tut-inline-round" src="assets/buttons/Property%201=next.png" alt="Tiếp theo" /> để sang đội tiếp theo. Nếu <strong>hết giờ</strong>, hệ thống tự chấm bài và tự động chuyển lượt sau 2 giây.',
            'Hết các lượt hoặc GV chọn <img class="tut-inline-round" src="assets/buttons/Property%201=end%20game.png" alt="Kết thúc" />, hệ thống hiển thị bảng xếp hạng.',
          ]
        : [
            'Chọn số câu, độ khó, rồi nhấn <img class="tut-inline-pill" src="assets/buttons/Property%201=b%E1%BA%AFt%20%C4%91%E1%BA%A7u.png" alt="Bắt đầu" />.',
            'Kéo các thẻ sự kiện vào đúng mốc thời gian. Có thể đổi vị trí trước khi kiểm tra.',
            'Nhấn <img class="tut-inline-round" src="assets/buttons/Property%201=check.png" alt="Kiểm tra" /> để kiểm tra. Đúng toàn bộ được <strong>100 điểm</strong>; làm sai được <strong>0 điểm</strong>.',
            'Xem kết quả; nếu chưa đúng, nhấn <img class="tut-inline-round" src="assets/buttons/Property%201=suggestion.png" alt="Xem đáp án" /> để xem đáp án.',
            'Nhấn <img class="tut-inline-round" src="assets/buttons/Property%201=next.png" alt="Tiếp theo" /> để sang câu tiếp theo. Ở câu cuối, nhấn <strong>XEM KẾT QUẢ</strong> để xem tổng kết.',
            'Không giới hạn thời gian. Muốn dừng sớm, nhấn <img class="tut-inline-round" src="assets/buttons/Property%201=end%20game.png" alt="Kết thúc" /> để kết thúc ván.',
          ];

    $('#modal-tutorial').classList.toggle('is-team-tutorial', context === 'team');
    titleEl.textContent = context === 'team' ? 'HƯỚNG DẪN TỔ CHỨC CHƠI' : 'HƯỚNG DẪN CHƠI';

    steps.forEach((html, idx) => {
      const row = document.createElement('div');
      row.className = 'tutorial-step-row';
      row.style.setProperty('--stagger-idx', String(idx));
      row.innerHTML = `
        <div class="tutorial-num-badge">
          <img src="assets/common/year.png" alt="" draggable="false" />
          <span>${idx + 1}</span>
        </div>
        <div class="tutorial-step-text">${html}</div>
      `;
      listEl.appendChild(row);
    });

    if (state.currentScreen === 'game' && state.mode === 'team') {
      clearPendingTurnStartTimer();
      state.pausedFromPhase = state.phase;
      pauseTimer();
    }
    openModal('modal-tutorial', 'tutorial');
  }

  function closeTutorialModal() {
    if (state.activeModal !== 'tutorial') return;
    closeModals();
    if (state.currentScreen === 'game' && state.mode === 'team') {
      if (state.pausedFromPhase === 'playing' && state.phase === 'playing') {
        startTimer();
      }
      state.pausedFromPhase = null;
    }
  }

  // ================= MATCH LIFECYCLE =================
  function startMatch() {
    clearAllTimers();
    cancelActiveDrag();
    closeModals();
    window.SoundFX.transitionToBgm({ fadeOutMs: 200, fadeInMs: 300 });

    state.sessionToken += 1;
    state.currentQuestionIdx = 0;
    state.questionsCompleted = 0;
    state.individualScore = 0;
    state.endedEarly = false;

    if (state.mode === 'individual') {
      state.questions = window.QuestionService.buildIndividualQuestions({
        count: state.indQuestionCount,
        difficulty: state.indDifficulty,
      });
      state.teams = [];
      state.turnTeamOrder = [];
    } else {
      state.teams = state.selectedTeamIds.map((id) => {
        const meta = TEAMS_META.find((m) => m.id === id);
        return {
          id,
          name: state.teamNames[id] || meta.defaultName,
          avatar: meta.avatar,
          score: 0,
        };
      });

      const startIdx = Math.floor(Math.random() * state.teams.length);
      const totalTurns = state.teams.length * state.teamTurnsPerTeam;
      state.turnTeamOrder = Array.from({ length: totalTurns }, (_, i) => (startIdx + i) % state.teams.length);
      state.questions = window.QuestionService.buildTeamQuestions({
        teamCount: state.teams.length,
        turnsPerTeam: state.teamTurnsPerTeam,
      });
    }

    state.questionRecords = state.questions.map((_, idx) => ({
      questionIdx: idx,
      status: 'pending',
      points: 0,
      teamIdx: state.mode === 'team' ? state.turnTeamOrder[idx] : null,
    }));

    // Non-blocking preload for active match event illustrations
    const matchImgSet = new Set();
    state.questions.forEach((q) => {
      q.correctEvents.forEach((ev) => {
        if (ev && ev.image && !matchImgSet.has(ev.image)) {
          matchImgSet.add(ev.image);
          preloadImage(ev.image).catch(() => {});
        }
      });
    });

    showScreen('game');
    syncSoundButtons();
    loadQuestionTurn(0, { showFirstGuide: true });
  }

  function scheduleBoardReadyTimerStart(expectedSessionToken, expectedTurnToken) {
    clearPendingTurnStartTimer();
    const readyDelayMs = prefersReducedMotion()
      ? TEAM_TURN_READY_REDUCED_DELAY_MS
      : TEAM_TURN_READY_DELAY_MS;

    state.turnStartRafId = requestAnimationFrame(() => {
      state.turnStartRafId = null;
      if (
        state.sessionToken !== expectedSessionToken ||
        state.turnToken !== expectedTurnToken ||
        state.currentScreen !== 'game' ||
        state.mode !== 'team' ||
        state.phase !== 'playing' ||
        state.turnGraded ||
        state.activeModal !== null
      ) {
        return;
      }

      state.turnStartDelayTimeout = setTimeout(() => {
        state.turnStartDelayTimeout = null;
        if (
          state.sessionToken !== expectedSessionToken ||
          state.turnToken !== expectedTurnToken ||
          state.currentScreen !== 'game' ||
          state.mode !== 'team' ||
          state.phase !== 'playing' ||
          state.turnGraded ||
          state.activeModal !== null
        ) {
          return;
        }
        startTimer();
      }, readyDelayMs);
    });
  }

  function loadQuestionTurn(
    qIdx,
    { showFirstGuide = false, waitBoardReadyForTimer = false, forceTurnToast = false } = {}
  ) {
    clearAllTimers();
    cancelActiveDrag();
    closeModals();

    state.turnToken += 1;
    state.currentQuestionIdx = qIdx;
    state.turnGraded = false;
    state.turnOutcome = 'pending';
    state.lastAnswerCorrect = false;
    state.selectedCard = null;
    state.slotGradeResults = [];
    state.savedSubmission = null;

    const q = state.questions[qIdx];
    const n = q.milestones.length;
    state.slots = Array(n).fill(null);
    state.tray = q.initialCards.map((ev) => ({ ...ev }));

    if (state.mode === 'team') {
      state.activeTeamIdx = state.turnTeamOrder[qIdx];
      state.turnRemainingMs = state.teamTimeSec * 1000;
      state.lastWarnSec = -1;
    }

    if (showFirstGuide && qIdx === 0) {
      state.phase = 'instruction';
      $('#overlay-instruction').classList.remove('hidden');
    } else {
      state.phase = 'playing';
      $('#overlay-instruction').classList.add('hidden');
    }

    const popAnchor = $('#ind-score-pop-anchor');
    if (popAnchor) popAnchor.innerHTML = '';

    renderGameplayHUD({ animateTurnFocus: !showFirstGuide, forceTurnToast });
    renderBoard({ animateDeal: true });
    renderBottomDock();

    if (state.phase === 'playing' && state.mode === 'team') {
      if (waitBoardReadyForTimer) {
        scheduleBoardReadyTimerStart(state.sessionToken, state.turnToken);
      } else {
        startTimer();
      }
    }
  }

  // ================= GAMEPLAY HUD RENDERING =================
  function renderGameplayHUD({ animateTurnFocus = false, forceTurnToast = false } = {}) {
    const indHud = $('#hud-individual');
    const teamHud = $('#hud-team');

    if (state.mode === 'individual') {
      indHud.classList.remove('hidden');
      teamHud.classList.add('hidden');
      $('#ind-score-value').textContent = state.individualScore === 0 ? '00' : String(state.individualScore);
    } else {
      indHud.classList.add('hidden');
      teamHud.classList.remove('hidden');
      teamHud.className = `hud-team teams-${state.teams.length}`;
      teamHud.innerHTML = '';

      const topBar = document.createElement('img');
      topBar.className = 'hud-team-top-bar';
      topBar.src = 'assets_opt/top_team.png';
      topBar.alt = '';
      topBar.draggable = false;
      teamHud.appendChild(topBar);

      const createTeamPill = (team, idx, leftPx) => {
        const isActive = idx === state.activeTeamIdx;
        const pill = document.createElement('div');
        pill.className = `hud-team-pill${isActive ? ' is-active' : ''}${
          isActive && animateTurnFocus ? ' is-turn-entering' : ''
        }`;
        pill.style.left = `${leftPx}px`;
        pill.dataset.teamIdx = String(idx);
        pill.innerHTML = `
          <img class="hud-team-pill-bg" src="assets/common/team%20name.png" alt="" draggable="false" />
          <div class="hud-team-avatar-frame">
            <img class="hud-team-avatar" src="${team.avatar}" alt="${escapeHtml(team.name)}" draggable="false" />
          </div>
          <div class="hud-team-info">
            <span class="hud-team-name"></span>
            <span class="hud-team-score">${team.score}</span>
          </div>
          <div class="score-pop-anchor"></div>
        `;
        const nameEl = pill.querySelector('.hud-team-name');
        nameEl.textContent = team.name;
        if (team.name.length >= 14) nameEl.classList.add('is-very-long-name');
        else if (team.name.length >= 11) nameEl.classList.add('is-long-name');
        if (isActive && animateTurnFocus) {
          pill.addEventListener(
            'animationend',
            (ev) => {
              if (ev.target === pill && ev.animationName === 'hudTeamTurnPop') {
                pill.classList.remove('is-turn-entering');
              }
            },
            { once: true }
          );
        }
        return pill;
      };

      const createTimerNotch = (leftPx) => {
        const notch = document.createElement('div');
        notch.id = 'team-timer-notch';
        notch.className = 'hud-timer-notch';
        notch.style.left = `${leftPx}px`;
        const elapsedSec = Math.max(0, (state.teamTimeSec * 1000 - state.turnRemainingMs) / 1000);
        const delayStyle = `animation-delay: -${elapsedSec.toFixed(3)}s;`;
        notch.innerHTML = `
          <img class="hud-timer-notch-bg" src="assets_opt/time_notch_clean.png" alt="" draggable="false" />
          <svg class="hud-timer-clock-hands" viewBox="0 0 120 120" aria-hidden="true">
            <defs>
              <linearGradient id="hud-clock-pin-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#ecc056" />
                <stop offset="100%" stop-color="#c38d30" />
              </linearGradient>
            </defs>
            <g class="hud-timer-hands-group" transform="translate(60 60)">
              <g class="hud-timer-hand-short" style="${delayStyle}">
                <line x1="0" y1="0" x2="0" y2="-27" stroke="#4b1f09" stroke-width="9.5" stroke-linecap="round" />
                <line x1="0" y1="0" x2="0" y2="-27" stroke="#643a1f" stroke-width="6.5" stroke-linecap="round" />
              </g>
              <g class="hud-timer-hand-long" style="${delayStyle}">
                <line x1="0" y1="0" x2="0" y2="-36" stroke="#4b1f09" stroke-width="8.5" stroke-linecap="round" />
                <line x1="0" y1="0" x2="0" y2="-36" stroke="#643a1f" stroke-width="5.5" stroke-linecap="round" />
              </g>
            </g>
            <circle cx="60" cy="61.8" r="7.4" fill="rgba(116, 76, 28, 0.32)" />
            <circle cx="60" cy="60" r="7.2" fill="#8f5b19" stroke="#5a310e" stroke-width="1.2" />
            <circle cx="60" cy="60" r="5.3" fill="url(#hud-clock-pin-grad)" />
          </svg>
          <span id="team-timer-text" class="hud-timer-text">${formatMMSS(state.turnRemainingMs)}</span>
        `;
        return notch;
      };

      // Exact positions measured from main_2_teams.jpg, main_3_teams.jpg, main_4_teams.jpg
      if (state.teams.length === 2) {
        teamHud.appendChild(createTeamPill(state.teams[0], 0, 368));
        teamHud.appendChild(createTimerNotch(935));
        teamHud.appendChild(createTeamPill(state.teams[1], 1, 1464));
      } else if (state.teams.length === 3) {
        teamHud.appendChild(createTimerNotch(356));
        teamHud.appendChild(createTeamPill(state.teams[0], 0, 774));
        teamHud.appendChild(createTeamPill(state.teams[1], 1, 1196));
        teamHud.appendChild(createTeamPill(state.teams[2], 2, 1618));
      } else {
        teamHud.appendChild(createTeamPill(state.teams[0], 0, 124));
        teamHud.appendChild(createTeamPill(state.teams[1], 1, 528));
        teamHud.appendChild(createTimerNotch(935));
        teamHud.appendChild(createTeamPill(state.teams[2], 2, 1314));
        teamHud.appendChild(createTeamPill(state.teams[3], 3, 1718));
      }
      renderTimerDisplay();

      if (animateTurnFocus && state.teams[state.activeTeamIdx]) {
        showTurnFocusToast(state.teams[state.activeTeamIdx], { force: forceTurnToast });
      }
    }

    $('#question-counter-value').textContent = `${state.currentQuestionIdx + 1}/${state.questions.length}`;
  }

  function showFloatingPlus100() {
    let anchor = null;
    if (state.mode === 'individual') {
      anchor = $('#ind-score-pop-anchor');
    } else {
      anchor = $(`.hud-team-pill[data-team-idx="${state.activeTeamIdx}"] .score-pop-anchor`);
    }
    if (!anchor) return;
    anchor.innerHTML = '';
    const el = document.createElement('div');
    el.className = 'floating-plus-100';
    el.textContent = '+100';
    anchor.appendChild(el);
  }

  // ================= CARD DETAIL MODAL (XEM CHI TIẾT THẺ) =================
  function fitCardDetailTitle() {
    const titleEl = $('#card-detail-title');
    if (!titleEl) return;
    titleEl.style.fontSize = '';
    titleEl.style.whiteSpace = '';
    titleEl.style.lineHeight = '';
    titleEl.style.transform = '';
    const maxBannerTextW = 1080;
    let fittedPx = parseFloat(getComputedStyle(titleEl).fontSize) || 46;
    while (titleEl.scrollWidth > maxBannerTextW && fittedPx > 26) {
      fittedPx -= 1;
      titleEl.style.fontSize = `${fittedPx}px`;
    }
    if (titleEl.scrollWidth > maxBannerTextW) {
      titleEl.style.whiteSpace = 'normal';
      titleEl.style.lineHeight = '1.22';
      titleEl.style.transform = 'translateY(-0.08em)';
      let wrapPx = 25;
      titleEl.style.fontSize = `${wrapPx}px`;
      while (titleEl.scrollHeight > 92 && wrapPx > 16) {
        wrapPx -= 1;
        titleEl.style.fontSize = `${wrapPx}px`;
      }
    }
  }

  function openCardDetailModal(eventId, triggerEl = null, fallbackEventObj = null) {
    if (state.activeModal !== null) return false;
    if (!state.turnGraded || (state.phase !== 'review' && state.phase !== 'revealed')) return false;
    if (!eventId && !fallbackEventObj) return false;

    const detail = window.QuestionService.getEventById(eventId, fallbackEventObj);
    if (!detail) return false;

    handleUserGestureUnlock();
    window.SoundFX.click();

    const titleEl = $('#card-detail-title');
    const yearEl = $('#card-detail-year');
    const descEl = $('#card-detail-desc');
    const imgEl = $('#card-detail-img');
    const fallbackEl = $('#card-detail-img-fallback');

    const titleText = String(detail.title || detail.name || 'SỰ KIỆN LỊCH SỬ').toUpperCase();
    titleEl.textContent = titleText;
    titleEl.classList.remove('is-long-title', 'is-very-long-title');
    titleEl.style.fontSize = '';
    titleEl.style.whiteSpace = '';
    titleEl.style.lineHeight = '';
    titleEl.style.transform = '';
    if (titleText.length >= 36) {
      titleEl.classList.add('is-very-long-title');
    } else if (titleText.length >= 27) {
      titleEl.classList.add('is-long-title');
    }

    const yearText = String(detail.yearLabel || '').toUpperCase();
    yearEl.textContent = yearText;
    yearEl.classList.toggle('hidden', yearText.length === 0);

    descEl.innerHTML = '';
    const paragraphs = String(detail.description || window.QuestionService.MISSING_DESCRIPTION_TEXT)
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    (paragraphs.length > 0 ? paragraphs : [window.QuestionService.MISSING_DESCRIPTION_TEXT]).forEach((paraText) => {
      const p = document.createElement('p');
      p.textContent = paraText;
      descEl.appendChild(p);
    });
    descEl.scrollTop = 0;

    imgEl.onload = null;
    imgEl.onerror = null;
    if (!detail.image) {
      imgEl.classList.add('hidden');
      imgEl.removeAttribute('src');
      fallbackEl.classList.remove('hidden');
    } else {
      imgEl.classList.remove('hidden');
      fallbackEl.classList.add('hidden');
      imgEl.onload = () => {
        if (imgEl.naturalWidth > 0) {
          imgEl.classList.remove('hidden');
          fallbackEl.classList.add('hidden');
        } else {
          imgEl.classList.add('hidden');
          fallbackEl.classList.remove('hidden');
        }
      };
      imgEl.onerror = () => {
        imgEl.classList.add('hidden');
        imgEl.removeAttribute('src');
        fallbackEl.classList.remove('hidden');
      };
      imgEl.src = detail.image;
      imgEl.alt = detail.title || detail.name || 'Hình ảnh sự kiện lịch sử';
    }

    state.lastCardDetailTrigger = triggerEl || document.activeElement;
    state.cardDetailOpenCount += 1;
    openModal('modal-card-detail', 'card-detail');
    fitCardDetailTitle();

    const okBtn = $('#btn-card-detail-ok');
    if (okBtn) {
      requestAnimationFrame(() => {
        if (state.activeModal === 'card-detail') okBtn.focus();
      });
    }
    return true;
  }

  function closeCardDetailModal({ playSound = true } = {}) {
    if (state.activeModal !== 'card-detail') return false;
    if (playSound) window.SoundFX.click();

    const triggerToRestore = state.lastCardDetailTrigger;
    state.lastCardDetailTrigger = null;
    // Set activeModal = null immediately so rapid clicks or Escape cannot double-close
    state.activeModal = null;

    const backdrop = $('#modal-backdrop');
    const modalEl = $('#modal-card-detail');
    const finishClose = () => {
      state.modalCloseTimer = null;
      closeModals();
      if (triggerToRestore && triggerToRestore.isConnected && typeof triggerToRestore.focus === 'function') {
        triggerToRestore.focus();
      }
    };

    if (prefersReducedMotion()) {
      finishClose();
    } else {
      backdrop.classList.add('is-closing');
      if (modalEl) modalEl.classList.add('is-closing');
      if (state.modalCloseTimer) clearTimeout(state.modalCloseTimer);
      state.modalCloseTimer = setTimeout(finishClose, 180);
    }
    return true;
  }

  // ================= BOARD RENDERING & INTERACTIONS =================
  function createCardElement(
    eventObj,
    { originType, originIdx, gradeState = null, locked = false, inspectable = false, anim = '', staggerIdx = 0 }
  ) {
    const card = document.createElement('div');
    card.className = 'event-card';
    if (locked) card.classList.add('is-locked');
    if (inspectable) card.classList.add('is-inspectable');
    card.style.setProperty('--stagger-idx', String(staggerIdx));
    if (anim) {
      card.classList.add(anim);
    }
    if (state.selectedCard && state.selectedCard.eventId === eventObj.id) {
      card.classList.add('is-selected');
    }
    card.dataset.eventId = eventObj.id;
    card.dataset.originType = originType;
    card.dataset.originIdx = String(originIdx);
    card.tabIndex = !locked || inspectable ? 0 : -1;
    card.setAttribute('role', 'button');
    const displayTitle = String(eventObj.title || eventObj.name || 'Sự kiện lịch sử').trim();
    if (inspectable) {
      card.title = 'Xem chi tiết';
      card.setAttribute('aria-label', `Xem chi tiết: ${displayTitle}`);
    } else {
      card.setAttribute('aria-label', `Thẻ sự kiện: ${displayTitle}`);
    }

    let frameSrc = 'assets_opt/card_default.png';
    let frameClass = 'card-frame-img is-default';
    let badgeHtml = '';

    if (gradeState === 'correct') {
      frameSrc = 'assets_opt/card_correct.png';
      frameClass = 'card-frame-img is-graded';
      badgeHtml =
        '<div class="card-grade-badge"><img src="assets/common/Property%201=correct.png" alt="Đúng" draggable="false" /></div>';
    } else if (gradeState === 'incorrect') {
      frameSrc = 'assets_opt/card_incorrect.png';
      frameClass = 'card-frame-img is-graded';
      badgeHtml =
        '<div class="card-grade-badge"><img src="assets/common/Property%201=incorrect.png" alt="Sai" draggable="false" /></div>';
    }

    const infoBtnHtml = inspectable
      ? '<button type="button" class="card-info-btn" title="Xem chi tiết" aria-label="Xem chi tiết"><img src="assets_opt/btn_info.png" alt="Thông tin" draggable="false" /></button>'
      : '';
    const titleClass = displayTitle.length >= 37
      ? 'card-title-text is-very-long'
      : displayTitle.length >= 27
        ? 'card-title-text is-long'
        : 'card-title-text';

    card.innerHTML = `
      <img class="${frameClass}" src="${frameSrc}" alt="" draggable="false" />
      <div class="card-content">
        <div class="card-art-wrap">
          <img class="card-art-img" alt="" draggable="false" />
          <div class="card-art-fallback hidden" aria-hidden="true">
            <img src="assets_opt/scroll.png" alt="" draggable="false" />
          </div>
        </div>
        <div class="${titleClass}"></div>
      </div>
      ${badgeHtml}
      ${infoBtnHtml}
    `;
    card.querySelector('.card-title-text').textContent = displayTitle;

    const artImg = card.querySelector('.card-art-img');
    const artFallback = card.querySelector('.card-art-fallback');
    if (!eventObj.image) {
      artImg.classList.add('hidden');
      artFallback.classList.remove('hidden');
    } else {
      artImg.onload = () => {
        if (artImg.naturalWidth > 0) {
          artImg.classList.remove('hidden');
          artFallback.classList.add('hidden');
        } else {
          artImg.classList.add('hidden');
          artImg.removeAttribute('src');
          artFallback.classList.remove('hidden');
        }
      };
      artImg.onerror = () => {
        artImg.classList.add('hidden');
        artImg.removeAttribute('src');
        artFallback.classList.remove('hidden');
      };
      artImg.src = eventObj.image;
    }

    if (!locked) {
      card.addEventListener('pointerdown', onCardPointerDown);
      card.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          ev.stopPropagation();
          onCardActivated({ eventId: eventObj.id, originType, originIdx });
        }
      });
    } else if (inspectable) {
      const infoBtn = card.querySelector('.card-info-btn');
      if (infoBtn) {
        infoBtn.setAttribute('aria-label', `Xem chi tiết ${displayTitle}`);
        infoBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          openCardDetailModal(eventObj.id, infoBtn, eventObj);
        });
        infoBtn.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            ev.stopPropagation();
            openCardDetailModal(eventObj.id, infoBtn, eventObj);
          }
        });
      }
      card.addEventListener('click', () => {
        openCardDetailModal(eventObj.id, card, eventObj);
      });
      card.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          ev.stopPropagation();
          openCardDetailModal(eventObj.id, card, eventObj);
        }
      });
    }

    return card;
  }

  function renderBoard({ animateDeal = false, animateGrade = false, animateReveal = false, landedEventIds = [] } = {}) {
    const q = state.questions[state.currentQuestionIdx];
    const n = q.milestones.length;
    const boardArea = $('#board-area');
    boardArea.dataset.cardCount = String(n);

    const dropRow = $('#drop-slots-row');
    const milestonesLayer = $('#milestones-layer');
    const trayRow = $('#card-tray-row');
    const resultZone = $('#result-feedback-zone');
    const unplacedStrip = $('#unplaced-review-strip');

    dropRow.innerHTML = '';
    milestonesLayer.innerHTML = '';
    trayRow.innerHTML = '';
    if (unplacedStrip) unplacedStrip.innerHTML = '';

    const isLocked = state.phase !== 'playing';
    const isInspectable = state.turnGraded && (state.phase === 'review' || state.phase === 'revealed');
    const hasSelected = Boolean(state.selectedCard) && !isLocked;

    // 1. Drop slots
    for (let i = 0; i < n; i += 1) {
      const slotEl = document.createElement('div');
      slotEl.className = `drop-slot${animateDeal ? ' anim-slot-deal' : ''}`;
      slotEl.style.setProperty('--stagger-idx', String(i));
      slotEl.dataset.slotIdx = String(i);
      slotEl.tabIndex = isLocked ? -1 : 0;
      slotEl.setAttribute('aria-label', `Ô mốc ${q.milestones[i].timeLabel}`);

      const placed = state.slots[i];
      if (placed) {
        slotEl.classList.add('has-card');
        let gradeState = null;
        let anim = '';
        if (state.phase === 'revealed') {
          gradeState = 'correct';
          if (animateReveal) anim = 'anim-reveal';
        } else if (state.turnGraded) {
          const ok = Boolean(state.slotGradeResults[i]);
          gradeState = ok ? 'correct' : 'incorrect';
          if (animateGrade) anim = ok ? 'anim-pop' : 'anim-shake';
        } else if (landedEventIds.includes(placed.id)) {
          anim = 'anim-land';
        }
        slotEl.appendChild(
          createCardElement(placed, {
            originType: 'slot',
            originIdx: i,
            gradeState,
            locked: isLocked,
            inspectable: isInspectable,
            anim,
            staggerIdx: i,
          })
        );
      } else {
        if (hasSelected) slotEl.classList.add('is-place-ready');
        if (state.turnGraded && state.slotGradeResults[i] === false) {
          slotEl.style.borderColor = '#d8240c';
          slotEl.innerHTML = `
            <span class="drop-slot-placeholder">Chưa đặt thẻ</span>
            <div class="card-grade-badge" style="--stagger-idx: ${i}"><img src="assets/common/Property%201=incorrect.png" alt="Thiếu" draggable="false" /></div>
          `;
        } else {
          slotEl.innerHTML = '<span class="drop-slot-placeholder">Thả thẻ</span>';
        }
      }

      if (!isLocked) {
        slotEl.addEventListener('click', () => onDropSlotClicked(i));
        slotEl.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            onDropSlotClicked(i);
          }
        });
      }

      dropRow.appendChild(slotEl);
    }

    // 2. Milestones (4 or 5 stones + arrows)
    for (let i = 0; i < n; i += 1) {
      const m = q.milestones[i];
      const cell = document.createElement('div');
      cell.className = 'milestone-cell';
      const stoneClass = animateDeal ? 'year-badge anim-stone-deal' : 'year-badge';
      const arrowClass = animateDeal ? 'timeline-arrow anim-arrow-deal' : 'timeline-arrow';
      const labelLen = String(m.timeLabel || '').trim().length;
      const labelSizeClass =
        labelLen >= 15 ? ' is-long-label' : labelLen >= 9 ? ' is-medium-label' : '';
      cell.innerHTML = `
        <div class="${stoneClass}" style="--stagger-idx: ${i}">
          <img src="assets_opt/year_wide.png" alt="" draggable="false" />
          <span class="year-badge-text${labelSizeClass}">${escapeHtml(m.timeLabel)}</span>
        </div>
        ${i < n - 1 ? `<img class="${arrowClass}" style="--stagger-idx: ${i}" src="assets/common/arrow.png" alt="" draggable="false" />` : ''}
      `;
      milestonesLayer.appendChild(cell);
    }

    // 3. Tray (ungraded turn or timeout transition keeps exact card layout) or Graded/Revealed Result Zone
    const keepIntactTrayLayout = !state.turnGraded || state.phase === 'timeout';
    if (keepIntactTrayLayout) {
      trayRow.classList.remove('hidden');
      resultZone.classList.add('hidden');
      resultZone.classList.remove('has-unplaced', 'is-correct-anim', 'is-wrong-anim', 'is-answer-anim');
      if (unplacedStrip) unplacedStrip.classList.add('hidden');
      for (let i = 0; i < n; i += 1) {
        const traySlot = document.createElement('div');
        traySlot.className = 'tray-slot';
        traySlot.dataset.trayIdx = String(i);
        const evObj = state.tray[i];
        if (evObj) {
          let trayAnim = '';
          if (animateDeal) trayAnim = 'anim-card-deal';
          else if (landedEventIds.includes(evObj.id)) trayAnim = 'anim-land';
          traySlot.appendChild(
            createCardElement(evObj, {
              originType: 'tray',
              originIdx: i,
              locked: isLocked,
              inspectable: false,
              anim: trayAnim,
              staggerIdx: i,
            })
          );
        }
        if (!isLocked) {
          traySlot.addEventListener('click', () => onTraySlotClicked(i));
        }
        trayRow.appendChild(traySlot);
      }
    } else {
      trayRow.classList.add('hidden');
      resultZone.classList.remove('hidden', 'has-unplaced', 'is-correct-anim', 'is-wrong-anim', 'is-answer-anim');

      const iconEl = $('#result-status-icon');
      const textEl = $('#result-status-text');

      if (state.phase === 'revealed') {
        iconEl.src = 'assets/common/correct.png';
        textEl.textContent = 'Đáp án đúng';
        textEl.className = 'result-status-text is-answer';
        resultZone.classList.add('is-answer-anim');
      } else if (state.lastAnswerCorrect) {
        iconEl.src = 'assets/common/correct.png';
        textEl.textContent = state.mode === 'team' ? 'ĐÚNG RỒI!' : 'CHÍNH XÁC!';
        textEl.className = 'result-status-text is-correct';
        resultZone.classList.add('is-correct-anim');
      } else {
        iconEl.src = 'assets/common/incorrect.png';
        textEl.textContent = 'CHƯA ĐÚNG!';
        textEl.className = 'result-status-text is-wrong';
        resultZone.classList.add('is-wrong-anim');
      }

      const unplacedEvents = state.phase === 'review' ? state.tray.filter(Boolean) : [];
      if (unplacedStrip && unplacedEvents.length > 0 && isInspectable) {
        resultZone.classList.add('has-unplaced');
        unplacedStrip.classList.remove('hidden');
        unplacedEvents.forEach((evObj) => {
          const chip = document.createElement('div');
          const chipTitle = String(evObj.title || evObj.name || 'Sự kiện lịch sử').trim();
          chip.className = 'unplaced-card-chip';
          chip.dataset.eventId = evObj.id;
          chip.tabIndex = 0;
          chip.setAttribute('role', 'button');
          chip.title = 'Xem chi tiết';
          chip.setAttribute('aria-label', `Xem chi tiết thẻ chưa đặt: ${chipTitle}`);
          chip.innerHTML = `
            <div class="unplaced-chip-thumb">
              <img class="unplaced-chip-img" alt="" draggable="false" />
              <img class="unplaced-chip-fallback hidden" src="assets_opt/scroll.png" alt="" draggable="false" />
            </div>
            <div class="unplaced-chip-title"></div>
            <button type="button" class="card-info-btn" title="Xem chi tiết" aria-label="Xem chi tiết ${escapeHtml(chipTitle)}">
              <img src="assets_opt/btn_info.png" alt="Thông tin" draggable="false" />
            </button>
          `;
          chip.querySelector('.unplaced-chip-title').textContent = chipTitle;
          const chipImg = chip.querySelector('.unplaced-chip-img');
          const chipFallback = chip.querySelector('.unplaced-chip-fallback');
          if (!evObj.image) {
            chipImg.classList.add('hidden');
            chipFallback.classList.remove('hidden');
          } else {
            chipImg.onerror = () => {
              chipImg.classList.add('hidden');
              chipImg.removeAttribute('src');
              chipFallback.classList.remove('hidden');
            };
            chipImg.src = evObj.image;
          }
          const chipInfoBtn = chip.querySelector('.card-info-btn');
          chipInfoBtn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            openCardDetailModal(evObj.id, chipInfoBtn, evObj);
          });
          chipInfoBtn.addEventListener('keydown', (ev) => {
            if (ev.key === 'Enter' || ev.key === ' ') {
              ev.preventDefault();
              ev.stopPropagation();
              openCardDetailModal(evObj.id, chipInfoBtn, evObj);
            }
          });
          chip.addEventListener('click', () => {
            openCardDetailModal(evObj.id, chip, evObj);
          });
          chip.addEventListener('keydown', (ev) => {
            if (ev.key === 'Enter' || ev.key === ' ') {
              ev.preventDefault();
              ev.stopPropagation();
              openCardDetailModal(evObj.id, chip, evObj);
            }
          });
          unplacedStrip.appendChild(chip);
        });
      } else if (unplacedStrip) {
        unplacedStrip.classList.add('hidden');
      }
    }
  }

  function renderBottomDock() {
    const answerBtn = $('#btn-game-answer');
    const primaryBtn = $('#btn-game-primary');
    const primaryImg = $('#img-game-primary');
    const primaryLabel = $('#label-game-primary');
    const endBtn = $('#btn-game-end');
    const tutBtn = $('#btn-game-tut');
    const dockGroup = $('.dock-btn-group');
    const isLastQuestion = state.currentQuestionIdx >= state.questions.length - 1;
    const isTransitionLocked = state.phase === 'timeout' || state.phase === 'grading';

    if (endBtn) {
      endBtn.disabled = isTransitionLocked;
      endBtn.setAttribute('aria-disabled', String(isTransitionLocked));
    }
    if (tutBtn) {
      tutBtn.disabled = isTransitionLocked;
      tutBtn.setAttribute('aria-disabled', String(isTransitionLocked));
    }

    // Answer button ("Xem đáp án"):
    // - Active while question is ungraded in playing phase (unfinished turn -> opens confirmation popup, then disables)
    // - Active after wrong answer in review phase -> reveals immediately without popup and toggles pressed state when submission exists
    // - Locked during timeout/grading transitions
    const canToggleOffAnswer =
      state.phase === 'revealed' &&
      Boolean(state.savedSubmission);
    const canClickAnswer =
      !isTransitionLocked &&
      ((state.phase === 'playing' && !state.turnGraded) ||
        (state.phase === 'review' && !state.lastAnswerCorrect) ||
        canToggleOffAnswer);
    answerBtn.disabled = !canClickAnswer;
    answerBtn.setAttribute('aria-disabled', String(!canClickAnswer));
    answerBtn.classList.toggle('is-answer-active', canToggleOffAnswer);
    answerBtn.setAttribute('aria-pressed', String(canToggleOffAnswer));
    answerBtn.title = canToggleOffAnswer ? 'Quay lại xem bài làm của bạn' : 'Xem đáp án';
    answerBtn.setAttribute(
      'aria-label',
      canToggleOffAnswer ? 'Quay lại xem bài làm của bạn' : 'Xem đáp án'
    );

    let showResultsPill = false;

    if (state.phase === 'playing') {
      const allFilled = state.slots.length > 0 && state.slots.every((s) => s !== null);
      primaryImg.src = 'assets/buttons/Property%201=check.png';
      primaryImg.alt = 'Kiểm tra';
      primaryBtn.setAttribute('aria-label', 'Kiểm tra đáp án');
      primaryBtn.disabled = !allFilled;
    } else if (state.phase === 'instruction' || state.phase === 'confirm-answer') {
      primaryImg.src = 'assets/buttons/Property%201=check.png';
      primaryImg.alt = 'Kiểm tra';
      primaryBtn.setAttribute('aria-label', 'Kiểm tra đáp án');
      primaryBtn.disabled = true;
    } else if (state.phase === 'review' || state.phase === 'revealed') {
      if (isLastQuestion) {
        showResultsPill = true;
        primaryImg.src = 'assets_opt/btn_pill_orange_wide.png';
        primaryImg.alt = '';
        if (primaryLabel) {
          primaryLabel.textContent = 'XEM KẾT QUẢ';
          primaryLabel.classList.remove('hidden');
        }
        primaryBtn.setAttribute('aria-label', 'Xem kết quả');
        primaryBtn.disabled = false;
      } else {
        primaryImg.src = 'assets/buttons/Property%201=next.png';
        primaryImg.alt = 'Câu tiếp theo';
        primaryBtn.setAttribute('aria-label', 'Chuyển sang câu tiếp theo');
        primaryBtn.disabled = false;
      }
    } else {
      primaryImg.src = 'assets/buttons/Property%201=check.png';
      primaryImg.alt = 'Kiểm tra';
      primaryBtn.setAttribute('aria-label', 'Kiểm tra đáp án');
      primaryBtn.disabled = true;
    }

    primaryBtn.setAttribute('aria-disabled', String(primaryBtn.disabled));
    primaryBtn.classList.toggle('is-results-pill', showResultsPill);
    if (dockGroup) dockGroup.classList.toggle('has-results-pill', showResultsPill);
    if (!showResultsPill && primaryLabel) {
      primaryLabel.classList.add('hidden');
    }

    const isReadyCta =
      !primaryBtn.disabled &&
      (state.phase === 'playing' || state.phase === 'review' || state.phase === 'revealed');
    primaryBtn.classList.toggle('is-ready-cta', isReadyCta);
  }

  // ================= CARD PLACEMENT HELPERS =================
  function findFirstEmptyTrayIndex() {
    return state.tray.findIndex((item) => item === null);
  }

  function placeCardIntoSlot(originType, originIdx, targetSlotIdx) {
    if (state.phase !== 'playing') return;
    if (originType === 'slot' && originIdx === targetSlotIdx) return;

    hideTurnFocusToast();
    const landedEventIds = [];
    if (originType === 'tray') {
      const moving = state.tray[originIdx];
      if (!moving) return;
      const displaced = state.slots[targetSlotIdx];
      state.slots[targetSlotIdx] = moving;
      state.tray[originIdx] = displaced || null;
      landedEventIds.push(moving.id);
      if (displaced) landedEventIds.push(displaced.id);
    } else if (originType === 'slot') {
      const moving = state.slots[originIdx];
      if (!moving) return;
      const target = state.slots[targetSlotIdx];
      state.slots[targetSlotIdx] = moving;
      state.slots[originIdx] = target || null;
      landedEventIds.push(moving.id);
      if (target) landedEventIds.push(target.id);
    }

    state.selectedCard = null;
    window.SoundFX.drop();
    renderBoard({ landedEventIds });
    renderBottomDock();
    spawnSlotSparkle(targetSlotIdx);
  }

  function returnSlotCardToTray(slotIdx, preferredTrayIdx = -1) {
    if (state.phase !== 'playing') return;
    const moving = state.slots[slotIdx];
    if (!moving) return;

    let dstIdx = preferredTrayIdx;
    if (dstIdx < 0 || dstIdx >= state.tray.length || state.tray[dstIdx] !== null) {
      dstIdx = findFirstEmptyTrayIndex();
    }
    if (dstIdx === -1) return;

    hideTurnFocusToast();
    state.tray[dstIdx] = moving;
    state.slots[slotIdx] = null;
    state.selectedCard = null;
    window.SoundFX.drop();
    renderBoard({ landedEventIds: [moving.id] });
    renderBottomDock();
  }

  function onCardActivated({ eventId, originType, originIdx }) {
    if (state.phase !== 'playing') return;
    handleUserGestureUnlock();
    hideTurnFocusToast();

    if (state.selectedCard && state.selectedCard.eventId !== eventId && originType === 'slot') {
      placeCardIntoSlot(state.selectedCard.originType, state.selectedCard.originIdx, originIdx);
      return;
    }

    if (state.selectedCard && state.selectedCard.eventId === eventId) {
      state.selectedCard = null;
    } else {
      state.selectedCard = { eventId, originType, originIdx };
      window.SoundFX.select();
    }
    renderBoard();
  }

  function onDropSlotClicked(slotIdx) {
    if (state.phase !== 'playing' || !state.selectedCard) return;
    handleUserGestureUnlock();
    placeCardIntoSlot(state.selectedCard.originType, state.selectedCard.originIdx, slotIdx);
  }

  function onTraySlotClicked(trayIdx) {
    if (state.phase !== 'playing' || !state.selectedCard) return;
    handleUserGestureUnlock();
    if (state.selectedCard.originType === 'slot' && state.tray[trayIdx] === null) {
      returnSlotCardToTray(state.selectedCard.originIdx, trayIdx);
    }
  }

  // ================= POINTER DRAG & DROP =================
  function clientToStageXY(clientX, clientY) {
    const rect = stageEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return { x: STAGE_W / 2, y: STAGE_H / 2 };
    }
    return {
      x: ((clientX - rect.left) / rect.width) * STAGE_W,
      y: ((clientY - rect.top) / rect.height) * STAGE_H,
    };
  }

  function hitTestTarget(clientX, clientY) {
    const dropSlots = $$('#drop-slots-row .drop-slot');
    for (const el of dropSlots) {
      const r = el.getBoundingClientRect();
      if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
        return { kind: 'drop', idx: Number(el.dataset.slotIdx), el };
      }
    }
    const traySlots = $$('#card-tray-row .tray-slot');
    for (const el of traySlots) {
      const r = el.getBoundingClientRect();
      if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
        return { kind: 'tray', idx: Number(el.dataset.trayIdx), el };
      }
    }
    return null;
  }

  function clearDragHighlights() {
    $$('.drop-slot.is-drag-over, .tray-slot.is-drag-over').forEach((el) => {
      el.classList.remove('is-drag-over');
    });
  }

  function cancelActiveDrag() {
    if (!state.drag) return;
    if (state.drag.sourceEl) {
      if (typeof state.drag.sourceEl.releasePointerCapture === 'function') {
        try {
          state.drag.sourceEl.releasePointerCapture(state.drag.pointerId);
        } catch (_) {
          // Ignore
        }
      }
      state.drag.sourceEl.classList.remove('is-dragging-source');
    }
    if (state.drag.cloneEl) {
      state.drag.cloneEl.remove();
    }
    clearDragHighlights();
    state.drag = null;
  }

  function onCardPointerDown(ev) {
    if (state.phase !== 'playing') return;
    if (ev.button !== undefined && ev.button !== 0) return;

    const cardEl = ev.currentTarget;
    const eventId = cardEl.dataset.eventId;
    const originType = cardEl.dataset.originType;
    const originIdx = Number(cardEl.dataset.originIdx);

    handleUserGestureUnlock();
    ev.preventDefault();

    try {
      cardEl.setPointerCapture(ev.pointerId);
    } catch (_) {
      // Ignore
    }

    state.drag = {
      pointerId: ev.pointerId,
      turnToken: state.turnToken,
      eventId,
      originType,
      originIdx,
      startClientX: ev.clientX,
      startClientY: ev.clientY,
      lastClientX: ev.clientX,
      tiltDeg: 0,
      active: false,
      sourceEl: cardEl,
      cloneEl: null,
    };
  }

  function onDocumentPointerMove(ev) {
    const d = state.drag;
    if (!d || ev.pointerId !== d.pointerId) return;
    if (state.phase !== 'playing' || d.turnToken !== state.turnToken) {
      cancelActiveDrag();
      return;
    }

    const dx = ev.clientX - d.startClientX;
    const dy = ev.clientY - d.startClientY;
    if (!d.active && Math.hypot(dx, dy) > 7) {
      d.active = true;
      state.selectedCard = null;
      hideTurnFocusToast();
      d.sourceEl.classList.add('is-dragging-source');

      const clone = d.sourceEl.cloneNode(true);
      clone.classList.remove('is-dragging-source', 'is-selected', 'anim-card-deal', 'anim-land');
      clone.classList.add('drag-floating-card');
      $('#drag-layer').appendChild(clone);
      d.cloneEl = clone;
      window.SoundFX.pickup();
    }

    if (d.active && d.cloneEl) {
      const pos = clientToStageXY(ev.clientX, ev.clientY);
      const vx = ev.clientX - d.lastClientX;
      d.lastClientX = ev.clientX;
      const targetTilt = Math.max(-7, Math.min(7, vx * 0.45));
      d.tiltDeg = d.tiltDeg * 0.6 + targetTilt * 0.4;

      d.cloneEl.style.left = `${pos.x}px`;
      d.cloneEl.style.top = `${pos.y}px`;
      if (!prefersReducedMotion()) {
        d.cloneEl.style.transform = `translate(-50%, -50%) scale(1.06) rotate(${d.tiltDeg.toFixed(2)}deg)`;
      }

      clearDragHighlights();
      const hit = hitTestTarget(ev.clientX, ev.clientY);
      if (hit) {
        if (hit.kind === 'drop' || (hit.kind === 'tray' && d.originType === 'slot')) {
          hit.el.classList.add('is-drag-over');
        }
      }
    }
  }

  function onDocumentPointerUp(ev) {
    const d = state.drag;
    if (!d || ev.pointerId !== d.pointerId) return;

    if (!d.active) {
      const payload = {
        eventId: d.eventId,
        originType: d.originType,
        originIdx: d.originIdx,
      };
      cancelActiveDrag();
      onCardActivated(payload);
      return;
    }

    const validTurn = state.phase === 'playing' && d.turnToken === state.turnToken;
    const hit = validTurn ? hitTestTarget(ev.clientX, ev.clientY) : null;
    const originType = d.originType;
    const originIdx = d.originIdx;
    cancelActiveDrag();

    if (!validTurn || !hit) return;

    if (hit.kind === 'drop') {
      placeCardIntoSlot(originType, originIdx, hit.idx);
    } else if (hit.kind === 'tray' && originType === 'slot') {
      returnSlotCardToTray(originIdx, hit.idx);
    }
  }

  // ================= GRADING, SHOW ANSWER & TIMEOUT =================
  function finalizeQuestionRecord(qIdx, status, points) {
    const rec = state.questionRecords[qIdx];
    if (!rec || rec.status !== 'pending') return false;
    rec.status = status;
    rec.points = points;
    state.questionsCompleted = state.questionRecords.filter((r) => r.status !== 'pending').length;
    return true;
  }

  function gradeCurrentTurn({ isTimeout = false } = {}) {
    if (state.turnGraded || state.phase !== 'playing' || state.currentScreen !== 'game') return;
    if (isTimeout && state.mode !== 'team') return;
    if (!isTimeout && (state.slots.length === 0 || state.slots.some((s) => s === null))) return;
    const q = state.questions[state.currentQuestionIdx];
    if (!q) return;

    const isTeamTimeout = isTimeout && state.mode === 'team';
    clearPendingTimeoutTransition();
    cancelActiveDrag();
    hideTurnFocusToast();
    pauseTimer();
    if (isTeamTimeout) {
      state.turnRemainingMs = 0;
      renderTimerDisplay();
    }
    state.turnGraded = true;
    state.selectedCard = null;
    state.phase = isTeamTimeout ? 'timeout' : 'grading';

    const results = q.milestones.map((m, idx) => {
      const placed = state.slots[idx];
      return Boolean(placed && placed.id === (m.correctEventId || m.expectedEventId));
    });

    const allCorrect = results.every(Boolean);
    state.slotGradeResults = results;
    state.lastAnswerCorrect = allCorrect;
    state.turnOutcome = allCorrect ? 'correct' : isTimeout ? 'timeout' : 'wrong';

    const earned = allCorrect ? (q.maxScore || POINTS_PER_QUESTION) : 0;
    const recordedOnce = finalizeQuestionRecord(state.currentQuestionIdx, state.turnOutcome, earned);
    if (recordedOnce && earned > 0) {
      if (state.mode === 'individual') {
        state.individualScore += earned;
      } else if (state.teams[state.activeTeamIdx]) {
        state.teams[state.activeTeamIdx].score += earned;
      }
    }

    const sessionAtGrade = state.sessionToken;
    const turnAtGrade = state.turnToken;
    const qIdxAtGrade = state.currentQuestionIdx;

    if (isTeamTimeout) {
      const scoreBadge = $('#timeout-score-badge');
      const subNote = $('#timeout-sub-note');
      const isLastTurn = qIdxAtGrade + 1 >= state.questions.length;

      if (scoreBadge) {
        scoreBadge.textContent = earned > 0 ? `+${earned} điểm` : '0 điểm';
        scoreBadge.className = `timeout-score-badge ${earned > 0 ? 'is-earned' : 'is-zero'}`;
      }
      if (subNote) {
        if (isLastTurn) {
          subNote.textContent =
            earned > 0
              ? 'Đúng toàn bộ! Đang mở bảng xếp hạng...'
              : 'Hết giờ! Đang mở bảng xếp hạng...';
        } else {
          subNote.textContent =
            earned > 0
              ? 'Đúng toàn bộ! Chuẩn bị sang đội tiếp theo...'
              : 'Đã ghi nhận 0 điểm • Chuẩn bị sang đội tiếp theo...';
        }
      }

      renderGameplayHUD();
      renderBoard({ animateGrade: true });
      renderBottomDock();

      window.SoundFX.timeout();
      if (allCorrect && recordedOnce) {
        state.timeoutScoreSfxTimer = setTimeout(() => {
          state.timeoutScoreSfxTimer = null;
          if (
            state.sessionToken === sessionAtGrade &&
            state.turnToken === turnAtGrade &&
            state.phase === 'timeout'
          ) {
            window.SoundFX.scoreUp();
          }
        }, 160);
        showFloatingPlus100();
        triggerScoreBump();
        spawnCelebrationBurst({ originX: 1117, originY: 430, count: 24, spreadX: 600, spreadY: 220 });
      }

      openModal('modal-timeout', 'timeout');
      state.timeoutAdvanceTimeout = setTimeout(() => {
        state.timeoutAdvanceTimeout = null;
        if (
          state.sessionToken !== sessionAtGrade ||
          state.turnToken !== turnAtGrade ||
          state.currentQuestionIdx !== qIdxAtGrade ||
          state.currentScreen !== 'game' ||
          state.phase !== 'timeout'
        ) {
          return;
        }
        closeModals();
        advanceAfterTeamTimeout(sessionAtGrade, turnAtGrade);
      }, TEAM_TIMEOUT_DISPLAY_MS);
      return;
    }

    const finalizeReviewUI = () => {
      if (state.sessionToken !== sessionAtGrade) return;
      state.phase = 'review';
      renderGameplayHUD();
      renderBoard({ animateGrade: true });
      renderBottomDock();

      if (allCorrect) {
        window.SoundFX.correct();
        window.SoundFX.scoreUp();
        showFloatingPlus100();
        triggerScoreBump();
        spawnCelebrationBurst({ originX: 1117, originY: 430, count: 30, spreadX: 640, spreadY: 260 });
      } else {
        window.SoundFX.wrong();
      }
    };

    finalizeReviewUI();
  }

  function advanceAfterTeamTimeout(expectedSessionToken, expectedTurnToken) {
    if (
      state.mode !== 'team' ||
      state.sessionToken !== expectedSessionToken ||
      state.turnToken !== expectedTurnToken ||
      state.currentScreen !== 'game' ||
      state.phase !== 'timeout'
    ) {
      return;
    }
    const nextIdx = state.currentQuestionIdx + 1;
    if (nextIdx >= state.questions.length) {
      openResultsScreen({ endedEarly: false });
      return;
    }
    loadQuestionTurn(nextIdx, {
      showFirstGuide: false,
      waitBoardReadyForTimer: true,
      forceTurnToast: true,
    });
  }

  function handleTurnTimeout(expectedTurnToken) {
    if (
      state.mode !== 'team' ||
      state.currentScreen !== 'game' ||
      state.turnGraded ||
      state.turnToken !== expectedTurnToken ||
      state.phase !== 'playing'
    ) {
      return;
    }
    gradeCurrentTurn({ isTimeout: true });
  }

  function openShowAnswerModal() {
    if (state.phase !== 'playing' || state.turnGraded || state.activeModal !== null) return;
    cancelActiveDrag();
    if (state.mode === 'team') {
      clearPendingTurnStartTimer();
      pauseTimer();
    }
    state.phase = 'confirm-answer';
    openModal('modal-show-answer', 'show-answer');
    renderBottomDock();
  }

  function cancelShowAnswerModal() {
    if (state.phase !== 'confirm-answer' || state.activeModal !== 'show-answer') return;
    closeModals();
    state.phase = 'playing';
    renderBottomDock();
    if (state.mode === 'team' && !state.turnGraded) {
      startTimer();
    }
  }

  function snapshotCardCenters() {
    const prevCenters = {};
    const stageRect = stageEl.getBoundingClientRect();
    if (!prefersReducedMotion() && stageRect.width > 0 && stageRect.height > 0) {
      $$('#board-area .event-card').forEach((cardEl) => {
        const id = cardEl.dataset.eventId;
        const r = cardEl.getBoundingClientRect();
        if (id && r.width > 0 && r.height > 0) {
          prevCenters[id] = clientToStageXY(r.left + r.width / 2, r.top + r.height / 2);
        }
      });
    }
    return prevCenters;
  }

  function runFlipGlide(prevCenters) {
    const stageRect = stageEl.getBoundingClientRect();
    if (prefersReducedMotion() || stageRect.width <= 0 || stageRect.height <= 0) return;

    const placedCards = $$('#drop-slots-row .event-card');
    const flipTargets = [];
    placedCards.forEach((cardEl, idx) => {
      const id = cardEl.dataset.eventId;
      const prev = prevCenters[id];
      if (!prev) return;
      const r = cardEl.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      const next = clientToStageXY(r.left + r.width / 2, r.top + r.height / 2);
      const dx = prev.x - next.x;
      const dy = prev.y - next.y;
      cardEl.classList.remove('anim-reveal');
      cardEl.style.zIndex = String(15 + idx);
      cardEl.style.transition = 'none';
      cardEl.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(0.95)`;
      flipTargets.push({ cardEl, idx });
    });

    if (flipTargets.length > 0) {
      void $('#drop-slots-row').offsetWidth;
      requestAnimationFrame(() => {
        flipTargets.forEach(({ cardEl, idx }) => {
          cardEl.style.transition = `transform 0.5s cubic-bezier(0.22, 1.12, 0.36, 1) ${idx * 45}ms`;
          cardEl.style.transform = 'translate(0px, 0px) scale(1)';
          setTimeout(() => {
            cardEl.style.transition = '';
            cardEl.style.transform = '';
            cardEl.style.zIndex = '';
          }, 560 + idx * 45);
        });
      });
    }
  }

  function applyRevealAnswer({ fromUnscoredTurn }) {
    const q = state.questions[state.currentQuestionIdx];
    if (!q) return;

    cancelActiveDrag();
    hideTurnFocusToast();
    pauseTimer();
    if (state.autoFinishTimeout) {
      clearTimeout(state.autoFinishTimeout);
      state.autoFinishTimeout = null;
    }

    if (fromUnscoredTurn) {
      if (state.turnGraded) return;
      state.turnGraded = true;
      state.lastAnswerCorrect = false;
      state.turnOutcome = 'revealed';
      state.savedSubmission = null;
      finalizeQuestionRecord(state.currentQuestionIdx, 'revealed', 0);
    } else if (!state.savedSubmission && state.slots.some(Boolean)) {
      state.savedSubmission = {
        slots: state.slots.map((ev) => (ev ? { ...ev } : null)),
        tray: state.tray.map((ev) => (ev ? { ...ev } : null)),
        slotGradeResults: state.slotGradeResults.slice(),
      };
    }

    const prevCenters = snapshotCardCenters();

    state.selectedCard = null;
    state.phase = 'revealed';
    state.slots = q.correctEvents.map((ev) => ({ ...ev }));
    state.tray = Array(q.correctEvents.length).fill(null);
    state.slotGradeResults = q.correctEvents.map(() => true);

    window.SoundFX.reveal();
    renderGameplayHUD();
    renderBoard({ animateReveal: true });
    renderBottomDock();
    runFlipGlide(prevCenters);
  }

  function confirmShowAnswerModal() {
    if (state.phase !== 'confirm-answer' || state.activeModal !== 'show-answer' || state.turnGraded) return;
    closeModals();
    applyRevealAnswer({ fromUnscoredTurn: true });
  }

  function revealAnswerFromReview() {
    if (state.phase !== 'review' || state.lastAnswerCorrect) return;
    applyRevealAnswer({ fromUnscoredTurn: false });
  }

  function hideAnswerToReview() {
    if (state.phase !== 'revealed' || !state.savedSubmission) return;
    cancelActiveDrag();
    hideTurnFocusToast();
    const prevCenters = snapshotCardCenters();

    state.selectedCard = null;
    state.phase = 'review';
    state.slots = state.savedSubmission.slots.map((ev) => (ev ? { ...ev } : null));
    state.tray = state.savedSubmission.tray.map((ev) => (ev ? { ...ev } : null));
    state.slotGradeResults = state.savedSubmission.slotGradeResults.slice();

    window.SoundFX.click();
    renderGameplayHUD();
    renderBoard();
    renderBottomDock();
    runFlipGlide(prevCenters);
  }

  function advanceNextQuestion() {
    if (state.phase !== 'review' && state.phase !== 'revealed') return;
    const nextIdx = state.currentQuestionIdx + 1;
    if (nextIdx >= state.questions.length) {
      openResultsScreen({ endedEarly: false });
      return;
    }
    loadQuestionTurn(nextIdx, { showFirstGuide: false });
  }

  // ================= END GAME & RESULTS =================
  function computeDenseRanking(teams) {
    const sorted = teams
      .map((t, originalIdx) => ({ ...t, originalIdx }))
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return a.originalIdx - b.originalIdx;
      });

    let currentRank = 0;
    let prevScore = null;
    return sorted.map((team) => {
      if (prevScore === null || team.score < prevScore) {
        currentRank += 1;
        prevScore = team.score;
      }
      return { ...team, rank: currentRank };
    });
  }

  function openResultsScreen({ endedEarly = false } = {}) {
    if (state.phase === 'results') return;
    clearAllTimers();
    cancelActiveDrag();
    closeModals();
    state.phase = 'results';
    state.endedEarly = endedEarly;
    renderBottomDock();
    window.SoundFX.playResultsMusic({
      mode: state.mode,
      endedEarly,
      sessionKey: `match_${state.sessionToken}`,
    });

    if (state.mode === 'individual') {
      const totalQ = state.questions.length;
      const maxScore = totalQ * POINTS_PER_QUESTION;
      $('#ind-results-score').textContent = `${state.individualScore} / ${maxScore}`;
      $('#ind-results-completed').textContent = `${state.questionsCompleted}/${totalQ}`;
      $('#ind-results-diff').textContent = DIFFICULTY_LABELS[state.indDifficulty] || 'Bình thường';

      openModal('modal-ind-results', 'ind-results');
      if (state.individualScore > 0) {
        spawnCelebrationBurst({ originX: 740, originY: 380, count: 24, spreadX: 460, spreadY: 260 });
        spawnCelebrationBurst({ originX: 1494, originY: 380, count: 24, spreadX: 460, spreadY: 260 });
      }
    } else {
      const ranked = computeDenseRanking(state.teams);
      const listEl = $('#team-ranking-list');
      listEl.innerHTML = '';

      ranked.forEach((team, idx) => {
        const rankAssetIdx = Math.min(4, Math.max(1, team.rank));
        const row = document.createElement('div');
        row.className = `rank-row${team.rank === 1 ? ' is-first' : ''}`;
        row.style.setProperty('--stagger-idx', String(idx));
        row.innerHTML = `
          <img class="rank-badge-img" src="assets/common/Property%201=rank${rankAssetIdx}.png" alt="Hạng ${team.rank}" draggable="false" />
          <img class="rank-team-avatar" src="${team.avatar}" alt="${escapeHtml(team.name)}" draggable="false" />
          <span class="rank-team-name"></span>
          <div class="rank-score-pill">${team.score}</div>
        `;
        row.querySelector('.rank-team-name').textContent = team.name;
        listEl.appendChild(row);
      });

      openModal('modal-team-results', 'team-results');
      if (ranked.some((t) => t.score > 0)) {
        spawnCelebrationBurst({ originX: 740, originY: 360, count: 24, spreadX: 460, spreadY: 260 });
        spawnCelebrationBurst({ originX: 1494, originY: 360, count: 24, spreadX: 460, spreadY: 260 });
      }
    }
  }

  function openEndConfirmModal() {
    if (
      state.phase === 'instruction' ||
      state.phase === 'timeout' ||
      state.phase === 'grading' ||
      state.phase === 'results' ||
      state.phase === 'loading' ||
      state.activeModal !== null
    ) {
      return;
    }
    cancelActiveDrag();
    state.pausedFromPhase = state.phase;
    if (state.mode === 'team') {
      clearPendingTurnStartTimer();
      pauseTimer();
    }
    state.phase = 'end-confirm';
    openModal('modal-end-confirm', 'end-confirm');
    renderBottomDock();
  }

  function closeEndConfirmModal() {
    if (state.activeModal !== 'end-confirm') return;
    closeModals();
    const restore = state.pausedFromPhase || 'playing';
    state.pausedFromPhase = null;
    state.phase = restore;
    renderBottomDock();
    if (state.mode === 'team' && restore === 'playing') {
      startTimer();
    }
  }

  function goHome() {
    clearAllTimers();
    cancelActiveDrag();
    closeModals();
    window.SoundFX.transitionToBgm({ fadeOutMs: 200, fadeInMs: 300 });
    state.sessionToken += 1;
    state.questions = [];
    state.questionRecords = [];
    state.teams = [];
    state.slots = [];
    state.tray = [];
    state.individualScore = 0;
    state.questionsCompleted = 0;
    state.turnOutcome = 'pending';
    state.phase = 'home';
    showScreen('home');
    syncSoundButtons();
  }

  function quitGame() {
    clearAllTimers();
    cancelActiveDrag();
    closeModals();
    window.SoundFX.stopAllMusic({ fadeMs: 200 });
    state.sessionToken += 1;
    state.phase = 'quit';

    let closed = false;
    try {
      window.close();
      closed = window.closed;
    } catch (_) {
      closed = false;
    }

    if (!closed) {
      showScreen('quit');
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ================= EVENT BINDINGS =================
  function bindEvents() {
    const scheduleFitStage = () => {
      fitStage();
      requestAnimationFrame(fitStage);
    };
    window.addEventListener('resize', scheduleFitStage);
    window.addEventListener('orientationchange', () => {
      fitStage();
      setTimeout(fitStage, 80);
      setTimeout(fitStage, 260);
    });
    window.addEventListener('load', scheduleFitStage);
    window.addEventListener('pageshow', scheduleFitStage);
    window.addEventListener('blur', () => cancelActiveDrag());
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', scheduleFitStage);
      window.visualViewport.addEventListener('scroll', scheduleFitStage);
    }
    ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange', 'MSFullscreenChange'].forEach((evt) => {
      document.addEventListener(evt, () => {
        fitStage();
        setTimeout(fitStage, 80);
      });
    });
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(fitStage);
      ro.observe(document.documentElement);
      if (viewportEl) ro.observe(viewportEl);
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        fitStage();
        if (state.activeModal === 'card-detail') fitCardDetailTitle();
      });
    }

    document.addEventListener('pointermove', onDocumentPointerMove);
    document.addEventListener('pointerup', onDocumentPointerUp);
    document.addEventListener('pointercancel', () => cancelActiveDrag());

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && state.timerRunning && state.mode === 'team' && state.phase === 'playing') {
        tickTimer();
      }
    });
    window.addEventListener('pagehide', clearAllTimers);
    window.addEventListener('beforeunload', clearAllTimers);

    $('#btn-retry-load').addEventListener('click', () => {
      handleUserGestureUnlock();
      runPreload();
    });

    const onToggleSound = () => {
      window.SoundFX.toggleMute();
      syncSoundButtons();
    };
    ['#btn-global-sound', '#btn-game-sound', '#btn-ind-sound', '#btn-choose-sound', '#btn-team-sound'].forEach((id) => {
      const btn = $(id);
      if (btn) btn.addEventListener('click', onToggleSound);
    });

    // Home
    $('#btn-mode-individual').addEventListener('click', () => {
      handleUserGestureUnlock();
      window.SoundFX.click();
      state.mode = 'individual';
      state.phase = 'setup';
      renderIndividualSetup();
      showScreen('ind-setup');
    });

    $('#btn-mode-team').addEventListener('click', () => {
      handleUserGestureUnlock();
      window.SoundFX.click();
      state.mode = 'team';
      state.phase = 'setup';
      state.editingTeamId = null;
      setTeamFeedback('');
      renderChooseTeam({ entering: true });
      showScreen('choose-team');
    });

    // Individual setup
    $('#ind-count-options').addEventListener('click', (ev) => {
      const btn = ev.target.closest('.setup-option-pill');
      if (!btn) return;
      handleUserGestureUnlock();
      window.SoundFX.select();
      state.indQuestionCount = Number(btn.dataset.value);
      renderIndividualSetup({ animateContainerId: 'ind-count-options' });
    });

    $('#ind-diff-options').addEventListener('click', (ev) => {
      const btn = ev.target.closest('.setup-option-pill');
      if (!btn) return;
      handleUserGestureUnlock();
      window.SoundFX.select();
      state.indDifficulty = btn.dataset.value;
      renderIndividualSetup({ animateContainerId: 'ind-diff-options' });
    });

    $('#btn-ind-back').addEventListener('click', () => {
      handleUserGestureUnlock();
      window.SoundFX.click();
      goHome();
    });

    $('#btn-ind-start').addEventListener('click', () => {
      handleUserGestureUnlock();
      window.SoundFX.click();
      startMatch();
    });

    $('#btn-ind-tut').addEventListener('click', () => {
      handleUserGestureUnlock();
      window.SoundFX.click();
      openTutorialModal('individual');
    });

    // Choose team
    const flushActiveTeamInput = () => {
      const activeInput = $('#team-select-grid .team-name-input');
      if (activeInput) {
        activeInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      }
    };

    $('#btn-choose-back').addEventListener('click', () => {
      flushActiveTeamInput();
      handleUserGestureUnlock();
      window.SoundFX.click();
      state.editingTeamId = null;
      goHome();
    });

    $('#btn-choose-next').addEventListener('click', () => {
      flushActiveTeamInput();
      if (state.selectedTeamIds.length < 2) {
        setTeamFeedback('Cần chọn ít nhất 2 đội chơi để tiếp tục.');
        return;
      }
      handleUserGestureUnlock();
      window.SoundFX.click();
      state.editingTeamId = null;
      renderTeamSetup();
      showScreen('team-setup');
    });

    $('#btn-choose-tut').addEventListener('click', () => {
      handleUserGestureUnlock();
      window.SoundFX.click();
      openTutorialModal('team');
    });

    // Team setup
    $('#team-turns-options').addEventListener('click', (ev) => {
      const btn = ev.target.closest('.setup-option-pill');
      if (!btn) return;
      handleUserGestureUnlock();
      window.SoundFX.select();
      state.teamTurnsPerTeam = Number(btn.dataset.value);
      renderTeamSetup({ animateContainerId: 'team-turns-options' });
    });

    $('#team-time-options').addEventListener('click', (ev) => {
      const btn = ev.target.closest('.setup-option-pill');
      if (!btn) return;
      handleUserGestureUnlock();
      window.SoundFX.select();
      state.teamTimeSec = Number(btn.dataset.value);
      renderTeamSetup({ animateContainerId: 'team-time-options' });
    });

    $('#btn-team-back').addEventListener('click', () => {
      handleUserGestureUnlock();
      window.SoundFX.click();
      renderChooseTeam({ entering: true });
      showScreen('choose-team');
    });

    $('#btn-team-start').addEventListener('click', () => {
      handleUserGestureUnlock();
      window.SoundFX.click();
      startMatch();
    });

    $('#btn-team-tut').addEventListener('click', () => {
      handleUserGestureUnlock();
      window.SoundFX.click();
      openTutorialModal('team');
    });

    // Instruction overlay ("Đã hiểu")
    $('#btn-instruction-ok').addEventListener('click', () => {
      if (state.phase !== 'instruction') return;
      handleUserGestureUnlock();
      window.SoundFX.click();
      $('#overlay-instruction').classList.add('hidden');
      state.phase = 'playing';
      renderBoard();
      renderBottomDock();
      if (state.mode === 'team') {
        renderGameplayHUD({ animateTurnFocus: true });
        startTimer();
      }
    });

    // Gameplay dock & Show Answer buttons
    $('#btn-game-answer').addEventListener('click', () => {
      handleUserGestureUnlock();
      if (state.activeModal !== null || state.phase === 'timeout' || state.phase === 'grading') return;
      if (state.phase === 'playing' && !state.turnGraded) {
        window.SoundFX.click();
        openShowAnswerModal();
      } else if (state.phase === 'review' && !state.lastAnswerCorrect) {
        window.SoundFX.click();
        revealAnswerFromReview();
      } else if (state.phase === 'revealed' && state.savedSubmission) {
        hideAnswerToReview();
      }
    });

    $('#btn-close-show-answer').addEventListener('click', () => {
      handleUserGestureUnlock();
      window.SoundFX.click();
      cancelShowAnswerModal();
    });

    $('#btn-cancel-show-answer').addEventListener('click', () => {
      handleUserGestureUnlock();
      window.SoundFX.click();
      cancelShowAnswerModal();
    });

    $('#btn-confirm-show-answer').addEventListener('click', () => {
      handleUserGestureUnlock();
      if (state.phase !== 'confirm-answer' || state.activeModal !== 'show-answer' || state.turnGraded) return;
      window.SoundFX.click();
      confirmShowAnswerModal();
    });

    $('#btn-close-card-detail').addEventListener('click', () => {
      handleUserGestureUnlock();
      closeCardDetailModal();
    });

    $('#btn-card-detail-ok').addEventListener('click', () => {
      handleUserGestureUnlock();
      closeCardDetailModal();
    });

    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        if (state.activeModal === 'card-detail') {
          ev.preventDefault();
          closeCardDetailModal();
          return;
        }
        if (state.activeModal === 'tutorial') {
          ev.preventDefault();
          window.SoundFX.click();
          closeTutorialModal();
          return;
        }
        if (state.activeModal === 'show-answer') {
          ev.preventDefault();
          window.SoundFX.click();
          cancelShowAnswerModal();
          return;
        }
        if (state.activeModal === 'end-confirm') {
          ev.preventDefault();
          window.SoundFX.click();
          closeEndConfirmModal();
          return;
        }
      }
      if (state.activeModal !== 'card-detail') return;
      if (ev.key === 'Tab') {
        const closeBtn = $('#btn-close-card-detail');
        const descEl = $('#card-detail-desc');
        const okBtn = $('#btn-card-detail-ok');
        const focusables = [closeBtn];
        if (descEl && descEl.scrollHeight > descEl.clientHeight + 2) {
          focusables.push(descEl);
        }
        focusables.push(okBtn);
        const valid = focusables.filter(Boolean);
        if (valid.length === 0) return;
        const currIdx = valid.indexOf(document.activeElement);
        let nextIdx = ev.shiftKey ? currIdx - 1 : currIdx + 1;
        if (currIdx === -1) nextIdx = ev.shiftKey ? valid.length - 1 : 0;
        else if (nextIdx < 0) nextIdx = valid.length - 1;
        else if (nextIdx >= valid.length) nextIdx = 0;
        ev.preventDefault();
        valid[nextIdx].focus();
      }
    });

    $('#btn-game-primary').addEventListener('click', () => {
      handleUserGestureUnlock();
      if (state.activeModal !== null || state.phase === 'timeout' || state.phase === 'grading') return;
      if (state.phase === 'playing') {
        window.SoundFX.click();
        gradeCurrentTurn({ isTimeout: false });
      } else if (state.phase === 'review' || state.phase === 'revealed') {
        window.SoundFX.click();
        advanceNextQuestion();
      }
    });

    $('#btn-game-end').addEventListener('click', () => {
      handleUserGestureUnlock();
      if (state.activeModal !== null || state.phase === 'timeout' || state.phase === 'grading') return;
      window.SoundFX.click();
      openEndConfirmModal();
    });

    $('#btn-game-tut').addEventListener('click', () => {
      handleUserGestureUnlock();
      if (state.activeModal !== null || state.phase === 'timeout' || state.phase === 'grading') return;
      window.SoundFX.click();
      openTutorialModal(state.mode);
    });

    $('#btn-close-tutorial').addEventListener('click', () => {
      window.SoundFX.click();
      closeTutorialModal();
    });

    // End confirm modal actions
    $('#btn-close-end-confirm').addEventListener('click', () => {
      window.SoundFX.click();
      closeEndConfirmModal();
    });
    $('#btn-end-continue').addEventListener('click', () => {
      window.SoundFX.click();
      closeEndConfirmModal();
    });
    $('#btn-end-replay').addEventListener('click', () => {
      window.SoundFX.click();
      startMatch();
    });
    $('#btn-end-finish').addEventListener('click', () => {
      window.SoundFX.click();
      openResultsScreen({ endedEarly: true });
    });

    // Results actions (Individual & Team)
    $('#btn-ind-res-home').addEventListener('click', () => {
      window.SoundFX.click();
      goHome();
    });
    $('#btn-ind-res-replay').addEventListener('click', () => {
      window.SoundFX.click();
      startMatch();
    });
    $('#btn-ind-res-quit').addEventListener('click', () => {
      window.SoundFX.click();
      quitGame();
    });

    $('#btn-team-res-home').addEventListener('click', () => {
      window.SoundFX.click();
      goHome();
    });
    $('#btn-team-res-replay').addEventListener('click', () => {
      window.SoundFX.click();
      startMatch();
    });
    $('#btn-team-res-quit').addEventListener('click', () => {
      window.SoundFX.click();
      quitGame();
    });

    $('#btn-quit-to-home').addEventListener('click', () => {
      handleUserGestureUnlock();
      window.SoundFX.click();
      goHome();
    });
  }

  // Expose read-only debug + QA hooks
  window.__TDLS_DEBUG__ = {
    getState: () => ({
      phase: state.phase,
      currentScreen: state.currentScreen,
      mode: state.mode,
      indQuestionCount: state.indQuestionCount,
      indDifficulty: state.indDifficulty,
      individualScore: state.individualScore,
      questionsCompleted: state.questionsCompleted,
      currentQuestionIdx: state.currentQuestionIdx,
      currentQuestionId: state.questions[state.currentQuestionIdx]
        ? state.questions[state.currentQuestionIdx].id
        : null,
      questionIds: state.questions.map((q) => q.id),
      totalQuestions: state.questions.length,
      teams: state.teams.map((t) => ({ ...t })),
      activeTeamIdx: state.activeTeamIdx,
      turnRemainingMs: state.turnRemainingMs,
      timerRunning: state.timerRunning,
      turnGraded: state.turnGraded,
      turnOutcome: state.turnOutcome,
      hasSavedSubmission: Boolean(state.savedSubmission),
      activeModal: state.activeModal,
      hasPendingTimeoutAdvance: Boolean(state.timeoutAdvanceTimeout),
      hasPendingTurnStartTimer: Boolean(state.turnStartDelayTimeout || state.turnStartRafId),
      isDragging: Boolean(state.drag && state.drag.active),
      cardDetailOpenCount: state.cardDetailOpenCount,
      questionRecords: state.questionRecords.map((r) => ({ ...r })),
      slots: state.slots.map((s) => (s ? s.id : null)),
      tray: state.tray.map((t) => (t ? t.id : null)),
      currentQuestionMilestones: state.questions[state.currentQuestionIdx]
        ? state.questions[state.currentQuestionIdx].milestones.map((m) => ({
            timeLabel: m.timeLabel,
            expectedEventId: m.expectedEventId,
          }))
        : [],
    }),
    openCardDetailForQA: (customEventObj) => {
      if (!customEventObj) return false;
      return openCardDetailModal(customEventObj.id || '__qa_custom__', document.activeElement, customEventObj);
    },
    loadQuestionByIdForQA: (questionId) => {
      const raw = window.QuestionService.getQuestionById(questionId);
      if (!raw) return false;
      if (!state.questions.length) return false;
      state.questions[state.currentQuestionIdx] = window.QuestionService.prepareQuestionInstance(
        raw,
        state.currentQuestionIdx
      );
      loadQuestionTurn(state.currentQuestionIdx, { showFirstGuide: false });
      return true;
    },
    forceTimerRemainingMs: (ms) => {
      if (state.mode === 'team' && state.phase === 'playing') {
        state.turnRemainingMs = ms;
        if (state.timerRunning) {
          state.turnEndEpochMs = Date.now() + ms;
        }
        renderTimerDisplay();
      }
    },
    placeCurrentTurnOrder: (correct = true) => {
      if (state.phase !== 'playing') return;
      const q = state.questions[state.currentQuestionIdx];
      if (!q) return;
      const evs = q.correctEvents.map((e) => ({ ...e }));
      if (!correct && evs.length >= 2) {
        [evs[0], evs[1]] = [evs[1], evs[0]];
      }
      state.slots = evs;
      state.tray = Array(evs.length).fill(null);
      renderBoard();
      renderBottomDock();
    },
    triggerTimeoutForQA: () => handleTurnTimeout(state.turnToken),
    cancelToHomeForQA: () => goHome(),
    endMatchEarlyForQA: () => openResultsScreen({ endedEarly: true }),
    getResponsiveMetrics: () => {
      const rect = stageEl.getBoundingClientRect();
      return {
        designW: STAGE_W,
        designH: STAGE_H,
        availW: (safeAreaEl && safeAreaEl.clientWidth) || window.innerWidth,
        availH: (safeAreaEl && safeAreaEl.clientHeight) || window.innerHeight,
        scale: state.stageScale,
        extraX: state.stageExtraX || 0,
        extraY: state.stageExtraY || 0,
        isPortraitBlocked: state.isPortraitBlocked,
        stageRect: {
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
        },
        viewportW: window.innerWidth,
        viewportH: window.innerHeight,
      };
    },
  };

  fitStage();
  bindEvents();
  syncSoundButtons();
  runPreload();
})();
