/* ==========================================================================
   TRƯỜNG NHÀ UI — LOGIC GIAO DIỆN TAB "CON TÔI" (window.TruongNhaFamily)
   Sử dụng dữ liệu đồng bộ 1:1 từ window.TRUONGNHA_FAMILY_DATA.
   ========================================================================== */

(function () {
  "use strict";

  const FDATA = window.TRUONGNHA_FAMILY_DATA;
  if (!FDATA) return;

  const ORIGIN_BASE = "https://staging-truongnha.saokhue.io";
  const emptyIllus = (kind, size) =>
    window.TruongNhaEmptyIllus ? window.TruongNhaEmptyIllus.render(kind, size) : "";

  const famState = {
    childId: FDATA.children[0]?.id || "",
    subPage: "dashboard", // 'dashboard' | 'avatar'
    selectedWeekIdx: 8,
    panelTab: "objectives", // 'objectives' | 'history' | 'skills'
    selectedMonKey: null,
    yccdBand: "dat", // 'tot' | 'dat' | 'chua' | 'moi'
    yccdExpanded: false,
    showAllSubjects: false,
    skillSubject: "all",
    skillStage: "all", // 'all' | 'bloom' | 'sprout' | 'seed'
    skillsExpanded: false,
    selectedSkillIdx: null,
    notifEnabled: false,
    notifDismissed: false,
    childMenuOpen: false
  };

  let stickyResizeObs = null;

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getChild() {
    return FDATA.children.find((c) => c.id === famState.childId) || FDATA.children[0];
  }

  function getRole() {
    return document.body.dataset.role || "parent";
  }

  function formatDate(ts) {
    if (!ts) return "";
    const d = new Date(ts);
    if (Number.isNaN(d.getTime())) return "";
    return `${d.getDate()}/${d.getMonth() + 1}`;
  }

  function formatTime(ts) {
    if (!ts) return "";
    const d = new Date(ts);
    if (Number.isNaN(d.getTime())) return "";
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  }

  function formatWeekday(ts) {
    if (!ts) return "";
    const d = new Date(ts);
    if (Number.isNaN(d.getTime())) return "";
    const days = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
    return days[d.getDay()] || "";
  }

  function formatSchedule(gioHoc) {
    if (!gioHoc || !gioHoc.length) return "Chưa đặt khung giờ học";
    const s = gioHoc[0];
    return `${s.tu}–${s.den} · Thứ 2–Thứ 6`;
  }

  const CAT_MASCOT = `<img class="fam-mascot-img" src="./assets/illustrations/mascot-cat.png?v=kawaii1" alt="Linh vật mèo" />`;

  function renderChildAvatar(child) {
    if (window.TruongNhaAvatar && typeof window.TruongNhaAvatar.renderAvatarHtml === "function") {
      return window.TruongNhaAvatar.renderAvatarHtml(child, "fam-mascot-svg");
    }
    return CAT_MASCOT;
  }

  function renderChildMiniAvatar(child) {
    if (window.TruongNhaAvatar && typeof window.TruongNhaAvatar.renderMiniAvatarHtml === "function") {
      return window.TruongNhaAvatar.renderMiniAvatarHtml(child, "child-av-svg");
    }
    return esc((child && child.name ? child.name : "?").slice(0, 1).toUpperCase());
  }

  function ensureValidSelections(child) {
    if (!child.mon || !child.mon.length) {
      famState.selectedMonKey = null;
      return;
    }
    const exists = child.mon.some((m) => m.key === famState.selectedMonKey);
    if (!exists) {
      famState.selectedMonKey = child.mon[0].key;
      const m = child.mon[0];
      if (m.counts.dat > 0) famState.yccdBand = "dat";
      else if (m.counts.tot > 0) famState.yccdBand = "tot";
      else if (m.counts.chua > 0) famState.yccdBand = "chua";
      else famState.yccdBand = "moi";
      famState.yccdExpanded = false;
    }
  }

  const HERO_SKY_SVG = `<svg class="hero-sky-art" aria-hidden="true" viewBox="0 0 1200 220" preserveAspectRatio="xMaxYMid slice">
    <defs>
      <radialGradient id="fam-hero-glow-a" cx="76%" cy="16%" r="52%">
        <stop offset="0%" stop-color="#7DD3FC" stop-opacity="0.32" />
        <stop offset="100%" stop-color="#7DD3FC" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="fam-hero-glow-b" cx="95%" cy="88%" r="44%">
        <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.22" />
        <stop offset="100%" stop-color="#38BDF8" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="fam-hero-wave-1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.11" />
        <stop offset="100%" stop-color="#93C5FD" stop-opacity="0.03" />
      </linearGradient>
      <linearGradient id="fam-hero-wave-2" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.05" />
        <stop offset="100%" stop-color="#E0F2FE" stop-opacity="0.14" />
      </linearGradient>
      <linearGradient id="fam-hero-beam" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.10" />
        <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
      </linearGradient>
      <linearGradient id="fam-hero-arc" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.32" />
        <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
      </linearGradient>
      <pattern id="fam-hero-dots" width="22" height="22" patternUnits="userSpaceOnUse">
        <circle cx="11" cy="11" r="1.3" fill="#FFFFFF" opacity="0.24" />
      </pattern>
      <radialGradient id="fam-hero-dot-fade" cx="66%" cy="46%" r="54%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="1" />
        <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
      </radialGradient>
      <mask id="fam-hero-dot-mask">
        <rect width="1200" height="220" fill="url(#fam-hero-dot-fade)" />
      </mask>
    </defs>

    <!-- Atmospheric glow, diagonal light beams & dot grid -->
    <rect width="1200" height="220" fill="url(#fam-hero-glow-a)" />
    <rect width="1200" height="220" fill="url(#fam-hero-glow-b)" />
    <polygon points="330,0 500,0 640,220 450,220" fill="url(#fam-hero-beam)" />
    <polygon points="620,0 760,0 930,220 770,220" fill="url(#fam-hero-beam)" opacity="0.72" />
    <rect width="1200" height="220" fill="url(#fam-hero-dots)" mask="url(#fam-hero-dot-mask)" />

    <!-- Layered sky waves -->
    <path d="M-40 138 C 220 96, 510 174, 830 120 C 1010 90, 1135 112, 1240 84 L 1240 230 L -40 230 Z" fill="url(#fam-hero-wave-1)" opacity="0.62" />
    <path d="M-40 165 C 240 112, 520 202, 840 144 C 1020 112, 1135 128, 1240 102 L 1240 230 L -40 230 Z" fill="url(#fam-hero-wave-1)" />
    <path d="M-40 192 C 280 218, 590 132, 910 168 C 1065 185, 1155 154, 1240 140 L 1240 230 L -40 230 Z" fill="url(#fam-hero-wave-2)" />

    <!-- Concentric orbital rings -->
    <circle cx="1046" cy="112" r="46" fill="#FFFFFF" fill-opacity="0.10" />
    <circle cx="1046" cy="112" r="66" fill="none" stroke="#FFFFFF" stroke-opacity="0.24" stroke-width="1.25" stroke-dasharray="5 5" />
    <circle cx="1046" cy="112" r="144" fill="none" stroke="url(#fam-hero-arc)" stroke-width="1.25" />
    <circle cx="1046" cy="112" r="206" fill="none" stroke="url(#fam-hero-arc)" stroke-width="1" opacity="0.65" />
  </svg>`;

  const SKY_STACK_WAVE_PALETTES = {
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

  function renderSkyStackArt(bgId) {
    const [back, front] = SKY_STACK_WAVE_PALETTES[bgId] || SKY_STACK_WAVE_PALETTES.default;
    return `<svg class="sky-stack-hills" viewBox="0 0 320 72" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 38 Q80 16 170 32 T320 26 L320 72 L0 72 Z" fill="${back}" opacity="0.88" />
      <path d="M0 48 Q110 28 220 44 T320 38 L320 72 L0 72 Z" fill="${front}" opacity="0.96" />
    </svg>`;
  }

  const ICONS = window.TRUONGNHA_ICONS || {};

  const BADGE_ICONS = {
    book: ICONS.book || "",
    chart: ICONS.chart || "",
    route: ICONS.route || "",
    layers: ICONS.layers || "",
    calendar: ICONS.calendar || "",
    cap: ICONS.cap || "",
    clock: ICONS.clock || ""
  };

  function badgeIcon(svg) {
    return `<span class="fam-badge-ic" aria-hidden="true">${svg}</span>`;
  }

  function getSubjectColor(code, fallback) {
    return (FDATA.subjectColors && FDATA.subjectColors[code]) || fallback || "#128CFF";
  }

  function getSubjectIcon(code) {
    const map = {
      toan: ICONS.calc,
      tv: ICONS.pencil,
      nv: ICONS.pencil,
      ta: ICONS.translate,
      tin: ICONS.slide,
      cn: ICONS.interactive,
      an: ICONS.music,
      dd: ICONS.heart,
      tnxh: ICONS.leaf,
      kh: ICONS.leaf,
      lsdl: ICONS.book
    };
    return map[code] || ICONS.book || "";
  }

  const SUBJ_TABS_WAVE_SVG = `<svg class="subj-tabs-wave" viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="subj-wave-grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#4BB2FF"/>
        <stop offset="55%" stop-color="#128CFF"/>
        <stop offset="100%" stop-color="#0A72E8"/>
      </linearGradient>
    </defs>
    <path d="M0,0 H1000 V74 Q760,44 500,72 T0,62 Z" fill="url(#subj-wave-grad)"/>
    <path d="M0,0 H1000 V46 Q740,22 480,44 T0,34 Z" fill="#FFFFFF" opacity="0.10"/>
  </svg>`;

  const SUBJECT_TAB_ARTS = window.TRUONGNHA_SUBJECT_ARTS || {};

  function getSubjectTabArt(code) {
    return SUBJECT_TAB_ARTS[code] || SUBJECT_TAB_ARTS.tv;
  }

  const GARDEN_SVGS = {
    bloom: `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path d="M18 18v13.5" stroke="#2D8B3A" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M18 28.5c-4.2 0-6.8-2.3-7-5.6 3.6.3 6 2.1 7 5.6Z" fill="#58C947"/>
      <path d="M18 26c4.2 0 6.8-2.3 7-5.6-3.6.3-6 2.1-7 5.6Z" fill="#3BA438"/>
      <circle cx="18" cy="8.2" r="4.4" fill="#5BC846"/>
      <circle cx="24" cy="12.6" r="4.4" fill="#46B53D"/>
      <circle cx="21.7" cy="19.5" r="4.4" fill="#5BC846"/>
      <circle cx="14.3" cy="19.5" r="4.4" fill="#5BC846"/>
      <circle cx="12" cy="12.6" r="4.4" fill="#46B53D"/>
      <circle cx="18" cy="14" r="5" fill="#FFFFFF"/>
      <circle cx="18" cy="14" r="2.2" fill="#86EFAC"/>
    </svg>`,
    sprout: `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path d="M18 20v11.5" stroke="#2D8B3A" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M18 28.5c-4.2 0-6.6-2.2-6.8-5.4 3.4.3 5.8 2 6.8 5.4Z" fill="#58C947"/>
      <path d="M18 26c4.2 0 6.6-2.2 6.8-5.4-3.4.3-5.8 2-6.8 5.4Z" fill="#3BA438"/>
      <path d="M18 6.5c3.5 3.6 4.8 7.8 3.6 12.2h-7.2c-1.2-4.4.1-8.6 3.6-12.2Z" fill="#FDE047"/>
      <path d="M10.4 9.2c3.8 1.4 6.6 4.7 7.6 11-5.2 0-8.4-3.8-7.6-11Z" fill="#FACC15"/>
      <path d="M25.6 9.2c-3.8 1.4-6.6 4.7-7.6 11 5.2 0 8.4-3.8 7.6-11Z" fill="#F5B115"/>
      <circle cx="18" cy="14.8" r="4.2" fill="#FFFFFF"/>
      <circle cx="18" cy="14.8" r="1.9" fill="#FDE047"/>
    </svg>`,
    seed: `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path d="M18 20.5v11" stroke="#2D8B3A" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M18 28.5c-4.2 0-6.6-2.2-6.8-5.4 3.4.3 5.8 2 6.8 5.4Z" fill="#58C947"/>
      <path d="M18 26c4.2 0 6.6-2.2 6.8-5.4-3.4.3-5.8 2-6.8 5.4Z" fill="#3BA438"/>
      <path d="M18 6.4c4.8 3 6.8 7.4 5.5 11.8-.9 2.6-3.1 3.8-5.5 3.8s-4.6-1.2-5.5-3.8c-1.3-4.4.7-8.8 5.5-11.8Z" fill="#FB7185"/>
      <path d="M18 6.4c2.8 2.8 4 6.8 2.8 11.4-.6 2.2-1.6 3.6-2.8 4.2 2.4 0 4.6-1.2 5.5-3.8 1.3-4.4-.7-8.8-5.5-11.8Z" fill="#F43F5E"/>
      <path d="M12.6 17.8c2 1.8 3.8 2.6 5.4 2.7-1.2 1.8-3.8 1.7-5.4-2.7Z" fill="#3BA438"/>
      <path d="M23.4 17.8c-2 1.8-3.8 2.6-5.4 2.7 1.2 1.8 3.8 1.7 5.4-2.7Z" fill="#2D8B3A"/>
      <circle cx="18" cy="15.2" r="4" fill="#FFFFFF"/>
      <circle cx="18" cy="15.2" r="1.8" fill="#FDA4AF"/>
    </svg>`
  };

  function renderSkillFlowerSvg(stage, pct, isSelected) {
    const pctLabel = `${Math.round(Number(pct) || 0)}%`;
    const stemHtml = `
      <ellipse cx="56" cy="98.5" rx="22" ry="4" fill="rgba(34, 87, 80, 0.14)"/>
      <path d="M56 58v39" stroke="#2E8B3D" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M56 89c-11.5-.3-19-5.8-19.6-14.2 9.2.6 15.8 5 19.6 14.2Z" fill="#5BC849"/>
      <path d="M56 84c11.5-.3 19-5.8 19.6-14.2-9.2.6-15.8 5-19.6 14.2Z" fill="#3BA43B"/>
      <path d="M40.5 78.8c4.8 1.5 9.2 4.3 13 8.2" stroke="#8CE478" stroke-width="1.6" stroke-linecap="round" opacity="0.72"/>
      <path d="M71.5 73.8c-4.8 1.5-9.2 4.3-13 8.2" stroke="#64CE87" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>
    `;

    const tickColor = stage === "bloom" ? "#22C55E" : stage === "sprout" ? "#F59E0B" : "#F43F5E";
    const sparkles = isSelected
      ? `<g class="flower-sparkles flower-sparkles-left" stroke="${tickColor}" stroke-width="2.6" stroke-linecap="round">
          <path d="M18 22l-6-6"/>
          <path d="M25 14l-2-7"/>
          <path d="M12 31l-7-1.5"/>
        </g>
        <g class="flower-sparkles flower-sparkles-right" stroke="${tickColor}" stroke-width="2.6" stroke-linecap="round">
          <path d="M94 22l6-6"/>
          <path d="M87 14l2-7"/>
          <path d="M100 31l7-1.5"/>
        </g>`
      : "";

    let headHtml = "";
    if (stage === "bloom") {
      headHtml = `
        <g fill="#FFFFFF" opacity="0.9">
          <circle cx="56" cy="21" r="14.5"/>
          <circle cx="74.2" cy="34.2" r="14.5"/>
          <circle cx="67.2" cy="55.6" r="14.5"/>
          <circle cx="44.8" cy="55.6" r="14.5"/>
          <circle cx="37.8" cy="34.2" r="14.5"/>
        </g>
        <g>
          <circle cx="56" cy="21" r="12.2" fill="#68D350"/>
          <circle cx="74.2" cy="34.2" r="12.2" fill="#4BB83E"/>
          <circle cx="67.2" cy="55.6" r="12.2" fill="#5BC849"/>
          <circle cx="44.8" cy="55.6" r="12.2" fill="#68D350"/>
          <circle cx="37.8" cy="34.2" r="12.2" fill="#4BB83E"/>
          <ellipse cx="53.5" cy="17.5" rx="4.5" ry="2.6" fill="#9AE884" opacity="0.7"/>
        </g>
        <circle cx="56" cy="40" r="18.2" fill="#FFFFFF" stroke="#DCFCE7" stroke-width="2"/>
        <text x="56" y="40.5" text-anchor="middle" dominant-baseline="central" fill="#15803D" font-family="Inter, system-ui, sans-serif" font-size="13.5" font-weight="800">${esc(pctLabel)}</text>
      `;
    } else if (stage === "sprout") {
      headHtml = `
        <g fill="#FFFFFF" opacity="0.9">
          <path d="M56 12c11 9.5 15.5 22 12.2 35.5-2.6 10-8.4 13.5-12.2 13.5s-9.6-3.5-12.2-13.5C40.5 34 45 21.5 56 12Z"/>
          <path d="M32 22c12 3.5 20.5 14 23.5 36.5-15.5 1-25.8-10.5-23.5-36.5Z"/>
          <path d="M80 22c-12 3.5-20.5 14-23.5 36.5 15.5 1 25.8-10.5 23.5-36.5Z"/>
        </g>
        <path d="M56 14.5c9.6 8.5 13.4 20 10.6 32.2H45.4C42.6 34.5 46.4 23 56 14.5Z" fill="#FDE047"/>
        <path d="M34.2 24.4c10.4 3.4 18 12.6 21.4 33-13.6.2-23.2-10.4-21.4-33Z" fill="#FACC15"/>
        <path d="M77.8 24.4c-10.4 3.4-18 12.6-21.4 33 13.6.2 23.2-10.4 21.4-33Z" fill="#F5B516"/>
        <path d="M44 54c4 3.5 8.5 4.8 12 4.8s8-1.3 12-4.8c-2 4.2-6.5 6.4-12 6.4S46 58.2 44 54Z" fill="#3BA43B"/>
        <circle cx="56" cy="44.5" r="16.2" fill="#FFFFFF" stroke="#FEF3C7" stroke-width="2"/>
        <text x="56" y="45" text-anchor="middle" dominant-baseline="central" fill="#B45309" font-family="Inter, system-ui, sans-serif" font-size="13.5" font-weight="800">${esc(pctLabel)}</text>
      `;
    } else {
      headHtml = `
        <path d="M56 13.5c13.5 8.2 20 20.5 16.5 33.8-2.8 10.5-9.5 14.2-16.5 14.2s-13.7-3.7-16.5-14.2C36 34 42.5 21.7 56 13.5Z" fill="#FFFFFF" opacity="0.92"/>
        <path d="M56 16c12 7.4 17.5 18.6 14.4 30.6-2.4 9.2-8.2 12.4-14.4 12.4s-12-3.2-14.4-12.4C38.5 34.6 44 23.4 56 16Z" fill="#FB7185"/>
        <path d="M56 16c7 6.8 10.4 17.4 8.2 29.4-1.4 7.5-4.4 11.8-8.2 13.6 6.2 0 12-3.2 14.4-12.4C73.5 34.6 68 23.4 56 16Z" fill="#F43F5E"/>
        <path d="M47 28c2-4.2 5.2-7.5 9-9.5-1 3.8-1 7.6 0 11.2" fill="#FDA4AF" opacity="0.55"/>
        <path d="M40.5 47c4.8 4.4 9.8 6.4 15.5 6.6-2.5 5.4-10.2 5.6-15.5-6.6Z" fill="#46B53D"/>
        <path d="M71.5 47c-4.8 4.4-9.8 6.4-15.5 6.6 2.5 5.4 10.2 5.6 15.5-6.6Z" fill="#2E8B3D"/>
        <circle cx="56" cy="45.5" r="15.2" fill="#FFFFFF" stroke="#FFE4E6" stroke-width="2"/>
        <text x="56" y="46" text-anchor="middle" dominant-baseline="central" fill="#BE123C" font-family="Inter, system-ui, sans-serif" font-size="13" font-weight="800">${esc(pctLabel)}</text>
      `;
    }

    return `<svg viewBox="0 0 112 106" fill="none" aria-hidden="true">${stemHtml}${headHtml}${sparkles}</svg>`;
  }

  function renderGardenRing(bloomN, total) {
    const safeTotal = Math.max(0, Number(total) || 0);
    const ratio = safeTotal > 0 ? Math.max(0, Math.min(1, bloomN / safeTotal)) : 0;
    const r = 34;
    const circ = 2 * Math.PI * r;
    const dashOffset = ((1 - ratio) * circ).toFixed(1);
    return `
      <div class="garden-ring-wrap" aria-label="Đạt ${bloomN} trên ${safeTotal} kỹ năng">
        <svg viewBox="0 0 88 88" width="84" height="84" aria-hidden="true">
          <circle cx="44" cy="44" r="39" fill="#FFFFFF"/>
          <circle cx="44" cy="44" r="${r}" fill="none" stroke="#E3EFE6" stroke-width="7.5"/>
          <circle cx="44" cy="44" r="${r}" fill="none" stroke="#47C245" stroke-width="7.5"
            stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOffset}"
            transform="rotate(-90 44 44)"/>
        </svg>
        <div class="garden-ring-center">
          <strong>${bloomN}/${safeTotal}</strong>
          <span>kỹ năng</span>
        </div>
      </div>
    `;
  }

  const GARDEN_CORNER_LEFT_SVG = `<svg class="garden-corner-left" viewBox="0 0 120 110" fill="none" aria-hidden="true">
    <path d="M-8 110c6-28 20-48 44-58-12 22-14 42-8 58H-8Z" fill="#42A863" opacity="0.82"/>
    <path d="M-4 110c14-18 34-26 58-24-18 10-30 18-36 24H-4Z" fill="#5CC57A" opacity="0.86"/>
    <path d="M12 110c2-20 14-36 32-44-6 18-4 32 4 44H12Z" fill="#83DF88" opacity="0.72"/>
  </svg>`;

  const GARDEN_CORNER_RIGHT_SVG = `<svg class="garden-corner-right" viewBox="0 0 120 110" fill="none" aria-hidden="true">
    <path d="M128 110c-6-28-20-48-44-58 12 22 14 42 8 58h36Z" fill="#42A863" opacity="0.82"/>
    <path d="M124 110c-14-18-34-26-58-24 18 10 30 18 36 24h22Z" fill="#5CC57A" opacity="0.86"/>
    <path d="M108 110c-2-20-14-36-32-44 6 18 4 32-4 44h36Z" fill="#83DF88" opacity="0.72"/>
  </svg>`;

  const GARDEN_MEADOW_PATTERN_SVG = `<svg class="garden-meadow-pattern" viewBox="0 0 1000 480" preserveAspectRatio="none" fill="none" aria-hidden="true">
    <path d="M0 110 Q260 64 560 102 T1000 84 L1000 480 L0 480 Z" fill="#E6F7DA" opacity="0.65"/>
    <path d="M0 245 Q240 202 540 236 T1000 214 L1000 480 L0 480 Z" fill="#DCF2CA" opacity="0.62"/>
    <path d="M0 375 Q300 340 620 368 T1000 350 L1000 480 L0 480 Z" fill="#D3ECC0" opacity="0.58"/>
    <g fill="#8AD773" opacity="0.82">
      <path d="M135 92l-4-9 5 6 2-10 2 10 5-6-4 9Z"/>
      <path d="M476 154l-4-9 5 6 2-10 2 10 5-6-4 9Z"/>
      <path d="M845 128l-5-11 6 7 2-12 3 12 6-7-5 11Z"/>
      <path d="M292 292l-5-10 5 6 2-11 3 11 5-6-4 10Z"/>
      <path d="M685 338l-4-9 5 6 2-10 2 10 5-6-4 9Z"/>
      <path d="M910 416l-4-9 5 6 2-10 2 10 5-6-4 9Z"/>
    </g>
  </svg>`;

  const PRAISE_SPARKLE_SVG = `<svg class="praise-hero-art" viewBox="0 0 260 130" fill="none" aria-hidden="true">
    <circle cx="222" cy="28" r="52" fill="#FDE68A" opacity="0.34"/>
    <circle cx="222" cy="28" r="28" fill="#FCD34D" opacity="0.28"/>
    <path d="M174 34l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="#F59E0B" opacity="0.52"/>
    <path d="M214 78l2.5 5.5 5.5 2.5-5.5 2.5-2.5 5.5-2.5-5.5-5.5-2.5 5.5-2.5Z" fill="#FB7185" opacity="0.45"/>
    <circle cx="150" cy="76" r="4" fill="#F59E0B" opacity="0.32"/>
  </svg>`;

  function renderPctRing(pct, tone, size = 44) {
    const hasVal = pct !== null && pct !== undefined && !Number.isNaN(Number(pct));
    const clamped = hasVal ? Math.max(0, Math.min(100, Math.round(Number(pct)))) : 0;
    const r = 17;
    const circ = 106.81;
    const dashOffset = hasVal ? ((100 - clamped) / 100) * circ : circ;
    const strokeMap = {
      ok: "#10B981",
      warn: "#F59E0B",
      bad: "#EF4444",
      idle: "#CBD5E1"
    };
    const bgMap = {
      ok: "rgba(16, 185, 129, 0.08)",
      warn: "rgba(245, 158, 11, 0.09)",
      bad: "rgba(239, 68, 68, 0.08)",
      idle: "rgba(148, 163, 184, 0.08)"
    };
    const stroke = strokeMap[tone] || strokeMap.idle;
    const bgFill = bgMap[tone] || bgMap.idle;
    const label = hasVal ? `${clamped}%` : "—";
    return `
      <div class="pct-ring tone-${tone}" style="width:${size}px;height:${size}px" aria-label="${esc(label)}">
        <svg viewBox="0 0 42 42" width="${size}" height="${size}">
          <circle class="pct-ring-bg" cx="21" cy="21" r="${r}" fill="${bgFill}" />
          <circle class="pct-ring-track" cx="21" cy="21" r="${r}" fill="none" stroke-width="4.2" />
          <circle class="pct-ring-fill" cx="21" cy="21" r="${r}" fill="none" stroke="${stroke}" stroke-width="4.2"
            stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${dashOffset.toFixed(1)}"
            transform="rotate(-90 21 21)" />
        </svg>
        <span class="pct-ring-val">${esc(label)}</span>
      </div>
    `;
  }

  function renderStars(level) {
    const lvl = Math.max(0, Number(level) || 0);
    const maxStars = lvl > 3 ? 5 : 3;
    let html = "";
    for (let i = 1; i <= maxStars; i++) {
      const on = i <= lvl;
      html += `<svg class="skill-star ${on ? "on" : ""}" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><polygon points="8,1.5 9.9,5.5 14.3,6.1 11.1,9.2 11.9,13.6 8,11.5 4.1,13.6 4.9,9.2 1.7,6.1 6.1,5.5"/></svg>`;
    }
    return `<span class="skill-stars" aria-label="Mức ${lvl}/${maxStars}">${html}</span>`;
  }

  function renderStickyTopBar(child) {
    const role = getRole();
    const isStudent = role === "student";
    const gradeText = child.lop ? `Lớp ${child.lop}` : `Lớp ${child.grade}`;
    const timeText = child.homNay > 0 ? `${child.homNay}p hôm nay` : "Chưa mở app";

    const childPillsHtml = FDATA.children
      .map((c) => {
        const active = c.id === child.id;
        const cGrade = c.lop ? `Lớp ${c.lop}` : `Lớp ${c.grade}`;
        const cTime = c.homNay > 0 ? `${c.homNay}p hôm nay` : "Chưa mở app";
        return `
          <button
            type="button"
            class="child-pill ${active ? "active" : ""}"
            role="tab"
            aria-selected="${active}"
            data-select-child="${esc(c.id)}"
          >
            <span class="child-av" aria-hidden="true">${renderChildMiniAvatar(c)}</span>
            <span class="child-name">${esc(c.name)}</span>
            <span class="child-sep" aria-hidden="true">·</span>
            <span class="child-grade">${esc(cGrade)}</span>
            <span class="child-time ${c.homNay === 0 ? "idle" : ""}">${esc(cTime)}</span>
          </button>
        `;
      })
      .join("");

    const menuItems = FDATA.children
      .map((c) => {
        const active = c.id === child.id;
        const cGrade = c.lop ? `Lớp ${c.lop}` : `Lớp ${c.grade}`;
        const timeText = c.homNay > 0 ? `${c.homNay}p hôm nay` : "Chưa mở app";
        return `
          <button
            type="button"
            class="child-dd-item ${active ? "active" : ""}"
            role="option"
            aria-selected="${active}"
            data-select-child="${esc(c.id)}"
          >
            <span class="child-av" aria-hidden="true">${renderChildMiniAvatar(c)}</span>
            <span class="child-dd-copy">
              <span class="child-dd-name">${esc(c.name)}</span>
              <span class="child-dd-meta">${esc(cGrade)} · ${esc(timeText)}</span>
            </span>
            ${active ? `<span class="child-dd-check" aria-hidden="true">✓</span>` : ""}
          </button>
        `;
      })
      .join("");

    const leftTopHtml = isStudent
      ? `<div class="fam-role-badge">Góc học tập của ${esc(child.name)} · ${esc(gradeText)} · ${esc(timeText)}</div>`
      : `
        <div class="fam-children fam-children--pills" role="tablist" aria-label="Danh sách hồ sơ con">
          ${childPillsHtml}
        </div>
        <div class="fam-children fam-children--dd child-dd ${famState.childMenuOpen ? "is-open" : ""}" id="child-switcher-dd">
          <button
            type="button"
            class="child-pill active child-dd-trigger"
            data-toggle-child-dd="1"
            aria-haspopup="listbox"
            aria-expanded="${famState.childMenuOpen ? "true" : "false"}"
            aria-label="Chọn hồ sơ con: ${esc(child.name)}"
          >
            <span class="child-av" aria-hidden="true">${renderChildMiniAvatar(child)}</span>
            <span class="child-name">${esc(child.name)}</span>
            <svg class="child-dd-chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m4 6 4 4 4-4"/>
            </svg>
          </button>
          <div class="child-dd-menu" role="listbox" aria-label="Danh sách hồ sơ con" ${famState.childMenuOpen ? "" : "hidden"}>
            ${menuItems}
          </div>
        </div>
      `;

    const actionsHtml = isStudent
      ? `<button type="button" class="fam-btn glass" data-go-library>Mở thư viện bài học →</button>`
      : `
        <button type="button" class="fam-btn yellow" data-fam-action="assign">+ Giao bài</button>
        <button type="button" class="fam-btn glass" data-fam-action="settings">Cài đặt</button>
        <button type="button" class="fam-btn glass" data-fam-action="add-child">+ Thêm con</button>
      `;

    return `
      <div class="fam-sticky-bar" id="fam-sticky-bar">
        ${leftTopHtml}
        <div class="fam-actions">${actionsHtml}</div>
      </div>
    `;
  }

  function renderHeroBanner(child, periodLabel) {
    const ov = child.overview || {};
    const role = getRole();
    const gradeText = child.lop ? `Lớp ${child.lop}` : `Lớp ${child.grade}`;
    const timeSummary = child.homNay > 0 ? `${child.homNay} phút hôm nay` : "Hôm nay chưa mở app";
    const metaRoleText =
      role === "teacher"
        ? `Góc nhìn Giáo viên · ${gradeText} · ${timeSummary}`
        : `${gradeText} · ${timeSummary}`;

    return `
      <header class="fam-banner">
        ${HERO_SKY_SVG}
        <div class="fam-banner-meta">
          <div class="fam-meta-item">
            <span class="fam-meta-ic" aria-hidden="true">${BADGE_ICONS.calendar}</span>
            <span>60 ngày qua · ${esc(periodLabel)}</span>
          </div>
          <div class="fam-meta-item">
            <span class="fam-meta-ic" aria-hidden="true">${BADGE_ICONS.cap}</span>
            <span>${esc(metaRoleText)}</span>
          </div>
          <div class="fam-meta-item">
            <span class="fam-meta-ic" aria-hidden="true">${BADGE_ICONS.clock}</span>
            <span>Đang làm dở ${ov.doing || 0} lượt</span>
          </div>
        </div>
      </header>
    `;
  }

  const WEEK_NODE_YS = [156, 142, 154, 140, 156, 142, 154, 144, 140];

  const ROADMAP_TRAIL_PATH =
    "M 0 158 C 22 158, 34 156, 50 156 C 82 156, 118 142, 150 142 C 182 142, 218 154, 250 154 C 282 154, 318 140, 350 140 C 382 140, 418 156, 450 156 C 482 156, 518 142, 550 142 C 582 142, 618 154, 650 154 C 682 154, 718 144, 750 144 C 782 144, 818 140, 850 140 C 872 140, 888 140, 900 140";

  const ROADMAP_TRAIL_SVG = `<svg class="roadmap-trail-svg" viewBox="0 0 900 236" preserveAspectRatio="none" aria-hidden="true">
    <path d="${ROADMAP_TRAIL_PATH}" transform="translate(0, 3.5)" fill="none" stroke="rgba(35, 92, 58, 0.18)" stroke-width="22" stroke-linecap="round"/>
    <path d="${ROADMAP_TRAIL_PATH}" fill="none" stroke="#FFFDF5" stroke-width="20" stroke-linecap="round" opacity=".96"/>
    <path d="${ROADMAP_TRAIL_PATH}" fill="none" stroke="#FDE073" stroke-width="14" stroke-linecap="round"/>
    <path d="${ROADMAP_TRAIL_PATH}" fill="none" stroke="#E59824" stroke-width="2" stroke-dasharray="7 8" stroke-linecap="round" opacity=".82"/>
  </svg>`;

  const DESERT_WEEK_NODE_YS = [162, 145, 101, 92, 119, 151, 145, 107, 89];
  const DESERT_TRAIL_PATH =
    "M 0 160 C 18 161, 29 162, 45 162 C 76 162, 106 158, 135 150 C 167 140, 196 122, 225 111 C 254 100, 284 89, 315 89 C 346 89, 376 93, 405 101 C 436 111, 466 126, 495 137 C 526 148, 554 153, 585 153 C 616 153, 646 148, 675 138 C 706 127, 736 112, 765 101 C 796 91, 824 89, 855 89 C 877 89, 889 90, 900 92";
  const DESERT_TRAIL_SVG = `<svg class="roadmap-trail-svg" viewBox="0 0 900 236" preserveAspectRatio="none" aria-hidden="true">
    <path d="${DESERT_TRAIL_PATH}" transform="translate(0, 3.5)" fill="none" stroke="rgba(35, 92, 58, 0.18)" stroke-width="22" stroke-linecap="round"/>
    <path d="${DESERT_TRAIL_PATH}" fill="none" stroke="#FFFDF5" stroke-width="20" stroke-linecap="round" opacity=".96"/>
    <path d="${DESERT_TRAIL_PATH}" fill="none" stroke="#FDE073" stroke-width="14" stroke-linecap="round"/>
    <path d="${DESERT_TRAIL_PATH}" fill="none" stroke="#92400E" stroke-width="2" stroke-dasharray="5 8" stroke-linecap="round" opacity=".42"/>
  </svg>`;

  const ROADMAP_SCHOOL_SVG = `<svg class="roadmap-school" viewBox="0 0 132 104" aria-hidden="true">
    <ellipse cx="66" cy="94" rx="52" ry="6" fill="#77D47A" opacity="0.55"/>
    <rect x="86" y="25" width="12" height="20" rx="2.5" fill="#9C7D89"/>
    <rect x="84.5" y="24" width="15" height="4" rx="2" fill="#856874"/>
    <path d="M26 58 H106 V89 C106 91, 104 93, 102 93 H30 C28 93, 26 91, 26 89 Z" fill="#FDF6E7"/>
    <rect x="26" y="57" width="80" height="6" fill="#F0E2C8"/>
    <rect x="26" y="88" width="80" height="5" rx="2" fill="#C9A798" opacity="0.45"/>
    <path d="M18 59 L40 31 C42 29, 44 28, 47 28 H85 C88 28, 90 29, 92 31 L114 59 C116 61.5, 114 63, 111 63 H21 C18 63, 16 61.5, 18 59 Z" fill="#F5816D"/>
    <path d="M20 59 H112 L114 62 H18 Z" fill="#E06755"/>
    <path d="M44 31 H88 L90 34 H42 Z" fill="#FAA190" opacity="0.65"/>
    <path d="M47 59 L66 35 L85 59 Z" fill="#FDF6E7"/>
    <path d="M44 59 L66 32 L88 59 L84 59 L66 37 L48 59 Z" fill="#E06755"/>
    <rect x="65" y="18" width="2.2" height="14" rx="1" fill="#856874"/>
    <path d="M67 18 H78 L75.5 21.5 L78 25 H67 Z" fill="#F5816D"/>
    <circle cx="66" cy="49" r="6.5" fill="#F5816D"/>
    <circle cx="66" cy="49" r="4.8" fill="#FFFDF7"/>
    <path d="M66 46.2 V49.2 L68.2 50.4" fill="none" stroke="#9C7D89" stroke-width="1.3" stroke-linecap="round"/>
    <rect x="33" y="67" width="16" height="13" rx="3" fill="#9CE0FA"/>
    <path d="M35 78 L42 69 H47 L40 78 Z" fill="#E6F7FF" opacity="0.72"/>
    <rect x="40.3" y="67" width="1.4" height="13" fill="#FDF6E7"/>
    <rect x="33" y="72.8" width="16" height="1.4" fill="#FDF6E7"/>
    <rect x="83" y="67" width="16" height="13" rx="3" fill="#9CE0FA"/>
    <path d="M85 78 L92 69 H97 L90 78 Z" fill="#E6F7FF" opacity="0.72"/>
    <rect x="90.3" y="67" width="1.4" height="13" fill="#FDF6E7"/>
    <rect x="83" y="72.8" width="16" height="1.4" fill="#FDF6E7"/>
    <path d="M58 93 V76 C58 70, 74 70, 74 76 V93 Z" fill="#B57D6A"/>
    <path d="M60.5 93 V77 C60.5 72.5, 71.5 72.5, 71.5 77 V93 Z" fill="#9A6554"/>
    <circle cx="69" cy="84" r="1.4" fill="#FDE047"/>
    <g>
      <circle cx="18" cy="89" r="9" fill="#5EC98C"/>
      <circle cx="28" cy="87" r="10.5" fill="#4BB77D"/>
      <circle cx="38" cy="91" r="7.5" fill="#83E2A8"/>
      <circle cx="114" cy="89" r="9" fill="#5EC98C"/>
      <circle cx="104" cy="87" r="10.5" fill="#4BB77D"/>
      <circle cx="94" cy="91" r="7.5" fill="#83E2A8"/>
    </g>
  </svg>`;

  const ROADMAP_CAT_SVG = `<svg viewBox="0 0 68 80" aria-hidden="true">
    <ellipse cx="34" cy="75.5" rx="16" ry="3.2" fill="rgba(45, 78, 35, 0.22)"/>
    <g stroke="#6B442A" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 58 C 11 59, 7 49, 11 41" fill="none" stroke="#6B442A" stroke-width="8.5"/>
      <path d="M22 58 C 11 59, 7 49, 11 41" fill="none" stroke="#F7B655" stroke-width="6"/>
      <circle cx="11.5" cy="40.5" r="3.2" fill="#FFF3DC" stroke="none"/>
      <path d="M16 42 C 11 43, 10 54, 15 57 L 23 55 L 23 42 Z" fill="#2EA0FF"/>
      <path d="M17 44 C 14 45, 13.5 50, 16 52 L 21 51 L 21 44 Z" fill="#60A5FA" stroke="none"/>
      <rect x="23" y="57" width="8" height="14" rx="4" transform="rotate(9 27 64)" fill="#E39632"/>
      <rect x="35" y="57" width="8" height="14" rx="4" transform="rotate(-11 39 64)" fill="#F7B655"/>
      <path d="M19.5 72 C 19.5 68.5, 29.5 68.5, 29.5 72 L 29.5 74.5 C 29.5 75.5, 19.5 75.5, 19.5 74.5 Z" fill="#EF4444"/>
      <rect x="20" y="73" width="9" height="1.8" rx="0.9" fill="#FFFFFF" stroke="none"/>
      <path d="M36 72 C 36 68.5, 46 68.5, 46 72 L 46 74.5 C 46 75.5, 36 75.5, 36 74.5 Z" fill="#EF4444"/>
      <rect x="36.5" y="73" width="9" height="1.8" rx="0.9" fill="#FFFFFF" stroke="none"/>
      <ellipse cx="22" cy="51" rx="4.3" ry="8" transform="rotate(24 22 51)" fill="#E39632"/>
      <path d="M 34 39 C 44 39, 48 45, 47 54 C 46 62, 40 64, 34 64 C 26 64, 21 62, 20 54 C 19 45, 24 39, 34 39 Z" fill="#F7B655"/>
      <ellipse cx="35" cy="54" rx="7.8" ry="8" fill="#FFF3DC" stroke="none"/>
      <ellipse cx="46.5" cy="49" rx="4.3" ry="8" transform="rotate(-32 46.5 49)" fill="#F7B655"/>
      <path d="M18 24 L 19 7 C 19 5, 22 4.5, 24.5 6 L 31 15 Z" fill="#F7B655"/>
      <path d="M21 21 L 21.5 10.5 L 28 16 Z" fill="#FCA8BE" stroke="none"/>
      <path d="M50 24 L 49 7 C 49 5, 46 4.5, 43.5 6 L 37 15 Z" fill="#F7B655"/>
      <path d="M47 21 L 46.5 10.5 L 40 16 Z" fill="#FCA8BE" stroke="none"/>
      <path d="M34 13 C 47 13, 53 20, 53 29.5 C 53 39, 45.5 44, 34 44 C 22.5 44, 15 39, 15 29.5 C 15 20, 21 13, 34 13 Z" fill="#F7B655"/>
      <g fill="#DC8627" stroke="none">
        <rect x="32.5" y="13.8" width="3" height="6.5" rx="1.5"/>
        <rect x="27.2" y="14.8" width="2.6" height="5.2" rx="1.3" transform="rotate(-12 28.5 17.5)"/>
        <rect x="38.2" y="14.8" width="2.6" height="5.2" rx="1.3" transform="rotate(12 39.5 17.5)"/>
      </g>
      <ellipse cx="22.5" cy="33" rx="3.4" ry="2" fill="#F78F9B" opacity="0.72" stroke="none"/>
      <ellipse cx="45.5" cy="33" rx="3.4" ry="2" fill="#F78F9B" opacity="0.72" stroke="none"/>
      <ellipse cx="34" cy="34" rx="7" ry="5" fill="#FFF3DC" stroke="none"/>
      <g stroke="none">
        <ellipse cx="27" cy="27.5" rx="3.2" ry="3.8" fill="#4A2B18"/>
        <circle cx="25.9" cy="26.1" r="1.2" fill="#FFFFFF"/>
        <circle cx="28" cy="28.7" r="0.6" fill="#FFFFFF"/>
        <ellipse cx="41" cy="27.5" rx="3.2" ry="3.8" fill="#4A2B18"/>
        <circle cx="39.9" cy="26.1" r="1.2" fill="#FFFFFF"/>
        <circle cx="42" cy="28.7" r="0.6" fill="#FFFFFF"/>
      </g>
      <path d="M31.8 31.2 Q 34 30.2 36.2 31.2 Q 35.6 33.6 34 33.6 Q 32.4 33.6 31.8 31.2 Z" fill="#5A3825" stroke="none"/>
      <path d="M30.5 34.4 Q 32.2 36.6 34 34.4 Q 35.8 36.6 37.5 34.4" fill="none" stroke="#5A3825" stroke-width="1.6"/>
      <g stroke="#6B442A" stroke-width="1.2" opacity="0.82">
        <path d="M12.5 31 L 17.8 31.8"/>
        <path d="M12.5 34.4 L 17.8 34"/>
        <path d="M55.5 31 L 50.2 31.8"/>
        <path d="M55.5 34.4 L 50.2 34"/>
      </g>
    </g>
  </svg>`;

  const FLAG_SVG = `<svg class="week-flag" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M6 21V4" stroke="#1E293B" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M7 5h11l-2.5 4L18 13H7V5Z" fill="#EF4444" stroke="#B91C1C" stroke-width="1.2" stroke-linejoin="round"/>
  </svg>`;

  const KPI_ICONS = {
    check: ICONS.check || "",
    flag: ICONS.flag || "",
    sparkle: ICONS.sparkle || "",
    star: ICONS.star || "",
    heart: ICONS.heart || "",
    target: ICONS.target || "",
    flame: ICONS.flame || ""
  };

  function parseUtcDate(str) {
    const [y, m, d] = (str || "2026-12-04").split("-").map(Number);
    return Date.UTC(y, (m || 1) - 1, d || 1);
  }

  function formatUtcShort(ms) {
    const dt = new Date(ms);
    return `${dt.getUTCDate()}/${dt.getUTCMonth() + 1}`;
  }

  function buildNineWeeks(child) {
    const DAY_MS = 86400000;
    const endMs = parseUtcDate(child.ngay || "2026-12-04");
    const endDt = new Date(endMs);
    const dow = (endDt.getUTCDay() + 6) % 7; // Mon=0..Sun=6
    const currentMonMs = endMs - dow * DAY_MS;
    const startMonMs = currentMonMs - 8 * 7 * DAY_MS;

    const dailyMap = new Map();
    (child.daily || []).forEach((d) => dailyMap.set(d.ngay, d));

    const weeks = [];
    for (let w = 0; w < 9; w += 1) {
      const wStart = startMonMs + w * 7 * DAY_MS;
      let totalCau = 0;
      let totalXong = 0;
      let activeDays = 0;
      let maxStreak = 0;
      let curStreak = 0;
      const dots = [];

      for (let i = 0; i < 7; i += 1) {
        const dayMs = wStart + i * DAY_MS;
        const dt = new Date(dayMs);
        const key = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(
          dt.getUTCDate()
        ).padStart(2, "0")}`;
        const rec = dailyMap.get(key);
        const hasActivity = Boolean(rec && (rec.cau > 0 || rec.xong > 0));
        if (rec) {
          totalCau += rec.cau || 0;
          totalXong += rec.xong || 0;
        }
        if (hasActivity) {
          activeDays += 1;
          curStreak += 1;
          if (curStreak > maxStreak) maxStreak = curStreak;
        } else {
          curStreak = 0;
        }
        dots.push(hasActivity);
      }

      const wEnd = w === 8 ? Math.min(endMs, wStart + 6 * DAY_MS) : wStart + 6 * DAY_MS;
      weeks.push({
        idx: w,
        label: w === 8 ? "Tuần này" : formatUtcShort(wStart),
        rangeLabel: `${formatUtcShort(wStart)} – ${formatUtcShort(wEnd)}`,
        totalCau,
        totalXong,
        activeDays,
        streak: maxStreak,
        dots
      });
    }
    return {
      weeks,
      periodLabel: `${formatUtcShort(startMonMs)} – ${formatUtcShort(endMs)}`
    };
  }

  function renderProfileColumn(child, selectedWeek) {
    const tt = child.thanhTich || {};
    const role = getRole();

    const giaoCards =
      child.giao && child.giao.length
        ? child.giao
            .map(
              (g) => `
              <div class="sky-item-card">
                <span class="sky-item-ic warm" aria-hidden="true">${KPI_ICONS.flag}</span>
                <div class="sky-item-main">
                  <div class="sky-item-title">${esc(g.title)}</div>
                  <div class="sky-item-sub">${esc(g.note || "Hoàn thành bài tập")}</div>
                </div>
                <a class="sky-item-go" href="${ORIGIN_BASE}/?tab=thuvien&r=${esc(g.res)}" target="_blank" rel="noopener" aria-label="Mở bài học" title="Mở trên trang gốc">↗</a>
              </div>
            `
            )
            .join("")
        : `<div class="sky-item-card empty">${emptyIllus("clipboard", "sm")}<div class="sky-item-sub">Chưa giao bài nào cho ${esc(child.name)}.</div></div>`;

    const nextCards =
      child.next && child.next.length
        ? child.next
            .map(
              (n) => `
              <div class="sky-item-card">
                <span class="sky-item-ic blue" aria-hidden="true">${KPI_ICONS.sparkle}</span>
                <div class="sky-item-main">
                  <div class="sky-item-title">${esc(n.skill)}</div>
                  <div class="sky-item-sub">${esc(n.title)}</div>
                </div>
                <a class="sky-item-go" href="${ORIGIN_BASE}/?tab=thuvien&r=${esc(n.res)}" target="_blank" rel="noopener" aria-label="Xem bài học" title="Mở trên trang gốc">↗</a>
              </div>
            `
            )
            .join("")
        : "";

    let profileBtnsHtml = `
      <button type="button" class="fam-pill-btn primary" data-fam-action="praise"><span class="fam-btn-ic" aria-hidden="true">${KPI_ICONS.heart}</span><span>Gửi lời khen</span></button>
      <button type="button" class="fam-pill-btn outline" data-fam-action="goal"><span class="fam-btn-ic" aria-hidden="true">${KPI_ICONS.target}</span><span>Đặt mục tiêu</span></button>
    `;
    if (role === "student") {
      profileBtnsHtml = `
        <button type="button" class="fam-pill-btn primary" data-jump-panel="skills"><span class="fam-btn-ic" aria-hidden="true">${KPI_ICONS.star}</span><span>Vườn kỹ năng</span></button>
        <button type="button" class="fam-pill-btn outline" data-fam-action="goal"><span class="fam-btn-ic" aria-hidden="true">${KPI_ICONS.target}</span><span>Mục tiêu</span></button>
      `;
    } else if (role === "teacher") {
      profileBtnsHtml = `
        <button type="button" class="fam-pill-btn primary" data-fam-action="praise"><span class="fam-btn-ic" aria-hidden="true">${KPI_ICONS.star}</span><span>Khen ngợi</span></button>
        <button type="button" class="fam-pill-btn outline" data-fam-action="goal"><span class="fam-btn-ic" aria-hidden="true">${KPI_ICONS.target}</span><span>Đặt mục tiêu</span></button>
      `;
    }

    const avatarCfg =
      window.TruongNhaAvatar && typeof window.TruongNhaAvatar.getConfig === "function"
        ? window.TruongNhaAvatar.getConfig(child)
        : null;
    const skyTheme = (avatarCfg && avatarCfg.bg) || "garden";

    return `
      <aside class="fam-left-col" aria-label="Hồ sơ học tập của ${esc(child.name)}">
        <div class="fam-profile-card">
          <button
            type="button"
            class="fam-avatar-ring fam-avatar-btn"
            data-fam-action="open-avatar"
            title="Tùy chỉnh bạn đồng hành của ${esc(child.name)}"
            aria-label="Tùy chỉnh bạn đồng hành của ${esc(child.name)}"
          >
            ${renderChildAvatar(child)}
            <span class="fam-avatar-edit-badge" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M11.5 2.3a1.5 1.5 0 0 1 2.2 2.2L5.8 12.4l-3.1.9.9-3.1 7.9-7.9Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
            <span class="fam-status-dot ${child.homNay === 0 ? "idle" : ""}" aria-hidden="true"></span>
          </button>
          <h1 class="fam-profile-name">${esc(child.name)}</h1>
          <p class="fam-profile-today">
            <strong>Hôm nay</strong>
            <span>${child.homNay || 0} phút</span>
            <span>${child.overview?.questions || 0} câu mới</span>
            <span>${child.overview?.independent || 0} câu tự làm đúng</span>
          </p>

          <div class="fam-profile-stats">
            <div class="fam-stat">
              <div class="fam-stat-val">${selectedWeek.totalCau}</div>
              <div class="fam-stat-lbl">Câu tuần này</div>
            </div>
            <div class="fam-stat">
              <div class="fam-stat-val">${tt.sao || 0}</div>
              <div class="fam-stat-lbl">Sao đã nhận</div>
            </div>
          </div>

          <div class="fam-profile-btns">${profileBtnsHtml}</div>
        </div>

        <div class="fam-sky-stack" data-sky-theme="${esc(skyTheme)}">
          <div class="sky-sec">
            <div class="sky-sec-title">Bài đã giao (${child.giao.length})</div>
            <div class="sky-sec-list">${giaoCards}</div>
          </div>

          ${
            nextCards
              ? `
            <div class="sky-sec">
              <div class="sky-sec-title">Gợi ý tiếp theo</div>
              <div class="sky-sec-list">${nextCards}</div>
            </div>
          `
              : ""
          }

          <div class="sky-stack-foot">
            ${renderSkyStackArt(skyTheme)}
            <button type="button" class="sky-more-btn" data-go-library>Khám phá thư viện bài học →</button>
          </div>
        </div>
      </aside>
    `;
  }

  const YELLOW_SUN_SVG = `<svg class="fam-yellow-art" viewBox="0 0 180 140" aria-hidden="true">
    <circle cx="152" cy="18" r="68" fill="#FFFFFF" opacity="0.20" />
    <circle cx="152" cy="18" r="42" fill="#FFFFFF" opacity="0.22" />
    <path d="M126 32l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="#FFFFFF" opacity="0.72" />
    <path d="M98 18l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#FFFFFF" opacity="0.52" />
  </svg>`;

  const WARN_TRIANGLE_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y2="17" x2="12.01" y1="17"/></svg>`;

  function renderNotifBanner() {
    if (getRole() === "student" || famState.notifDismissed) return "";
    if (famState.notifEnabled) {
      return `
        <div class="fam-notif-banner is-enabled" id="fam-notif-banner" role="status">
          <div class="fam-notif-main">
            <span class="fam-notif-ic ok" aria-hidden="true">${KPI_ICONS.check}</span>
            <p class="fam-notif-text">Đã bật thông báo! Bạn sẽ nhận cảnh báo ngay khi con rời <strong>Trường Nhà</strong> quá 1 phút trong giờ học.</p>
          </div>
          <div class="fam-notif-actions">
            <button type="button" class="fam-notif-link" data-fam-action="disable-notif">Tắt</button>
            <button type="button" class="fam-notif-close" data-fam-action="dismiss-notif" aria-label="Đóng thông báo">✕</button>
          </div>
        </div>
      `;
    }
    return `
      <div class="fam-notif-banner" id="fam-notif-banner" role="region" aria-label="Bật thông báo giờ học">
        <div class="fam-notif-main">
          <span class="fam-notif-ic" aria-hidden="true">${WARN_TRIANGLE_SVG}</span>
          <p class="fam-notif-text">Bật thông báo để biết ngay khi con rời <strong>Trường Nhà (thử nghiệm)</strong> quá 1 phút trong giờ học.</p>
        </div>
        <div class="fam-notif-actions">
          <button type="button" class="fam-notif-btn" data-fam-action="enable-notif">Bật thông báo</button>
          <button type="button" class="fam-notif-close" data-fam-action="dismiss-notif" aria-label="Đóng thông báo" title="Ẩn thông báo">✕</button>
        </div>
      </div>
    `;
  }

  function renderYellowSummaryCard(child, selectedWeek) {
    const ov = child.overview || {};
    const tt = child.thanhTich || {};
    const q = ov.questions || 0;
    const ind = ov.independent || 0;
    const isCurrentWeek = !selectedWeek || selectedWeek.idx === 8;
    const weekTitle = isCurrentWeek ? "Tuần này" : `Tuần ${selectedWeek.label}`;
    const weekRange = selectedWeek?.rangeLabel || "";

    const displayStreak = isCurrentWeek ? (tt.chuoi || 0) : (selectedWeek.streak || 0);
    const streakPill =
      displayStreak > 0
        ? `Chuỗi ${displayStreak} ngày`
        : isCurrentWeek
          ? "Hành trình 60 ngày"
          : "";

    const circ = 138.23;
    let speechHtml = "";
    let heroVisualHtml = "";
    let kpisHtml = "";

    if (isCurrentWeek) {
      const indPct = q > 0 ? Math.max(0, Math.min(100, Math.round((ind / q) * 100))) : null;
      speechHtml =
        q > 0
          ? `Con đã thử <strong>${q} câu mới</strong> và tự làm đúng <strong>${ind} câu</strong>. Mình đi tiếp nhé!`
          : child.login
          ? `Dùng mã <strong>${esc(child.login)}</strong> để ${esc(child.name)} bắt đầu bài học đầu tiên hôm nay nhé!`
          : `Chào ${esc(child.name)}! Giao một bài luyện nhỏ để bắt đầu hành trình 9 tuần nhé.`;

      if (indPct !== null) {
        const offset = (((100 - indPct) / 100) * circ).toFixed(1);
        heroVisualHtml = `
          <div class="fam-yellow-ring" aria-label="Tự làm đúng ${indPct}%">
            <svg viewBox="0 0 56 56" width="56" height="56">
              <circle cx="28" cy="28" r="22" fill="none" stroke="rgba(255, 255, 255, 0.72)" stroke-width="5.5" />
              <circle cx="28" cy="28" r="22" fill="none" stroke="#128CFF" stroke-width="5.5"
                stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${offset}"
                transform="rotate(-90 28 28)" />
            </svg>
            <span>${indPct}%</span>
          </div>
        `;
      } else {
        heroVisualHtml = `<div class="fam-yellow-ring empty" aria-hidden="true">${KPI_ICONS.sparkle}</div>`;
      }

      kpisHtml = `
        <button type="button" class="fam-ykpi" data-jump-panel="history" title="Xem lịch sử luyện tập">
          <span class="fam-ykpi-ic blue" aria-hidden="true">${KPI_ICONS.check}</span>
          <span class="fam-ykpi-meta">
            <strong>${ov.completed || 0}</strong>
            <span>lượt xong</span>
          </span>
        </button>
        <button type="button" class="fam-ykpi" data-jump-panel="history" title="Xem lịch sử luyện tập">
          <span class="fam-ykpi-ic indigo" aria-hidden="true">${BADGE_ICONS.calendar}</span>
          <span class="fam-ykpi-meta">
            <strong>${ov.days || 0}</strong>
            <span>ngày học</span>
          </span>
        </button>
        <button type="button" class="fam-ykpi" data-jump-panel="objectives" title="Xem mục tiêu môn học">
          <span class="fam-ykpi-ic mint" aria-hidden="true">${KPI_ICONS.star}</span>
          <span class="fam-ykpi-meta">
            <strong>${ind}</strong>
            <span>tự làm đúng</span>
          </span>
        </button>
        <button type="button" class="fam-ykpi" data-jump-panel="skills" title="Xem vườn kỹ năng">
          <span class="fam-ykpi-ic warm" aria-hidden="true">${KPI_ICONS.flame}</span>
          <span class="fam-ykpi-meta">
            <strong>${tt.chuoi || 0}</strong>
            <span>chuỗi ngày</span>
          </span>
        </button>
      `;
    } else {
      const wkCau = selectedWeek.totalCau || 0;
      const wkDays = selectedWeek.activeDays || 0;
      const wkXong = selectedWeek.totalXong || 0;

      if (wkCau > 0) {
        const dayPct = Math.max(0, Math.min(100, Math.round((wkDays / 7) * 100)));
        const offset = (((100 - dayPct) / 100) * circ).toFixed(1);
        heroVisualHtml = `
          <div class="fam-yellow-ring" aria-label="${wkDays}/7 ngày học">
            <svg viewBox="0 0 56 56" width="56" height="56">
              <circle cx="28" cy="28" r="22" fill="none" stroke="rgba(255, 255, 255, 0.72)" stroke-width="5.5" />
              <circle cx="28" cy="28" r="22" fill="none" stroke="#128CFF" stroke-width="5.5"
                stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${offset}"
                transform="rotate(-90 28 28)" />
            </svg>
            <span>${wkDays}/7</span>
          </div>
        `;
        speechHtml = `Trong tuần <strong>${esc(weekRange)}</strong> con đã trả lời <strong>${wkCau} câu</strong> qua <strong>${wkDays} ngày học</strong>.`;
      } else {
        heroVisualHtml = `<div class="fam-yellow-ring empty" aria-hidden="true">${KPI_ICONS.sparkle}</div>`;
        speechHtml = `Tuần <strong>${esc(weekRange)}</strong> chưa có lượt luyện nào.`;
      }

      kpisHtml = `
        <button type="button" class="fam-ykpi" data-jump-panel="history" title="Xem lịch sử luyện tập">
          <span class="fam-ykpi-ic blue" aria-hidden="true">${KPI_ICONS.check}</span>
          <span class="fam-ykpi-meta">
            <strong>${wkXong}</strong>
            <span>lượt xong</span>
          </span>
        </button>
        <button type="button" class="fam-ykpi" data-jump-panel="history" title="Xem lịch sử luyện tập">
          <span class="fam-ykpi-ic indigo" aria-hidden="true">${BADGE_ICONS.calendar}</span>
          <span class="fam-ykpi-meta">
            <strong>${wkDays}</strong>
            <span>ngày học</span>
          </span>
        </button>
        <button type="button" class="fam-ykpi" data-jump-panel="objectives" title="Xem mục tiêu môn học">
          <span class="fam-ykpi-ic mint" aria-hidden="true">${KPI_ICONS.star}</span>
          <span class="fam-ykpi-meta">
            <strong>${wkCau}</strong>
            <span>câu trả lời</span>
          </span>
        </button>
        <button type="button" class="fam-ykpi" data-jump-panel="skills" title="Xem vườn kỹ năng">
          <span class="fam-ykpi-ic warm" aria-hidden="true">${KPI_ICONS.flame}</span>
          <span class="fam-ykpi-meta">
            <strong>${displayStreak}</strong>
            <span>chuỗi ngày</span>
          </span>
        </button>
      `;
    }

    return `
      <div class="fam-rhythm-panel" aria-live="polite">
        ${YELLOW_SUN_SVG}
        <div class="fam-rhythm-head">
          <h3 class="fam-card-title fam-rhythm-title">
            <span class="fam-rhythm-week-label">${esc(weekTitle)}</span>
            ${weekRange ? `<span class="fam-rhythm-week-sep" aria-hidden="true">·</span><span class="fam-rhythm-week-range">${esc(weekRange)}</span>` : ""}
          </h3>
          ${streakPill ? `<span class="fam-yellow-pill">${esc(streakPill)}</span>` : ""}
        </div>

        <div class="fam-rhythm-row">
          <div class="fam-yellow-hero">
            ${heroVisualHtml}
            <div class="fam-yellow-hero-copy">
              <p class="fam-yellow-copy">${speechHtml}</p>
            </div>
          </div>

          <div class="fam-yellow-kpis">
            ${kpisHtml}
          </div>
        </div>
      </div>
    `;
  }

  function getRoadmapMascotPos(weeks, weekYs = WEEK_NODE_YS) {
    let lastActiveIdx = -1;
    for (let i = weeks.length - 1; i >= 0; i -= 1) {
      if ((weeks[i].totalCau || 0) > 0) {
        lastActiveIdx = i;
        break;
      }
    }
    if (lastActiveIdx <= 0) {
      const yMid = Math.round(((weekYs[0] ?? 156) + (weekYs[1] ?? 142)) / 2) + 3;
      return { leftPct: (1 / 9) * 100, topPx: yMid };
    }
    const yPrev = weekYs[lastActiveIdx - 1] ?? 144;
    const yCurr = weekYs[lastActiveIdx] ?? 142;
    return {
      leftPct: (lastActiveIdx / 9) * 100,
      topPx: Math.round((yPrev + yCurr) / 2) + 4
    };
  }

  function renderRoadmapCard(child, weeks, selectedWeek, periodLabel) {
    const avatarCfg =
      window.TruongNhaAvatar && typeof window.TruongNhaAvatar.getConfig === "function"
        ? window.TruongNhaAvatar.getConfig(child)
        : null;
    const avatarBg = avatarCfg && avatarCfg.bg ? avatarCfg.bg : "";
    const ROADMAP_BG_MAP = {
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
    const roadmapTheme = Object.prototype.hasOwnProperty.call(ROADMAP_BG_MAP, avatarBg)
      ? avatarBg
      : "default";
    const roadmapBgSrc =
      roadmapTheme !== "default"
        ? ROADMAP_BG_MAP[roadmapTheme]
        : "./assets/illustrations/roadmap-storybook-bg.png?v=sb1";
    const roadmapBgHtml = `<img class="roadmap-bg-img" src="${roadmapBgSrc}" alt="" aria-hidden="true" />`;
    const activeWeekYs = roadmapTheme !== "default" ? DESERT_WEEK_NODE_YS : WEEK_NODE_YS;
    const activeTrailSvg = roadmapTheme !== "default" ? DESERT_TRAIL_SVG : ROADMAP_TRAIL_SVG;
    const mascotPos = getRoadmapMascotPos(weeks, activeWeekYs);
    const nodesHtml = weeks
      .map((w, idx) => {
        const isSel = idx === famState.selectedWeekIdx;
        const hasData = w.totalCau > 0;
        const y = activeWeekYs[idx] ?? 144;
        const dotsHtml = w.dots
          .map((on) => `<span class="week-dot ${on ? "on" : ""}"></span>`)
          .join("");
        return `
          <div class="week-col">
            <div class="week-node-wrap ${hasData ? "has-data" : ""} ${isSel ? "is-selected" : ""}" style="--node-y: ${y}px">
              <div class="week-node-slot">
                <button
                  type="button"
                  class="week-node ${hasData ? "has-data" : ""} ${isSel ? "selected" : ""}"
                  data-select-week="${idx}"
                  aria-pressed="${isSel}"
                  title="${esc(w.label)} (${esc(w.rangeLabel)}): ${w.totalCau} câu"
                >
                  ${idx === 8 ? FLAG_SVG : ""}
                  ${hasData ? `<span>${w.totalCau}</span>` : `<span class="week-idle-dot" aria-hidden="true"></span>`}
                </button>
              </div>
              <div class="week-dots" aria-hidden="true">${dotsHtml}</div>
              <span class="week-lbl">${esc(w.label)}</span>
            </div>
          </div>
        `;
      })
      .join("");

    return `
      <section class="fam-card fam-roadmap-card">
        <div class="fam-card-head">
          <h2 class="fam-card-title fam-head-with-ic">
            ${badgeIcon(BADGE_ICONS.route)}
            <span>Hành trình 9 tuần</span>
          </h2>
          <span class="fam-card-meta">${esc(periodLabel)}</span>
        </div>
        <div class="fam-roadmap">
          <div class="roadmap-scene${roadmapTheme !== "default" ? ` roadmap-scene--${roadmapTheme}` : ""}" data-roadmap-theme="${roadmapTheme}">
            <div class="roadmap-canvas">
              ${roadmapBgHtml}
              ${activeTrailSvg}
              ${roadmapTheme === "default" ? `<img class="roadmap-treehouse" src="./assets/illustrations/roadmap-treehouse-flat.svg?v=2" alt="" aria-hidden="true" />` : ""}
              <div class="roadmap-mascot" style="left: ${mascotPos.leftPct.toFixed(3)}%; top: ${mascotPos.topPx}px;" aria-hidden="true">${
                window.TruongNhaAvatar && typeof window.TruongNhaAvatar.renderMascotHtml === "function"
                  ? window.TruongNhaAvatar.renderMascotHtml(child, "roadmap-mascot-svg")
                  : ROADMAP_CAT_SVG
              }</div>
              <div class="roadmap-nodes">${nodesHtml}</div>
            </div>
          </div>
        </div>
        ${renderYellowSummaryCard(child, selectedWeek)}
      </section>
    `;
  }

  function renderAnalyticsAndTime(child) {
    const ov = child.overview || {};
    const totalQ = ov.questions || 0;
    const okCount = ov.independent || 0;
    const helpCount = ov.helped || 0;
    const missCount = Math.max(0, totalQ - okCount - helpCount);
    const okPct = totalQ > 0 ? Math.round((okCount / totalQ) * 100) : 0;
    const helpPct = totalQ > 0 ? Math.round((helpCount / totalQ) * 100) : 0;
    const missPct = totalQ > 0 ? Math.max(0, 100 - okPct - helpPct) : 0;

    let donutSvgHtml = "";
    if (totalQ > 0) {
      const r = 39;
      const circ = 2 * Math.PI * r;
      const okLen = (okCount / totalQ) * circ;
      const helpLen = (helpCount / totalQ) * circ;
      const missLen = Math.max(0, circ - okLen - helpLen);
      const segs = [
        { len: okLen, offset: 0, color: "#8BE5BC" },
        { len: helpLen, offset: -okLen, color: "#FCD97E" },
        { len: missLen, offset: -(okLen + helpLen), color: "#FCAEB5" }
      ]
        .filter((s) => s.len > 0.2)
        .map(
          (s) =>
            `<circle cx="50" cy="50" r="${r}" fill="none" stroke="${s.color}" stroke-width="12.5" stroke-dasharray="${s.len.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${s.offset.toFixed(2)}"/>`
        )
        .join("");

      donutSvgHtml = `
        <div class="acc-donut" aria-label="Tổng ${totalQ} câu mới: tự làm đúng ${okCount}, có gợi ý ${helpCount}, cần ôn lại ${missCount}">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="${r}" fill="none" stroke="#EDF2FA" stroke-width="12.5"/>
            <g transform="rotate(-90 50 50)">${segs}</g>
          </svg>
          <div class="acc-donut-center">
            <strong>${totalQ}</strong>
            <span>câu mới</span>
          </div>
        </div>
      `;
    }

    const subjRowsHtml =
      child.subjects && child.subjects.length
        ? child.subjects
            .map((s) => {
              const sTotal = s.n || 0;
              const sOk = s.independent || 0;
              const sHelp = s.helped || 0;
              const sMiss = Math.max(0, sTotal - sOk - sHelp);
              const segParts = [
                { val: sOk, cls: "ok", label: "Tự làm đúng" },
                { val: sHelp, cls: "help", label: "Có gợi ý" },
                { val: sMiss, cls: "miss", label: "Cần ôn lại" }
              ]
                .filter((p) => p.val > 0)
                .map(
                  (p) =>
                    `<span class="acc-subj-seg ${p.cls}" style="flex:${p.val} 1 0" title="${p.label}: ${p.val}">${p.val}</span>`
                )
                .join("");

              return `
                <button type="button" class="acc-subj-row" data-jump-panel="objectives" data-jump-subj-label="${esc(s.label)}" title="Xem mục tiêu ${esc(s.label)}">
                  <span class="acc-subj-name">${esc(s.label)}</span>
                  <span class="acc-subj-track" aria-hidden="true">${segParts || '<span class="acc-subj-empty"></span>'}</span>
                  <span class="acc-subj-total">${sTotal} câu</span>
                </button>
              `;
            })
            .join("")
        : `<div class="fam-card-meta">Chưa có dữ liệu môn học trong 60 ngày qua</div>`;

    // Display 08:00..21:00 (14 columns)
    const slice = (child.hourly || []).slice(8, 22);
    const maxMin = Math.max(1, ...slice.map((b) => b.minutes));
    const barsHtml = slice
      .map((b) => {
        const hPct = b.minutes > 0 ? Math.max(18, Math.round((b.minutes / maxMin) * 100)) : 8;
        return `
          <div class="hour-col" title="${esc(b.label)}: ${b.minutes} phút">
            <div class="hour-bar ${b.minutes > 0 ? "active" : ""}" style="height: ${hPct}%"></div>
            <span class="hour-lbl">${String(b.hour).padStart(2, "0")}</span>
          </div>
        `;
      })
      .join("");

    return `
      <article class="fam-card fam-analytics-card">
        <div class="fam-card-head">
          <h2 class="fam-card-title fam-head-with-ic">
            ${badgeIcon(BADGE_ICONS.chart)}
            <span>Kết quả & Thời gian học hôm nay</span>
          </h2>
          <span class="fam-card-meta">${child.homNay} phút hôm nay</span>
        </div>

        <div class="analytics-split-grid">
          ${
            totalQ > 0
              ? `
            <div class="acc-overview-wrap">
              <div class="acc-overview-grid">
                <div class="acc-donut-col">${donutSvgHtml}</div>
                <div class="acc-subj-list">${subjRowsHtml}</div>
              </div>
              <div class="acc-legend-row">
                <span class="acc-legend-item" title="Tự làm đúng: ${okCount}/${totalQ} câu (${okPct}%)"><i class="acc-swatch ok" aria-hidden="true"></i><span>Tự làm đúng</span><strong class="acc-legend-val">${okCount}</strong></span>
                <span class="acc-legend-item" title="Có gợi ý: ${helpCount}/${totalQ} câu (${helpPct}%)"><i class="acc-swatch help" aria-hidden="true"></i><span>Có gợi ý</span><strong class="acc-legend-val">${helpCount}</strong></span>
                <span class="acc-legend-item" title="Cần ôn lại: ${missCount}/${totalQ} câu (${missPct}%)"><i class="acc-swatch miss" aria-hidden="true"></i><span>Cần ôn lại</span><strong class="acc-legend-val">${missCount}</strong></span>
              </div>
            </div>
          `
              : `<div class="acc-empty-note fam-card-meta">Chưa có câu hỏi nào được làm trong kỳ này.</div>`
          }

          <div class="hourly-wrap">
            <div class="hourly-head">
              <span>Hoạt động theo giờ (${esc(child.ngay)})</span>
              <span>${esc(formatSchedule(child.gioHoc))}</span>
            </div>
            <div class="hourly-bars">${barsHtml}</div>
          </div>
        </div>
      </article>
    `;
  }

  function renderObjectivesPanel(child) {
    const mon = child.mon || [];
    if (!mon.length) {
      return `
        <div class="fam-empty">
          ${emptyIllus("clipboard", "md")}
          <p>Chưa có dữ liệu mục tiêu môn học cho ${esc(child.name)}.</p>
        </div>
      `;
    }

    const hasAnyActivity = (m) =>
      (m.counts.tot || 0) + (m.counts.dat || 0) + (m.counts.chua || 0) > 0;
    const activeMons = mon.filter(hasAnyActivity);
    const idleMons = mon.filter((m) => !hasAnyActivity(m));
    const orderedMons = [...activeMons, ...idleMons];

    const activeMon = mon.find((m) => m.key === famState.selectedMonKey) || mon[0];

    const activeCardsHtml = orderedMons
      .map((m) => {
        const active = m.key === activeMon.key;
        const color = getSubjectColor(m.subject, m.color);
        const tabArt = getSubjectTabArt(m.subject);
        const doneCount = (m.counts.tot || 0) + (m.counts.dat || 0);
        const pct = m.total > 0 ? Math.round((doneCount / m.total) * 100) : 0;
        const barW = pct >= 100 ? 100 : pct > 0 ? Math.max(10, pct) : 0;
        const hasAct = hasAnyActivity(m);
        return `
          <button type="button" role="tab" aria-selected="${active}" class="subj-chip-card ${active ? "active" : ""} ${hasAct ? "" : "is-idle"}" data-fam-mon="${esc(m.key)}" style="--subj-color:${esc(color)}" title="${esc(m.label)} (${doneCount}/${m.total} yêu cầu)">
            <span class="subj-tab-art" aria-hidden="true">${tabArt}</span>
            <span class="subj-chip-name">${esc(m.label)}</span>
            <span class="subj-tab-prog ${pct >= 100 ? "is-done" : pct > 0 ? "has-prog" : "is-zero"}" aria-hidden="true">
              ${barW > 0 ? `<span class="subj-tab-prog-fill" style="width:${barW}%"></span>` : ""}
              <span class="subj-tab-prog-lbl">${pct}%</span>
            </span>
          </button>
        `;
      })
      .join("");

    const activeColor = getSubjectColor(activeMon.subject, activeMon.color);
    const totalCount = activeMon.total || activeMon.yccd.length || 1;
    const totN = activeMon.counts.tot || 0;
    const datN = activeMon.counts.dat || 0;
    const chuaN = activeMon.counts.chua || 0;
    const moiN = activeMon.counts.moi || 0;
    const goalTarget = activeMon.goal ? activeMon.goal.n : 0;
    const totCountHtml = goalTarget > 0
      ? `${totN}<span class="yccd-band-goal">/${goalTarget}</span>`
      : String(totN);

    const getYccdCoverBySubj = {
      toan: [
        { src: "./assets/illustrations/card-quiz-2d.svg?v=flat", bg: "#29AEF2", fit: "cover" },
        { src: "./assets/illustrations/slide-bee-2d.svg?v=flat", bg: "#F9B900", fit: "cover" },
        { src: "./assets/illustrations/card-interactive-2d.svg?v=flat", bg: "#8565E5", fit: "cover" },
        { src: "./assets/illustrations/slide-space-2d.svg?v=flat2", bg: "#4F7CF6", fit: "cover" }
      ],
      ta: [
        { src: "./assets/illustrations/slide-library-2d.svg?v=flat2", bg: "#F37A55", fit: "cover" },
        { src: "./assets/illustrations/card-quiz-2d.svg?v=flat", bg: "#29AEF2", fit: "cover" },
        { src: "./assets/illustrations/card-interactive-2d.svg?v=flat", bg: "#8565E5", fit: "cover" }
      ],
      tv: [
        { src: "./assets/illustrations/slide-cloud-2d.svg?v=flat", bg: "#3BB8F5", fit: "cover" },
        { src: "./assets/illustrations/slide-library-2d.svg?v=flat2", bg: "#F37A55", fit: "cover" },
        { src: "./assets/illustrations/card-quiz-2d.svg?v=flat", bg: "#29AEF2", fit: "cover" }
      ],
      tin: [
        { src: "./assets/illustrations/slide-space-2d.svg?v=flat2", bg: "#4F7CF6", fit: "cover" },
        { src: "./assets/illustrations/card-interactive-2d.svg?v=flat", bg: "#8565E5", fit: "cover" },
        { src: "./assets/illustrations/card-quiz-2d.svg?v=flat", bg: "#29AEF2", fit: "cover" }
      ],
      default: [
        { src: "./assets/illustrations/slide-camp-2d.svg?v=flat", bg: "#69C41B", fit: "cover" },
        { src: "./assets/illustrations/slide-nature-2d.svg?v=flat", bg: "#29C0A4", fit: "cover" },
        { src: "./assets/illustrations/card-quiz-2d.svg?v=flat", bg: "#29AEF2", fit: "cover" }
      ]
    };

    const bands = [
      { id: "tot", label: "Đã làm tốt", countHtml: totCountHtml, match: "tot", tone: "ok", icon: KPI_ICONS.check },
      { id: "dat", label: "Cần luyện thêm", countHtml: String(datN), match: "dat", tone: "warn", icon: KPI_ICONS.sparkle },
      { id: "chua", label: "Chưa làm tốt", countHtml: String(chuaN), match: "chua", tone: "bad", icon: KPI_ICONS.flag },
      { id: "moi", label: "Chưa thử", countHtml: String(moiN), match: null, tone: "idle", icon: BADGE_ICONS.route }
    ];

    const KANBAN_LIMIT = 3;
    const kanbanColsHtml = bands
      .map((b) => {
        const bandItems = activeMon.yccd.filter((item) =>
          b.match === null ? item.band === null : item.band === b.match
        );
        const visibleItems = bandItems.slice(0, KANBAN_LIMIT);
        const cardsHtml = visibleItems.length
          ? visibleItems
              .map((item) => {
                const ctaText = b.id === "tot" ? "Ôn lại ↗" : "Luyện bài ↗";
                const pctVal = item.cau > 0 ? Math.max(0, Math.min(100, Math.round(Number(item.pct) || 0))) : 0;
                const statText = item.cau > 0 ? `${item.dung}/${item.cau} câu` : "Chưa thử";
                return `
                  <article class="yccd-kb-card band-${b.tone}">
                    <div class="yccd-kb-card-title" title="${esc(item.nd)}">${esc(item.nd)}</div>
                    <div class="yccd-kb-card-lesson" title="${esc(item.bai)}">${esc(item.bai)}</div>
                    <div class="yccd-kb-prog" role="progressbar" aria-valuenow="${pctVal}" aria-valuemin="0" aria-valuemax="100" title="${item.cau > 0 ? `${pctVal}%` : "Chưa thử"}">
                      <div class="yccd-kb-prog-fill" style="width:${pctVal}%"></div>
                    </div>
                    <div class="yccd-kb-card-foot">
                      <span class="yccd-kb-stat">${statText}</span>
                      <a class="yccd-kb-cta" href="${ORIGIN_BASE}/?tab=thuvien&r=${esc(item.res)}" target="_blank" rel="noopener">${ctaText}</a>
                    </div>
                  </article>
                `;
              })
              .join("")
          : `<div class="yccd-kb-empty">${emptyIllus("books", "sm")}<span>Chưa có bài học</span></div>`;

        const moreBtnHtml =
          bandItems.length > KANBAN_LIMIT
            ? `<button type="button" class="yccd-kb-more" data-fam-kanban-more="${b.id}">Xem thêm (+${bandItems.length - KANBAN_LIMIT})</button>`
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

    // Keep cover lookup referenced cleanly for modal card rendering
    void getYccdCoverBySubj;

    return `
      <div class="subj-selector-block">
        <div class="subj-tabs-stage">
          ${SUBJ_TABS_WAVE_SVG}
          <button type="button" class="subj-nav-btn prev is-hidden" data-subj-scroll="-1" aria-label="Cuộn sang trái">‹</button>
          <div class="subj-card-grid" role="tablist" aria-label="Danh sách môn học">${activeCardsHtml}</div>
          <button type="button" class="subj-nav-btn next" data-subj-scroll="1" aria-label="Cuộn sang phải">›</button>
        </div>
      </div>

      <div class="yccd-kanban">${kanbanColsHtml}</div>
    `;
  }

  function renderHistoryPanel(child) {
    const history = child.history || [];
    if (!history.length) {
      return `
        <div class="fam-empty">
          ${emptyIllus("clipboard", "md")}
          <p>${esc(child.name)} chưa có bài luyện nào trong 60 ngày qua.</p>
        </div>
      `;
    }

    const sorted = [...history].sort((a, b) => (b.at || 0) - (a.at || 0));
    const totalPct = sorted.reduce((sum, h) => sum + (Number(h.pct) || 0), 0);
    const avgPct = Math.round(totalPct / sorted.length);
    const goodCount = sorted.filter((h) => h.pct >= 80).length;

    const groups = [];
    const groupMap = new Map();
    sorted.forEach((h) => {
      const dateKey = formatDate(h.at) || "Gần đây";
      if (!groupMap.has(dateKey)) {
        const g = { dateKey, weekday: formatWeekday(h.at), items: [] };
        groupMap.set(dateKey, g);
        groups.push(g);
      }
      groupMap.get(dateKey).items.push(h);
    });

    const nodeIcons = {
      perfect: `<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 1.6l1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.4 4.2 13.4l.7-4.3-3.1-3 4.3-.6L8 1.6z"/></svg>`,
      ok: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5l3 3 6-6.5"/></svg>`,
      warn: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 11l3.5-3.5 2.5 2.5L13 6.5m0 0h-3m3 0v3"/></svg>`,
      bad: `<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="7" y="3.5" width="2" height="6" rx="1"/><circle cx="8" cy="11.8" r="1.2"/></svg>`
    };

    const groupsHtml = groups
      .map((g) => {
        const dayAvg = Math.round(
          g.items.reduce((sum, x) => sum + (Number(x.pct) || 0), 0) / g.items.length
        );
        const dayTone = dayAvg >= 80 ? "ok" : dayAvg >= 50 ? "warn" : "bad";

        const stepsHtml = g.items
          .map((h) => {
            const sName = FDATA.subjectNames[h.subject] || h.subject;
            const sColor = getSubjectColor(h.subject);
            const sArt = getSubjectTabArt(h.subject);
            const pctNum = Number(h.pct) || 0;
            const tone = pctNum >= 80 ? "ok" : pctNum >= 50 ? "warn" : "bad";
            const isPerfect = pctNum === 100;
            const nodeClass = isPerfect ? "is-perfect" : `tone-${tone}`;
            const nodeIcon = isPerfect ? nodeIcons.perfect : nodeIcons[tone];
            const perfLabel = isPerfect
              ? "Xuất sắc"
              : pctNum >= 80
                ? "Làm tốt"
                : pctNum >= 50
                  ? "Đang tiến bộ"
                  : "Cần ôn lại";
            const cleanTitle =
              String(h.title || "").replace(/^Bài tập:\s*/i, "").trim() || h.title;
            const timeStr = formatTime(h.at);
            const triesPart =
              h.tries > 1
                ? `<span class="yccd-stat-sep" aria-hidden="true">·</span><span>${h.tries} lượt</span>`
                : "";
            const hintsPart =
              h.hints > 0
                ? `<span class="yccd-stat-sep" aria-hidden="true">·</span><span>${h.hints} gợi ý</span>`
                : "";
            return `
              <li class="hist-step ${nodeClass}">
                <time class="hist-step-time">${esc(timeStr)}</time>
                <div class="hist-step-track" aria-hidden="true">
                  <span class="hist-node ${nodeClass}" title="${esc(perfLabel)}">${nodeIcon}</span>
                </div>
                <article class="hist-step-card" style="--subj-color:${esc(sColor)}">
                  <span class="hist-step-art" aria-hidden="true">${sArt}</span>
                  <div class="hist-step-main">
                    <div class="hist-step-top">
                      ${timeStr ? `<span class="hist-step-time-inline">${esc(timeStr)}</span>` : ""}
                      <div class="hist-step-title" title="${esc(cleanTitle)}">${esc(cleanTitle)}</div>
                      ${pctNum < 50 ? `<span class="hist-step-badge tone-bad">Cần ôn lại</span>` : ""}
                    </div>
                    <div class="hist-step-stats">
                      <span class="hist-step-subj">${esc(sName)} · Lớp ${h.grade}</span>
                      <span class="yccd-stat-sep" aria-hidden="true">·</span>
                      <span><strong>${h.score}/${h.total}</strong> đúng</span>
                      ${triesPart}
                      ${hintsPart}
                    </div>
                  </div>
                  <div class="hist-step-right">
                    <span class="yccd-score-badge tone-${tone}" title="${esc(perfLabel)}"><span class="yccd-score-dot" aria-hidden="true"></span>${pctNum}%</span>
                    <a class="yccd-cta" href="${ORIGIN_BASE}/?tab=thuvien&r=${esc(h.res)}" target="_blank" rel="noopener">Xem bài ↗</a>
                  </div>
                </article>
              </li>
            `;
          })
          .join("");

        return `
          <section class="hist-day-group" aria-label="${esc(g.weekday ? `${g.weekday}, ${g.dateKey}` : g.dateKey)}">
            <div class="hist-day-anchor">
              <span class="hist-day-wk">${esc(g.weekday)}</span>
              <span class="hist-day-marker" aria-hidden="true">${BADGE_ICONS.calendar}</span>
              <div class="hist-day-head">
                <span class="hist-day-date">${g.weekday ? `<span class="hist-day-wk-inline">${esc(g.weekday)}, </span>` : ""}${esc(g.dateKey)}</span>
                <span class="hist-day-pill-meta">${g.items.length} bài</span>
                <span class="hist-day-pill-meta tone-${dayTone}">TB ${dayAvg}%</span>
                <span class="hist-day-line" aria-hidden="true"></span>
              </div>
            </div>
            <ol class="hist-day-steps">${stepsHtml}</ol>
          </section>
        `;
      })
      .join("");

    return `
      <div class="hist-summary-bar">
        <span class="hist-sum-item"><strong>${sorted.length} bài</strong> gần đây</span>
        <span class="hist-sum-sep" aria-hidden="true">·</span>
        <span class="hist-sum-item">Độ chính xác TB <strong class="tone-mint">${avgPct}%</strong></span>
        <span class="hist-sum-sep" aria-hidden="true">·</span>
        <span class="hist-sum-item"><strong class="tone-warm">${goodCount}/${sorted.length}</strong> bài đạt tốt (≥ 80%)</span>
      </div>
      <div class="hist-timeline">${groupsHtml}</div>
    `;
  }

  function getSkillStage(pct) {
    if (pct >= 80) return "bloom";
    if (pct >= 50) return "sprout";
    return "seed";
  }

  function getSkillLevelInfo(level) {
    const lvl = Number(level);
    if (lvl === 1) return { key: "1", label: "Biết" };
    if (lvl === 2) return { key: "2", label: "Hiểu" };
    if (lvl === 3) return { key: "3", label: "Vận dụng" };
    return { key: String(lvl || 0), label: `Mức ${lvl || 1}` };
  }

  function renderSkillsPanel(child) {
    const skills = child.skills || [];
    if (!skills.length) {
      return `
        <div class="fam-empty">
          ${emptyIllus("garden", "md")}
          <p>Chưa ghi nhận kỹ năng nào cho ${esc(child.name)}.</p>
        </div>
      `;
    }

    const bySubj = skills.filter(
      (s) => famState.skillSubject === "all" || s.subject === famState.skillSubject
    );
    const bloomN = bySubj.filter((s) => getSkillStage(s.pct) === "bloom").length;
    const sproutN = bySubj.filter((s) => getSkillStage(s.pct) === "sprout").length;
    const seedN = bySubj.filter((s) => getSkillStage(s.pct) === "seed").length;

    const stages = [
      { id: "bloom", label: "đang nở rộ", count: bloomN, svg: GARDEN_SVGS.bloom },
      { id: "sprout", label: "đang lớn lên", count: sproutN, svg: GARDEN_SVGS.sprout },
      { id: "seed", label: "cần tưới thêm", count: seedN, svg: GARDEN_SVGS.seed }
    ];

    const stageTilesHtml = stages
      .map(
        (st) => `
        <button type="button" class="garden-stage-btn stage-${st.id} ${famState.skillStage === st.id ? "active" : ""}" data-skill-stage="${st.id}" title="Lọc kỹ năng: ${st.label}">
          <span class="garden-stage-svg" aria-hidden="true">${st.svg}</span>
          <span class="garden-stage-copy">
            <strong>${st.count}</strong>
            <span>${st.label}</span>
          </span>
        </button>
      `
      )
      .join("");

    const subjCodes = Array.from(new Set(skills.map((s) => s.subject)));
    const filterChips = [
      { id: "all", label: "Tất cả", count: skills.length, color: "#128CFF", icon: ICONS.cap || ICONS.layers },
      ...subjCodes.map((code) => ({
        id: code,
        label: FDATA.subjectNames[code] || code,
        count: skills.filter((s) => s.subject === code).length,
        color: getSubjectColor(code),
        icon: getSubjectIcon(code)
      }))
    ]
      .map(
        (c) => `
        <button type="button" class="skill-filter-pill ${famState.skillSubject === c.id ? "active" : ""}" data-skill-subj="${esc(c.id)}" style="--subj-color:${esc(c.color)}">
          <span class="subj-tag-ic" aria-hidden="true">${c.icon || ""}</span>
          <span>${esc(c.label)}</span>
          <span class="skill-filter-cnt">${c.count}</span>
        </button>
      `
      )
      .join("");

    const filtered = bySubj.filter(
      (s) => famState.skillStage === "all" || getSkillStage(s.pct) === famState.skillStage
    );
    const limit = famState.skillsExpanded ? filtered.length : 12;
    const shownSkills = filtered.slice(0, limit);

    const plotsHtml = shownSkills.length
      ? shownSkills
          .map((sk, pos) => {
            const origIdx = skills.indexOf(sk);
            const isSelected = famState.selectedSkillIdx === origIdx;
            const sName = FDATA.subjectNames[sk.subject] || sk.subject;
            const sColor = getSubjectColor(sk.subject);
            const sIcon = getSubjectIcon(sk.subject);
            const stage = getSkillStage(sk.pct);
            const lvlInfo = getSkillLevelInfo(sk.level);
            const pctTone = sk.pct >= 80 ? "ok" : sk.pct >= 50 ? "warn" : "bad";
            const selfTag =
              sk.independent === sk.n && sk.n > 0
                ? `<span class="garden-pop-self">Tự làm</span>`
                : "";
            const detailHtml = isSelected
              ? `
                <div class="garden-card-detail tone-${pctTone}" role="region" aria-label="Chi tiết kỹ năng ${esc(sk.skill)}">
                  <div class="garden-pop-meta">
                    <span class="garden-pop-check tone-${pctTone}" aria-hidden="true">✓</span>
                    <span><strong>${sk.right}/${sk.n}</strong> đúng</span>
                    ${selfTag}
                  </div>
                  <div class="garden-pop-bar-row">
                    <div class="acc-bar garden-pop-bar"><div class="tone-${pctTone}" style="width:${Math.max(4, sk.pct)}%"></div></div>
                    <span class="garden-pop-pct tone-${pctTone}">${sk.pct}%</span>
                  </div>
                  <div class="garden-pop-foot">
                    <span class="garden-pop-subj">${esc(sName)} · ${esc(lvlInfo.label)}</span>
                    <button type="button" class="garden-pop-cta" data-skill-idx="${origIdx}">Minh chứng</button>
                  </div>
                </div>
              `
              : "";

            return `
              <div class="garden-flower-plot stage-${stage} ${isSelected ? "is-selected" : ""}" data-col4="${pos % 4}" data-col3="${pos % 3}" data-col2="${pos % 2}" style="--subj-color:${esc(sColor)}">
                <button type="button" class="garden-flower-btn" data-select-flower="${origIdx}" aria-expanded="${isSelected}" title="${esc(sk.skill)} · ${esc(sName)} · ${esc(lvlInfo.label)} (${sk.pct}%)">
                  <span class="garden-flower-art">${renderSkillFlowerSvg(stage, sk.pct, isSelected)}</span>
                </button>
                <div class="garden-flower-pill ${isSelected ? "is-expanded" : ""}">
                  <button type="button" class="garden-pill-head" data-select-flower="${origIdx}" aria-expanded="${isSelected}">
                    <span class="garden-pill-ic" aria-hidden="true">${sIcon}</span>
                    <span class="garden-pill-name">${esc(sk.skill)}</span>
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
          <button type="button" class="fam-btn-soft" data-skill-stage="all">Xem tất cả trạng thái</button>
        </div>
      `;

    return `
      <div class="garden-hero">
        <img class="garden-hero-bg" src="./assets/illustrations/garden-storybook-bg.png?v=g1" alt="" aria-hidden="true" />
        <div class="garden-hero-brand">
          <div class="garden-hero-copy">
            <h3 class="garden-title">Vườn kỹ năng của ${esc(child.name)}</h3>
            <p class="garden-sub">Mỗi kỹ năng là một bông hoa.</p>
          </div>
        </div>
        <div class="garden-hero-ring">${renderGardenRing(bloomN, bySubj.length)}</div>
        <div class="garden-stage-grid">${stageTilesHtml}</div>
      </div>
      <div class="skill-toolbar">
        <div class="skill-filter-bar">${filterChips}</div>
        <div class="skill-toolbar-right">
          ${
            famState.skillStage !== "all"
              ? `<button type="button" class="skill-stage-reset" data-skill-stage="all">Bỏ lọc trạng thái ✕</button>`
              : ""
          }
          <span class="skill-total-meta">Đang hiển thị: <strong>${shownSkills.length}/${filtered.length}</strong></span>
        </div>
      </div>
      <div class="garden-meadow-stage">
        <div class="garden-meadow-bg" aria-hidden="true">
          ${GARDEN_MEADOW_PATTERN_SVG}
          ${GARDEN_CORNER_LEFT_SVG}
          ${GARDEN_CORNER_RIGHT_SVG}
        </div>
        ${shownSkills.length ? `<div class="garden-flower-grid">${plotsHtml}</div>` : plotsHtml}
      </div>
      ${
        filtered.length > 12
          ? `<div class="fam-expand-row">
              <button type="button" class="fam-expand-btn" data-toggle-skills="1">
                ${famState.skillsExpanded ? "Thu gọn bớt" : `Xem thêm ${filtered.length - 12} kỹ năng (tất cả ${filtered.length})`}
              </button>
            </div>`
          : ""
      }
    `;
  }

  const PRAISE_STICKERS = {
    sun: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="34" r="24" fill="#FEF08A" opacity="0.65"/>
      <circle cx="32" cy="34" r="18" fill="#FBBF24"/>
      <circle cx="26" cy="27" r="5" fill="#FDE68A" opacity="0.55"/>
      <circle cx="26.5" cy="33" r="2.2" fill="#78350F"/>
      <circle cx="37.5" cy="33" r="2.2" fill="#78350F"/>
      <circle cx="23.5" cy="36" r="2.4" fill="#FB7185" opacity="0.55"/>
      <circle cx="40.5" cy="36" r="2.4" fill="#FB7185" opacity="0.55"/>
      <path d="M29 36.5c1.5 2 4.5 2 6 0" stroke="#78350F" stroke-width="2" stroke-linecap="round"/>
      <path d="M12 16l2 4.5L18.5 22 14 23.5 12 28l-2-4.5L5.5 22 10 20.5 12 16Z" fill="#F59E0B"/>
      <circle cx="51" cy="18" r="2.8" fill="#FBBF24"/>
    </svg>`,
    board: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="6" y="14" width="46" height="32" rx="8" fill="#E86A58"/>
      <rect x="11" y="19" width="36" height="22" rx="4" fill="#0F6B4B"/>
      <polygon points="23,24 24.7,27.8 28.8,28.3 25.8,31.1 26.6,35.2 23,33.2 19.4,35.2 20.2,31.1 17.2,28.3 21.3,27.8" fill="#FDE047"/>
      <path d="M32 28h9m-9 6h6" stroke="#A7F3D0" stroke-width="2.6" stroke-linecap="round"/>
      <g transform="rotate(26 48 42)">
        <rect x="44" y="25" width="9" height="24" rx="2.5" fill="#FACC15"/>
        <rect x="44" y="25" width="9" height="6" rx="2" fill="#FB7185"/>
        <rect x="44" y="30" width="9" height="3" fill="#E2E8F0"/>
        <polygon points="44,49 53,49 48.5,56" fill="#FDE68A"/>
        <polygon points="47,53.5 50,53.5 48.5,56" fill="#334155"/>
      </g>
    </svg>`,
    heart: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M32 54C16 44 8 34 8 22.5 8 14.8 14.2 9 21.5 9c4.5 0 8.2 2.2 10.5 5.6C34.3 11.2 38 9 42.5 9 49.8 9 56 14.8 56 22.5 56 34 48 44 32 54Z" fill="#FB7185"/>
      <path d="M18 16c-3 0-5.2 2.4-5.2 5.4" stroke="#FFE4E8" stroke-width="3.4" stroke-linecap="round"/>
      <circle cx="26" cy="27" r="2.2" fill="#881337"/>
      <path d="M36 27c1-1.6 3.2-1.6 4.2 0" stroke="#881337" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="22.5" cy="30.5" r="2.4" fill="#FDA4AF"/>
      <circle cx="41.5" cy="30.5" r="2.4" fill="#FDA4AF"/>
      <path d="M29.2 31.5c1.5 1.8 4.1 1.8 5.6 0" stroke="#881337" stroke-width="2" stroke-linecap="round"/>
      <path d="M51 9l1.6 3.6 3.6 1.6-3.6 1.6L51 19.4l-1.6-3.6-3.6-1.6 3.6-1.6L51 9Z" fill="#FBBF24"/>
    </svg>`,
    trophy: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M18 16h-5c-2.8 0-4.5 2.4-3.8 5.2 1 4.2 4.5 7.3 9.2 7.8" stroke="#F59E0B" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M46 16h5c2.8 0 4.5 2.4 3.8 5.2-1 4.2-4.5 7.3-9.2 7.8" stroke="#F59E0B" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M18 12h28v15c0 8.5-6.2 14.5-14 14.5S18 35.5 18 27V12Z" fill="#FACC15"/>
      <rect x="29" y="40" width="6" height="9" rx="2" fill="#F59E0B"/>
      <rect x="21" y="48" width="22" height="6" rx="3" fill="#D97706"/>
      <polygon points="32,18 34,22.2 38.6,22.8 35.2,26 36,30.5 32,28.3 28,30.5 28.8,26 25.4,22.8 30,22.2" fill="#FFFBEB"/>
      <circle cx="13" cy="10" r="2.2" fill="#60A5FA"/>
      <circle cx="52" cy="10" r="2.2" fill="#FB7185"/>
    </svg>`
  };

  function renderPraiseSection(child) {
    const praise = child.praise || [];
    const canSend = getRole() !== "student";
    const quickPresets = [
      { label: "Tuyệt vời quá con ơi!", full: "Tuyệt vời quá con ơi! Bố mẹ rất tự hào về con." },
      { label: "Con tự làm rất giỏi!", full: "Con tự làm bài rất giỏi và chăm chỉ!" },
      { label: "Cố lên, tiến bộ lắm!", full: "Cố lên nhé, con đang tiến bộ từng ngày!" }
    ];

    const heroHtml = `
      <div class="praise-hero-wrap">
        <div class="praise-hero">
          <div class="praise-hero-top">
            <div class="praise-hero-title-wrap">
              <span class="praise-hero-sticker" aria-hidden="true">${PRAISE_STICKERS.trophy}</span>
              <div>
                <h3 class="praise-hero-title">Góc tự hào của ${esc(child.name)}</h3>
                <p class="praise-hero-sub">Lưu giữ ${praise.length} lời động viên ấm áp từ gia đình và thầy cô.</p>
              </div>
            </div>
            ${
              canSend
                ? `<button type="button" class="fam-btn-warm" data-fam-action="praise">+ Viết lời khen mới</button>`
                : ""
            }
          </div>
          ${
            canSend
              ? `
              <div class="praise-quick-row">
                <span class="praise-quick-lbl">Gửi nhanh:</span>
                <div class="praise-quick-chips">
                  ${quickPresets
                    .map(
                      (pr) =>
                        `<button type="button" class="praise-quick-chip" data-quick-praise="${esc(pr.full)}">+ ${esc(pr.label)}</button>`
                    )
                    .join("")}
                </div>
              </div>
            `
              : ""
          }
        </div>
      </div>
    `;

    const bodyHtml = !praise.length
      ? `
        <div class="praise-board praise-board--hero">${heroHtml}</div>
        <div class="praise-board">
          <div class="praise-card-wrap">
            <div class="praise-card praise-empty">
              ${emptyIllus("inbox", "md")}
              <p>Chưa có lời khích lệ nào cho ${esc(child.name)}.</p>
            </div>
          </div>
        </div>
      `
      : (() => {
          const parentStickers = [PRAISE_STICKERS.sun, PRAISE_STICKERS.heart, PRAISE_STICKERS.trophy];
          let parentIdx = 0;
          const cardsHtml = praise
            .map((p) => {
              const isTeacher = /giáo viên/i.test(p.by || "");
              const senderCls = isTeacher ? "sender-teacher" : "sender-parent";
              const stickerSvg = isTeacher
                ? PRAISE_STICKERS.board
                : parentStickers[parentIdx++ % parentStickers.length];
              return `
                <div class="praise-card-wrap">
                  <article class="praise-card ${senderCls}">
                    <div class="praise-head">
                      <strong class="praise-by">Từ ${esc(p.by)}</strong>
                      <span class="praise-date">${formatDate(p.at) || "Hôm nay"}</span>
                    </div>
                    <div class="praise-quote">${esc(p.text)}</div>
                    <div class="praise-card-foot">
                      <span class="praise-foot-tag">
                        <span class="praise-foot-heart" aria-hidden="true">${KPI_ICONS.heart}</span>
                        <span>Tới ${esc(child.name)}</span>
                      </span>
                      <span class="praise-sticker" aria-hidden="true">${stickerSvg}</span>
                    </div>
                  </article>
                </div>
              `;
            })
            .join("");
          return `
            <div class="praise-board praise-board--hero">${heroHtml}</div>
            <div class="praise-board">
              <div class="praise-grid">${cardsHtml}</div>
            </div>
          `;
        })();

    return `
      <section class="fam-praise-section" id="fam-praise-section" aria-label="Lời khích lệ">
        <div class="fam-praise-section-head">
          <h2 class="fam-card-title fam-head-with-ic">
            <span class="fam-badge-ic warm" aria-hidden="true">${KPI_ICONS.heart}</span>
            <span>Lời khích lệ</span>
          </h2>
          <span class="fam-praise-count-pill">${praise.length} lời khen</span>
        </div>
        ${bodyHtml}
      </section>
    `;
  }

  const TAB_CARET_SVG = `<svg class="fam-deck-caret" viewBox="0 0 16 10" width="14" height="9" aria-hidden="true"><path d="M2.6 2h10.8c1 0 1.5 1.2.8 1.9L8.8 9a1.1 1.1 0 0 1-1.6 0L1.8 3.9C1.1 3.2 1.6 2 2.6 2Z" fill="currentColor"/></svg>`;

  function renderDeepDivePanel(child) {
    const tabs = [
      {
        id: "objectives",
        tone: "blue",
        icon: KPI_ICONS.target,
        label: "Mục tiêu môn học",
        mobileLabel: "Mục tiêu",
        count: child.mon.length
      },
      {
        id: "history",
        tone: "lavender",
        icon: BADGE_ICONS.clock,
        label: "Lịch sử luyện",
        mobileLabel: "Lịch sử",
        count: child.history.length
      },
      {
        id: "skills",
        tone: "mint",
        icon: ICONS.leaf || KPI_ICONS.sparkle,
        label: "Vườn kỹ năng",
        mobileLabel: "Vườn kỹ năng",
        count: child.skills.length
      }
    ];

    const activeTab = ["objectives", "history", "skills"].includes(famState.panelTab)
      ? famState.panelTab
      : "objectives";

    const tabsHtml = tabs
      .map((t) => {
        const isActive = activeTab === t.id;
        return `
          <button type="button" class="fam-deck-tab tone-${t.tone} ${isActive ? "active" : ""}" role="tab" aria-selected="${isActive}" aria-label="${esc(t.label)} (${t.count})" data-fam-panel-tab="${t.id}">
            <span class="fam-deck-row">
              <span class="fam-deck-ic" aria-hidden="true">${t.icon}</span>
              <span class="fam-deck-lbl fam-deck-lbl--full">${esc(t.label)}</span>
              <span class="fam-deck-lbl fam-deck-lbl--short">${esc(t.mobileLabel)}</span>
              <span class="fam-deck-cnt">${t.count}</span>
            </span>
            ${TAB_CARET_SVG}
          </button>
        `;
      })
      .join("");

    let bodyHtml = "";
    if (activeTab === "objectives") bodyHtml = renderObjectivesPanel(child);
    else if (activeTab === "history") bodyHtml = renderHistoryPanel(child);
    else bodyHtml = renderSkillsPanel(child);

    return `
      <section class="fam-panel tab-${esc(activeTab)}">
        <div class="fam-notebook-top">
          <div class="fam-panel-head">
            <h2 class="fam-card-title fam-head-with-ic">
              ${badgeIcon(BADGE_ICONS.layers)}
              <span>Chi tiết tiến độ & kỹ năng</span>
            </h2>
          </div>
          <div class="fam-tab-deck" role="tablist" aria-label="Phân khu chi tiết">${tabsHtml}</div>
        </div>
        <div class="fam-notebook-body">
          ${bodyHtml}
        </div>
      </section>
    `;
  }

  /* ------------------------------------------------------------------------
     MODAL TƯƠNG TÁC (MINH CHỨNG, GIAO BÀI, LỜI KHEN, CÀI ĐẶT)
     ------------------------------------------------------------------------ */
  function getPreviewModalEls() {
    return {
      modal: document.getElementById("preview-modal"),
      kicker: document.getElementById("preview-modal-kicker"),
      title: document.getElementById("preview-modal-title"),
      body: document.getElementById("preview-modal-body"),
      foot: document.getElementById("preview-modal-foot")
    };
  }

  function openSkillEvidence(skill) {
    const pm = getPreviewModalEls();
    const sName = FDATA.subjectNames[skill.subject] || skill.subject;
    const evList = (skill.evidence || [])
      .map(
        (ev) => `
        <div class="fam-row">
          <div class="fam-row-main">
            <div class="fam-row-title">${esc(ev.title)} · Câu ${ev.number}</div>
            <div class="fam-row-sub">Đúng ${ev.right}/${ev.n} lần · ${ev.hints} gợi ý · ${formatDate(ev.at)}</div>
          </div>
          <a class="fam-link-btn" href="${ORIGIN_BASE}/?tab=thuvien&r=${esc(ev.res)}" target="_blank" rel="noopener">Xem bài ↗</a>
        </div>
      `
      )
      .join("");

    const lvlInfo = getSkillLevelInfo(skill.level);
    pm.kicker.textContent = `${sName} Lớp ${skill.grade} · Mức ${skill.level} (${lvlInfo.label})`;
    pm.title.textContent = skill.skill;
    pm.body.innerHTML = `
      <div class="preview-details">
        <div>Kết quả: <strong>${skill.right}/${skill.n} câu (${skill.pct}%)</strong> · Tự làm: ${skill.independent} · Có gợi ý: ${skill.supported}</div>
        <div class="fam-list">${evList}</div>
      </div>
    `;
    pm.foot.innerHTML = `<button type="button" class="btn-primary" data-close-modal="preview-modal">Đóng</button>`;
    pm.modal.hidden = false;
  }

  function openObjectivesBandModal(child, initialBandId) {
    const pm = getPreviewModalEls();
    if (!pm.modal) return;
    const mon = child.mon || [];
    const activeMon = mon.find((m) => m.key === famState.selectedMonKey) || mon[0];
    if (!activeMon) return;

    const goalTarget = activeMon.goal ? activeMon.goal.n : 0;
    const totN = activeMon.counts.tot || 0;
    const datN = activeMon.counts.dat || 0;
    const chuaN = activeMon.counts.chua || 0;
    const moiN = activeMon.counts.moi || 0;
    const modalBands = [
      { id: "tot", label: "Đã làm tốt", countText: goalTarget > 0 ? `${totN}/${goalTarget}` : String(totN), totalCount: totN, match: "tot" },
      { id: "dat", label: "Cần luyện thêm", countText: String(datN), totalCount: datN, match: "dat" },
      { id: "chua", label: "Chưa làm tốt", countText: String(chuaN), totalCount: chuaN, match: "chua" },
      { id: "moi", label: "Chưa thử", countText: String(moiN), totalCount: moiN, match: null }
    ];

    const coversBySubj = {
      toan: [
        { src: "./assets/illustrations/card-quiz-2d.svg?v=flat", bg: "#29AEF2", fit: "cover" },
        { src: "./assets/illustrations/slide-bee-2d.svg?v=flat", bg: "#F9B900", fit: "cover" },
        { src: "./assets/illustrations/card-interactive-2d.svg?v=flat", bg: "#8565E5", fit: "cover" },
        { src: "./assets/illustrations/slide-space-2d.svg?v=flat2", bg: "#4F7CF6", fit: "cover" }
      ],
      ta: [
        { src: "./assets/illustrations/slide-library-2d.svg?v=flat2", bg: "#F37A55", fit: "cover" },
        { src: "./assets/illustrations/card-quiz-2d.svg?v=flat", bg: "#29AEF2", fit: "cover" },
        { src: "./assets/illustrations/card-interactive-2d.svg?v=flat", bg: "#8565E5", fit: "cover" }
      ],
      tv: [
        { src: "./assets/illustrations/slide-cloud-2d.svg?v=flat", bg: "#3BB8F5", fit: "cover" },
        { src: "./assets/illustrations/slide-library-2d.svg?v=flat2", bg: "#F37A55", fit: "cover" },
        { src: "./assets/illustrations/card-quiz-2d.svg?v=flat", bg: "#29AEF2", fit: "cover" }
      ],
      tin: [
        { src: "./assets/illustrations/slide-space-2d.svg?v=flat2", bg: "#4F7CF6", fit: "cover" },
        { src: "./assets/illustrations/card-interactive-2d.svg?v=flat", bg: "#8565E5", fit: "cover" },
        { src: "./assets/illustrations/card-quiz-2d.svg?v=flat", bg: "#29AEF2", fit: "cover" }
      ],
      default: [
        { src: "./assets/illustrations/slide-camp-2d.svg?v=flat", bg: "#69C41B", fit: "cover" },
        { src: "./assets/illustrations/slide-nature-2d.svg?v=flat", bg: "#29C0A4", fit: "cover" },
        { src: "./assets/illustrations/card-quiz-2d.svg?v=flat", bg: "#29AEF2", fit: "cover" }
      ]
    };

    const getCover = (item, monId, idx) => {
      if (window.TruongNhaCovers && typeof window.TruongNhaCovers.renderCoverSvg === "function") {
        return {
          svg: window.TruongNhaCovers.renderCoverSvg({
            kind: "quiz",
            title: item.bai || "",
            lessonTitle: item.bai || "",
            subject: monId || "",
            question: item.nd || "",
            className: "yccd-card-thumb-svg"
          }),
          bg: window.TruongNhaCovers.getCoverBg("quiz", null, monId, item.bai || ""),
          fit: "contain"
        };
      }
      const pool = coversBySubj[monId] || coversBySubj.default;
      return pool[idx % pool.length];
    };

    let currentBandId = initialBandId || "tot";
    let searchQuery = "";

    const renderGridHtml = (items) => {
      if (!items.length) {
        return `
          <div class="fam-empty">
            ${emptyIllus("search", "md")}
            <p>Không tìm thấy bài học hoặc yêu cầu phù hợp.</p>
          </div>
        `;
      }
      const cards = items
        .map((item, idx) => {
          const tone = item.band === "tot" ? "ok" : item.band === "dat" ? "warn" : item.band === "chua" ? "bad" : "idle";
          const ctaText = item.band === "tot" ? "Ôn lại ↗" : "Luyện bài ↗";
          const pctVal = item.cau > 0 ? Math.max(0, Math.min(100, Math.round(Number(item.pct) || 0))) : 0;
          const cover = getCover(item, activeMon.mon || activeMon.subject || "", idx);
          const countPillHtml =
            item.cau > 0
              ? `<span class="yccd-count-pill">${item.dung}/${item.cau} câu</span>`
              : `<span class="yccd-count-pill is-idle">Chưa thử</span>`;
          const thumbInnerHtml = cover.svg
            ? cover.svg
            : `<img class="yccd-card-thumb-img" src="${cover.src}" alt="" loading="lazy" />`;
          return `
            <article class="yccd-card band-${tone}">
              <div class="yccd-card-top">
                <div class="yccd-card-thumb${cover.fit === "contain" ? " is-contain" : ""}" style="background:${cover.bg}" aria-hidden="true">
                  ${thumbInnerHtml}
                </div>
                <div class="yccd-card-title" title="${esc(item.nd)}">${esc(item.nd)}</div>
              </div>
              <div class="yccd-progress" role="progressbar" aria-valuenow="${pctVal}" aria-valuemin="0" aria-valuemax="100" title="${item.cau > 0 ? `${pctVal}%` : "Chưa thử"}">
                <div class="yccd-progress-fill" style="width:${pctVal}%"></div>
              </div>
              <div class="yccd-card-foot">
                <div class="yccd-lesson-meta" title="Mã chuẩn: ${esc(item.ma)}">
                  ${countPillHtml}
                  <span class="yccd-meta-bar" aria-hidden="true"></span>
                  <span class="yccd-lesson-name" title="${esc(item.bai)}">${esc(item.bai)}</span>
                </div>
                <a class="yccd-cta" href="${ORIGIN_BASE}/?tab=thuvien&r=${esc(item.res)}" target="_blank" rel="noopener">${ctaText}</a>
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
          `<button type="button" class="yccd-modal-pill${b.id === currentBandId ? " active" : ""}" data-fam-modal-band="${b.id}">${esc(b.label)} (${b.countText})</button>`
      )
      .join("");

    pm.body.innerHTML = `
      <div class="yccd-modal-wrap">
        <div class="yccd-modal-toolbar">
          <div class="yccd-modal-pills" role="tablist" aria-label="Chuyển nhóm bài học">${pillsHtml}</div>
          <input type="search" class="yccd-modal-search" data-fam-modal-search placeholder="Tìm nhanh bài học, yêu cầu…" aria-label="Tìm nhanh bài học, yêu cầu" />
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
    const searchInput = wrapEl.querySelector("[data-fam-modal-search]");

    const syncModalContent = () => {
      const bandObj = modalBands.find((b) => b.id === currentBandId) || modalBands[0];
      const allItems = activeMon.yccd.filter((item) =>
        bandObj.match === null ? item.band === null : item.band === bandObj.match
      );
      const q = searchQuery.trim().toLowerCase();
      const filtered = q
        ? allItems.filter((item) =>
            `${item.nd || ""} ${item.bai || ""} ${item.ma || ""}`.toLowerCase().includes(q)
          )
        : allItems;

      pm.kicker.textContent = `${activeMon.label} · ${allItems.length} yêu cầu cần đạt`;
      pm.title.textContent = `${bandObj.label} (${allItems.length})`;
      pillsWrap.querySelectorAll("[data-fam-modal-band]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.famModalBand === bandObj.id);
      });
      gridSlot.innerHTML = renderGridHtml(filtered);
      if (countEl) {
        countEl.textContent = `Hiển thị ${filtered.length}/${allItems.length} bài học`;
      }
    };

    pillsWrap.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-fam-modal-band]");
      if (!btn) return;
      currentBandId = btn.dataset.famModalBand || "tot";
      syncModalContent();
      pm.body.scrollTop = 0;
    });

    searchInput.addEventListener("input", () => {
      searchQuery = searchInput.value;
      syncModalContent();
    });

    syncModalContent();
    pm.body.scrollTop = 0;
    pm.modal.hidden = false;
  }

  function openGoalModal(child) {
    const pm = getPreviewModalEls();
    const mon = child.mon || [];
    const activeMon = mon.find((m) => m.key === famState.selectedMonKey) || mon[0];
    if (!activeMon) return;
    const currentTarget = activeMon.goal ? activeMon.goal.n : 5;

    pm.kicker.textContent = `Mục tiêu cho ${child.name}`;
    pm.title.textContent = "Đặt mục tiêu yêu cầu cần đạt";
    pm.body.innerHTML = `
      <div class="fam-form">
        <div class="fam-field">
          <label for="goal-subject-select">Môn học</label>
          <select id="goal-subject-select">
            ${mon
              .map(
                (m) =>
                  `<option value="${esc(m.key)}" ${m.key === activeMon.key ? "selected" : ""}>${esc(
                    m.label
                  )} (${m.total} yêu cầu)</option>`
              )
              .join("")}
          </select>
        </div>
        <div class="fam-field">
          <label for="goal-count-input">Số yêu cầu làm tốt muốn đạt</label>
          <input type="number" id="goal-count-input" min="1" max="${activeMon.total || 20}" value="${currentTarget}" />
        </div>
      </div>
    `;
    pm.foot.innerHTML = `
      <button type="button" class="btn-secondary" data-close-modal="preview-modal">Hủy</button>
      <button type="button" class="btn-primary" id="confirm-goal-btn">Lưu mục tiêu</button>
    `;
    pm.modal.hidden = false;

    document.getElementById("confirm-goal-btn").addEventListener("click", () => {
      const mKey = document.getElementById("goal-subject-select").value;
      const nVal = Math.max(1, Number(document.getElementById("goal-count-input").value) || 1);
      const targetMon = mon.find((m) => m.key === mKey);
      if (targetMon) {
        targetMon.goal = { at: Date.now(), band: "tot", han: null, n: nVal, note: "" };
        famState.selectedMonKey = mKey;
        famState.panelTab = "objectives";
      }
      pm.modal.hidden = true;
      render();
    });
  }

  function openAssignModal(child) {
    const pm = getPreviewModalEls();
    const libToan = window.TRUONGNHA_DATA?.curricula?.toan || [];
    const options = [];
    libToan.slice(0, 3).forEach((ch) => {
      ch.lessons.forEach((les) => {
        const quiz = (les.cards || []).find((c) => c.kind === "quiz");
        if (quiz) options.push({ title: `Bài tập: ${les.title}`, res: quiz.id });
      });
    });

    pm.kicker.textContent = `Giao bài cho ${child.name}`;
    pm.title.textContent = "Chọn bài luyện tập";
    pm.body.innerHTML = `
      <form class="fam-form" id="fam-assign-form">
        <div class="fam-field">
          <label for="assign-lesson-select">Chọn từ thư viện</label>
          <select id="assign-lesson-select">
            ${options.map((o) => `<option value="${esc(o.res)}">${esc(o.title)}</option>`).join("")}
          </select>
        </div>
        <div class="fam-field">
          <label for="assign-note-input">Lời nhắn cho con (tùy chọn)</label>
          <input type="text" id="assign-note-input" placeholder="Ví dụ: Con làm xong trước 8h tối nhé" />
        </div>
      </form>
    `;
    pm.foot.innerHTML = `
      <button type="button" class="btn-secondary" data-close-modal="preview-modal">Hủy</button>
      <button type="button" class="btn-primary" id="confirm-assign-btn">Giao bài ngay</button>
    `;
    pm.modal.hidden = false;

    document.getElementById("confirm-assign-btn").addEventListener("click", () => {
      const sel = document.getElementById("assign-lesson-select");
      const note = document.getElementById("assign-note-input").value.trim();
      const selectedOpt = sel.options[sel.selectedIndex];
      child.giao.unshift({
        id: "local-" + Date.now(),
        title: selectedOpt ? selectedOpt.textContent : "Bài tập mới",
        res: sel.value,
        note: note || "Làm bài tập luyện tập",
        state: "dang"
      });
      pm.modal.hidden = true;
      render();
    });
  }

  function openPraiseModal(child) {
    const pm = getPreviewModalEls();
    const presets = [
      "Mẹ khen con hôm nay rất chăm chỉ!",
      "Tuyệt vời! Con đã tự tin giải bài tập rồi.",
      "Cố gắng thêm chút nữa ở phần luyện tập nhé!"
    ];

    pm.kicker.textContent = `Gửi tới ${child.name}`;
    pm.title.textContent = "Gửi con một lời khích lệ";
    pm.body.innerHTML = `
      <div class="fam-form">
        <div class="picker-chips">
          ${presets
            .map((p) => `<button type="button" class="picker-chip" data-praise-preset="${esc(p)}">${esc(p)}</button>`)
            .join("")}
        </div>
        <div class="fam-field">
          <label for="praise-text-input">Nội dung lời khen</label>
          <textarea id="praise-text-input" rows="3" placeholder="Viết lời động viên con...">${esc(presets[0])}</textarea>
        </div>
      </div>
    `;
    pm.foot.innerHTML = `
      <button type="button" class="btn-secondary" data-close-modal="preview-modal">Hủy</button>
      <button type="button" class="btn-primary" id="confirm-praise-btn">Gửi lời khen</button>
    `;
    pm.modal.hidden = false;

    pm.body.querySelectorAll("[data-praise-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.getElementById("praise-text-input").value = btn.dataset.praisePreset;
      });
    });

    document.getElementById("confirm-praise-btn").addEventListener("click", () => {
      const text = document.getElementById("praise-text-input").value.trim();
      if (!text) return;
      child.praise.unshift({
        id: "praise-" + Date.now(),
        at: Date.now(),
        by: "Phụ huynh",
        text,
        kind: "praise"
      });
      pm.modal.hidden = true;
      render();
      document.getElementById("fam-praise-section")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  function openSettingsModal(child) {
    const pm = getPreviewModalEls();
    const inviteHtml = (FDATA.invites || [])
      .map((inv) => `<div>• <strong>${esc(inv.email)}</strong> (đang chờ con đồng ý)</div>`)
      .join("");

    pm.kicker.textContent = `Hồ sơ · ${child.name}`;
    pm.title.textContent = "Cài đặt tài khoản & Giờ học";
    pm.body.innerHTML = `
      <div class="preview-details">
        <div><strong>Mã gia đình:</strong> <code>${esc(FDATA.familyCode)}</code></div>
        <div><strong>Đăng nhập của con:</strong> ${
          child.login ? `Mã đăng nhập <code>${esc(child.login)}</code>` : "Tài khoản do trường cấp"
        }</div>
        <div><strong>Khung giờ học:</strong> ${esc(formatSchedule(child.gioHoc))}</div>
        <div><strong>Thông báo rời app:</strong> ${
          famState.notifEnabled || child.canhBao
            ? "Đang bật (cảnh báo khi rời app quá 1 phút trong giờ học)"
            : "Đang tắt"
        }</div>
        ${inviteHtml ? `<div><strong>Lời mời đã gửi:</strong>${inviteHtml}</div>` : ""}
      </div>
    `;
    pm.foot.innerHTML = `<button type="button" class="btn-primary" data-close-modal="preview-modal">Đóng</button>`;
    pm.modal.hidden = false;
  }

  function openAddChildModal() {
    const pm = getPreviewModalEls();
    const gradeOptions = [1, 2, 3, 4, 5, 6, 7, 8, 9]
      .map((g) => `<option value="${g}" ${g === 2 ? "selected" : ""}>Lớp ${g}</option>`)
      .join("");
    const inviteHtml = (FDATA.invites || [])
      .map((inv) => `<div>• <strong>${esc(inv.email)}</strong> (đang chờ con đồng ý)</div>`)
      .join("");

    pm.kicker.textContent = "Hồ sơ gia đình";
    pm.title.textContent = "Thêm con vào Trường Nhà";
    pm.body.innerHTML = `
      <div class="fam-form">
        <div class="preview-details">
          <div><strong>Mã gia đình:</strong> <code>${esc(FDATA.familyCode)}</code> — con có thể nhập mã này trong ứng dụng Trường Nhà để liên kết nhanh.</div>
          ${inviteHtml ? `<div><strong>Lời mời đang chờ:</strong>${inviteHtml}</div>` : ""}
        </div>
        <div class="fam-field">
          <label for="add-child-name">Tên con</label>
          <input type="text" id="add-child-name" placeholder="Ví dụ: Minh Anh" />
        </div>
        <div class="fam-field">
          <label for="add-child-grade">Lớp hiện tại</label>
          <select id="add-child-grade">${gradeOptions}</select>
        </div>
        <div class="fam-field">
          <label for="add-child-email">Hoặc email tài khoản con (gửi lời mời)</label>
          <input type="email" id="add-child-email" placeholder="con@truongnha.vn" />
        </div>
        <div class="preview-action-note" id="add-child-note" hidden></div>
      </div>
    `;
    pm.foot.innerHTML = `
      <button type="button" class="btn-secondary" data-close-modal="preview-modal">Hủy</button>
      <button type="button" class="btn-primary" id="confirm-add-child-btn">Thêm con</button>
    `;
    pm.modal.hidden = false;

    const nameInput = document.getElementById("add-child-name");
    const gradeSelect = document.getElementById("add-child-grade");
    const emailInput = document.getElementById("add-child-email");
    const noteEl = document.getElementById("add-child-note");

    document.getElementById("confirm-add-child-btn").addEventListener("click", () => {
      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const grade = Number(gradeSelect.value) || 2;

      if (!name && !email) {
        noteEl.textContent = "Vui lòng nhập tên con hoặc email để thêm hồ sơ.";
        noteEl.hidden = false;
        nameInput.focus();
        return;
      }

      if (email) {
        FDATA.invites = FDATA.invites || [];
        FDATA.invites.unshift({
          id: "inv-" + Date.now(),
          at: Date.now(),
          email,
          tuChoi: null
        });
      }

      if (name) {
        const newChild = {
          id: "child-" + Date.now(),
          name,
          grade,
          lop: String(grade),
          homNay: 0,
          login: "TN" + Math.floor(1000 + Math.random() * 9000),
          nha: true,
          canhBao: true,
          gioHoc: [{ d: [1, 2, 3, 4, 5], tu: "19:00", den: "21:00" }],
          ngay: "2026-12-04",
          hourly: [],
          overview: { completed: 0, days: 0, doing: 0, independent: 0, questions: 0 },
          thanhTich: { chuoi: 0, sao: 0 },
          daily: [],
          giao: [],
          next: [],
          mon: [],
          skills: [],
          history: [],
          praise: []
        };
        FDATA.children.push(newChild);
        famState.childId = newChild.id;
        famState.selectedWeekIdx = 8;
        famState.selectedMonKey = null;
        famState.showAllSubjects = false;
        famState.skillSubject = "all";
        famState.skillStage = "all";
        famState.skillsExpanded = false;
        famState.selectedSkillIdx = null;
        pm.modal.hidden = true;
        render({ resetScroll: true });
        return;
      }

      pm.modal.hidden = true;
      render();
    });
  }

  function openGoalModal(child) {
    const pm = getPreviewModalEls();
    const mon = child.mon || [];
    const activeMon = mon.find((m) => m.key === famState.selectedMonKey) || mon[0];
    if (!activeMon) return;
    const currentTarget = activeMon.goal ? activeMon.goal.n : 5;

    pm.kicker.textContent = `Mục tiêu cho ${child.name}`;
    pm.title.textContent = "Đặt mục tiêu yêu cầu cần đạt";
    pm.body.innerHTML = `
      <div class="fam-form">
        <div class="fam-field">
          <label for="goal-subject-select">Môn học</label>
          <select id="goal-subject-select">
            ${mon
              .map(
                (m) =>
                  `<option value="${esc(m.key)}" ${m.key === activeMon.key ? "selected" : ""}>${esc(
                    m.label
                  )} (${m.total} yêu cầu)</option>`
              )
              .join("")}
          </select>
        </div>
        <div class="fam-field">
          <label for="goal-count-input">Số yêu cầu làm tốt muốn đạt</label>
          <input type="number" id="goal-count-input" min="1" max="${activeMon.total || 20}" value="${currentTarget}" />
        </div>
      </div>
    `;
    pm.foot.innerHTML = `
      <button type="button" class="btn-secondary" data-close-modal="preview-modal">Hủy</button>
      <button type="button" class="btn-primary" id="confirm-goal-btn">Lưu mục tiêu</button>
    `;
    pm.modal.hidden = false;

    document.getElementById("confirm-goal-btn").addEventListener("click", () => {
      const mKey = document.getElementById("goal-subject-select").value;
      const nVal = Math.max(1, Number(document.getElementById("goal-count-input").value) || 1);
      const targetMon = mon.find((m) => m.key === mKey);
      if (targetMon) {
        targetMon.goal = { at: Date.now(), band: "tot", han: null, n: nVal, note: "" };
        famState.selectedMonKey = mKey;
        famState.panelTab = "objectives";
      }
      pm.modal.hidden = true;
      render();
    });
  }

  function render(opts) {
    if (stickyResizeObs) {
      stickyResizeObs.disconnect();
      stickyResizeObs = null;
    }
    const container = document.getElementById("family-view");
    if (!container) return;
    const child = getChild();
    if (!child) return;
    ensureValidSelections(child);

    const resetScroll = Boolean(opts && opts.resetScroll);
    const keepSubPage = Boolean(opts && opts.keepSubPage);
    if (resetScroll && !keepSubPage) {
      famState.subPage = "dashboard";
    }

    if (famState.subPage === "avatar" && window.TruongNhaAvatar) {
      const prevAvScroll = resetScroll ? 0 : container.querySelector(".avstudio-page")?.scrollTop || 0;
      const prevAvCatsScroll = resetScroll ? 0 : container.querySelector(".avstudio-cats")?.scrollLeft || 0;
      const prevAvPickerScroll = resetScroll ? 0 : container.querySelector(".avstudio-picker-card")?.scrollTop || 0;
      container.innerHTML = window.TruongNhaAvatar.renderStudioPage(child);
      if (prevAvScroll > 0) {
        const avEl = container.querySelector(".avstudio-page");
        if (avEl) avEl.scrollTop = prevAvScroll;
      }
      const avPickerEl = container.querySelector(".avstudio-picker-card");
      if (avPickerEl && prevAvPickerScroll > 0) {
        avPickerEl.scrollTop = prevAvPickerScroll;
      }
      const avCatsEl = container.querySelector(".avstudio-cats");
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
      if (window.TruongNhaApp && typeof window.TruongNhaApp.syncUrl === "function") {
        window.TruongNhaApp.syncUrl();
      }
      return;
    }

    const prevPageScroll = resetScroll ? 0 : container.querySelector(".fam-scroll")?.scrollTop || 0;
    const prevRoadmapScroll = resetScroll ? 0 : container.querySelector(".roadmap-scene")?.scrollLeft || 0;
    const prevSubjScroll = resetScroll ? 0 : container.querySelector(".subj-card-grid")?.scrollLeft || 0;
    const prevDeckScroll = resetScroll ? 0 : container.querySelector(".fam-tab-deck")?.scrollLeft || 0;

    const { weeks, periodLabel } = buildNineWeeks(child);
    const selectedWeek = weeks[famState.selectedWeekIdx] || weeks[8];

    container.innerHTML = `
      <div class="fam-scroll">
        ${renderStickyTopBar(child)}
        ${renderHeroBanner(child, periodLabel)}
        <div class="fam-main-wrap">
          <div class="fam-profile-layout">
            ${renderProfileColumn(child, selectedWeek)}
            <div class="fam-right-col">
              ${renderNotifBanner()}
              ${renderRoadmapCard(child, weeks, selectedWeek, periodLabel)}
              ${renderAnalyticsAndTime(child)}
              ${renderDeepDivePanel(child)}
              ${renderPraiseSection(child)}
            </div>
          </div>
        </div>
      </div>
    `;

    const pageEl = container.querySelector(".fam-scroll");
    const stickyEl = container.querySelector("#fam-sticky-bar");
    let syncSubjNav = null;
    const syncStickyHeight = () => {
      if (stickyEl && pageEl) {
        const h = Math.round(stickyEl.getBoundingClientRect().height);
        if (h > 0) pageEl.style.setProperty("--fam-sticky-h", `${h}px`);
      }
      if (syncSubjNav) syncSubjNav();
    };
    syncStickyHeight();
    if (stickyEl && typeof ResizeObserver === "function") {
      stickyResizeObs = new ResizeObserver(syncStickyHeight);
      stickyResizeObs.observe(stickyEl);
    }
    const syncStickyShadow = () => {
      if (!stickyEl) return;
      const scrolled = (pageEl ? pageEl.scrollTop : 0) > 16 || document.body.scrollTop > 16 || window.scrollY > 16;
      stickyEl.classList.toggle("is-scrolled", scrolled);
    };
    if (pageEl) {
      if (prevPageScroll > 0) pageEl.scrollTop = prevPageScroll;
      pageEl.addEventListener("scroll", syncStickyShadow, { passive: true });
    }
    const roadmapSceneEl = container.querySelector(".roadmap-scene");
    if (roadmapSceneEl && prevRoadmapScroll > 0) {
      roadmapSceneEl.scrollLeft = prevRoadmapScroll;
    }
    const deckEl = container.querySelector(".fam-tab-deck");
    if (deckEl) {
      if (prevDeckScroll > 0) deckEl.scrollLeft = prevDeckScroll;
      const activeDeckTab = deckEl.querySelector(".fam-deck-tab.active");
      if (activeDeckTab && deckEl.scrollWidth > deckEl.clientWidth + 1) {
        const tabLeft = activeDeckTab.offsetLeft;
        const tabRight = tabLeft + activeDeckTab.offsetWidth;
        const pad = 4;
        if (tabLeft - pad < deckEl.scrollLeft) {
          deckEl.scrollLeft = Math.max(0, tabLeft - pad);
        } else if (tabRight + pad > deckEl.scrollLeft + deckEl.clientWidth) {
          deckEl.scrollLeft = tabRight + pad - deckEl.clientWidth;
        }
      }
    }
    const subjGridEl = container.querySelector(".subj-card-grid");
    const subjStageEl = container.querySelector(".subj-tabs-stage");
    if (subjGridEl && subjStageEl) {
      if (prevSubjScroll > 0) subjGridEl.scrollLeft = prevSubjScroll;
      if (opts && opts.scrollActiveSubj) {
        const activeTabEl = subjGridEl.querySelector(".subj-chip-card.active");
        if (activeTabEl) activeTabEl.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
      }
      const prevBtn = subjStageEl.querySelector(".subj-nav-btn.prev");
      const nextBtn = subjStageEl.querySelector(".subj-nav-btn.next");
      syncSubjNav = () => {
        const maxScroll = Math.max(0, subjGridEl.scrollWidth - subjGridEl.clientWidth);
        if (prevBtn) prevBtn.classList.toggle("is-hidden", subjGridEl.scrollLeft <= 6);
        if (nextBtn) nextBtn.classList.toggle("is-hidden", maxScroll <= 6 || subjGridEl.scrollLeft >= maxScroll - 6);
      };
      syncSubjNav();
      subjGridEl.addEventListener("scroll", syncSubjNav, { passive: true });
      if (stickyResizeObs) stickyResizeObs.observe(subjGridEl);
    }
    syncStickyShadow();
    if (window.TruongNhaApp && typeof window.TruongNhaApp.syncUrl === "function") {
      window.TruongNhaApp.syncUrl();
    }
  }

  function bindContainerEvents() {
    const container = document.getElementById("family-view");
    if (!container) return;

    const syncMobileStickyShadow = () => {
      const stickyEl = container.querySelector("#fam-sticky-bar");
      if (!stickyEl) return;
      const pageEl = container.querySelector(".fam-scroll");
      const scrolled = (pageEl ? pageEl.scrollTop : 0) > 16 || document.body.scrollTop > 16 || window.scrollY > 16;
      stickyEl.classList.toggle("is-scrolled", scrolled);
    };
    document.body.addEventListener("scroll", syncMobileStickyShadow, { passive: true });
    window.addEventListener("scroll", syncMobileStickyShadow, { passive: true });

    const setChildMenuOpen = (open) => {
      famState.childMenuOpen = Boolean(open);
      const dd = container.querySelector("#child-switcher-dd");
      if (!dd) return;
      dd.classList.toggle("is-open", famState.childMenuOpen);
      const trigger = dd.querySelector(".child-dd-trigger");
      const menu = dd.querySelector(".child-dd-menu");
      if (trigger) trigger.setAttribute("aria-expanded", String(famState.childMenuOpen));
      if (menu) menu.hidden = !famState.childMenuOpen;
    };

    document.addEventListener("click", (e) => {
      if (famState.childMenuOpen && !e.target.closest("#child-switcher-dd")) {
        setChildMenuOpen(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && famState.childMenuOpen) {
        setChildMenuOpen(false);
        container.querySelector(".child-dd-trigger")?.focus();
      }
    });

    container.addEventListener("click", (e) => {
      if (famState.subPage === "avatar" && window.TruongNhaAvatar && e.target.closest(".avstudio-page")) {
        const child = getChild();
        const handled = window.TruongNhaAvatar.handleClick(e, child, {
          onRerender: () => render({ keepSubPage: true }),
          onSave: () => {
            famState.subPage = "dashboard";
            render({ resetScroll: true });
          },
          onBack: () => {
            famState.subPage = "dashboard";
            render({ resetScroll: true });
          }
        });
        if (handled) return;
      }

      if (e.target.closest("[data-go-library]")) {
        const libNav = document.querySelector('.nav-item[data-nav="thu-vien"]');
        if (libNav) libNav.click();
        return;
      }

      const jumpBtn = e.target.closest("[data-jump-panel]");
      if (jumpBtn) {
        const child = getChild();
        const targetTab = jumpBtn.dataset.jumpPanel || "objectives";
        if (targetTab === "praise") {
          const praiseEl = document.getElementById("fam-praise-section");
          if (praiseEl) praiseEl.scrollIntoView({ behavior: "smooth", block: "start" });
          return;
        }
        famState.panelTab = targetTab;
        const targetLabel = (jumpBtn.dataset.jumpSubjLabel || "").trim().toLowerCase();
        if (targetLabel && child.mon && child.mon.length) {
          const matchedMon = child.mon.find((m) => m.label.toLowerCase().includes(targetLabel));
          if (matchedMon) {
            famState.selectedMonKey = matchedMon.key;
            famState.yccdExpanded = false;
            const hasAct =
              (matchedMon.counts.tot || 0) +
                (matchedMon.counts.dat || 0) +
                (matchedMon.counts.chua || 0) >
              0;
            if (!hasAct) famState.showAllSubjects = true;
            if (matchedMon.counts.dat > 0) famState.yccdBand = "dat";
            else if (matchedMon.counts.tot > 0) famState.yccdBand = "tot";
            else if (matchedMon.counts.chua > 0) famState.yccdBand = "chua";
            else famState.yccdBand = "moi";
          }
        }
        render({ scrollActiveSubj: Boolean(targetLabel) });
        const panelEl = document.querySelector("#family-view .fam-panel");
        if (panelEl) panelEl.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      if (e.target.closest("[data-toggle-child-dd]")) {
        setChildMenuOpen(!famState.childMenuOpen);
        return;
      }

      const childBtn = e.target.closest("[data-select-child]");
      if (childBtn) {
        const nextId = childBtn.dataset.selectChild;
        famState.childMenuOpen = false;
        if (nextId === famState.childId) {
          setChildMenuOpen(false);
          return;
        }
        famState.childId = nextId;
        famState.selectedWeekIdx = 8;
        famState.selectedMonKey = null;
        famState.showAllSubjects = false;
        famState.skillSubject = "all";
        famState.skillStage = "all";
        famState.skillsExpanded = false;
        famState.selectedSkillIdx = null;
        render({ resetScroll: true });
        return;
      }

      const weekBtn = e.target.closest("[data-select-week]");
      if (weekBtn) {
        famState.selectedWeekIdx = Number(weekBtn.dataset.selectWeek);
        render();
        return;
      }

      const panelBtn = e.target.closest("[data-fam-panel-tab]");
      if (panelBtn) {
        famState.panelTab = panelBtn.dataset.famPanelTab;
        famState.selectedSkillIdx = null;
        render();
        return;
      }

      const subjScrollBtn = e.target.closest("[data-subj-scroll]");
      if (subjScrollBtn) {
        const dir = Number(subjScrollBtn.dataset.subjScroll) || 1;
        const gridEl = subjScrollBtn.closest(".subj-tabs-stage")?.querySelector(".subj-card-grid");
        if (gridEl) gridEl.scrollBy({ left: dir * 320, behavior: "smooth" });
        return;
      }

      if (e.target.closest("[data-toggle-all-mon]")) {
        famState.showAllSubjects = !famState.showAllSubjects;
        render();
        return;
      }

      const monBtn = e.target.closest("[data-fam-mon]");
      if (monBtn) {
        famState.selectedMonKey = monBtn.dataset.famMon;
        famState.yccdExpanded = false;
        const child = getChild();
        const m = child.mon.find((item) => item.key === famState.selectedMonKey);
        if (m) {
          if (m.counts.dat > 0) famState.yccdBand = "dat";
          else if (m.counts.tot > 0) famState.yccdBand = "tot";
          else if (m.counts.chua > 0) famState.yccdBand = "chua";
          else famState.yccdBand = "moi";
        }
        render();
        return;
      }

      const kanbanMoreBtn = e.target.closest("[data-fam-kanban-more]");
      if (kanbanMoreBtn) {
        openObjectivesBandModal(getChild(), kanbanMoreBtn.dataset.famKanbanMore || "tot");
        return;
      }

      const bandBtn = e.target.closest("[data-yccd-band]");
      if (bandBtn) {
        famState.yccdBand = bandBtn.dataset.yccdBand;
        famState.yccdExpanded = false;
        render();
        return;
      }

      if (e.target.closest("[data-toggle-yccd]")) {
        famState.yccdExpanded = !famState.yccdExpanded;
        render();
        return;
      }

      const skillSubjBtn = e.target.closest("[data-skill-subj]");
      if (skillSubjBtn) {
        famState.skillSubject = skillSubjBtn.dataset.skillSubj;
        famState.skillsExpanded = false;
        famState.selectedSkillIdx = null;
        render();
        return;
      }

      const skillStageBtn = e.target.closest("[data-skill-stage]");
      if (skillStageBtn) {
        const nextStage = skillStageBtn.dataset.skillStage;
        famState.skillStage =
          nextStage === "all" || famState.skillStage === nextStage ? "all" : nextStage;
        famState.skillsExpanded = false;
        famState.selectedSkillIdx = null;
        render();
        return;
      }

      const quickPraiseBtn = e.target.closest("[data-quick-praise]");
      if (quickPraiseBtn) {
        const child = getChild();
        const text = quickPraiseBtn.dataset.quickPraise;
        if (child && text) {
          child.praise.unshift({
            id: "praise-" + Date.now(),
            at: Date.now(),
            by: getRole() === "teacher" ? "Giáo viên" : "Phụ huynh",
            text,
            kind: "praise"
          });
          render();
        }
        return;
      }

      if (e.target.closest("[data-toggle-skills]")) {
        famState.skillsExpanded = !famState.skillsExpanded;
        famState.selectedSkillIdx = null;
        render();
        return;
      }

      if (e.target.closest("[data-close-flower]")) {
        famState.selectedSkillIdx = null;
        render();
        return;
      }

      const skillEvBtn = e.target.closest("[data-skill-idx]");
      if (skillEvBtn) {
        const child = getChild();
        const sk = child.skills[Number(skillEvBtn.dataset.skillIdx)];
        if (sk) openSkillEvidence(sk);
        return;
      }

      const flowerBtn = e.target.closest("[data-select-flower]");
      if (flowerBtn) {
        const idx = Number(flowerBtn.dataset.selectFlower);
        famState.selectedSkillIdx = famState.selectedSkillIdx === idx ? null : idx;
        render();
        return;
      }

      const actionBtn = e.target.closest("[data-fam-action]");
      if (actionBtn) {
        const child = getChild();
        const act = actionBtn.dataset.famAction;
        if (act === "assign") openAssignModal(child);
        else if (act === "praise") openPraiseModal(child);
        else if (act === "goal") openGoalModal(child);
        else if (act === "settings") openSettingsModal(child);
        else if (act === "add-child") openAddChildModal();
        else if (act === "open-avatar" && window.TruongNhaAvatar) {
          window.TruongNhaAvatar.startEditing(child);
          famState.subPage = "avatar";
          render({ resetScroll: true, keepSubPage: true });
        }
        else if (act === "enable-notif") {
          famState.notifEnabled = true;
          FDATA.pushEnabled = true;
          render();
        } else if (act === "disable-notif") {
          famState.notifEnabled = false;
          FDATA.pushEnabled = false;
          render();
        } else if (act === "dismiss-notif") {
          famState.notifDismissed = true;
          render();
        }
        return;
      }

      if (
        famState.selectedSkillIdx !== null &&
        !e.target.closest(".garden-card-detail") &&
        !e.target.closest(".garden-flower-plot")
      ) {
        famState.selectedSkillIdx = null;
        render();
      }
    });

    container.addEventListener("input", (e) => {
      if (famState.subPage === "avatar" && window.TruongNhaAvatar && typeof window.TruongNhaAvatar.handleInput === "function" && e.target.closest(".avstudio-page")) {
        window.TruongNhaAvatar.handleInput(e);
      }
    });

    container.addEventListener("keydown", (e) => {
      if (famState.subPage === "avatar" && window.TruongNhaAvatar && typeof window.TruongNhaAvatar.handleKeydown === "function" && e.target.closest(".avstudio-page")) {
        window.TruongNhaAvatar.handleKeydown(e, getChild(), {
          onRerender: () => render({ keepSubPage: true })
        });
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && famState.selectedSkillIdx !== null) {
        const pm = document.getElementById("preview-modal");
        if (!pm || pm.hidden) {
          famState.selectedSkillIdx = null;
          render();
        }
      }
    });
  }

  bindContainerEvents();

  function openPanel(panelTabId) {
    if (panelTabId === "praise") {
      render();
      const praiseEl = document.getElementById("fam-praise-section");
      if (praiseEl) praiseEl.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (panelTabId) {
      famState.panelTab = panelTabId;
    }
    render();
    const panelEl = document.querySelector("#family-view .fam-panel");
    if (panelEl) panelEl.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  window.TruongNhaFamily = {
    render,
    openPanel,
    getNavState() {
      return {
        childId: famState.childId,
        defaultChildId: FDATA.children[0]?.id || "",
        subPage: famState.subPage,
        panelTab: famState.panelTab
      };
    },
    restoreNavState(nav) {
      if (!nav) return;
      if (nav.childId && FDATA.children.some((c) => c.id === nav.childId)) {
        famState.childId = nav.childId;
      }
      if (nav.subPage === "avatar" || nav.subPage === "dashboard") {
        famState.subPage = nav.subPage;
      }
      if (["objectives", "history", "skills"].includes(nav.panelTab)) {
        famState.panelTab = nav.panelTab;
      }
    },
    uiHelpers: {
      GARDEN_SVGS,
      GARDEN_CORNER_LEFT_SVG,
      GARDEN_CORNER_RIGHT_SVG,
      GARDEN_MEADOW_PATTERN_SVG,
      PRAISE_STICKERS,
      KPI_ICONS,
      BADGE_ICONS,
      renderSkillFlowerSvg,
      renderGardenRing,
      renderPctRing,
      getSubjectColor,
      getSubjectIcon,
      getSubjectTabArt
    }
  };
})();
