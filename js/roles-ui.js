/* ==========================================================================
   TRƯỜNG NHÀ UI — GIAO DIỆN ĐA VAI TRÒ (ĐỒNG BỘ PHONG CÁCH PHỤ HUYNH)
   Học sinh · Giáo viên · Tác giả · Quản trị nội dung
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.TRUONGNHA_ROLES_DATA;
  if (!DATA) return;

  const ORIGIN_BASE = DATA.originBase || "https://staging-truongnha.saokhue.io";

  /* ------------------------------------------------------------------------
     BỘ ICON VECTOR PHẲNG & ĐỒ HỌA DÙNG CHUNG VỚI PHỤ HUYNH (0 RAW EMOJI)
     ------------------------------------------------------------------------ */
  const SEARCH_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`;
  const emptyIllus = (kind, size) =>
    window.TruongNhaEmptyIllus ? window.TruongNhaEmptyIllus.render(kind, size) : "";

  const RP_ICONS = {
    book: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>`,
    route: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/></svg>`,
    star: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    flame: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`,
    trophy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
    chart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><rect x="7" y="10" width="3" height="7" rx="1"/><rect x="12" y="6" width="3" height="11" rx="1"/><rect x="17" y="12" width="3" height="5" rx="1"/></svg>`,
    play: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
    layers: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
    quiz: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="m8 11 2 2 4-4"/><path d="M8 16h8"/></svg>`,
    slide: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 21h8"/><path d="M12 18v3"/></svg>`,
    pencil: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>`,
    users: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    spark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>`,
    leaf: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
    mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
    target: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>`,
    warn: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>`,
    filter: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>`,
    clipboard: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><rect x="14" y="10" width="36" height="46" rx="8" fill="#EFF6FF" stroke="#93C5FD" stroke-width="2.5"/><rect x="23" y="6" width="18" height="9" rx="4.5" fill="#128CFF"/><path d="M23 26h18M23 34h18M23 42h12" stroke="#1D6FE2" stroke-width="3" stroke-linecap="round"/><circle cx="48" cy="48" r="10" fill="#FACC15" stroke="#FFFFFF" stroke-width="2.5"/><path d="m44.5 48 2.5 2.5 4.5-4.8" stroke="#713F12" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  };

  /* Tất cả ID gradient/pattern đều dùng tiền tố rp-* để không trùng #family-view */
  function renderHeroSkySvg(isWarmClass) {
    const idPrefix = isWarmClass ? "rp-hero-warm" : "rp-hero-sky";
    const gradTop = isWarmClass ? "#FDE68A" : "#A5DBFF";
    const gradOrb = isWarmClass ? "#FED7AA" : "#67C2FF";
    return `<svg class="rp-sky-art" viewBox="0 0 1200 220" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="${idPrefix}-glow-a" cx="84%" cy="18%" r="54%">
          <stop offset="0%" stop-color="${gradTop}" stop-opacity="0.44"/>
          <stop offset="60%" stop-color="#FFFFFF" stop-opacity="0.10"/>
          <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="${idPrefix}-glow-b" cx="16%" cy="90%" r="48%">
          <stop offset="0%" stop-color="${gradOrb}" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
        </radialGradient>
        <pattern id="${idPrefix}-grid" width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="#FFFFFF" opacity="0.14"/>
        </pattern>
      </defs>
      <rect width="1200" height="220" fill="url(#${idPrefix}-grid)"/>
      <rect width="1200" height="220" fill="url(#${idPrefix}-glow-a)"/>
      <rect width="1200" height="220" fill="url(#${idPrefix}-glow-b)"/>
      <g opacity="0.10">
        <polygon points="780,0 910,0 740,220 620,220" fill="#FFFFFF"/>
        <polygon points="960,0 1050,0 900,220 820,220" fill="#FFFFFF"/>
      </g>
      <path d="M0 176 C220 124 440 218 700 166 C920 122 1080 184 1200 144 L1200 220 L0 220 Z" fill="#FFFFFF" opacity="0.09"/>
      <path d="M0 198 C280 156 580 228 880 182 C1040 158 1130 196 1200 176 L1200 220 L0 220 Z" fill="#FFFFFF" opacity="0.06"/>
      <g transform="translate(1070 52)" opacity="0.18">
        <circle cx="0" cy="0" r="88" fill="none" stroke="#FFFFFF" stroke-width="1.2" stroke-dasharray="5 6"/>
        <circle cx="0" cy="0" r="56" fill="none" stroke="#FFFFFF" stroke-width="1"/>
        <circle cx="-72" cy="50" r="5" fill="#FFE866" opacity="0.9"/>
        <circle cx="64" cy="-32" r="4" fill="#FFFFFF"/>
      </g>
    </svg>`;
  }

  function renderSubjWaveSvg(uid) {
    return `<svg class="subj-tabs-wave" viewBox="0 0 960 112" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="rp-wave-a-${uid}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#3BA4FF" stop-opacity="0.22"/>
          <stop offset="50%" stop-color="#128CFF" stop-opacity="0.26"/>
          <stop offset="100%" stop-color="#60B8FF" stop-opacity="0.22"/>
        </linearGradient>
        <linearGradient id="rp-wave-b-${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1A8EFF"/>
          <stop offset="100%" stop-color="#0E72EC"/>
        </linearGradient>
      </defs>
      <path d="M0 54 C 190 88, 360 22, 560 44 C 740 64, 850 34, 960 50 L 960 0 L 0 0 Z" fill="url(#rp-wave-a-${uid})"/>
      <path d="M0 44 C 210 18, 420 74, 660 36 C 810 14, 900 30, 960 40 L 960 0 L 0 0 Z" fill="url(#rp-wave-b-${uid})"/>
      <path d="M0 44 C 210 18, 420 74, 660 36 C 810 14, 900 30, 960 40" fill="none" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="2"/>
    </svg>`;
  }

  const RP_SKY_STACK_WAVE_PALETTES = {
    sunshine: ["#BCE784", "#8ED455"],
    rainbow: ["#D7F0FF", "#FFFFFF"],
    garden: ["#9CE072", "#6CC752"],
    forest: ["#8CD369", "#59B952"],
    bamboo: ["#8FD093", "#5EB872"],
    mountain: ["#9AD9AE", "#6AC48B"],
    peach: ["#FAB0C4", "#F286A5"],
    winter: ["#D8EEFF", "#F4FAFF"],
    desert: ["#F7BD63", "#E9934C"],
    city: ["#B9C3E6", "#94A0CC"],
    space: ["#6749C4", "#49309E"],
    default: ["#6EE7B7", "#34D399"]
  };

  function renderSkyFootWaveSvg(bgId) {
    const [back, front] = RP_SKY_STACK_WAVE_PALETTES[bgId] || RP_SKY_STACK_WAVE_PALETTES.default;
    return `<svg class="sky-stack-hills" viewBox="0 0 320 72" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 38 Q80 16 170 32 T320 26 L320 72 L0 72 Z" fill="${back}" opacity="0.88" />
      <path d="M0 48 Q110 28 220 44 T320 38 L320 72 L0 72 Z" fill="${front}" opacity="0.96" />
    </svg>`;
  }

  const RP_PLANT_SVGS = {
    mature: `<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="43" rx="13" ry="2.6" fill="#0F172A" opacity="0.10"/><path d="M16 29h16l-2.4 12.2a1.8 1.8 0 0 1-1.8 1.4h-7.6a1.8 1.8 0 0 1-1.8-1.4Z" fill="#E68A5C"/><rect x="14.5" y="27" width="19" height="4" rx="2" fill="#F29F74"/><path d="M24 27V12" stroke="#16A34A" stroke-width="2.6" stroke-linecap="round"/><path d="M24 22c-6 0-10-4-10-9 5.5 0 10 3.5 10 9Z" fill="#22C55E"/><path d="M24 19c6 0 10-4 10-9-5.5 0-10 3.5-10 9Z" fill="#4ADE80"/><circle cx="24" cy="10" r="4.5" fill="#FACC15"/><circle cx="24" cy="10" r="2" fill="#F97316"/></svg>`,
    growing: `<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="43" rx="13" ry="2.6" fill="#0F172A" opacity="0.10"/><path d="M16 30h16l-2.4 11.2a1.8 1.8 0 0 1-1.8 1.4h-7.6a1.8 1.8 0 0 1-1.8-1.4Z" fill="#E68A5C"/><rect x="14.5" y="28" width="19" height="4" rx="2" fill="#F29F74"/><path d="M24 28V16" stroke="#16A34A" stroke-width="2.4" stroke-linecap="round"/><path d="M24 22c-5 0-8-3-8-7.5 4.5 0 8 2.8 8 7.5Z" fill="#22C55E"/><path d="M24 20c5 0 8-3 8-7.5-4.5 0-8 2.8-8 7.5Z" fill="#4ADE80"/></svg>`,
    sprout: `<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="43" rx="13" ry="2.6" fill="#0F172A" opacity="0.10"/><path d="M17 31h14l-2 10.2a1.8 1.8 0 0 1-1.7 1.4h-6.6a1.8 1.8 0 0 1-1.7-1.4Z" fill="#E68A5C"/><rect x="15.5" y="29" width="17" height="3.8" rx="1.9" fill="#F29F74"/><path d="M24 29v-8" stroke="#16A34A" stroke-width="2.2" stroke-linecap="round"/><path d="M24 22c-4.5 0-7-2.4-7-6 4 0 7 2 7 6Z" fill="#4ADE80"/><path d="M24 23c4.2 0 6.8-2.2 6.8-5.5-3.8 0-6.8 1.8-6.8 5.5Z" fill="#86EFAC"/></svg>`
  };

  /* Lộ trình 10 tuần matching .roadmap-scene */
  const RP_WEEK_YS = [156, 142, 154, 138, 154, 140, 154, 142, 152, 138];
  const RP_TRAIL_PATH =
    "M 0 158 C 25 158 38 156 50 156 C 84 156 116 142 150 142 C 184 142 216 154 250 154 C 284 154 316 138 350 138 C 384 138 416 154 450 154 C 484 154 516 140 550 140 C 584 140 616 154 650 154 C 684 154 716 142 750 142 C 784 142 816 152 850 152 C 884 152 916 138 950 138 C 974 138 988 138 1000 138";
  const RP_TRAIL_SVG = `<svg class="roadmap-trail-svg" viewBox="0 0 1000 236" preserveAspectRatio="none" aria-hidden="true">
    <path d="${RP_TRAIL_PATH}" transform="translate(0, 3.5)" fill="none" stroke="rgba(35, 92, 58, 0.18)" stroke-width="22" stroke-linecap="round"/>
    <path d="${RP_TRAIL_PATH}" fill="none" stroke="#FFFDF5" stroke-width="20" stroke-linecap="round" opacity=".96"/>
    <path d="${RP_TRAIL_PATH}" fill="none" stroke="#FDE073" stroke-width="14" stroke-linecap="round"/>
    <path d="${RP_TRAIL_PATH}" fill="none" stroke="#E59824" stroke-width="2" stroke-dasharray="7 8" stroke-linecap="round" opacity=".82"/>
  </svg>`;
  const RP_DESERT_WEEK_YS = [162, 150, 111, 89, 101, 137, 153, 138, 101, 89];
  const RP_DESERT_TRAIL_PATH =
    "M 0 160 C 20 161, 32 162, 50 162 C 84 162, 118 158, 150 150 C 186 140, 218 122, 250 111 C 282 100, 316 89, 350 89 C 384 89, 418 93, 450 101 C 484 111, 518 126, 550 137 C 584 148, 616 153, 650 153 C 684 153, 718 148, 750 138 C 784 127, 818 112, 850 101 C 884 91, 916 89, 950 89 C 974 89, 988 90, 1000 92";
  const RP_DESERT_TRAIL_SVG = `<svg class="roadmap-trail-svg" viewBox="0 0 1000 236" preserveAspectRatio="none" aria-hidden="true">
    <path d="${RP_DESERT_TRAIL_PATH}" transform="translate(0, 3.5)" fill="none" stroke="rgba(35, 92, 58, 0.18)" stroke-width="22" stroke-linecap="round"/>
    <path d="${RP_DESERT_TRAIL_PATH}" fill="none" stroke="#FFFDF5" stroke-width="20" stroke-linecap="round" opacity=".96"/>
    <path d="${RP_DESERT_TRAIL_PATH}" fill="none" stroke="#FDE073" stroke-width="14" stroke-linecap="round"/>
    <path d="${RP_DESERT_TRAIL_PATH}" fill="none" stroke="#92400E" stroke-width="2" stroke-dasharray="5 8" stroke-linecap="round" opacity=".42"/>
  </svg>`;
  const RP_FLAG_SVG = `<svg class="week-flag" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 21V4" stroke="#E11D48" stroke-width="2.2" stroke-linecap="round"/><path d="M5 4.5h11.5l-2.6 3.5 2.6 3.5H5" fill="#F43F5E"/></svg>`;

  const ui = {
    role: "parent",
    tab: "overview",
    bound: false,
    studentSubPage: "main",
    studentNotifDismissed: false,
    studentShowAllTasks: false,
    studentShowSampleAssign: false,
    studentGoalSubj: "dd",
    studentYccdBand: "tot",
    studentYccdExpanded: false,
    studentResultTab: "goals",
    studentSkillSubject: "all",
    studentSkillStage: "all",
    studentSelectedSkillIdx: null,
    studentWeekIdx: 9,
    studentLbBook: "Toán Lớp 1",
    studentLbScope: "Cả sách",
    studentLbPublic: true,
    studentCompanionId: "cao-cam",
    teacherClassId: null,
    teacherClassTab: "overview",
    teacherClassFilter: "all",
    teacherClassSearch: "",
    copiedClassCode: "",
    pendingClassCode: "",
    teacherStudentFilter: "all",
    inboxTab: "sent",
    inboxSelectedId: null,
    studioFilterOpen: false,
    studioStatus: "all",
    studioTypeFilter: "all",
    studioSearch: "",
    studioSelectedId: "xs-1",
    modFilterOpen: false,
    modStage: "published",
    modSearch: "",
    modTypeFilter: "all",
    modSelectedId: "dh-1",
    modSubView: "queue",
    modAiResult: "",
    modNoteDraft: "",
    modFeedbackMsg: "",
    modFeedbackTone: "info",
    modCatalogTap: "all",
    qSearch: "",
    qBook: "all",
    qGrade: "all",
    qSubject: "all",
    qLesson: "all",
    qLevel: "all",
    qType: "all",
    qMineOnly: false,
    qSort: "updated",
    qShowPedagogy: true,
    qSelectedIds: {},
    searchQuery: "",
    tpProfile: {
      mode: "multi-subj-one-grade",
      grade: 2,
      subject: "toan",
      pairs: ["2:tv", "2:toan", "2:dd", "2:tnxh", "2:an", "2:mt", "2:gdtc", "2:hdtn", "2:ta"],
      customized: false
    },
    tpDraft: null
  };

  let rpStickyResizeObs = null;
  let rpAchResizeObs = null;

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function container() {
    return document.getElementById("role-view");
  }

  function appApi() {
    return window.TruongNhaApp || null;
  }

  function openLib(grade, subject) {
    const api = appApi();
    if (api && typeof api.openLibrary === "function") {
      api.openLibrary(grade, subject);
    }
  }

  function openInfoModal(kicker, title, bodyHtml, footHtml, opts) {
    const api = appApi();
    if (api && typeof api.openModal === "function") {
      api.openModal(kicker, title, bodyHtml, footHtml, opts);
    }
  }

  function badgeIcon(svg) {
    return `<span class="fam-badge-ic" aria-hidden="true">${svg}</span>`;
  }

  function subjectArt(key) {
    const arts = window.TRUONGNHA_SUBJECT_ARTS || {};
    return arts[key] || arts.toan || RP_ICONS.book;
  }

  function famUi() {
    return (window.TruongNhaFamily && window.TruongNhaFamily.uiHelpers) || {};
  }

  function normalizeGoalSubjCode(id) {
    const s = String(id || "");
    if (s.startsWith("toan")) return "toan";
    if (s.startsWith("an")) return "an";
    if (s.startsWith("ta")) return "ta";
    if (s.startsWith("tnxh")) return "tnxh";
    if (s.startsWith("tv")) return "tv";
    if (s.startsWith("dd")) return "dd";
    return "toan";
  }

  function getGoalGrade(id) {
    const s = String(id || "");
    if (s.endsWith("2")) return "2";
    if (s.endsWith("3")) return "3";
    return "1";
  }

  function renderCompanionAvatar(comp, opts) {
    const o = opts || {};
    const cfg = {
      species: (comp && comp.species) || "fox",
      color: "default",
      expression: "happy",
      hat: "none",
      glasses: "none",
      outfit: "none",
      bg: (comp && comp.bg) || "sunshine"
    };
    if (window.TruongNhaAvatar && typeof window.TruongNhaAvatar.renderAvatarSvg === "function") {
      return window.TruongNhaAvatar.renderAvatarSvg(cfg, {
        className: o.className || "",
        transparentBg: Boolean(o.transparentBg),
        ariaLabel: o.ariaLabel || (comp && comp.name) || "Bạn đồng hành"
      });
    }
    return `<span style="font-weight:800;">${esc(comp ? comp.name.slice(0, 1) : "1")}</span>`;
  }

  const RP_ROADMAP_BG_MAP = {
    garden: "./assets/illustrations/roadmap-garden-bg-3d.jpg?v=hr2x",
    sunshine: "./assets/illustrations/roadmap-sunshine-bg-3d.jpg?v=hr2x",
    forest: "./assets/illustrations/roadmap-forest-bg-3d.jpg?v=hr2x",
    bamboo: "./assets/illustrations/roadmap-bamboo-bg-3d.jpg?v=hr2x",
    mountain: "./assets/illustrations/roadmap-mountain-bg-3d.jpg?v=hr2x",
    peach: "./assets/illustrations/roadmap-peach-bg-3d.jpg?v=hr2x",
    winter: "./assets/illustrations/roadmap-winter-bg-3d.jpg?v=hr2x",
    desert: "./assets/illustrations/roadmap-desert-bg-3d.jpg?v=hr2x",
    city: "./assets/illustrations/roadmap-city-bg-3d.jpg?v=hr2x",
    space: "./assets/illustrations/roadmap-space-bg-3d.jpg?v=hr2x"
  };

  function getStudentAvatarChild() {
    const st = DATA.student;
    const prof = st.profile;
    const companions = (st.achievements && st.achievements.companions) || [];
    const comp = companions.find((c) => c.id === ui.studentCompanionId) || companions[0] || { species: "fox", bg: "sunshine" };
    return {
      id: "student-demo-1",
      name: prof.name,
      lop: 1,
      grade: 1,
      thanhTich: { sao: prof.stars || 0 },
      defaultAvatar: {
        species: comp.species || "fox",
        color: "native",
        expression: "happy",
        hat: "none",
        glasses: "none",
        outfit: "none",
        bg: comp.bg || "sunshine"
      }
    };
  }

  function getStudentAvatarConfig() {
    const child = getStudentAvatarChild();
    if (window.TruongNhaAvatar && typeof window.TruongNhaAvatar.getConfig === "function") {
      return window.TruongNhaAvatar.getConfig(child);
    }
    return child.defaultAvatar;
  }

  function getActiveStudentCompanion() {
    const companions = (DATA.student && DATA.student.achievements && DATA.student.achievements.companions) || [];
    const cfg = getStudentAvatarConfig();
    const sp = cfg && cfg.species ? cfg.species : "";
    const bySpecies = sp ? companions.find((c) => c.species === sp) : null;
    const found =
      bySpecies ||
      companions.find((c) => c.id === ui.studentCompanionId) ||
      companions[0] ||
      { id: "cao-cam", name: "Cáo Cam", species: "fox", bg: "sunshine" };
    if (bySpecies) ui.studentCompanionId = bySpecies.id;
    const av = window.TruongNhaAvatar;
    const displayName =
      av && typeof av.getDisplayName === "function"
        ? av.getDisplayName(getStudentAvatarChild(), found.species)
        : found.name;
    return Object.assign({}, found, { name: displayName });
  }

  function renderStudentAvatarHtml(mode) {
    const child = getStudentAvatarChild();
    const av = window.TruongNhaAvatar;
    if (av) {
      if (mode === "mini" && typeof av.renderMiniAvatarHtml === "function") {
        return av.renderMiniAvatarHtml(child, "child-av-svg");
      }
      if (mode === "mascot" && typeof av.renderMascotHtml === "function") {
        return av.renderMascotHtml(child, "roadmap-mascot-svg");
      }
      if (typeof av.renderAvatarHtml === "function") {
        return av.renderAvatarHtml(child, "fam-mascot-svg");
      }
    }
    const companions = (DATA.student.achievements && DATA.student.achievements.companions) || [];
    const comp = companions.find((c) => c.id === ui.studentCompanionId) || companions[0];
    return renderCompanionAvatar(comp, {
      className: mode === "mascot" ? "roadmap-mascot-svg" : "",
      transparentBg: mode !== "card"
    });
  }

  function renderSkyBanner({
    title,
    eyebrow,
    subtitle,
    actionsHtml = "",
    quoteHtml = "",
    tabsHtml = "",
    searchAttr = 'data-rp-global-search',
    searchVal = ui.searchQuery,
    searchPlaceholder = "Tìm bài, học liệu… (vd: phép nhân, Unit 9)",
    searchId = "",
    showSearch = true,
    overlap = false,
    variant = "",
    topActionsHtml = ""
  }) {
    const isWarm = variant === "class";
    const hasTopActions = Boolean(topActionsHtml && topActionsHtml.trim());
    const hasTabs = Boolean(tabsHtml && tabsHtml.trim());
    const variantCls = variant ? ` rp-sky-banner--${variant}` : "";
    const overlapCls = overlap ? " rp-sky-banner--overlap" : "";
    const noTopCls = hasTopActions ? "" : " rp-sky-banner--no-top";
    const hasTabsCls = hasTabs ? " rp-sky-banner--has-tabs" : "";
    const searchHtml = searchId ? renderStudentSearch(searchId, searchPlaceholder) : showSearch ? `
      <div class="rp-sky-top-right">
        <div class="rp-sky-search">
          ${SEARCH_SVG}
          <input type="search" ${searchAttr} value="${esc(searchVal)}" placeholder="${esc(searchPlaceholder)}" aria-label="${esc(searchPlaceholder)}" />
        </div>
      </div>
    ` : "";
    const topBarHtml = hasTopActions
      ? `
        <div class="rp-sky-top">
          <div class="rp-sky-top-left">${topActionsHtml}</div>
          ${searchHtml}
        </div>
      `
      : "";
    return `
      <header class="rp-sky-banner${variantCls}${overlapCls}${noTopCls}${hasTabsCls}">
        ${renderHeroSkySvg(isWarm)}
        ${topBarHtml}
        <div class="rp-sky-hero-row ${overlap ? "rp-sky-hero-offset" : ""}">
          <div class="rp-sky-main">
            ${eyebrow ? `<div class="rp-hero-eyebrow">${esc(eyebrow)}</div>` : ""}
            <h1 class="rp-hero-title">${esc(title)}</h1>
            ${subtitle ? `<p class="rp-hero-sub">${esc(subtitle)}</p>` : ""}
            ${actionsHtml ? `<div class="rp-hero-actions">${actionsHtml}</div>` : ""}
          </div>
          ${hasTopActions ? "" : searchHtml}
          ${quoteHtml}
        </div>
        ${hasTabs ? `<div class="rp-sky-tabs-row">${tabsHtml}</div>` : ""}
      </header>
    `;
  }

  function renderMobileSearchToggle(id) {
    return `<button type="button" class="rp-mobile-search-toggle" aria-label="Tìm bài, học liệu" aria-controls="${id}" aria-expanded="false">${SEARCH_SVG}</button>`;
  }

  function renderStudentSearch(id, placeholder = "Tìm bài, học liệu…") {
    return `<form class="rp-sky-top-right rp-student-search" id="${id}" role="search">
      <div class="rp-sky-search">
        <input type="search" data-rp-global-search value="${esc(ui.searchQuery)}" placeholder="${esc(placeholder)}" aria-label="Tìm bài, học liệu" enterkeyhint="search" />
        <button type="submit" class="rp-student-search-icon" aria-label="Gửi tìm kiếm">${SEARCH_SVG}</button>
      </div>
    </form>`;
  }

  function renderCompactOverlapBanner({
    companion,
    avatarHtml = "",
    badgeName,
    badgeGrade,
    badgeTime,
    metaItems = [],
    searchPlaceholder = "Tìm bài, học liệu… (vd: phép nhân, Unit 9)"
  }) {
    const metaHtml = metaItems
      .map(
        (m) => `
        <div class="fam-meta-item">
          ${m.ic ? `<span class="fam-meta-ic" aria-hidden="true">${m.ic}</span>` : ""}
          <span class="${m.strong ? "rp-meta-strong" : ""}">${esc(m.text)}</span>
        </div>
      `
      )
      .join("");

    return `
      <div class="fam-sticky-bar" id="rp-sticky-bar">
        <div class="fam-children">
          <div class="child-pill active" role="status">
            <span class="child-av" aria-hidden="true">${avatarHtml || renderCompanionAvatar(companion, { transparentBg: true })}</span>
            <span class="child-name">${esc(badgeName)}</span>
            <span class="child-sep" aria-hidden="true">·</span>
            <span class="child-grade">${esc(badgeGrade)}</span>
            <span class="child-time">${esc(badgeTime)}</span>
          </div>
        </div>
        ${renderMobileSearchToggle("student-banner-search")}
        ${renderStudentSearch("student-banner-search", searchPlaceholder)}
      </div>
      <header class="fam-banner">
        ${renderHeroSkySvg(false)}
        <div class="fam-banner-meta">${metaHtml}</div>
      </header>
    `;
  }

  function renderStudentLeftCol(companion, opts) {
    const st = DATA.student;
    const p = st.profile;
    const options = opts || {};
    const extraCardHtml = options.extraCardHtml || "";
    const avCfg = getStudentAvatarConfig();
    const skyTheme = (avCfg && avCfg.bg) || (companion && companion.bg) || "sunshine";

    const quickTodoHtml = st.todayTasks
      .slice(0, 2)
      .map(
        (t) => `
        <button type="button" class="sky-item-card" data-rp-open-lib="${t.subjId === "toan" ? "2:toan" : t.subjId === "ta" ? "2:ta" : "1:dd"}">
          <span class="sky-item-ic warm" aria-hidden="true">${RP_ICONS.quiz}</span>
          <div class="sky-item-main">
            <div class="sky-item-title">${esc(t.title)}</div>
            <div class="sky-item-sub">${esc(t.subject)}${t.progressText ? ` · ${esc(t.progressText)}` : " · Học tiếp"}</div>
          </div>
          <span class="sky-item-go" aria-hidden="true">↗</span>
        </button>
      `
      )
      .join("");

    return `
      <aside class="fam-left-col" aria-label="Hồ sơ học tập của ${esc(p.name)}">
        <div class="fam-profile-card">
          <button
            type="button"
            class="fam-avatar-ring fam-avatar-btn"
            data-rp-action="open-avatar"
            title="Tùy chỉnh bạn đồng hành của ${esc(p.name)}"
            aria-label="Tùy chỉnh bạn đồng hành của ${esc(p.name)}"
          >
            ${renderStudentAvatarHtml("card")}
            <span class="fam-avatar-edit-badge" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none"><path d="M11.5 2.3a1.5 1.5 0 0 1 2.2 2.2L5.8 12.4l-3.1.9.9-3.1 7.9-7.9Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
            <span class="fam-status-dot" aria-hidden="true"></span>
          </button>
          <h2 class="fam-profile-name">${esc(p.name)}</h2>
          <div style="font-size:12px;font-weight:700;color:#1D6FE2;background:#EFF6FF;padding:3px 10px;border-radius:999px;">
            ${esc(p.gradeLabel)} · ${esc(companion.name)}
          </div>
          <div class="fam-profile-stats">
            <div class="fam-stat">
              <div class="fam-stat-val">${p.stars}</div>
              <div class="fam-stat-lbl">Sao đã nhận</div>
            </div>
            <div class="fam-stat">
              <div class="fam-stat-val">${p.streak}</div>
              <div class="fam-stat-lbl">Ngày liên tục</div>
            </div>
          </div>
          <div class="fam-profile-btns">
            <button type="button" class="fam-pill-btn primary" data-rp-open-lib="2:toan">
              <span class="fam-btn-ic" aria-hidden="true">${RP_ICONS.play}</span>
              <span>Học tiếp</span>
            </button>
            <button type="button" class="fam-pill-btn outline" data-rp-nav="${options.isResults ? "overview" : "results"}">
              <span class="fam-btn-ic" aria-hidden="true">${RP_ICONS.route}</span>
              <span>${options.isResults ? "Tổng quan" : "Hành trình"}</span>
            </button>
          </div>
        </div>
        <div class="fam-sky-stack" data-sky-theme="${esc(skyTheme)}">
          <div class="sky-sec">
            <div class="sky-sec-title">Nhắn từ ${esc(companion.name)}</div>
            <div class="sky-item-card" style="cursor:default;">
              <span class="sky-item-ic blue" aria-hidden="true">${RP_ICONS.spark}</span>
              <div class="sky-item-main">
                <div class="sky-item-title">${esc(p.companionQuote)}</div>
                <div class="sky-item-sub">${esc(p.dateLabel)} · ${p.badges} huy hiệu</div>
              </div>
            </div>
          </div>
          ${extraCardHtml}
          <div class="sky-sec">
            <div class="sky-sec-title">Việc đang dở</div>
            <div class="sky-sec-list">${quickTodoHtml}</div>
          </div>
          <div class="sky-stack-foot">
            ${renderSkyFootWaveSvg(skyTheme)}
            <button type="button" class="sky-more-btn" data-rp-open-lib="2:toan">Khám phá thư viện bài học →</button>
          </div>
        </div>
      </aside>
    `;
  }

  /* ========================================================================
     1. MÀN HÌNH HỌC SINH
     ======================================================================== */
  function renderStudentOverview() {
    const st = DATA.student;
    const p = st.profile;
    const companion = getActiveStudentCompanion();
    const visibleTasks = ui.studentShowAllTasks ? st.todayTasks : st.todayTasks.slice(0, 3);

    const tasksHtml = visibleTasks
      .map(
        (t) => `
        <article class="rp-task-card ${t.primary ? "is-primary" : ""}">
          <div>
            <div class="rp-task-meta">
              <span style="display:inline-flex;align-items:center;gap:6px;color:#1D6FE2;">
                <span class="rp-order-dot">${t.order}</span>
                <span>${esc(t.tag)}</span>
              </span>
              <span style="color:#64748B;">${esc(t.subject)}</span>
            </div>
            <div class="rp-task-title" style="margin-top:8px;">${esc(t.title)}</div>
          </div>
          <div>
            ${
              t.progressText
                ? `<div style="display:flex;align-items:center;justify-content:space-between;font-size:11.5px;color:#475569;margin-bottom:6px;">
                     <div class="rp-progress-line" style="flex:1;margin-right:8px;"><div class="rp-progress-fill" style="width:${t.progressPct}%"></div></div>
                     <strong>${esc(t.progressText)}</strong>
                   </div>`
                : ""
            }
            <button type="button" class="${t.primary ? "rp-btn-yellow" : "rp-btn-soft"}" style="width:100%;" data-rp-open-lib="${t.subjId === "toan" ? "2:toan" : t.subjId === "ta" ? "2:ta" : "1:dd"}">
              Học tiếp →
            </button>
          </div>
        </article>
      `
      )
      .join("");

    const quickHtml = st.quickSubjects
      .map((s) =>
        renderSubjectCard({
          id: s.id,
          artKey: s.artKey || s.id,
          name: s.label,
          meta: s.count,
          bg: s.softBg,
          barColor: s.color,
          progressPct: s.id === "dd" ? 50 : s.id === "toan" ? 18 : 6,
          libTarget: `${s.grade}:${s.id}`
        })
      )
      .join("");

    const recentHtml = st.recentPracticed
      .map(
        (r) => `
        <div class="rp-row-item">
          <div class="rp-row-left">
            <span class="rp-ic-tile green">${RP_ICONS.check}</span>
            <div>
              <div class="rp-row-title">${esc(r.title)}</div>
              <div class="rp-row-sub">${esc(r.meta)} · <span class="rp-badge ok">${esc(r.status)}</span></div>
            </div>
          </div>
          <a class="yccd-cta" href="${ORIGIN_BASE}/?tab=thuvien&r=${esc(r.res)}" target="_blank" rel="noopener">Luyện lại ↗</a>
        </div>
      `
      )
      .join("");

    const exploreHtml = st.exploreMore
      .map(
        (ex) => `
        <div class="rp-row-item">
          <div class="rp-row-left">
            <span class="rp-ic-tile blue">${RP_ICONS.book}</span>
            <div>
              <div class="rp-row-title">${esc(ex.title)}</div>
              <div class="rp-row-sub">${esc(ex.meta)}</div>
            </div>
          </div>
          <button type="button" class="rp-btn-soft" data-rp-open-lib="2:${esc(ex.subject)}">Thử bài</button>
        </div>
      `
      )
      .join("");

    return `
      ${renderCompactOverlapBanner({
        companion,
        avatarHtml: renderStudentAvatarHtml("mini"),
        badgeName: p.name,
        badgeGrade: "Lớp 1",
        badgeTime: `${p.todayMinutes || 25}p hôm nay`,
        metaItems: [
          { ic: "", text: p.greeting, strong: true },
          { ic: RP_ICONS.calendar, text: "Thứ Ba, 8/12" },
          { ic: RP_ICONS.layers, text: "4 việc cần làm" },
          { ic: RP_ICONS.flame, text: `Chuỗi ${p.streak} ngày · ${p.stars} sao` }
        ]
      })}

      <div class="fam-main-wrap">
        <div class="fam-profile-layout">
          ${renderStudentLeftCol(companion, { isResults: false })}
          <div class="fam-right-col">
            ${
              ui.studentNotifDismissed
                ? ""
                : `
            <div class="fam-notif-banner" role="status">
              <div class="fam-notif-main">
                <span class="fam-notif-ic" aria-hidden="true">${RP_ICONS.warn}</span>
                <p class="fam-notif-text">Bố mẹ em có thể xem tiến độ và thời gian em mở <strong>Trường Nhà (thử nghiệm)</strong> để đồng hành cùng em mỗi ngày.</p>
              </div>
              <div class="fam-notif-actions">
                <button type="button" class="fam-notif-btn" data-rp-nav="results">Xem hành trình</button>
                <button type="button" class="fam-notif-close" data-rp-action="dismiss-student-notif" aria-label="Đóng thông báo" title="Ẩn thông báo">✕</button>
              </div>
            </div>
            `
            }

            ${renderKpiCards(
              [
                { ic: RP_ICONS.flame, tone: "warm", val: `${p.streak} ngày`, lbl: "Học liên tục" },
                { ic: RP_ICONS.star, tone: "amber", val: `${p.stars} sao`, lbl: "Đã tích luỹ" },
                { ic: RP_ICONS.trophy, tone: "green", val: p.badges, lbl: "Huy hiệu đạt" }
              ],
              { nav: "achievements", label: "Đổi bạn đồng hành", sub: "Nhân vật & huy hiệu" }
            )}

            <section class="fam-card">
              <div class="rp-card-head">
                <div class="rp-card-title-wrap">
                  <h2 class="fam-card-title fam-head-with-ic">${badgeIcon(RP_ICONS.layers)}<span>Việc hôm nay</span></h2>
                  <span class="rp-badge blue">4 việc</span>
                </div>
                <button type="button" class="rp-link-action" data-rp-open-lib="2:toan">Cá nhân hoá thư viện →</button>
              </div>
              <div class="rp-grid-3">${tasksHtml}</div>
              <div style="text-align:center;margin-top:12px;">
                <button type="button" class="rp-link-action" data-rp-action="toggle-tasks">${ui.studentShowAllTasks ? "Thu gọn ↑" : "Còn 1 việc nữa ↓"}</button>
              </div>
            </section>

            <section class="fam-card">
              <div class="rp-card-head">
                <h2 class="fam-card-title fam-head-with-ic">${badgeIcon(RP_ICONS.book)}<span>Hôm nay em học môn gì?</span></h2>
                <button type="button" class="rp-link-action" data-rp-open-lib="1:dd">Mở thư viện ›</button>
              </div>
              <div class="rp-subj-grid">${quickHtml}</div>
            </section>

            <div class="rp-grid-2">
              <section class="fam-card">
                <div class="rp-card-head">
                  <h2 class="fam-card-title fam-head-with-ic">${badgeIcon(RP_ICONS.check)}<span>Bài em vừa luyện</span></h2>
                  <button type="button" class="rp-link-action" data-rp-nav="results">Xem kết quả ›</button>
                </div>
                <div class="rp-row-list">${recentHtml}</div>
              </section>
              <section class="fam-card">
                <div class="rp-card-head">
                  <h2 class="fam-card-title fam-head-with-ic">${badgeIcon(RP_ICONS.spark)}<span>Khám phá thêm</span></h2>
                </div>
                <div class="rp-row-list">${exploreHtml}</div>
              </section>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderStudentAssignments() {
    const sampleHtml = DATA.student.sampleAssignments
      .map(
        (a) => `
        <div class="rp-row-item">
          <div class="rp-row-left">
            <span class="rp-ic-tile ${a.tone === "ok" ? "green" : a.tone === "warn" ? "amber" : "blue"}">${RP_ICONS.quiz}</span>
            <div>
              <div class="rp-row-title">${esc(a.title)}</div>
              <div class="rp-row-sub">${esc(a.subject)} · ${esc(a.due)} · ${esc(a.mode)} · ${esc(a.progress)}</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="rp-badge ${a.tone}">${esc(a.status)}</span>
            <button type="button" class="rp-btn-soft" data-rp-open-lib="2:toan">${a.tone === "ok" ? "Xem lại" : "Làm bài"}</button>
          </div>
        </div>
      `
      )
      .join("");

    return `
      ${renderSkyBanner({
        eyebrow: "NHIỆM VỤ LỚP HỌC",
        title: "Bài tập được giao",
        subtitle: "Theo dõi bài thầy cô giao về nhà hoặc tự chọn bài phù hợp trong thư viện.",
        variant: "assignments",
        searchId: "student-assignment-search"
      })}
      <div class="rp-body">
        <section class="fam-card" style="text-align:center;padding:34px 24px;">
          ${emptyIllus("classroom", "lg")}
          <h2 class="rp-card-title" style="margin-bottom:8px;">Chưa có lớp học nào được gắn</h2>
          <p style="color:var(--ink-muted);max-width:480px;margin:0 auto 18px;font-size:14px;">
            Em chưa tham gia lớp học nào nên chưa có bài giáo viên giao. Trong lúc chờ, em có thể luyện bất kỳ bài nào trong thư viện.
          </p>
          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
            <button type="button" class="rp-btn-yellow" data-rp-open-lib="2:toan">Chọn môn để luyện tập</button>
            <button type="button" class="rp-btn-soft" data-rp-action="toggle-sample-assign">
              ${ui.studentShowSampleAssign ? "Ẩn mẫu khi vào lớp" : "Xem mẫu khi đã tham gia lớp"}
            </button>
          </div>
        </section>
        ${
          ui.studentShowSampleAssign
            ? `<section class="fam-card">
                 <div class="rp-card-head">
                   <h3 class="fam-card-title fam-head-with-ic">${badgeIcon(RP_ICONS.layers)}<span>Mẫu danh sách bài giao từ giáo viên</span></h3>
                   <span class="rp-badge blue">3 bài mẫu</span>
                 </div>
                 <div class="rp-row-list">${sampleHtml}</div>
               </section>`
            : ""
        }
      </div>
    `;
  }

  function openStudentKanbanModal(initialBandId) {
    const pm = {
      modal: document.getElementById("preview-modal"),
      kicker: document.getElementById("preview-modal-kicker"),
      title: document.getElementById("preview-modal-title"),
      body: document.getElementById("preview-modal-body"),
      foot: document.getElementById("preview-modal-foot")
    };
    if (!pm.modal) return;
    const r = DATA.student && DATA.student.results;
    if (!r || !r.goalSubjects || !r.goalSubjects.length) return;
    const activeGoal = r.goalSubjects.find((g) => g.id === ui.studentGoalSubj) || r.goalSubjects[0];
    const activeCode = normalizeGoalSubjCode(activeGoal.id);
    const activeGrade = getGoalGrade(activeGoal.id);
    const goalTarget = activeGoal.hasTarget ? activeGoal.total : 0;

    const modalBands = [
      { id: "tot", label: "Đã làm tốt", countText: goalTarget > 0 ? `${activeGoal.good.length}/${goalTarget}` : String(activeGoal.good.length), items: activeGoal.good, tone: "ok", pct: 100 },
      { id: "dat", label: "Cần luyện thêm", countText: String(activeGoal.needPractice.length), items: activeGoal.needPractice, tone: "warn", pct: 60 },
      { id: "chua", label: "Chưa làm tốt", countText: String(activeGoal.notGood.length), items: activeGoal.notGood, tone: "bad", pct: 30 },
      { id: "moi", label: "Chưa thử", countText: String(activeGoal.untried.length), items: activeGoal.untried, tone: "idle", pct: 0 }
    ];

    let currentBandId = initialBandId || "tot";
    let searchQuery = "";

    const renderGridHtml = (bandObj, items) => {
      if (!items.length) {
        return `
          <div class="fam-empty">
            ${emptyIllus("search", "md")}
            <p>Không tìm thấy bài học hoặc yêu cầu phù hợp.</p>
          </div>
        `;
      }
      const ctaText = bandObj.tone === "ok" ? "Ôn lại ↗" : "Luyện bài ↗";
      const cards = items
        .map((item) => {
          const countPillText =
            bandObj.tone === "idle" ? "Chưa thử" : String(item.detail || "").split("·")[0].trim() || "Hoàn thành";
          const coverSvg =
            window.TruongNhaCovers && typeof window.TruongNhaCovers.renderCoverSvg === "function"
              ? window.TruongNhaCovers.renderCoverSvg({
                  kind: "quiz",
                  title: item.bai || item.title || "",
                  lessonTitle: item.bai || "",
                  subject: activeCode,
                  question: item.title || "",
                  className: "yccd-card-thumb-svg"
                })
              : "";
          const coverBg =
            window.TruongNhaCovers && typeof window.TruongNhaCovers.getCoverBg === "function"
              ? window.TruongNhaCovers.getCoverBg("quiz", null, activeCode, item.bai || item.title || "")
              : "#29AEF2";
          return `
            <article class="yccd-card band-${bandObj.tone}">
              <div class="yccd-card-top">
                <div class="yccd-card-thumb is-contain" style="background:${coverBg}" aria-hidden="true">
                  ${coverSvg || subjectArt(activeCode)}
                </div>
                <div class="yccd-card-title" title="${esc(item.title)}">${esc(item.title)}</div>
              </div>
              <div class="yccd-progress" role="progressbar" aria-valuenow="${bandObj.pct}" aria-valuemin="0" aria-valuemax="100">
                <div class="yccd-progress-fill" style="width:${bandObj.pct}%"></div>
              </div>
              <div class="yccd-card-foot">
                <div class="yccd-lesson-meta">
                  <span class="yccd-count-pill${bandObj.tone === "idle" ? " is-idle" : ""}">${esc(countPillText)}</span>
                  <span class="yccd-meta-bar" aria-hidden="true"></span>
                  <span class="yccd-lesson-name" title="${esc(item.bai || item.detail)}">${esc(item.bai || item.detail)}</span>
                </div>
                <button type="button" class="yccd-cta" data-rp-open-lib="${activeGrade}:${activeCode}">${ctaText}</button>
              </div>
            </article>
          `;
        })
        .join("");
      return `<div class="yccd-grid">${cards}</div>`;
    };

    const pillsHtml = modalBands
      .map(
        (b) =>
          `<button type="button" class="yccd-modal-pill${b.id === currentBandId ? " active" : ""}" data-rp-modal-band="${b.id}">${esc(b.label)} (${b.countText})</button>`
      )
      .join("");

    pm.body.innerHTML = `
      <div class="yccd-modal-wrap">
        <div class="yccd-modal-toolbar">
          <div class="yccd-modal-pills" role="tablist" aria-label="Chuyển nhóm bài học">${pillsHtml}</div>
          <input type="search" class="yccd-modal-search" data-rp-modal-search placeholder="Tìm nhanh bài học, yêu cầu…" aria-label="Tìm nhanh bài học, yêu cầu" />
        </div>
        <div class="yccd-modal-grid-slot"></div>
      </div>
    `;
    pm.foot.innerHTML = `
      <span class="yccd-modal-count"></span>
      <button type="button" class="btn-primary" data-close-modal="preview-modal">Đóng</button>
    `;

    const wrapEl = pm.body.querySelector(".yccd-modal-wrap");
    const gridSlot = wrapEl.querySelector(".yccd-modal-grid-slot");
    const countEl = pm.foot.querySelector(".yccd-modal-count");
    const pillsWrap = wrapEl.querySelector(".yccd-modal-pills");
    const searchInput = wrapEl.querySelector("[data-rp-modal-search]");

    const syncModalContent = () => {
      const bandObj = modalBands.find((b) => b.id === currentBandId) || modalBands[0];
      const allItems = bandObj.items || [];
      const q = searchQuery.trim().toLowerCase();
      const filtered = q
        ? allItems.filter((item) =>
            `${item.title || ""} ${item.bai || ""} ${item.detail || ""}`.toLowerCase().includes(q)
          )
        : allItems;

      pm.kicker.textContent = `${activeGoal.name} · ${allItems.length} yêu cầu cần đạt`;
      pm.title.textContent = `${bandObj.label} (${allItems.length})`;
      pillsWrap.querySelectorAll("[data-rp-modal-band]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.rpModalBand === bandObj.id);
      });
      gridSlot.innerHTML = renderGridHtml(bandObj, filtered);
      if (countEl) {
        countEl.textContent = `Hiển thị ${filtered.length}/${allItems.length} bài học`;
      }
    };

    pillsWrap.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-rp-modal-band]");
      if (!btn) return;
      currentBandId = btn.dataset.rpModalBand || "tot";
      syncModalContent();
      pm.body.scrollTop = 0;
    });

    gridSlot.addEventListener("click", (e) => {
      const openBtn = e.target.closest("[data-rp-open-lib]");
      if (!openBtn) return;
      const [g, s] = openBtn.dataset.rpOpenLib.split(":");
      pm.modal.hidden = true;
      openLib(Number(g) || 2, s || "toan");
    });

    searchInput.addEventListener("input", () => {
      searchQuery = searchInput.value;
      syncModalContent();
    });

    syncModalContent();
    pm.body.scrollTop = 0;
    pm.modal.hidden = false;
  }

  function renderStudentResults() {
    const st = DATA.student;
    const r = st.results;
    const companion = getActiveStudentCompanion();
    const activeGoal = r.goalSubjects.find((g) => g.id === ui.studentGoalSubj) || r.goalSubjects[0];
    const selIdx = Math.max(0, Math.min(r.weeks.length - 1, ui.studentWeekIdx));
    const selWeek = r.weeks[selIdx] || r.weeks[r.weeks.length - 1];

    const avCfg = getStudentAvatarConfig();
    const roadmapTheme =
      avCfg && Object.prototype.hasOwnProperty.call(RP_ROADMAP_BG_MAP, avCfg.bg)
        ? avCfg.bg
        : "sunshine";
    const roadmapBgSrc = RP_ROADMAP_BG_MAP[roadmapTheme] || RP_ROADMAP_BG_MAP.sunshine;
    const isLinelessRoadmap = Object.prototype.hasOwnProperty.call(RP_ROADMAP_BG_MAP, roadmapTheme);
    const activeWeekYs = isLinelessRoadmap ? RP_DESERT_WEEK_YS : RP_WEEK_YS;
    const activeTrailSvg = isLinelessRoadmap ? RP_DESERT_TRAIL_SVG : RP_TRAIL_SVG;

    /* Mascot position on winding 10-week trail */
    const mIdx = 9;
    const mascotLeftPct = ((mIdx + 0.5) / 10) * 100 - 4.5;
    const mascotTopPx = isLinelessRoadmap
      ? Math.round(((activeWeekYs[8] ?? 144) + (activeWeekYs[9] ?? 140)) / 2) - 2
      : (activeWeekYs[mIdx] || 140) - 2;

    const nodesHtml = r.weeks
      .map((w, idx) => {
        const isSel = idx === selIdx;
        const hasData = w.count > 0;
        const y = activeWeekYs[idx] ?? 144;
        const dotsHtml = w.dots.map((d) => `<span class="week-dot ${d ? "on" : ""}"></span>`).join("");
        return `
          <div class="week-col">
            <div class="week-node-wrap ${hasData ? "has-data" : ""} ${isSel ? "is-selected" : ""}" style="--node-y:${y}px">
              <div class="week-node-slot">
                <button
                  type="button"
                  class="week-node ${hasData ? "has-data" : ""} ${isSel ? "selected" : ""}"
                  data-rp-week-idx="${idx}"
                  aria-pressed="${isSel}"
                  title="${esc(w.label)}: ${w.count} câu"
                >
                  ${idx === r.weeks.length - 1 ? RP_FLAG_SVG : ""}
                  ${hasData ? `<span>${w.count}</span>` : `<span class="week-idle-dot" aria-hidden="true"></span>`}
                </button>
              </div>
              <div class="week-dots" aria-hidden="true">${dotsHtml}</div>
              <span class="week-lbl">${esc(w.label)}</span>
            </div>
          </div>
        `;
      })
      .join("");

    const uh = famUi();
    const KPI_ICONS = uh.KPI_ICONS || {};
    const BADGE_ICONS = uh.BADGE_ICONS || {};
    const GARDEN_SVGS = uh.GARDEN_SVGS || {};
    const PRAISE_STICKERS = uh.PRAISE_STICKERS || {};
    const getSubjColor = uh.getSubjectColor || (() => "#128CFF");
    const getSubjIcon = uh.getSubjectIcon || ((code) => subjectArt(code));
    const getSubjArt = uh.getSubjectTabArt || ((code) => subjectArt(code));
    const renderGardenRingFn = uh.renderGardenRing || (() => "");
    const renderFlowerFn = uh.renderSkillFlowerSvg || (() => "");

    const perf = r.howIPerform;
    const RP_YELLOW_SUN_SVG = `<svg class="fam-yellow-art" viewBox="0 0 180 140" aria-hidden="true">
      <circle cx="152" cy="18" r="68" fill="#FFFFFF" opacity="0.20" />
      <circle cx="152" cy="18" r="42" fill="#FFFFFF" opacity="0.22" />
      <path d="M126 32l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="#FFFFFF" opacity="0.72" />
      <path d="M98 18l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#FFFFFF" opacity="0.52" />
    </svg>`;
    const RP_WEEK_RANGES = [
      "5/10 – 11/10",
      "12/10 – 18/10",
      "19/10 – 25/10",
      "26/10 – 1/11",
      "2/11 – 8/11",
      "9/11 – 15/11",
      "16/11 – 22/11",
      "23/11 – 29/11",
      "30/11 – 6/12",
      "7/12 – 8/12"
    ];
    const calcDotStreak = (dots) => {
      let cur = 0;
      let max = 0;
      (dots || []).forEach((d) => {
        if (d) {
          cur += 1;
          if (cur > max) max = cur;
        } else {
          cur = 0;
        }
      });
      return max;
    };

    const isCurrentWeek = selIdx === r.weeks.length - 1;
    const weekTitle = isCurrentWeek ? "Tuần này" : `Tuần ${selWeek.label}`;
    const weekRange = RP_WEEK_RANGES[selIdx] || "";
    const displayStreak = isCurrentWeek ? st.profile.streak || 0 : calcDotStreak(selWeek.dots);
    const streakPill =
      displayStreak > 0
        ? `Chuỗi ${displayStreak} ngày`
        : isCurrentWeek
          ? "Hành trình 60 ngày"
          : "";

    const rhythmCirc = 138.23;
    let rhythmSpeechHtml = "";
    let rhythmHeroVisualHtml = "";
    let rhythmKpisHtml = "";

    const statCompleted = Number((r.stats || [])[0] && r.stats[0].value) || 0;
    const statDays = Number((r.stats || [])[1] && r.stats[1].value) || 0;

    if (isCurrentWeek) {
      const q = perf.total || 0;
      const ind = perf.independent || 0;
      const indPct = q > 0 ? Math.max(0, Math.min(100, Math.round((ind / q) * 100))) : null;
      rhythmSpeechHtml =
        q > 0
          ? `Em đã thử <strong>${q} câu mới</strong> và tự làm đúng <strong>${ind} câu</strong>. Mình đi tiếp nhé!`
          : `Chào ${esc(st.profile.name)}! Chọn một bài luyện nhỏ để bắt đầu hành trình hôm nay nhé.`;

      if (indPct !== null) {
        const offset = (((100 - indPct) / 100) * rhythmCirc).toFixed(1);
        rhythmHeroVisualHtml = `
          <div class="fam-yellow-ring" aria-label="Tự làm đúng ${indPct}%">
            <svg viewBox="0 0 56 56" width="56" height="56">
              <circle cx="28" cy="28" r="22" fill="none" stroke="rgba(255, 255, 255, 0.72)" stroke-width="5.5" />
              <circle cx="28" cy="28" r="22" fill="none" stroke="#128CFF" stroke-width="5.5"
                stroke-linecap="round" stroke-dasharray="${rhythmCirc}" stroke-dashoffset="${offset}"
                transform="rotate(-90 28 28)" />
            </svg>
            <span>${indPct}%</span>
          </div>
        `;
      } else {
        rhythmHeroVisualHtml = `<div class="fam-yellow-ring empty" aria-hidden="true">${KPI_ICONS.sparkle || RP_ICONS.spark}</div>`;
      }

      rhythmKpisHtml = `
        <button type="button" class="fam-ykpi" data-rp-jump-result="analysis" title="Xem lịch sử luyện tập">
          <span class="fam-ykpi-ic blue" aria-hidden="true">${KPI_ICONS.check || RP_ICONS.check}</span>
          <span class="fam-ykpi-meta">
            <strong>${statCompleted}</strong>
            <span>lượt xong</span>
          </span>
        </button>
        <button type="button" class="fam-ykpi" data-rp-jump-result="analysis" title="Xem lịch sử luyện tập">
          <span class="fam-ykpi-ic indigo" aria-hidden="true">${BADGE_ICONS.calendar || RP_ICONS.calendar}</span>
          <span class="fam-ykpi-meta">
            <strong>${statDays}</strong>
            <span>ngày học</span>
          </span>
        </button>
        <button type="button" class="fam-ykpi" data-rp-jump-result="goals" title="Xem mục tiêu môn học">
          <span class="fam-ykpi-ic mint" aria-hidden="true">${KPI_ICONS.star || RP_ICONS.star}</span>
          <span class="fam-ykpi-meta">
            <strong>${ind}</strong>
            <span>tự làm đúng</span>
          </span>
        </button>
        <button type="button" class="fam-ykpi" data-rp-jump-result="garden" title="Xem vườn kỹ năng">
          <span class="fam-ykpi-ic warm" aria-hidden="true">${KPI_ICONS.flame || RP_ICONS.flame}</span>
          <span class="fam-ykpi-meta">
            <strong>${displayStreak}</strong>
            <span>chuỗi ngày</span>
          </span>
        </button>
      `;
    } else {
      const wkCau = selWeek.count || 0;
      const wkDays = (selWeek.dots || []).filter(Boolean).length;
      const wkXong = wkCau > 0 ? selWeek.completed || (selIdx === 8 ? 15 : Math.max(1, Math.round(wkCau / 7))) : 0;

      if (wkCau > 0) {
        const dayPct = Math.max(0, Math.min(100, Math.round((wkDays / 7) * 100)));
        const offset = (((100 - dayPct) / 100) * rhythmCirc).toFixed(1);
        rhythmHeroVisualHtml = `
          <div class="fam-yellow-ring" aria-label="${wkDays}/7 ngày học">
            <svg viewBox="0 0 56 56" width="56" height="56">
              <circle cx="28" cy="28" r="22" fill="none" stroke="rgba(255, 255, 255, 0.72)" stroke-width="5.5" />
              <circle cx="28" cy="28" r="22" fill="none" stroke="#128CFF" stroke-width="5.5"
                stroke-linecap="round" stroke-dasharray="${rhythmCirc}" stroke-dashoffset="${offset}"
                transform="rotate(-90 28 28)" />
            </svg>
            <span>${wkDays}/7</span>
          </div>
        `;
        rhythmSpeechHtml = `Trong tuần <strong>${esc(weekRange)}</strong> em đã trả lời <strong>${wkCau} câu</strong> qua <strong>${wkDays} ngày học</strong>.`;
      } else {
        rhythmHeroVisualHtml = `<div class="fam-yellow-ring empty" aria-hidden="true">${KPI_ICONS.sparkle || RP_ICONS.spark}</div>`;
        rhythmSpeechHtml = `Tuần <strong>${esc(weekRange)}</strong> chưa có lượt luyện nào.`;
      }

      rhythmKpisHtml = `
        <button type="button" class="fam-ykpi" data-rp-jump-result="analysis" title="Xem lịch sử luyện tập">
          <span class="fam-ykpi-ic blue" aria-hidden="true">${KPI_ICONS.check || RP_ICONS.check}</span>
          <span class="fam-ykpi-meta">
            <strong>${wkXong}</strong>
            <span>lượt xong</span>
          </span>
        </button>
        <button type="button" class="fam-ykpi" data-rp-jump-result="analysis" title="Xem lịch sử luyện tập">
          <span class="fam-ykpi-ic indigo" aria-hidden="true">${BADGE_ICONS.calendar || RP_ICONS.calendar}</span>
          <span class="fam-ykpi-meta">
            <strong>${wkDays}</strong>
            <span>ngày học</span>
          </span>
        </button>
        <button type="button" class="fam-ykpi" data-rp-jump-result="goals" title="Xem mục tiêu môn học">
          <span class="fam-ykpi-ic mint" aria-hidden="true">${KPI_ICONS.star || RP_ICONS.star}</span>
          <span class="fam-ykpi-meta">
            <strong>${wkCau}</strong>
            <span>câu trả lời</span>
          </span>
        </button>
        <button type="button" class="fam-ykpi" data-rp-jump-result="garden" title="Xem vườn kỹ năng">
          <span class="fam-ykpi-ic warm" aria-hidden="true">${KPI_ICONS.flame || RP_ICONS.flame}</span>
          <span class="fam-ykpi-meta">
            <strong>${displayStreak}</strong>
            <span>chuỗi ngày</span>
          </span>
        </button>
      `;
    }

    const studentRhythmPanelHtml = `
      <div class="fam-rhythm-panel" aria-live="polite">
        ${RP_YELLOW_SUN_SVG}
        <div class="fam-rhythm-head">
          <h3 class="fam-card-title fam-rhythm-title">
            <span class="fam-rhythm-week-label">${esc(weekTitle)}</span>
            ${weekRange ? `<span class="fam-rhythm-week-sep" aria-hidden="true">·</span><span class="fam-rhythm-week-range">${esc(weekRange)}</span>` : ""}
          </h3>
          ${streakPill ? `<span class="fam-yellow-pill">${esc(streakPill)}</span>` : ""}
        </div>

        <div class="fam-rhythm-row">
          <div class="fam-yellow-hero">
            ${rhythmHeroVisualHtml}
            <div class="fam-yellow-hero-copy">
              <p class="fam-yellow-copy">${rhythmSpeechHtml}</p>
            </div>
          </div>

          <div class="fam-yellow-kpis">
            ${rhythmKpisHtml}
          </div>
        </div>
      </div>
    `;
    const totalQ = Math.max(1, perf.total);
    const circ = 2 * Math.PI * 39;
    const okLen = (perf.independent / totalQ) * circ;
    const helpLen = (perf.withHint / totalQ) * circ;
    const missLen = Math.max(0, circ - okLen - helpLen);
    const segsSvg = [
      { len: okLen, offset: 0, color: "#8BE5BC" },
      { len: helpLen, offset: -okLen, color: "#FCD97E" },
      { len: missLen, offset: -(okLen + helpLen), color: "#FCAEB5" }
    ]
      .filter((s) => s.len > 0.2)
      .map(
        (s) =>
          `<circle cx="50" cy="50" r="39" fill="none" stroke="${s.color}" stroke-width="12.5" stroke-dasharray="${s.len.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${s.offset.toFixed(2)}"/>`
      )
      .join("");

    const donutHtml = `
      <div class="acc-donut" aria-label="Tổng ${perf.total} câu mới: tự làm đúng ${perf.independent}, có gợi ý ${perf.withHint}, chưa đúng lần đầu ${perf.wrongFirst}">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="39" fill="none" stroke="#EDF2FA" stroke-width="12.5"/>
          <g transform="rotate(-90 50 50)">${segsSvg}</g>
        </svg>
        <div class="acc-donut-center"><strong>${perf.total}</strong><span>câu mới</span></div>
      </div>
    `;

    let panelBodyHtml = "";
    if (ui.studentResultTab === "goals") {
      const hasAnyAct = (g) => g.good.length + g.needPractice.length + g.notGood.length > 0;
      const orderedGoals = [...r.goalSubjects.filter(hasAnyAct), ...r.goalSubjects.filter((g) => !hasAnyAct(g))];
      const goalChipsHtml = orderedGoals
        .map((g) => {
          const active = g.id === activeGoal.id;
          const code = normalizeGoalSubjCode(g.id);
          const color = getSubjColor(code);
          const art = getSubjArt(code);
          const pct = g.total > 0 ? Math.min(100, Math.round((g.done / g.total) * 100)) : 0;
          const barW = pct >= 100 ? 100 : pct > 0 ? Math.max(10, pct) : 0;
          const hasAct = hasAnyAct(g);
          return `
            <button type="button" role="tab" aria-selected="${active}" class="subj-chip-card ${active ? "active" : ""} ${hasAct ? "" : "is-idle"}" data-rp-goal-subj="${esc(g.id)}" style="--subj-color:${esc(color)}" title="${esc(g.name)} (${g.done}/${g.total} yêu cầu)">
              <span class="subj-tab-art" aria-hidden="true">${art}</span>
              <span class="subj-chip-name">${esc(g.name)}</span>
              <span class="subj-tab-prog ${pct >= 100 ? "is-done" : pct > 0 ? "has-prog" : "is-zero"}" aria-hidden="true">
                ${barW > 0 ? `<span class="subj-tab-prog-fill" style="width:${barW}%"></span>` : ""}
                <span class="subj-tab-prog-lbl">${pct}%</span>
              </span>
            </button>
          `;
        })
        .join("");

      const activeCode = normalizeGoalSubjCode(activeGoal.id);
      const activeColor = getSubjColor(activeCode);
      const activeGrade = getGoalGrade(activeGoal.id);
      const totN = activeGoal.good.length;
      const datN = activeGoal.needPractice.length;
      const chuaN = activeGoal.notGood.length;
      const moiN = activeGoal.untried.length;
      const goalTarget = activeGoal.hasTarget ? activeGoal.total : 0;
      const totCountHtml = goalTarget > 0 ? `${totN}<span class="yccd-band-goal">/${goalTarget}</span>` : String(totN);

      const bands = [
        { id: "tot", label: "Đã làm tốt", countHtml: totCountHtml, items: activeGoal.good, tone: "ok", pct: 100, icon: KPI_ICONS.check || RP_ICONS.check },
        { id: "dat", label: "Cần luyện thêm", countHtml: String(datN), items: activeGoal.needPractice, tone: "warn", pct: 60, icon: KPI_ICONS.sparkle || RP_ICONS.spark },
        { id: "chua", label: "Chưa làm tốt", countHtml: String(chuaN), items: activeGoal.notGood, tone: "bad", pct: 30, icon: KPI_ICONS.flag || RP_ICONS.warn },
        { id: "moi", label: "Chưa thử", countHtml: String(moiN), items: activeGoal.untried, tone: "idle", pct: 0, icon: BADGE_ICONS.route || RP_ICONS.route }
      ];

      const KANBAN_LIMIT = 3;
      const kanbanColsHtml = bands
        .map((b) => {
          const bandItems = b.items || [];
          const visibleItems = bandItems.slice(0, KANBAN_LIMIT);
          const cardsHtml = visibleItems.length
            ? visibleItems
                .map((item) => {
                  const ctaText = b.tone === "ok" ? "Ôn lại ↗" : "Luyện bài ↗";
                  const countPillText = b.tone === "idle" ? "Chưa thử" : String(item.detail || "").split("·")[0].trim() || "Hoàn thành";
                  return `
                    <article class="yccd-kb-card band-${b.tone}">
                      <div class="yccd-kb-card-title" title="${esc(item.title)}">${esc(item.title)}</div>
                      <div class="yccd-kb-card-lesson" title="${esc(item.bai || item.detail)}">${esc(item.bai || item.detail)}</div>
                      <div class="yccd-kb-prog" role="progressbar" aria-valuenow="${b.pct}" aria-valuemin="0" aria-valuemax="100">
                        <div class="yccd-kb-prog-fill" style="width:${b.pct}%"></div>
                      </div>
                      <div class="yccd-kb-card-foot">
                        <span class="yccd-kb-stat">${esc(countPillText)}</span>
                        <button type="button" class="yccd-kb-cta" data-rp-open-lib="${activeGrade}:${activeCode}">${ctaText}</button>
                      </div>
                    </article>
                  `;
                })
                .join("")
            : `<div class="yccd-kb-empty">${emptyIllus("books", "sm")}<span>Chưa có bài học</span></div>`;

          const moreBtnHtml =
            bandItems.length > KANBAN_LIMIT
              ? `<button type="button" class="yccd-kb-more" data-rp-kanban-more="${b.id}">Xem thêm (+${bandItems.length - KANBAN_LIMIT})</button>`
              : "";

          return `
            <section class="yccd-kb-col band-${b.id}" aria-label="${b.label}">
              <header class="yccd-kb-head">
                <div class="yccd-kb-head-left">
                  <span class="yccd-kb-ic" aria-hidden="true">${b.icon}</span>
                  <h3 class="yccd-kb-title" title="${b.label}">${b.label}</h3>
                </div>
                <span class="yccd-kb-cnt">${b.countHtml}</span>
              </header>
              <div class="yccd-kb-list">${cardsHtml}</div>
              ${moreBtnHtml}
            </section>
          `;
        })
        .join("");

      void activeColor;

      panelBodyHtml = `
        <div class="subj-selector-block">
          <div class="subj-tabs-stage">
            ${renderSubjWaveSvg("stu-yccd")}
            <button type="button" class="subj-nav-btn prev is-hidden" data-rp-subj-scroll="-1" aria-label="Cuộn sang trái">‹</button>
            <div class="subj-card-grid" role="tablist" aria-label="Danh sách môn học">${goalChipsHtml}</div>
            <button type="button" class="subj-nav-btn next" data-rp-subj-scroll="1" aria-label="Cuộn sang phải">›</button>
          </div>
        </div>

        <div class="yccd-kanban">${kanbanColsHtml}</div>
      `;
    } else if (ui.studentResultTab === "analysis") {
      const jumpMap = { "Toán": "toan1", "Đạo đức": "dd", "Âm nhạc": "an2" };
      const subjRowsHtml = r.subjectBreakdown
        .map((sb) => {
          const sOk = Math.max(0, Math.round(sb.count * 0.925));
          const sHelp = Math.max(0, sb.count - sOk);
          const targetId = jumpMap[sb.name] || "dd";
          return `
            <button type="button" class="acc-subj-row" data-rp-jump-goal="${esc(targetId)}" title="Xem mục tiêu ${esc(sb.name)}">
              <span class="acc-subj-name">${esc(sb.name)}</span>
              <span class="acc-subj-track" aria-hidden="true">
                ${sOk > 0 ? `<span class="acc-subj-seg ok" style="flex:${sOk} 1 0">${sOk}</span>` : ""}
                ${sHelp > 0 ? `<span class="acc-subj-seg help" style="flex:${sHelp} 1 0">${sHelp}</span>` : ""}
              </span>
              <span class="acc-subj-total">${sb.count} câu</span>
            </button>
          `;
        })
        .join("");

      const nextStepsHtml = r.nextSteps
        .map(
          (ns) => `
          <div class="hist-step-card">
            <span class="rp-order-dot" style="flex-shrink:0;">${ns.order}</span>
            <div class="hist-step-main">
              <div class="hist-step-top">
                <div class="hist-step-title">${esc(ns.title)}</div>
              </div>
              <div class="hist-step-stats">
                <span>${esc(ns.hint)} · ${esc(ns.meta)}</span>
              </div>
            </div>
            <div class="hist-step-right">
              <button type="button" class="yccd-cta" data-rp-open-lib="${ns.meta.includes("Toán 3") ? "3:toan" : "1:toan"}">Luyện câu này ↗</button>
            </div>
          </div>
        `
        )
        .join("");

      const histGroups = [
        {
          dateKey: "08/12 · Hôm nay",
          weekday: "Thứ Ba",
          items: st.recentPracticed.slice(0, 3)
        },
        {
          dateKey: "02/12 · 6 ngày trước",
          weekday: "Thứ Tư",
          items: st.recentPracticed.slice(3)
        }
      ];

      const parseScorePct = (scoreStr) => {
        const num = Number(String(scoreStr || "10").split("/")[0].replace(",", ".")) || 10;
        return Math.round(num * 10);
      };

      const parseRecentLibTarget = (metaStr) => {
        const s = String(metaStr || "");
        const gradeMatch = s.match(/(\d)/);
        const grade = gradeMatch ? gradeMatch[1] : "1";
        if (s.includes("Đạo đức")) return `${grade}:dd`;
        if (s.includes("Âm nhạc")) return `${grade}:an`;
        return `${grade}:toan`;
      };

      const parseRecentSubjCode = (metaStr) => {
        const s = String(metaStr || "");
        if (s.includes("Đạo đức")) return "dd";
        if (s.includes("Âm nhạc")) return "an";
        return "toan";
      };

      const nodeIcons = {
        perfect: `<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 1.6l1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.4 4.2 13.4l.7-4.3-3.1-3 4.3-.6L8 1.6z"/></svg>`,
        ok: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5l3 3 6-6.5"/></svg>`
      };

      const allRecent = st.recentPracticed || [];
      const avgRecentPct = allRecent.length
        ? Math.round(allRecent.reduce((sum, h) => sum + parseScorePct(h.score), 0) / allRecent.length)
        : 0;
      const goodRecentCount = allRecent.filter((h) => parseScorePct(h.score) >= 80).length;

      const histGroupsHtml = histGroups
        .map((g) => {
          const dayAvg = g.items.length
            ? Math.round(g.items.reduce((sum, x) => sum + parseScorePct(x.score), 0) / g.items.length)
            : 0;
          const stepsHtml = g.items
            .map((h) => {
              const sCode = parseRecentSubjCode(h.meta);
              const sColor = getSubjColor(sCode);
              const sArt = getSubjArt(sCode);
              const pctNum = parseScorePct(h.score);
              const isPerfect = pctNum === 100;
              const nodeClass = isPerfect ? "is-perfect" : "tone-ok";
              const nodeIcon = isPerfect ? nodeIcons.perfect : nodeIcons.ok;
              const cleanMeta = String(h.meta || "");
              const libTarget = parseRecentLibTarget(h.meta);
              return `
                <li class="hist-step ${nodeClass}">
                  <time class="hist-step-time">${esc(h.status === "Đã hoàn thành" ? "Hoàn tất" : "Đang làm")}</time>
                  <div class="hist-step-track" aria-hidden="true">
                    <span class="hist-node ${nodeClass}">${nodeIcon}</span>
                  </div>
                  <article class="hist-step-card" style="--subj-color:${esc(sColor)}">
                    <span class="hist-step-art" aria-hidden="true">${sArt}</span>
                    <div class="hist-step-main">
                      <div class="hist-step-top">
                        <div class="hist-step-title" title="${esc(h.title)}">${esc(h.title)}</div>
                      </div>
                      <div class="hist-step-stats">
                        <span class="hist-step-subj">${esc(cleanMeta)}</span>
                        <span class="yccd-stat-sep" aria-hidden="true">·</span>
                        <span><strong>${esc(h.score)}</strong> điểm</span>
                      </div>
                    </div>
                    <div class="hist-step-right">
                      <span class="yccd-score-badge tone-ok"><span class="yccd-score-dot" aria-hidden="true"></span>${pctNum}%</span>
                      <button type="button" class="yccd-cta" data-rp-open-lib="${esc(libTarget)}">Xem bài ↗</button>
                    </div>
                  </article>
                </li>
              `;
            })
            .join("");

          return `
            <section class="hist-day-group" aria-label="${esc(g.dateKey)}">
              <div class="hist-day-anchor">
                <span class="hist-day-wk">${esc(g.weekday)}</span>
                <span class="hist-day-marker" aria-hidden="true">${BADGE_ICONS.calendar || RP_ICONS.calendar}</span>
                <div class="hist-day-head">
                  <span class="hist-day-date">${esc(g.dateKey)}</span>
                  <span class="hist-day-pill-meta">${g.items.length} bài</span>
                  <span class="hist-day-pill-meta tone-ok">TB ${dayAvg}%</span>
                  <span class="hist-day-line" aria-hidden="true"></span>
                </div>
              </div>
              <ol class="hist-day-steps">${stepsHtml}</ol>
            </section>
          `;
        })
        .join("");

      panelBodyHtml = `
        <div class="rp-analysis-stack">
          <div class="acc-overview-wrap">
            <div class="rp-card-head" style="margin-bottom:6px;">
              <h3 class="rp-card-title fam-head-with-ic">${badgeIcon(RP_ICONS.chart)}<span>Em làm bài thế nào?</span></h3>
              <span class="rp-badge ok">Tự làm đúng ${perf.independent}/${perf.total} câu</span>
            </div>
            <div class="acc-overview-grid">
              <div class="acc-donut-col">${donutHtml}</div>
              <div class="acc-subj-list">${subjRowsHtml}</div>
            </div>
            <div class="acc-legend-row">
              <span class="acc-legend-item"><i class="acc-swatch ok" aria-hidden="true"></i><span>Tự làm đúng ngay</span><strong class="acc-legend-val">${perf.independent}</strong></span>
              <span class="acc-legend-item"><i class="acc-swatch help" aria-hidden="true"></i><span>Đúng, có gợi ý</span><strong class="acc-legend-val">${perf.withHint}</strong></span>
              <span class="acc-legend-item"><i class="acc-swatch miss" aria-hidden="true"></i><span>Chưa đúng lần đầu</span><strong class="acc-legend-val">${perf.wrongFirst}</strong></span>
            </div>
          </div>

          <section class="rp-analysis-card">
            <div class="rp-card-head" style="margin-bottom:0;">
              <h3 class="rp-card-title fam-head-with-ic">${badgeIcon(RP_ICONS.spark)}<span>Bước nhỏ tiếp theo</span></h3>
              <span class="rp-row-sub">Chọn một việc thôi cũng được</span>
            </div>
            <div style="display:flex;flex-direction:column;gap:10px;">${nextStepsHtml}</div>
          </section>

          <div class="rp-hist-section">
            <div class="rp-card-head" style="margin-bottom:0;">
              <h3 class="rp-card-title fam-head-with-ic">${badgeIcon(BADGE_ICONS.clock || RP_ICONS.clock)}<span>Lịch sử luyện gần đây</span></h3>
            </div>
            <div class="hist-summary-bar">
              <span class="hist-sum-item"><strong>${allRecent.length} bài</strong> gần đây</span>
              <span class="hist-sum-sep" aria-hidden="true">·</span>
              <span class="hist-sum-item">Độ chính xác TB <strong class="tone-mint">${avgRecentPct}%</strong></span>
              <span class="hist-sum-sep" aria-hidden="true">·</span>
              <span class="hist-sum-item"><strong class="tone-warm">${goodRecentCount}/${allRecent.length}</strong> bài đạt tốt (≥ 80%)</span>
            </div>
            <div class="hist-timeline">${histGroupsHtml}</div>
          </div>
        </div>
      `;
    } else {
      const skills = r.skills || [];
      const subjLabelMap = { toan: "Toán", dd: "Đạo đức", an: "Âm nhạc" };
      const levelLabel = (lvl) => (lvl === 1 ? { key: "1", label: "Biết" } : lvl === 2 ? { key: "2", label: "Hiểu" } : { key: "3", label: "Vận dụng" });
      const skillStage = (pctVal) => (pctVal >= 80 ? "bloom" : pctVal >= 50 ? "sprout" : "seed");

      const bySubj = skills.filter((s) => ui.studentSkillSubject === "all" || (s.subject || "toan") === ui.studentSkillSubject);
      const bloomN = bySubj.filter((s) => skillStage(s.pct || 0) === "bloom").length;
      const sproutN = bySubj.filter((s) => skillStage(s.pct || 0) === "sprout").length;
      const seedN = bySubj.filter((s) => skillStage(s.pct || 0) === "seed").length;

      const stageTilesHtml = [
        { id: "bloom", label: "đang nở rộ", count: bloomN, svg: GARDEN_SVGS.bloom || RP_PLANT_SVGS.mature },
        { id: "sprout", label: "đang lớn lên", count: sproutN, svg: GARDEN_SVGS.sprout || RP_PLANT_SVGS.growing },
        { id: "seed", label: "cần tưới thêm", count: seedN, svg: GARDEN_SVGS.seed || RP_PLANT_SVGS.sprout }
      ]
        .map(
          (stg) => `
          <button type="button" class="garden-stage-btn stage-${stg.id} ${ui.studentSkillStage === stg.id ? "active" : ""}" data-rp-skill-stage="${stg.id}" title="Lọc kỹ năng: ${stg.label}">
            <span class="garden-stage-svg" aria-hidden="true">${stg.svg}</span>
            <span class="garden-stage-copy">
              <strong>${stg.count}</strong>
              <span>${stg.label}</span>
            </span>
          </button>
        `
        )
        .join("");

      const subjCodes = Array.from(new Set(skills.map((s) => s.subject || "toan")));
      const filterChipsHtml = [
        { id: "all", label: "Tất cả", count: skills.length, color: "#128CFF", icon: (window.TRUONGNHA_ICONS && window.TRUONGNHA_ICONS.cap) || RP_ICONS.layers },
        ...subjCodes.map((code) => ({
          id: code,
          label: subjLabelMap[code] || code,
          count: skills.filter((s) => (s.subject || "toan") === code).length,
          color: getSubjColor(code),
          icon: getSubjIcon(code)
        }))
      ]
        .map(
          (c) => `
          <button type="button" class="skill-filter-pill ${ui.studentSkillSubject === c.id ? "active" : ""}" data-rp-skill-subj="${esc(c.id)}" style="--subj-color:${esc(c.color)}">
            <span class="subj-tag-ic" aria-hidden="true">${c.icon || ""}</span>
            <span>${esc(c.label)}</span>
            <span class="skill-filter-cnt">${c.count}</span>
          </button>
        `
        )
        .join("");

      const filteredSkills = bySubj.filter((s) => ui.studentSkillStage === "all" || skillStage(s.pct || 0) === ui.studentSkillStage);
      const plotsHtml = filteredSkills.length
        ? filteredSkills
            .map((sk, pos) => {
              const origIdx = skills.indexOf(sk);
              const isSelected = ui.studentSelectedSkillIdx === origIdx;
              const sCode = sk.subject || "toan";
              const sName = subjLabelMap[sCode] || sCode;
              const sColor = getSubjColor(sCode);
              const sIcon = getSubjIcon(sCode);
              const pctNum = Math.round(Number(sk.pct) || 0);
              const stage = skillStage(pctNum);
              const lvlInfo = levelLabel(sk.level || 1);
              const pctTone = pctNum >= 80 ? "ok" : pctNum >= 50 ? "warn" : "bad";
              const selfTag = sk.independent === sk.n && sk.n > 0 ? `<span class="garden-pop-self">Tự làm</span>` : "";
              const detailHtml = isSelected
                ? `
                  <div class="garden-card-detail tone-${pctTone}" role="region" aria-label="Chi tiết kỹ năng ${esc(sk.name)}">
                    <div class="garden-pop-meta">
                      <span class="garden-pop-check tone-${pctTone}" aria-hidden="true">✓</span>
                      <span><strong>${sk.right || 0}/${sk.n || 0}</strong> đúng</span>
                      ${selfTag}
                    </div>
                    <div class="garden-pop-bar-row">
                      <div class="acc-bar garden-pop-bar"><div class="tone-${pctTone}" style="width:${Math.max(4, pctNum)}%"></div></div>
                      <span class="garden-pop-pct tone-${pctTone}">${pctNum}%</span>
                    </div>
                    <div class="garden-pop-foot">
                      <span class="garden-pop-subj">${esc(sName)} · ${esc(lvlInfo.label)}</span>
                      <button type="button" class="garden-pop-cta" data-rp-open-lib="${esc(sk.libTarget || `1:${sCode}`)}">Luyện kỹ năng</button>
                    </div>
                  </div>
                `
                : "";

              return `
                <div class="garden-flower-plot stage-${stage} ${isSelected ? "is-selected" : ""}" data-col4="${pos % 4}" data-col3="${pos % 3}" data-col2="${pos % 2}" style="--subj-color:${esc(sColor)}">
                  <button type="button" class="garden-flower-btn" data-rp-select-flower="${origIdx}" aria-expanded="${isSelected}" title="${esc(sk.name)} · ${esc(sName)} · ${esc(lvlInfo.label)} (${pctNum}%)">
                    <span class="garden-flower-art">${renderFlowerFn(stage, pctNum, isSelected)}</span>
                  </button>
                  <div class="garden-flower-pill ${isSelected ? "is-expanded" : ""}">
                    <button type="button" class="garden-pill-head" data-rp-select-flower="${origIdx}" aria-expanded="${isSelected}">
                      <span class="garden-pill-ic" aria-hidden="true">${sIcon}</span>
                      <span class="garden-pill-name">${esc(sk.name)}</span>
                      <span class="garden-pill-lvl lvl-${esc(lvlInfo.key)}">${esc(lvlInfo.label)}</span>
                    </button>
                    ${detailHtml}
                  </div>
                </div>
              `;
            })
            .join("")
        : `
          <div class="fam-empty garden-empty">
            ${emptyIllus("garden", "md")}
            <p>Chưa có kỹ năng nào ở trạng thái này.</p>
            <button type="button" class="fam-btn-soft" data-rp-skill-stage="all">Xem tất cả trạng thái</button>
          </div>
        `;

      panelBodyHtml = `
        <div class="garden-hero">
          <img class="garden-hero-bg" src="./assets/illustrations/garden-storybook-bg.png?v=g1" alt="" aria-hidden="true" />
          <div class="garden-hero-brand">
            <div class="garden-hero-copy">
              <h3 class="garden-title">Vườn kỹ năng của ${esc(st.profile.name)}</h3>
              <p class="garden-sub">Mỗi kỹ năng là một bông hoa.</p>
            </div>
          </div>
          <div class="garden-hero-ring">${renderGardenRingFn(bloomN, bySubj.length)}</div>
          <div class="garden-stage-grid">${stageTilesHtml}</div>
        </div>
        <div class="skill-toolbar">
          <div class="skill-filter-bar">${filterChipsHtml}</div>
          <div class="skill-toolbar-right">
            ${ui.studentSkillStage !== "all" ? `<button type="button" class="skill-stage-reset" data-rp-skill-stage="all">Bỏ lọc trạng thái ✕</button>` : ""}
            <span class="skill-total-meta">Đang hiển thị: <strong>${filteredSkills.length}/${bySubj.length}</strong> (+${r.moreSkillsCount} kỹ năng khác)</span>
          </div>
        </div>
        <div class="garden-meadow-stage">
          <div class="garden-meadow-bg" aria-hidden="true">
            ${uh.GARDEN_MEADOW_PATTERN_SVG || ""}
            ${uh.GARDEN_CORNER_LEFT_SVG || ""}
            ${uh.GARDEN_CORNER_RIGHT_SVG || ""}
          </div>
          ${filteredSkills.length ? `<div class="garden-flower-grid">${plotsHtml}</div>` : plotsHtml}
        </div>
      `;
    }

    const praiseItems =
      Array.isArray(r.praise) && r.praise.length
        ? r.praise
        : r.parentNote
          ? [
              (() => {
                const parts = String(r.parentNote.author || "").split(" · ");
                return {
                  by: (parts[0] || "Phụ huynh").trim(),
                  date: (parts[1] || "Hôm nay").trim(),
                  text: r.parentNote.text
                };
              })()
            ]
          : [];

    const praiseHeroHtml = `
      <div class="praise-hero-wrap">
        <div class="praise-hero">
          <div class="praise-hero-top">
            <div class="praise-hero-title-wrap">
              <span class="praise-hero-sticker" aria-hidden="true">${PRAISE_STICKERS.trophy || RP_ICONS.trophy || ""}</span>
              <div>
                <h3 class="praise-hero-title">Góc tự hào của ${esc(st.profile.name)}</h3>
                <p class="praise-hero-sub">Lưu giữ ${praiseItems.length} lời động viên ấm áp từ gia đình và thầy cô.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const praiseBoardBodyHtml = !praiseItems.length
      ? `
        <div class="praise-board praise-board--hero">${praiseHeroHtml}</div>
        <div class="praise-board">
          <div class="praise-card-wrap">
            <div class="praise-card praise-empty">
              ${emptyIllus("inbox", "md")}
              <p>Chưa có lời khích lệ nào cho ${esc(st.profile.name)}.</p>
            </div>
          </div>
        </div>
      `
      : (() => {
          const parentStickers = [PRAISE_STICKERS.sun, PRAISE_STICKERS.heart, PRAISE_STICKERS.trophy];
          let parentIdx = 0;
          const praiseCardsHtml = praiseItems
            .map((p) => {
              const isTeacher = /giáo viên/i.test(p.by || "");
              const senderCls = isTeacher ? "sender-teacher" : "sender-parent";
              const stickerSvg = isTeacher
                ? PRAISE_STICKERS.board || ""
                : parentStickers[parentIdx++ % parentStickers.length] || "";
              return `
                <div class="praise-card-wrap">
                  <article class="praise-card ${senderCls}">
                    <div class="praise-head">
                      <strong class="praise-by">Từ ${esc(p.by)}</strong>
                      <span class="praise-date">${esc(p.date || "Hôm nay")}</span>
                    </div>
                    <div class="praise-quote">${esc(p.text)}</div>
                    <div class="praise-card-foot">
                      <span class="praise-foot-tag">
                        <span class="praise-foot-heart" aria-hidden="true">${KPI_ICONS.heart || RP_ICONS.mail}</span>
                        <span>Tới ${esc(st.profile.name)}</span>
                      </span>
                      <span class="praise-sticker" aria-hidden="true">${stickerSvg}</span>
                    </div>
                  </article>
                </div>
              `;
            })
            .join("");
          return `
            <div class="praise-board praise-board--hero">${praiseHeroHtml}</div>
            <div class="praise-board">
              <div class="praise-grid">${praiseCardsHtml}</div>
            </div>
          `;
        })();

    const studentPraiseSectionHtml = `
      <section class="fam-praise-section" id="rp-praise-section" aria-label="Lời khích lệ">
        <div class="fam-praise-section-head">
          <h2 class="fam-card-title fam-head-with-ic">
            <span class="fam-badge-ic warm" aria-hidden="true">${KPI_ICONS.heart || RP_ICONS.mail}</span>
            <span>Lời khích lệ</span>
          </h2>
          <span class="fam-praise-count-pill">${praiseItems.length} lời khen</span>
        </div>
        ${praiseBoardBodyHtml}
      </section>
    `;

    return `
      ${renderCompactOverlapBanner({
        companion,
        avatarHtml: renderStudentAvatarHtml("mini"),
        badgeName: st.profile.name,
        badgeGrade: "Lớp 1",
        badgeTime: `${st.profile.todayMinutes || 25}p hôm nay`,
        metaItems: [
          { ic: RP_ICONS.calendar, text: "60 ngày qua · 9/10 – 8/12" },
          { ic: RP_ICONS.check, text: `Tự làm đúng ${r.howIPerform.independent}/${r.howIPerform.total} câu mới`, strong: true },
          { ic: RP_ICONS.clock, text: "Đang làm dở 7 lượt" }
        ]
      })}

      <div class="fam-main-wrap">
        <div class="fam-profile-layout">
          ${renderStudentLeftCol(companion, { isResults: true })}
          <div class="fam-right-col">
            <section class="fam-card fam-roadmap-card">
              <div class="fam-card-head">
                <h2 class="fam-card-title fam-head-with-ic">${badgeIcon(RP_ICONS.route)}<span>Hành trình 10 tuần</span></h2>
                <span class="fam-card-meta">9/10 – 8/12</span>
              </div>
              <div class="fam-roadmap">
                <div class="roadmap-scene roadmap-scene--${esc(roadmapTheme)} rp-roadmap-10" data-roadmap-theme="${esc(roadmapTheme)}">
                  <div class="roadmap-canvas" style="min-width:740px;">
                    <img class="roadmap-bg-img" src="${roadmapBgSrc}" alt="" aria-hidden="true" />
                    ${activeTrailSvg}
                    <div class="roadmap-mascot" style="left:${mascotLeftPct.toFixed(3)}%;top:${mascotTopPx}px;" aria-hidden="true">
                      ${renderStudentAvatarHtml("mascot")}
                    </div>
                    <div class="roadmap-nodes">${nodesHtml}</div>
                  </div>
                </div>
              </div>
              ${studentRhythmPanelHtml}
            </section>

            ${renderNotebookPanel({
              ariaLabel: "Chi tiết mục tiêu, phân tích và vườn kỹ năng",
              title: "Chi tiết kết quả & kỹ năng",
              titleIcon: RP_ICONS.layers,
              activeId: ui.studentResultTab,
              attrName: "data-rp-result-tab",
              tabs: [
                { id: "goals", label: "Mục tiêu từng môn", shortLabel: "Mục tiêu", count: r.goalSubjects.length, tone: "tone-blue", ic: RP_ICONS.target },
                { id: "analysis", label: "Bước nhỏ & Phân tích", shortLabel: "Phân tích", count: r.nextSteps.length, tone: "tone-violet", ic: RP_ICONS.chart },
                { id: "garden", label: "Vườn kỹ năng", shortLabel: "Vườn kỹ năng", count: r.skills.length, tone: "tone-green", ic: RP_ICONS.leaf }
              ],
              bodyHtml: panelBodyHtml
            })}
            ${studentPraiseSectionHtml}
          </div>
        </div>
      </div>
    `;
  }

  const RP_PODIUM_STAGE_FILES = {
    1: "stage-gold.png?v=3d1",
    2: "stage-lavender.png?v=3d1",
    3: "stage-bronze.png?v=3d1"
  };

  function renderPodiumCrownHtml(rk) {
    const rankNum = rk === 1 ? 1 : rk === 2 ? 2 : 3;
    return `
      <div class="rp-podium-crown is-r${rankNum}" aria-hidden="true">
        <img class="rp-podium-crown-img" src="./assets/podium/crown-${rankNum}.png?v=3d2" alt="" loading="lazy" decoding="async" />
      </div>
    `;
  }

  const RP_PODIUM_STAR_ICON = `<img class="rp-podium-star-img" src="./assets/illustrations/result-star-gold.png?v=1" alt="" aria-hidden="true" loading="lazy" decoding="async" />`;

  function renderPodiumAvatarHtml(row, rk, stuCfg) {
    const sp = row.isMe && stuCfg && stuCfg.species
      ? stuCfg.species
      : (row.species || (rk === 1 ? "panda" : rk === 2 ? "bunny" : "corgi"));
    const animMotion = rk === 1 ? "happy" : "idle";
    const av = window.TruongNhaAvatar;
    if (av && typeof av.renderAvatarSvg === "function") {
      const cfg = row.isMe && stuCfg
        ? { ...stuCfg, species: sp, motion: animMotion }
        : {
            species: sp,
            color: "default",
            outfit: "none",
            hat: "none",
            scarf: "none",
            headphones: "none",
            glasses: "none",
            bag: "none",
            shoes: "none",
            motion: animMotion
          };
      return av.renderAvatarSvg(cfg, {
        className: "rp-podium-mascot",
        transparentBg: true
      });
    }
    return `<img class="rp-podium-mascot" src="./assets/avatar-3d/posters/${esc(sp)}.png?v=3d45" alt="" loading="lazy" decoding="async" />`;
  }

  function renderBadgeMedalArt(badge, state) {
    const mode = state === "unlocked" || state === "next" || state === "preview" ? state : "locked";
    const assetName = (badge && badge.asset) || "star-1-khoi-dong.png";
    const src = `./assets/badges/${esc(assetName)}?v=badge8`;
    const glowHtml = mode === "unlocked" || mode === "preview"
      ? `<span class="rp-medal-glow" aria-hidden="true"></span>`
      : "";
    return `
      <div class="rp-medal-art is-${mode}">
        ${glowHtml}
        <img class="rp-medal-img" src="${src}" alt="" loading="lazy" decoding="async" />
      </div>
    `;
  }

  function renderStudentAchievements() {
    const a = DATA.student.achievements;
    const st = DATA.student.profile;
    const rows = a.leaderboardByBook[ui.studentLbBook] || a.leaderboardByBook["Toán Lớp 1"];
    const activeCompanion = getActiveStudentCompanion();
    const nextPct = Math.min(100, Math.max(0, Math.round((a.nextBadge.current / Math.max(1, a.nextBadge.target)) * 100)));
    const unlockedStarCount = a.starBadges.filter((b) => b.unlocked).length;
    const totalStarCount = a.starBadges.length;
    const unlockedStreakCount = a.streakBadges.filter((b) => b.unlocked).length;
    const totalStreakCount = a.streakBadges.length;
    const unlockedCount = unlockedStarCount + unlockedStreakCount;
    const totalBadgeCount = totalStarCount + totalStreakCount;
    const badgePct = Math.round((unlockedCount / Math.max(1, totalBadgeCount)) * 100);
    const longestStreak = st.longestStreak || st.streak;

    /* 3-slot visual 3D podium: Rank 2 (left), Rank 1 (center), Rank 3 (right) */
    const podiumOrder = [2, 1, 3];
    const stuCfgForLb = getStudentAvatarConfig();
    const podiumSlotsHtml = podiumOrder
      .map((rk) => {
        const row = rows.find((r) => r.rank === rk) || null;
        if (!row) {
          return `
            <div class="rp-podium-slot rank-${rk} is-empty">
              <div class="rp-podium-av-wrap">
                <div class="rp-podium-av"><div class="rp-podium-av-in" aria-hidden="true">?</div></div>
              </div>
              <div class="rp-podium-pedestal">
                <img class="rp-podium-stage-img" src="./assets/podium/stage-empty.png?v=3d1" alt="" aria-hidden="true" loading="lazy" decoding="async" />
                <div class="rp-podium-front">
                  <span class="rp-podium-rank-lbl">Hạng ${rk}</span>
                  <span class="rp-podium-score"><span class="rp-podium-score-num">—</span></span>
                </div>
                <div class="rp-podium-nameplate is-empty">
                  <span class="rp-podium-nameplate-txt">Đang chờ</span>
                </div>
              </div>
            </div>
          `;
        }
        const displayName = row.isMe ? "Em" : row.name;
        const shortName = row.isMe ? "Em" : row.name;
        const stageFile = RP_PODIUM_STAGE_FILES[rk] || "stage-empty.png?v=3d1";
        const r1Effects = rk === 1
          ? `<span class="rp-podium-halo" aria-hidden="true"></span><svg class="rp-podium-sparkle" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 1.5l2.2 7.3 7.3 2.2-7.3 2.2L12 20.5l-2.2-7.3-7.3-2.2 7.3-2.2L12 1.5Z" fill="#FFF9C4"/></svg><svg class="rp-podium-sparkle is-left" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 1.5l2.2 7.3 7.3 2.2-7.3 2.2L12 20.5l-2.2-7.3-7.3-2.2 7.3-2.2L12 1.5Z" fill="#FEF08A"/></svg>`
          : "";
        return `
          <div class="rp-podium-slot rank-${rk} ${row.isMe ? "is-me" : ""}">
            <div class="rp-podium-av-wrap">
              ${r1Effects}
              ${renderPodiumCrownHtml(rk)}
              <div class="rp-podium-av">
                <div class="rp-podium-av-in">
                  ${renderPodiumAvatarHtml(row, rk, stuCfgForLb)}
                </div>
              </div>
            </div>
            <div class="rp-podium-pedestal">
              <img class="rp-podium-stage-img" src="./assets/podium/${stageFile}" alt="" aria-hidden="true" loading="lazy" decoding="async" />
              <div class="rp-podium-front">
                <span class="rp-podium-rank-lbl">Hạng ${rk}</span>
                <span class="rp-podium-score">${RP_PODIUM_STAR_ICON}<span class="rp-podium-score-num">${Number(row.stars).toLocaleString("vi-VN")}</span><span class="rp-podium-score-unit">sao</span></span>
              </div>
              <div class="rp-podium-nameplate ${row.isMe ? "is-me" : ""}" title="${esc(displayName)}">
                <span class="rp-podium-nameplate-txt">${esc(shortName)}</span>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    const renderShelfHtml = (badges, kind, currentVal, targetVals) => {
      const TIER_KEYS = ["bronze", "silver", "gold", "platinum", "diamond"];
      const doneCheckSvg = `<svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><circle cx="9" cy="9" r="8" fill="#FFFFFF" opacity="0.28"/><circle cx="9" cy="9" r="7" stroke="#FFFFFF" stroke-width="1.6"/><path d="M5.8 9.2 8 11.4 12.4 6.8" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      const lockInlineSvg = `<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 2.2a3.8 3.8 0 0 0-3.8 3.8v2.2h-.6A2.6 2.6 0 0 0 3 10.8v5A2.6 2.6 0 0 0 5.6 18.4h8.8a2.6 2.6 0 0 0 2.6-2.6v-5a2.6 2.6 0 0 0-2.6-2.6h-.6V6A3.8 3.8 0 0 0 10 2.2Zm2.1 6H7.9V6a2.1 2.1 0 1 1 4.2 0v2.2Z"/></svg>`;
      const starInlineSvg = `<svg class="rp-medal-ms-star" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.2l2.9 6.1 6.7.9-4.9 4.7 1.2 6.7L12 17.4l-5.9 3.2 1.2-6.7-4.9-4.7 6.7-.9L12 2.2Z"/></svg>`;
      let nextMarked = false;
      return badges
        .map((b, idx) => {
          const isUnlocked = Boolean(b.unlocked);
          const isNext = !isUnlocked && !nextMarked;
          if (isNext) nextMarked = true;
          const targetN = targetVals[idx] || 100;
          const progPct = Math.min(100, Math.round((currentVal / targetN) * 100));
          const badgeState = isUnlocked ? "unlocked" : isNext ? "next" : "locked";
          const stateCls = `is-${badgeState}`;
          const tierKey = TIER_KEYS[idx] || "gold";
          const milestoneHtml = kind === "star"
            ? `<span>${Number(targetN).toLocaleString("vi-VN")}</span>${starInlineSvg}`
            : `<span>${esc(b.icon)}</span>`;
          let footHtml = "";
          if (isUnlocked) {
            footHtml = `
              <div class="rp-medal-name">${esc(b.name)}</div>
              <div class="rp-medal-done-pill">${doneCheckSvg}<span>Đã đạt</span></div>
            `;
          } else if (isNext) {
            footHtml = `
              <div class="rp-medal-name">${esc(b.name)}</div>
              <div class="rp-medal-ratio">${currentVal}/${targetN}</div>
              <div class="rp-medal-track"><span style="width:${Math.max(8, progPct)}%"></span></div>
            `;
          } else {
            footHtml = `
              <div class="rp-medal-locked-row">
                <div class="rp-medal-name">${esc(b.name)}</div>
                <span class="rp-medal-lock-inline" aria-hidden="true">${lockInlineSvg}</span>
              </div>
              <div class="rp-medal-track is-locked" aria-hidden="true"></div>
            `;
          }
          return `
            <button type="button" class="rp-medal-card ${stateCls}" data-kind="${kind}" data-tier="${tierKey}" data-rp-badge-preview="${kind}:${idx}" aria-label="${esc(b.name)} (${esc(b.tier)})">
              <div class="rp-medal-milestone">${milestoneHtml}</div>
              <div class="rp-medal-float">${renderBadgeMedalArt(b, badgeState)}</div>
              <div class="rp-medal-foot">${footHtml}</div>
            </button>
          `;
        })
        .join("");
    };

    const starShelfHtml = renderShelfHtml(a.starBadges, "star", st.stars, [10, 100, 500, 1000, 2000]);
    const streakShelfHtml = renderShelfHtml(a.streakBadges, "streak", st.streak, [3, 7, 14, 30, 100]);

    return `
      <header class="rp-sky-banner rp-ach-hero rp-sky-banner--no-top">
        ${renderHeroSkySvg(false)}
        <div class="rp-ach-hero-body">
          <div class="rp-ach-hero-main">
            <div class="rp-ach-hero-stage" aria-hidden="true">
              <svg class="rp-ach-orbit-star s1" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2Z"/></svg>
              <svg class="rp-ach-orbit-star s2" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2Z"/></svg>
              <svg class="rp-ach-orbit-star s3" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2Z"/></svg>
              <div class="rp-ach-medallion">${renderStudentAvatarHtml("mascot")}</div>
            </div>
            <div class="rp-ach-hero-left">
              <div class="rp-ach-heading">
                <div class="rp-hero-eyebrow">HUY HIỆU &amp; BẠN ĐỒNG HÀNH</div>
                <h1 class="rp-hero-title">Cùng ${esc(activeCompanion.name)} tích sao mỗi ngày</h1>
              </div>
              <div class="rp-ach-hero-progress">
                <div class="rp-ach-prog-row">
                  <div class="rp-ach-prog-title">${esc(a.nextBadge.title)}</div>
                  <span class="rp-ach-prog-sub">Còn ${a.nextBadge.starsNeeded} sao</span>
                </div>
                <div class="rp-ach-prog-track" role="progressbar" aria-valuenow="${nextPct}" aria-valuemin="0" aria-valuemax="100" aria-label="Tiến độ huy hiệu ${esc(a.nextBadge.title)}">
                  <div class="rp-ach-prog-fill" style="width:${nextPct}%;"></div>
                </div>
              </div>
              <div class="rp-hero-actions">
                <button type="button" class="fam-btn yellow" data-rp-open-lib="2:toan">Luyện bài lấy thêm sao →</button>
                ${renderMobileSearchToggle("student-achievement-search")}
              </div>
            </div>
          </div>
          ${renderStudentSearch("student-achievement-search", "Tìm bài, học liệu… (vd: phép nhân, Unit 9)")}
        </div>
      </header>

      <div class="rp-body">
        <div class="rp-ach-bento">
          <div class="rp-ach-kpi is-streak">
            <span class="rp-ach-kpi-ic is-streak" aria-hidden="true"><img class="rp-ach-kpi-img" src="./assets/illustrations/kpi-streak-flame.png?v=1" alt="" /></span>
            <div class="rp-ach-kpi-meta">
              <div class="rp-ach-kpi-val">${st.streak} <span class="rp-ach-kpi-unit">ngày</span></div>
              <div class="rp-ach-kpi-lbl">Chuỗi học liên tục</div>
            </div>
            <span class="rp-ach-kpi-chip is-streak">Kỷ lục ${longestStreak} ngày</span>
            <span class="rp-ach-kpi-wm" aria-hidden="true">${RP_ICONS.flame}</span>
          </div>
          <div class="rp-ach-kpi is-stars">
            <span class="rp-ach-kpi-ic is-stars" aria-hidden="true"><img class="rp-ach-kpi-img" src="./assets/illustrations/result-star-gold.png?v=1" alt="" /></span>
            <div class="rp-ach-kpi-meta">
              <div class="rp-ach-kpi-val">${Number(st.stars).toLocaleString("vi-VN")}</div>
              <div class="rp-ach-kpi-lbl">Tổng sao đã nhận</div>
            </div>
            <span class="rp-ach-kpi-chip is-stars">Còn ${a.nextBadge.starsNeeded} ★ lên bậc</span>
            <span class="rp-ach-kpi-wm" aria-hidden="true">${RP_ICONS.star}</span>
          </div>
          <div class="rp-ach-kpi is-badges">
            <span class="rp-ach-kpi-ic is-badges" aria-hidden="true"><img class="rp-ach-kpi-img" src="./assets/illustrations/kpi-badges-trophy.png?v=1" alt="" /></span>
            <div class="rp-ach-kpi-meta">
              <div class="rp-ach-kpi-val">${unlockedCount}<span class="rp-ach-kpi-denom">/${totalBadgeCount}</span></div>
              <div class="rp-ach-kpi-lbl">Huy hiệu đã mở</div>
            </div>
            <span class="rp-ach-kpi-chip is-badges">${badgePct}% bộ sưu tập</span>
            <span class="rp-ach-kpi-wm" aria-hidden="true">${RP_ICONS.trophy}</span>
          </div>
        </div>

        <div class="rp-ach-split">
          <section class="fam-card rp-podium-card" aria-label="Bảng xếp hạng Ngôi sao">
            <div class="rp-card-head">
              <h2 class="fam-card-title fam-head-with-ic">${badgeIcon(RP_ICONS.trophy)}<span>Bảng xếp hạng Ngôi sao</span></h2>
              <div class="rp-podium-controls">
                <select class="rp-ach-select" data-rp-lb-book aria-label="Chọn sách">
                  ${a.leaderboardBooks.map((b) => `<option value="${esc(b)}" ${b === ui.studentLbBook ? "selected" : ""}>${esc(b)}</option>`).join("")}
                </select>
                <select class="rp-ach-select" data-rp-lb-scope aria-label="Chọn phạm vi">
                  ${a.leaderboardScopes.map((sc) => `<option value="${esc(sc)}" ${sc === ui.studentLbScope ? "selected" : ""}>${esc(sc)}</option>`).join("")}
                </select>
              </div>
            </div>
            <div class="rp-podium-stage">
              <svg class="rp-podium-bg-art" viewBox="0 0 460 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <defs>
                  <radialGradient id="rpStageGlow" cx="50%" cy="38%" r="54%">
                    <stop offset="0%" stop-color="#FFF5B8" stop-opacity="0.46"/>
                    <stop offset="40%" stop-color="#C4B5FD" stop-opacity="0.22"/>
                    <stop offset="100%" stop-color="#4342C4" stop-opacity="0"/>
                  </radialGradient>
                </defs>
                <ellipse cx="230" cy="128" rx="205" ry="138" fill="url(#rpStageGlow)"/>
                <polygon points="230,148 150,0 202,0" fill="#FEF9C3" opacity="0.18"/>
                <polygon points="230,148 258,0 310,0" fill="#FEF9C3" opacity="0.18"/>
                <polygon points="230,148 52,0 104,0" fill="#E0E7FF" opacity="0.12"/>
                <polygon points="230,148 356,0 408,0" fill="#E0E7FF" opacity="0.12"/>
                <circle cx="48" cy="42" r="2.2" fill="#FFFFFF" opacity="0.82"/>
                <circle cx="116" cy="24" r="1.6" fill="#FEF08A" opacity="0.9"/>
                <circle cx="348" cy="28" r="2" fill="#FFFFFF" opacity="0.82"/>
                <circle cx="412" cy="60" r="2.2" fill="#FEF08A" opacity="0.8"/>
                <circle cx="28" cy="144" r="1.8" fill="#E0E7FF" opacity="0.72"/>
                <circle cx="434" cy="150" r="1.8" fill="#E0E7FF" opacity="0.72"/>
                <path d="M72 68l2.4 5.6 5.6 2.4-5.6 2.4-2.4 5.6-2.4-5.6-5.6-2.4 5.6-2.4Z" fill="#FFFFFF" opacity="0.8"/>
                <path d="M388 64l2.5 5.8 5.8 2.5-5.8 2.5-2.5 5.8-2.5-5.8-5.8-2.5 5.8-2.5Z" fill="#FEF08A" opacity="0.88"/>
                <ellipse cx="230" cy="264" rx="210" ry="22" fill="#1E1B5E" opacity="0.26"/>
              </svg>
              <div class="rp-podium-row">${podiumSlotsHtml}</div>
            </div>
          </section>

          <section class="fam-card rp-trophy-card" aria-label="Tủ huy hiệu của em">
            <div class="rp-card-head">
              <h2 class="fam-card-title fam-head-with-ic">${badgeIcon(RP_ICONS.star)}<span>Tủ huy hiệu · ${esc(activeCompanion.name)}</span></h2>
            </div>
            <div class="rp-trophy-clusters">
              <div class="rp-trophy-shelf is-stars">
                <div class="rp-trophy-shelf-head">
                  <span class="rp-trophy-tag is-stars">${RP_ICONS.star}<span>Tích sao</span></span>
                  <span class="rp-trophy-shelf-count is-stars">${unlockedStarCount}/${totalStarCount}</span>
                </div>
                <div class="rp-badge-grid">${starShelfHtml}</div>
              </div>
              <div class="rp-trophy-shelf is-streak">
                <div class="rp-trophy-shelf-head">
                  <span class="rp-trophy-tag is-streak">${RP_ICONS.flame}<span>Chuỗi ngày học</span></span>
                  <span class="rp-trophy-shelf-count is-streak">${unlockedStreakCount}/${totalStreakCount}</span>
                </div>
                <div class="rp-badge-grid rp-badge-grid--streak">${streakShelfHtml}</div>
              </div>
            </div>
          </section>
        </div>

        <section class="rp-companions-house" aria-label="Ngôi nhà Bạn đồng hành">
          <div class="rp-house-roof" aria-hidden="true">
            <svg class="rp-house-roof-svg" viewBox="0 0 1200 84" preserveAspectRatio="none">
              <defs>
                <linearGradient id="rpHouseRoofGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#F0896E" />
                  <stop offset="52%" stop-color="#EC8065" />
                  <stop offset="100%" stop-color="#E47458" />
                </linearGradient>
              </defs>
              <polygon points="64,2 1136,2 1196,82 4,82" fill="url(#rpHouseRoofGrad)" stroke="#C96047" stroke-width="1.6" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
              <g stroke="#B9543D" stroke-opacity="0.24" stroke-width="1.5" vector-effect="non-scaling-stroke">
                <line x1="131" y1="2" x2="78.5" y2="82" />
                <line x1="198" y1="2" x2="153" y2="82" />
                <line x1="265" y1="2" x2="227.5" y2="82" />
                <line x1="332" y1="2" x2="302" y2="82" />
                <line x1="399" y1="2" x2="376.5" y2="82" />
                <line x1="466" y1="2" x2="451" y2="82" />
                <line x1="533" y1="2" x2="525.5" y2="82" />
                <line x1="600" y1="2" x2="600" y2="82" />
                <line x1="667" y1="2" x2="674.5" y2="82" />
                <line x1="734" y1="2" x2="749" y2="82" />
                <line x1="801" y1="2" x2="823.5" y2="82" />
                <line x1="868" y1="2" x2="898" y2="82" />
                <line x1="935" y1="2" x2="972.5" y2="82" />
                <line x1="1002" y1="2" x2="1047" y2="82" />
                <line x1="1069" y1="2" x2="1121.5" y2="82" />
              </g>
            </svg>
            <div class="rp-house-eave"></div>
          </div>
          <div class="rp-house-shell">
            <div class="rp-house-interior">
              <div class="rp-house-head">
                <div class="rp-house-head-left">
                  <span class="rp-house-ic" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9.5 21v-6.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V21"/></svg>
                  </span>
                  <div class="rp-house-head-text">
                    <div class="rp-companions-title-row">
                      <h2 class="rp-house-title">Ngôi nhà Bạn đồng hành</h2>
                      <span class="rp-companions-count">${a.companions.length} bạn</span>
                    </div>
                    <div class="rp-house-sub">Chọn người bạn đồng hành cùng em trên bản đồ lộ trình &amp; tủ huy hiệu.</div>
                  </div>
                </div>
                <button type="button" class="rp-companions-cta" data-rp-action="open-avatar"><span>Tùy chỉnh trang phục</span><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 10h11M11 5.5 15.5 10 11 14.5"/></svg></button>
              </div>
              <div class="rp-pet-grid">
                ${(() => {
                  const stuCfg = getStudentAvatarConfig();
                  const PET_THEMES = {
                    fox: { bg: "#FFF4E6", border: "#F4C29A", hover: "#EA9453" },
                    lion: { bg: "#FEFCE8", border: "#F3D78B", hover: "#E5B93C" },
                    panda: { bg: "#FDF2F8", border: "#F2C4D0", hover: "#E38EA6" },
                    frog: { bg: "#ECFDF5", border: "#B6E3C6", hover: "#68C48B" },
                    pig: { bg: "#FFF1F2", border: "#F4C1C9", hover: "#E78697" },
                    bunny: { bg: "#FEFCE8", border: "#F3D192", hover: "#E6AD4C" },
                    cat: { bg: "#F0F9FF", border: "#B5DCF2", hover: "#6BB7E2" },
                    dino: { bg: "#ECFDF5", border: "#BCE4C6", hover: "#6EC685" },
                    poodle: { bg: "#EFF6FF", border: "#BAD5F6", hover: "#6EA6EC" },
                    capybara: { bg: "#FFF7ED", border: "#EDCBA7", hover: "#DC9E62" },
                    corgi: { bg: "#FFFBEB", border: "#F3D596", hover: "#E5B24C" },
                    owl: { bg: "#F5F3FF", border: "#D2BFEF", hover: "#A382DC" }
                  };
                  const checkSvg = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.2 8.4 6.5 11.7 13 4.8"/></svg>`;
                  const miniTrophySvg = `<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5.5 3.5H4a2 2 0 0 0-2 2v.5a3.2 3.2 0 0 0 3.2 3.2h.9l-.6-5.7Zm9 0H16a2 2 0 0 1 2 2v.5a3.2 3.2 0 0 1-3.2 3.2h-.9l.6-5.7ZM9.2 12.4h1.6v3.3h2.4a.9.9 0 1 1 0 1.8H6.8a.9.9 0 1 1 0-1.8h2.4v-3.3Z" opacity=".48"/><path d="M5.5 2.8A1.4 1.4 0 0 1 6.9 1.4h6.2a1.4 1.4 0 0 1 1.4 1.4v4.4a4.5 4.5 0 0 1-9 0V2.8Z"/></svg>`;
                  const stuChildForHouse = getStudentAvatarChild();
                  return a.companions
                    .map((c) => {
                      const isAct = c.id === activeCompanion.id;
                      const displayName =
                        window.TruongNhaAvatar && typeof window.TruongNhaAvatar.getDisplayName === "function"
                          ? window.TruongNhaAvatar.getDisplayName(stuChildForHouse, c.species)
                          : c.name;
                      let avHtml;
                      if (isAct && stuCfg && stuCfg.species === c.species) {
                        avHtml =
                          window.TruongNhaAvatar && typeof window.TruongNhaAvatar.renderAvatarSvg === "function"
                            ? window.TruongNhaAvatar.renderAvatarSvg(stuCfg, {
                                ariaLabel: displayName,
                                preserveAspectRatio: "xMidYMid slice"
                              })
                            : renderStudentAvatarHtml("card");
                      } else if (window.TruongNhaAvatar && typeof window.TruongNhaAvatar.getSpeciesConfig === "function") {
                        const compCfg = window.TruongNhaAvatar.getSpeciesConfig(stuChildForHouse, c.species, c.bg);
                        avHtml = window.TruongNhaAvatar.renderAvatarSvg(compCfg, {
                          ariaLabel: displayName,
                          preserveAspectRatio: "xMidYMid slice"
                        });
                      } else {
                        avHtml = renderCompanionAvatar(c);
                      }
                      const petProgPct = c.unlockedCount > 0 ? Math.max(12, Math.round((c.unlockedCount / Math.max(1, totalBadgeCount)) * 100)) : 0;
                      const th = PET_THEMES[c.species] || { bg: "#F1F5F9", border: "#CBD5E1", hover: "#60A5FA" };
                      return `
                        <div class="rp-pet-cell">
                          <button type="button" class="rp-pet-card ${isAct ? "active" : ""} ${c.unlockedCount > 0 ? "has-prog" : ""}" data-rp-companion="${esc(c.id)}" style="--pet-bg:${th.bg};--pet-border:${th.border};--pet-border-hover:${th.hover};">
                            ${isAct ? `<span class="rp-pet-active-pill" title="Đang chọn" aria-label="Đang chọn">${checkSvg}</span>` : ""}
                            <div class="rp-pet-window">${avHtml}</div>
                            <div class="rp-pet-body">
                              <div class="rp-pet-name">${esc(displayName)}</div>
                              <div class="rp-pet-meta">${miniTrophySvg}<span>${c.unlockedCount}/${totalBadgeCount} huy hiệu</span></div>
                              <div class="rp-pet-bar" aria-hidden="true"><span style="width:${petProgPct}%;"></span></div>
                            </div>
                          </button>
                        </div>
                      `;
                    })
                    .join("");
                })()}
              </div>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  /* ========================================================================
     2. COMPONENT TỔNG QUAN DÙNG CHUNG (CHUẨN GIÁO VIÊN → TÁC GIẢ & QUẢN TRỊ)
     ======================================================================== */
  function renderKpiCards(items, cta) {
    const cardsHtml = (items || [])
      .map(
        (k) => `
        <div class="rp-kpi-card">
          <span class="rp-kpi-ic ${esc(k.tone || "blue")}" aria-hidden="true">${k.ic}</span>
          <div class="rp-kpi-meta">
            <div class="rp-kpi-val">${esc(k.val)}</div>
            <div class="rp-kpi-lbl">${esc(k.lbl)}</div>
          </div>
        </div>
      `
      )
      .join("");

    const ctaHtml = cta
      ? `
        <button type="button" class="rp-kpi-cta-card" data-rp-nav="${esc(cta.nav)}">
          <span class="rp-kpi-cta-text">
            <span class="rp-kpi-cta-title">${esc(cta.label)}</span>
            ${cta.sub ? `<span class="rp-kpi-cta-sub">${esc(cta.sub)}</span>` : ""}
          </span>
          <span class="rp-kpi-cta-arrow" aria-hidden="true">→</span>
        </button>
      `
      : "";

    return `<div class="rp-kpi-grid ${cta ? "has-cta" : ""}">${cardsHtml}${ctaHtml}</div>`;
  }

  function renderSubjectCard(opts) {
    const artHtml = subjectArt(opts.artKey || opts.id);
    const tileBg = opts.bg || "#EFF6FF";
    const barHtml =
      typeof opts.progressPct === "number"
        ? `<span class="rp-subj-bar" aria-hidden="true"><i style="width:${opts.progressPct}%;background:${esc(opts.barColor || "var(--azure)")};"></i></span>`
        : "";
    return `
      <button
        type="button"
        class="rp-subj-card ${opts.muted ? "is-muted" : ""}"
        data-rp-open-lib="${esc(opts.libTarget)}"
        title="${esc(`${opts.name} — ${opts.meta}`)}"
      >
        <span class="rp-subj-ic" style="background:${esc(tileBg)};" aria-hidden="true">${artHtml}</span>
        <span class="rp-subj-info">
          <span class="rp-subj-name">${esc(opts.name)}</span>
          <span class="rp-subj-meta">${esc(opts.meta)}</span>
          ${barHtml}
        </span>
        <span class="rp-subj-chevron" aria-hidden="true">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M7.5 5 12.5 10l-5 5" />
          </svg>
        </span>
      </button>
    `;
  }

  function renderRoleOverviewPage(cfg) {
    return `
      ${renderSkyBanner({
        eyebrow: cfg.eyebrow,
        title: cfg.title,
        subtitle: cfg.subtitle,
        variant: cfg.variant || "deep",
        actionsHtml: cfg.actionsHtml
      })}

      <div class="rp-body">
        ${renderKpiCards(cfg.kpis, cfg.kpiCta)}

        <section class="fam-card">
          <div class="rp-card-head">
            <h2 class="fam-card-title fam-head-with-ic">${badgeIcon(RP_ICONS.book)}<span>${esc(cfg.subjectsTitle)}</span></h2>
            ${cfg.subjectsActionHtml || ""}
          </div>
          <div class="rp-subj-grid ${cfg.subjectsGridClass ? esc(cfg.subjectsGridClass) : ""}">${cfg.subjectsGridHtml}</div>
        </section>

        <div class="rp-grid-2">
          <section class="fam-card">
            <div class="rp-card-head">
              <h2 class="fam-card-title fam-head-with-ic">${badgeIcon(cfg.leftIcon)}<span>${esc(cfg.leftTitle)}</span></h2>
              ${cfg.leftActionHtml || ""}
            </div>
            ${cfg.leftBodyHtml}
          </section>
          <section class="fam-card">
            <div class="rp-card-head">
              <h2 class="fam-card-title fam-head-with-ic">${badgeIcon(cfg.rightIcon)}<span>${esc(cfg.rightTitle)}</span></h2>
              ${cfg.rightActionHtml || ""}
            </div>
            ${cfg.rightBodyHtml}
          </section>
        </div>
      </div>
    `;
  }

  const RP_TAB_CARET_SVG = `<svg class="fam-deck-caret" viewBox="0 0 16 10" width="14" height="9" aria-hidden="true"><path d="M2.6 2h10.8c1 0 1.5 1.2.8 1.9L8.8 9a1.1 1.1 0 0 1-1.6 0L1.8 3.9C1.1 3.2 1.6 2 2.6 2Z" fill="currentColor"/></svg>`;

  function renderNotebookPanel(cfg) {
    const activeTabObj = cfg.tabs.find((t) => t.id === cfg.activeId) || cfg.tabs[0];
    const toneClass = activeTabObj ? `active-${activeTabObj.tone}` : "active-tone-blue";
    const manyClass = cfg.tabs.length >= 5 ? "is-many-tabs" : "";
    const tabsHtml = cfg.tabs
      .map((t) => {
        const isActive = cfg.activeId === t.id;
        const shortLbl = t.shortLabel || t.label;
        const hasCount = t.count !== "" && t.count !== undefined && t.count !== null;
        const ariaLbl = hasCount ? `${t.label} (${t.count})` : t.label;
        return `
          <button type="button" role="tab" class="fam-deck-tab ${t.tone} ${isActive ? "active" : ""}" ${cfg.attrName}="${esc(t.id)}" aria-selected="${isActive}" aria-label="${esc(ariaLbl)}">
            <span class="fam-deck-row">
              ${t.ic ? `<span class="fam-deck-ic" aria-hidden="true">${t.ic}</span>` : ""}
              <span class="fam-deck-lbl fam-deck-lbl--full">${esc(t.label)}</span>
              <span class="fam-deck-lbl fam-deck-lbl--short">${esc(shortLbl)}</span>
              ${hasCount ? `<span class="fam-deck-cnt">${t.count}</span>` : ""}
            </span>
            ${RP_TAB_CARET_SVG}
          </button>
        `;
      })
      .join("");

    return `
      <section class="fam-panel rp-panel ${toneClass} ${manyClass} ${cfg.panelClass || ""}" aria-label="${esc(cfg.ariaLabel)}">
        <div class="fam-notebook-top">
          <div class="fam-panel-head">
            <h2 class="fam-card-title fam-head-with-ic">
              ${badgeIcon(cfg.titleIcon || RP_ICONS.layers)}
              <span>${esc(cfg.title)}</span>
            </h2>
          </div>
          <div class="fam-tab-deck" role="tablist" aria-label="${esc(cfg.title)}">${tabsHtml}</div>
        </div>
        <div class="fam-notebook-body">
          ${cfg.bodyHtml}
        </div>
      </section>
    `;
  }

  const TP_GRADES = [1, 2, 3, 4, 5];

  const TP_SUBJECTS = [
    {
      id: "tv",
      name: "Tiếng Việt",
      color: "#DC2626",
      bg: "#FFF1F5",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`
    },
    {
      id: "toan",
      name: "Toán",
      color: "#2563EB",
      bg: "#EFF6FF",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="10" y2="10"/><line x1="12" y1="10" x2="14" y2="10"/><line x1="16" y1="10" x2="16" y2="10"/><line x1="8" y1="14" x2="10" y2="14"/><line x1="12" y1="14" x2="14" y2="14"/><line x1="8" y1="18" x2="10" y2="18"/><line x1="12" y1="18" x2="16" y2="18"/></svg>`
    },
    {
      id: "dd",
      name: "Đạo đức",
      color: "#EA580C",
      bg: "#FFF7ED",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`
    },
    {
      id: "tnxh",
      name: "Tự nhiên và Xã hội",
      color: "#16A34A",
      bg: "#ECFDF5",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`
    },
    {
      id: "an",
      name: "Âm nhạc",
      color: "#9333EA",
      bg: "#FAF5FF",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`
    },
    {
      id: "mt",
      name: "Mĩ thuật",
      color: "#DB2777",
      bg: "#FDF2F8",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2Z"/></svg>`
    },
    {
      id: "gdtc",
      name: "Giáo dục thể chất",
      color: "#0284C7",
      bg: "#F0F9FF",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`
    },
    {
      id: "hdtn",
      name: "Hoạt động trải nghiệm",
      color: "#15803D",
      bg: "#F0FDF4",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`
    },
    {
      id: "ta",
      name: "Tiếng Anh",
      color: "#7C3AED",
      bg: "#F5F3FF",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>`
    }
  ];

  function getTeacherAssignedSubjectIds() {
    const seen = new Set();
    const out = [];
    (ui.tpProfile.pairs || []).forEach((pair) => {
      const subjId = String(pair).split(":")[1];
      if (subjId && !seen.has(subjId)) {
        seen.add(subjId);
        out.push(subjId);
      }
    });
    return out;
  }

  function getTeacherOverviewSubjects() {
    const baseList = DATA.teacher.subjects || [];
    if (!ui.tpProfile.customized) return baseList;
    const baseMap = new Map(baseList.map((s) => [s.id, s]));
    const orderIdx = new Map(baseList.map((s, idx) => [s.id, idx]));
    const sortedPairs = [...(ui.tpProfile.pairs || [])].sort((a, b) => {
      const [ga, sa] = a.split(":");
      const [gb, sb] = b.split(":");
      const gDiff = Number(ga) - Number(gb);
      if (gDiff !== 0) return gDiff;
      return (orderIdx.get(sa) ?? 99) - (orderIdx.get(sb) ?? 99);
    });
    return sortedPairs
      .map((pair) => {
        const [gStr, subjId] = pair.split(":");
        const grade = Number(gStr);
        const base = baseMap.get(subjId);
        const tpMeta = TP_SUBJECTS.find((item) => item.id === subjId);
        if (!base && !tpMeta) return null;
        const available = base ? base.available : false;
        const tail = base ? String(base.meta).replace(/^Khối \d+\s*·\s*/i, "") : "Chưa có học liệu";
        return {
          id: subjId,
          grade,
          artKey: (base && base.artKey) || subjId,
          name: (base && base.name) || (tpMeta && tpMeta.name) || subjId,
          meta: `Khối ${grade} · ${tail}`,
          available,
          bg: (base && base.bg) || "#EFF6FF"
        };
      })
      .filter(Boolean);
  }

  function renderTeachingProfileModal() {
    const modal = document.getElementById("tp-modal");
    const draft = ui.tpDraft;
    if (!modal || !draft) return;

    const pairSet = new Set(draft.pairs);
    const checkSvg = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="3.5 8.5 6.5 11.5 12.5 4.5"/></svg>`;
    const caretSvg = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>`;

    const modes = [
      { id: "multi-subj-one-grade", label: "Nhiều môn một khối" },
      { id: "one-subj-multi-grade", label: "Một môn nhiều khối" },
      { id: "multi-subj-multi-grade", label: "Nhiều môn nhiều khối" }
    ];

    let selectorHtml = "";
    let gridHtml = "";
    let quickActionsHtml = "";

    if (draft.mode === "multi-subj-one-grade") {
      selectorHtml = `
        <div class="tp-field">
          <label class="tp-field-label" for="tp-grade-select">Khối phụ trách</label>
          <div class="tp-dropdown">
            <button type="button" id="tp-grade-select" class="tp-select-btn" data-tp-select-toggle aria-haspopup="listbox" aria-expanded="${Boolean(draft.selectOpen)}">
              <span>Khối ${draft.grade}</span>
              <span class="tp-select-caret">${caretSvg}</span>
            </button>
            <div class="tp-select-menu" role="listbox" ${draft.selectOpen ? "" : "hidden"}>
              ${TP_GRADES.map(
                (g) => `
                <button type="button" role="option" class="tp-select-opt ${g === draft.grade ? "active" : ""}" data-tp-pick-grade="${g}" aria-selected="${g === draft.grade}">
                  <span>Khối ${g}</span>
                  ${g === draft.grade ? `<span aria-hidden="true">✓</span>` : ""}
                </button>
              `
              ).join("")}
            </div>
          </div>
        </div>
      `;
      gridHtml = TP_SUBJECTS.map((s) => {
        const pairKey = `${draft.grade}:${s.id}`;
        const checked = pairSet.has(pairKey);
        return `
          <button type="button" class="tp-check-item ${checked ? "is-checked" : ""}" data-tp-toggle-pair="${pairKey}" role="checkbox" aria-checked="${checked}">
            <span class="tp-checkbox" aria-hidden="true">${checked ? checkSvg : ""}</span>
            <span class="tp-sub-ic" style="color:${s.color};background:${s.bg};" aria-hidden="true">${s.icon}</span>
            <span class="tp-sub-name">${esc(s.name)}</span>
          </button>
        `;
      }).join("");
      quickActionsHtml = `
        <button type="button" class="rp-btn-soft" data-tp-bulk="select-grade">Chọn các môn của khối</button>
        <button type="button" class="tp-btn-ghost" data-tp-bulk="clear-grade">Bỏ chọn khối này</button>
      `;
    } else if (draft.mode === "one-subj-multi-grade") {
      const activeSubj = TP_SUBJECTS.find((s) => s.id === draft.subject) || TP_SUBJECTS[0];
      selectorHtml = `
        <div class="tp-field">
          <label class="tp-field-label" for="tp-subj-select">Môn phụ trách</label>
          <div class="tp-dropdown">
            <button type="button" id="tp-subj-select" class="tp-select-btn" data-tp-select-toggle aria-haspopup="listbox" aria-expanded="${Boolean(draft.selectOpen)}">
              <span>${esc(activeSubj.name)}</span>
              <span class="tp-select-caret">${caretSvg}</span>
            </button>
            <div class="tp-select-menu" role="listbox" ${draft.selectOpen ? "" : "hidden"}>
              ${TP_SUBJECTS.map(
                (s) => `
                <button type="button" role="option" class="tp-select-opt ${s.id === draft.subject ? "active" : ""}" data-tp-pick-subj="${s.id}" aria-selected="${s.id === draft.subject}">
                  <span>${esc(s.name)}</span>
                  ${s.id === draft.subject ? `<span aria-hidden="true">✓</span>` : ""}
                </button>
              `
              ).join("")}
            </div>
          </div>
        </div>
      `;
      gridHtml = TP_GRADES.map((g) => {
        const pairKey = `${g}:${draft.subject}`;
        const checked = pairSet.has(pairKey);
        return `
          <button type="button" class="tp-check-item ${checked ? "is-checked" : ""}" data-tp-toggle-pair="${pairKey}" role="checkbox" aria-checked="${checked}">
            <span class="tp-checkbox" aria-hidden="true">${checked ? checkSvg : ""}</span>
            <span class="tp-sub-ic" style="color:${activeSubj.color};background:${activeSubj.bg};" aria-hidden="true">${activeSubj.icon}</span>
            <span class="tp-sub-name">Khối ${g} · ${esc(activeSubj.name)}</span>
          </button>
        `;
      }).join("");
      quickActionsHtml = `
        <button type="button" class="rp-btn-soft" data-tp-bulk="select-all-grades">Chọn tất cả các khối</button>
        <button type="button" class="tp-btn-ghost" data-tp-bulk="clear-subject">Bỏ chọn môn này</button>
      `;
    } else {
      selectorHtml = `
        <div class="tp-field">
          <span class="tp-field-label">Chọn khối để tích môn</span>
          <div class="tp-grade-pills" role="tablist" aria-label="Các khối lớp">
            ${TP_GRADES.map((g) => {
              const cnt = TP_SUBJECTS.filter((s) => pairSet.has(`${g}:${s.id}`)).length;
              return `
                <button type="button" role="tab" class="tp-grade-pill ${g === draft.grade ? "active" : ""}" data-tp-grade-pill="${g}" aria-selected="${g === draft.grade}">
                  <span>Khối ${g}</span>
                  <span class="tp-grade-pill-cnt">${cnt}</span>
                </button>
              `;
            }).join("")}
          </div>
        </div>
      `;
      gridHtml = TP_SUBJECTS.map((s) => {
        const pairKey = `${draft.grade}:${s.id}`;
        const checked = pairSet.has(pairKey);
        return `
          <button type="button" class="tp-check-item ${checked ? "is-checked" : ""}" data-tp-toggle-pair="${pairKey}" role="checkbox" aria-checked="${checked}">
            <span class="tp-checkbox" aria-hidden="true">${checked ? checkSvg : ""}</span>
            <span class="tp-sub-ic" style="color:${s.color};background:${s.bg};" aria-hidden="true">${s.icon}</span>
            <span class="tp-sub-name">${esc(s.name)}</span>
          </button>
        `;
      }).join("");
      quickActionsHtml = `
        <button type="button" class="rp-btn-soft" data-tp-bulk="select-grade">Chọn các môn của khối ${draft.grade}</button>
        <button type="button" class="tp-btn-ghost" data-tp-bulk="clear-grade">Bỏ chọn khối ${draft.grade}</button>
      `;
    }

    const totalCount = draft.pairs.length;
    modal.innerHTML = `
      <div class="modal-card tp-modal">
        <div class="modal-head">
          <div>
            <div class="preview-kicker">Cá nhân hoá thư viện</div>
            <h2 id="tp-modal-title">Hồ sơ giảng dạy</h2>
          </div>
          <button type="button" class="modal-close" data-tp-close aria-label="Đóng">✕</button>
        </div>
        <div class="modal-body">
          <div class="tp-mode-tabs" role="tablist" aria-label="Chế độ chọn giảng dạy">
            ${modes
              .map(
                (m) => `
              <button type="button" role="tab" class="tp-mode-tab ${draft.mode === m.id ? "active" : ""}" data-tp-mode="${m.id}" aria-selected="${draft.mode === m.id}">
                ${esc(m.label)}
              </button>
            `
              )
              .join("")}
          </div>
          ${selectorHtml}
          <div class="tp-check-grid">${gridHtml}</div>
          <div class="tp-quick-actions">${quickActionsHtml}</div>
        </div>
        <div class="modal-foot">
          <div class="tp-counter ${totalCount === 0 ? "is-warn" : ""}">
            ${totalCount} cặp khối–môn đã chọn${totalCount === 0 ? " (chọn ít nhất 1)" : ""}
          </div>
          <div class="tp-foot-actions">
            <button type="button" class="btn-secondary" data-tp-close>Để sau</button>
            <button type="button" class="btn-primary" data-tp-save ${totalCount === 0 ? "disabled" : ""}>Lưu lựa chọn</button>
          </div>
        </div>
      </div>
    `;
  }

  function ensureTeachingProfileModal() {
    let modal = document.getElementById("tp-modal");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = "tp-modal";
    modal.className = "modal-backdrop";
    modal.hidden = true;
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "tp-modal-title");
    document.body.appendChild(modal);

    modal.addEventListener("click", (e) => {
      if (e.target === modal || e.target.closest("[data-tp-close]")) {
        modal.hidden = true;
        return;
      }
      const draft = ui.tpDraft;
      if (!draft) return;

      if (e.target.closest("[data-tp-select-toggle]")) {
        draft.selectOpen = !draft.selectOpen;
        renderTeachingProfileModal();
        return;
      }

      const pickGradeBtn = e.target.closest("[data-tp-pick-grade]");
      if (pickGradeBtn) {
        const nextGrade = Number(pickGradeBtn.dataset.tpPickGrade);
        const subjs = Array.from(new Set(draft.pairs.map((p) => p.split(":")[1]).filter(Boolean)));
        draft.grade = nextGrade;
        draft.pairs = subjs.map((sid) => `${nextGrade}:${sid}`);
        draft.selectOpen = false;
        renderTeachingProfileModal();
        return;
      }

      const pickSubjBtn = e.target.closest("[data-tp-pick-subj]");
      if (pickSubjBtn) {
        const nextSubj = pickSubjBtn.dataset.tpPickSubj;
        const grades = Array.from(new Set(draft.pairs.map((p) => Number(p.split(":")[0])).filter((g) => g >= 1 && g <= 5)));
        draft.subject = nextSubj;
        draft.pairs = grades.map((g) => `${g}:${nextSubj}`);
        draft.selectOpen = false;
        renderTeachingProfileModal();
        return;
      }

      if (draft.selectOpen && !e.target.closest(".tp-dropdown")) {
        draft.selectOpen = false;
      }

      const modeBtn = e.target.closest("[data-tp-mode]");
      if (modeBtn) {
        const nextMode = modeBtn.dataset.tpMode;
        if (nextMode !== draft.mode) {
          if (nextMode === "multi-subj-one-grade") {
            const existingOnGrade = draft.pairs.filter((p) => p.startsWith(`${draft.grade}:`));
            if (!existingOnGrade.length && draft.pairs.length) {
              const subjs = Array.from(new Set(draft.pairs.map((p) => p.split(":")[1]).filter(Boolean)));
              draft.pairs = subjs.map((sid) => `${draft.grade}:${sid}`);
            } else if (existingOnGrade.length) {
              draft.pairs = existingOnGrade;
            }
          } else if (nextMode === "one-subj-multi-grade") {
            const forSubj = draft.pairs.filter((p) => p.endsWith(`:${draft.subject}`));
            if (forSubj.length) {
              draft.pairs = forSubj;
            } else {
              const grades = Array.from(new Set(draft.pairs.map((p) => Number(p.split(":")[0])).filter((g) => g >= 1 && g <= 5)));
              draft.pairs = (grades.length ? grades : [draft.grade]).map((g) => `${g}:${draft.subject}`);
            }
          }
          draft.mode = nextMode;
          draft.selectOpen = false;
          renderTeachingProfileModal();
        }
        return;
      }

      const gradePill = e.target.closest("[data-tp-grade-pill]");
      if (gradePill) {
        draft.grade = Number(gradePill.dataset.tpGradePill);
        renderTeachingProfileModal();
        return;
      }

      const toggleBtn = e.target.closest("[data-tp-toggle-pair]");
      if (toggleBtn) {
        const key = toggleBtn.dataset.tpTogglePair;
        const idx = draft.pairs.indexOf(key);
        if (idx >= 0) {
          draft.pairs.splice(idx, 1);
        } else {
          draft.pairs.push(key);
        }
        renderTeachingProfileModal();
        return;
      }

      const bulkBtn = e.target.closest("[data-tp-bulk]");
      if (bulkBtn) {
        const action = bulkBtn.dataset.tpBulk;
        if (action === "select-grade") {
          const set = new Set(draft.pairs);
          TP_SUBJECTS.forEach((s) => set.add(`${draft.grade}:${s.id}`));
          draft.pairs = Array.from(set);
        } else if (action === "clear-grade") {
          draft.pairs = draft.pairs.filter((p) => !p.startsWith(`${draft.grade}:`));
        } else if (action === "select-all-grades") {
          const set = new Set(draft.pairs);
          TP_GRADES.forEach((g) => set.add(`${g}:${draft.subject}`));
          draft.pairs = Array.from(set);
        } else if (action === "clear-subject") {
          draft.pairs = draft.pairs.filter((p) => !p.endsWith(`:${draft.subject}`));
        }
        renderTeachingProfileModal();
        return;
      }

      if (e.target.closest("[data-tp-save]") && draft.pairs.length > 0) {
        ui.tpProfile = {
          mode: draft.mode,
          grade: draft.grade,
          subject: draft.subject,
          pairs: [...draft.pairs],
          customized: true
        };
        DATA.teacher.profile.subjectCount = ui.tpProfile.pairs.length;
        modal.hidden = true;
        renderCurrent();
        const api = appApi();
        if (api && typeof api.refreshLibrary === "function") {
          api.refreshLibrary();
        }
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) {
        if (ui.tpDraft && ui.tpDraft.selectOpen) {
          ui.tpDraft.selectOpen = false;
          renderTeachingProfileModal();
          return;
        }
        modal.hidden = true;
      }
    });

    return modal;
  }

  function openTeachingProfileModal() {
    ui.tpDraft = {
      mode: ui.tpProfile.mode,
      grade: ui.tpProfile.grade,
      subject: ui.tpProfile.subject,
      pairs: [...(ui.tpProfile.pairs || [])],
      selectOpen: false
    };
    const modal = ensureTeachingProfileModal();
    modal.hidden = false;
    renderTeachingProfileModal();
  }

  function parseResourceCount(meta) {
    const m = String(meta || "").match(/(\d+)\s*học\s*liệu/i);
    return m ? Number(m[1]) || 0 : 0;
  }

  function resolveMaterialLibTarget(meta, fallback) {
    const s = String(meta || "");
    const gradeMatch = s.match(/(\d)/);
    const grade = gradeMatch ? Number(gradeMatch[1]) : 2;
    const low = s.toLowerCase();
    if (low.includes("toán")) return `${grade}:toan`;
    if (low.includes("tiếng việt")) return `${grade}:tv`;
    if (low.includes("tiếng anh")) return `${grade}:ta`;
    if (low.includes("tự nhiên")) return `${grade}:tnxh`;
    if (low.includes("đạo đức")) return `${grade}:dd`;
    if (low.includes("âm nhạc")) return `${grade}:an`;
    return fallback;
  }

  function getSubjectTone(subjId) {
    const map = {
      toan: { accent: "#2563EB", softBg: "#EFF6FF", border: "#BFDBFE" },
      tv: { accent: "#E11D48", softBg: "#FFF1F5", border: "#FECDD3" },
      tnxh: { accent: "#16A34A", softBg: "#ECFDF5", border: "#BBF7D0" },
      dd: { accent: "#EA580C", softBg: "#FFF7ED", border: "#FED7AA" },
      an: { accent: "#9333EA", softBg: "#FAF5FF", border: "#E9D5FF" },
      ta: { accent: "#7C3AED", softBg: "#F5F3FF", border: "#DDD6FE" },
      mt: { accent: "#DB2777", softBg: "#FDF2F8", border: "#FBCFE8" },
      gdtc: { accent: "#0284C7", softBg: "#F0F9FF", border: "#BAE6FD" },
      hdtn: { accent: "#15803D", softBg: "#F0FDF4", border: "#BBF7D0" }
    };
    return map[subjId] || { accent: "#2563EB", softBg: "#EFF6FF", border: "#BFDBFE" };
  }

  function renderTeacherOverview() {
    const t = DATA.teacher;
    const visibleSubjects = getTeacherOverviewSubjects();
    const availSubjects = visibleSubjects.filter((s) => s.available);
    const lockedSubjects = visibleSubjects.filter((s) => !s.available);
    const firstAvail = availSubjects[0];
    const defaultLibTarget = firstAvail ? `${firstAvail.grade || 2}:${firstAvail.id}` : "2:toan";

    const totalStudents = t.classes.reduce((sum, c) => sum + (Number(c.totalStudents) || 0), 0);
    const totalActiveWeek = t.classes.reduce((sum, c) => sum + (Number(c.activeWeek) || 0), 0);
    const activeClassCount = t.classes.filter((c) => (Number(c.totalStudents) || 0) > 0).length;

    const mainSubjects = availSubjects.length > 0 ? availSubjects : visibleSubjects;
    const subjectsGridHtml = mainSubjects
      .map((s) => {
        const tone = getSubjectTone(s.id);
        const count = parseResourceCount(s.meta);
        const gradeVal = s.grade || 2;
        const target = `${gradeVal}:${s.available ? s.id : "toan"}`;
        const pillText = s.available ? (count > 0 ? `${count} học liệu` : "Sẵn sàng") : "Chưa mở gói";
        return `
          <button
            type="button"
            class="gv-subj-tile${s.available ? "" : " is-muted"}"
            style="--sc:${tone.accent};--sbg:${tone.softBg};--sbd:${tone.border};"
            data-rp-open-lib="${esc(target)}"
          >
            <span class="gv-subj-art" aria-hidden="true">${subjectArt(s.artKey || s.id)}</span>
            <span class="gv-subj-body">
              <span class="gv-subj-top">
                <span class="gv-subj-name">${esc(s.name)}</span>
              </span>
              <span class="gv-subj-meta-row">
                <span class="gv-subj-grade">Khối ${gradeVal}</span>
                <span class="gv-subj-pill">${esc(pillText)}</span>
              </span>
            </span>
            <span class="gv-subj-arrow" aria-hidden="true">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 10h10M11 6l4 4-4 4"/></svg>
            </span>
          </button>
        `;
      })
      .join("");

    const lockedHtml =
      availSubjects.length > 0 && lockedSubjects.length > 0
        ? `
          <div class="gv-subj-locked">
            <span class="gv-subj-locked-lbl">Chưa mở gói học liệu:</span>
            <div class="gv-subj-locked-list">
              ${lockedSubjects
                .map((s) => {
                  const tone = getSubjectTone(s.id);
                  return `<button type="button" class="gv-locked-pill" style="--sc:${tone.accent};--sbg:${tone.softBg};" data-rp-action="personalize-lib" title="Tuỳ chỉnh môn phụ trách">${esc(s.name)}</button>`;
                })
                .join("")}
            </div>
          </div>
        `
        : "";

    const classesHtml = t.classes
      .map((c, idx) => {
        const tone = getClassTone(c, idx);
        const total = Number(c.totalStudents) || 0;
        const week = Number(c.activeWeek) || 0;
        const assigns = Number(c.activeAssignments) || 0;
        const isEmpty = total <= 0;
        const pct = isEmpty ? 0 : Math.min(100, Math.round((week / total) * 100));
        const chips = (c.studentChips || []).slice(0, 3);
        const extra = Math.max(0, total - chips.length);
        const subHtml = isEmpty
          ? `<div class="gv-class-empty">Chưa có học sinh · Gửi mã lớp <strong>${esc(c.code)}</strong> để mời học sinh tham gia</div>`
          : `
            <div class="gv-class-stats">
              <div class="gv-mini-avs" aria-hidden="true">
                ${chips.map((ch) => `<span class="gv-mini-av">${esc(ch)}</span>`).join("")}
                ${extra > 0 ? `<span class="gv-mini-av is-more">+${extra}</span>` : ""}
              </div>
              <div class="gv-class-prog-wrap">
                <div class="gv-class-prog-txt"><span><strong>${week}/${total}</strong> em vào tuần này</span>${assigns > 0 ? `<span>· ${assigns} bài đang giao</span>` : ""}</div>
                <div class="gv-class-prog" aria-hidden="true"><i style="width:${pct}%;"></i></div>
              </div>
            </div>
          `;
        return `
          <div class="gv-class-row is-${tone}" data-rp-open-class="${esc(c.id)}" role="button" tabindex="0">
            <span class="gv-class-badge">${esc(c.shortBadge)}</span>
            <div class="gv-class-main">
              <div class="gv-class-head">
                <span class="gv-class-name">${esc(c.name)}</span>
                <span class="gv-tag-grade">Khối ${c.grade}</span>
                ${c.code ? `<span class="gv-tag-code">Mã ${esc(c.code)}</span>` : ""}
              </div>
              ${subHtml}
            </div>
            <button type="button" class="gv-row-cta" data-rp-open-class="${esc(c.id)}">Vào lớp ›</button>
          </div>
        `;
      })
      .join("");

    const recentHtml = t.recentMaterials
      .map((m) => {
        const isQuiz = m.kind === "quiz";
        const parts = String(m.meta || "").split("·").map((x) => x.trim()).filter(Boolean);
        const subjTag = parts[0] || "Học liệu";
        const kindTag = parts[1] || (isQuiz ? "Bộ bài tập" : "Slide ôn tập");
        const target = resolveMaterialLibTarget(m.meta, defaultLibTarget);
        const subjLow = subjTag.toLowerCase();
        const subjCls = subjLow.includes("toán")
          ? "is-blue"
          : subjLow.includes("tiếng việt")
            ? "is-rose"
            : subjLow.includes("tiếng anh")
              ? "is-violet"
              : subjLow.includes("tự nhiên")
                ? "is-green"
                : "is-amber";
        return `
          <div class="gv-mat-row">
            <span class="gv-mat-ic ${isQuiz ? "is-quiz" : "is-slide"}" aria-hidden="true">${isQuiz ? RP_ICONS.quiz : RP_ICONS.slide}</span>
            <div class="gv-mat-main">
              <div class="gv-mat-title">${esc(m.title)}</div>
              <div class="gv-mat-tags">
                <span class="gv-mat-tag ${subjCls}">${esc(subjTag)}</span>
                <span class="gv-mat-kind">${esc(kindTag)}</span>
              </div>
            </div>
            <button type="button" class="gv-row-cta" data-rp-open-lib="${esc(target)}">Mở ›</button>
          </div>
        `;
      })
      .join("");

    return `
      <div class="gv-overview">
        <header class="rp-sky-banner rp-sky-banner--deep rp-sky-banner--no-top gv-hero">
          ${renderHeroSkySvg(false)}
          <div class="gv-hero-grid">
            <div class="gv-hero-left">
              <h1 class="rp-hero-title gv-hero-title">Chào thầy cô! Hôm nay muốn chuẩn bị gì?</h1>
              <p class="rp-hero-sub gv-hero-sub">Kho học liệu chuẩn chương trình đã sẵn sàng để trình chiếu tại lớp và giao bài về nhà.</p>
              <div class="gv-hero-toolbar">
                <div class="rp-sky-search gv-hero-search">
                  ${SEARCH_SVG}
                  <input type="search" data-rp-global-search value="${esc(ui.searchQuery)}" placeholder="Tìm bài, học liệu… (vd: phép nhân, Unit 9)" aria-label="Tìm bài, học liệu" />
                </div>
                <button type="button" class="fam-btn yellow" data-rp-open-lib="${defaultLibTarget}">
                  <span class="fam-btn-ic" aria-hidden="true">${RP_ICONS.book}</span>
                  <span>Mở thư viện</span>
                </button>
              </div>
            </div>
            <div class="gv-hero-visual" aria-hidden="true">
              <img class="gv-hero-teachers" src="./assets/illustrations/hero-teachers.png" alt="" />
            </div>
          </div>
        </header>

        <div class="rp-body gv-body">
          <div class="gv-kpi-grid">
            <div class="gv-kpi-card tone-blue">
              <span class="rp-kpi-ic blue" aria-hidden="true">${RP_ICONS.book}</span>
              <div class="gv-kpi-meta">
                <div class="gv-kpi-val">${visibleSubjects.length}</div>
                <div class="gv-kpi-lbl">Môn phụ trách</div>
                <div class="gv-kpi-sub">${availSubjects.length} môn có sẵn học liệu</div>
              </div>
            </div>
            <div class="gv-kpi-card tone-green">
              <span class="rp-kpi-ic green" aria-hidden="true">${RP_ICONS.users}</span>
              <div class="gv-kpi-meta">
                <div class="gv-kpi-val">${t.classes.length}</div>
                <div class="gv-kpi-lbl">Lớp đang dạy</div>
                <div class="gv-kpi-sub">${activeClassCount} lớp đang hoạt động</div>
              </div>
            </div>
            <div class="gv-kpi-card tone-amber">
              <span class="rp-kpi-ic amber" aria-hidden="true">${RP_ICONS.star}</span>
              <div class="gv-kpi-meta">
                <div class="gv-kpi-val">${totalStudents}</div>
                <div class="gv-kpi-lbl">Học sinh</div>
                <div class="gv-kpi-sub">${totalActiveWeek} em vào học tuần này</div>
              </div>
            </div>
          </div>

          <section class="fam-card gv-section">
            <div class="rp-card-head gv-section-head">
              <div class="gv-head-left">
                <h2 class="fam-card-title fam-head-with-ic">${badgeIcon(RP_ICONS.book)}<span>Môn tôi phụ trách</span></h2>
                <span class="gv-ready-pill">${availSubjects.length} môn sẵn sàng</span>
              </div>
              <button type="button" class="rp-link-action" data-rp-action="personalize-lib">Cá nhân hoá</button>
            </div>
            <div class="gv-subj-grid">${subjectsGridHtml}</div>
            ${lockedHtml}
          </section>

          <div class="gv-grid-2">
            <section class="fam-card gv-section">
              <div class="rp-card-head gv-section-head">
                <h2 class="fam-card-title fam-head-with-ic">${badgeIcon(RP_ICONS.users)}<span>Lớp tôi quản lý</span></h2>
                <button type="button" class="rp-link-action" data-rp-nav="classes">Tất cả lớp ›</button>
              </div>
              <div class="gv-class-list">${classesHtml}</div>
            </section>
            <section class="fam-card gv-section">
              <div class="rp-card-head gv-section-head">
                <h2 class="fam-card-title fam-head-with-ic">${badgeIcon(RP_ICONS.layers)}<span>Học liệu mới cập nhật</span></h2>
              </div>
              <div class="gv-mat-list">${recentHtml}</div>
            </section>
          </div>
        </div>
      </div>
    `;
  }

  const COPY_SVG = `<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="5.5" y="5.5" width="7.5" height="8.5" rx="1.8" stroke="currentColor" stroke-width="1.4"/><path d="M10.5 5.5V3.8A1.8 1.8 0 0 0 8.7 2H4.3A1.8 1.8 0 0 0 2.5 3.8v6.4a1.8 1.8 0 0 0 1.8 1.8h1.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`;

  function getClassTone(cls, idx) {
    const map = { 3: "blue", 1: "violet", 4: "teal", 5: "amber", 2: "blue" };
    return (cls && map[cls.grade]) || ["blue", "violet", "teal", "amber"][idx % 4];
  }

  function renderTeacherClasses() {
    const t = DATA.teacher;
    if (!ui.teacherClassId) {
      const totalStudents = t.classes.reduce((s, c) => s + c.totalStudents, 0);
      const totalAssignments = t.classes.reduce((s, c) => s + c.activeAssignments, 0);
      const totalActiveWeek = t.classes.reduce((s, c) => s + c.activeWeek, 0);
      const activeClassCount = t.classes.filter((c) => c.totalStudents > 0).length;
      const emptyClassCount = t.classes.length - activeClassCount;

      const q = ui.teacherClassSearch.trim().toLowerCase();
      const filteredClasses = t.classes.filter((c) => {
        if (ui.teacherClassFilter === "active" && c.totalStudents <= 0) return false;
        if (ui.teacherClassFilter === "empty" && c.totalStudents > 0) return false;
        if (!q) return true;
        const hay = `${c.name} ${c.code} ${c.shortBadge} khối ${c.grade}`.toLowerCase();
        return hay.includes(q);
      });

      const cardsHtml = filteredClasses.length
        ? `<div class="rp-class-grid">
            ${filteredClasses
              .map((c, idx) => {
                const origIdx = Math.max(0, t.classes.indexOf(c));
                const tone = getClassTone(c, origIdx || idx);
                const isEmpty = c.totalStudents <= 0;
                const isCopied = ui.copiedClassCode === c.code;
                const weekPct = isEmpty ? 0 : Math.min(100, Math.round((c.activeWeek / c.totalStudents) * 100));
                const inactiveCount = Math.max(0, c.totalStudents - c.activeWeek);
                const latestAssign = (c.assignmentsList && c.assignmentsList[0]) || null;
                const chips = (c.studentChips || []).slice(0, 4);
                const overflowCount = Math.max(0, c.totalStudents - chips.length);

                const bodySectionHtml = isEmpty
                  ? `
                    <div class="rp-class-empty-panel">
                      ${emptyIllus("classroom", "sm")}
                      <div class="rp-class-empty-copy">
                        <div class="rp-class-empty-title">Chưa có học sinh tham gia</div>
                        <div class="rp-class-empty-sub">Tạo ngày ${esc(c.createdAt)} · Gửi mã <strong>${esc(c.code)}</strong> hoặc nhập danh sách lớp để bắt đầu giao bài.</div>
                      </div>
                    </div>
                  `
                  : `
                    <div class="rp-class-kpis">
                      <div class="rp-class-kpi-tile">
                        <strong class="rp-class-kpi-val">${c.totalStudents}</strong>
                        <span>Học sinh</span>
                      </div>
                      <div class="rp-class-kpi-tile">
                        <strong class="rp-class-kpi-val">${c.activeWeek}/${c.totalStudents}</strong>
                        <span>Vào tuần này</span>
                      </div>
                      <div class="rp-class-kpi-tile">
                        <strong class="rp-class-kpi-val">${c.activeAssignments}</strong>
                        <span>Bài đang giao</span>
                      </div>
                    </div>
                    <div class="rp-class-activity">
                      <div class="rp-class-activity-head">
                        <span>Tiến độ vào học tuần này</span>
                        <strong>${c.activeWeek}/${c.totalStudents} em · ${weekPct}%</strong>
                      </div>
                      <div class="rp-class-prog-track" aria-hidden="true">
                        <div class="rp-class-prog-fill" style="width:${weekPct}%;"></div>
                      </div>
                    </div>
                    <div class="rp-class-roster-row">
                      <div class="rp-class-av-stack" aria-hidden="true">
                        ${chips.map((ch, chipIdx) => `<span class="rp-class-av av-c${chipIdx % 4}">${esc(ch)}</span>`).join("")}
                        ${overflowCount > 0 ? `<span class="rp-class-av is-more">+${overflowCount}</span>` : ""}
                      </div>
                      <div class="rp-class-recent" title="${esc(latestAssign ? latestAssign.title : `Tạo ngày ${c.createdAt}`)}">
                        ${latestAssign ? `Gần nhất: <strong>${esc(latestAssign.title)}</strong>` : `Tạo ngày ${esc(c.createdAt)}`}
                      </div>
                    </div>
                  `;

                const statusHtml = isEmpty
                  ? `<span class="rp-class-status idle">Sẵn sàng thiết lập</span>`
                  : `<span class="rp-class-status ok" title="${esc(c.statusFooter)}${inactiveCount > 0 ? ` · ${inactiveCount} em chưa vào tuần này` : ""}"><span class="rp-class-dot" aria-hidden="true"></span>${esc(c.statusFooter)}</span>`;

                const quickBtnHtml = isEmpty
                  ? `<button type="button" class="rp-btn-soft" data-rp-open-class="${esc(c.id)}" data-rp-open-tab="students">+ Thêm HS</button>`
                  : `<button type="button" class="rp-btn-soft" data-rp-open-class="${esc(c.id)}" data-rp-open-tab="assignments">Giao bài</button>`;

                return `
                  <article class="rp-class-card tone-${tone} ${isEmpty ? "is-empty" : ""}" data-rp-class-card="${esc(c.id)}">
                    <div class="rp-class-head">
                      <div class="rp-class-head-left">
                        <span class="rp-class-badge">${esc(c.shortBadge)}</span>
                        <div class="rp-class-head-info">
                          <div class="rp-class-title">${esc(c.name)}</div>
                          <div class="rp-class-meta-row">
                            <span class="rp-class-grade-pill">Khối ${c.grade}</span>
                            <button type="button" class="rp-class-code-btn ${isCopied ? "is-copied" : ""}" data-rp-copy-code="${esc(c.code)}" title="Sao chép mã lớp">
                              ${isCopied ? "✓ Đã chép" : `Mã ${esc(c.code)} ${COPY_SVG}`}
                            </button>
                          </div>
                        </div>
                      </div>
                      <span class="rp-badge ${isEmpty ? "blue" : "ok"}">${isEmpty ? "Lớp mới" : "Đang hoạt động"}</span>
                    </div>
                    <div class="rp-class-body">
                      ${bodySectionHtml}
                    </div>
                    <div class="rp-class-foot">
                      <div class="rp-class-foot-left">${statusHtml}</div>
                      <div class="rp-class-actions">
                        ${quickBtnHtml}
                        <button type="button" class="rp-btn-blue" data-rp-open-class="${esc(c.id)}">Vào lớp →</button>
                      </div>
                    </div>
                  </article>
                `;
              })
              .join("")}
          </div>`
        : `
          <div class="fam-card rp-class-empty-state">
            ${emptyIllus("search", "lg")}
            <div style="font-size:15px;font-weight:800;color:var(--ink);">Không tìm thấy lớp học phù hợp</div>
            <div class="rp-row-sub">Thử xoá bộ lọc hoặc nhập lại tên lớp, khối, mã lớp khác.</div>
            <button type="button" class="rp-btn-blue" data-rp-class-filter="all" data-rp-reset-search="1">Xem tất cả lớp</button>
          </div>
        `;

      return `
        ${renderSkyBanner({
          eyebrow: "LỚP HỌC ĐANG DẠY",
          title: "Lớp của tôi",
          showSearch: false,
          actionsHtml: `<button type="button" class="fam-btn yellow" data-rp-action="create-class">+ Tạo lớp mới</button>`
        })}
        <div class="rp-body">
          <div class="rp-kpi-grid is-4 rp-class-overview-kpis">
            <div class="rp-kpi-card">
              <span class="rp-kpi-ic blue" aria-hidden="true">${RP_ICONS.users}</span>
              <div class="rp-kpi-meta">
                <div class="rp-kpi-val">${t.classes.length} lớp</div>
                <div class="rp-kpi-lbl">Lớp đang dạy</div>
              </div>
            </div>
            <div class="rp-kpi-card">
              <span class="rp-kpi-ic green" aria-hidden="true">${RP_ICONS.star}</span>
              <div class="rp-kpi-meta">
                <div class="rp-kpi-val">${totalStudents} em</div>
                <div class="rp-kpi-lbl">Tổng học sinh</div>
              </div>
            </div>
            <div class="rp-kpi-card">
              <span class="rp-kpi-ic amber" aria-hidden="true">${RP_ICONS.quiz}</span>
              <div class="rp-kpi-meta">
                <div class="rp-kpi-val">${totalAssignments} bài</div>
                <div class="rp-kpi-lbl">Bài đang giao</div>
              </div>
            </div>
            <div class="rp-kpi-card">
              <span class="rp-kpi-ic warm" aria-hidden="true">${RP_ICONS.flame}</span>
              <div class="rp-kpi-meta">
                <div class="rp-kpi-val">${totalActiveWeek}/${totalStudents} em</div>
                <div class="rp-kpi-lbl">Vào học tuần này</div>
              </div>
            </div>
          </div>

          <div class="rp-class-toolbar">
            <div class="rp-tabs-bar" role="tablist" aria-label="Lọc lớp học">
              <button type="button" class="rp-tab-pill ${ui.teacherClassFilter === "all" ? "active" : ""}" data-rp-class-filter="all">Tất cả (${t.classes.length})</button>
              <button type="button" class="rp-tab-pill ${ui.teacherClassFilter === "active" ? "active" : ""}" data-rp-class-filter="active">Đang hoạt động (${activeClassCount})</button>
              <button type="button" class="rp-tab-pill ${ui.teacherClassFilter === "empty" ? "active" : ""}" data-rp-class-filter="empty">Chưa có học sinh (${emptyClassCount})</button>
            </div>
            <div class="rp-class-search">
              ${SEARCH_SVG}
              <input type="search" data-rp-class-search value="${esc(ui.teacherClassSearch)}" placeholder="Tìm tên lớp, khối, mã lớp…" aria-label="Tìm lớp học" />
            </div>
          </div>

          ${cardsHtml}
        </div>
      `;
    }

    const cls = t.classes.find((c) => c.id === ui.teacherClassId) || t.classes[0];
    const detailCopied = ui.copiedClassCode === cls.code;
    const subTabs = [
      { id: "overview", label: "Tổng quan", count: "", tone: "tone-blue", ic: RP_ICONS.book },
      { id: "students", label: "Học sinh", count: cls.totalStudents, tone: "tone-indigo", ic: RP_ICONS.users },
      { id: "assignments", label: "Bài giao", count: cls.activeAssignments, tone: "tone-violet", ic: RP_ICONS.quiz },
      { id: "scores", label: "Kết quả", count: "", tone: "tone-teal", ic: RP_ICONS.chart },
      { id: "assistant", label: "Hỏi trợ lý", count: cls.assistantLogs.length, tone: "tone-green", ic: "" },
      { id: "settings", label: "Cài đặt", count: "", tone: "tone-amber", ic: RP_ICONS.shield }
    ];

    let bodyHtml = "";
    if (ui.teacherClassTab === "overview") {
      bodyHtml = `
        <div class="rp-grid-2">
          <div style="display:flex;flex-direction:column;gap:16px;">
            <section class="fam-card">
              <h3 class="rp-card-title" style="margin-bottom:8px;">Việc cần làm trước</h3>
              <div style="padding:12px 14px;border-radius:12px;background:#ECFDF5;color:#065F46;font-size:13.5px;font-weight:600;">
                Không có việc cần làm. Lớp đang ổn.
              </div>
            </section>
            <section class="fam-card">
              <div class="rp-card-head">
                <h3 class="rp-card-title">Bài đang giao</h3>
                <button type="button" class="rp-link-action" data-rp-class-tab="assignments">Xem tất cả ›</button>
              </div>
              <div class="rp-row-list">
                ${
                  cls.assignmentsList.length
                    ? cls.assignmentsList
                        .slice(0, 4)
                        .map((a) => {
                          const total = Math.max(1, a.done + a.doing + a.todo);
                          const donePct = Math.round((a.done / total) * 100);
                          const doingPct = Math.round((a.doing / total) * 100);
                          return `
                        <div class="rp-row-item">
                          <div style="flex:1;min-width:0;">
                            <div class="rp-row-title">${esc(a.title)}</div>
                            <div class="rp-row-sub">${esc(a.subject)} · ${esc(a.mode)} · ${esc(a.due)}</div>
                            <div class="rp-assign-bar" aria-hidden="true">
                              <span class="seg-done" style="width:${donePct}%;"></span>
                              <span class="seg-doing" style="width:${doingPct}%;"></span>
                            </div>
                            <div style="font-size:11.5px;color:#475569;">${a.done} xong · ${a.doing} đang làm · ${a.todo} chưa làm</div>
                          </div>
                          <span class="rp-badge ${a.closed ? "idle" : "blue"}">${esc(a.due)}</span>
                        </div>
                      `;
                        })
                        .join("")
                    : `<div class="rp-empty-inline">${emptyIllus("clipboard", "md")}<div class="rp-empty-sub">Chưa có bài nào được giao cho lớp này.</div></div>`
                }
              </div>
            </section>
          </div>
          <div style="display:flex;flex-direction:column;gap:16px;">
            <section class="fam-card">
              <h3 class="rp-card-title" style="margin-bottom:8px;">Tuần này</h3>
              <p class="rp-row-sub" style="font-size:13px;">
                <strong>${cls.activeWeek}/${cls.totalStudents}</strong> em đã vào học · <strong>${cls.activeAssignments}</strong> bài đang giao.
              </p>
              <button type="button" class="rp-btn-soft" style="margin-top:10px;" data-rp-class-tab="students">Xem danh sách học sinh</button>
            </section>
            <section class="fam-card">
              <h3 class="rp-card-title" style="margin-bottom:10px;">Kỹ năng cần ôn (60 ngày qua)</h3>
              ${
                cls.skills.length
                  ? cls.skills
                      .map(
                        (s) => `
                    <div style="margin-bottom:10px;">
                      <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:700;margin-bottom:4px;"><span>${esc(s.name)}</span><span>${s.pct}%</span></div>
                      <div class="rp-progress-line"><div class="rp-progress-fill" style="width:${s.pct}%;"></div></div>
                    </div>
                  `
                      )
                      .join("")
                  : `<div class="rp-row-sub">Chưa đủ dữ liệu kỹ năng.</div>`
              }
            </section>
            <section class="fam-card">
              <h3 class="rp-card-title" style="margin-bottom:6px;">Học sinh đăng nhập thế nào</h3>
              <p class="rp-row-sub" style="margin-bottom:10px;">Mã lớp <strong>${esc(cls.code)}</strong> kèm mã riêng từng em để học sinh vào lớp nhanh không cần email.</p>
              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                <button type="button" class="rp-class-code-btn ${detailCopied ? "is-copied" : ""}" data-rp-copy-code="${esc(cls.code)}" title="Sao chép mã lớp" style="height:34px;padding:0 12px;font-size:12.5px;">
                  ${detailCopied ? "✓ Đã chép" : `Mã ${esc(cls.code)} ${COPY_SVG}`}
                </button>
                <button type="button" class="rp-btn-soft" data-rp-action="copy-parent-guide">Chép hướng dẫn gửi phụ huynh</button>
              </div>
            </section>
          </div>
        </div>
      `;
    } else if (ui.teacherClassTab === "students") {
      const filtered = cls.studentsList.filter((s) => {
        if (ui.teacherStudentFilter === "inactive") return s.inactiveWeek;
        if (ui.teacherStudentFilter === "locked") return s.locked;
        return true;
      });
      bodyHtml = `
        <div class="rp-grid-2" style="grid-template-columns:minmax(0,1.65fr) minmax(280px,1fr);">
          <section class="fam-card">
            <div class="rp-card-head">
              <h3 class="rp-card-title">Danh sách học sinh</h3>
              <div class="rp-tabs-bar">
                <button type="button" class="rp-tab-pill ${ui.teacherStudentFilter === "all" ? "active" : ""}" data-rp-stu-filter="all">Tất cả ${cls.studentsList.length}</button>
                <button type="button" class="rp-tab-pill ${ui.teacherStudentFilter === "inactive" ? "active" : ""}" data-rp-stu-filter="inactive">Chưa vào tuần này ${cls.studentsList.filter((s) => s.inactiveWeek).length}</button>
                <button type="button" class="rp-tab-pill ${ui.teacherStudentFilter === "locked" ? "active" : ""}" data-rp-stu-filter="locked">Bị khoá 0</button>
              </div>
            </div>
            <div class="rp-table-wrap">
              <table class="rp-table">
                <thead><tr><th>Học sinh</th><th>Mã đăng nhập</th><th>Mã PIN</th><th>Vào gần nhất</th><th>Thao tác</th></tr></thead>
                <tbody>
                  ${
                    filtered.length
                      ? filtered
                          .map(
                            (s) => `
                        <tr>
                          <td><strong>${esc(s.name)}</strong>${s.inactiveWeek ? ` <div><span class="rp-badge warn" style="margin-top:3px;">Chưa vào tuần này</span></div>` : ""}</td>
                          <td><strong>${esc(s.loginCode)}</strong><div class="rp-row-sub">Phụ huynh: ${esc(s.parentCode)}</div></td>
                          <td>${esc(s.pin)}</td>
                          <td>${esc(s.lastSeen)}</td>
                          <td><button type="button" class="rp-btn-soft" data-rp-action="issue-pin" data-rp-student-name="${esc(s.name)}">Cấp PIN và in</button></td>
                        </tr>
                      `
                          )
                          .join("")
                      : `<tr><td colspan="5"><div class="rp-table-empty">${emptyIllus("classroom", "md")}<span>Chưa có học sinh nào trong nhóm lọc này.</span></div></td></tr>`
                  }
                </tbody>
              </table>
            </div>
          </section>
          <div style="display:flex;flex-direction:column;gap:16px;">
            <section class="fam-card">
              <h3 class="rp-card-title" style="margin-bottom:8px;">Thêm học sinh</h3>
              <div class="rp-field" style="margin-bottom:10px;">
                <label for="rp-add-students-input">Họ tên, mỗi dòng một em</label>
                <textarea id="rp-add-students-input" rows="4" placeholder="Nguyễn Minh An&#10;Trần Bảo Ngọc"></textarea>
              </div>
              <button type="button" class="rp-btn-blue" style="width:100%;" data-rp-action="add-students-submit">Thêm và in thẻ</button>
            </section>
            <section class="fam-card">
              <h3 class="rp-card-title" style="margin-bottom:6px;">Mã phụ huynh</h3>
              <p class="rp-row-sub" style="margin-bottom:10px;">In phiếu có mã gắn kết để phụ huynh theo dõi kết quả từ tài khoản gia đình.</p>
              <button type="button" class="rp-btn-soft" data-rp-action="copy-parent-guide">In mã phụ huynh</button>
            </section>
          </div>
        </div>
      `;
    } else if (ui.teacherClassTab === "assignments") {
      bodyHtml = `
        <section class="fam-card">
          <div class="rp-card-head">
            <h3 class="rp-card-title">Bài đã giao (${cls.assignmentsList.length})</h3>
            <button type="button" class="rp-btn-blue" data-rp-action="assign-work">+ Giao bài</button>
          </div>
          <div class="rp-row-list">
            ${
              cls.assignmentsList.length
                ? cls.assignmentsList
                    .map(
                      (a) => `
                  <div class="rp-row-item">
                    <div class="rp-row-left">
                      <span class="rp-ic-tile ${a.closed ? "idle" : "blue"}">${RP_ICONS.book}</span>
                      <div>
                        <div class="rp-row-title">${esc(a.title)}</div>
                        <div class="rp-row-sub">${esc(a.subject)} · ${esc(a.mode)} · ${a.done} xong · ${a.doing} đang làm · ${a.todo} chưa làm</div>
                      </div>
                    </div>
                    <span class="rp-badge ${a.closed ? "idle" : "blue"}">${esc(a.due)}</span>
                  </div>
                `
                    )
                    .join("")
                : `<div class="rp-row-sub">Lớp chưa có bài được giao.</div>`
            }
          </div>
        </section>
      `;
    } else if (ui.teacherClassTab === "scores") {
      bodyHtml = `
        <section class="fam-card">
          <div class="rp-card-head">
            <h3 class="rp-card-title">Kết quả luyện tập</h3>
            <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:12px;font-weight:700;">
              <span class="rp-badge ok">Đã hoàn thành</span>
              <span class="rp-badge bad">Cần luyện thêm</span>
              <span class="rp-badge idle">Chưa làm</span>
            </div>
          </div>
          <div class="rp-table-wrap">
            <table class="rp-table">
              <thead>
                <tr>
                  <th class="is-sticky">Học sinh</th>
                  ${cls.matrixCols.map((col) => `<th>${esc(col)}</th>`).join("")}
                </tr>
              </thead>
              <tbody>
                ${
                  cls.matrixRows.length
                    ? cls.matrixRows
                        .map(
                          (row) => `
                      <tr>
                        <td class="is-sticky"><strong>${esc(row.student)}</strong></td>
                        ${row.scores.map((sc) => `<td><span class="rp-matrix-cell ${sc.tone}">${esc(sc.text)}</span></td>`).join("")}
                      </tr>
                    `
                        )
                        .join("")
                    : `<tr><td colspan="4"><div class="rp-table-empty">${emptyIllus("clipboard", "md")}<span>Chưa có dữ liệu bảng điểm cho lớp này.</span></div></td></tr>`
                }
              </tbody>
            </table>
          </div>
        </section>
      `;
    } else if (ui.teacherClassTab === "assistant") {
      bodyHtml = `
        <section class="fam-card">
          <h3 class="rp-card-title" style="margin-bottom:12px;">Nhật ký Hỏi trợ lý của học sinh</h3>
          ${
            cls.assistantLogs.length
              ? cls.assistantLogs
                  .map(
                    (log) => `
                <article style="padding:14px;border-radius:14px;border:1px solid #DCE9FA;background:#F8FBFF;margin-bottom:12px;">
                  <div style="font-size:12.5px;font-weight:800;color:#1D6FE2;margin-bottom:8px;">
                    ${esc(log.student)} · ${esc(log.deck)} · <span style="color:var(--ink-muted);font-weight:600;">${esc(log.time)}</span>
                  </div>
                  <div style="padding:10px 12px;border-radius:10px;background:#FFFFFF;border:1px solid #E2E8F0;font-size:13px;margin-bottom:8px;">
                    <strong>Em hỏi:</strong> ${esc(log.question)}
                  </div>
                  <div style="font-size:13px;color:var(--ink-2);">
                    <strong>Trợ lý:</strong> ${esc(log.answer)}
                  </div>
                </article>
              `
                  )
                  .join("")
              : `<div class="rp-empty-inline">${emptyIllus("inbox", "md")}<div class="rp-empty-sub">Chưa có câu hỏi nào gửi Trợ lý trong lớp này.</div></div>`
          }
        </section>
      `;
    } else {
      bodyHtml = `
        <div class="rp-grid-2" style="grid-template-columns:minmax(0,1.5fr) minmax(260px,1fr);">
          <div style="display:flex;flex-direction:column;gap:14px;">
            <section class="fam-card">
              <div class="rp-row-item" style="padding:4px 0;">
                <div><div class="rp-row-title">Dữ liệu học tập của học sinh</div><div class="rp-row-sub">Phụ huynh có thể gắn mã theo dõi tiến độ</div></div>
                <span class="rp-badge ok">Đã xác nhận</span>
              </div>
              <div class="rp-row-item">
                <div><div class="rp-row-title">Ghi số lần rời trang học</div><div class="rp-row-sub">Hiển thị cảnh báo khi học sinh chuyển tab lúc làm bài</div></div>
                <input type="checkbox" data-rp-class-setting="trackTabLeave" ${cls.settings.trackTabLeave ? "checked" : ""} />
              </div>
              <div class="rp-row-item">
                <div><div class="rp-row-title">Bảng xếp hạng</div><div class="rp-row-sub">Cho phép hiển thị xếp hạng sao thi đua trong lớp</div></div>
                <input type="checkbox" data-rp-class-setting="leaderboard" ${cls.settings.leaderboard ? "checked" : ""} />
              </div>
            </section>
            <section class="fam-card" style="border-color:#FECACA;">
              <h3 class="rp-card-title" style="color:#B91C1C;margin-bottom:6px;">Lưu trữ lớp</h3>
              <p class="rp-row-sub" style="margin-bottom:10px;">Ẩn lớp khỏi danh sách lớp đang dạy nhưng vẫn giữ nguyên dữ liệu học tập.</p>
              <button type="button" class="rp-btn-danger" data-rp-action="archive-class">Lưu trữ lớp</button>
            </section>
          </div>
          <section class="fam-card">
            <h3 class="rp-card-title" style="margin-bottom:10px;">Thông tin lớp</h3>
            <div class="rp-row-sub" style="display:flex;flex-direction:column;gap:8px;font-size:13px;">
              <div><strong>Mã lớp:</strong> ${esc(cls.code)}</div>
              <div><strong>Khối:</strong> Lớp ${cls.grade}</div>
              <div><strong>Học sinh:</strong> ${cls.totalStudents} em</div>
              <div><strong>Tạo ngày:</strong> ${esc(cls.createdAt)}</div>
            </div>
          </section>
        </div>
      `;
    }

    const activityHtml = `
      <div class="rp-class-hero-activity">
        ${
          cls.studentChips.length
            ? `<span class="rp-class-hero-chips" aria-hidden="true">${cls.studentChips
                .map((ch) => `<span class="rp-class-hero-chip">${esc(ch)}</span>`)
                .join("")}</span>`
            : `<span class="rp-class-hero-activity-ic" aria-hidden="true">${RP_ICONS.users}</span>`
        }
        <span>${cls.activeWeek}/${cls.totalStudents} em vào học tuần này</span>
      </div>
    `;

    const heroRightActionsHtml = `
      <div class="rp-class-hero-actions">
        <button type="button" class="fam-btn yellow" data-rp-action="assign-work">+ Giao bài</button>
        <button type="button" class="fam-btn glass" data-rp-action="copy-parent-guide">Hướng dẫn phụ huynh</button>
      </div>
    `;

    const classTabsHtml = `
      <div class="rp-sky-tabs" role="tablist" aria-label="Bảng điều khiển lớp học">
        ${subTabs
          .map((tab) => {
            const isActive = ui.teacherClassTab === tab.id;
            const hasCount = tab.count !== "" && tab.count !== undefined && tab.count !== null;
            const ariaLbl = hasCount ? `${tab.label} (${tab.count})` : tab.label;
            return `
              <button type="button" role="tab" class="rp-sky-tab${hasCount ? " has-cnt" : ""}" data-rp-class-tab="${esc(tab.id)}" aria-selected="${isActive}" aria-label="${esc(ariaLbl)}">
                ${tab.ic ? `<span class="rp-sky-tab-ic" aria-hidden="true">${tab.ic}</span>` : ""}
                <span class="rp-sky-tab-name">${esc(tab.label)}</span>
                ${hasCount ? `<span class="rp-sky-tab-cnt">${tab.count}</span>` : ""}
              </button>
            `;
          })
          .join("")}
      </div>
    `;

    return `
      ${renderSkyBanner({
        title: cls.name,
        subtitle: `Mã lớp ${cls.code} · ${cls.totalStudents} học sinh · ${cls.activeAssignments} bài đang giao`,
        variant: "class",
        topActionsHtml: `<button type="button" class="fam-btn glass" style="height:34px;padding:0 12px;" data-rp-back-classes>‹ Tất cả lớp</button>`,
        actionsHtml: activityHtml,
        quoteHtml: heroRightActionsHtml,
        tabsHtml: classTabsHtml
      })}
      <div class="rp-body">
        ${renderKpiCards([
          { ic: RP_ICONS.users, tone: "blue", val: `${cls.totalStudents} em`, lbl: "Sĩ số lớp" },
          { ic: RP_ICONS.check, tone: "green", val: `${cls.activeWeek}/${cls.totalStudents}`, lbl: "Vào học tuần này" },
          { ic: RP_ICONS.quiz, tone: "warm", val: cls.activeAssignments, lbl: "Bài đang giao" }
        ])}

        <div class="rp-class-tab-stage" role="tabpanel">${bodyHtml}</div>
      </div>
    `;
  }

  /* ========================================================================
     3. MÀN HÌNH TÁC GIẢ & QUẢN TRỊ NỘI DUNG
     ======================================================================== */
  function renderAuthorAdminOverview(role) {
    const isAdmin = role === "admin";
    const src = isAdmin ? DATA.admin : DATA.author;
    const scope = DATA.author.assignedScope;
    const p = src.profile;

    const subjectsGridHtml = renderSubjectCard({
      id: scope.subjectId,
      artKey: scope.subjectId,
      name: scope.subjectName,
      meta: scope.gradeLabel,
      bg: "#EFF6FF",
      libTarget: `${scope.grade}:${scope.subjectId}`
    });

    const recentHtml = `<div class="rp-row-list">
      ${DATA.author.recentMaterials
        .map(
          (m) => `
        <div class="rp-row-item">
          <div class="rp-row-left">
            <span class="rp-ic-tile ${m.kind === "quiz" ? "green" : "blue"}">${m.kind === "quiz" ? RP_ICONS.quiz : RP_ICONS.slide}</span>
            <div>
              <div class="rp-row-title">${esc(m.title)}</div>
              <div class="rp-row-sub">${esc(m.meta)}</div>
            </div>
          </div>
          <button type="button" class="rp-btn-soft" data-rp-nav="${isAdmin ? "moderation" : "studio"}">Xem ›</button>
        </div>
      `
        )
        .join("")}
    </div>`;

    const leftBodyHtml = isAdmin
      ? `<div class="rp-empty-inline">
           ${emptyIllus("queue", "md")}
           <div class="rp-empty-title">Hàng chờ đang trống</div>
           <div class="rp-empty-sub">Chưa có bản nháp hoặc học liệu chờ duyệt trong phạm vi ${esc(scope.subjectName)} ${scope.grade}.</div>
           <button type="button" class="rp-btn-soft" data-rp-nav="moderation">Xem ${DATA.admin.moderationCounts.published} học liệu đã xuất bản ›</button>
         </div>`
      : DATA.author.studioItems.length
        ? `<div class="rp-row-list">
             ${DATA.author.studioItems
               .map(
                 (item) => `
               <div class="rp-row-item">
                 <div class="rp-row-left">
                   <span class="rp-ic-tile blue">${RP_ICONS.slide}</span>
                   <div>
                     <div class="rp-row-title">${esc(item.title)}</div>
                     <div class="rp-row-sub">${esc(item.statusLabel)} · ${esc(item.group)}</div>
                   </div>
                 </div>
                 <button type="button" class="rp-btn-soft" data-rp-nav="studio">Mở ›</button>
               </div>
             `
               )
               .join("")}
           </div>`
        : `<div class="rp-empty-inline">
             ${emptyIllus("books", "md")}
             <div class="rp-empty-title">Chưa có học liệu đang soạn</div>
             <div class="rp-empty-sub">Tạo bản nháp mới trong phạm vi ${esc(scope.subjectName)} ${scope.grade} để bắt đầu biên soạn.</div>
             <button type="button" class="rp-btn-soft" data-rp-nav="studio">+ Mở xưởng soạn</button>
           </div>`;

    return renderRoleOverviewPage({
      eyebrow: p.eyebrow,
      title: p.heading,
      subtitle: isAdmin
        ? "Điều phối hàng duyệt, mục lục sách giáo khoa và rà soát chất lượng bằng trợ lý AI."
        : "Soạn học liệu tương tác theo chuẩn SGK và gửi duyệt trực tiếp trên cùng không gian.",
      actionsHtml: isAdmin
        ? `<button type="button" class="fam-btn yellow" data-rp-nav="moderation"><span class="fam-btn-ic" aria-hidden="true">${RP_ICONS.shield}</span><span>Mở hàng chờ duyệt</span></button>
           <button type="button" class="fam-btn glass" data-rp-nav="qbank"><span class="fam-btn-ic" aria-hidden="true">${RP_ICONS.layers}</span><span>Kho câu hỏi</span></button>`
        : `<button type="button" class="fam-btn yellow" data-rp-nav="studio"><span class="fam-btn-ic" aria-hidden="true">${RP_ICONS.pencil}</span><span>Mở xưởng soạn</span></button>
           <button type="button" class="fam-btn glass" data-rp-nav="qbank"><span class="fam-btn-ic" aria-hidden="true">${RP_ICONS.layers}</span><span>Kho câu hỏi</span></button>`,
      quoteText: isAdmin
        ? `Hàng duyệt ${scope.subjectName} ${scope.grade} hiện ổn định với ${DATA.admin.moderationCounts.published} học liệu đã xuất bản và ${DATA.admin.bookCatalog.totalLessons} bài trong mục lục SGK.`
        : `Phạm vi biên soạn ${scope.subjectName} ${scope.grade} gồm ${scope.totalMaterials} học liệu đã xuất bản và ${DATA.author.studioItems.length} bản nháp đang hoàn thiện.`,
      quoteAuthor: isAdmin ? "Không gian quản trị nội dung · Trường Nhà" : "Không gian sáng tạo · Trường Nhà",
      kpis: [
        { ic: RP_ICONS.book, tone: "blue", val: p.assignedScopes, lbl: "Khối–môn được giao" },
        isAdmin
          ? { ic: RP_ICONS.check, tone: "green", val: DATA.admin.moderationCounts.published, lbl: "Học liệu đã xuất bản" }
          : { ic: RP_ICONS.pencil, tone: "green", val: DATA.author.studioItems.length, lbl: "Học liệu đang soạn" },
        { ic: RP_ICONS.layers, tone: "indigo", val: DATA.questionBank.totalCatalogCount, lbl: "Câu hỏi trong kho" }
      ],
      kpiCta: isAdmin
        ? { nav: "moderation", label: "Mở duyệt nội dung", sub: "Kiểm duyệt học liệu" }
        : { nav: "studio", label: "Mở xưởng soạn", sub: "Soạn slide & bài tập" },
      subjectsTitle: "Phạm vi được phân công",
      subjectsActionHtml: `<button type="button" class="rp-link-action" data-rp-open-lib="${scope.grade}:${scope.subjectId}">Mở thư viện ›</button>`,
      waveUid: isAdmin ? "ad" : "au",
      subjectsGridHtml,
      leftIcon: isAdmin ? RP_ICONS.shield : RP_ICONS.pencil,
      leftTitle: isAdmin ? "Hàng chờ & Bản nháp của tôi" : "Học liệu tôi đang soạn",
      leftActionHtml: `<button type="button" class="rp-link-action" data-rp-nav="${isAdmin ? "moderation" : "studio"}">${isAdmin ? "Mở hàng duyệt ›" : "Mở xưởng soạn ›"}</button>`,
      leftBodyHtml,
      rightIcon: RP_ICONS.layers,
      rightTitle: "Học liệu mới cập nhật",
      rightBodyHtml: recentHtml
    });
  }

  function renderStudio(role) {
    const isAdmin = role === "admin";
    const items = isAdmin ? [] : DATA.author.studioItems;
    const filtered = items.filter((it) => {
      if (ui.studioStatus !== "all" && it.status !== ui.studioStatus) return false;
      if (ui.studioTypeFilter !== "all" && it.kind !== ui.studioTypeFilter) return false;
      if (ui.studioSearch.trim() && !it.title.toLowerCase().includes(ui.studioSearch.trim().toLowerCase())) return false;
      return true;
    });
    const selected = filtered.find((it) => it.id === ui.studioSelectedId) || filtered[0] || null;
    const statusTabs = isAdmin
      ? [
          { id: "all", label: "Tất cả", count: filtered.length, tone: "tone-blue" },
          { id: "draft", label: "Bản nháp", count: 0, tone: "tone-indigo" },
          { id: "fix", label: "Cần sửa", count: 0, tone: "tone-amber" },
          { id: "pending", label: "Chờ duyệt", count: 0, tone: "tone-green" }
        ]
      : [
          { id: "all", label: "Tất cả", count: items.length, tone: "tone-blue" },
          { id: "draft", label: "Bản nháp", count: items.filter((i) => i.status === "draft").length, tone: "tone-indigo" },
          { id: "fix", label: "Cần sửa", count: items.filter((i) => i.status === "fix").length, tone: "tone-amber" },
          { id: "pending", label: "Chờ duyệt", count: items.filter((i) => i.status === "pending").length, tone: "tone-violet" },
          { id: "published", label: "Đã xuất bản", count: 0, tone: "tone-green" },
          { id: "blocked", label: "Đã chặn", count: 0, tone: "tone-rose" }
        ];

    return `
      ${renderSkyBanner({
        title: "Xưởng soạn",
        subtitle: "Soạn slide ôn tập & bộ câu hỏi tương tác theo đúng chuẩn chương trình.",
        searchAttr: "data-rp-studio-search",
        searchVal: ui.studioSearch,
        searchPlaceholder: "Lọc học liệu…",
        topActionsHtml: `
          <div class="rp-popover-wrap">
            <button type="button" class="fam-btn glass" data-rp-action="toggle-studio-filter">Bộ lọc ▾</button>
            <div class="rp-popover" ${ui.studioFilterOpen ? "" : "hidden"}>
              <div class="rp-field"><label>Loại học liệu</label>
                <div class="rp-chip-group">
                  ${["all:Tất cả", "slide:Slide", "quiz:Bài tập"]
                    .map((pair) => {
                      const [k, l] = pair.split(":");
                      return `<button type="button" class="rp-filter-chip ${ui.studioTypeFilter === k ? "active" : ""}" data-rp-studio-type="${k}">${l}</button>`;
                    })
                    .join("")}
                </div>
              </div>
              <button type="button" class="rp-btn-blue" data-rp-action="close-studio-filter">Xong</button>
            </div>
          </div>
        `,
        actionsHtml: `
          <button type="button" class="fam-btn yellow" data-rp-action="create-draft">+ Soạn mới</button>
          <button type="button" class="fam-btn glass" data-rp-action="open-slide-frames">Khung Slide</button>
        `
      })}

      <div class="rp-body">
        ${renderKpiCards([
          { ic: RP_ICONS.pencil, tone: "blue", val: items.length, lbl: "Học liệu của bạn" },
          { ic: RP_ICONS.check, tone: "amber", val: items.filter((i) => i.status === "pending").length, lbl: "Đang chờ duyệt" },
          { ic: RP_ICONS.book, tone: "green", val: "Toán 3", lbl: "Môn đang phụ trách" }
        ])}

        ${renderNotebookPanel({
          ariaLabel: "Danh sách trạng thái Xưởng soạn",
          title: "Trạng thái học liệu",
          titleIcon: RP_ICONS.pencil,
          activeId: ui.studioStatus,
          attrName: "data-rp-studio-status",
          tabs: statusTabs,
          bodyHtml: `
            <div class="rp-split">
              <aside class="rp-split-left">
                <div style="font-size:12px;font-weight:800;color:#475569;">HỌC LIỆU CỦA BẠN · Toán 3 (${filtered.length})</div>
                ${
                  filtered.length
                    ? filtered
                        .map(
                          (it) => `
                      <button type="button" class="rp-split-item ${selected && selected.id === it.id ? "active" : ""}" data-rp-studio-select="${esc(it.id)}">
                        <span class="rp-ic-tile blue">${RP_ICONS.slide}</span>
                        <div style="min-width:0;flex:1;">
                          <div class="rp-row-title">${esc(it.title)}</div>
                          <div class="rp-row-sub">${esc(it.version)} · ${esc(it.format)} · ${esc(it.updated)}</div>
                          <span class="rp-badge warn" style="margin-top:6px;">${esc(it.statusLabel)}</span>
                        </div>
                      </button>
                    `
                        )
                        .join("")
                    : `<div class="rp-row-sub" style="padding:16px 6px;">Bạn chưa có học liệu nào trong mục này.</div>`
                }
              </aside>
              <section class="rp-split-right">
                ${
                  selected
                    ? `
                    <div class="rp-row-sub">${esc(selected.breadcrumb)}</div>
                    <h2 style="margin:0;font-size:21px;font-weight:800;color:var(--ink);">${esc(selected.title.replace(/(\d)[ \u202f](?=\d{3}(?:\D|$))/g, "$1\u00a0"))}</h2>
                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                      <span class="rp-badge warn">${esc(selected.statusLabel)}</span>
                      <span class="rp-badge blue">${esc(selected.kindLabel)}</span>
                      <span class="rp-badge idle">${esc(selected.format)}</span>
                      <span class="rp-badge idle">${esc(selected.version)}</span>
                      <span class="rp-row-sub">Bởi ${esc(selected.author)}</span>
                    </div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                      <button type="button" class="rp-btn-blue" data-rp-action="edit-draft">Mở xưởng soạn</button>
                      <button type="button" class="rp-btn-soft" data-rp-action="submit-review" data-rp-draft-id="${esc(selected.id)}">Gửi duyệt</button>
                      <button type="button" class="rp-btn-soft" data-rp-open-lib="3:toan">Xem như người dùng</button>
                      <button type="button" class="rp-btn-soft" data-rp-action="draft-history">Lịch sử</button>
                      <button type="button" class="rp-btn-danger" data-rp-action="delete-draft" data-rp-draft-id="${esc(selected.id)}">Xoá</button>
                    </div>
                    <div style="border-radius:16px;padding:18px;border:1px solid #DCE9FA;background:#F8FBFF;">
                      <div style="font-size:12px;font-weight:800;color:#475569;margin-bottom:8px;">XEM TRƯỚC ${esc(selected.version.toUpperCase())}</div>
                      <div style="font-size:14px;font-weight:700;color:var(--ink);margin-bottom:6px;">${esc(selected.kindLabel)} · ${esc(selected.code)}</div>
                      <p class="rp-row-sub" style="margin:0;">${esc(selected.previewDesc)}</p>
                    </div>
                  `
                    : `<div style="text-align:center;padding:36px 16px;">
                         <h3 class="rp-card-title" style="margin-bottom:8px;">Bạn chưa có học liệu nào</h3>
                         <p class="rp-row-sub" style="margin-bottom:14px;">Bấm tạo bản nháp mới hoặc chọn khung bài giảng chuẩn SGK.</p>
                         <button type="button" class="rp-btn-blue" data-rp-action="create-draft">+ Soạn học liệu mới</button>
                       </div>`
                }
              </section>
            </div>
          `
        })}
      </div>
    `;
  }

  const MOD_STAGE_META = {
    pending: {
      label: "Chờ duyệt",
      countKey: "pending",
      tone: "tone-amber",
      badgeTone: "warn",
      icon: RP_ICONS.clock,
      stepIndex: 1,
      emptyTitle: "Chưa có học liệu đang chờ duyệt",
      emptySub: "Các bài giảng và bộ bài tập mới do tác giả gửi lên sẽ xuất hiện tại đây để đội ngũ chuyên môn tiếp nhận kiểm tra."
    },
    editing: {
      label: "Biên tập",
      countKey: "editing",
      tone: "tone-blue",
      badgeTone: "blue",
      icon: RP_ICONS.pencil,
      stepIndex: 2,
      emptyTitle: "Chưa có học liệu trong hàng biên tập",
      emptySub: "Những học liệu đang chỉnh sửa nội dung, công thức hoặc cần tác giả bổ sung theo nhận xét sẽ hiển thị tại mục này."
    },
    final: {
      label: "Duyệt cuối",
      countKey: "finalReview",
      tone: "tone-violet",
      badgeTone: "violet",
      icon: RP_ICONS.shield,
      stepIndex: 3,
      emptyTitle: "Chưa có học liệu chờ duyệt cuối",
      emptySub: "Sau khi hoàn tất biên tập và vượt qua kiểm chứng tự động, học liệu sẽ chuyển sang bước phê duyệt cuối trước khi lên Thư viện."
    },
    published: {
      label: "Đã xuất bản",
      countKey: "published",
      tone: "tone-green",
      badgeTone: "ok",
      icon: RP_ICONS.check,
      stepIndex: 4,
      emptyTitle: "Chưa có học liệu đã xuất bản",
      emptySub: "Học liệu được phê duyệt sẽ hiển thị tại đây và đồng bộ trực tiếp sang Thư viện học sinh."
    },
    feedback: {
      label: "Có góp ý",
      countKey: "hasFeedback",
      tone: "tone-teal",
      badgeTone: "blue",
      icon: RP_ICONS.mail,
      stepIndex: 0,
      emptyTitle: "Chưa có học liệu phát sinh góp ý mới",
      emptySub: "Mọi góp ý chuyên môn từ giáo viên và quản trị viên về nội dung đang sử dụng sẽ được gom về hàng xử lý này."
    },
    blocked: {
      label: "Đã chặn",
      countKey: "blocked",
      tone: "tone-rose",
      badgeTone: "bad",
      icon: RP_ICONS.warn,
      stepIndex: 0,
      emptyTitle: "Chưa có học liệu bị chặn xuất bản",
      emptySub: "Các học liệu vi phạm quy chuẩn sư phạm hoặc tạm ngưng hiển thị sẽ được lưu trữ tại đây để đối chiếu."
    }
  };

  function moveModerationItem(itemId, targetStage, targetLabel, message) {
    const adm = DATA.admin;
    const item = adm.moderationItems.find((i) => i.id === itemId);
    if (!item) return;
    const oldMeta = MOD_STAGE_META[item.stage];
    const newMeta = MOD_STAGE_META[targetStage];
    if (oldMeta && typeof adm.moderationCounts[oldMeta.countKey] === "number" && adm.moderationCounts[oldMeta.countKey] > 0) {
      adm.moderationCounts[oldMeta.countKey] -= 1;
    }
    if (newMeta && typeof adm.moderationCounts[newMeta.countKey] === "number") {
      adm.moderationCounts[newMeta.countKey] += 1;
    }
    item.stage = targetStage;
    item.stageLabel = targetLabel;
    ui.modNoteDraft = "";
    ui.modFeedbackTone = "ok";
    ui.modFeedbackMsg = message;
    renderCurrent();
  }

  function renderModeration() {
    const adm = DATA.admin;
    if (ui.modSubView === "catalog") {
      const cat = adm.bookCatalog;
      const filteredRows = cat.rows.filter((r) => ui.modCatalogTap === "all" || r.tap === ui.modCatalogTap);
      return `
        ${renderSkyBanner({
          eyebrow: "DUYỆT NỘI DUNG · CẤU TRÚC CHƯƠNG TRÌNH",
          title: "Mục lục sách",
          subtitle: `Quản lý ${cat.totalLessons} bài trong mục lục và tư liệu nền SGK cho trợ lý AI.`,
          actionsHtml: `<button type="button" class="fam-btn yellow" data-rp-mod-subview="queue">‹ Quay lại hàng duyệt</button>`
        })}
        <div class="rp-body">
          ${renderKpiCards([
            { ic: RP_ICONS.book, tone: "blue", val: `${cat.totalLessons} bài`, lbl: "Mục lục Toán 3" },
            { ic: RP_ICONS.layers, tone: "indigo", val: `${cat.materialsCount}/${cat.totalLessons}`, lbl: "Tư liệu nền AI" },
            { ic: RP_ICONS.check, tone: "green", val: adm.moderationCounts.published, lbl: "Học liệu đã xuất bản" }
          ])}
          <div class="rp-split">
            <aside class="rp-split-left">
              <div style="font-size:13px;font-weight:800;color:#1D4ED8;">${esc(cat.subject)}</div>
              <div class="rp-row-sub">${cat.totalLessons} bài trong mục lục</div>
              <div style="margin-top:8px;padding:12px;border-radius:14px;background:#EFF6FF;border:1px solid #BFDBFE;font-size:12.5px;line-height:1.5;">
                <strong>${esc(cat.bookSet)} · ${esc(cat.grade)}</strong><br />Bài đã có học liệu thì không xoá được.
              </div>
            </aside>
            <section class="rp-split-right">
              <div class="rp-card-head" style="margin-bottom:0;">
                <div>
                  <div class="rp-row-sub">Mục lục sách › ${esc(cat.bookSet)} › ${esc(cat.grade)}</div>
                  <h2 class="rp-card-title">${esc(cat.subject)}</h2>
                </div>
                <button type="button" class="rp-btn-blue" data-rp-action="add-catalog-row">+ Thêm / dán mục lục</button>
              </div>
              <div style="padding:14px 16px;border-radius:16px;background:#F8FBFF;border:1.5px solid #DCE9FA;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
                <div>
                  <strong>Tư liệu nền</strong> · ${cat.materialsCount}/${cat.totalLessons} bài có tư liệu
                  <div class="rp-row-sub">SGK, SGV, bài giảng tham khảo làm cơ sở kiến thức cho trợ lý AI soạn. Tối đa 400 MB một PDF.</div>
                </div>
                <button type="button" class="rp-btn-soft" data-rp-action="upload-ref-material">Tải tệp lên</button>
              </div>
              <div class="rp-tabs-bar" role="tablist" aria-label="Lọc theo tập sách">
                ${["all:Tất cả", "Tập 1:Tập 1", "Tập 2:Tập 2"]
                  .map((p) => {
                    const [k, l] = p.split(":");
                    return `<button type="button" class="rp-tab-pill ${ui.modCatalogTap === k ? "active" : ""}" data-rp-catalog-tap="${k}">${l}</button>`;
                  })
                  .join("")}
              </div>
              <div class="rp-table-wrap">
                <table class="rp-table">
                  <thead><tr><th>Tập</th><th>Chủ đề</th><th>Số</th><th>Tên bài</th><th>Học liệu</th><th></th></tr></thead>
                  <tbody>
                    ${filteredRows
                      .map(
                        (r) => `
                      <tr>
                        <td>${esc(r.tap)}</td>
                        <td>${esc(r.topic)}</td>
                        <td><strong>${esc(r.num)}</strong></td>
                        <td>${esc(r.title)}</td>
                        <td><span class="rp-badge blue">${r.count} học liệu</span></td>
                        <td><button type="button" class="rp-btn-soft" style="height:26px;padding:0 10px;" data-rp-action="edit-catalog-row">Sửa</button></td>
                      </tr>
                    `
                      )
                      .join("")}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      `;
    }

    const stages = [
      { id: "pending", label: "Chờ duyệt", count: adm.moderationCounts.pending, tone: "tone-amber", ic: RP_ICONS.clock },
      { id: "editing", label: "Biên tập", count: adm.moderationCounts.editing, tone: "tone-blue", ic: RP_ICONS.pencil },
      { id: "final", label: "Duyệt cuối", count: adm.moderationCounts.finalReview, tone: "tone-violet", ic: RP_ICONS.shield },
      { id: "published", label: "Đã xuất bản", count: adm.moderationCounts.published, tone: "tone-green", ic: RP_ICONS.check },
      { id: "feedback", label: "Có góp ý", count: adm.moderationCounts.hasFeedback, tone: "tone-teal", ic: RP_ICONS.mail },
      { id: "blocked", label: "Đã chặn", count: adm.moderationCounts.blocked, tone: "tone-rose", ic: RP_ICONS.warn }
    ];

    const stageMeta = MOD_STAGE_META[ui.modStage] || MOD_STAGE_META.published;
    const stageHasAnyItems = adm.moderationItems.some((item) => item.stage === ui.modStage);
    const qStr = ui.modSearch.trim().toLowerCase();
    const list = adm.moderationItems.filter((item) => {
      if (item.stage !== ui.modStage) return false;
      if (ui.modTypeFilter !== "all" && item.kind !== ui.modTypeFilter) return false;
      if (qStr) {
        const hay = `${item.title} ${item.author} ${item.code} ${item.breadcrumb} ${item.kindLabel}`.toLowerCase();
        if (!hay.includes(qStr)) return false;
      }
      return true;
    });
    const selected = list.find((i) => i.id === ui.modSelectedId) || list[0] || null;
    const queueDisplayCount = ui.modStage === "published" && !qStr && ui.modTypeFilter === "all" ? adm.moderationCounts.published : list.length;

    let panelBodyHtml = "";
    if (!stageHasAnyItems) {
      const secondaryCtaHtml =
        ui.modStage === "feedback"
          ? `<button type="button" class="rp-btn-soft" data-rp-nav="inbox">Mở Hộp thư góp ý →</button>`
          : ui.modStage === "pending"
            ? `<button type="button" class="rp-btn-soft" data-rp-mod-subview="catalog">Mở Mục lục sách</button>`
            : "";
      panelBodyHtml = `
        <div class="rp-mod-empty-stage ${stageMeta.tone}">
          ${emptyIllus(ui.modStage === "feedback" ? "inbox" : "queue", "lg")}
          <h3 class="rp-mod-empty-title">${esc(stageMeta.emptyTitle)}</h3>
          <p class="rp-mod-empty-sub">${esc(stageMeta.emptySub)}</p>
          <div class="rp-mod-empty-actions">
            <button type="button" class="rp-btn-blue" data-rp-mod-stage="published">Xem Đã xuất bản (${adm.moderationCounts.published})</button>
            ${secondaryCtaHtml}
          </div>
        </div>
      `;
    } else {
      const pipelineSteps = [
        { idx: 1, label: "1. Chờ duyệt" },
        { idx: 2, label: "2. Biên tập" },
        { idx: 3, label: "3. Duyệt cuối" },
        { idx: 4, label: "4. Đã xuất bản" }
      ];
      const stepperHtml = selected
        ? `
          <div class="rp-mod-stepper" aria-label="Tiến trình kiểm duyệt">
            ${pipelineSteps
              .map((st) => {
                const isDone = stageMeta.stepIndex > 0 && st.idx < stageMeta.stepIndex;
                const isCurrent = stageMeta.stepIndex === st.idx;
                return `<span class="rp-mod-step ${isDone ? "is-done" : ""} ${isCurrent ? "is-current" : ""}">${isDone ? "✓ " : ""}${esc(st.label)}</span>`;
              })
              .join("")}
            ${stageMeta.stepIndex === 0 ? `<span class="rp-mod-step is-branch">${esc(stageMeta.label)}</span>` : ""}
          </div>
        `
        : "";

      const rightHtml = selected
        ? `
          <div class="rp-mod-detail-head">
            <div style="min-width:0;flex:1;">
              <div class="rp-row-sub">${esc(selected.breadcrumb)}</div>
              <h2 class="rp-mod-detail-title">${esc(selected.title)}</h2>
            </div>
            <button type="button" class="rp-btn-soft rp-qbank-btn" data-rp-open-lib="3:toan">Mở trang học liệu ↗</button>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <span class="rp-badge ${stageMeta.badgeTone}">${esc(selected.stageLabel)}</span>
            <span class="rp-badge blue">${esc(selected.kindLabel)}</span>
            <span class="rp-badge idle">${esc(selected.countLabel)}</span>
            <span class="rp-badge idle">${esc(selected.version)}</span>
            <span class="rp-qid-chip">${esc(selected.code)}</span>
            <span class="rp-row-sub">Tác giả ${esc(selected.author)} · Cập nhật ${esc(selected.updated)}</span>
          </div>
          ${stepperHtml}
          <div class="rp-mod-decision-box">
            <div class="rp-field" style="margin-bottom:0;">
              <label for="rp-mod-note">Nhận xét gửi tác giả</label>
              <textarea id="rp-mod-note" rows="2" data-rp-mod-note placeholder="Nhận xét gửi tác giả (bắt buộc khi yêu cầu sửa hoặc chặn)...">${esc(ui.modNoteDraft)}</textarea>
            </div>
            ${ui.modFeedbackMsg ? `<div class="rp-mod-feedback tone-${ui.modFeedbackTone}">${esc(ui.modFeedbackMsg)}</div>` : ""}
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              <button type="button" class="rp-btn-blue" data-rp-action="mod-approve" data-rp-mod-id="${esc(selected.id)}">✓ Duyệt xuất bản</button>
              <button type="button" class="rp-btn-soft rp-btn-warn-soft" data-rp-action="mod-request-fix" data-rp-mod-id="${esc(selected.id)}">Yêu cầu sửa</button>
              <button type="button" class="rp-btn-danger" data-rp-action="mod-block" data-rp-mod-id="${esc(selected.id)}">Chặn</button>
            </div>
          </div>
          <div class="rp-mod-audit-card">
            <div class="rp-mod-audit-head">
              <div style="display:flex;align-items:center;gap:8px;">
                ${badgeIcon(RP_ICONS.shield)}
                <h3 class="rp-card-title">Soát tự động &amp; Trợ lý AI</h3>
              </div>
              <span class="rp-badge ${selected.autoCheck.warningsCount > 0 ? "warn" : "ok"}">${selected.autoCheck.warningsCount > 0 ? `${selected.autoCheck.warningsCount} cảnh báo` : "✓ Đạt chuẩn"}</span>
            </div>
            <div class="rp-mod-audit-summary">
              <div class="rp-mod-audit-sum-title">${esc(selected.autoCheck.summary)}</div>
              <div class="rp-row-sub">${esc(selected.autoCheck.details)}</div>
            </div>
            ${
              selected.autoCheck.warningsCount > 0
                ? `<div class="rp-mod-warn-box"><strong>Lưu ý cần xem:</strong> ${esc(selected.autoCheck.warningText)}</div>`
                : ""
            }
            <div class="rp-mod-ai-bar">
              <button type="button" class="rp-btn-soft rp-qbank-btn" data-rp-action="mod-ai-review">
                <span>Trợ lý AI rà soát lỗi</span>
              </button>
              <button type="button" class="rp-btn-soft rp-qbank-btn" data-rp-action="mod-ai-tag">
                <span class="rp-mod-btn-ic" aria-hidden="true">${RP_ICONS.target}</span>
                <span>Trợ lý AI gắn kỹ năng YCCĐ</span>
              </button>
            </div>
            ${
              ui.modAiResult
                ? `<div class="rp-mod-ai-result"><span>${esc(ui.modAiResult)}</span><button type="button" class="rp-mod-ai-close" data-rp-action="mod-ai-clear" aria-label="Đóng gợi ý AI">×</button></div>`
                : ""
            }
          </div>
          <div class="rp-mod-preview-card">
            <div class="rp-mod-preview-head">
              <span>XEM TRƯỚC ${esc(selected.version.toUpperCase())} · ${esc(selected.code)}</span>
              <span class="rp-badge blue">${esc(selected.kindLabel)}</span>
            </div>
            <div class="rp-mod-preview-title">${esc(selected.previewTitle)}</div>
            <div class="rp-row-sub">${esc(selected.previewDesc)}</div>
          </div>
        `
        : `
          <div style="text-align:center;padding:40px 16px;">
            <h3 class="rp-card-title" style="margin-bottom:6px;">Không có học liệu khớp bộ lọc</h3>
            <p class="rp-row-sub" style="margin-bottom:12px;">Thử đổi từ khoá hoặc bấm Xoá lọc ở danh sách bên trái.</p>
            <button type="button" class="rp-btn-blue" data-rp-action="mod-clear-filter">Xoá lọc</button>
          </div>
        `;

      panelBodyHtml = `
        <div class="rp-split">
          <aside class="rp-split-left">
            <div class="rp-mod-queue-head">
              <div class="rp-mod-queue-title">
                <span>${esc(stageMeta.label)} <span class="rp-mod-queue-scope">· Toán 3</span></span>
                <span class="rp-badge idle">${queueDisplayCount}</span>
              </div>
              <div class="rp-mod-type-pills" role="tablist" aria-label="Lọc loại học liệu">
                ${["all:Tất cả", "quiz:Bài tập", "slide:Slide"]
                  .map((p) => {
                    const [k, l] = p.split(":");
                    return `<button type="button" class="rp-mod-type-pill ${ui.modTypeFilter === k ? "active" : ""}" data-rp-mod-type="${k}">${l}</button>`;
                  })
                  .join("")}
              </div>
            </div>
            ${
              list.length
                ? list
                    .map(
                      (item) => `
                  <button type="button" class="rp-split-item rp-mod-item ${selected && selected.id === item.id ? "active" : ""}" data-rp-mod-select="${esc(item.id)}">
                    <span class="rp-ic-tile ${item.kind === "quiz" ? "green" : "blue"}">${item.kind === "quiz" ? RP_ICONS.quiz : RP_ICONS.slide}</span>
                    <div style="min-width:0;flex:1;">
                      <div class="rp-row-title">${esc(item.title)}</div>
                      <div class="rp-row-sub">${esc(item.author)} · ${esc(item.countLabel)} · ${esc(item.updated)}</div>
                      <div class="rp-mod-item-meta">
                        <span class="rp-mod-ver-pill">${esc(item.version)}</span>
                        <span class="rp-mod-audit-pill ${item.autoCheck.warningsCount > 0 ? "warn" : "ok"}">${item.autoCheck.warningsCount > 0 ? `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px;margin-right:3px" aria-hidden="true"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" fill="currentColor" fill-opacity="0.18"/><path d="M12 9v4M12 17h.01"/></svg>${item.autoCheck.warningsCount} cảnh báo` : "✓ Đạt kiểm chứng"}</span>
                      </div>
                    </div>
                  </button>
                `
                    )
                    .join("")
                : `<div style="padding:18px 8px;text-align:center;">
                     <div class="rp-row-sub" style="margin-bottom:8px;">Không có học liệu khớp bộ lọc.</div>
                     <button type="button" class="rp-btn-soft rp-qbank-btn" data-rp-action="mod-clear-filter">Xoá lọc</button>
                   </div>`
            }
          </aside>
          <section class="rp-split-right">${rightHtml}</section>
        </div>
      `;
    }

    return `
      ${renderSkyBanner({
        eyebrow: "KIỂM DUYỆT HỌC LIỆU · QUẢN TRỊ NỘI DUNG",
        title: "Duyệt nội dung",
        subtitle: "Rà soát slide ôn tập, bộ bài tập và kích hoạt trợ lý AI kiểm tra sai sót chuyên môn.",
        searchAttr: "data-rp-mod-search",
        searchVal: ui.modSearch,
        searchPlaceholder: "Tìm học liệu, tác giả, mã bài…",
        actionsHtml: `<button type="button" class="fam-btn yellow" data-rp-mod-subview="catalog">Mục lục sách</button>`
      })}

      <div class="rp-body">
        <div class="rp-kpi-grid is-4">
          <div class="rp-kpi-card">
            <span class="rp-kpi-ic amber" aria-hidden="true">${RP_ICONS.clock}</span>
            <div class="rp-kpi-meta">
              <div class="rp-kpi-val">${adm.moderationCounts.pending}</div>
              <div class="rp-kpi-lbl">Chờ duyệt</div>
            </div>
          </div>
          <div class="rp-kpi-card">
            <span class="rp-kpi-ic blue" aria-hidden="true">${RP_ICONS.pencil}</span>
            <div class="rp-kpi-meta">
              <div class="rp-kpi-val">${adm.moderationCounts.editing + adm.moderationCounts.finalReview}</div>
              <div class="rp-kpi-lbl">Biên tập &amp; Duyệt cuối</div>
            </div>
          </div>
          <div class="rp-kpi-card">
            <span class="rp-kpi-ic green" aria-hidden="true">${RP_ICONS.check}</span>
            <div class="rp-kpi-meta">
              <div class="rp-kpi-val">${adm.moderationCounts.published}</div>
              <div class="rp-kpi-lbl">Đã xuất bản</div>
            </div>
          </div>
          <div class="rp-kpi-card">
            <span class="rp-kpi-ic indigo" aria-hidden="true">${RP_ICONS.book}</span>
            <div class="rp-kpi-meta">
              <div class="rp-kpi-val">${adm.bookCatalog.totalLessons} bài</div>
              <div class="rp-kpi-lbl">Mục lục Toán 3</div>
            </div>
          </div>
        </div>

        ${renderNotebookPanel({
          ariaLabel: "Quy trình duyệt nội dung",
          title: "Quy trình kiểm duyệt",
          titleIcon: RP_ICONS.shield,
          panelClass: "rp-moderation-panel",
          activeId: ui.modStage,
          attrName: "data-rp-mod-stage",
          tabs: stages,
          bodyHtml: panelBodyHtml
        })}
      </div>
    `;
  }

  function getLevelTone(level) {
    if (level === "Biết") return "blue";
    if (level === "Hiểu") return "warn";
    return "violet";
  }

  function getFilteredQuestionBankItems() {
    const qStr = ui.qSearch.trim().toLowerCase();
    const levelRank = { "Biết": 1, "Hiểu": 2, "Vận dụng": 3 };
    const filtered = DATA.questionBank.items.filter((q) => {
      if (ui.qBook !== "all" && q.book !== ui.qBook) return false;
      if (ui.qGrade !== "all" && String(q.grade) !== ui.qGrade) return false;
      if (ui.qSubject !== "all" && q.subject !== ui.qSubject) return false;
      if (ui.qLevel !== "all" && q.level !== ui.qLevel) return false;
      if (ui.qType !== "all" && q.type !== ui.qType) return false;
      if (ui.qMineOnly && !q.mine) return false;
      if (qStr) {
        const hay = `${q.prompt} ${q.id} ${q.yccd} ${q.lesson} ${q.deckTitle} ${q.subjectName}`.toLowerCase();
        if (!hay.includes(qStr)) return false;
      }
      return true;
    });

    return filtered.slice().sort((a, b) => {
      if (ui.qSort === "level") {
        const diff = (levelRank[a.level] || 9) - (levelRank[b.level] || 9);
        return diff !== 0 ? diff : (a.updatedOrder || 0) - (b.updatedOrder || 0);
      }
      if (ui.qSort === "type") {
        const cmp = String(a.type).localeCompare(String(b.type), "vi");
        return cmp !== 0 ? cmp : (a.updatedOrder || 0) - (b.updatedOrder || 0);
      }
      return (a.updatedOrder || 0) - (b.updatedOrder || 0);
    });
  }

  function renderQuestionBank() {
    const allItems = DATA.questionBank.items;
    const items = getFilteredQuestionBankItems();
    const isUnfiltered = ui.qBook === "all" && ui.qGrade === "all" && ui.qSubject === "all" && ui.qLevel === "all" && ui.qType === "all" && !ui.qMineOnly && !ui.qSearch.trim();
    const displayCount = isUnfiltered ? DATA.questionBank.totalCatalogCount : items.length;
    const mineCount = allItems.filter((q) => q.mine).length;
    const publishedCount = allItems.filter((q) => q.deckStatus === "Đã xuất bản").length;
    const selectedCount = Object.keys(ui.qSelectedIds).filter((id) => ui.qSelectedIds[id]).length;
    const allVisibleSelected = items.length > 0 && items.every((q) => Boolean(ui.qSelectedIds[q.id]));

    const activeFilters = [];
    if (ui.qBook !== "all") activeFilters.push({ key: "qBook", label: `Bộ sách: ${ui.qBook}` });
    if (ui.qGrade !== "all") activeFilters.push({ key: "qGrade", label: `Lớp ${ui.qGrade}` });
    if (ui.qSubject !== "all") {
      const subjLabel = ui.qSubject === "toan" ? "Toán" : ui.qSubject === "tv" ? "Tiếng Việt" : "Tiếng Anh";
      activeFilters.push({ key: "qSubject", label: `Môn ${subjLabel}` });
    }
    if (ui.qLevel !== "all") activeFilters.push({ key: "qLevel", label: `Mức độ: ${ui.qLevel}` });
    if (ui.qType !== "all") activeFilters.push({ key: "qType", label: `Dạng: ${ui.qType}` });
    if (ui.qMineOnly) activeFilters.push({ key: "qMineOnly", label: "Trong bộ của tôi" });
    if (ui.qSearch.trim()) activeFilters.push({ key: "qSearch", label: `Từ khoá: "${ui.qSearch.trim()}"` });

    const levels = ["Biết", "Hiểu", "Vận dụng"];
    const types = ["Chọn đáp án", "Chọn nhiều đáp án", "Đúng/Sai", "Điền chỗ trống", "Sắp xếp", "Nối cặp", "Trả lời ngắn"];
    const letters = ["A", "B", "C", "D", "E", "F"];
    const isAdmin = ui.role === "admin";

    const activeFilterRowHtml = activeFilters.length
      ? `
        <div class="rp-qbank-active-filters" aria-label="Bộ lọc đang áp dụng">
          ${activeFilters
            .map(
              (f) => `<button type="button" class="rp-qbank-af-pill" data-rp-qclear-one="${esc(f.key)}" title="Bỏ lọc này">${esc(f.label)} <span aria-hidden="true">×</span></button>`
            )
            .join("")}
          <button type="button" class="rp-link-action" data-rp-action="q-reset">Xoá tất cả</button>
        </div>
      `
      : "";

    const bulkBarHtml = selectedCount > 0
      ? `
        <div class="rp-qbank-bulk" role="region" aria-label="Thao tác hàng loạt">
          <div class="rp-qbank-bulk-left">
            <span class="rp-badge blue">✓ Đã chọn <strong>${selectedCount}</strong> câu hỏi</span>
            <span class="rp-row-sub">Sẵn sàng ghép thành bộ bài tập mới trong Xưởng soạn</span>
          </div>
          <div class="rp-qbank-bulk-actions">
            <button type="button" class="rp-btn-soft rp-qbank-btn" data-rp-action="q-clear-selection">Bỏ chọn</button>
            <button type="button" class="rp-btn-blue rp-qbank-btn" data-rp-action="q-add-to-deck">+ Ghép vào bộ bài tập</button>
          </div>
        </div>
      `
      : "";

    const cardsHtml = items.length
      ? items
          .map((q, idx) => {
            const lvTone = getLevelTone(q.level);
            const isSelected = Boolean(ui.qSelectedIds[q.id]);
            const pedHtml = ui.qShowPedagogy
              ? `
                <div class="rp-pedagogy-box">
                  <div class="rp-ped-item"><span class="rp-ped-tag sky">Gợi ý 1</span><span>${esc(q.hint1)}</span></div>
                  <div class="rp-ped-item"><span class="rp-ped-tag indigo">Gợi ý 2</span><span>${esc(q.hint2)}</span></div>
                  <div class="rp-ped-item"><span class="rp-ped-tag ok">Giải thích</span><span>${esc(q.explanation)}</span></div>
                  <div class="rp-ped-item"><span class="rp-ped-tag warn">Ghi chú GV</span><span>${esc(q.teacherNote)}</span></div>
                </div>
              `
              : "";
            return `
              <article class="rp-qcard tone-${lvTone} ${isSelected ? "is-selected" : ""}">
                <div class="rp-qcard-head">
                  <div class="rp-qcard-tags">
                    <span class="rp-order-dot">${idx + 1}</span>
                    <span class="rp-qid-chip">${esc(q.id)}</span>
                    <span class="rp-badge ${lvTone}">${esc(q.level)}</span>
                    <span class="rp-badge idle">${esc(q.type)}</span>
                    <span class="rp-badge ok">${esc(q.yccd)}</span>
                    <span class="rp-row-sub">${esc(q.source)} · ${esc(q.subjectName)} ${q.grade}</span>
                  </div>
                  <label class="rp-qcheck-pill ${isSelected ? "is-checked" : ""}">
                    <input type="checkbox" data-rp-qcheck="${esc(q.id)}" ${isSelected ? "checked" : ""} />
                    <span>${isSelected ? "✓ Đã chọn" : "Chọn"}</span>
                  </label>
                </div>

                <div class="rp-qcard-prompt">${esc(q.prompt)}</div>

                <div class="rp-qopts-grid">
                  ${q.options
                    .map(
                      (o, oIdx) => `
                    <div class="rp-qopt ${o.correct ? "correct" : ""}">
                      <span class="rp-qopt-key" aria-hidden="true">${o.correct ? "✓" : letters[oIdx] || oIdx + 1}</span>
                      <div class="rp-qopt-body">
                        <div class="rp-qopt-text">${esc(o.text)}</div>
                        ${o.wrongReason ? `<div class="rp-qopt-why">${esc(o.wrongReason)}</div>` : ""}
                      </div>
                    </div>
                  `
                    )
                    .join("")}
                </div>

                ${pedHtml}

                <div class="rp-qcard-foot">
                  <div class="rp-qcard-deck">
                    <span>Trong bộ: <strong>${esc(q.deckTitle)}</strong> · ${esc(q.lesson)}</span>
                  </div>
                  <div class="rp-qcard-foot-right">
                    <span class="rp-badge ${q.deckStatus === "Đã xuất bản" ? "ok" : "warn"}">${esc(q.deckStatus)}</span>
                    <button type="button" class="rp-btn-soft rp-qcard-preview-btn" data-rp-qpreview="${esc(q.id)}">Xem trước</button>
                  </div>
                </div>
              </article>
            `;
          })
          .join("")
      : `
        <div class="fam-card rp-class-empty-state">
          ${emptyIllus("search", "lg")}
          <div style="font-size:15px;font-weight:800;color:var(--ink);">Không tìm thấy câu hỏi nào khớp bộ lọc</div>
          <div class="rp-row-sub">Thử xoá bớt điều kiện lọc hoặc tìm với từ khoá ngắn gọn hơn.</div>
          <button type="button" class="rp-btn-blue" data-rp-action="q-reset">Xoá bộ lọc</button>
        </div>
      `;

    return `
      ${renderSkyBanner({
        eyebrow: isAdmin ? "NGÂN HÀNG HỌC LIỆU · QUẢN TRỊ NỘI DUNG" : "NGÂN HÀNG HỌC LIỆU · TÁC GIẢ",
        title: "Kho câu hỏi",
        subtitle: "Tìm kiếm theo bộ sách, lớp, mức độ nhận thức, xem gợi ý 2 tầng và chọn nhanh vào bộ bài tập.",
        searchAttr: "data-rp-qsearch",
        searchVal: ui.qSearch,
        searchPlaceholder: "Tìm nội dung câu hỏi, mã YCCĐ, bài học…",
        actionsHtml: `<button type="button" class="fam-btn yellow" data-rp-nav="${isAdmin ? "moderation" : "studio"}">${isAdmin ? "Mở Duyệt xuất bản →" : "Về Xưởng soạn →"}</button>`
      })}
      <div class="rp-body">
        <div class="rp-kpi-grid is-4">
          <div class="rp-kpi-card">
            <span class="rp-kpi-ic blue" aria-hidden="true">${RP_ICONS.layers}</span>
            <div class="rp-kpi-meta">
              <div class="rp-kpi-val">${DATA.questionBank.totalCatalogCount.toLocaleString("vi-VN")} câu</div>
              <div class="rp-kpi-lbl">Tổng kho câu hỏi</div>
            </div>
          </div>
          <div class="rp-kpi-card">
            <span class="rp-kpi-ic indigo" aria-hidden="true">${RP_ICONS.book}</span>
            <div class="rp-kpi-meta">
              <div class="rp-kpi-val">${mineCount} câu mẫu</div>
              <div class="rp-kpi-lbl">Trong bộ của tôi</div>
            </div>
          </div>
          <div class="rp-kpi-card">
            <span class="rp-kpi-ic green" aria-hidden="true">${RP_ICONS.check}</span>
            <div class="rp-kpi-meta">
              <div class="rp-kpi-val">${publishedCount}/${allItems.length} mẫu</div>
              <div class="rp-kpi-lbl">Đã xuất bản</div>
            </div>
          </div>
          <div class="rp-kpi-card">
            <span class="rp-kpi-ic amber" aria-hidden="true">${RP_ICONS.spark}</span>
            <div class="rp-kpi-meta">
              <div class="rp-kpi-val">${selectedCount} câu</div>
              <div class="rp-kpi-lbl">Đang chọn ghép bộ</div>
            </div>
          </div>
        </div>

        <div class="rp-qbank-layout">
          <aside class="rp-filter-panel">
            <div class="rp-filter-head">
              <div class="rp-filter-head-left">
                ${badgeIcon(RP_ICONS.filter)}
                <strong>Bộ lọc</strong>
                ${activeFilters.length > 0 ? `<span class="rp-filter-count-pill">${activeFilters.length}</span>` : ""}
              </div>
              <button type="button" class="rp-link-action" data-rp-action="q-reset" style="white-space:nowrap;">Xoá bộ lọc</button>
            </div>

            <div class="rp-field">
              <label for="rp-q-book">Bộ sách</label>
              <select id="rp-q-book" class="rp-select" data-rp-qfilter="qBook">
                <option value="all" ${ui.qBook === "all" ? "selected" : ""}>Mọi bộ sách</option>
                <option value="Kết nối tri thức" ${ui.qBook === "Kết nối tri thức" ? "selected" : ""}>Kết nối tri thức</option>
                <option value="Cambridge" ${ui.qBook === "Cambridge" ? "selected" : ""}>Cambridge</option>
                <option value="stem" ${ui.qBook === "stem" ? "selected" : ""}>stem</option>
              </select>
            </div>

            <div class="rp-filter-row-2">
              <div class="rp-field">
                <label for="rp-q-grade">Lớp</label>
                <select id="rp-q-grade" class="rp-select" data-rp-qfilter="qGrade">
                  <option value="all" ${ui.qGrade === "all" ? "selected" : ""}>Mọi lớp</option>
                  <option value="2" ${ui.qGrade === "2" ? "selected" : ""}>Lớp 2</option>
                  <option value="3" ${ui.qGrade === "3" ? "selected" : ""}>Lớp 3</option>
                </select>
              </div>
              <div class="rp-field">
                <label for="rp-q-subject">Môn</label>
                <select id="rp-q-subject" class="rp-select" data-rp-qfilter="qSubject">
                  <option value="all" ${ui.qSubject === "all" ? "selected" : ""}>Mọi môn</option>
                  <option value="toan" ${ui.qSubject === "toan" ? "selected" : ""}>Toán</option>
                  <option value="tv" ${ui.qSubject === "tv" ? "selected" : ""}>Tiếng Việt</option>
                  <option value="ta" ${ui.qSubject === "ta" ? "selected" : ""}>Tiếng Anh</option>
                </select>
              </div>
            </div>

            <div class="rp-field">
              <label>Mức độ nhận thức</label>
              <div class="rp-chip-group">
                ${levels
                  .map((lv) => {
                    const lvCls = `lv-${getLevelTone(lv)}`;
                    return `<button type="button" class="rp-filter-chip ${lvCls} ${ui.qLevel === lv ? "active" : ""}" data-rp-qlevel="${esc(lv)}">${esc(lv)}</button>`;
                  })
                  .join("")}
              </div>
            </div>

            <div class="rp-field">
              <label>Dạng câu</label>
              <div class="rp-chip-group">
                ${types.map((tp) => `<button type="button" class="rp-filter-chip ${ui.qType === tp ? "active" : ""}" data-rp-qtype="${esc(tp)}">${esc(tp)}</button>`).join("")}
              </div>
            </div>

            <label class="rp-filter-toggle">
              <span class="rp-filter-toggle-left">
                <input type="checkbox" data-rp-qmine ${ui.qMineOnly ? "checked" : ""} />
                <span>Chỉ câu trong bộ của tôi</span>
              </span>
              <span class="rp-badge idle">${mineCount}</span>
            </label>
          </aside>

          <div class="rp-qbank-main">
            <div class="rp-qbank-bar">
              <div class="rp-qbank-bar-left">
                <span class="rp-qbank-count"><strong>${displayCount.toLocaleString("vi-VN")}</strong> câu khớp bộ lọc</span>
                <span class="rp-badge idle">Hiển thị ${items.length} câu mẫu</span>
              </div>
              <div class="rp-qbank-bar-actions">
                <button type="button" class="rp-btn-soft rp-qbank-btn" data-rp-action="q-toggle-pedagogy">
                  ${ui.qShowPedagogy ? "Thu gọn gợi ý" : "Hiện gợi ý 2 tầng"}
                </button>
                <select class="rp-select rp-qbank-sort" data-rp-qfilter="qSort" aria-label="Sắp xếp câu hỏi">
                  <option value="updated" ${ui.qSort === "updated" ? "selected" : ""}>Mới cập nhật</option>
                  <option value="level" ${ui.qSort === "level" ? "selected" : ""}>Theo mức độ</option>
                  <option value="type" ${ui.qSort === "type" ? "selected" : ""}>Theo dạng câu</option>
                </select>
                <button type="button" class="rp-btn-soft rp-qbank-btn" data-rp-action="q-select-all">
                  ${allVisibleSelected && items.length ? `Bỏ chọn trang (${items.length})` : `Chọn cả trang (${items.length})`}
                </button>
              </div>
            </div>

            ${activeFilterRowHtml}
            ${bulkBarHtml}
            ${cardsHtml}
          </div>
        </div>
      </div>
    `;
  }

  function renderInbox(role) {
    const isTeacher = role === "teacher";
    const gv = DATA.teacher.inbox;
    const tabs = isTeacher
      ? [
          { id: "sent", label: "Góp ý tôi đã gửi", shortLabel: "Đã gửi", count: gv.sentCount, tone: "tone-blue", ic: RP_ICONS.mail },
          { id: "kq", label: "Kết quả luyện tập", shortLabel: "Luyện tập", count: gv.practiceCount, tone: "tone-green", ic: RP_ICONS.chart }
        ]
      : [
          { id: "mine", label: "Về học liệu của tôi", shortLabel: "Của tôi", count: 0, tone: "tone-blue", ic: RP_ICONS.book },
          { id: "sent", label: "Góp ý tôi đã gửi", shortLabel: "Đã gửi", count: 0, tone: "tone-indigo", ic: RP_ICONS.mail },
          { id: "review", label: "Kết quả duyệt", shortLabel: "Duyệt", count: 0, tone: "tone-violet", ic: RP_ICONS.shield },
          { id: "kq", label: "Kết quả luyện tập", shortLabel: "Luyện tập", count: 0, tone: "tone-green", ic: RP_ICONS.chart }
        ];
    if (!tabs.some((t) => t.id === ui.inboxTab)) ui.inboxTab = tabs[0].id;

    let leftHtml = `<div class="rp-empty-inline">${emptyIllus("inbox", "md")}<div class="rp-empty-sub">Chưa có tin nhắn nào trong thư mục này.</div></div>`;
    let rightHtml = `<div class="rp-empty-inline" style="min-height:220px;">${emptyIllus("inbox", "lg")}<div class="rp-empty-sub">Hộp này đang trống.</div></div>`;

    if (isTeacher && ui.inboxTab === "sent") {
      const sel = gv.sentThreads.find((x) => x.id === ui.inboxSelectedId) || gv.sentThreads[0];
      leftHtml = gv.sentThreads
        .map(
          (fb) => `
        <button type="button" class="rp-split-item ${sel && sel.id === fb.id ? "active" : ""}" data-rp-inbox-select="${esc(fb.id)}">
          <span class="rp-ic-tile ${fb.open ? "amber" : "green"}">${RP_ICONS.mail}</span>
          <div>
            <div class="rp-row-title">${esc(fb.title)}</div>
            <div class="rp-row-sub">${esc(fb.subject)} · ${esc(fb.slideRef)} · ${esc(fb.time)}</div>
          </div>
        </button>
      `
        )
        .join("");
      rightHtml = sel
        ? `
        <div class="rp-row-sub">Hộp thư › Góp ý tôi đã gửi</div>
        <h2 style="margin:0;font-size:19px;font-weight:800;">${esc(sel.title)}</h2>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <span class="rp-badge ok">${esc(sel.statusBadge)}</span>
          <span class="rp-badge blue">${esc(sel.slideRef)}</span>
          <span class="rp-badge warn">${esc(sel.severity)} · ${esc(sel.tags)}</span>
        </div>
        <blockquote style="margin:0;padding:12px 14px;border-left:3px solid #128CFF;background:#F8FBFF;border-radius:0 12px 12px 0;font-size:13.5px;">"${esc(sel.quote)}"</blockquote>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${sel.replies.map((rp) => `<div style="padding:10px 12px;border-radius:10px;background:#ECFDF5;font-size:13px;"><strong>${esc(rp.from)}:</strong> ${esc(rp.text)}</div>`).join("")}
        </div>
        <div style="display:flex;gap:8px;">
          <input type="text" id="rp-inbox-reply-input" placeholder="Trả lời người báo…" style="flex:1;padding:8px 12px;border-radius:10px;border:1px solid #D5E3F3;" />
          <button type="button" class="rp-btn-blue" data-rp-action="inbox-reply" data-rp-thread-id="${esc(sel.id)}">Gửi</button>
        </div>
      `
        : rightHtml;
    } else if (isTeacher && ui.inboxTab === "kq") {
      const sel = gv.practiceThreads.find((x) => x.id === ui.inboxSelectedId) || gv.practiceThreads[0];
      leftHtml = gv.practiceThreads
        .map(
          (pr) => `
        <button type="button" class="rp-split-item ${sel && sel.id === pr.id ? "active" : ""}" data-rp-inbox-select="${esc(pr.id)}">
          <span class="rp-badge blue">${pr.pct}%</span>
          <div>
            <div class="rp-row-title">${esc(pr.title)}</div>
            <div class="rp-row-sub">${esc(pr.group)}</div>
          </div>
        </button>
      `
        )
        .join("");
      rightHtml = sel
        ? `
        <h2 style="margin:0;font-size:19px;font-weight:800;">${esc(sel.title)}</h2>
        <div class="rp-grid-2">
          <div class="fam-card" style="padding:12px;box-shadow:none;"><strong>${esc(sel.correct)}</strong></div>
          <div class="fam-card" style="padding:12px;box-shadow:none;"><strong>${esc(sel.best)}</strong></div>
          <div class="fam-card" style="padding:12px;box-shadow:none;"><strong>${esc(sel.attempts)}</strong></div>
          <div class="fam-card" style="padding:12px;box-shadow:none;"><strong>${esc(sel.when)}</strong></div>
        </div>
        <div class="rp-row-sub">${esc(sel.summary)}</div>
        <div><button type="button" class="rp-btn-blue" data-rp-open-lib="3:toan">Luyện lại →</button></div>
      `
        : rightHtml;
    }

    return `
      ${renderSkyBanner({
        title: "Hộp thư",
        subtitle: "Theo dõi góp ý học liệu, kết quả kiểm duyệt và thông báo luyện tập."
      })}
      <div class="rp-body">
        ${renderNotebookPanel({
          ariaLabel: "Danh mục Hộp thư",
          title: "Danh mục hộp thư",
          titleIcon: RP_ICONS.mail,
          activeId: ui.inboxTab,
          attrName: "data-rp-inbox-tab",
          tabs,
          bodyHtml: `
            <div class="rp-split">
              <aside class="rp-split-left">${leftHtml}</aside>
              <section class="rp-split-right">${rightHtml}</section>
            </div>
          `
        })}
      </div>
    `;
  }

  /* ========================================================================
     ĐIỀU PHỐI RENDER & SỰ KIỆN TƯƠNG TÁC
     ======================================================================== */
  function renderCurrent(opts) {
    const options = opts || {};
    const el = container();
    if (!el || ui.role === "parent") return;
    if (options.resetScroll && !options.keepSubPage) {
      ui.studentSubPage = "main";
    }
    if (rpStickyResizeObs) {
      rpStickyResizeObs.disconnect();
      rpStickyResizeObs = null;
    }
    if (rpAchResizeObs) {
      rpAchResizeObs.disconnect();
      rpAchResizeObs = null;
    }
    if (ui.role === "student" && ui.studentSubPage === "avatar" && window.TruongNhaAvatar) {
      el.classList.add("is-avstudio");
      el.style.removeProperty("--fam-sticky-h");
      const resetScroll = Boolean(options.resetScroll);
      const prevAvScroll = resetScroll ? 0 : el.querySelector(".avstudio-page")?.scrollTop || 0;
      const prevAvCatsScroll = resetScroll ? 0 : el.querySelector(".avstudio-cats")?.scrollLeft || 0;
      const prevAvPickerScroll = resetScroll ? 0 : el.querySelector(".avstudio-picker-card")?.scrollTop || 0;
      el.innerHTML = window.TruongNhaAvatar.renderStudioPage(getStudentAvatarChild());
      if (prevAvScroll > 0) {
        const avEl = el.querySelector(".avstudio-page");
        if (avEl) avEl.scrollTop = prevAvScroll;
      }
      const avPickerEl = el.querySelector(".avstudio-picker-card");
      if (avPickerEl && prevAvPickerScroll > 0) {
        avPickerEl.scrollTop = prevAvPickerScroll;
      }
      const avCatsEl = el.querySelector(".avstudio-cats");
      if (avCatsEl) {
        if (prevAvCatsScroll > 0) avCatsEl.scrollLeft = prevAvCatsScroll;
        const activeAvCat = avCatsEl.querySelector(".avstudio-cat.active");
        if (activeAvCat && avCatsEl.scrollWidth > avCatsEl.clientWidth + 1) {
          const catLeft = activeAvCat.offsetLeft;
          const catRight = catLeft + activeAvCat.offsetWidth;
          const pad = 8;
          if (catLeft - pad < avCatsEl.scrollLeft) {
            avCatsEl.scrollLeft = Math.max(0, catLeft - pad);
          } else if (catRight + pad > avCatsEl.scrollLeft + avCatsEl.clientWidth) {
            avCatsEl.scrollLeft = catRight + pad - avCatsEl.clientWidth;
          }
        }
      }
      bindDelegatedEvents();
      if (window.TruongNhaApp && typeof window.TruongNhaApp.syncUrl === "function") {
        window.TruongNhaApp.syncUrl();
      }
      return;
    }
    el.classList.remove("is-avstudio");
    const prevPageScroll = options.resetScroll ? 0 : el.scrollTop;
    const prevRoadmapScroll = options.resetScroll ? 0 : el.querySelector(".roadmap-scene")?.scrollLeft || 0;
    const prevSubjScroll = options.resetScroll ? 0 : el.querySelector(".subj-card-grid")?.scrollLeft || 0;
    let html = "";
    if (ui.role === "student") {
      if (ui.tab === "assignments") html = renderStudentAssignments();
      else if (ui.tab === "results") html = renderStudentResults();
      else if (ui.tab === "achievements") html = renderStudentAchievements();
      else html = renderStudentOverview();
    } else if (ui.role === "teacher") {
      if (ui.tab === "classes") html = renderTeacherClasses();
      else if (ui.tab === "inbox") html = renderInbox("teacher");
      else html = renderTeacherOverview();
    } else if (ui.role === "author") {
      if (ui.tab === "studio") html = renderStudio("author");
      else if (ui.tab === "qbank") html = renderQuestionBank();
      else if (ui.tab === "inbox") html = renderInbox("author");
      else html = renderAuthorAdminOverview("author");
    } else if (ui.role === "admin") {
      if (ui.tab === "moderation") html = renderModeration();
      else if (ui.tab === "studio") html = renderStudio("admin");
      else if (ui.tab === "qbank") html = renderQuestionBank();
      else if (ui.tab === "inbox") html = renderInbox("admin");
      else html = renderAuthorAdminOverview("admin");
    }
    const progressNav = ui.role === "student" && ["results", "achievements"].includes(ui.tab)
      ? `<nav class="mobile-progress-nav" aria-label="Tiến độ học tập">
          <button type="button" data-mobile-progress="results" ${ui.tab === "results" ? 'aria-current="page"' : ""}>Hành trình</button>
          <button type="button" data-mobile-progress="achievements" ${ui.tab === "achievements" ? 'aria-current="page"' : ""}>Thành tích</button>
        </nav>`
      : "";
    el.innerHTML = progressNav + html;
    el.scrollTop = options.resetScroll ? 0 : prevPageScroll;
    const stickyEl = el.querySelector("#rp-sticky-bar");
    if (stickyEl) {
      const syncStickyHeight = () => {
        const h = Math.round(stickyEl.getBoundingClientRect().height);
        if (h > 0) el.style.setProperty("--fam-sticky-h", `${h}px`);
      };
      syncStickyHeight();
      if (typeof ResizeObserver === "function") {
        rpStickyResizeObs = new ResizeObserver(syncStickyHeight);
        rpStickyResizeObs.observe(stickyEl);
      }
      const scrolled = el.scrollTop > 16 || document.body.scrollTop > 16 || window.scrollY > 16;
      stickyEl.classList.toggle("is-scrolled", scrolled);
    } else {
      el.style.removeProperty("--fam-sticky-h");
    }
    const achHeroMain = el.querySelector(".rp-ach-hero-main");
    const achHeroLeft = el.querySelector(".rp-ach-hero-left");
    if (achHeroMain && achHeroLeft) {
      const syncAchStageSize = () => {
        const h = Math.round(achHeroLeft.getBoundingClientRect().height);
        if (h > 0) {
          const clamped = Math.max(120, Math.min(220, h));
          achHeroMain.style.setProperty("--ach-stage-size", `${clamped}px`);
        }
      };
      syncAchStageSize();
      if (typeof ResizeObserver === "function") {
        rpAchResizeObs = new ResizeObserver(syncAchStageSize);
        rpAchResizeObs.observe(achHeroLeft);
      }
    }
    const roadmapSceneEl = el.querySelector(".roadmap-scene");
    if (roadmapSceneEl && prevRoadmapScroll > 0) {
      roadmapSceneEl.scrollLeft = prevRoadmapScroll;
    }
    const subjGridEl = el.querySelector(".subj-card-grid");
    const subjStageEl = el.querySelector(".subj-tabs-stage");
    if (subjGridEl && subjStageEl) {
      if (prevSubjScroll > 0) subjGridEl.scrollLeft = prevSubjScroll;
      const prevBtn = subjStageEl.querySelector(".subj-nav-btn.prev");
      const nextBtn = subjStageEl.querySelector(".subj-nav-btn.next");
      const syncSubjNav = () => {
        const maxScroll = Math.max(0, subjGridEl.scrollWidth - subjGridEl.clientWidth);
        if (prevBtn) prevBtn.classList.toggle("is-hidden", subjGridEl.scrollLeft <= 6);
        if (nextBtn) nextBtn.classList.toggle("is-hidden", maxScroll <= 6 || subjGridEl.scrollLeft >= maxScroll - 6);
      };
      syncSubjNav();
      subjGridEl.addEventListener("scroll", syncSubjNav, { passive: true });
    }
    bindDelegatedEvents();
    if (window.TruongNhaApp && typeof window.TruongNhaApp.syncUrl === "function") {
      window.TruongNhaApp.syncUrl();
    }
  }

  function bindDelegatedEvents() {
    const el = container();
    if (!el || ui.bound) return;
    ui.bound = true;

    const syncRoleStickyShadow = () => {
      const stickyEl = el.querySelector("#rp-sticky-bar");
      if (!stickyEl) return;
      const scrolled = el.scrollTop > 16 || document.body.scrollTop > 16 || window.scrollY > 16;
      stickyEl.classList.toggle("is-scrolled", scrolled);
    };
    el.addEventListener("scroll", syncRoleStickyShadow, { passive: true });
    document.body.addEventListener("scroll", syncRoleStickyShadow, { passive: true });
    window.addEventListener("scroll", syncRoleStickyShadow, { passive: true });

    el.addEventListener("click", (e) => {
      const searchToggle = e.target.closest(".rp-mobile-search-toggle");
      if (searchToggle) {
        const expanded = searchToggle.getAttribute("aria-expanded") !== "true";
        searchToggle.setAttribute("aria-expanded", String(expanded));
        if (expanded) document.getElementById(searchToggle.getAttribute("aria-controls"))?.querySelector("input").focus();
        return;
      }
      if (ui.role === "student" && ui.studentSubPage === "avatar" && window.TruongNhaAvatar && e.target.closest(".avstudio-page")) {
        const stuChild = getStudentAvatarChild();
        const handled = window.TruongNhaAvatar.handleClick(e, stuChild, {
          onRerender: () => renderCurrent({ keepSubPage: true }),
          onSave: () => {
            const savedCfg = window.TruongNhaAvatar.getConfig(stuChild);
            const companions = (DATA.student.achievements && DATA.student.achievements.companions) || [];
            const matched = companions.find((c) => c.species === savedCfg.species);
            if (matched) ui.studentCompanionId = matched.id;
            ui.studentSubPage = "main";
            renderCurrent({ resetScroll: true });
          },
          onBack: () => {
            ui.studentSubPage = "main";
            renderCurrent({ resetScroll: true });
          }
        });
        if (handled) return;
      }
      const openLibBtn = e.target.closest("[data-rp-open-lib]");
      if (openLibBtn) {
        const [g, s] = openLibBtn.dataset.rpOpenLib.split(":");
        openLib(Number(g) || 2, s || "toan");
        return;
      }
      const navBtn = e.target.closest("[data-rp-nav]");
      if (navBtn) {
        const api = appApi();
        if (api && typeof api.navigateRoleTab === "function") {
          api.navigateRoleTab(navBtn.dataset.rpNav);
        }
        return;
      }
      const resTabBtn = e.target.closest("[data-rp-result-tab]");
      if (resTabBtn) {
        ui.studentResultTab = resTabBtn.dataset.rpResultTab || "goals";
        ui.studentSelectedSkillIdx = null;
        renderCurrent();
        return;
      }
      const jumpResBtn = e.target.closest("[data-rp-jump-result]");
      if (jumpResBtn) {
        ui.studentResultTab = jumpResBtn.dataset.rpJumpResult || "goals";
        ui.studentSelectedSkillIdx = null;
        renderCurrent();
        const panelEl = el.querySelector(".rp-panel");
        if (panelEl) panelEl.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      const subjScrollBtn = e.target.closest("[data-rp-subj-scroll]");
      if (subjScrollBtn) {
        const gridEl = el.querySelector(".subj-card-grid");
        if (gridEl) {
          const dir = Number(subjScrollBtn.dataset.rpSubjScroll) || 1;
          gridEl.scrollBy({ left: dir * 280, behavior: "smooth" });
        }
        return;
      }
      const kanbanMoreBtn = e.target.closest("[data-rp-kanban-more]");
      if (kanbanMoreBtn) {
        openStudentKanbanModal(kanbanMoreBtn.dataset.rpKanbanMore || "tot");
        return;
      }
      const yccdBandBtn = e.target.closest("[data-rp-yccd-band]");
      if (yccdBandBtn) {
        ui.studentYccdBand = yccdBandBtn.dataset.rpYccdBand || "tot";
        ui.studentYccdExpanded = false;
        renderCurrent();
        return;
      }
      if (e.target.closest("[data-rp-toggle-yccd]")) {
        ui.studentYccdExpanded = !ui.studentYccdExpanded;
        renderCurrent();
        return;
      }
      const jumpGoalBtn = e.target.closest("[data-rp-jump-goal]");
      if (jumpGoalBtn) {
        const targetId = jumpGoalBtn.dataset.rpJumpGoal || "dd";
        const goalsList = (DATA.student.results && DATA.student.results.goalSubjects) || [];
        const matched = goalsList.find((g) => g.id === targetId) || goalsList[0];
        ui.studentResultTab = "goals";
        if (matched) {
          ui.studentGoalSubj = matched.id;
          ui.studentYccdBand = matched.good.length ? "tot" : matched.needPractice.length ? "dat" : matched.notGood.length ? "chua" : "moi";
        }
        ui.studentYccdExpanded = false;
        renderCurrent();
        return;
      }
      const skillSubjBtn = e.target.closest("[data-rp-skill-subj]");
      if (skillSubjBtn) {
        ui.studentSkillSubject = skillSubjBtn.dataset.rpSkillSubj || "all";
        ui.studentSelectedSkillIdx = null;
        renderCurrent();
        return;
      }
      const skillStageBtn = e.target.closest("[data-rp-skill-stage]");
      if (skillStageBtn) {
        const stg = skillStageBtn.dataset.rpSkillStage || "all";
        ui.studentSkillStage = stg === "all" ? "all" : ui.studentSkillStage === stg ? "all" : stg;
        ui.studentSelectedSkillIdx = null;
        renderCurrent();
        return;
      }
      if (e.target.closest("[data-rp-close-flower]")) {
        ui.studentSelectedSkillIdx = null;
        renderCurrent();
        return;
      }
      const flowerBtn = e.target.closest("[data-rp-select-flower]");
      if (flowerBtn) {
        const idx = Number(flowerBtn.dataset.rpSelectFlower);
        ui.studentSelectedSkillIdx = ui.studentSelectedSkillIdx === idx ? null : idx;
        renderCurrent();
        return;
      }
      const badgePrevBtn = e.target.closest("[data-rp-badge-preview]");
      if (badgePrevBtn) {
        const [kind, rawIdx] = String(badgePrevBtn.dataset.rpBadgePreview || "").split(":");
        const idx = Number(rawIdx) || 0;
        const ach = DATA.student.achievements;
        const prof = DATA.student.profile;
        const list = kind === "streak" ? ach.streakBadges : ach.starBadges;
        const b = list && list[idx];
        if (b) {
          const targets = kind === "streak" ? [3, 7, 14, 30, 100] : [10, 100, 500, 1000, 2000];
          const curVal = kind === "streak" ? prof.streak : prof.stars;
          const longestStreak = kind === "streak" ? Math.max(Number(prof.longestStreak) || 0, Number(prof.streak) || 0) : 0;
          const targetVal = targets[idx] || 100;
          const remaining = Math.max(0, targetVal - curVal);
          const pctVal = Math.min(100, Math.round((curVal / targetVal) * 100));
          const fillPct = curVal > 0 ? Math.max(6, pctVal) : 0;
          const curFmt = Number(curVal).toLocaleString("vi-VN");
          const longestFmt = Number(longestStreak).toLocaleString("vi-VN");
          const targetFmt = Number(targetVal).toLocaleString("vi-VN");
          const remainingFmt = Number(remaining).toLocaleString("vi-VN");
          const unit = kind === "streak" ? "ngày liên tục" : "sao";
          const categoryLabel = kind === "streak" ? "Huy hiệu Chuỗi ngày học" : "Huy hiệu Tích sao";
          const ctaLabel = kind === "streak" ? "Học tiếp hôm nay →" : "Luyện bài lấy thêm sao →";
          const tierMap = {
            "Đồng": "bronze",
            "Bạc": "silver",
            "Vàng": "gold",
            "Bạch kim": "platinum",
            "Kim cương": "diamond"
          };
          const tierKey = tierMap[b.tier] || "gold";
          const assetName = (b && b.asset) || "star-1-khoi-dong.png";
          const sparkSvg = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.5l2.3 7.2 7.2 2.3-7.2 2.3L12 20.5l-2.3-7.2L2.5 11l7.2-2.3L12 1.5Z"/></svg>`;
          const checkSvg = `<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.2 8.4 6.4 11.6 12.8 4.8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
          const streakStatsHtml = kind === "streak"
            ? `
              <div class="rp-bm-streak-stats">
                <div class="rp-bm-streak-stat is-current">
                  <span class="rp-bm-streak-stat-lbl">Chuỗi hiện tại</span>
                  <strong class="rp-bm-streak-stat-val">${curFmt} ngày</strong>
                </div>
                <div class="rp-bm-streak-stat is-record">
                  <span class="rp-bm-streak-stat-lbl">Kỷ lục dài nhất</span>
                  <strong class="rp-bm-streak-stat-val">${longestFmt} ngày</strong>
                </div>
              </div>
              ${!b.unlocked && longestStreak > curVal ? `<div class="rp-bm-streak-note">Tiến độ tính theo chuỗi hiện tại — học đều mỗi ngày để vượt kỷ lục nhé!</div>` : ""}
            `
            : "";
          const statusHtml = b.unlocked
            ? `<span class="rp-bm-status-chip is-unlocked">${checkSvg}<span>Đã mở khóa</span></span>`
            : `<span class="rp-bm-status-chip is-progress">Tiến độ · ${curFmt}/${targetFmt} ${unit}</span>`;
          const lowerDetailHtml = b.unlocked
            ? `<div class="rp-bm-unlocked-note">${sparkSvg}<span>Mốc đạt được: <strong>${esc(b.icon)}</strong></span></div>`
            : `
              <div class="rp-bm-prog-box">
                <div class="rp-bm-prog-head">
                  <span class="rp-bm-prog-lbl">Tiến độ chinh phục</span>
                  <span class="rp-bm-prog-val">${curFmt}/${targetFmt} · ${pctVal}%</span>
                </div>
                <div class="rp-bm-prog-track" role="progressbar" aria-valuenow="${pctVal}" aria-valuemin="0" aria-valuemax="100" aria-label="Tiến độ huy hiệu ${esc(b.name)}">
                  <div class="rp-bm-prog-fill" style="width:${fillPct}%"></div>
                </div>
              </div>
            `;
          openInfoModal(
            categoryLabel,
            `${b.name} (${b.tier})`,
            `
              <div class="rp-bm-hero">
                <div class="rp-bm-rays" aria-hidden="true"></div>
                <div class="rp-bm-halo" aria-hidden="true"></div>
                <div class="rp-bm-ring" aria-hidden="true"></div>
                <span class="rp-bm-spark s1" aria-hidden="true">${sparkSvg}</span>
                <span class="rp-bm-spark s2" aria-hidden="true">${sparkSvg}</span>
                <span class="rp-bm-spark s3" aria-hidden="true">${sparkSvg}</span>
                <span class="rp-bm-spark s4" aria-hidden="true">${sparkSvg}</span>
                <span class="rp-bm-spark s5" aria-hidden="true">${sparkSvg}</span>
                <span class="rp-bm-spark s6" aria-hidden="true">${sparkSvg}</span>
                <div class="rp-bm-top-pills">
                  <span class="rp-bm-cat-pill">${esc(categoryLabel)}</span>
                  <span class="rp-bm-tier-pill">Bậc ${esc(b.tier)}</span>
                </div>
                <div class="rp-bm-medal-wrap">
                  <img class="rp-bm-medal-img" src="./assets/badges/${esc(assetName)}?v=badge8" alt="${esc(b.name)}" />
                  <span class="rp-bm-shadow" aria-hidden="true"></span>
                </div>
                ${statusHtml}
              </div>
              <div class="rp-bm-content">
                <h3 class="rp-bm-title">${esc(b.name)}</h3>
                <p class="rp-bm-desc">
                  ${b.unlocked
                    ? `Tuyệt vời! Em đã chinh phục mốc <strong>${esc(b.icon)}</strong> và rước huy hiệu bậc <strong>${esc(b.tier)}</strong> về tủ.`
                    : `Còn <strong>${remainingFmt} ${unit}</strong> nữa để mở khóa huy hiệu bậc <strong>${esc(b.tier)}</strong>.`}
                </p>
                ${streakStatsHtml}
                ${lowerDetailHtml}
              </div>
            `,
            `
              <button type="button" class="rp-bm-btn-close" data-close-modal="preview-modal">Đóng</button>
              <button type="button" class="rp-bm-btn-cta" data-close-modal="preview-modal" onclick="if(window.TruongNhaApp) window.TruongNhaApp.openLibrary(2,'toan')">${ctaLabel}</button>
            `,
            { badgeShowcase: true, tierKey }
          );
        }
        return;
      }
      const weekBtn = e.target.closest("[data-rp-week-idx]");
      if (weekBtn) {
        ui.studentWeekIdx = Number(weekBtn.dataset.rpWeekIdx) || 0;
        renderCurrent();
        return;
      }
      const copyCodeBtn = e.target.closest("[data-rp-copy-code]");
      if (copyCodeBtn) {
        e.stopPropagation();
        const code = copyCodeBtn.dataset.rpCopyCode || "";
        if (code) {
          if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
            navigator.clipboard.writeText(code).catch(() => {});
          }
          ui.copiedClassCode = code;
          renderCurrent();
          setTimeout(() => {
            if (ui.copiedClassCode === code) {
              ui.copiedClassCode = "";
              renderCurrent();
            }
          }, 1600);
        }
        return;
      }
      const classFilterBtn = e.target.closest("[data-rp-class-filter]");
      if (classFilterBtn) {
        const nextFilter = classFilterBtn.dataset.rpClassFilter || "all";
        ui.teacherClassFilter = nextFilter;
        if (nextFilter === "all" && classFilterBtn.dataset.rpResetSearch === "1") {
          ui.teacherClassSearch = "";
        }
        renderCurrent();
        return;
      }
      const classBtn = e.target.closest("[data-rp-open-class]");
      if (classBtn) {
        e.stopPropagation();
        ui.teacherClassId = classBtn.dataset.rpOpenClass;
        ui.teacherClassTab = classBtn.dataset.rpOpenTab || "overview";
        const api = appApi();
        if (api && typeof api.navigateRoleTab === "function") api.navigateRoleTab("classes");
        return;
      }
      const classCard = e.target.closest("[data-rp-class-card]");
      if (classCard && !e.target.closest("button, a, input")) {
        ui.teacherClassId = classCard.dataset.rpClassCard;
        ui.teacherClassTab = "overview";
        const api = appApi();
        if (api && typeof api.navigateRoleTab === "function") api.navigateRoleTab("classes");
        return;
      }
      if (e.target.closest("[data-rp-back-classes]")) {
        ui.teacherClassId = null;
        renderCurrent();
        return;
      }
      const classTab = e.target.closest("[data-rp-class-tab]");
      if (classTab) {
        ui.teacherClassTab = classTab.dataset.rpClassTab;
        renderCurrent();
        return;
      }
      const stuFilter = e.target.closest("[data-rp-stu-filter]");
      if (stuFilter) {
        ui.teacherStudentFilter = stuFilter.dataset.rpStuFilter;
        renderCurrent();
        return;
      }
      const goalSubj = e.target.closest("[data-rp-goal-subj]");
      if (goalSubj) {
        ui.studentGoalSubj = goalSubj.dataset.rpGoalSubj;
        const goalsList = (DATA.student.results && DATA.student.results.goalSubjects) || [];
        const matched = goalsList.find((g) => g.id === ui.studentGoalSubj);
        if (matched) {
          ui.studentYccdBand = matched.good.length ? "tot" : matched.needPractice.length ? "dat" : matched.notGood.length ? "chua" : "moi";
        }
        ui.studentYccdExpanded = false;
        renderCurrent();
        return;
      }
      const compBtn = e.target.closest("[data-rp-companion]");
      if (compBtn) {
        ui.studentCompanionId = compBtn.dataset.rpCompanion;
        const companions = (DATA.student.achievements && DATA.student.achievements.companions) || [];
        const picked = companions.find((c) => c.id === ui.studentCompanionId);
        if (picked && window.TruongNhaAvatar && typeof window.TruongNhaAvatar.setConfig === "function") {
          const stuChild = getStudentAvatarChild();
          if (typeof window.TruongNhaAvatar.switchSpecies === "function") {
            window.TruongNhaAvatar.switchSpecies(stuChild, picked.species, picked.bg);
          } else {
            window.TruongNhaAvatar.setConfig(stuChild, {
              species: picked.species,
              color: "native",
              expression: "cute",
              hat: "none",
              scarf: "none",
              headphones: "none",
              glasses: "none",
              outfit: "none",
              bag: "none",
              shoes: "none",
              motion: "idle",
              bg: picked.bg || "sunshine",
              accColors: {}
            });
          }
        }
        renderCurrent();
        return;
      }
      const studioStatus = e.target.closest("[data-rp-studio-status]");
      if (studioStatus) {
        ui.studioStatus = studioStatus.dataset.rpStudioStatus;
        renderCurrent();
        return;
      }
      const studioType = e.target.closest("[data-rp-studio-type]");
      if (studioType) {
        ui.studioTypeFilter = studioType.dataset.rpStudioType;
        renderCurrent();
        return;
      }
      const studioSelect = e.target.closest("[data-rp-studio-select]");
      if (studioSelect) {
        ui.studioSelectedId = studioSelect.dataset.rpStudioSelect;
        renderCurrent();
        return;
      }
      const modStage = e.target.closest("[data-rp-mod-stage]");
      if (modStage) {
        ui.modStage = modStage.dataset.rpModStage;
        ui.modAiResult = "";
        ui.modFeedbackMsg = "";
        renderCurrent();
        return;
      }
      const modType = e.target.closest("[data-rp-mod-type]");
      if (modType) {
        ui.modTypeFilter = modType.dataset.rpModType;
        ui.modFeedbackMsg = "";
        renderCurrent();
        return;
      }
      const modSelect = e.target.closest("[data-rp-mod-select]");
      if (modSelect) {
        ui.modSelectedId = modSelect.dataset.rpModSelect;
        ui.modAiResult = "";
        ui.modFeedbackMsg = "";
        renderCurrent();
        return;
      }
      const modSub = e.target.closest("[data-rp-mod-subview]");
      if (modSub) {
        ui.modSubView = modSub.dataset.rpModSubview;
        renderCurrent();
        return;
      }
      const catTap = e.target.closest("[data-rp-catalog-tap]");
      if (catTap) {
        ui.modCatalogTap = catTap.dataset.rpCatalogTap || "all";
        renderCurrent();
        return;
      }
      const qLevel = e.target.closest("[data-rp-qlevel]");
      if (qLevel) {
        const val = qLevel.dataset.rpQlevel;
        ui.qLevel = ui.qLevel === val ? "all" : val;
        renderCurrent();
        return;
      }
      const qType = e.target.closest("[data-rp-qtype]");
      if (qType) {
        const val = qType.dataset.rpQtype;
        ui.qType = ui.qType === val ? "all" : val;
        renderCurrent();
        return;
      }
      const qClearOne = e.target.closest("[data-rp-qclear-one]");
      if (qClearOne) {
        const key = qClearOne.dataset.rpQclearOne;
        if (key === "qMineOnly") ui.qMineOnly = false;
        else if (key === "qSearch") ui.qSearch = "";
        else if (key) ui[key] = "all";
        renderCurrent();
        return;
      }
      const qPrevBtn = e.target.closest("[data-rp-qpreview]");
      if (qPrevBtn) {
        const qId = qPrevBtn.dataset.rpQpreview;
        const q = DATA.questionBank.items.find((item) => item.id === qId);
        if (q) {
          const letters = ["A", "B", "C", "D", "E", "F"];
          openInfoModal(
            `${q.subjectName} ${q.grade} · ${q.yccd}`,
            `Xem trước câu hỏi (${q.id})`,
            `
              <div style="display:flex;flex-direction:column;gap:12px;">
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <span class="rp-badge ${getLevelTone(q.level)}">${esc(q.level)}</span>
                  <span class="rp-badge idle">${esc(q.type)}</span>
                  <span class="rp-badge ok">${esc(q.lesson)}</span>
                </div>
                <div style="font-size:15.5px;font-weight:800;color:var(--ink);line-height:1.45;">${esc(q.prompt)}</div>
                <div style="display:flex;flex-direction:column;gap:8px;">
                  ${q.options
                    .map(
                      (o, oIdx) => `
                    <div class="rp-qopt ${o.correct ? "correct" : ""}">
                      <span class="rp-qopt-key" aria-hidden="true">${o.correct ? "✓" : letters[oIdx] || oIdx + 1}</span>
                      <div class="rp-qopt-body">
                        <div class="rp-qopt-text">${esc(o.text)}</div>
                        ${o.wrongReason ? `<div class="rp-qopt-why">${esc(o.wrongReason)}</div>` : ""}
                      </div>
                    </div>
                  `
                    )
                    .join("")}
                </div>
                <div class="rp-pedagogy-box">
                  <div class="rp-ped-item"><span class="rp-ped-tag sky">Gợi ý 1</span><span>${esc(q.hint1)}</span></div>
                  <div class="rp-ped-item"><span class="rp-ped-tag indigo">Gợi ý 2</span><span>${esc(q.hint2)}</span></div>
                  <div class="rp-ped-item"><span class="rp-ped-tag ok">Giải thích</span><span>${esc(q.explanation)}</span></div>
                  <div class="rp-ped-item"><span class="rp-ped-tag warn">Ghi chú GV</span><span>${esc(q.teacherNote)}</span></div>
                </div>
              </div>
            `,
            `<button type="button" class="btn-primary" data-close-modal="preview-modal">Đóng</button>`
          );
        }
        return;
      }
      const inboxTab = e.target.closest("[data-rp-inbox-tab]");
      if (inboxTab) {
        ui.inboxTab = inboxTab.dataset.rpInboxTab;
        ui.inboxSelectedId = null;
        renderCurrent();
        return;
      }
      const inboxSel = e.target.closest("[data-rp-inbox-select]");
      if (inboxSel) {
        ui.inboxSelectedId = inboxSel.dataset.rpInboxSelect;
        renderCurrent();
        return;
      }

      const actionBtn = e.target.closest("[data-rp-action]");
      if (!actionBtn) {
        if (
          ui.studentSelectedSkillIdx !== null &&
          !e.target.closest(".garden-card-detail") &&
          !e.target.closest(".garden-flower-plot")
        ) {
          ui.studentSelectedSkillIdx = null;
          renderCurrent();
        }
        return;
      }
      const act = actionBtn.dataset.rpAction;

      if (act === "toggle-tasks") {
        ui.studentShowAllTasks = !ui.studentShowAllTasks;
        renderCurrent();
      } else if (act === "dismiss-student-notif") {
        ui.studentNotifDismissed = true;
        renderCurrent();
      } else if (act === "toggle-sample-assign") {
        ui.studentShowSampleAssign = !ui.studentShowSampleAssign;
        renderCurrent();
      } else if (act === "toggle-studio-filter") {
        ui.studioFilterOpen = !ui.studioFilterOpen;
        renderCurrent();
      } else if (act === "close-studio-filter") {
        ui.studioFilterOpen = false;
        renderCurrent();
      } else if (act === "toggle-mod-filter") {
        ui.modFilterOpen = !ui.modFilterOpen;
        renderCurrent();
      } else if (act === "close-mod-filter") {
        ui.modFilterOpen = false;
        renderCurrent();
      } else if (act === "q-reset") {
        ui.qBook = "all";
        ui.qGrade = "all";
        ui.qSubject = "all";
        ui.qLevel = "all";
        ui.qType = "all";
        ui.qMineOnly = false;
        ui.qSearch = "";
        renderCurrent();
      } else if (act === "q-select-all") {
        const visibleItems = getFilteredQuestionBankItems();
        const allChecked = visibleItems.length > 0 && visibleItems.every((q) => Boolean(ui.qSelectedIds[q.id]));
        visibleItems.forEach((q) => {
          if (allChecked) delete ui.qSelectedIds[q.id];
          else ui.qSelectedIds[q.id] = true;
        });
        renderCurrent();
      } else if (act === "q-toggle-pedagogy") {
        ui.qShowPedagogy = !ui.qShowPedagogy;
        renderCurrent();
      } else if (act === "q-clear-selection") {
        ui.qSelectedIds = {};
        renderCurrent();
      } else if (act === "q-add-to-deck") {
        const picked = DATA.questionBank.items.filter((q) => Boolean(ui.qSelectedIds[q.id]));
        if (picked.length) {
          openInfoModal(
            "Kho câu hỏi → Xưởng soạn",
            `Ghép ${picked.length} câu hỏi vào bộ bài tập`,
            `
              <div style="display:flex;flex-direction:column;gap:10px;">
                <div class="rp-row-sub">Các câu hỏi sau sẽ được đóng gói thành một bản nháp mới trong <strong>Xưởng soạn</strong>:</div>
                <div style="display:flex;flex-direction:column;gap:6px;max-height:220px;overflow-y:auto;">
                  ${picked
                    .map(
                      (q) => `
                    <div style="padding:8px 10px;border-radius:10px;border:1px solid #DCE9FA;background:#F8FBFF;font-size:12.5px;">
                      <strong>${esc(q.id)}</strong> · ${esc(q.prompt)}
                    </div>
                  `
                    )
                    .join("")}
                </div>
              </div>
            `,
            `
              <button type="button" class="btn-secondary" data-close-modal="preview-modal">Huỷ</button>
              <button type="button" class="btn-primary" data-rp-bundle-confirm>Tạo bản nháp trong Xưởng soạn</button>
            `
          );
        }
      } else if (act === "create-draft") {
        const id = `xs-${Date.now()}`;
        DATA.author.studioItems.unshift({
          id,
          title: "Bài tập mới: Ôn tập nhân chia trong phạm vi 1 000",
          group: "Toán 3",
          kind: "quiz",
          kindLabel: "Bộ bài tập",
          format: "Bộ câu hỏi tương tác",
          formatDesc: "Gồm 10 câu hỏi mẫu kèm gợi ý 2 tầng",
          version: "Bản 1",
          code: "3·TOÁN·MỚI",
          status: "draft",
          statusLabel: "Bản nháp",
          updated: "vừa tạo",
          author: "[TEST] CN Tác giả 1",
          breadcrumb: "Toán 3 › Chương 1. Ôn tập và bổ sung › Bản nháp mới",
          previewDesc: "Bản nháp mới tạo từ Xưởng soạn để kiểm thử quy trình biên soạn & gửi duyệt."
        });
        ui.studioSelectedId = id;
        ui.studioStatus = "all";
        renderCurrent();
      } else if (act === "submit-review") {
        const draft = DATA.author.studioItems.find((i) => i.id === actionBtn.dataset.rpDraftId);
        if (draft) {
          draft.status = "pending";
          draft.statusLabel = "Chờ duyệt";
          renderCurrent();
        }
      } else if (act === "delete-draft") {
        const idx = DATA.author.studioItems.findIndex((i) => i.id === actionBtn.dataset.rpDraftId);
        if (idx >= 0) {
          DATA.author.studioItems.splice(idx, 1);
          renderCurrent();
        }
      } else if (act === "open-slide-frames") {
        openInfoModal(
          "Khung trình bày chuẩn",
          "Khung Slide & Bộ bài tập",
          `<div class="preview-details">${DATA.author.slideTemplates.map((tp) => `<div><strong>${esc(tp.name)}:</strong> ${esc(tp.desc)}</div>`).join("")}</div>`
        );
      } else if (act === "mod-clear-filter") {
        ui.modTypeFilter = "all";
        ui.modSearch = "";
        renderCurrent();
      } else if (act === "mod-ai-clear") {
        ui.modAiResult = "";
        renderCurrent();
      } else if (act === "mod-ai-review") {
        ui.modAiResult = "Trợ lý AI đã rà soát 10 câu: 0 lỗi công thức, đề xuất giữ nguyên câu 8 và bổ sung gợi ý đơn vị tính ở câu 9.";
        renderCurrent();
      } else if (act === "mod-ai-tag") {
        ui.modAiResult = "Trợ lý AI đề xuất gắn YCCĐ 3.SO.18 (Tính giá trị biểu thức có dấu ngoặc và không có dấu ngoặc).";
        renderCurrent();
      } else if (act === "mod-approve") {
        const modId = actionBtn.dataset.rpModId;
        const item = DATA.admin.moderationItems.find((i) => i.id === modId);
        if (item && item.stage === "published") {
          ui.modFeedbackTone = "ok";
          ui.modFeedbackMsg = "Học liệu này đã ở trạng thái Đã xuất bản và hiển thị trong Thư viện.";
          renderCurrent();
        } else if (item) {
          moveModerationItem(item.id, "published", "Đã xuất bản", "Đã duyệt xuất bản học liệu và đồng bộ lên Thư viện.");
        }
      } else if (act === "mod-request-fix") {
        const noteEl = document.getElementById("rp-mod-note");
        const noteText = (noteEl ? noteEl.value : ui.modNoteDraft || "").trim();
        if (!noteText) {
          ui.modFeedbackTone = "warn";
          ui.modFeedbackMsg = "Vui lòng nhập nhận xét gửi tác giả trước khi Yêu cầu sửa.";
          renderCurrent();
          const nextNote = document.getElementById("rp-mod-note");
          if (nextNote) nextNote.focus();
        } else {
          moveModerationItem(actionBtn.dataset.rpModId, "editing", "Biên tập", "Đã chuyển học liệu sang tab Biên tập kèm nhận xét gửi tác giả.");
        }
      } else if (act === "mod-block") {
        const noteEl = document.getElementById("rp-mod-note");
        const noteText = (noteEl ? noteEl.value : ui.modNoteDraft || "").trim();
        if (!noteText) {
          ui.modFeedbackTone = "warn";
          ui.modFeedbackMsg = "Vui lòng nhập lý do nhận xét trước khi Chặn học liệu.";
          renderCurrent();
          const nextNote = document.getElementById("rp-mod-note");
          if (nextNote) nextNote.focus();
        } else {
          moveModerationItem(actionBtn.dataset.rpModId, "blocked", "Đã chặn", "Đã chuyển học liệu sang tab Đã chặn.");
        }
      } else if (act === "add-students-submit") {
        const ta = document.getElementById("rp-add-students-input");
        const cls = DATA.teacher.classes.find((c) => c.id === ui.teacherClassId);
        const lines = (ta ? ta.value : "")
          .split(/\n+/)
          .map((s) => s.trim())
          .filter(Boolean);
        if (cls && lines.length) {
          lines.forEach((name, idx) => {
            cls.studentsList.push({
              id: `new-${Date.now()}-${idx}`,
              name,
              avatar: name.slice(0, 1).toUpperCase(),
              loginCode: `${cls.code}${cls.studentsList.length + 1}`,
              parentCode: `PH${cls.studentsList.length + 1}99`,
              pin: "••••••",
              lastSeen: "Chưa mở app",
              inactiveWeek: true,
              locked: false
            });
          });
          cls.totalStudents = cls.studentsList.length;
          renderCurrent();
        }
      } else if (act === "inbox-reply") {
        const input = document.getElementById("rp-inbox-reply-input");
        const fb = DATA.teacher.inbox.sentThreads.find((x) => x.id === actionBtn.dataset.rpThreadId);
        if (fb && input && input.value.trim()) {
          fb.replies.push({ from: "Bạn", text: input.value.trim() });
          renderCurrent();
        }
      } else if (act === "create-class") {
        const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        let genCode = "";
        for (let i = 0; i < 6; i += 1) {
          genCode += chars[Math.floor(Math.random() * chars.length)];
        }
        ui.pendingClassCode = genCode;
        openInfoModal(
          "Quản lý lớp học",
          "Tạo lớp học mới",
          `
            <div style="display:flex;flex-direction:column;gap:14px;">
              <div class="rp-field">
                <label for="rp-new-class-name">Tên lớp học</label>
                <input type="text" id="rp-new-class-name" placeholder="Ví dụ: Lớp 2A" value="" style="width:100%;height:38px;padding:0 12px;border-radius:10px;border:1.5px solid #CBD5E1;font-size:13.5px;font-weight:600;color:var(--ink);" />
              </div>
              <div class="rp-field">
                <label for="rp-new-class-grade">Khối lớp</label>
                <select id="rp-new-class-grade" style="width:100%;height:38px;padding:0 12px;border-radius:10px;border:1.5px solid #CBD5E1;font-size:13.5px;font-weight:600;color:var(--ink);background:#FFFFFF;">
                  <option value="1">Khối 1</option>
                  <option value="2" selected>Khối 2</option>
                  <option value="3">Khối 3</option>
                  <option value="4">Khối 4</option>
                  <option value="5">Khối 5</option>
                </select>
              </div>
              <div style="padding:10px 12px;border-radius:12px;background:#F4F9FF;border:1px solid #D6E7FB;display:flex;align-items:center;justify-content:space-between;font-size:13px;">
                <span style="color:var(--ink-2);font-weight:600;">Mã tham gia tự động</span>
                <strong style="font-family:var(--f-mono,ui-monospace,monospace);color:var(--ink-brand);letter-spacing:0.06em;">${esc(genCode)}</strong>
              </div>
            </div>
          `,
          `
            <button type="button" class="btn-secondary" data-close-modal="preview-modal">Huỷ</button>
            <button type="button" class="btn-primary" data-rp-create-class-submit>Tạo lớp học</button>
          `
        );
        const nameInput = document.getElementById("rp-new-class-name");
        if (nameInput) nameInput.focus();
      } else if (act === "assign-work") {
        openInfoModal(
          "Giao bài cho lớp",
          "Chọn học liệu giao bài",
          `<div class="preview-details"><div>Thầy cô có thể chọn bài từ <strong>Thư viện</strong>, đặt hạn hoàn thành và chọn hình thức <strong>Làm trên máy</strong> hoặc <strong>Tổ chức tại lớp</strong>.</div></div>`
        );
      } else if (act === "copy-parent-guide") {
        openInfoModal(
          "Hướng dẫn phụ huynh",
          "Đã sao chép hướng dẫn kết nối",
          `<div class="preview-details"><div>Phụ huynh nhập mã lớp và mã phụ huynh tại mục <strong>Con tôi → + Thêm con</strong> để theo dõi kết quả học tập hằng ngày.</div></div>`
        );
      } else if (act === "issue-pin") {
        openInfoModal(
          "Cấp mã PIN học sinh",
          actionBtn.dataset.rpStudentName || "Học sinh",
          `<div class="preview-details"><div>Mã PIN đăng nhập 6 chữ số mới đã được tạo sẵn sàng để in thẻ gửi học sinh.</div></div>`
        );
      } else if (act === "add-catalog-row") {
        openInfoModal(
          "Mục lục sách",
          "Thêm / dán mục lục bài học",
          `<div class="preview-details"><div>Cho phép dán danh sách Tập · Chủ đề · Số bài · Tên bài để khởi tạo nhanh khung mục lục môn học.</div></div>`
        );
      } else if (act === "open-avatar" && window.TruongNhaAvatar) {
        window.TruongNhaAvatar.startEditing(getStudentAvatarChild());
        ui.studentSubPage = "avatar";
        renderCurrent({ resetScroll: true, keepSubPage: true });
      } else if (act === "personalize-lib") {
        openTeachingProfileModal();
      } else if (act === "edit-catalog-row" || act === "upload-ref-material" || act === "archive-class" || act === "edit-draft" || act === "draft-history") {
        openInfoModal("Thông báo giao diện", "Thao tác mô phỏng", `<div class="preview-details"><div>Giao diện đã đồng bộ bố cục và nút bấm theo hệ thống thiết kế Trường Nhà.</div></div>`);
      }
    });

    el.addEventListener("change", (e) => {
      if (e.target.matches("[data-rp-lb-book]")) {
        ui.studentLbBook = e.target.value;
        renderCurrent();
      } else if (e.target.matches("[data-rp-lb-scope]")) {
        ui.studentLbScope = e.target.value;
        renderCurrent();
      } else if (e.target.matches("[data-rp-lb-public]")) {
        ui.studentLbPublic = e.target.checked;
        renderCurrent();
      } else if (e.target.matches("[data-rp-qfilter]")) {
        ui[e.target.dataset.rpQfilter] = e.target.value;
        renderCurrent();
      } else if (e.target.matches("[data-rp-qmine]")) {
        ui.qMineOnly = e.target.checked;
        renderCurrent();
      } else if (e.target.matches("[data-rp-qcheck]")) {
        const qId = e.target.dataset.rpQcheck;
        if (e.target.checked) ui.qSelectedIds[qId] = true;
        else delete ui.qSelectedIds[qId];
        renderCurrent();
      } else if (e.target.matches("[data-rp-class-setting]")) {
        const cls = DATA.teacher.classes.find((c) => c.id === ui.teacherClassId);
        if (cls) cls.settings[e.target.dataset.rpClassSetting] = e.target.checked;
      }
    });

    document.addEventListener("click", (e) => {
      const bundleBtn = e.target.closest("[data-rp-bundle-confirm]");
      if (bundleBtn) {
        const picked = DATA.questionBank.items.filter((q) => Boolean(ui.qSelectedIds[q.id]));
        if (picked.length && DATA.author && Array.isArray(DATA.author.studioItems)) {
          const newId = `xs-${Date.now()}`;
          DATA.author.studioItems.unshift({
            id: newId,
            title: `Bộ bài tập mới (${picked.length} câu từ Kho câu hỏi)`,
            group: `${picked[0].subjectName || "Toán"} ${picked[0].grade || 3}`,
            kind: "quiz",
            kindLabel: "Bộ bài tập",
            format: "Bộ câu hỏi tương tác",
            formatDesc: `Gồm ${picked.length} câu hỏi ghép từ Kho câu hỏi`,
            version: "Bản 1",
            code: "MỚI·GHÉP",
            status: "draft",
            statusLabel: "Bản nháp",
            updated: "vừa tạo",
            author: "[TEST] CN Tác giả 1",
            breadcrumb: "Kho câu hỏi › Bản nháp mới",
            previewDesc: picked.map((q) => `${q.id}: ${q.prompt}`).join(" | ")
          });
          ui.studioSelectedId = newId;
        }
        ui.qSelectedIds = {};
        const modalEl = document.getElementById("preview-modal");
        if (modalEl) modalEl.hidden = true;
        renderCurrent();
        return;
      }

      const submitBtn = e.target.closest("[data-rp-create-class-submit]");
      if (!submitBtn) return;
      const nameInput = document.getElementById("rp-new-class-name");
      const gradeSel = document.getElementById("rp-new-class-grade");
      const rawName = (nameInput ? nameInput.value : "").trim();
      const gradeNum = Number(gradeSel ? gradeSel.value : 2) || 2;
      const className = rawName || `Lớp ${gradeNum}A`;
      const shortMatch = className.replace(/^lớp\s+/i, "").trim();
      const shortBadge = (shortMatch || `${gradeNum}A`).slice(0, 4).toUpperCase();
      const now = new Date();
      const createdAt = `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`;
      const newCode = ui.pendingClassCode || `TN${gradeNum}9K2`;
      DATA.teacher.classes.push({
        id: `cls-${Date.now()}`,
        shortBadge,
        name: className,
        grade: gradeNum,
        gradeLabel: `KHỐI ${gradeNum}`,
        code: newCode,
        createdAt,
        totalStudents: 0,
        activeWeek: 0,
        activeAssignments: 0,
        hasPracticeCount: 0,
        statusFooter: "Không có việc cần làm",
        settings: { dataConfirmed: true, trackTabLeave: true, leaderboard: true },
        studentChips: [],
        studentsList: [],
        assignmentsList: [],
        matrixCols: [],
        matrixRows: [],
        assistantLogs: [],
        skills: []
      });
      DATA.teacher.profile.classCount = DATA.teacher.classes.length;
      const modalEl = document.getElementById("preview-modal");
      if (modalEl) modalEl.hidden = true;
      ui.teacherClassFilter = "all";
      ui.teacherClassSearch = "";
      renderCurrent();
    });

    el.addEventListener("submit", (e) => {
      if (!e.target.matches(".rp-student-search")) return;
      e.preventDefault();
      const query = ui.searchQuery.trim();
      if (query) window.TruongNhaApp?.openLibrary(2, null, query);
    });

    el.addEventListener("keydown", (e) => {
      if (ui.role === "student" && ui.studentSubPage === "avatar" && window.TruongNhaAvatar && typeof window.TruongNhaAvatar.handleKeydown === "function" && e.target.closest(".avstudio-page")) {
        const handled = window.TruongNhaAvatar.handleKeydown(e, getStudentAvatarChild(), {
          onRerender: () => renderCurrent({ keepSubPage: true })
        });
        if (handled) return;
      }
      const form = e.target.closest(".rp-student-search");
      if (e.key !== "Escape" || !form) return;
      const toggle = el.querySelector(`[aria-controls="${form.id}"][aria-expanded="true"]`);
      if (!toggle) return;
      e.preventDefault();
      e.stopPropagation();
      toggle.setAttribute("aria-expanded", "false");
      toggle.focus();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && ui.role === "student" && ui.tab === "results" && ui.studentSelectedSkillIdx !== null) {
        ui.studentSelectedSkillIdx = null;
        renderCurrent();
      }
    });

    el.addEventListener("input", (e) => {
      if (ui.role === "student" && ui.studentSubPage === "avatar" && window.TruongNhaAvatar && typeof window.TruongNhaAvatar.handleInput === "function" && e.target.closest(".avstudio-page")) {
        if (window.TruongNhaAvatar.handleInput(e)) return;
      }
      if (e.target.matches("[data-rp-class-search]")) {
        const start = e.target.selectionStart;
        const end = e.target.selectionEnd;
        ui.teacherClassSearch = e.target.value;
        renderCurrent();
        const nextInput = el.querySelector("[data-rp-class-search]");
        if (nextInput) {
          nextInput.focus();
          if (typeof start === "number" && typeof end === "number") {
            nextInput.setSelectionRange(start, end);
          }
        }
      } else if (e.target.matches("[data-rp-studio-search]")) {
        ui.studioSearch = e.target.value;
        renderCurrent();
      } else if (e.target.matches("[data-rp-mod-note]")) {
        ui.modNoteDraft = e.target.value;
      } else if (e.target.matches("[data-rp-mod-search]")) {
        const start = e.target.selectionStart;
        const end = e.target.selectionEnd;
        ui.modSearch = e.target.value;
        renderCurrent();
        const nextInput = el.querySelector("[data-rp-mod-search]");
        if (nextInput) {
          nextInput.focus();
          if (typeof start === "number" && typeof end === "number") {
            nextInput.setSelectionRange(start, end);
          }
        }
      } else if (e.target.matches("[data-rp-qsearch]")) {
        const start = e.target.selectionStart;
        const end = e.target.selectionEnd;
        ui.qSearch = e.target.value;
        renderCurrent();
        const nextInput = el.querySelector("[data-rp-qsearch]");
        if (nextInput) {
          nextInput.focus();
          if (typeof start === "number" && typeof end === "number") {
            nextInput.setSelectionRange(start, end);
          }
        }
      } else if (e.target.matches("[data-rp-global-search]")) {
        ui.searchQuery = e.target.value;
      }
    });
  }

  window.TruongNhaRoles = {
    getTeacherAssignedSubjectIds,
    getStudentAvatarConfig,
    openTeachingProfileModal,
    getNavState() {
      return {
        studentSubPage: ui.studentSubPage,
        teacherClassId: ui.teacherClassId,
        teacherClassTab: ui.teacherClassTab
      };
    },
    restoreNavState(nav) {
      if (!nav) return;
      if (nav.studentSubPage === "avatar" || nav.studentSubPage === "main") {
        ui.studentSubPage = nav.studentSubPage;
      }
      if (nav.teacherClassId) {
        ui.teacherClassId = nav.teacherClassId;
      }
      if (nav.teacherClassTab) {
        ui.teacherClassTab = nav.teacherClassTab;
      }
    },
    render(role, tab, opts) {
      const nextRole = role || "parent";
      const nextTab = tab || "overview";
      const changedView = ui.role !== nextRole || ui.tab !== nextTab;
      ui.role = nextRole;
      ui.tab = nextTab;
      if (!(opts && opts.preserveSubPage)) {
        ui.studentSubPage = "main";
      }
      renderCurrent();
      if (changedView) {
        const el = container();
        if (el) el.scrollTop = 0;
      }
    }
  };
})();
