/* ==========================================================================
   TRƯỜNG NHÀ UI — TRÌNH PHÁT BÀI HỌC (window.TruongNhaPlayer)
   - Bài giảng / bài tương tác (HTML 16:9): phát trong khung iframe, có phím ← →
   - Bộ câu hỏi: pick · multi · tf · order · sort · match · short · cloze · open
   Nội dung nằm trong assets/lessons/ (index.js, decks/, quiz/, media/, vendor/)
   ========================================================================== */
(function () {
  "use strict";

  const BASE = "./assets/lessons/";
  const LESSONS = () => window.TN_LESSONS || {};
  let root = null;
  let current = null;
  let onCloseCb = null;
  let drawerOpen = false;
  let lightboxEl = null;
  let scratchCloser = null;
  let audioCtx = null;
  let prevRailMin = null;
  let deckCleanup = null;
  let quizCleanup = null;
  const NUDGE_PROMPTS = [
    "Ôi, mình chờ hơi lâu rồi nè… Em cần gợi ý không?",
    "Dậy học tiếp cùng mình nào! Mình ở đây cổ vũ em nè!",
    "Chưa vội đâu, em muốn nghe lại đề không?"
  ];
  function getIdleNudgeMs() {
    try {
      const qp = new URLSearchParams(window.location.search).get("nudge");
      if (qp !== null) {
        const n = Number(qp);
        if (Number.isFinite(n) && n >= 1000) return n;
      }
    } catch (_) {}
    return (typeof window.__TN_IDLE_NUDGE_MS === "number" && window.__TN_IDLE_NUDGE_MS >= 1000)
      ? window.__TN_IDLE_NUDGE_MS
      : 25000;
  }

  function renderBubbleContent(el, message, baseClass, tone, actions) {
    if (!el) return;
    const acts = Array.isArray(actions) ? actions.filter((a) => a && a.label && typeof a.onClick === "function") : [];
    el.className = baseClass + (tone ? " " + tone : "") + (acts.length ? " has-acts" : "");
    el.innerHTML = `<div class="tnp-bub-msg">${replaceAppleEmoji(esc(message))}</div>`;
    if (acts.length) {
      const row = document.createElement("div");
      row.className = "tnp-bub-acts";
      acts.forEach((a) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `tnp-bub-btn ${a.kind === "pri" ? "is-pri" : "is-sec"}`;
        btn.textContent = a.label;
        btn.addEventListener("pointerdown", (ev) => ev.stopPropagation());
        btn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          a.onClick();
        });
        row.appendChild(btn);
      });
      el.appendChild(row);
    }
  }
  let deckPopCloser = null;
  let pseudoFs = false;
  let fsFootHover = false;
  let fsAutoReveal = false;
  let fsHideDeadline = 0;
  let fsPausedRemaining = 0;
  let fsHideTimer = null;
  let fsPendingTimer = null;
  let deckHasOpenPop = null;
  let onFsChangeCb = null;

  const SOLAR = window.TRUONGNHA_ICONS || {};
  const sizeSolar = (svg, px) =>
    svg ? svg.replace("<svg ", `<svg width="${px}" height="${px}" `) : "";

  const TB_ICONS = {
    flame: `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><defs><linearGradient id="tnpFlameG" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#EA580C"/><stop offset="55%" stop-color="#F97316"/><stop offset="100%" stop-color="#FACC15"/></linearGradient></defs><path fill="url(#tnpFlameG)" d="M12.6 2.2c.2 2.4-1.2 4.1-2.4 5.5-.8.9-1.5 1.7-1.6 2.9-.7-.5-1.2-1.4-1.3-2.4-1.6 1.6-2.5 3.7-2.5 5.8 0 4 3.2 7.2 7.2 7.2s7.2-3.2 7.2-7.2c0-3.2-1.7-5.8-3.6-7.8-.7-.7-1.5-1.7-1.8-2.8-.1-.4-.5-.9-1.2-1.2z"/><path fill="#FEF08A" d="M12 19.6c-1.9 0-3.4-1.5-3.4-3.4 0-1.3.7-2.4 1.6-3.3.3.9.9 1.6 1.7 1.8-.1-1 .3-2.1 1-2.9 1.2 1.1 2.5 2.6 2.5 4.4 0 1.9-1.5 3.4-3.4 3.4z"/></svg>`,
    grid: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><rect x="3" y="3" width="8.2" height="8.2" rx="2.6"/><rect x="12.8" y="3" width="8.2" height="8.2" rx="2.6" opacity=".42"/><rect x="3" y="12.8" width="8.2" height="8.2" rx="2.6" opacity=".42"/><rect x="12.8" y="12.8" width="8.2" height="8.2" rx="2.6"/></svg>`,
    zoomOut: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><circle cx="10.8" cy="10.8" r="8" opacity=".42"/><path d="M7.6 10.8a1 1 0 0 1 1-1h4.4a1 1 0 1 1 0 2H8.6a1 1 0 0 1-1-1Z"/><path d="M16.1 16.1a1.1 1.1 0 0 1 1.56 0l3.2 3.2a1.1 1.1 0 0 1-1.56 1.56l-3.2-3.2a1.1 1.1 0 0 1 0-1.56Z"/></svg>`,
    zoomIn: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><circle cx="10.8" cy="10.8" r="8" opacity=".42"/><path d="M10.8 7.6a1 1 0 0 1 1 1v1.2H13a1 1 0 1 1 0 2h-1.2V13a1 1 0 1 1-2 0v-1.2H8.6a1 1 0 1 1 0-2h1.2V8.6a1 1 0 0 1 1-1Z"/><path d="M16.1 16.1a1.1 1.1 0 0 1 1.56 0l3.2 3.2a1.1 1.1 0 0 1-1.56 1.56l-3.2-3.2a1.1 1.1 0 0 1 0-1.56Z"/></svg>`,
    pen: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M14.7 4.4a2.8 2.8 0 0 1 3.96 0l.94.94a2.8 2.8 0 0 1 0 3.96L17.9 11l-4.9-4.9 1.7-1.7Z" opacity=".42"/><path d="m13 6.1 4.9 4.9-8.1 8.1a3 3 0 0 1-1.35.78l-3.9 1.05a1.1 1.1 0 0 1-1.34-1.34l1.05-3.9a3 3 0 0 1 .78-1.35L13 6.1Z"/></svg>`,
    board: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><rect x="2.5" y="3.5" width="19" height="13" rx="3.2" opacity=".42"/><path d="M11 16.5h2v3h3a1 1 0 1 1 0 2H8a1 1 0 1 1 0-2h3v-3Z"/></svg>`,
    soundOn: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M3 10.2A2.2 2.2 0 0 1 5.2 8h2.5l4.4-3.7a1.3 1.3 0 0 1 2.14 1v13.4a1.3 1.3 0 0 1-2.14 1L7.7 16H5.2A2.2 2.2 0 0 1 3 13.8v-3.6Z"/><path d="M16.9 7.8a1 1 0 0 1 1.4.08 6.4 6.4 0 0 1 0 8.24 1 1 0 0 1-1.56-1.26 4.4 4.4 0 0 0 0-5.72 1 1 0 0 1 .16-1.34Z" opacity=".48"/><path d="M19.6 5.2a1 1 0 0 1 1.4.12 10.2 10.2 0 0 1 0 13.36 1 1 0 0 1-1.54-1.28 8.2 8.2 0 0 0 0-10.8 1 1 0 0 1 .14-1.4Z" opacity=".36"/></svg>`,
    soundOff: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M3 10.2A2.2 2.2 0 0 1 5.2 8h2.5l4.4-3.7a1.3 1.3 0 0 1 2.14 1v13.4a1.3 1.3 0 0 1-2.14 1L7.7 16H5.2A2.2 2.2 0 0 1 3 13.8v-3.6Z" opacity=".45"/><path d="M16.3 8.8a1 1 0 0 1 1.4 0l1.8 1.8 1.8-1.8a1 1 0 1 1 1.4 1.4L20.9 12l1.8 1.8a1 1 0 0 1-1.4 1.4l-1.8-1.8-1.8 1.8a1 1 0 0 1-1.4-1.4l1.8-1.8-1.8-1.8a1 1 0 0 1 0-1.4Z"/></svg>`,
    fsEnter: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2.8" opacity=".38"/><path d="M3.5 9.5a1.1 1.1 0 0 1-1.1-1.1V5.6A3.2 3.2 0 0 1 5.6 2.4h2.8a1.1 1.1 0 1 1 0 2.2H5.6a1 1 0 0 0-1 1v2.8a1.1 1.1 0 0 1-1.1 1.1Zm17 0a1.1 1.1 0 0 1-1.1-1.1V5.6a1 1 0 0 0-1-1h-2.8a1.1 1.1 0 1 1 0-2.2h2.8a3.2 3.2 0 0 1 3.2 3.2v2.8a1.1 1.1 0 0 1-1.1 1.1Zm-12.1 12.1H5.6a3.2 3.2 0 0 1-3.2-3.2v-2.8a1.1 1.1 0 1 1 2.2 0v2.8a1 1 0 0 0 1 1h2.8a1.1 1.1 0 1 1 0 2.2Zm10 0h-2.8a1.1 1.1 0 1 1 0-2.2h2.8a1 1 0 0 0 1-1v-2.8a1.1 1.1 0 1 1 2.2 0v2.8a3.2 3.2 0 0 1-3.2 3.2Z"/></svg>`,
    fsExit: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><rect x="8.2" y="8.2" width="7.6" height="7.6" rx="2.1" opacity=".38"/><path d="M8.6 9.7H5.4a1.1 1.1 0 1 1 0-2.2h2.1V5.4a1.1 1.1 0 1 1 2.2 0v3.2a1.1 1.1 0 0 1-1.1 1.1Zm10 0h-3.2a1.1 1.1 0 0 1-1.1-1.1V5.4a1.1 1.1 0 1 1 2.2 0v2.1h2.1a1.1 1.1 0 1 1 0 2.2Zm-10 10a1.1 1.1 0 0 1-1.1-1.1v-2.1H5.4a1.1 1.1 0 1 1 0-2.2h3.2a1.1 1.1 0 0 1 1.1 1.1v3.2a1.1 1.1 0 0 1-1.1 1.1Zm6.8 0a1.1 1.1 0 0 1-1.1-1.1v-3.2a1.1 1.1 0 0 1 1.1-1.1h3.2a1.1 1.1 0 1 1 0 2.2h-2.1v2.1a1.1 1.1 0 0 1-1.1 1.1Z"/></svg>`,
    arrowLeft: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M10.5 6.5 5 12l5.5 5.5"/></svg>`,
    arrowRight: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13.5 6.5 19 12l-5.5 5.5"/></svg>`,
    close: `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" aria-hidden="true"><path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5"/></svg>`,
    check: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.8 12.6 4.6 4.6L19.2 6.8"/></svg>`,
    pencil: `<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M14.7 4.4a2.8 2.8 0 0 1 3.96 0l.94.94a2.8 2.8 0 0 1 0 3.96L17.9 11l-4.9-4.9 1.7-1.7Z" opacity=".45"/><path d="m13 6.1 4.9 4.9-8.1 8.1a3 3 0 0 1-1.35.78l-3.9 1.05a1.1 1.1 0 0 1-1.34-1.34l1.05-3.9a3 3 0 0 1 .78-1.35L13 6.1Z"/></svg>`,
    send: `<svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true"><path d="M20.7 3.3a1.4 1.4 0 0 1 .34 1.42l-4.9 15.6a1.4 1.4 0 0 1-2.62.12l-2.65-6.12 9.83-11.02Z"/><path d="M20.7 3.3 10.87 14.32l-6.12-2.65a1.4 1.4 0 0 1 .12-2.62l14.41-5.41a1.4 1.4 0 0 1 1.42-.34Z" opacity=".45"/></svg>`,
    rotate: `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.6 12a7.4 7.4 0 1 0 2.2-5.2L4.2 9.3"/><path d="M4.2 4.6v4.7h4.7"/></svg>`,
    bookOpen: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M12 5.4c2.1-1.3 4.8-1.9 7.8-1.2 1 .2 1.7 1.1 1.7 2.1v11.9c0 1.2-1.1 2.1-2.3 1.9-2.7-.5-5.1 0-7.2 1.3V5.4Z" opacity=".45"/><path d="M12 5.4C9.9 4.1 7.2 3.5 4.2 4.2 3.2 4.4 2.5 5.3 2.5 6.3v11.9c0 1.2 1.1 2.1 2.3 1.9 2.7-.5 5.1 0 7.2 1.3V5.4Z"/></svg>`,
    bulb: sizeSolar(SOLAR.guide, 22) || `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M12 2.2a7.2 7.2 0 0 0-4.2 13c.7.5 1.1 1.3 1.2 2.1h6c.1-.8.5-1.6 1.2-2.1A7.2 7.2 0 0 0 12 2.2Z" opacity=".45"/><path d="M9.4 18.8h5.2a1 1 0 0 1 0 2h-.6a2 2 0 0 1-4 0h-.6a1 1 0 1 1 0-2Z"/></svg>`,
    rocket: `<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M9.5 11.4 5.2 12.6a1.4 1.4 0 0 0-.84.66L3 15.8a1 1 0 0 0 1.1 1.44l3.56-.74L9.5 11.4Zm3.1 3.1-5.1 1.84-.74 3.56a1 1 0 0 0 1.44 1.1l2.54-1.36a1.4 1.4 0 0 0 .66-.84l1.2-4.3Z" opacity=".44"/><path d="M13.6 15.4 8.6 10.4c2.8-5 7.4-7.6 11.6-7.8.5 0 .9.4.9.9-.2 4.2-2.8 8.8-7.5 11.9Zm2.3-7.6a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Z"/></svg>`,
    clock: sizeSolar(SOLAR.clock, 22) || `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><circle cx="12" cy="12" r="9.6" opacity=".42"/><path d="M12 6.8a1 1 0 0 1 1 1v3.8l2.7 1.6a1 1 0 1 1-1 1.74l-3.2-1.9a1 1 0 0 1-.5-.86V7.8a1 1 0 0 1 1-1Z"/></svg>`,
    spark: `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 2.5c.6 4.7 3.8 7.9 8.5 8.5-4.7.6-7.9 3.8-8.5 8.5-.6-4.7-3.8-7.9-8.5-8.5 4.7-.6 7.9-3.8 8.5-8.5z"/></svg>`,
    link: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13.5a4.5 4.5 0 0 0 6.4 0l2.4-2.4a4.5 4.5 0 0 0-6.4-6.4L11 6.1" /><path d="M14 10.5a4.5 4.5 0 0 0-6.4 0l-2.4 2.4a4.5 4.5 0 0 0 6.4 6.4L13 17.9"/></svg>`,
    listCheck: `<svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true"><rect x="3" y="3.5" width="18" height="17" rx="4" opacity=".42"/><path d="M10.4 8.3a1 1 0 0 1 1-1H17a1 1 0 1 1 0 2h-5.6a1 1 0 0 1-1-1Zm0 6.4a1 1 0 0 1 1-1H17a1 1 0 1 1 0 2h-5.6a1 1 0 0 1-1-1Zm-3.6-4.9a1 1 0 0 1 1.4 0l.8.8 1.5-1.5a1 1 0 1 1 1.4 1.4l-2.2 2.2a1 1 0 0 1-1.4 0l-1.5-1.5a1 1 0 0 1 0-1.4Z"/></svg>`,
    layers: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="m2.9 12.7 8.4 4.7a1.4 1.4 0 0 0 1.4 0l8.4-4.7a1 1 0 0 0 0-1.74l-1.2-.68-7.2 4a1.4 1.4 0 0 1-1.4 0l-7.2-4-1.2.68a1 1 0 0 0 0 1.74Zm0 4.2 8.4 4.7a1.4 1.4 0 0 0 1.4 0l8.4-4.7a1 1 0 0 0 0-1.74l-1.2-.68-7.2 4a1.4 1.4 0 0 1-1.4 0l-7.2-4-1.2.68a1 1 0 0 0 0 1.74Z" opacity=".45"/><path d="M11.3 2.6 2.9 7.3a1 1 0 0 0 0 1.74l8.4 4.7a1.4 1.4 0 0 0 1.4 0l8.4-4.7a1 1 0 0 0 0-1.74l-8.4-4.7a1.4 1.4 0 0 0-1.4 0Z"/></svg>`,
    sortAsc: `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h6M4 12h10M4 17h14"/><path d="m17 6 3-2.5V16"/></svg>`,
    typeBox: `<svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true"><rect x="2.6" y="4.6" width="18.8" height="14.8" rx="3.8" opacity=".42"/><path d="M7.5 9.2a1.1 1.1 0 0 1 1.1-1.1h6.8a1.1 1.1 0 1 1 0 2.2h-2.3v5.2a1.1 1.1 0 1 1-2.2 0v-5.2H8.6a1.1 1.1 0 0 1-1.1-1.1Z"/></svg>`,
    trophy: `<svg viewBox="0 0 24 24" width="44" height="44" fill="currentColor" aria-hidden="true"><path d="M6.6 5.2H4.5A2.5 2.5 0 0 0 2 7.7v.6a4 4 0 0 0 4 4h1.1l-.5-7.1Zm10.8 0h2.1A2.5 2.5 0 0 1 22 7.7v.6a4 4 0 0 1-4 4h-1.1l.5-7.1ZM11 14.8h2v4.1h3a1.1 1.1 0 1 1 0 2.2H8a1.1 1.1 0 1 1 0-2.2h3v-4.1Z" opacity=".45"/><path d="M6.5 4.2A1.7 1.7 0 0 1 8.2 2.5h7.6a1.7 1.7 0 0 1 1.7 1.7v5.3a5.5 5.5 0 0 1-11 0V4.2Z"/></svg>`,
    starFill: `<svg viewBox="0 0 24 24" width="32" height="32" fill="#FBBF24" stroke="#D97706" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="m12 2.8 2.8 5.7 6.3.9-4.55 4.4 1.07 6.26L12 17.1l-5.62 2.96 1.07-6.26L2.9 9.4l6.3-.9L12 2.8z"/></svg>`,
    starEmpty: `<svg viewBox="0 0 24 24" width="32" height="32" fill="#E2E8F0" stroke="#CBD5E1" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="m12 2.8 2.8 5.7 6.3.9-4.55 4.4 1.07 6.26L12 17.1l-5.62 2.96 1.07-6.26L2.9 9.4l6.3-.9L12 2.8z"/></svg>`,
    play: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M7.2 5.2c0-1.45 1.58-2.34 2.82-1.6l10.2 6.08a1.86 1.86 0 0 1 0 3.2L10.02 19a1.86 1.86 0 0 1-2.82-1.6V5.2Z"/></svg>`,
    pause: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><rect x="5.5" y="4.2" width="5" height="15.6" rx="2"/><rect x="13.5" y="4.2" width="5" height="15.6" rx="2" opacity=".48"/></svg>`,
    laser: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><circle cx="12" cy="12" r="8.8" opacity=".32"/><circle cx="12" cy="12" r="4"/></svg>`,
    eraser: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M13.2 4.2a2.6 2.6 0 0 1 3.68 0l3.92 3.92a2.6 2.6 0 0 1 0 3.68L14.5 18.1l-7.6-7.6 6.3-6.3Z" opacity=".45"/><path d="M6.9 10.5 14.5 18.1l-1.9 1.9h7.8a1.1 1.1 0 1 1 0 2.2H9.3a2.6 2.6 0 0 1-1.84-.76l-4.26-4.26a2.6 2.6 0 0 1 0-3.68l3.7-3Z"/></svg>`,
    notes: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><rect x="4" y="2.8" width="16" height="18.4" rx="3.4" opacity=".42"/><path d="M8.5 7.6a1 1 0 0 1 1-1h5a1 1 0 1 1 0 2h-5a1 1 0 0 1-1-1Zm0 4.4a1 1 0 0 1 1-1h5a1 1 0 1 1 0 2h-5a1 1 0 0 1-1-1Zm0 4.4a1 1 0 0 1 1-1h3a1 1 0 1 1 0 2h-3a1 1 0 0 1-1-1Z"/></svg>`,
    companion: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><ellipse cx="6.2" cy="9.6" rx="2.1" ry="2.7" transform="rotate(-18 6.2 9.6)" opacity=".62"/><ellipse cx="9.9" cy="6.6" rx="2.1" ry="2.8" transform="rotate(-6 9.9 6.6)" opacity=".62"/><ellipse cx="14.1" cy="6.6" rx="2.1" ry="2.8" transform="rotate(6 14.1 6.6)" opacity=".62"/><ellipse cx="17.8" cy="9.6" rx="2.1" ry="2.7" transform="rotate(18 17.8 9.6)" opacity=".62"/><path d="M12 11.4c-3.1 0-5.8 2.45-6.1 5.15-.22 1.95 1.25 3.35 3.15 3.35 1.15 0 2.02-.48 2.95-.48s1.8.48 2.95.48c1.9 0 3.37-1.4 3.15-3.35-.3-2.7-3-5.15-6.1-5.15Z"/></svg>`,
    trophySm: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M6.6 5.2H4.5A2.5 2.5 0 0 0 2 7.7v.6a4 4 0 0 0 4 4h1.1l-.5-7.1Zm10.8 0h2.1A2.5 2.5 0 0 1 22 7.7v.6a4 4 0 0 1-4 4h-1.1l.5-7.1ZM11 14.8h2v4.1h3a1.1 1.1 0 1 1 0 2.2H8a1.1 1.1 0 1 1 0-2.2h3v-4.1Z" opacity=".45"/><path d="M6.5 4.2A1.7 1.7 0 0 1 8.2 2.5h7.6a1.7 1.7 0 0 1 1.7 1.7v5.3a5.5 5.5 0 0 1-11 0V4.2Z"/></svg>`,
    captions: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M5.4 3.6h13.2A3.4 3.4 0 0 1 22 7v8.2a3.4 3.4 0 0 1-3.4 3.4h-6.4l-4.2 3.1a1 1 0 0 1-1.6-.8v-2.3h-1A3.4 3.4 0 0 1 2 15.2V7a3.4 3.4 0 0 1 3.4-3.4Z" opacity=".42"/><path d="M6.8 9.2a1 1 0 0 1 1-1h8.4a1 1 0 1 1 0 2H7.8a1 1 0 0 1-1-1Zm0 4a1 1 0 0 1 1-1h5.2a1 1 0 1 1 0 2H7.8a1 1 0 0 1-1-1Z"/></svg>`,
    flag: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M6 3.5a1 1 0 0 1 1 1v16a1 1 0 1 1-2 0v-16a1 1 0 0 1 1-1Z"/><path d="M7 4.2c2.8-1.4 5.2-.3 7.5.7 1.8.8 3.6 1 5.5-.1V13c-1.9 1.1-3.7.9-5.5.1-2.3-1-4.7-2.1-7.5-.7V4.2Z" opacity=".48"/></svg>`,
    moreHoriz: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><circle cx="5.6" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="18.4" cy="12" r="2.2"/></svg>`,
    chevLeft: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14.8 18-6-6 6-6"/></svg>`,
    chevRight: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9.2 18 6-6-6-6"/></svg>`,
    keyboard: `<svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true"><rect x="2.2" y="5.5" width="19.6" height="13" rx="3.2" opacity=".42"/><circle cx="6.8" cy="10" r="1.2"/><circle cx="10.3" cy="10" r="1.2"/><circle cx="13.7" cy="10" r="1.2"/><circle cx="17.2" cy="10" r="1.2"/><rect x="7" y="13.3" width="10" height="2.2" rx="1.1"/></svg>`,
    bolt: `<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M13.6 2.2 4.6 13.4h6.3l-1.3 8.4 9.8-11.6h-6.3l.5-8Z"/></svg>`,
    target: sizeSolar(SOLAR.target, 24) || `<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="12" r="9.6" opacity=".42"/><circle cx="12" cy="12" r="5" opacity=".48"/><circle cx="12" cy="12" r="2.2"/></svg>`,
    flameBig: `<svg viewBox="0 0 64 64" width="76" height="76" aria-hidden="true"><defs><linearGradient id="tnpFlameBigG" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#EA580C"/><stop offset="52%" stop-color="#FF9600"/><stop offset="100%" stop-color="#FDE047"/></linearGradient><linearGradient id="tnpFlameCoreG" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#FEFCE8"/></linearGradient></defs><path fill="url(#tnpFlameBigG)" d="M33.5 5.2c.6 6.8-3.4 11.4-6.8 15.2-2.2 2.5-4.1 4.8-4.4 8.2-2-1.4-3.3-3.9-3.6-6.7-4.5 4.4-7 10.4-7 16.3C11.7 49.4 20.8 58.5 32 58.5S52.3 49.4 52.3 38.2c0-9-4.8-16.3-10.1-21.9-2-2-4.2-4.8-5.1-7.8-.3-1.1-1.4-2.5-3.6-3.3z"/><path fill="url(#tnpFlameCoreG)" d="M32 53.8c-5.4 0-9.6-4.2-9.6-9.6 0-3.7 2-6.8 4.5-9.3.8 2.5 2.5 4.5 4.8 5.1-.3-2.8.8-5.9 2.8-8.2 3.4 3.1 7.1 7.3 7.1 12.4 0 5.4-4.2 9.6-9.6 9.6z"/></svg>`,
    comboBolt: `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><defs><linearGradient id="tnpBoltG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FDE047"/><stop offset="55%" stop-color="#F59E0B"/><stop offset="100%" stop-color="#4F46E5"/></linearGradient></defs><path fill="url(#tnpBoltG)" stroke="#B45309" stroke-width="0.9" stroke-linejoin="round" d="M13.4 2.2 4.8 13.4h5.9l-1.1 8.4 9.6-11.8h-6.1l.3-7.8Z"/></svg>`,
    comboBoltBig: `<svg viewBox="0 0 64 64" width="76" height="76" aria-hidden="true"><defs><linearGradient id="tnpBoltBigG" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0%" stop-color="#FEF08A"/><stop offset="48%" stop-color="#FBBF24"/><stop offset="100%" stop-color="#4F46E5"/></linearGradient></defs><path fill="url(#tnpBoltBigG)" stroke="#FFFFFF" stroke-width="2.6" stroke-linejoin="round" d="M36.5 5 13 35.5h15.6L25 59l26-31.5H35.5L36.5 5Z"/><path fill="#FFFFFF" d="M49 11l1.8 4.6L55.5 17l-4.7 1.4L49 23l-1.8-4.6L42.5 17l4.7-1.4L49 11Z"/><path fill="#FDE047" d="M14 44l1.3 3.4 3.4 1.1-3.4 1.1L14 53l-1.3-3.4-3.4-1.1 3.4-1.1L14 44Z"/></svg>`
  };

  const COMBO_MILESTONES = [
    { count: 3, bonus: 1, praise: "Tuyệt đỉnh! Đúng liên tiếp 3 câu (+1 sao thưởng)!", sub: "Giữ vững phong độ em nhé!" },
    { count: 5, bonus: 2, praise: "Xuất sắc quá! Đúng liên tiếp 5 câu (+2 sao thưởng)!", sub: "Tốc độ ấn tượng lắm luôn!" },
    { count: 10, bonus: 3, praise: "Siêu đẳng! Đúng liên tiếp 10 câu (+3 sao thưởng)!", sub: "Em đang bất bại rồi đấy!" }
  ];
  function getComboMilestone(count) {
    return COMBO_MILESTONES.find((m) => m.count === count) || null;
  }

  const MATCH_PALETTE = ["#2563EB", "#7C3AED", "#EA580C", "#059669", "#DB2777", "#0891B2"];

  function setIntroRail(active) {
    if (!root) return;
    if (active) {
      root.classList.add("tnp--intro");
      document.body.classList.add("tnp-has-rail");
      if (prevRailMin === null) {
        if (window.TruongNhaApp && typeof window.TruongNhaApp.isRailMin === "function") {
          prevRailMin = window.TruongNhaApp.isRailMin();
        } else {
          prevRailMin = document.body.classList.contains("rail-min");
        }
      }
      if (window.TruongNhaApp && typeof window.TruongNhaApp.setRailMin === "function") {
        window.TruongNhaApp.setRailMin(true);
      } else {
        document.body.classList.add("rail-min");
      }
    } else {
      root.classList.remove("tnp--intro");
      document.body.classList.remove("tnp-has-rail");
    }
  }

  function playTone(kind, streakStep) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      const now = audioCtx.currentTime;
      const step = Number(streakStep) || 1;
      const notes =
        kind === "ok"
          ? step >= 2
            ? [[587.33, 0, 0.11, 0.095], [739.99, 0.07, 0.12, 0.1], [880.0, 0.15, 0.24, 0.115]]
            : [[523.25, 0, 0.11, 0.095], [659.25, 0.07, 0.12, 0.1], [783.99, 0.15, 0.24, 0.115]]
          : kind === "streak"
          ? [[523.25, 0, 0.1, 0.1], [659.25, 0.08, 0.1, 0.1], [783.99, 0.16, 0.12, 0.11], [1046.5, 0.25, 0.3, 0.12]]
          : kind === "win"
          ? [[523.25, 0, 0.12, 0.1], [659.25, 0.1, 0.12, 0.1], [783.99, 0.2, 0.14, 0.11], [1046.5, 0.32, 0.28, 0.12]]
          : [[260, 0, 0.13, 0.08], [210, 0.1, 0.18, 0.08]];
      notes.forEach(([freq, offset, dur, peak]) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = kind === "bad" ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, now + offset);
        gain.gain.setValueAtTime(0.0001, now + offset);
        gain.gain.exponentialRampToValueAtTime(peak || 0.1, now + offset + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + dur + 0.02);
        if (kind === "ok" && offset > 0.1) {
          const ov = audioCtx.createOscillator();
          const ovg = audioCtx.createGain();
          ov.type = "triangle";
          ov.frequency.setValueAtTime(freq * 2, now + offset);
          ovg.gain.setValueAtTime(0.0001, now + offset);
          ovg.gain.exponentialRampToValueAtTime(0.028, now + offset + 0.015);
          ovg.gain.exponentialRampToValueAtTime(0.0001, now + offset + dur * 0.85);
          ov.connect(ovg);
          ovg.connect(audioCtx.destination);
          ov.start(now + offset);
          ov.stop(now + offset + dur);
        }
      });
    } catch (_) {}
  }

  let activeResultMaster = null;
  let activeResultNodes = [];

  function stopResultSound() {
    const master = activeResultMaster;
    const nodes = activeResultNodes;
    activeResultMaster = null;
    activeResultNodes = [];
    if (!master && !nodes.length) return;
    try {
      if (audioCtx && master && master.gain) {
        const now = audioCtx.currentTime;
        const cur = Math.max(0.0001, master.gain.value || 1);
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(cur, now);
        master.gain.linearRampToValueAtTime(0.0001, now + 0.06);
        nodes.forEach((n) => {
          try { n.stop(now + 0.07); } catch (_) {}
        });
      } else {
        nodes.forEach((n) => {
          try { n.stop(); } catch (_) {}
        });
      }
    } catch (_) {}
  }

  function playResultSound(tier) {
    const validTier = ["perfect", "great", "good", "encourage", "retry"].includes(tier) ? tier : "good";
    stopResultSound();
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return validTier;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      const now = audioCtx.currentTime;
      const master = audioCtx.createGain();
      master.gain.setValueAtTime(1, now);
      master.connect(audioCtx.destination);
      const nodes = [];
      activeResultMaster = master;
      activeResultNodes = nodes;

      const tone = (freq, offset, dur, peak, type = "sine", harmonic = 0) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const safePeak = Math.max(0.001, peak || 0.09);
        const start = now + offset;
        const end = start + Math.max(0.05, dur);
        osc.type = type;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(safePeak, start + 0.014);
        gain.gain.exponentialRampToValueAtTime(0.0001, end);
        osc.connect(gain);
        gain.connect(master);
        osc.start(start);
        osc.stop(end + 0.02);
        nodes.push(osc);
        if (harmonic > 0) {
          const ov = audioCtx.createOscillator();
          const ovg = audioCtx.createGain();
          ov.type = "triangle";
          ov.frequency.setValueAtTime(freq * 2, start);
          ovg.gain.setValueAtTime(0.0001, start);
          ovg.gain.exponentialRampToValueAtTime(Math.max(0.0005, safePeak * harmonic), start + 0.014);
          ovg.gain.exponentialRampToValueAtTime(0.0001, Math.max(start + 0.04, start + dur * 0.85));
          ov.connect(ovg);
          ovg.connect(master);
          ov.start(start);
          ov.stop(end + 0.02);
          nodes.push(ov);
        }
      };

      const chord = (freqs, offset, dur, peak, type = "triangle") => {
        freqs.forEach((f, idx) => {
          tone(f, offset + idx * 0.012, dur, peak, type, 0);
        });
      };

      if (validTier === "perfect") {
        // Grand Victory Fanfare + Star Sparkle Shimmer (~1.4s)
        tone(523.25, 0.04, 0.16, 0.095, "triangle", 0.2);
        tone(659.25, 0.14, 0.16, 0.1, "triangle", 0.2);
        tone(783.99, 0.24, 0.18, 0.105, "triangle", 0.22);
        tone(1046.5, 0.36, 0.24, 0.115, "sine", 0.24);
        tone(783.99, 0.48, 0.14, 0.09, "triangle", 0.18);
        tone(1046.5, 0.60, 0.58, 0.12, "sine", 0.25);
        chord([523.25, 659.25, 783.99], 0.60, 0.62, 0.048, "triangle");
        tone(1318.51, 0.74, 0.28, 0.045, "sine", 0);
        tone(1567.98, 0.85, 0.3, 0.045, "sine", 0);
        tone(2093.0, 0.97, 0.32, 0.045, "sine", 0);
      } else if (validTier === "great") {
        // Bright Celebratory Chime Fanfare (~1.1s)
        tone(523.25, 0.04, 0.15, 0.09, "triangle", 0.18);
        tone(587.33, 0.14, 0.15, 0.092, "triangle", 0.18);
        tone(659.25, 0.24, 0.16, 0.098, "triangle", 0.2);
        tone(783.99, 0.36, 0.18, 0.105, "sine", 0.2);
        tone(1046.5, 0.48, 0.52, 0.115, "sine", 0.22);
        chord([523.25, 659.25, 783.99], 0.48, 0.52, 0.044, "triangle");
      } else if (validTier === "good") {
        // Upbeat Positive Achievement Jingle (~0.9s)
        tone(392.0, 0.04, 0.16, 0.09, "sine", 0.16);
        tone(493.88, 0.16, 0.16, 0.095, "sine", 0.16);
        tone(587.33, 0.28, 0.18, 0.1, "sine", 0.18);
        tone(783.99, 0.42, 0.42, 0.108, "sine", 0.18);
        tone(493.88, 0.42, 0.4, 0.05, "triangle", 0);
      } else if (validTier === "encourage") {
        // Warm Hopeful Encouraging Cadence (~0.92s)
        tone(329.63, 0.04, 0.18, 0.072, "sine", 0.12);
        tone(392.0, 0.18, 0.18, 0.075, "sine", 0.12);
        tone(440.0, 0.32, 0.18, 0.078, "sine", 0.12);
        tone(392.0, 0.46, 0.18, 0.07, "sine", 0.1);
        tone(493.88, 0.58, 0.34, 0.075, "sine", 0.14);
        tone(329.63, 0.58, 0.34, 0.036, "triangle", 0);
      } else {
        // Soft Sympathetic Gentle "Try Again" Cue (~0.92s)
        tone(329.63, 0.04, 0.22, 0.072, "sine", 0);
        tone(293.66, 0.24, 0.24, 0.068, "sine", 0);
        tone(261.63, 0.46, 0.44, 0.07, "sine", 0);
        tone(196.0, 0.46, 0.44, 0.045, "sine", 0);
      }

      const cleanupDelay = validTier === "perfect" ? 1500 : validTier === "great" ? 1200 : 1050;
      setTimeout(() => {
        if (activeResultMaster === master) {
          activeResultMaster = null;
          activeResultNodes = [];
        }
      }, cleanupDelay);
    } catch (_) {}
    return validTier;
  }

  function clearCorrectFx(stageEl) {
    if (!stageEl) return;
    if (stageEl._tnpOkFxTimer) {
      clearTimeout(stageEl._tnpOkFxTimer);
      stageEl._tnpOkFxTimer = null;
    }
    stageEl.querySelectorAll(".tnp-ok-fx").forEach((el) => el.remove());
  }

  function triggerCorrectFx(stageEl, opts) {
    if (!stageEl) return;
    const { companionEl = null, progressBarEl = null, streak = 1, compact = false } = opts || {};
    clearCorrectFx(stageEl);

    if (progressBarEl) {
      progressBarEl.classList.remove("is-shine");
      void progressBarEl.offsetWidth;
      progressBarEl.classList.add("is-shine");
      setTimeout(() => progressBarEl.classList.remove("is-shine"), 780);
    }

    const sRect = stageEl.getBoundingClientRect();
    let cx = Math.max(120, sRect.width - 116);
    let cy = Math.max(120, sRect.height - 176);
    if (companionEl && !companionEl.hidden) {
      const cRect = companionEl.getBoundingClientRect();
      if (cRect.width > 0 && cRect.height > 0 && sRect.width > 0 && sRect.height > 0) {
        cx = Math.round(cRect.left - sRect.left + cRect.width * 0.5);
        cy = Math.round(cRect.top - sRect.top + cRect.height * 0.52);
      }
    }

    const star4 = `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="currentColor" aria-hidden="true"><path d="M12 1.8l2.55 7.65L22.2 12l-7.65 2.55L12 22.2l-2.55-7.65L1.8 12l7.65-2.55Z"/></svg>`;
    const star5 = `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="currentColor" aria-hidden="true"><path d="M12 2.4l2.82 5.72 6.31.92-4.56 4.45 1.08 6.28L12 16.8l-5.65 2.97 1.08-6.28-4.56-4.45 6.31-.92Z"/></svg>`;
    const star5Btn = `<svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M12 2.4l2.82 5.72 6.31.92-4.56 4.45 1.08 6.28L12 16.8l-5.65 2.97 1.08-6.28-4.56-4.45 6.31-.92Z"/></svg>`;
    const palette = ["#FACC15", "#22C55E", "#38BDF8", "#FB7185", "#A855F7", "#FF9600", "#34D399"];

    // 28 radial 360-degree firework & starburst particles radiating from screen center
    const burstPieces = Array.from({ length: 28 }, (_, idx) => {
      const ang = ((idx / 28) * 360 + (idx % 2 === 0 ? -4 : 5)) * (Math.PI / 180);
      const radius = idx % 3 === 0 ? 310 : idx % 3 === 1 ? 235 : 165;
      const tx = Math.round(Math.cos(ang) * radius);
      const ty = Math.round(Math.sin(ang) * (radius * 0.88));
      const rot = (idx % 2 === 0 ? 1 : -1) * (150 + (idx % 4) * 55);
      const kind = idx % 4 === 0 ? "is-star5" : idx % 4 === 1 ? "is-star4" : idx % 4 === 2 ? "is-ribbon" : "is-dot";
      const col = kind === "is-star5" && idx % 8 === 0 ? "#FACC15" : palette[idx % palette.length];
      const delay = ((idx % 5) * 0.018).toFixed(3);
      const inner = kind === "is-star5" ? star5 : kind === "is-star4" ? star4 : "";
      return `<span class="tnp-ok-piece ${kind}" style="--tx:${tx}px;--ty:${ty}px;--rot:${rot}deg;--c:${col};--d:${delay}s">${inner}</span>`;
    }).join("");

    const sparks = [
      [-62, -52, "#FACC15", 0.0],
      [64, -50, "#22C55E", 0.04],
      [-68, 42, "#38BDF8", 0.03],
      [66, 40, "#FACC15", 0.06]
    ]
      .map(([sx, sy, sc, sd]) => `<span class="tnp-ok-spark" style="--sx:${sx}px;--sy:${sy}px;--sc:${sc};--sd:${sd}s">${star4}</span>`)
      .join("");

    const plusLabel = streak === 2 ? `+1 · x${streak}` : "+1";
    const fx = document.createElement("div");
    fx.className = "tnp-ok-fx";
    fx.setAttribute("aria-hidden", "true");
    fx.innerHTML = `
      <div class="tnp-ok-center">
        <span class="tnp-ok-cring"></span>
        <span class="tnp-ok-cring is-gold"></span>
        ${burstPieces}
        ${compact ? "" : `<span class="tnp-ok-plus">${star5Btn}<span>${plusLabel}</span></span>`}
      </div>
      <div class="tnp-ok-anchor" style="left:${cx}px;top:${cy}px">
        <span class="tnp-ok-ring"></span>
        ${sparks}
      </div>`;
    stageEl.appendChild(fx);
    stageEl._tnpOkFxTimer = setTimeout(() => {
      fx.remove();
      stageEl._tnpOkFxTimer = null;
    }, 1450);
  }

  function closeScratchpad() {
    if (typeof scratchCloser === "function") return scratchCloser();
    return false;
  }

  function isFullscreenActive() {
    return Boolean(document.fullscreenElement || document.webkitFullscreenElement || pseudoFs);
  }

  function clearFsHideTimer() {
    if (fsHideTimer) {
      clearTimeout(fsHideTimer);
      fsHideTimer = null;
    }
    fsHideDeadline = 0;
  }

  function scheduleFsFooterHide(delayMs) {
    clearFsHideTimer();
    if (!root || !isFullscreenActive()) return;
    return;
  }

  function pauseFsFooterTimer() {
    fsFootHover = true;
    clearFsHideTimer();
    fsPausedRemaining = 0;
  }

  function resumeFsFooterTimer() {
    fsFootHover = false;
    fsPausedRemaining = 0;
    clearFsHideTimer();
  }

  function showFsFooter() {
    if (!root || !isFullscreenActive()) return;
    clearFsHideTimer();
    root.classList.add("tnp--fs-foot");
  }

  function syncFsBtn() {
    if (!root) return;
    const active = isFullscreenActive();
    root.classList.toggle("tnp--fs", active);
    clearFsHideTimer();
    fsFootHover = false;
    fsAutoReveal = false;
    fsPausedRemaining = 0;
    root.classList.toggle("tnp--fs-foot", active);
    const label = active ? "Thoát toàn màn hình" : "Xem toàn màn hình";
    root.querySelectorAll("[data-tnp='fs']").forEach((btn) => {
      if (btn.dataset.tnpFsText === "1") {
        btn.innerHTML = `<span>${active ? "Thu nhỏ" : "Toàn màn hình"}</span>${active ? TB_ICONS.fsExit : TB_ICONS.fsEnter}`;
      } else {
        btn.innerHTML = active ? TB_ICONS.fsExit : TB_ICONS.fsEnter;
      }
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      btn.setAttribute("aria-label", label);
      btn.title = label;
    });
    if (typeof onFsChangeCb === "function") onFsChangeCb(active);
  }

  function openLightbox(contentHtml) {
    ensureRoot();
    if (!lightboxEl) {
      lightboxEl = document.createElement("div");
      lightboxEl.className = "tnp-lightbox";
      lightboxEl.hidden = true;
      lightboxEl.innerHTML = `
        <div class="tnp-lightbox-inner" role="dialog" aria-modal="true" aria-label="Phóng to hình">
          <div class="tnp-lightbox-head">
            <strong class="tnp-lightbox-title">Phóng to hình</strong>
            <button type="button" class="tnp-lightbox-close" data-tnp-lb-close="1" aria-label="Đóng">${TB_ICONS.close}</button>
          </div>
          <div class="tnp-lightbox-body" id="tnp-lightbox-body"></div>
        </div>`;
      root.appendChild(lightboxEl);
      lightboxEl.addEventListener("click", (e) => {
        if (e.target === lightboxEl || e.target.closest("[data-tnp-lb-close]")) closeLightbox();
      });
    }
    lightboxEl.querySelector("#tnp-lightbox-body").innerHTML = contentHtml;
    lightboxEl.hidden = false;
  }

  function closeLightbox() {
    if (lightboxEl && !lightboxEl.hidden) {
      lightboxEl.hidden = true;
      lightboxEl.querySelector("#tnp-lightbox-body").innerHTML = "";
      return true;
    }
    return false;
  }

  function closeDrawer() {
    const bd = root && root.querySelector("#tnp-drawer-backdrop");
    if (bd && !bd.hidden) {
      bd.hidden = true;
      drawerOpen = false;
      return true;
    }
    return false;
  }

  function esc(s) {
    return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* ---------- KaTeX nạp khi cần ---------- */
  let katexPromise = null;
  function loadKatex() {
    if (window.katex) return Promise.resolve(true);
    if (katexPromise) return katexPromise;
    katexPromise = new Promise((resolve) => {
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = BASE + "vendor/katex/katex.min.css";
      document.head.appendChild(css);
      const s = document.createElement("script");
      s.src = BASE + "vendor/katex/katex.min.js";
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
    return katexPromise;
  }

  const APPLE_EMOJI_RE = /[\u{1F000}-\u{1FAFF}\u26A0\u26A1\u2600-\u2604\u2614-\u2615\u261D\u2639-\u263B\u2660-\u2668\u267B\u267F\u2692-\u269C\u26B0-\u26FF\u2702-\u270F\u2728\u2733-\u2734\u2744\u2747\u274C\u274E\u2753-\u2755\u2757\u2763-\u2764\u2795-\u2797\u27A1\u27B0\u27BF\u2B50\u2B55\u231A-\u231B\u23E9-\u23F3\u23F8-\u23FA]\uFE0F?/gu;
  const INLINE_SVG_MAP = {
    "\u2B50": `<svg class="tnp-inline-ic" viewBox="0 0 24 24" width="16" height="16" fill="#F59E0B" stroke="#D97706" stroke-width="1.4" stroke-linejoin="round" style="display:inline-block;vertical-align:-0.16em;margin:0 1px" aria-hidden="true"><path d="m12 2.8 2.8 5.7 6.3.9-4.55 4.4 1.07 6.26L12 17.1l-5.62 2.96 1.07-6.26L2.9 9.4l6.3-.9L12 2.8z"/></svg>`,
    "\u{1F50A}": `<svg class="tnp-inline-ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-0.16em;margin:0 1px" aria-hidden="true"><path d="M4.5 9.2h3.4l4.6-3.9v13.4l-4.6-3.9H4.5a1 1 0 0 1-1-1v-3.6a1 1 0 0 1 1-1z" fill="currentColor" fill-opacity="0.2"/><path d="M16 8.8a4.6 4.6 0 0 1 0 6.4M18.8 6.2a8.2 8.2 0 0 1 0 11.6"/></svg>`,
    "\u{1F508}": `<svg class="tnp-inline-ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-0.16em;margin:0 1px" aria-hidden="true"><path d="M4.5 9.2h3.4l4.6-3.9v13.4l-4.6-3.9H4.5a1 1 0 0 1-1-1v-3.6a1 1 0 0 1 1-1z" fill="currentColor" fill-opacity="0.2"/></svg>`,
    "\u{1F4A1}": `<svg class="tnp-inline-ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#D97706" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-0.16em;margin:0 1px" aria-hidden="true"><path d="M9.1 17c-.2-1.7-1.2-2.7-2.2-3.9a6.6 6.6 0 1 1 10.2 0c-1 1.2-2 2.2-2.2 3.9z" fill="#FDE68A"/><path d="M9.2 19.8h5.6"/></svg>`,
    "\u26A0": `<svg class="tnp-inline-ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#D97706" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-0.16em;margin:0 1px" aria-hidden="true"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" fill="#FEF3C7"/><path d="M12 9v4M12 17h.01"/></svg>`,
    "\u2753": `<svg class="tnp-inline-ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#2563EB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-0.16em;margin:0 1px" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#DBEAFE"/><path d="M9.6 9.5a2.4 2.4 0 0 1 4.6.9c0 1.6-2.2 2-2.2 3.4M12 17h.01"/></svg>`,
    "\u{1F3A4}": `<svg class="tnp-inline-ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-0.16em;margin:0 1px" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" fill-opacity="0.18"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M8.5 21h7"/></svg>`,
    "\u{1F44D}": `<svg class="tnp-inline-ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#16A34A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-0.16em;margin:0 1px" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#DCFCE7"/><path d="m8.2 12.2 2.5 2.5 5.2-5.4"/></svg>`
  };
  INLINE_SVG_MAP["\u{1F31F}"] = INLINE_SVG_MAP["\u2B50"];
  INLINE_SVG_MAP["\u2728"] = INLINE_SVG_MAP["\u2B50"];
  INLINE_SVG_MAP["\u{1F509}"] = INLINE_SVG_MAP["\u{1F50A}"];
  INLINE_SVG_MAP["\u{1F399}"] = INLINE_SVG_MAP["\u{1F3A4}"];

  function replaceAppleEmoji(html) {
    if (!html || !APPLE_EMOJI_RE.test(html)) return html;
    APPLE_EMOJI_RE.lastIndex = 0;
    return html.replace(APPLE_EMOJI_RE, (m) => {
      const key = m.replace(/\uFE0F/g, "");
      return INLINE_SVG_MAP[key] || "";
    });
  }

  function fmt(text) {
    const safe = replaceAppleEmoji(esc(text));
    if (safe.indexOf("$") === -1) return safe;
    return safe.replace(/\$([^$]+)\$/g, (m, tex) => {
      const raw = tex.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim();
      if (/^[\d\s.,+\-−*/×÷=<>():;?!%]+$/.test(raw)) {
        const pretty = esc(raw.replace(/\s-\s/g, " − ").replace(/\s+/g, " "));
        return `<span class="tnp-math-inline">${pretty}</span>`;
      }
      if (!window.katex) return m;
      try {
        return window.katex.renderToString(raw, { throwOnError: false });
      } catch (_) {
        return m;
      }
    });
  }

  function norm(s) {
    return String(s ?? "").trim().toLowerCase().replace(/\s+/g, " ").replace(/[.,;:!?]+$/g, "");
  }

  function shuffle(arr) {
    const a = arr.map((v, i) => ({ v, i }));
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* ---------- Khung overlay ---------- */
  function ensureRoot() {
    if (root) return root;
    root = document.createElement("div");
    root.className = "tnp";
    root.hidden = true;
    root.innerHTML = `
      <div class="tnp-top">
        <button type="button" class="tnp-back" data-tnp="close" aria-label="Quay lại">${TB_ICONS.arrowLeft}</button>
        <button type="button" class="tnp-logo-btn" data-tnp="home" title="Về màn Tổng quan" aria-label="Về màn Tổng quan"><img class="tnp-logo" src="./assets/illustrations/logo-truongnha.png?v=2" alt="" /></button>
        <div class="tnp-titles">
          <div class="tnp-kicker" id="tnp-kicker"></div>
          <div class="tnp-title" id="tnp-title"></div>
        </div>
        <div class="tnp-top-actions" id="tnp-actions"></div>
      </div>
      <div class="tnp-body" id="tnp-body"></div>
      <div class="tnp-fs-hotspot" id="tnp-fs-hotspot" aria-hidden="true"></div>`;
    document.body.appendChild(root);
    const fsHotspot = root.querySelector("#tnp-fs-hotspot");
    if (fsHotspot) {
      fsHotspot.addEventListener("pointerenter", () => {
        if (!isFullscreenActive()) return;
        pauseFsFooterTimer();
        showFsFooter(0, false);
      });
      fsHotspot.addEventListener("pointerleave", () => {
        if (!isFullscreenActive()) return;
        resumeFsFooterTimer(320);
      });
    }
    root.addEventListener("pointermove", (e) => {
      if (!isFullscreenActive()) return;
      const inBar = e.target.closest(".tnp-bottom-bar, .tnp-df-pop, .tnp-fs-hotspot");
      if (inBar) {
        if (!fsFootHover) pauseFsFooterTimer();
        showFsFooter(0, false);
      } else if (e.clientY >= window.innerHeight - 36) {
        if (!fsAutoReveal) showFsFooter(1400, false);
      } else if (root.classList.contains("tnp--fs-foot") && e.clientY < window.innerHeight - 96) {
        if (fsFootHover) {
          resumeFsFooterTimer(fsAutoReveal ? 1500 : 260);
        } else if (!fsAutoReveal) {
          scheduleFsFooterHide(260);
        }
      }
    });
    const onFsTouchOrDown = (e) => {
      if (!isFullscreenActive()) return;
      const inBar = e.target.closest && e.target.closest(".tnp-bottom-bar, .tnp-df-pop");
      if (inBar) {
        pauseFsFooterTimer();
      } else if (fsFootHover) {
        resumeFsFooterTimer(fsAutoReveal ? 1500 : 320);
      }
    };
    root.addEventListener("pointerdown", onFsTouchOrDown, { passive: true });
    root.addEventListener("touchstart", onFsTouchOrDown, { passive: true });
    root.addEventListener("pointerleave", () => {
      if (!isFullscreenActive()) return;
      if (fsFootHover) {
        resumeFsFooterTimer(fsAutoReveal ? 1500 : 400);
      } else if (!fsAutoReveal) {
        scheduleFsFooterHide(400);
      }
    });
    root.addEventListener("click", (e) => {
      if (e.target.closest("[data-tnp='close']")) close();
      if (e.target.closest("[data-tnp='home']")) {
        close();
        window.TruongNhaApp?.goOverview?.();
      }
      if (e.target.closest("[data-tnp='fs']")) toggleFullscreen();
    });
    document.addEventListener("keydown", (e) => {
      if (!current || root.hidden) return;
      if (e.key === "Escape") {
        if (pseudoFs && !document.fullscreenElement && !document.webkitFullscreenElement) {
          pseudoFs = false;
          syncFsBtn();
          return;
        }
        if (!isFullscreenActive()) {
          if (closeLightbox()) return;
          if (typeof deckPopCloser === "function" && deckPopCloser()) return;
          if (closeDrawer()) return;
          if (closeScratchpad()) return;
          close();
        }
      }
    });
    document.addEventListener("fullscreenchange", () => {
      if (fsPendingTimer) { clearTimeout(fsPendingTimer); fsPendingTimer = null; }
      pseudoFs = false;
      syncFsBtn();
    });
    document.addEventListener("webkitfullscreenchange", () => {
      if (fsPendingTimer) { clearTimeout(fsPendingTimer); fsPendingTimer = null; }
      pseudoFs = false;
      syncFsBtn();
    });
    return root;
  }

  function clearFsPendingTimer() {
    if (fsPendingTimer) {
      clearTimeout(fsPendingTimer);
      fsPendingTimer = null;
    }
  }

  function toggleFullscreen() {
    clearFsPendingTimer();
    if (isFullscreenActive()) {
      pseudoFs = false;
      const nativeFs = document.fullscreenElement || document.webkitFullscreenElement;
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (nativeFs && exit) {
        Promise.resolve(exit.call(document)).catch(() => {}).finally(syncFsBtn);
      } else {
        syncFsBtn();
      }
      return;
    }
    const el = root || document.documentElement;
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (req) {
      fsPendingTimer = setTimeout(() => {
        fsPendingTimer = null;
        if (!document.fullscreenElement && !document.webkitFullscreenElement) {
          pseudoFs = true;
          syncFsBtn();
        }
      }, 180);
      try {
        Promise.resolve(req.call(el))
          .then(() => {
            clearFsPendingTimer();
            if (!document.fullscreenElement && !document.webkitFullscreenElement) pseudoFs = true;
            syncFsBtn();
          })
          .catch(() => {
            clearFsPendingTimer();
            pseudoFs = true;
            syncFsBtn();
          });
      } catch (_) {
        clearFsPendingTimer();
        pseudoFs = true;
        syncFsBtn();
      }
    } else {
      pseudoFs = true;
      syncFsBtn();
    }
  }

  function has(id) {
    return Boolean(LESSONS()[id]);
  }

  function findRelatedPractice(deckId) {
    const data = window.TRUONGNHA_DATA;
    if (!data || !deckId) return null;
    const lessonsMap = LESSONS();
    const scanCurricula = (curricula) => {
      if (!curricula || typeof curricula !== "object") return null;
      const groups = Object.values(curricula);
      for (let g = 0; g < groups.length; g += 1) {
        const chapters = groups[g];
        if (!Array.isArray(chapters)) continue;
        for (let ci = 0; ci < chapters.length; ci += 1) {
          const ch = chapters[ci];
          if (!ch || !Array.isArray(ch.lessons)) continue;
          for (let li = 0; li < ch.lessons.length; li += 1) {
            const lesson = ch.lessons[li];
            if (!lesson || !Array.isArray(lesson.cards)) continue;
            const hasDeck = lesson.cards.some((c) => c && c.id === deckId);
            if (!hasDeck) continue;
            const quizCard = lesson.cards.find((c) => c && c.kind === "quiz" && c.id && lessonsMap[c.id]);
            if (quizCard) {
              const qInfo = lessonsMap[quizCard.id] || {};
              return {
                id: quizCard.id,
                title: quizCard.title || qInfo.title || "Bài luyện tập",
                count: Number(quizCard.count) || Number(qInfo.n) || 0
              };
            }
          }
        }
      }
      return null;
    };
    const direct = scanCurricula(data.curricula);
    if (direct) return direct;
    if (data.catalog && typeof data.catalog === "object") {
      const books = Object.values(data.catalog);
      for (let bi = 0; bi < books.length; bi += 1) {
        const book = books[bi];
        if (!book || typeof book !== "object") continue;
        const grades = Object.values(book);
        for (let gi = 0; gi < grades.length; gi += 1) {
          const gradeObj = grades[gi];
          if (!gradeObj || typeof gradeObj !== "object") continue;
          const hit = scanCurricula(gradeObj.curricula);
          if (hit) return hit;
        }
      }
    }
    return null;
  }

  function findRelatedSlide(exerciseId) {
    const data = window.TRUONGNHA_DATA;
    if (!data || !exerciseId) return null;
    const lessonsMap = LESSONS();
    const scanCurricula = (curricula) => {
      if (!curricula || typeof curricula !== "object") return null;
      const groups = Object.values(curricula);
      for (let g = 0; g < groups.length; g += 1) {
        const chapters = groups[g];
        if (!Array.isArray(chapters)) continue;
        for (let ci = 0; ci < chapters.length; ci += 1) {
          const ch = chapters[ci];
          if (!ch || !Array.isArray(ch.lessons)) continue;
          for (let li = 0; li < ch.lessons.length; li += 1) {
            const lesson = ch.lessons[li];
            if (!lesson || !Array.isArray(lesson.cards)) continue;
            const hasEx = lesson.cards.some((c) => c && c.id === exerciseId);
            if (!hasEx) continue;
            const slideCard = lesson.cards.find((c) => c && c.kind === "slide" && c.id && lessonsMap[c.id]);
            if (slideCard) {
              const sInfo = lessonsMap[slideCard.id] || {};
              return {
                id: slideCard.id,
                title: slideCard.title || sInfo.title || "Bài giảng",
                count: Number(slideCard.count) || Number(sInfo.n) || 0
              };
            }
          }
        }
      }
      return null;
    };
    const direct = scanCurricula(data.curricula);
    if (direct) return direct;
    if (data.catalog && typeof data.catalog === "object") {
      const books = Object.values(data.catalog);
      for (let bi = 0; bi < books.length; bi += 1) {
        const book = books[bi];
        if (!book || typeof book !== "object") continue;
        const grades = Object.values(book);
        for (let gi = 0; gi < grades.length; gi += 1) {
          const gradeObj = grades[gi];
          if (!gradeObj || typeof gradeObj !== "object") continue;
          const hit = scanCurricula(gradeObj.curricula);
          if (hit) return hit;
        }
      }
    }
    return null;
  }

  function open(id, opts) {
    const info = LESSONS()[id];
    if (!info) return false;
    ensureRoot();
    if (typeof deckCleanup === "function") {
      deckCleanup();
      deckCleanup = null;
    }
    if (typeof quizCleanup === "function") {
      quizCleanup();
      quizCleanup = null;
    }
    current = { id, info };
    onCloseCb = opts && opts.onClose;
    root.hidden = false;
    document.body.classList.add("tnp-open");
    const meta = (opts && opts.context) || "";
    root.querySelector("#tnp-kicker").textContent = meta;
    root.querySelector("#tnp-title").textContent = info.title;
    const body = root.querySelector("#tnp-body");
    const actions = root.querySelector("#tnp-actions");
    body.innerHTML = "";
    actions.innerHTML = "";
    root.classList.toggle("tnp--game", info.t === "game");
    root.classList.toggle("tnp--quiz", info.t !== "deck" && info.t !== "game");
    root.classList.toggle("tnp--deck", info.t === "deck");
    if (info.t === "game") renderGame(body, actions, id, info);
    else if (info.t === "deck") renderDeck(body, actions, id, info);
    else renderQuiz(body, actions, id, info);
    if (window.TruongNhaApp && window.TruongNhaApp.setLesson) window.TruongNhaApp.setLesson(id);
    return true;
  }

  function close() {
    if (!root || root.hidden) return;
    stopResultSound();
    closeLightbox();
    closeDrawer();
    closeScratchpad();
    scratchCloser = null;
    if (typeof deckCleanup === "function") {
      deckCleanup();
      deckCleanup = null;
    }
    if (typeof quizCleanup === "function") {
      quizCleanup();
      quizCleanup = null;
    }
    setIntroRail(false);
    if (prevRailMin !== null) {
      if (window.TruongNhaApp && typeof window.TruongNhaApp.setRailMin === "function") {
        window.TruongNhaApp.setRailMin(prevRailMin);
      } else {
        document.body.classList.toggle("rail-min", prevRailMin);
      }
      prevRailMin = null;
    }
    clearFsPendingTimer();
    clearFsHideTimer();
    pseudoFs = false;
    fsFootHover = false;
    fsAutoReveal = false;
    fsPausedRemaining = 0;
    deckHasOpenPop = null;
    onFsChangeCb = null;
    root.classList.remove("tnp--board", "tnp--fs", "tnp--fs-foot", "tnp--game");
    if ((document.fullscreenElement === root || document.webkitFullscreenElement === root) && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    root.hidden = true;
    document.body.classList.remove("tnp-open");
    root.querySelector("#tnp-body").innerHTML = "";
    const actions = root.querySelector("#tnp-actions");
    if (actions) actions.innerHTML = "";
    current = null;
    if (window.TruongNhaApp && window.TruongNhaApp.setLesson) window.TruongNhaApp.setLesson(null);
    if (onCloseCb) onCloseCb();
  }

  /* ---------- Trò chơi HTML5 ---------- */
  function renderGame(body, actions, id, info) {
    if (actions) {
      actions.innerHTML = `<button type="button" class="tnp-icon-btn" data-tnp="fs" title="Toàn màn hình" aria-label="Toàn màn hình">${TB_ICONS.fsEnter}</button>`;
    }
    const url = (info && info.url) || "";
    const title = (info && info.title) || "Trò chơi ôn tập";
    body.innerHTML = `<div class="tnp-game-wrap"><iframe class="tnp-game-frame" title="${esc(title)}" src="${esc(url)}" allow="autoplay; fullscreen" allowfullscreen></iframe></div>`;
    onFsChangeCb = (isFs) => {
      const btn = actions && actions.querySelector("[data-tnp='fs']");
      if (btn) {
        btn.innerHTML = isFs ? TB_ICONS.fsExit : TB_ICONS.fsEnter;
        btn.title = isFs ? "Thoát toàn màn hình" : "Toàn màn hình";
        btn.setAttribute("aria-label", btn.title);
      }
    };
  }

  /* ---------- Bài giảng / bài tương tác ---------- */
  function renderDeck(body, actions, id, info) {
    const isInteractive = Boolean(info && info.k === "exercises");
    const slideCount = Number(info && info.n) || 12;
    const estMin = Math.max(isInteractive ? 4 : 5, Math.round(slideCount * (isInteractive ? 0.9 : 1.1)));
    const kickerText = (root && root.querySelector("#tnp-kicker")?.textContent) || "";
    const titleText = (info && info.title) || (isInteractive ? "Bài tập tương tác" : "Bài giảng");
    const displayTitle = isInteractive ? (titleText.replace(/^Bài tập:\s*/i, "").trim() || titleText) : titleText;
    const visited = new Set([0]);
    const st = {
      screen: "intro",
      i: 0,
      n: slideCount,
      left: 0,
      step: 0,
      prevStep: 0,
      prevSlide: -1,
      prevScore: "",
      deckWrongStreak: 0,
      sid: "",
      list: [],
      seen: new Set([0]),
      petOn: true,
      notesOpen: false,
      notesText: "",
      soundOn: true,
      lastCueKey: "",
      celebratedFinal: false,
      baseMood: "idle",
      wasLecturePlaying: false,
      buddyOn: null,
      buddySyncedOnce: false,
      sayText: "",
      saySpeaking: false,
      sayDone: false,
      pendingWait: "",
      forceReplayNextSay: false,
      gl: [],
      lg: { has: false, on: false, paused: false, wait: false },
      voice: false,
      vp: [],
      rp: false,
      openPop: null,
      rpSent: false,
      zoom: 1,
      laser: false,
      pen: false,
      eraser: false,
      hasInk: false,
      score: "",
      ket: false,
      ketOn: false,
      startedAt: Date.now(),
      endShown: false,
      resultsBySid: {},
      checkedSids: {},
      doneSids: {},
      xeMeta: { hasCheck: false, done: false, hasRead: false },
      streak: 0,
      bestStreak: 0,
      bonusStars: 0,
      hints: [],
      hintIdx: 0,
      hintSlideSid: "",
      hintsUsedCount: 0,
      practiceResult: null,
      lastAnswerAt: 0,
      lastAnswerOk: null
    };

    let frame = null;
    let deckFull = null;
    let deckEndEl = null;
    let deckBb = null;
    let deckResBb = null;
    let dstreakPill = null;
    let dstreakNum = null;
    let dstreakFx = null;
    let dstreakTimer = null;
    let dstreakOutTimer = null;
    let dhintBtn = null;
    let dhintCard = null;
    let deckMo = null;
    let dnavBtn = null;
    let dnavTxt = null;
    let dplayBtn = null;
    let dvpBtn = null;
    let dvpPop = null;
    let dzlbl = null;
    let dlaserBtn = null;
    let dpenBtn = null;
    let deraserBtn = null;
    let dclearBtn = null;
    let drpBtn = null;
    let drpPop = null;
    let dmoreBtn = null;
    let dmorePop = null;
    let dmNotes = null;
    let dmEraser = null;
    let dmClear = null;
    let dmPet = null;
    let dpetBtn = null;
    let dprogFill = null;
    let dnotesCard = null;
    let dnotesBody = null;
    let dcompAside = null;
    let dbubbleEl = null;
    let dstageEl = null;
    let dprevBtn = null;
    let dnextBtn = null;
    let dscorePill = null;
    let drawerBackdrop = null;
    let drawerList = null;
    let dslideSub = null;
    let rpTimer = null;
    let sayTimer = null;
    let deckIdleTimer = null;
    let deckNudged = false;
    let deckNudgeIdx = 0;
    let boundFrameWin = null;

    function clearDeckIdleTimer() {
      if (deckIdleTimer) {
        clearTimeout(deckIdleTimer);
        deckIdleTimer = null;
      }
    }

    function wakeDeckCompanion() {
      deckNudged = false;
      setDeckCompanion("excited", "Tuyệt vời! Mình cùng làm tiếp nhé!", "is-ok", false);
      armDeckIdleTimer();
    }

    function triggerReadQuestion() {
      const nf = getActiveXeIframe();
      if (nf && nf.contentWindow) {
        try { nf.contentWindow.postMessage({ type: "tn-xe-read" }, "*"); } catch (_) {}
      }
      wakeDeckCompanion();
    }

    function armDeckIdleTimer() {
      clearDeckIdleTimer();
      deckIdleTimer = setTimeout(() => {
        deckIdleTimer = null;
        if (!current || !root || root.hidden || st.screen !== "stage") return;
        if (st.saySpeaking || (st.lg.has && st.lg.on && !st.lg.paused)) return;
        if (classifySlide(st.sid, st.i, st.n) === "final") return;
        deckNudged = true;
        const pIdx = deckNudgeIdx++ % NUDGE_PROMPTS.length;
        const hasHints = isInteractive && st.hints.length > 0 && !isDeckEndSlide();
        const hasRead = Boolean(st.xeMeta && st.xeMeta.hasRead);
        let msg = NUDGE_PROMPTS[pIdx];
        let acts = [];
        if (pIdx === 0) {
          if (hasHints) {
            acts = [
              { label: "Xem gợi ý", kind: "pri", onClick: () => { deckNudged = false; if (dhintBtn) dhintBtn.click(); } },
              { label: "Tự làm tiếp", kind: "sec", onClick: wakeDeckCompanion }
            ];
          } else if (hasRead) {
            msg = "Ôi, mình chờ hơi lâu rồi nè… Em muốn nghe lại đề không?";
            acts = [
              { label: "Đọc lại đề", kind: "pri", onClick: triggerReadQuestion },
              { label: "Tiếp tục", kind: "sec", onClick: wakeDeckCompanion }
            ];
          } else {
            msg = "Ôi, mình chờ hơi lâu rồi nè… Mình học tiếp nhé!";
            acts = [{ label: "Học tiếp nào", kind: "pri", onClick: wakeDeckCompanion }];
          }
        } else if (pIdx === 1) {
          acts = [{ label: "Học tiếp nào", kind: "pri", onClick: wakeDeckCompanion }];
        } else {
          if (hasRead) {
            acts = [
              { label: "Đọc lại đề", kind: "pri", onClick: triggerReadQuestion },
              { label: "Để tự đọc", kind: "sec", onClick: wakeDeckCompanion }
            ];
          } else if (hasHints) {
            msg = "Chưa vội đâu, em cần xem gợi ý không?";
            acts = [
              { label: "Xem gợi ý", kind: "pri", onClick: () => { deckNudged = false; if (dhintBtn) dhintBtn.click(); } },
              { label: "Tự làm tiếp", kind: "sec", onClick: wakeDeckCompanion }
            ];
          } else {
            msg = "Chưa vội đâu, cùng xem lại bài nhé!";
            acts = [{ label: "Học tiếp nào", kind: "pri", onClick: wakeDeckCompanion }];
          }
        }
        setDeckCompanion("sleepy", msg, "is-hint", true, acts);
      }, getIdleNudgeMs());
    }

    function noteDeckActivity(wakeIfNudged) {
      if (deckNudged && wakeIfNudged) {
        deckNudged = false;
        applyDeckAvatar("idle", true);
      }
      if (st.screen === "stage" && !st.saySpeaking && !(st.lg.has && st.lg.on && !st.lg.paused)) {
        armDeckIdleTimer();
      }
    }

    function splitSpeechSentences(text) {
      const clean = String(text || "").replace(/\s+/g, " ").trim();
      if (!clean) return [];
      const raw = (clean.match(/[^.!?…]+[.!?…]*["”’)\]]*(?:\s+|$)/g) || [clean])
        .map((s) => s.trim())
        .filter(Boolean);
      const out = [];
      for (const s of raw) {
        if (s.length <= 85) {
          out.push(s);
          continue;
        }
        const mid = Math.floor(s.length / 2);
        let best = -1;
        let bestDist = Infinity;
        for (const sep of ["; ", ", "]) {
          let idx = s.indexOf(sep);
          while (idx !== -1) {
            const dist = Math.abs(idx - mid);
            if (idx > 14 && idx < s.length - 14 && dist < bestDist) {
              bestDist = dist;
              best = idx + 1;
            }
            idx = s.indexOf(sep, idx + 1);
          }
          if (best !== -1) break;
        }
        if (best !== -1) {
          out.push(s.slice(0, best).trim(), s.slice(best).trim());
        } else {
          out.push(s);
        }
      }
      return out.length ? out : [clean];
    }

    function preferEnglishLecture() {
      if (!Array.isArray(st.vp)) return false;
      for (const g of st.vp) {
        if (!g || !Array.isArray(g.o)) continue;
        const title = String(g.t || "").toLowerCase();
        if (!/ngôn ngữ|phụ đề/.test(title)) continue;
        const hit = g.o.find((o) => o && o.on);
        if (hit && /\|en$/i.test(String(hit.k || ""))) return true;
      }
      return false;
    }

    function getSlideLectureText() {
      if (!Array.isArray(st.gl) || !st.gl.length) return "";
      const seg = st.gl[st.step];
      if (!seg) return "";
      const vi = typeof seg.vi === "string" ? seg.vi.trim() : "";
      const en = typeof seg.en === "string" ? seg.en.trim() : "";
      return preferEnglishLecture() ? (en || vi) : (vi || en);
    }

    let lipRafId = 0;

    const LP_VISEMES = {
      closed: { open: 0.00, sx: 0.96, sy: 0.36 },
      wide:   { open: 0.64, sx: 1.16, sy: 0.52 },
      round:  { open: 0.78, sx: 0.62, sy: 0.86 },
      mid:    { open: 0.68, sx: 0.88, sy: 0.68 },
      open:   { open: 0.98, sx: 1.06, sy: 1.08 }
    };

    function classifyWordViseme(word) {
      const w = String(word || "").toLowerCase();
      const hasMid = /[ơớờởỡợưứừửữự]/.test(w);
      const hasRound = /[oóòỏõọôốồổỗộuúùủũụ]/.test(w);
      const hasOpen = /[aáàảãạăắằẳẵặâấầẩẫậ]/.test(w);
      const hasWide = /[iíìỉĩịeéèẻẽẹêếềểễệyýỳỷỹỵ]/.test(w);
      if (hasMid && !hasOpen) return "mid";
      if (hasOpen) return "open";
      if (hasRound) return "round";
      if (hasWide) return "wide";
      return "mid";
    }

    function buildSyllableTimeline(text, totalMs) {
      const tokens = String(text || "").match(/[\p{L}\p{N}]+|[,.!?;:]/gu) || [];
      const raw = [];
      let sumW = 0;
      for (let i = 0; i < tokens.length; i += 1) {
        const tk = tokens[i];
        if (/[.!?]/.test(tk)) {
          raw.push({ w: 2.2, v0: 0, v1: 0, sx0: 0.96, sx1: 0.96, sy0: 0.36, sy1: 0.36, isPause: true });
          sumW += 2.2;
        } else if (/[,;:]/.test(tk)) {
          raw.push({ w: 1.3, v0: 0, v1: 0, sx0: 0.96, sx1: 0.96, sy0: 0.36, sy1: 0.36, isPause: true });
          sumW += 1.3;
        } else {
          const vis = LP_VISEMES[classifyWordViseme(tk)];
          const w = Math.max(0.88, Math.min(1.68, 0.80 + tk.length * 0.12));
          const bilabial = /^[mbp]/i.test(tk);
          const prevIsWord = i > 0 && !/[,.!?;:]/.test(tokens[i - 1]);
          const nextIsWord = i + 1 < tokens.length && !/[,.!?;:]/.test(tokens[i + 1]);
          const prevVis = prevIsWord ? LP_VISEMES[classifyWordViseme(tokens[i - 1])] : LP_VISEMES.closed;
          const nextVis = nextIsWord ? LP_VISEMES[classifyWordViseme(tokens[i + 1])] : LP_VISEMES.closed;
          const vPeak = vis.open * (0.86 + (i % 3) * 0.08);
          if (bilabial) {
            raw.push({ w: w * 0.16, v0: 0.0, v1: 0.0, sx0: 0.96, sx1: vis.sx, sy0: 0.36, sy1: 0.36 });
            raw.push({ w: w * 0.40, v0: 0.0, v1: vPeak, sx0: vis.sx, sx1: vis.sx, sy0: 0.36, sy1: vis.sy });
            raw.push({ w: w * 0.44, v0: vPeak, v1: nextIsWord ? 0.20 : 0.0, sx0: vis.sx, sx1: (vis.sx + nextVis.sx) * 0.5, sy0: vis.sy, sy1: (vis.sy + nextVis.sy) * 0.5 });
          } else {
            const vStart = prevIsWord ? 0.20 : 0.0;
            const vEnd = nextIsWord ? 0.20 : 0.0;
            const sxStart = prevIsWord ? (prevVis.sx + vis.sx) * 0.5 : vis.sx;
            const syStart = prevIsWord ? (prevVis.sy + vis.sy) * 0.5 : 0.36;
            const sxEnd = nextIsWord ? (vis.sx + nextVis.sx) * 0.5 : vis.sx;
            const syEnd = nextIsWord ? (vis.sy + nextVis.sy) * 0.5 : 0.36;
            raw.push({ w: w * 0.50, v0: vStart, v1: vPeak, sx0: sxStart, sx1: vis.sx, sy0: syStart, sy1: vis.sy });
            raw.push({ w: w * 0.50, v0: vPeak, v1: vEnd, sx0: vis.sx, sx1: sxEnd, sy0: vis.sy, sy1: syEnd });
          }
          sumW += w;
        }
      }
      const segs = [];
      const scale = sumW > 0 ? totalMs / sumW : 0;
      let cursor = 0;
      for (let i = 0; i < raw.length; i += 1) {
        const d = raw[i].w * scale;
        segs.push({
          t0: cursor, t1: cursor + d,
          v0: raw[i].v0, v1: raw[i].v1,
          sx0: raw[i].sx0, sx1: raw[i].sx1,
          sy0: raw[i].sy0, sy1: raw[i].sy1,
          isPause: Boolean(raw[i].isPause)
        });
        cursor += d;
      }
      return segs;
    }

    function stopTextLipSync() {
      if (lipRafId) {
        window.cancelAnimationFrame(lipRafId);
        lipRafId = 0;
      }
      if (window.TruongNhaAvatar3D && typeof window.TruongNhaAvatar3D.setTalkLevel === "function") {
        window.TruongNhaAvatar3D.setTalkLevel(null);
      }
    }

    function startTextLipSync(text, durMs) {
      stopTextLipSync();
      if (!window.TruongNhaAvatar3D || typeof window.TruongNhaAvatar3D.setTalkLevel !== "function") return;
      const segs = buildSyllableTimeline(text, Math.max(400, durMs));
      const startMs = performance.now();
      const step = (now) => {
        lipRafId = 0;
        if (!st.saySpeaking || st.screen !== "stage") {
          stopTextLipSync();
          return;
        }
        if (!(typeof window.TruongNhaAvatar3D.hasLiveAudio === "function" && window.TruongNhaAvatar3D.hasLiveAudio())) {
          const el = now - startMs;
          let inp = { level: 0, sx: 0.96, sy: 0.36 };
          if (el < durMs) {
            for (let i = 0; i < segs.length; i += 1) {
              const s = segs[i];
              if (el >= s.t0 && el <= s.t1) {
                if (!s.isPause) {
                  const u = (el - s.t0) / Math.max(1, s.t1 - s.t0);
                  const c = 0.5 - 0.5 * Math.cos(Math.PI * u);
                  inp = {
                    level: s.v0 + (s.v1 - s.v0) * c,
                    sx: s.sx0 + (s.sx1 - s.sx0) * c,
                    sy: s.sy0 + (s.sy1 - s.sy0) * c
                  };
                }
                break;
              }
            }
          }
          window.TruongNhaAvatar3D.setTalkLevel(inp);
        }
        lipRafId = window.requestAnimationFrame(step);
      };
      lipRafId = window.requestAnimationFrame(step);
    }

    function bindDeckAudioLipSync(deckWin) {
      if (!deckWin || deckWin.__tnLipSyncBound) return;
      try {
        const proto = deckWin.HTMLMediaElement && deckWin.HTMLMediaElement.prototype;
        if (!proto || typeof proto.play !== "function") return;
        deckWin.__tnLipSyncBound = true;
        const origPlay = proto.play;
        proto.play = function () {
          try {
            if (this && this.tagName === "AUDIO" && window.TruongNhaAvatar3D && typeof window.TruongNhaAvatar3D.attachAudio === "function") {
              window.TruongNhaAvatar3D.attachAudio(this);
            }
          } catch (_) {}
          return origPlay.apply(this, arguments);
        };
      } catch (_) {}
    }

    function stopSayQueue() {
      if (sayTimer) {
        clearTimeout(sayTimer);
        sayTimer = null;
      }
      stopTextLipSync();
      st.saySpeaking = false;
    }

    function renderSayStep(text) {
      if (!dbubbleEl) return;
      dbubbleEl.innerHTML = replaceAppleEmoji(esc(text));
      dbubbleEl.className = "tnp-deck-bubble is-say";
      void dbubbleEl.offsetWidth;
      dbubbleEl.className = "tnp-deck-bubble is-say is-step";
    }

    function playSayQueue(text) {
      stopSayQueue();
      st.pendingWait = "";
      const parts = splitSpeechSentences(text);
      if (!parts.length) return;
      st.sayText = text;
      st.sayDone = false;
      st.saySpeaking = true;
      deckNudged = false;
      clearDeckIdleTimer();
      let idx = 0;
      const stepNext = () => {
        if (!st.saySpeaking || st.screen !== "stage") return;
        const part = parts[idx];
        renderSayStep(part);
        applyDeckAvatar("talking", true);
        const dur = Math.max(1500, Math.min(3800, 700 + part.length * 52));
        startTextLipSync(part, dur);
        sayTimer = setTimeout(() => {
          sayTimer = null;
          if (!st.saySpeaking) return;
          idx += 1;
          if (idx < parts.length) {
            stepNext();
          } else {
            st.saySpeaking = false;
            st.sayDone = true;
            stopTextLipSync();
            if (st.pendingWait) {
              const w = st.pendingWait;
              st.pendingWait = "";
              setDeckCompanion("idle", w, "is-hint", true);
            } else {
              applyDeckAvatar("idle", true);
            }
            armDeckIdleTimer();
          }
        }, dur);
      };
      stepNext();
    }

    function sendCmd(payload) {
      if (!frame || !frame.contentWindow) return;
      try {
        frame.contentWindow.postMessage(Object.assign({ type: "deck-cmd" }, payload), "*");
      } catch (_) {}
    }

    function sendHello() {
      if (!frame || !frame.contentWindow) return;
      try {
        frame.contentWindow.postMessage({ type: "deck-host-hello" }, "*");
      } catch (_) {}
    }

    function syncBuddyMode(force) {
      if (!frame || !frame.contentWindow) return;
      const want = Boolean(st.petOn && !isDeckEndSlide() && window.innerWidth > 860);
      if (force || st.buddyOn !== want) {
        st.buddyOn = want;
        try {
          frame.contentWindow.postMessage({ type: "deck-buddy", on: want }, "*");
        } catch (_) {}
      }
      try {
        const deckDoc = frame.contentDocument;
        if (deckDoc) {
          deckDoc.querySelectorAll(".xe iframe").forEach((nf) => {
            try {
              if (nf.contentWindow) {
                nf.contentWindow.postMessage({ type: "xe-fb-mode", on: want }, "*");
              }
            } catch (_) {}
          });
        }
      } catch (_) {}
    }

    function applyDeckAvatar(state, loopMood) {
      const av = body.querySelector("#tnp-deck-avatar");
      if (!av) return;
      try {
        if (typeof av.play === "function") av.play(state, Boolean(loopMood));
        else {
          av.toggleAttribute("loop", Boolean(loopMood));
          av.setAttribute("state", state);
        }
      } catch (_) {
        av.toggleAttribute("loop", Boolean(loopMood));
        av.setAttribute("state", state);
      }
    }

    function setDeckCompanion(state, message, tone, loopMood, actions) {
      if (dbubbleEl && message) {
        renderBubbleContent(dbubbleEl, message, "tnp-deck-bubble", tone, Array.isArray(actions) ? actions : null);
      }
      if (dstageEl) {
        dstageEl.classList.remove("is-ok", "is-bad", "is-pop");
        if (tone === "is-ok" || tone === "is-bad") {
          void dstageEl.offsetWidth;
          dstageEl.classList.add(tone, "is-pop");
        }
      }
      applyDeckAvatar(state, loopMood);
    }

    function classifySlide(sid, idx, n) {
      const s = String(sid || "").toLowerCase();
      if (idx >= n - 1 || /tong-ket|truong-nha-ket/.test(s)) return "final";
      if (idx === 0 || s === "cover") return "cover";
      if (/luyen|tro-choi|van-dung|mo-rong|bai-tap|quiz|thuc-hanh/.test(s)) return "practice";
      if (/khoi-dong/.test(s)) return "warmup";
      return "learn";
    }

    function hasCoverSlide() {
      const firstSid = String((st.list[0] && st.list[0].sid) || (st.i === 0 ? st.sid : "") || "").toLowerCase();
      return /^(bia|bia-bt|cover)$/.test(firstSid);
    }

    function hideDeckStreakFx() {
      if (dstreakTimer) { clearTimeout(dstreakTimer); dstreakTimer = null; }
      if (dstreakOutTimer) { clearTimeout(dstreakOutTimer); dstreakOutTimer = null; }
      if (dstreakFx) {
        dstreakFx.hidden = true;
        dstreakFx.classList.remove("is-show", "is-out");
        dstreakFx.innerHTML = "";
      }
    }

    function showDeckStreakFx(count, bonusAwarded) {
      if (!dstreakFx || !isInteractive) return;
      hideDeckStreakFx();
      const sparks = [
        [-170, -110, "-28deg", "#4F46E5", "is-pill", "0.02s"],
        [168, -104, "32deg", "#FACC15", "is-dot", "0.05s"],
        [-195, 16, "48deg", "#22C55E", "is-pill", "0.04s"],
        [192, 18, "-42deg", "#38BDF8", "is-pill", "0.07s"],
        [-152, 118, "24deg", "#A855F7", "is-dot", "0.06s"],
        [154, 112, "-30deg", "#FB7185", "is-pill", "0.03s"],
        [-84, -148, "18deg", "#38BDF8", "is-dot", "0.01s"],
        [88, -144, "-22deg", "#22C55E", "is-pill", "0.06s"],
        [-92, 146, "-40deg", "#FACC15", "is-pill", "0.05s"],
        [90, 142, "36deg", "#4F46E5", "is-dot", "0.08s"],
        [-228, -52, "-16deg", "#FB7185", "is-dot", "0.09s"],
        [226, -48, "20deg", "#A855F7", "is-dot", "0.04s"],
        [0, -162, "12deg", "#F59E0B", "is-pill", "0.03s"],
        [0, 158, "-14deg", "#22C55E", "is-dot", "0.07s"]
      ]
        .map(([dx, dy, rot, col, shape, delay]) =>
          `<span class="tnp-sf-spark ${shape}" style="--dx:${dx}px;--dy:${dy}px;--rot:${rot};--col:${col};--delay:${delay}"></span>`
        )
        .join("");
      const ms = getComboMilestone(count);
      const subText = (ms && ms.sub) || (count >= 6 ? "Siêu đẳng! Em đang bất bại!" : "Tuyệt đỉnh! Giữ vững phong độ nhé!");
      const bonusHtml = bonusAwarded
        ? `<div class="tnp-sf-bonus">${TB_ICONS.starFill}<span>+${bonusAwarded} sao thưởng</span></div>`
        : "";
      dstreakFx.innerHTML = `
        <div class="tnp-sf-ring" aria-hidden="true"></div>
        <div class="tnp-sf-confetti" aria-hidden="true">${sparks}</div>
        <div class="tnp-sf-card" role="status">
          <div class="tnp-sf-emblem">${TB_ICONS.comboBoltBig}<span class="tnp-sf-num">${count}</span></div>
          <div class="tnp-sf-title">Đúng liên tiếp ${count} câu!</div>
          <div class="tnp-sf-sub">${subText}</div>
          ${bonusHtml}
          <div class="tnp-sf-dots" aria-hidden="true">
            <span class="tnp-sf-dot">${TB_ICONS.check}</span>
            <span class="tnp-sf-dot">${TB_ICONS.check}</span>
            <span class="tnp-sf-dot">${TB_ICONS.check}</span>
          </div>
        </div>`;
      dstreakFx.hidden = false;
      void dstreakFx.offsetWidth;
      dstreakFx.classList.add("is-show");
      dstreakOutTimer = setTimeout(() => {
        if (dstreakFx) dstreakFx.classList.add("is-out");
      }, 2100);
      dstreakTimer = setTimeout(hideDeckStreakFx, 2500);
    }

    function updateDeckStreak(pop) {
      if (!isInteractive || !dstreakPill || !dstreakNum) return;
      dstreakPill.classList.toggle("is-hot", st.streak >= 3);
      if (st.streak >= 1 && !isDeckEndSlide()) {
        dstreakNum.textContent = String(st.streak);
        dstreakPill.hidden = false;
        if (pop) {
          dstreakPill.classList.remove("is-pop");
          void dstreakPill.offsetWidth;
          dstreakPill.classList.add("is-pop");
        }
      } else {
        dstreakPill.hidden = true;
        dstreakPill.classList.remove("is-pop");
      }
    }

    function getActiveXeIframe() {
      try {
        const doc = frame && frame.contentDocument;
        if (!doc) return null;
        const vis = doc.querySelector("section.on .xe iframe, section.cur .xe iframe, section.active .xe iframe");
        if (vis) return vis;
        if (st.sid) {
          const sec = doc.getElementById(st.sid);
          if (sec) {
            const nf = sec.querySelector(".xe iframe");
            if (nf) return nf;
          }
        }
        return null;
      } catch (_) {
        return null;
      }
    }

    function syncActiveSlideReadBtn(hasRead) {
      try {
        const doc = frame && frame.contentDocument;
        if (!doc || !doc.head) return;
        if (!doc.getElementById("tn-deck-read-style")) {
          const stEl = doc.createElement("style");
          stEl.id = "tn-deck-read-style";
          stEl.textContent = [
            ".tn-deck-read-btn{flex:none!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;width:66px!important;height:66px!important;min-width:66px!important;border-radius:999px!important;border:3.5px solid #FDE68A!important;background:linear-gradient(180deg,#FEF9C3 0%,#FDE047 100%)!important;color:#78350F!important;cursor:pointer!important;box-shadow:0 6px 0 #EAB308,0 12px 22px -12px rgba(234,179,8,0.52)!important;margin-left:8px!important;padding:0!important;transition:transform .14s ease,filter .14s ease,box-shadow .14s ease!important}",
            ".tn-deck-read-btn:hover{filter:brightness(1.03)!important;transform:translateY(-2px)!important}",
            ".tn-deck-read-btn:active{transform:translateY(2px)!important;box-shadow:0 2px 0 #EAB308!important}",
            ".tn-deck-read-btn svg{width:34px!important;height:34px!important;display:block!important}",
            ".tn-deck-read-btn[hidden]{display:none!important}"
          ].join("");
          doc.head.appendChild(stEl);
        }
        const sec = st.sid ? doc.getElementById(st.sid) : doc.querySelector("section.on, section.cur, section.active");
        if (!sec) return;
        const existing = sec.querySelector(".tn-deck-read-btn");
        if (!hasRead) {
          if (existing) existing.hidden = true;
          return;
        }
        if (existing) {
          existing.hidden = false;
          return;
        }
        const heading = sec.querySelector("h2") || sec.querySelector("h1");
        if (!heading || !heading.parentElement) return;
        const parent = heading.parentElement;
        const btn = doc.createElement("button");
        btn.type = "button";
        btn.className = "tn-deck-read-btn";
        btn.title = "Đọc đề";
        btn.setAttribute("aria-label", "Đọc đề");
        btn.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 10.2A2.2 2.2 0 0 1 5.2 8h2.5l4.4-3.7a1.3 1.3 0 0 1 2.14 1v13.4a1.3 1.3 0 0 1-2.14 1L7.7 16H5.2A2.2 2.2 0 0 1 3 13.8v-3.6Z"/><path d="M16.9 7.8a1 1 0 0 1 1.4.08 6.4 6.4 0 0 1 0 8.24 1 1 0 0 1-1.56-1.26 4.4 4.4 0 0 0 0-5.72 1 1 0 0 1 .16-1.34Z" opacity=".52"/><path d="M19.6 5.2a1 1 0 0 1 1.4.12 10.2 10.2 0 0 1 0 13.36 1 1 0 0 1-1.54-1.28 8.2 8.2 0 0 0 0-10.8 1 1 0 0 1 .14-1.4Z" opacity=".36"/></svg>`;
        btn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          const nf = getActiveXeIframe();
          if (nf && nf.contentWindow) {
            try { nf.contentWindow.postMessage({ type: "tn-xe-read" }, "*"); } catch (_) {}
          }
        });
        const pCs = doc.defaultView ? doc.defaultView.getComputedStyle(parent) : null;
        const isHorizFlex = parent.tagName === "DIV" && pCs && pCs.display === "flex" && pCs.flexDirection !== "column" && pCs.flexDirection !== "column-reverse";
        if (isHorizFlex) {
          parent.appendChild(btn);
        } else {
          heading.style.display = "inline-flex";
          heading.style.flexDirection = "row";
          heading.style.alignItems = "center";
          heading.style.gap = "14px";
          heading.appendChild(btn);
        }
      } catch (_) {}
    }

    function queryActiveXeMeta() {
      if (!isInteractive) return;
      if (frame && frame.contentWindow) {
        try { frame.contentWindow.postMessage({ type: "tn-deck-cmd", cmd: "xe-query" }, "*"); } catch (_) {}
      }
      const nf = getActiveXeIframe();
      if (nf && nf.contentWindow) {
        if (!st.xeMeta || !st.xeMeta.known) syncNextBtnState(false);
        try { nf.contentWindow.postMessage({ type: "tn-xe-query" }, "*"); } catch (_) {}
      } else if (!(frame && frame.contentWindow)) {
        st.xeMeta = { known: false, hasCheck: false, done: false, hasRead: false };
        syncActiveSlideReadBtn(false);
        syncNextBtnState(false);
      } else if (!st.xeMeta || !st.xeMeta.known) {
        syncNextBtnState(false);
      }
    }

    function syncSlideHints() {
      if (!isInteractive) return;
      const curSid = st.sid || "";
      if (curSid !== st.hintSlideSid) {
        st.hintSlideSid = curSid;
        st.hintIdx = 0;
        st.hints = [];
        if (dhintCard) {
          dhintCard.hidden = true;
          dhintCard.innerHTML = "";
        }
        try {
          const doc = frame && frame.contentDocument;
          if (doc && curSid) {
            const sec = doc.getElementById(curSid);
            if (sec) {
              const nodes = sec.querySelectorAll("x-goi-y p");
              st.hints = Array.from(nodes)
                .map((p) => (p.textContent || "").trim())
                .filter(Boolean);
            }
          }
        } catch (_) {}
      }
      if (dhintBtn) {
        const isDoneCur = Boolean(st.sid && st.doneSids[st.sid]) || Boolean(st.xeMeta && st.xeMeta.done);
        const showBtn = st.hints.length > 0 && isInteractiveQuestionSlide() && !isDoneCur && !isDeckEndSlide();
        dhintBtn.hidden = !showBtn;
        if (showBtn) dhintBtn.innerHTML = `${TB_ICONS.bulb}<span>Gợi ý (${st.hints.length})</span>`;
      }
    }

    function renderSlideDrawer() {
      if (!drawerList) return;
      const items = st.list.length
        ? st.list
        : Array.from({ length: st.n }, (_, idx) => ({ sid: "", t: `Trang ${idx + 1}` }));
      drawerList.innerHTML = items
        .map((it, idx) => {
          const isCur = idx === st.i;
          const isSeen = st.seen.has(idx) || visited.has(idx);
          const sid = (it && it.sid) || (idx === st.i ? st.sid : "");
          const res = isInteractive && sid && Object.prototype.hasOwnProperty.call(st.resultsBySid, sid)
            ? st.resultsBySid[sid]
            : undefined;
          const resCls = res === true ? " is-ok" : res === false ? " is-bad" : "";
          const label = it && it.t ? it.t : `Trang ${idx + 1}`;
          const badge = res === true
            ? `<span class="tnp-slide-chk" aria-hidden="true">${TB_ICONS.check}</span>`
            : res === false
              ? `<span class="tnp-slide-bad" aria-hidden="true">${TB_ICONS.close}</span>`
              : (isSeen && !isCur ? `<span class="tnp-slide-chk" aria-hidden="true">${TB_ICONS.check}</span>` : "");
          return `<button type="button" class="tnp-slide-item${isCur ? " is-cur" : ""}${isSeen ? " is-seen" : ""}${resCls}" data-tnp-djump="${idx}">
            <span class="tnp-slide-num">${idx + 1}</span>
            <span class="tnp-slide-name">${esc(label)}</span>
            ${badge}
          </button>`;
        })
        .join("");
    }

    function openSlideDrawer() {
      if (!drawerBackdrop) return;
      renderSlideDrawer();
      drawerBackdrop.hidden = false;
      drawerOpen = true;
      const activeEl = drawerList && drawerList.querySelector(".is-cur");
      if (activeEl && activeEl.scrollIntoView) {
        try { activeEl.scrollIntoView({ block: "nearest" }); } catch (_) {}
      }
    }

    function closeDeckPops() {
      if (!st.openPop) return false;
      st.openPop = null;
      if (dvpPop) dvpPop.hidden = true;
      if (drpPop) drpPop.hidden = true;
      if (dmorePop) dmorePop.hidden = true;
      if (dvpBtn) { dvpBtn.classList.remove("is-active"); dvpBtn.setAttribute("aria-expanded", "false"); }
      if (drpBtn) { drpBtn.classList.remove("is-active"); drpBtn.setAttribute("aria-expanded", "false"); }
      if (dmoreBtn) { dmoreBtn.classList.remove("is-active"); dmoreBtn.setAttribute("aria-expanded", "false"); }
      return true;
    }

    function toggleDeckPop(name) {
      const next = st.openPop === name ? null : name;
      closeDeckPops();
      if (!next) return;
      st.openPop = next;
      if (next === "vp" && dvpPop) {
        renderVpPop();
        dvpPop.hidden = false;
        if (dvpBtn) { dvpBtn.classList.add("is-active"); dvpBtn.setAttribute("aria-expanded", "true"); }
      } else if (next === "rp" && drpPop) {
        st.rpSent = false;
        renderRpPop();
        drpPop.hidden = false;
        if (drpBtn) { drpBtn.classList.add("is-active"); drpBtn.setAttribute("aria-expanded", "true"); }
      } else if (next === "more" && dmorePop) {
        syncMorePop();
        dmorePop.hidden = false;
        if (dmoreBtn) { dmoreBtn.classList.add("is-active"); dmoreBtn.setAttribute("aria-expanded", "true"); }
      }
    }

    function renderVpPop() {
      if (!dvpPop) return;
      if (!st.vp || !st.vp.length) {
        dvpPop.innerHTML = `<div class="tnp-pop-empty">Trang này chưa có tùy chọn giọng đọc hoặc phụ đề.</div>`;
        return;
      }
      dvpPop.innerHTML = st.vp
        .map(
          (g) => `
          <div class="tnp-vp-grp">
            <div class="tnp-vp-title">${esc(g.t || "")}</div>
            <div class="tnp-vp-chips" role="radiogroup" aria-label="${esc(g.t || "")}">
              ${(g.o || [])
                .map(
                  (o) => `<button type="button" class="tnp-vp-chip${o.on ? " is-on" : ""}" role="radio" aria-checked="${o.on ? "true" : "false"}" data-tnp-vp="${esc(o.k || "")}">
                    <span>${esc(o.l || "")}</span>${o.s ? `<small>${esc(o.s)}</small>` : ""}
                  </button>`
                )
                .join("")}
            </div>
          </div>`
        )
        .join("");
    }

    function renderRpPop() {
      if (!drpPop) return;
      if (st.rpSent) {
        drpPop.innerHTML = `<div class="tnp-rp-done">${TB_ICONS.check}<span>Cảm ơn em đã góp ý!</span></div>`;
        return;
      }
      drpPop.innerHTML = `
        <div class="tnp-vp-title">Góp ý trang này</div>
        <button type="button" class="tnp-rp-item" data-tnp-rp="unclear">Nội dung chưa rõ</button>
        <button type="button" class="tnp-rp-item" data-tnp-rp="display">Lỗi hiển thị</button>
        <button type="button" class="tnp-rp-item" data-tnp-rp="other">Góp ý khác</button>`;
    }

    function syncMorePop() {
      const hasNotes = Boolean(st.notesText && st.notesText.trim());
      if (dmNotes) {
        dmNotes.hidden = !hasNotes;
        dmNotes.classList.toggle("is-on", st.notesOpen && hasNotes);
      }
      if (dmEraser) {
        dmEraser.hidden = !(st.pen || st.hasInk);
        dmEraser.classList.toggle("is-on", Boolean(st.eraser));
      }
      if (dmClear) dmClear.hidden = !st.hasInk;
      if (dmPet) {
        dmPet.classList.toggle("is-on", st.petOn);
        const lbl = dmPet.querySelector(".tnp-mi-txt");
        if (lbl) lbl.textContent = st.petOn ? "Ẩn bạn đồng hành" : "Hiện bạn đồng hành";
      }
    }

    function syncNotesUI() {
      if (!dnotesCard) return;
      const hasNotes = Boolean(st.notesText && st.notesText.trim());
      dnotesCard.hidden = !(st.notesOpen && hasNotes);
      if (dnotesBody) dnotesBody.innerHTML = replaceAppleEmoji(esc(st.notesText || ""));
      syncMorePop();
    }

    function isDeckEndSlide() {
      return st.sid === "truong-nha-ket" || Boolean(isInteractive && st.practiceResult);
    }

    function isInteractiveQuestionSlide() {
      return isInteractive && !isDeckEndSlide() && !(st.i === 0 && hasCoverSlide());
    }

    function syncNextBtnState(promote) {
      if (!dnextBtn) return;
      const curIdx = st.i;
      const total = Math.max(1, st.n);
      const isLast = curIdx >= total - 1 && st.left <= 0;
      const isWait = Boolean(st.lg.wait);
      const isQSlide = isInteractiveQuestionSlide();
      const isDoneCur = Boolean(st.sid && st.doneSids[st.sid]) || Boolean(st.xeMeta && st.xeMeta.done);
      const isRightCur = Boolean(st.sid && st.resultsBySid[st.sid] === true);
      const showCheck = isQSlide && !isDoneCur && (
        Boolean(st.xeMeta && st.xeMeta.known)
          ? Boolean(st.xeMeta.hasCheck)
          : true
      );
      if (dhintBtn) {
        const showHint = st.hints.length > 0 && isQSlide && !isDoneCur && !isDeckEndSlide();
        dhintBtn.hidden = !showHint;
        if (showHint) dhintBtn.innerHTML = `${TB_ICONS.bulb}<span>Gợi ý (${st.hints.length})</span>`;
      }

      dnextBtn.classList.remove("is-secondary", "is-check", "is-ok", "is-wait");
      if (showCheck) {
        dnextBtn.dataset.mode = "check";
        dnextBtn.classList.add("is-check");
        dnextBtn.classList.remove("is-promoted");
        dnextBtn.innerHTML = `${TB_ICONS.send}<span>Kiểm tra</span>`;
        dnextBtn.title = "Kiểm tra đáp án";
      } else if (isWait) {
        dnextBtn.dataset.mode = "next";
        dnextBtn.classList.add("is-wait");
        dnextBtn.classList.remove("is-promoted");
        dnextBtn.innerHTML = `${TB_ICONS.play}<span>Học tiếp</span>`;
        dnextBtn.title = "Học tiếp";
      } else if (isQSlide && isDoneCur) {
        dnextBtn.dataset.mode = "next";
        if (isRightCur || isLast) dnextBtn.classList.add("is-ok");
        if (promote) {
          dnextBtn.classList.remove("is-promoted");
          void dnextBtn.offsetWidth;
          dnextBtn.classList.add("is-promoted");
        } else {
          dnextBtn.classList.add("is-promoted");
        }
        const label = isLast && !st.practiceResult ? "Xem kết quả" : "Tiếp theo";
        dnextBtn.innerHTML = `<span>${label}</span>${TB_ICONS.arrowRight}`;
        dnextBtn.title = isLast ? "Xem kết quả bài làm" : "Câu tiếp theo (→)";
      } else if (isLast && isInteractive && !st.practiceResult) {
        dnextBtn.dataset.mode = "next";
        dnextBtn.classList.add("is-ok");
        dnextBtn.classList.remove("is-promoted");
        dnextBtn.innerHTML = `${TB_ICONS.trophySm}<span>Xem kết quả</span>`;
        dnextBtn.title = "Xem kết quả bài làm";
      } else if (isLast) {
        dnextBtn.dataset.mode = "next";
        dnextBtn.classList.add("is-ok");
        dnextBtn.classList.remove("is-promoted");
        dnextBtn.innerHTML = `${TB_ICONS.check}<span>Hoàn thành</span>`;
        dnextBtn.title = "Hoàn thành bài giảng";
      } else {
        dnextBtn.dataset.mode = "next";
        dnextBtn.classList.remove("is-promoted");
        dnextBtn.innerHTML = `${TB_ICONS.chevRight}<span>Tiếp</span>`;
        dnextBtn.title = "Trang tiếp (→)";
      }
    }

    function resetInteractiveAttempt() {
      stopResultSound();
      st.resultsBySid = {};
      st.checkedSids = {};
      st.doneSids = {};
      st.xeMeta = { hasCheck: false, done: false, hasRead: false };
      st.streak = 0;
      st.bestStreak = 0;
      st.bonusStars = 0;
      st.practiceResult = null;
      st.hintsUsedCount = 0;
      st.hintIdx = 0;
      st.hintSlideSid = "";
      st.hints = [];
      st.score = "";
      st.prevScore = "";
      st.celebratedFinal = false;
      st.startedAt = Date.now();
      st.endShown = false;
      st.i = 0;
      st.sid = "";
      st.lastAnswerOk = null;
      hideDeckStreakFx();
      updateDeckStreak(false);
      if (dhintCard) {
        dhintCard.hidden = true;
        dhintCard.innerHTML = "";
      }
      if (deckFull) deckFull.classList.remove("is-deck-end", "is-gold", "is-blue", "is-warm");
      if (deckResBb) {
        deckResBb.hidden = true;
        deckResBb.innerHTML = "";
      }
      if (deckBb) deckBb.classList.remove("is-res-enter");
      if (deckEndEl) {
        deckEndEl.hidden = true;
        deckEndEl.innerHTML = "";
      }
      if (frame) {
        try { frame.src = `${BASE}decks/${esc(id)}.html?host=1&v=ne27&r=${Date.now()}`; } catch (_) {}
      }
      syncDeckUI();
    }

    function renderInteractiveResultScreen(relSlide) {
      const pr = st.practiceResult || {};
      const totalCount = Math.max(1, Number(pr.total) || (hasCoverSlide() ? st.n - 1 : st.n));
      const good = Math.max(0, Math.min(totalCount, Number(pr.score) || 0));
      const pct = Math.round((good / totalCount) * 100);
      const elapsedSec = Number(pr.elapsedSec) || (st.startedAt ? Math.max(1, Math.round((Date.now() - st.startedAt) / 1000)) : 5);
      const stars = pct >= 80 ? 3 : pct >= 50 ? 2 : 1;
      let tier = "is-warm";
      let headline = "Cố lên nhé!";
      let sub = "Thử làm lại một lần nữa để nhớ bài thật chắc nào.";
      let pctHead = "CHÍNH XÁC";
      let avState = "sad";
      let soundTier = "retry";
      if (pct >= 95) {
        tier = "is-gold";
        headline = pct === 100 ? "Hoàn hảo!" : "Quá xuất sắc!";
        sub = pct === 100
          ? "Không sai câu nào! Em chinh phục xuất sắc thử thách tương tác."
          : "Gần như tuyệt đối! Em chinh phục xuất sắc thử thách tương tác.";
        pctHead = "TUYỆT VỜI";
        avState = "celebrating";
        soundTier = "perfect";
      } else if (pct >= 80) {
        tier = "is-gold";
        headline = "Xuất sắc!";
        sub = "Em đã nắm rất vững kiến thức bài này rồi đấy.";
        pctHead = "XUẤT SẮC";
        avState = "celebrating";
        soundTier = "great";
      } else if (pct >= 50) {
        tier = "is-blue";
        headline = "Khá lắm!";
        sub = "Em làm rất tốt, luyện thêm chút nữa là đạt 100% nhé.";
        pctHead = "CHÍNH XÁC";
        avState = "excited";
        soundTier = "good";
      }
      deckFull.classList.remove("is-gold", "is-blue", "is-warm");
      deckFull.classList.add(tier);
      const burstColors = ["#FFC800", "#58CC02", "#1CB0F6", "#FF9600", "#A855F7", "#FB7185"];
      const burstPts = pct >= 50
        ? [
            [-190, -110, -32, "is-pill"], [192, -104, 34, "is-pill"],
            [-224, -18, 42, "is-dot"], [228, -14, -46, "is-dot"],
            [-176, 86, -24, "is-pill"], [178, 82, 26, "is-pill"],
            [-112, -148, 18, "is-dot"], [116, -142, -22, "is-dot"],
            [-138, 126, 36, "is-pill"], [142, 122, -38, "is-pill"],
            [-60, -164, -16, "is-pill"], [64, -160, 20, "is-pill"],
            [-240, 44, -52, "is-pill"], [244, 48, 48, "is-pill"],
            [0, -172, 12, "is-dot"], [0, 146, -14, "is-dot"]
          ]
        : [];
      const burstHtml = burstPts
        .map(([bx, by, br, kind], idx) => `<i class="tnp-rb-p ${kind}" style="--bx:${bx}px;--by:${by}px;--br:${br}deg;--bc:${burstColors[idx % burstColors.length]};--bd:${(idx * 0.022).toFixed(3)}s"></i>`)
        .join("");
      const starDelays = ["0.20s", "0.31s", "0.42s"];
      const starRow = [0, 1, 2]
        .map((idx) => {
          const pos = idx === 0 ? " is-l" : idx === 1 ? " is-mid" : " is-r";
          return `<span class="tnp-res-star${idx < stars ? " is-on" : ""}${pos}" style="--sd:${starDelays[idx]}">${renderStar3D(idx < stars, `ix${idx}`)}</span>`;
        })
        .join("");
      deckEndEl.innerHTML = `
        <section class="tnp-result-stage tnp-dend-stage ${tier}" data-result-sound="${soundTier}" aria-label="Kết quả bài tập tương tác">
          <div class="tnp-res-stars" aria-label="${stars} trên 3 sao">${starRow}</div>
          <div class="tnp-res-hero-av">
            <span class="tnp-res-aura" aria-hidden="true"></span>
            <div class="tnp-res-burst" aria-hidden="true">${burstHtml}</div>
            <span class="tnp-res-twinkle is-1" aria-hidden="true">${TB_ICONS.spark}</span>
            <span class="tnp-res-twinkle is-2" aria-hidden="true">${TB_ICONS.spark}</span>
            <span class="tnp-res-twinkle is-3" aria-hidden="true">${TB_ICONS.spark}</span>
            <span class="tnp-res-twinkle is-4" aria-hidden="true">${TB_ICONS.spark}</span>
            <span class="tnp-res-twinkle is-5" aria-hidden="true">${TB_ICONS.spark}</span>
            <div class="tnp-res-avatar-stage">${getCompanionMarkup("tnp-deck-end-av")}</div>
            <span class="tnp-res-shadow" aria-hidden="true"></span>
          </div>
          <h2 class="tnp-res-headline">${headline}</h2>
          <p class="tnp-res-sub">${esc(displayTitle)}</p>
          <div class="tnp-res-cards">
            <div class="tnp-rcard is-gold" style="--cd:0.42s">
              <div class="tnp-rcard-head">CÂU ĐÚNG</div>
              <div class="tnp-rcard-body">
                <span class="tnp-rcard-ic">${TB_ICONS.bolt}</span>
                <strong>${good}/${totalCount}</strong>
              </div>
            </div>
            <div class="tnp-rcard is-green${pct >= 80 ? " is-shine" : ""}" style="--cd:0.54s">
              <div class="tnp-rcard-head">${pctHead}</div>
              <span class="tnp-rcard-spark is-a" aria-hidden="true">${TB_ICONS.spark}</span>
              <span class="tnp-rcard-spark is-b" aria-hidden="true">${TB_ICONS.spark}</span>
              <div class="tnp-rcard-body">
                <span class="tnp-rcard-ic">${TB_ICONS.target}</span>
                <strong>${pct}%</strong>
              </div>
            </div>
            <div class="tnp-rcard is-blue" style="--cd:0.66s">
              <div class="tnp-rcard-head">THỜI GIAN</div>
              <div class="tnp-rcard-body">
                <span class="tnp-rcard-ic">${TB_ICONS.clock}</span>
                <strong>${formatElapsed(elapsedSec)}</strong>
              </div>
            </div>
          </div>
          ${(st.bestStreak >= 2 || st.bonusStars > 0) ? `
            <div class="tnp-res-combo-row">
              ${st.bestStreak >= 2 ? `<div class="tnp-res-streak-chip">${TB_ICONS.comboBolt}<span>Đúng liên tiếp cao nhất: <strong>${st.bestStreak} câu</strong></span></div>` : ""}
              ${st.bonusStars > 0 ? `<div class="tnp-res-bonus-chip">${TB_ICONS.starFill}<span>Thưởng đúng liên tiếp: <strong>+${st.bonusStars} sao</strong></span></div>` : ""}
            </div>` : ""}
        </section>`;
      const endAv = deckEndEl.querySelector("#tnp-deck-end-av");
      if (endAv) {
        const playEnd = (state, loopMood) => {
          try {
            if (typeof endAv.play === "function") endAv.play(state, Boolean(loopMood));
            else {
              endAv.toggleAttribute("loop", Boolean(loopMood));
              endAv.setAttribute("state", state);
            }
          } catch (_) {
            endAv.toggleAttribute("loop", Boolean(loopMood));
            endAv.setAttribute("state", state);
          }
        };
        playEnd(avState, false);
        endAv.addEventListener("avatar-end", () => {
          if (st.endShown) playEnd("idle", true);
        });
      }
      if (st.soundOn && !st.celebratedFinal) {
        st.celebratedFinal = true;
        playResultSound(soundTier);
      }
      if (deckResBb) {
        deckResBb.innerHTML = `
          <div class="tnp-bb-left">
            <button type="button" class="tnp-hint-btn" data-tnp-dend="ix-replay">${TB_ICONS.rotate}<span>Làm lại</span></button>
            ${relSlide ? `<button type="button" class="tnp-hint-btn is-violet" data-tnp-dend="slide">${TB_ICONS.bookOpen}<span>Xem lại bài giảng</span></button>` : ""}
          </div>
          <div class="tnp-bb-right">
            <button type="button" class="tnp-bb-btn is-ok" data-tnp-dend="close"><span>Hoàn thành</span>${TB_ICONS.check}</button>
          </div>`;
        deckResBb.hidden = false;
        if (deckBb) deckBb.classList.add("is-res-enter");
        const replayBtn = deckResBb.querySelector('[data-tnp-dend="ix-replay"]');
        if (replayBtn) replayBtn.addEventListener("click", resetInteractiveAttempt);
        const slideBtn = deckResBb.querySelector('[data-tnp-dend="slide"]');
        if (slideBtn && relSlide) {
          slideBtn.addEventListener("click", () => {
            const savedClose = onCloseCb;
            open(relSlide.id, { context: kickerText, onClose: savedClose });
          });
        }
        deckResBb.querySelectorAll('[data-tnp-dend="close"]').forEach((btn) => {
          btn.addEventListener("click", () => close());
        });
      }
    }

    function syncDeckEndScreen() {
      if (!deckFull || !deckEndEl) return;
      const isEnd = isDeckEndSlide();
      deckFull.classList.toggle("is-deck-end", isEnd);
      if (!isEnd) {
        deckFull.classList.remove("is-gold", "is-blue", "is-warm");
        if (deckResBb) {
          deckResBb.hidden = true;
          deckResBb.innerHTML = "";
        }
        if (deckBb) deckBb.classList.remove("is-res-enter");
        if (st.endShown) {
          st.endShown = false;
          deckEndEl.hidden = true;
          deckEndEl.innerHTML = "";
        }
        return;
      }
      deckEndEl.hidden = false;
      if (st.endShown) return;
      st.endShown = true;
      stopSayQueue();
      clearDeckIdleTimer();
      hideDeckStreakFx();
      closeDeckPops();
      if (dhintCard) {
        dhintCard.hidden = true;
        dhintCard.innerHTML = "";
      }
      if (st.lg.on && !st.lg.paused) {
        sendCmd({ id: "bg" });
      }
      if (isInteractive && st.practiceResult) {
        renderInteractiveResultScreen(findRelatedSlide(id));
        return;
      }
      if (deckResBb) {
        deckResBb.hidden = true;
        deckResBb.innerHTML = "";
      }
      if (deckBb) deckBb.classList.remove("is-res-enter");
      deckFull.classList.remove("is-blue", "is-warm");
      deckFull.classList.add("is-gold");
      if (st.soundOn && !st.celebratedFinal) {
        st.celebratedFinal = true;
        playResultSound("great");
      }
      const contentTotal = Math.max(1, st.n - 1);
      const seenContent = Math.min(
        contentTotal,
        [...new Set([...st.seen, ...visited])].filter((idx) => idx < contentTotal).length
      );
      const elapsedSec = st.startedAt ? Math.max(1, Math.round((Date.now() - st.startedAt) / 1000)) : 5;
      const relQuiz = findRelatedPractice(id);
      const burstColors = ["#FFC800", "#58CC02", "#1CB0F6", "#FF9600", "#A855F7", "#FB7185"];
      const burstPts = [
        [-190, -110, -32, "is-pill"], [192, -104, 34, "is-pill"],
        [-224, -18, 42, "is-dot"], [228, -14, -46, "is-dot"],
        [-176, 86, -24, "is-pill"], [178, 82, 26, "is-pill"],
        [-112, -148, 18, "is-dot"], [116, -142, -22, "is-dot"],
        [-138, 126, 36, "is-pill"], [142, 122, -38, "is-pill"],
        [-60, -164, -16, "is-pill"], [64, -160, 20, "is-pill"],
        [-240, 44, -52, "is-pill"], [244, 48, 48, "is-pill"],
        [0, -172, 12, "is-dot"], [0, 146, -14, "is-dot"]
      ];
      const burstHtml = burstPts
        .map(([bx, by, br, kind], idx) => `<i class="tnp-rb-p ${kind}" style="--bx:${bx}px;--by:${by}px;--br:${br}deg;--bc:${burstColors[idx % burstColors.length]};--bd:${(idx * 0.022).toFixed(3)}s"></i>`)
        .join("");
      const starDelays = ["0.20s", "0.31s", "0.42s"];
      const starRow = [0, 1, 2]
        .map((idx) => {
          const pos = idx === 0 ? " is-l" : idx === 1 ? " is-mid" : " is-r";
          return `<span class="tnp-res-star is-on${pos}" style="--sd:${starDelays[idx]}">${renderStar3D(true, `de${idx}`)}</span>`;
        })
        .join("");
      const quizSub = relQuiz
        ? (relQuiz.count > 0 ? `${relQuiz.count} câu tương tác` : "Bài luyện tập")
        : "Khám phá bài mới";
      deckEndEl.innerHTML = `
        <section class="tnp-result-stage tnp-dend-stage is-gold" aria-label="Hoàn thành bài giảng">
          <div class="tnp-res-stars" aria-label="3 trên 3 sao">${starRow}</div>
          <div class="tnp-res-hero-av">
            <span class="tnp-res-aura" aria-hidden="true"></span>
            <div class="tnp-res-burst" aria-hidden="true">${burstHtml}</div>
            <span class="tnp-res-twinkle is-1" aria-hidden="true">${TB_ICONS.spark}</span>
            <span class="tnp-res-twinkle is-2" aria-hidden="true">${TB_ICONS.spark}</span>
            <span class="tnp-res-twinkle is-3" aria-hidden="true">${TB_ICONS.spark}</span>
            <span class="tnp-res-twinkle is-4" aria-hidden="true">${TB_ICONS.spark}</span>
            <span class="tnp-res-twinkle is-5" aria-hidden="true">${TB_ICONS.spark}</span>
            <div class="tnp-res-avatar-stage">${getCompanionMarkup("tnp-deck-end-av")}</div>
            <span class="tnp-res-shadow" aria-hidden="true"></span>
          </div>
          <h2 class="tnp-res-headline">Hoàn thành bài giảng!</h2>
          <p class="tnp-res-sub">${esc(titleText)}</p>
          <div class="tnp-res-cards tnp-dend-cards">
            <button type="button" class="tnp-rcard tnp-dend-card is-gold" data-tnp-dend="replay" style="--cd:0.42s">
              <div class="tnp-rcard-head">XEM LẠI</div>
              <div class="tnp-rcard-body">
                <span class="tnp-rcard-ic">${TB_ICONS.rotate}</span>
                <span class="tnp-dend-card-txt">
                  <strong>Xem lại từ đầu</strong>
                  <small>Nghe lại bài giảng</small>
                </span>
              </div>
            </button>
            <button type="button" class="tnp-rcard tnp-dend-card is-green is-shine" data-tnp-dend="${relQuiz ? "quiz" : "close"}" style="--cd:0.54s">
              <div class="tnp-rcard-head">BƯỚC TIẾP THEO</div>
              <span class="tnp-rcard-spark is-a" aria-hidden="true">${TB_ICONS.spark}</span>
              <span class="tnp-rcard-spark is-b" aria-hidden="true">${TB_ICONS.spark}</span>
              <div class="tnp-rcard-body">
                <span class="tnp-rcard-ic">${relQuiz ? TB_ICONS.pencil : TB_ICONS.rocket}</span>
                <span class="tnp-dend-card-txt">
                  <strong>${relQuiz ? "Làm bài luyện tập" : "Học tiếp bài khác"}</strong>
                  <small>${esc(quizSub)}</small>
                </span>
              </div>
            </button>
            <button type="button" class="tnp-rcard tnp-dend-card is-blue" data-tnp-dend="close" style="--cd:0.66s">
              <div class="tnp-rcard-head">THƯ VIỆN</div>
              <div class="tnp-rcard-body">
                <span class="tnp-rcard-ic">${TB_ICONS.grid}</span>
                <span class="tnp-dend-card-txt">
                  <strong>Về thư viện</strong>
                  <small>Chọn môn &amp; lớp khác</small>
                </span>
              </div>
            </button>
          </div>
          <div class="tnp-dend-meta">${TB_ICONS.check}<span>Đã xem <strong>${seenContent}/${contentTotal} trang</strong> · Thời gian <strong>${formatElapsed(elapsedSec)}</strong></span></div>
        </section>`;
      const endAv = deckEndEl.querySelector("#tnp-deck-end-av");
      if (endAv) {
        const playEnd = (state, loopMood) => {
          try {
            if (typeof endAv.play === "function") endAv.play(state, Boolean(loopMood));
            else {
              endAv.toggleAttribute("loop", Boolean(loopMood));
              endAv.setAttribute("state", state);
            }
          } catch (_) {
            endAv.toggleAttribute("loop", Boolean(loopMood));
            endAv.setAttribute("state", state);
          }
        };
        playEnd("celebrating", false);
        endAv.addEventListener("avatar-end", () => {
          if (st.endShown) playEnd("idle", true);
        });
      }
      const replayBtn = deckEndEl.querySelector('[data-tnp-dend="replay"]');
      if (replayBtn) {
        replayBtn.addEventListener("click", () => {
          st.startedAt = Date.now();
          st.celebratedFinal = false;
          sendCmd({ go: 0 });
        });
      }
      const quizBtn = deckEndEl.querySelector('[data-tnp-dend="quiz"]');
      if (quizBtn && relQuiz) {
        quizBtn.addEventListener("click", () => {
          const savedClose = onCloseCb;
          open(relQuiz.id, { context: kickerText, onClose: savedClose });
        });
      }
      deckEndEl.querySelectorAll('[data-tnp-dend="close"]').forEach((btn) => {
        btn.addEventListener("click", () => close());
      });
    }

    function syncFullscreenSlideBg() {
      if (!deckFull || !frame) return;
      try {
        const doc = frame.contentDocument;
        if (!doc) return;
        const sec = (st.sid && doc.getElementById(st.sid))
          || doc.querySelector("section.on, section.cur, section.active")
          || doc.querySelector("section");
        if (!sec) return;
        const win = doc.defaultView;
        const cs = win ? win.getComputedStyle(sec) : null;
        let bg = cs ? cs.backgroundColor : "";
        const bgImg = cs ? cs.backgroundImage : "";
        const hasBgImg = Boolean(bgImg && bgImg !== "none");
        if (!bg || bg === "transparent" || bg === "rgba(0, 0, 0, 0)") {
          bg = sec.style.backgroundColor || (hasBgImg ? "transparent" : "#FFF6EF");
        }
        deckFull.style.setProperty("--tn-fs-bg", hasBgImg && bg === "transparent" ? "#FFF6EF" : bg);
        const bgImgVal = hasBgImg ? bgImg : "none";
        doc.documentElement.style.setProperty("--tn-slide-bg", bg);
        doc.documentElement.style.setProperty("--tn-slide-bg-img", bgImgVal);
        doc.documentElement.style.backgroundColor = bg;
        doc.documentElement.style.backgroundImage = bgImgVal;
        if (doc.body) {
          doc.body.style.setProperty("--tn-slide-bg", bg);
          doc.body.style.setProperty("--tn-slide-bg-img", bgImgVal);
          doc.body.style.backgroundColor = bg;
          doc.body.style.backgroundImage = bgImgVal;
        }
        if (frame.parentElement && frame.parentElement.classList.contains("tnp-frame")) {
          frame.parentElement.style.backgroundColor = bg;
          frame.parentElement.style.backgroundImage = hasBgImg ? bgImg : "";
        }
      } catch (_) {}
    }

    function syncDeckUI() {
      const curIdx = st.i;
      const total = Math.max(1, st.n);
      const isEnd = isDeckEndSlide();
      const hasCover = isInteractive && hasCoverSlide();
      const pct = Math.round(((curIdx + 1) / total) * 100);
      if (dnavTxt) {
        if (isInteractive && hasCover) {
          dnavTxt.textContent = curIdx === 0 ? "Bìa" : `Câu ${curIdx}/${Math.max(1, total - 1)}`;
        } else if (isInteractive) {
          dnavTxt.textContent = `Câu ${curIdx + 1}/${total}`;
        } else {
          dnavTxt.textContent = `${curIdx + 1}/${total}`;
        }
      }
      if (dprogFill) dprogFill.style.width = `${pct}%`;
      syncFullscreenSlideBg();

      if (dplayBtn) {
        dplayBtn.hidden = !st.lg.has;
        const playing = st.lg.on && !st.lg.paused;
        dplayBtn.classList.toggle("is-playing", playing);
        dplayBtn.setAttribute("aria-pressed", playing ? "true" : "false");
        const playLabel = "Giảng bài";
        dplayBtn.innerHTML = `${playing ? TB_ICONS.pause : TB_ICONS.play}<span>${playing ? "Tạm dừng" : playLabel}</span>`;
        dplayBtn.title = playing ? "Tạm dừng đọc" : `${playLabel} (A)`;
      }

      if (dvpBtn) {
        dvpBtn.hidden = !(st.voice || (st.vp && st.vp.length));
      }
      if (st.openPop === "vp") renderVpPop();

      if (dzlbl) dzlbl.textContent = `${Math.round((st.zoom || 1) * 100)}%`;

      if (dlaserBtn) {
        dlaserBtn.classList.toggle("is-active", Boolean(st.laser));
        dlaserBtn.setAttribute("aria-pressed", st.laser ? "true" : "false");
      }
      if (dpenBtn) {
        dpenBtn.classList.toggle("is-active", Boolean(st.pen));
        dpenBtn.setAttribute("aria-pressed", st.pen ? "true" : "false");
      }
      if (deraserBtn) {
        deraserBtn.hidden = !(st.pen || st.hasInk);
        deraserBtn.classList.toggle("is-active", Boolean(st.eraser));
        deraserBtn.setAttribute("aria-pressed", st.eraser ? "true" : "false");
      }
      if (dclearBtn) dclearBtn.hidden = !st.hasInk;

      if (dpetBtn) {
        dpetBtn.hidden = isEnd;
        dpetBtn.classList.toggle("is-active", st.petOn);
        dpetBtn.setAttribute("aria-pressed", st.petOn ? "true" : "false");
      }
      if (dcompAside) dcompAside.hidden = !st.petOn || isEnd;

      if (dscorePill) {
        const showScore = Boolean(st.score) && !isEnd;
        dscorePill.hidden = !showScore;
        if (showScore) {
          dscorePill.textContent = st.score;
        }
      }
      if (isInteractive) {
        updateDeckStreak(false);
        syncSlideHints();
      }

      if (dprevBtn) dprevBtn.disabled = curIdx <= 0 && st.step <= 0;
      syncNextBtnState(false);

      syncNotesUI();
      syncBuddyMode(false);
      if (dslideSub) {
        const seenCount = Math.min(total, new Set([...st.seen, ...visited]).size);
        dslideSub.textContent = isInteractive
          ? `Đã trả lời ${Object.keys(st.resultsBySid).length}/${Math.max(1, hasCover ? total - 1 : total)} câu`
          : `Đã xem ${seenCount}/${total} trang`;
      }
      if (drawerOpen) renderSlideDrawer();
      syncDeckEndScreen();
    }

    function updateCompanionChoreography(prevSlideArg, prevStepArg) {
      if (isDeckEndSlide()) {
        stopSayQueue();
        clearDeckIdleTimer();
        return;
      }
      const prevSlide = typeof prevSlideArg === "number" ? prevSlideArg : st.prevSlide;
      const prevStep = typeof prevStepArg === "number" ? prevStepArg : st.prevStep;
      const kind = classifySlide(st.sid, st.i, st.n);
      const slideChanged = st.i !== prevSlide;
      const stepChanged = !slideChanged && st.step !== prevStep;
      const scoreChanged = Boolean(st.score && st.score !== st.prevScore);
      const lecturePlaying = Boolean(st.lg.has && st.lg.on && !st.lg.paused);
      const stoppedLecture = !lecturePlaying && st.wasLecturePlaying && !slideChanged;
      st.wasLecturePlaying = lecturePlaying;
      if (slideChanged) {
        stopSayQueue();
        st.sayText = "";
        st.sayDone = false;
        st.pendingWait = "";
        st.lastAnswerOk = null;
      }

      st.baseMood = "idle";

      if (scoreChanged) {
        stopSayQueue();
        st.prevScore = st.score;
        const scoreMatch = String(st.score || "").match(/(\d+)\s*(?:\/|điểm|pts)/i);
        const scoreNum = scoreMatch ? Number(scoreMatch[1]) : 0;
        if (scoreNum <= 0) return;
        st.lastCueKey = `score:${st.i}:${st.score}`;
        if (isInteractive && Date.now() - st.lastAnswerAt < 900) return;
        st.deckWrongStreak = 0;
        if (st.soundOn) playTone("ok");
        setDeckCompanion(scoreNum >= 2 ? "clap" : "excited", `Tuyệt quá! Điểm hiện tại: ${st.score}`, "is-ok", false, scoreNum >= 2 ? "Vỗ tay" : "Phấn khởi");
        return;
      }

      const glText = getSlideLectureText();
      const cueKey = `${st.i}:${st.step}:${kind}:${lecturePlaying ? 1 : 0}:${st.lg.wait ? 1 : 0}:${glText ? 1 : 0}`;
      if (cueKey === st.lastCueKey) return;
      st.lastCueKey = cueKey;

      if (stoppedLecture) {
        stopSayQueue();
        st.sayText = "";
        st.sayDone = false;
        st.pendingWait = "";
        if (dbubbleEl && dbubbleEl.classList.contains("is-say") && dbubbleEl.textContent.trim()) {
          applyDeckAvatar("idle", true);
        } else {
          const resumeActs = (dplayBtn && !dplayBtn.hidden)
            ? [{ label: "Nghe tiếp", kind: "pri", onClick: () => dplayBtn.click() }]
            : null;
          setDeckCompanion("idle", "Bấm Giảng bài khi em muốn nghe tiếp nhé!", "", true, resumeActs);
        }
        return;
      }
      if (lecturePlaying) {
        if (st.saySpeaking || st.sayText) return;
        if (glText) {
          playSayQueue(glText);
          return;
        }
        setDeckCompanion("talking", "Lắng nghe mình giảng phần này nhé!", "", false);
        return;
      }
      if (st.lg.wait) {
        if (st.saySpeaking) {
          st.pendingWait = "Đến lượt em làm bài!";
          return;
        }
        setDeckCompanion("thinking", "Đến lượt em làm bài!", "is-hint", true);
        return;
      }
      if (glText) {
        if (glText !== st.sayText || (!st.saySpeaking && !st.sayDone)) {
          playSayQueue(glText);
        }
        return;
      }
      if (kind === "final") {
        if (!st.celebratedFinal) {
          st.celebratedFinal = true;
          if (st.soundOn) playTone("win");
        }
        setDeckCompanion("celebrating", "Chúc mừng em đã hoàn thành bài giảng!", "is-ok", false, "Ăn mừng");
        return;
      }
      if (stepChanged && st.step > prevStep) {
        setDeckCompanion("excited", "Hay lắm! Cùng xem bước tiếp theo nào!", "is-ok", false, "Phấn khởi");
        return;
      }
      if (kind === "cover") {
        const startActs = isInteractive
          ? [{ label: "Bắt đầu ngay", kind: "pri", onClick: () => sendCmd({ id: "bn" }) }]
          : null;
        setDeckCompanion("wave", isInteractive ? "Sẵn sàng chưa? Cùng chinh phục thử thách nhé!" : "Chào mừng em đến với bài học hôm nay!", "is-ok", false, startActs);
        return;
      }
      if (kind === "warmup") {
        setDeckCompanion("talking", "Khởi động nhẹ nhàng cùng mình nhé!", "", false, "Đang nói");
        return;
      }
      if (kind === "practice") {
        setDeckCompanion("talking", "Em suy nghĩ kỹ trước khi chọn nhé!", "is-hint", false);
        return;
      }
      setDeckCompanion("talking", "Chú ý điểm chính trên trang này nha!", "", false, "Đang nói");
    }

    function inferDeckFeedbackOk(d) {
      if (d.ok === true) return true;
      if (d.ok === false) return false;
      const raw = typeof d.text === "string" ? d.text.trim() : "";
      if (raw) {
        if (/^[✓✔✅]/.test(raw) || /^(đúng rồi|chính xác|giỏi quá|tuyệt vời|xuất sắc|rất tốt|hoàn hảo|chuẩn rồi|good job|great|correct|well done|awesome|nice|right|yes\b)/i.test(raw)) {
          return true;
        }
        if (/^[✗✘✖×❌]/.test(raw) || /^(chưa đúng|sai rồi|chưa chính xác|thử lại|tiếc quá|không đúng|gần đúng|cố lên|try again|not quite|oops|wrong|incorrect|almost)/i.test(raw)) {
          return false;
        }
      }
      if (Date.now() - st.lastAnswerAt < 1500 && typeof st.lastAnswerOk === "boolean") {
        return st.lastAnswerOk;
      }
      return null;
    }

    function handleXeMeta(sourceWin, d) {
      if (!isInteractive || !d || d.type !== "tn-xe-meta") return;
      const activeNf = getActiveXeIframe();
      if (activeNf && sourceWin === activeNf.contentWindow) {
        st.xeMeta = {
          known: true,
          hasCheck: Boolean(d.hasCheck),
          done: Boolean(d.done),
          hasRead: Boolean(d.hasRead)
        };
        if (d.done && st.sid) st.doneSids[st.sid] = true;
        syncActiveSlideReadBtn(st.xeMeta.hasRead);
        syncNextBtnState(Boolean(d.done));
      }
    }

    function onFrameWinMessage(ev) {
      if (ev && ev.data && ev.data.type === "tn-xe-meta") {
        handleXeMeta(ev.source, ev.data);
      }
    }

    function onMessage(e) {
      if (!e.data) return;
      const d = e.data;
      if (d.type === "tn-xe-meta" && isInteractive) {
        handleXeMeta(e.source, d);
        return;
      }
      if (!frame || e.source !== frame.contentWindow) return;
      if (d.type === "tn-deck-xe-meta" && isInteractive) {
        if (!d.sid || !st.sid || d.sid === st.sid) {
          st.xeMeta = {
            known: true,
            hasCheck: Boolean(d.hasCheck),
            done: Boolean(d.done),
            hasRead: Boolean(d.hasRead)
          };
          if (d.done && st.sid) st.doneSids[st.sid] = true;
          syncActiveSlideReadBtn(st.xeMeta.hasRead);
          syncNextBtnState(Boolean(d.done));
        }
        return;
      }
      if (d.type === "deck-at") {
        noteDeckActivity(false);
        if (typeof d.i === "number" && d.i !== st.i) {
          st.prevSlide = st.i;
          st.i = d.i;
          if (typeof d.sid === "string") st.sid = d.sid;
          st.prevStep = st.step;
          st.step = 0;
          st.deckWrongStreak = 0;
          st.gl = [];
          st.lastCueKey = "";
          st.forceReplayNextSay = false;
          st.pendingWait = "";
          st.xeMeta = { known: false, hasCheck: false, done: false, hasRead: false };
          syncNextBtnState(false);
          stopSayQueue();
          st.sayText = "";
          st.sayDone = false;
          clearCorrectFx(body.querySelector(".tnp-deck-full") || body);
          syncFullscreenSlideBg();
          setTimeout(syncFullscreenSlideBg, 100);
          setTimeout(queryActiveXeMeta, 80);
          setTimeout(queryActiveXeMeta, 260);
          setTimeout(queryActiveXeMeta, 550);
        }
        return;
      }
      if (d.type === "deck-ui") {
        const prevSlide = st.i;
        const prevStep = st.step;
        st.prevSlide = st.i;
        st.prevStep = st.step;
        if (typeof d.i === "number") st.i = d.i;
        if (typeof d.n === "number" && d.n > 0) st.n = d.n;
        if (typeof d.left === "number") st.left = d.left;
        if (typeof d.step === "number") st.step = d.step;
        if (typeof d.sid === "string") st.sid = d.sid;
        if (Array.isArray(d.list) && d.list.length) st.list = d.list;
        if (Array.isArray(d.seen)) d.seen.forEach((idx) => st.seen.add(idx));
        visited.add(st.i);
        st.seen.add(st.i);
        if (d.lg && typeof d.lg === "object") {
          st.lg = {
            has: Boolean(d.lg.has),
            on: Boolean(d.lg.on),
            paused: Boolean(d.lg.paused),
            wait: Boolean(d.lg.wait)
          };
        }
        st.gl = Array.isArray(d.gl) ? d.gl : [];
        st.voice = Boolean(d.voice);
        if (Array.isArray(d.vp)) st.vp = d.vp;
        st.rp = Boolean(d.rp);
        if (typeof d.zoom === "number") st.zoom = d.zoom;
        st.laser = Boolean(d.laser);
        st.pen = Boolean(d.pen);
        st.eraser = Boolean(d.eraser);
        st.hasInk = Boolean(d.hasInk);
        st.score = typeof d.score === "string" ? d.score.trim() : "";
        st.ket = Boolean(d.ket);
        st.ketOn = Boolean(d.ketOn);
        st.notesText = d.notes && typeof d.notes.text === "string" ? d.notes.text.trim() : "";
        if (!st.buddySyncedOnce) {
          st.buddySyncedOnce = true;
          syncBuddyMode(true);
        }
        if (isInteractive && prevSlide !== st.i) {
          st.xeMeta = { known: false, hasCheck: false, done: false, hasRead: false };
        }
        syncDeckUI();
        if (isInteractive && prevSlide !== st.i) {
          setTimeout(queryActiveXeMeta, 60);
          setTimeout(queryActiveXeMeta, 220);
          setTimeout(queryActiveXeMeta, 550);
        }
        updateCompanionChoreography(prevSlide, prevStep);
      } else if (d.type === "deck-say") {
        if (isDeckEndSlide()) return;
        const t = typeof d.t === "string" ? d.t.trim() : "";
        if (d.paused) {
          stopSayQueue();
          st.sayText = "";
          st.sayDone = false;
          st.pendingWait = "";
          const parts = t ? splitSpeechSentences(t) : [];
          if (parts.length) {
            setDeckCompanion("idle", parts[0], "is-say", true);
          } else {
            applyDeckAvatar("idle", true);
          }
        } else if (t && d.noi) {
          if (st.forceReplayNextSay || t !== st.sayText || (!st.saySpeaking && !st.sayDone)) {
            st.forceReplayNextSay = false;
            playSayQueue(t);
          }
        } else if (t && !d.noi) {
          if (!st.saySpeaking) {
            st.sayText = t;
            st.sayDone = true;
            const parts = splitSpeechSentences(t);
            renderSayStep(parts[parts.length - 1] || t);
            applyDeckAvatar("idle", true);
          }
        } else if (!d.noi) {
          if (!st.saySpeaking) {
            st.sayDone = true;
            applyDeckAvatar("idle", true);
          }
        }
      } else if (d.type === "deck-wait") {
        if (isDeckEndSlide()) return;
        const msg = d.t ? String(d.t).trim() : "";
        if (st.saySpeaking) {
          st.pendingWait = msg || "Đến lượt em làm bài!";
        } else if (msg) {
          setDeckCompanion("thinking", msg, "is-hint", true);
        }
      } else if (d.type === "deck-hints" && isInteractive) {
        if (Array.isArray(d.list) && (!d.sid || d.sid === st.sid || !st.sid)) {
          st.hintSlideSid = d.sid || st.sid;
          st.hints = d.list.map((t) => String(t || "").trim()).filter(Boolean);
          st.hintIdx = 0;
          if (dhintCard) {
            dhintCard.hidden = true;
            dhintCard.innerHTML = "";
          }
          if (dhintBtn) {
            const isDoneCur = Boolean(st.sid && st.doneSids[st.sid]) || Boolean(st.xeMeta && st.xeMeta.done);
            const showBtn = st.hints.length > 0 && isInteractiveQuestionSlide() && !isDoneCur && !isDeckEndSlide();
            dhintBtn.hidden = !showBtn;
            if (showBtn) dhintBtn.innerHTML = `${TB_ICONS.bulb}<span>Gợi ý (${st.hints.length})</span>`;
          }
        }
      } else if (d.type === "deck-answer" && isInteractive) {
        const ansSid = String(d.sid || st.sid || "");
        const ok = Boolean(d.ok);
        st.lastAnswerAt = Date.now();
        st.lastAnswerOk = ok;
        deckNudged = false;
        armDeckIdleTimer();
        stopSayQueue();
        if (ansSid && (!Object.prototype.hasOwnProperty.call(st.resultsBySid, ansSid) || ok)) {
          st.resultsBySid[ansSid] = ok;
        }
        if (ansSid) {
          st.checkedSids[ansSid] = true;
          if (ok) {
            st.doneSids[ansSid] = true;
            st.xeMeta.done = true;
          }
        }
        syncNextBtnState(true);
        setTimeout(queryActiveXeMeta, 60);
        if (isFullscreenActive()) {
          showFsFooter(3500, true);
        }
        if (ok) {
          try {
            const deckDoc = frame && frame.contentDocument;
            const curSec = deckDoc && st.sid ? deckDoc.getElementById(st.sid) : deckDoc;
            if (curSec) {
              curSec.querySelectorAll(".xe iframe").forEach((nf) => {
                try {
                  const nd = nf.contentDocument;
                  if (!nd) return;
                  const ckBtn = nd.getElementById("ck") || nd.getElementById("chk");
                  if (ckBtn && !ckBtn.disabled) ckBtn.disabled = true;
                } catch (_) {}
              });
            }
          } catch (_) {}
          st.deckWrongStreak = 0;
          st.streak += 1;
          if (st.streak > st.bestStreak) st.bestStreak = st.streak;
          updateDeckStreak(true);
          if (dscorePill && !dscorePill.hidden) {
            dscorePill.classList.remove("is-pop");
            void dscorePill.offsetWidth;
            dscorePill.classList.add("is-pop");
          }
          const ms = getComboMilestone(st.streak);
          if (ms) {
            st.bonusStars = (st.bonusStars || 0) + ms.bonus;
            if (st.soundOn) playTone("streak", st.streak);
            triggerCorrectFx(body.querySelector(".tnp-deck-full") || body, {
              companionEl: dcompAside,
              progressBarEl: dprogFill,
              streak: st.streak,
              compact: true
            });
            showDeckStreakFx(st.streak, ms.bonus);
            setDeckCompanion("celebrating", ms.praise, "is-ok", false);
          } else {
            if (st.soundOn) playTone("ok", st.streak);
            triggerCorrectFx(body.querySelector(".tnp-deck-full") || body, {
              companionEl: dcompAside,
              progressBarEl: dprogFill,
              streak: st.streak,
              compact: false
            });
            setDeckCompanion(st.streak >= 2 ? "clap" : "excited", st.streak >= 2 ? "Đúng liên tiếp! Tuyệt vời!" : "Chính xác! Giỏi lắm!", "is-ok", false);
          }
        } else {
          st.deckWrongStreak = (st.deckWrongStreak || 0) + 1;
          st.streak = 0;
          updateDeckStreak(false);
          if (st.soundOn) playTone("bad");
          if (st.deckWrongStreak >= 2) {
            const hActs = st.hints.length > 0
              ? [{ label: "Mở gợi ý", kind: "pri", onClick: () => { if (dhintBtn) dhintBtn.click(); } }]
              : null;
            setDeckCompanion("encourage", "Không sao đâu! Em thử mở gợi ý nhé!", "is-bad", false, hActs);
          } else {
            setDeckCompanion("sad", "Chưa đúng rồi! Em thử xem lại nhé!", "is-bad", false);
          }
        }
        if (drawerOpen) renderSlideDrawer();
      } else if (d.type === "practice-result" && isInteractive) {
        st.practiceResult = {
          score: Number(d.score) || 0,
          n: Number(d.n) || 0,
          total: Number(d.total) || Math.max(1, hasCoverSlide() ? st.n - 1 : st.n),
          hints: Number(d.hints) || st.hintsUsedCount || 0,
          elapsedSec: st.startedAt ? Math.max(1, Math.round((Date.now() - st.startedAt) / 1000)) : 5
        };
        st.endShown = false;
        syncDeckUI();
      } else if (d.type === "deck-leave") {
        close();
      } else if (d.type === "deck-fb") {
        const txt = typeof d.text === "string" ? d.text.trim() : "";
        if (isInteractive && !txt && (d.ok === true || d.ok === false) && Date.now() - st.lastAnswerAt < 900) return;
        deckNudged = false;
        armDeckIdleTimer();
        stopSayQueue();
        const fbOk = inferDeckFeedbackOk(d);
        const nowFb = Date.now();
        const canFireFbFx = !st.lastFbFxAt || (nowFb - st.lastFbFxAt > 450);
        if (fbOk === true) {
          st.deckWrongStreak = 0;
          if (!isInteractive && canFireFbFx) {
            st.lastFbFxAt = nowFb;
            if (st.soundOn) playTone("ok", 1);
            triggerCorrectFx(body.querySelector(".tnp-deck-full") || body, {
              companionEl: dcompAside,
              progressBarEl: dprogFill,
              streak: 1,
              compact: false
            });
          }
          setDeckCompanion(st.streak >= 3 ? "celebrating" : st.streak >= 2 ? "clap" : "excited", txt || "Chính xác! Giỏi lắm!", "is-ok", false);
        } else if (fbOk === false) {
          st.deckWrongStreak = (st.deckWrongStreak || 0) + 1;
          if (!isInteractive && canFireFbFx) {
            st.lastFbFxAt = nowFb;
            if (st.soundOn) playTone("bad");
          }
          setDeckCompanion(st.deckWrongStreak >= 2 ? "encourage" : "sad", txt || "Chưa đúng rồi! Em thử xem lại nhé!", "is-bad", false);
        } else if (txt) {
          setDeckCompanion("talking", txt, "is-say", false);
        }
      } else if (d.type === "deck-fs") {
        toggleFullscreen();
      } else if (d.type === "deck-ptr") {
        noteDeckActivity(true);
        if (isFullscreenActive()) {
          if ((typeof d.y === "number" && d.y >= 0.86) || d.touch) {
            if (!fsAutoReveal) showFsFooter(1800, false);
          } else if (typeof d.y === "number" && d.y < 0.78) {
            if (fsFootHover) {
              resumeFsFooterTimer(fsAutoReveal ? 1500 : 260);
            } else if (!fsAutoReveal) {
              scheduleFsFooterHide(260);
            }
          }
        }
      } else if (d.type === "deck-list") {
        openSlideDrawer();
      } else if (d.type === "deck-ket-act") {
        if (d.k === "home" || d.k === "back" || d.k === "close") close();
      }
    }

    function onKeyDown(e) {
      if (st.screen !== "stage" || !current || root.hidden || drawerOpen) return;
      const tag = (e.target && e.target.tagName) || "";
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        sendCmd({ id: "bn" });
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        sendCmd({ id: "bp" });
      }
    }

    function onDocClick(e) {
      if (!st.openPop) return;
      if (e.target.closest(".tnp-df-anchor")) return;
      closeDeckPops();
    }

    function onResize() {
      syncBuddyMode(false);
    }

    window.addEventListener("message", onMessage);
    window.addEventListener("resize", onResize);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("click", onDocClick);
    onFsChangeCb = () => {
      syncBuddyMode(false);
      syncFullscreenSlideBg();
      setTimeout(syncFullscreenSlideBg, 120);
    };
    deckPopCloser = closeDeckPops;
    deckHasOpenPop = () => Boolean(st.openPop);
    deckCleanup = () => {
      clearDeckIdleTimer();
      stopSayQueue();
      hideDeckStreakFx();
      if (deckMo) {
        try { deckMo.disconnect(); } catch (_) {}
        deckMo = null;
      }
      if (rpTimer) { clearTimeout(rpTimer); rpTimer = null; }
      closeDeckPops();
      if (deckPopCloser === closeDeckPops) deckPopCloser = null;
      deckHasOpenPop = null;
      onFsChangeCb = null;
      if (boundFrameWin) {
        try { boundFrameWin.removeEventListener("message", onFrameWinMessage); } catch (_) {}
        boundFrameWin = null;
      }
      window.removeEventListener("message", onMessage);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("click", onDocClick);
    };

    function showDeckIntro() {
      st.screen = "intro";
      setIntroRail(true);
      actions.innerHTML = `<button type="button" class="tnp-ic-btn" id="tnp-fs-btn" data-tnp="fs" aria-label="Xem toàn màn hình" title="Xem toàn màn hình" aria-pressed="false">${TB_ICONS.fsEnter}</button>`;
      syncFsBtn();
      if (isInteractive) {
        body.innerHTML = `
          <div class="tnp-intro-shell">
            <section class="tnp-intro tnp-intro--interactive" aria-label="Bắt đầu bài tập tương tác">
              <span class="tnp-intro-dots" aria-hidden="true"></span>
              <div class="tnp-intro-grid">
                <div class="tnp-intro-left">
                  <div class="tnp-intro-badge"><span>${esc(kickerText || "Học tương tác")}</span></div>
                  <h1 class="tnp-intro-title">${esc(displayTitle)}</h1>
                  <p class="tnp-intro-lead">Luyện tập trực quan với kéo thả, chọn đáp án và bạn đồng hành 3D.</p>
                  <div class="tnp-intro-actions">
                    <button type="button" class="tnp-intro-cta" id="tnp-deck-start">${TB_ICONS.rocket}<span>Bắt đầu thử thách</span></button>
                    <div class="tnp-intro-meta">
                      <span>${TB_ICONS.clock}Khoảng ${estMin} phút</span>
                      <span>${TB_ICONS.bulb}Có gợi ý &amp; đọc đề</span>
                    </div>
                  </div>
                </div>
                <div class="tnp-intro-summary">
                  <div class="tnp-sum-head">
                    <div class="tnp-sum-total"><strong>${slideCount}</strong> câu</div>
                    <span class="tnp-sum-pct">Tương tác</span>
                  </div>
                  <ul class="tnp-sum-tiers tnp-intro-milestones">
                    <li><span class="tnp-tier-ic easy">${TB_ICONS.layers}</span><span>Thao tác trực quan</span><b>Chọn · kéo · nối</b></li>
                    <li><span class="tnp-tier-ic mid">${TB_ICONS.bulb}</span><span>Chấm &amp; gợi ý</span><b>Tức thì</b></li>
                    <li><span class="tnp-tier-ic violet">${TB_ICONS.trophySm}</span><span>Săn sao &amp; chuỗi đúng</span><b>Bạn đồng hành</b></li>
                  </ul>
                </div>
              </div>
              <div class="tnp-intro-pet">
                <div class="tnp-intro-bubble">Sẵn sàng chưa? Cùng chinh phục nhé!</div>
                <div class="tnp-intro-stage">${getCompanionMarkup("tnp-deck-intro-av")}</div>
              </div>
            </section>
          </div>`;
      } else {
        body.innerHTML = `
          <div class="tnp-intro-shell">
            <section class="tnp-intro tnp-intro--deck" aria-label="Bắt đầu bài giảng">
              <span class="tnp-intro-dots" aria-hidden="true"></span>
              <div class="tnp-intro-grid">
                <div class="tnp-intro-left">
                  ${kickerText ? `<div class="tnp-intro-badge"><span>${esc(kickerText)}</span></div>` : ""}
                  <h1 class="tnp-intro-title">${esc(titleText)}</h1>
                  <p class="tnp-intro-lead">Bài giảng trực quan với minh họa sinh động và hoạt động tương tác.</p>
                  <div class="tnp-intro-actions">
                    <button type="button" class="tnp-intro-cta" id="tnp-deck-start">${TB_ICONS.play}<span>Bắt đầu bài giảng</span></button>
                    <div class="tnp-intro-meta">
                      <span>${TB_ICONS.clock}Khoảng ${estMin} phút</span>
                    </div>
                  </div>
                </div>
                <div class="tnp-intro-summary">
                  <div class="tnp-sum-head">
                    <div class="tnp-sum-total"><strong>${slideCount}</strong> trang</div>
                    <span class="tnp-sum-pct">Bài giảng</span>
                  </div>
                  <ul class="tnp-sum-tiers tnp-intro-milestones">
                    <li><span class="tnp-tier-ic easy">${TB_ICONS.play}</span><span>Khởi động</span></li>
                    <li><span class="tnp-tier-ic mid">${TB_ICONS.bookOpen}</span><span>Khám phá kiến thức</span></li>
                    <li><span class="tnp-tier-ic hard">${TB_ICONS.rocket}</span><span>Luyện tập &amp; Trò chơi</span></li>
                    <li><span class="tnp-tier-ic gold">${TB_ICONS.trophySm}</span><span>Tổng kết bài học</span></li>
                  </ul>
                </div>
              </div>
              <div class="tnp-intro-pet">
                <div class="tnp-intro-bubble">Chào em! Cùng khám phá bài giảng này nhé!</div>
                <div class="tnp-intro-stage">${getCompanionMarkup("tnp-deck-intro-av")}</div>
              </div>
            </section>
          </div>`;
      }
      const introAv = body.querySelector("#tnp-deck-intro-av");
      if (introAv) {
        try {
          if (typeof introAv.play === "function") introAv.play("talking", false);
          else {
            introAv.removeAttribute("loop");
            introAv.setAttribute("state", "talking");
          }
        } catch (_) {}
      }
      body.querySelector("#tnp-deck-start").addEventListener("click", () => {
        st.screen = "stage";
        st.startedAt = Date.now();
        setIntroRail(false);
        mountDeckStage();
      });
    }

    function mountDeckStage() {
      actions.innerHTML = `
        ${isInteractive ? `<span class="tnp-streak-pill" id="tnp-dstreak-pill" title="Đúng liên tiếp trong bài" hidden>${TB_ICONS.comboBolt}<span class="tnp-streak-lbl">Đúng liên tiếp</span><b id="tnp-dstreak-num">0</b></span>` : ""}
        <span class="tnp-dscore-pill" id="tnp-dscore-pill" hidden></span>
        <button type="button" class="tnp-ic-btn is-active" id="tnp-dpet-btn" aria-label="Ẩn/hiện bạn đồng hành" title="Ẩn/hiện bạn đồng hành" aria-pressed="true">${TB_ICONS.companion}</button>`;

      body.innerHTML = `
        <div class="tnp-deck-full${isInteractive ? " is-interactive" : ""}" id="tnp-deck-full">
          <div class="tnp-progress-track" aria-hidden="true"><span class="tnp-progress-fill" id="tnp-deck-prog" style="width:${Math.round(100 / Math.max(1, slideCount))}%"></span></div>
          <div class="tnp-deck-main">
            <div class="tnp-deck-canvas">
              <div class="tnp-frame">
                <iframe title="${isInteractive ? "Bài tập tương tác" : "Bài giảng"}" src="${BASE}decks/${esc(id)}.html?host=1&amp;v=ne27"
                  sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-modals"
                  allow="fullscreen; autoplay"></iframe>
              </div>
              ${isInteractive ? `<div class="tnp-explain-card is-hint tnp-dhint-card" id="tnp-dhint-card" hidden role="region" aria-label="Gợi ý câu hỏi"></div>` : ""}
              <div class="tnp-deck-notes" id="tnp-deck-notes" hidden role="region" aria-label="Ghi chú bài giảng">
                <div class="tnp-deck-notes-head">
                  <span>${TB_ICONS.notes}<strong>Ghi chú giáo viên</strong></span>
                  <button type="button" class="tnp-drawer-close" id="tnp-dnotes-close" aria-label="Đóng ghi chú">${TB_ICONS.close}</button>
                </div>
                <div class="tnp-deck-notes-body" id="tnp-deck-notes-body"></div>
              </div>
            </div>
            <aside class="tnp-deck-companion" id="tnp-deck-companion" aria-label="Bạn đồng hành 3D">
              <div class="tnp-deck-bubble" id="tnp-deck-bubble">${isInteractive ? "Sẵn sàng chưa? Cùng chinh phục thử thách nhé!" : "Chào mừng em đến với bài học hôm nay!"}</div>
              <div class="tnp-deck-stage" id="tnp-deck-stage">
                ${getCompanionMarkup("tnp-deck-avatar")}
              </div>
            </aside>
            <div class="tnp-deck-end" id="tnp-deck-end" hidden></div>
          </div>
          ${isInteractive ? `<div class="tnp-streak-fx" id="tnp-dstreak-fx" hidden aria-live="polite"></div>` : ""}
          <footer class="tnp-bottom-bar tnp-deck-bb" id="tnp-deck-bb">
            <div class="tnp-deck-bb-inner">
              <div class="tnp-df-left" role="toolbar" aria-label="Công cụ trình chiếu">
                <button type="button" class="tnp-df-pri" id="tnp-dplay-btn" hidden aria-pressed="false" title="Giảng bài (A)">${TB_ICONS.play}<span>Giảng bài</span></button>
                <div class="tnp-df-anchor">
                  <button type="button" class="tnp-df-btn" id="tnp-dvp-btn" hidden aria-label="Ngôn ngữ, phụ đề, giọng, tốc độ" title="Ngôn ngữ, phụ đề, giọng, tốc độ" aria-haspopup="dialog" aria-expanded="false">${TB_ICONS.captions}</button>
                  <div class="tnp-df-pop tnp-vp-pop" id="tnp-dvp-pop" role="dialog" aria-label="Giọng đọc và phụ đề" hidden></div>
                </div>
                <span class="tnp-df-sep" aria-hidden="true"></span>
                <button type="button" class="tnp-df-btn is-ghost" id="tnp-dlaser-btn" aria-label="Con trỏ laser (L)" title="Con trỏ laser (L)" aria-pressed="false">${TB_ICONS.laser}</button>
                <button type="button" class="tnp-df-btn is-ghost" id="tnp-dpen-btn" aria-label="Bút vẽ (Shift+L)" title="Bút vẽ (Shift+L)" aria-pressed="false">${TB_ICONS.pen}</button>
                <button type="button" class="tnp-df-btn is-ghost" id="tnp-deraser-btn" hidden aria-label="Tẩy (E)" title="Tẩy (E)" aria-pressed="false">${TB_ICONS.eraser}</button>
                <button type="button" class="tnp-df-btn is-ghost" id="tnp-dclear-btn" hidden aria-label="Xóa hết nét vẽ" title="Xóa hết nét vẽ">${TB_ICONS.rotate}</button>
                <div class="tnp-df-anchor">
                  <button type="button" class="tnp-df-btn is-ghost" id="tnp-drp-btn" aria-label="Góp ý trang này" title="Góp ý" aria-haspopup="menu" aria-expanded="false">${TB_ICONS.flag}</button>
                  <div class="tnp-df-pop tnp-rp-pop" id="tnp-drp-pop" role="menu" aria-label="Góp ý trang này" hidden></div>
                </div>
                <div class="tnp-df-zoom" role="group" aria-label="Thu phóng">
                  <button type="button" class="tnp-df-btn is-ghost" id="tnp-dzo" aria-label="Thu nhỏ" title="Thu nhỏ (−)">${TB_ICONS.zoomOut}</button>
                  <button type="button" class="tnp-df-zpct" id="tnp-dz0" aria-label="Đặt lại 100%" title="Vừa màn hình (0)">100%</button>
                  <button type="button" class="tnp-df-btn is-ghost" id="tnp-dzi" aria-label="Phóng to" title="Phóng to (+)">${TB_ICONS.zoomIn}</button>
                </div>
                <div class="tnp-df-anchor">
                  <button type="button" class="tnp-df-btn is-ghost" id="tnp-dmore-btn" aria-label="Tùy chọn khác" title="Tùy chọn" aria-haspopup="menu" aria-expanded="false">${TB_ICONS.moreHoriz}</button>
                  <div class="tnp-df-pop tnp-more-pop" id="tnp-dmore-pop" role="menu" aria-label="Tùy chọn trình chiếu" hidden>
                    <button type="button" class="tnp-more-item" id="tnp-dm-notes" role="menuitem" hidden>${TB_ICONS.notes}<span class="tnp-mi-txt">Ghi chú giáo viên</span><kbd>N</kbd></button>
                    <button type="button" class="tnp-more-item" id="tnp-dm-eraser" role="menuitem" hidden>${TB_ICONS.eraser}<span class="tnp-mi-txt">Tẩy</span><kbd>E</kbd></button>
                    <button type="button" class="tnp-more-item" id="tnp-dm-clear" role="menuitem" hidden>${TB_ICONS.rotate}<span class="tnp-mi-txt">Xóa hết nét vẽ</span></button>
                    <button type="button" class="tnp-more-item" id="tnp-dm-list" role="menuitem">${TB_ICONS.grid}<span class="tnp-mi-txt">Danh sách trang</span><kbd>G</kbd></button>
                    <button type="button" class="tnp-more-item" id="tnp-dm-pet" role="menuitem">${TB_ICONS.companion}<span class="tnp-mi-txt">Ẩn bạn đồng hành</span></button>
                    <button type="button" class="tnp-more-item" id="tnp-dm-keys" role="menuitem">${TB_ICONS.keyboard}<span class="tnp-mi-txt">Phím tắt</span><kbd>?</kbd></button>
                  </div>
                </div>
              </div>
              <div class="tnp-df-right">
                <button type="button" class="tnp-df-btn" id="tnp-dprev" aria-label="Trang trước" title="Lùi (←)">${TB_ICONS.chevLeft}</button>
                <button type="button" class="tnp-df-cnt" id="tnp-dnav-btn" aria-label="Danh sách trang" title="Danh sách trang (G)"><span id="tnp-dnav-txt">1/${slideCount}</span></button>
                ${isInteractive ? `<button type="button" class="tnp-hint-btn tnp-dhint-btn" id="tnp-dhint-btn" hidden aria-label="Xem gợi ý" title="Xem gợi ý">${TB_ICONS.bulb}<span>Gợi ý</span></button>` : ""}
                <button type="button" class="tnp-df-pri" id="tnp-dnext" title="Trang tiếp (→)">${TB_ICONS.chevRight}<span>Tiếp</span></button>
                <button type="button" class="tnp-df-btn" id="tnp-fs-btn" data-tnp="fs" aria-label="Xem toàn màn hình" title="Toàn màn hình (F)" aria-pressed="false">${TB_ICONS.fsEnter}</button>
              </div>
            </div>
            <div class="tnp-bb-inner tnp-deck-res-bb" id="tnp-deck-res-bb" hidden></div>
          </footer>
        </div>
        <div class="tnp-drawer-backdrop" id="tnp-drawer-backdrop" hidden>
          <aside class="tnp-drawer tnp-drawer--slides" role="dialog" aria-modal="true" aria-label="Danh sách trang bài giảng">
            <div class="tnp-drawer-head">
              <div class="tnp-drawer-title-wrap">
                <span class="tnp-drawer-ic" aria-hidden="true">${TB_ICONS.layers}</span>
                <div>
                  <strong>Nội dung bài giảng</strong>
                  <div class="tnp-drawer-sub" id="tnp-dslide-sub">Đã xem 1/${slideCount} trang</div>
                </div>
              </div>
              <button type="button" class="tnp-drawer-close" id="tnp-drawer-close" aria-label="Đóng">${TB_ICONS.close}</button>
            </div>
            <div class="tnp-slide-list" id="tnp-slide-list"></div>
          </aside>
        </div>`;

      frame = body.querySelector("iframe");
      deckFull = body.querySelector("#tnp-deck-full");
      deckEndEl = body.querySelector("#tnp-deck-end");
      deckBb = body.querySelector("#tnp-deck-bb");
      deckResBb = body.querySelector("#tnp-deck-res-bb");
      dstreakPill = actions.querySelector("#tnp-dstreak-pill");
      dstreakNum = actions.querySelector("#tnp-dstreak-num");
      dstreakFx = body.querySelector("#tnp-dstreak-fx");
      dhintBtn = body.querySelector("#tnp-dhint-btn");
      dhintCard = body.querySelector("#tnp-dhint-card");
      dscorePill = actions.querySelector("#tnp-dscore-pill");
      dpetBtn = actions.querySelector("#tnp-dpet-btn");
      dnavBtn = body.querySelector("#tnp-dnav-btn");
      dnavTxt = body.querySelector("#tnp-dnav-txt");
      dplayBtn = body.querySelector("#tnp-dplay-btn");
      dvpBtn = body.querySelector("#tnp-dvp-btn");
      dvpPop = body.querySelector("#tnp-dvp-pop");
      dzlbl = body.querySelector("#tnp-dz0");
      dlaserBtn = body.querySelector("#tnp-dlaser-btn");
      dpenBtn = body.querySelector("#tnp-dpen-btn");
      deraserBtn = body.querySelector("#tnp-deraser-btn");
      dclearBtn = body.querySelector("#tnp-dclear-btn");
      drpBtn = body.querySelector("#tnp-drp-btn");
      drpPop = body.querySelector("#tnp-drp-pop");
      dmoreBtn = body.querySelector("#tnp-dmore-btn");
      dmorePop = body.querySelector("#tnp-dmore-pop");
      dmNotes = body.querySelector("#tnp-dm-notes");
      dmEraser = body.querySelector("#tnp-dm-eraser");
      dmClear = body.querySelector("#tnp-dm-clear");
      dmPet = body.querySelector("#tnp-dm-pet");
      dprogFill = body.querySelector("#tnp-deck-prog");
      dnotesCard = body.querySelector("#tnp-deck-notes");
      dnotesBody = body.querySelector("#tnp-deck-notes-body");
      dcompAside = body.querySelector("#tnp-deck-companion");
      dbubbleEl = body.querySelector("#tnp-deck-bubble");
      dstageEl = body.querySelector("#tnp-deck-stage");
      dprevBtn = body.querySelector("#tnp-dprev");
      dnextBtn = body.querySelector("#tnp-dnext");
      drawerBackdrop = body.querySelector("#tnp-drawer-backdrop");
      drawerList = body.querySelector("#tnp-slide-list");
      dslideSub = body.querySelector("#tnp-dslide-sub");

      const deckAv = body.querySelector("#tnp-deck-avatar");
      if (deckAv) {
        deckAv.addEventListener("avatar-end", () => {
          if (st.screen !== "stage") return;
          if (st.saySpeaking) return;
          applyDeckAvatar("idle", true);
        });
      }

      function injectInterIntoDoc(doc) {
        if (!doc || !doc.head) return;
        try {
          if (!doc.getElementById("tn-inter-link")) {
            const lk = doc.createElement("link");
            lk.id = "tn-inter-link";
            lk.rel = "stylesheet";
            lk.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap";
            doc.head.appendChild(lk);
          }
          if (!doc.getElementById("tn-inter-sync")) {
            const stEl = doc.createElement("style");
            stEl.id = "tn-inter-sync";
            stEl.textContent = "body,body *:not(.katex):not(.katex *):not(code):not(pre):not(kbd),svg text,svg tspan{font-family:'Inter',system-ui,-apple-system,sans-serif!important}svg.tn-svg-ic,#stage section svg.tn-svg-ic{display:inline-block!important;width:1.05em!important;height:1.05em!important;vertical-align:-0.17em!important;margin:0 0.12em!important;flex:none;pointer-events:none}svg.tn-svg-ic:only-child,#stage section svg.tn-svg-ic:only-child{margin:0!important}:is(#bar,#ft,#bt,.bt,#ctl,#ac,#btns,#bb) :is(#ck,#chk,#kt){order:99!important;margin-left:auto!important;flex:none!important}.xe-q{visibility:hidden!important;overflow:hidden!important}";
            doc.head.appendChild(stEl);
          }
        } catch (_) {}
      }

      function injectDeckPolish(doc) {
        if (!doc || !doc.head) return;
        try {
          if (doc.getElementById("tn-deck-polish")) return;
          const hasCustomTheme = Boolean(doc.getElementById("tn-hd5p-theme"));
          const rules = [
            "html,body{background-color:var(--tn-slide-bg,transparent)!important;background-image:var(--tn-slide-bg-img,none)!important}",
            "#stage{box-shadow:none!important}",
            "#dk-result{display:none!important}",
            "#stage>section>p[style*='bottom:64px'],#stage>section>p[style*='bottom: 64px']{display:none!important}",
            "#stage section h1,#stage section h2{text-wrap:balance}",
            "#stage section table{border-collapse:separate!important;border-spacing:0!important;border-radius:18px!important;overflow:hidden!important;box-shadow:0 10px 26px -18px rgba(15,42,104,0.22)!important}",
            "#stage section th{font-weight:800!important;letter-spacing:0.01em}",
            "#stage section td,#stage section th{padding:.52em .78em!important}"
          ];
          if (!hasCustomTheme) {
            rules.push(
              "#stage section div[style*='border-radius:2px'],#stage section div[style*='border-radius: 2px']{border-radius:22px!important}",
              "#stage section div[style*='box-shadow:6px 6px 0'],#stage section div[style*='box-shadow: 6px 6px 0'],#stage section div[style*='box-shadow:8px 8px 0'],#stage section div[style*='box-shadow: 8px 8px 0'],#stage section div[style*='box-shadow:4px 4px 0'],#stage section div[style*='box-shadow: 4px 4px 0']{box-shadow:0 16px 36px -20px rgba(15,42,104,0.24),0 2px 0 rgba(15,42,104,0.06)!important;border:1.5px solid rgba(148,163,184,0.28)!important}",
              "#stage>section>div[style*='border-radius:36px'],#stage section div[style*='border-radius:28px']:has(>svg),#stage section div[style*='border-radius:28px']:has(>img){background:#FFFFFF!important;border-color:#DCE7F8!important;box-shadow:0 18px 40px -22px rgba(30,58,138,0.22)!important}",
              "#stage>section p[style*='border-radius:999px']{box-shadow:0 6px 14px -8px rgba(15,23,42,0.24)!important}"
            );
          }
          const stEl = doc.createElement("style");
          stEl.id = "tn-deck-polish";
          stEl.textContent = rules.join("");
          doc.head.appendChild(stEl);
        } catch (_) {}
      }

      const XE_POLISH_CSS = [
        "#bg{background:#F8FAFC!important;box-shadow:0 18px 40px -22px rgba(79,70,229,0.24)!important;border:4px solid #DDD6FE!important}",
        "button{transition:transform .14s ease,box-shadow .14s ease,background .14s ease,border-color .14s ease,filter .14s ease}",
        ":is(.op,#kp button,.sh,.pc):not(.on):not(.sel):not(.selected):not(.chon):not(.ch):not(.active):not(.act):not(.picked):not(.ok):not(.no):not(.dung):not(.sai):not([aria-pressed=\"true\"]):not([aria-selected=\"true\"]){background:#FFFFFF!important;border-color:#CBD5E1!important;box-shadow:0 6px 0 #E2E8F0,0 10px 22px -14px rgba(15,42,104,0.16)!important}",
        ".op[id^=\"w\"]:not(:has(*)):not(.on):not(.sel):not(.ok):not(.no):not(.tn-try-no),.sl:not(.ok):not(.no):not(.dung):not(.sai):not(.tn-try-no){background:#F8FAFC!important;border:3.5px dashed #94A3B8!important;box-shadow:inset 0 2px 6px rgba(15,23,42,0.05)!important}",
        ".sl:has(span:not(:empty)):not(.ok):not(.no):not(.dung):not(.sai):not(.tn-try-no){background:#FFFFFF!important;border:3.5px solid #93C5FD!important;box-shadow:0 5px 0 #DBEAFE!important}",
        ":is(.op,.sh,.pc,#kp button):hover:not(:disabled):not(.on):not(.sel):not(.selected):not(.chon):not(.ch):not(.active):not(.act):not(.picked):not(.ok):not(.no):not(.dung):not(.sai):not([aria-pressed=\"true\"]):not([aria-selected=\"true\"]):not(.tn-try-no){transform:translateY(-3px)!important;border-color:#818CF8!important;box-shadow:0 9px 0 rgba(99,102,241,0.18)!important}",
        ":is(.op,.sh,.pc,#kp button):active:not(:disabled){transform:translateY(2px)!important;box-shadow:0 2px 0 rgba(99,102,241,0.16)!important}",
        ":is(.op,.sh,.pc,.o,.cd,.tl,.pa):is(.on,.sel,.selected,.chon,.ch,.active,.act,.picked,[aria-pressed=\"true\"],[aria-selected=\"true\"]):not(.ok):not(.no):not(.dung):not(.sai):not(.tn-try-no){border-color:#2563EB!important;background:#EFF6FF!important;color:#1E3A8A!important;box-shadow:0 0 0 4px rgba(59,130,246,0.28),0 6px 0 #93C5FD!important;transform:translateY(-2px)!important}",
        ":is(.op,.sh,.pc,.o,.opt,.cd,.tl,.pa,.sl,.it,#box,#in,select):is(.ok,.dung,.right,.good){border:4px solid #16A34A!important;background:#DCFCE7!important;color:#14532D!important;box-shadow:0 0 0 4px rgba(34,197,94,0.24),0 6px 0 #86EFAC!important}",
        ":is(.sl,.op,.o,.opt):is(.ok,.dung,.right,.good) :is(i,b){background:#16A34A!important;border-color:#15803D!important;color:#FFFFFF!important}",
        ":is(.op,.sh,.pc,.o,.opt,.cd,.tl,.pa,.sl,.it,#box,#in,select):is(.no,.sai,.wrong,.bad,.tn-try-no){border:4px solid #E11D48!important;background:#FFE4E6!important;color:#881337!important;box-shadow:0 0 0 4px rgba(244,63,94,0.24),0 6px 0 #FDA4AF!important}",
        ":is(.sl,.op,.o,.opt):is(.no,.sai,.wrong,.bad,.tn-try-no) :is(i,b){background:#E11D48!important;border-color:#BE123C!important;color:#FFFFFF!important}",
        "body:has(.rw) #bg{background:transparent!important;border:none!important;box-shadow:none!important}",
        "body:has(.rw) #a{left:8px!important;right:8px!important;top:8px!important;bottom:8px!important}",
        ".rw,.rw.ok,.rw.no{background:#FFFFFF!important;border:2px solid #DCE8FA!important;border-radius:24px!important;padding:14px 20px 14px 30px!important;margin-bottom:14px!important;box-shadow:0 8px 20px -14px rgba(15,42,104,0.14)!important;color:#0F172A!important;gap:14px!important;animation:none!important}",
        ".rw:last-child{margin-bottom:0!important}",
        ".rw span{color:#0F172A!important;font-weight:700!important}",
        ".rw button{border-radius:999px!important;border:2.5px solid #D8E6FB!important;background:#F8FBFF!important;color:#13347C!important;font-weight:700!important;padding:8px 28px!important;box-shadow:0 4px 0 #E2ECFB!important;white-space:nowrap!important}",
        ".rw:not(.ok):not(.no) button:hover:not(:disabled):not(.on){border-color:#60A5FA!important;background:#EFF6FF!important;transform:translateY(-2px)!important;box-shadow:0 6px 0 #DBEAFE!important}",
        ".rw:not(.ok):not(.no) button.on:not(.tn-try-no){border-color:#2563EB!important;background:#EAF3FF!important;color:#1D4ED8!important;box-shadow:0 4px 0 #BFDBFE!important;transform:translateY(-1px)!important}",
        ".rw.ok button.on{border-color:#16A34A!important;background:#DCFCE7!important;color:#15803D!important;box-shadow:0 4px 0 #86EFAC!important;animation:tnOkPop .38s cubic-bezier(.22,1.28,.36,1)}",
        ".rw.ok button:not(.on){opacity:.48!important}",
        ".rw.no button.on,.rw button.on.tn-try-no{border-color:#E11D48!important;background:#FFE4E6!important;color:#BE123C!important;box-shadow:0 4px 0 #FDA4AF!important}",
        ".rw.no:has(button:nth-of-type(2):last-of-type) button:not(.on){border-color:#16A34A!important;background:#DCFCE7!important;color:#15803D!important;box-shadow:0 4px 0 #86EFAC!important}",
        "#box[style*=\"2B8A3E\"],#box[style*=\"43, 138, 62\"]{background:#DCFCE7!important;border:4px solid #16A34A!important;color:#14532D!important;box-shadow:0 0 0 4px rgba(34,197,94,0.24)!important}",
        ":is(.cl,.col):has(>.it),:is(.cl,.col):has(>.sl){display:flex!important;flex-direction:column!important;gap:14px!important}",
        ":is(.cl,.col):has(>.it)>.it,:is(.cl,.col):has(>.sl)>.sl{min-height:var(--tn-eq-h,76px)!important;height:var(--tn-eq-h,auto)!important;box-sizing:border-box!important;display:flex!important;align-items:center!important;margin-bottom:0!important}",
        ":is(#bar,#ft,#bt,.bt,#ctl,#ac,#btns,#bb) :is(#ck,#chk,#kt){order:99!important;margin-left:auto!important;flex:none!important}",
        "#panel>#chk,.box>#chk{align-self:flex-end!important;margin-left:auto!important}",
        "#rd,#spk{background:linear-gradient(180deg,#FFE066 0%,#FFD23F 100%)!important;color:#1E293B!important;border:0!important;box-shadow:0 5px 0 #EAB308,0 10px 20px -10px rgba(234,179,8,0.42)!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:10px!important}",
        "#rd{padding:10px 28px!important}",
        "#rd:hover:not(:disabled),#spk:hover:not(:disabled){filter:brightness(1.03)!important;transform:translateY(-2px)!important}",
        "#rd:active:not(:disabled),#spk:active:not(:disabled){transform:translateY(2px)!important;box-shadow:0 2px 0 #EAB308!important}",
        "#ck,#chk{background:linear-gradient(180deg,#3B82F6 0%,#2563EB 100%)!important;color:#FFFFFF!important;border:0!important;box-shadow:0 6px 0 #1D4ED8,0 12px 24px -10px rgba(37,99,235,0.45)!important}",
        "#ck{padding:10px 42px!important}",
        "#ck:hover:not(:disabled),#chk:hover:not(:disabled){filter:brightness(1.05)!important;transform:translateY(-2px)!important}",
        "#ck:active:not(:disabled),#chk:active:not(:disabled){transform:translateY(2px)!important;box-shadow:0 2px 0 #1D4ED8!important}",
        "#rs:not([hidden]){background:#F8FAFC!important;border:3px solid #CBD5E1!important;color:#334155!important;box-shadow:0 5px 0 #E2E8F0!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:10px!important}",
        "#rs:hover:not(:disabled){background:#FFFFFF!important;border-color:#94A3B8!important;transform:translateY(-2px)!important}",
        "#ck:disabled,#chk:disabled{opacity:0.45!important;box-shadow:none!important;filter:saturate(0.5)!important;cursor:default!important;transform:none!important}",
        "#pl{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:10px!important}",
        "[hidden],#rs[hidden],#rd[hidden],#spk[hidden],#pl[hidden]{display:none!important}",
        ".cf{display:none!important}",
        "@keyframes tnOkPop{0%{transform:scale(1)}42%{transform:scale(1.032)}100%{transform:scale(1)}}",
        ":is(.op,.sl,.o,.opt,#box):is(.ok,.dung,.right,.good){animation:tnOkPop .38s cubic-bezier(.22,1.28,.36,1)}",
        "#ck,#chk,#rd,#spk,#rs{display:none!important}",
        "#bar:not(:has(#pl)):not(:has(#btn)),#ft:not(:has(#pl)):not(:has(#btn)),#ctl:not(:has(#pl)):not(:has(#btn)){display:none!important}",
        "body:has(#bar):not(:has(#pl)):not(:has(#btn)) #a{bottom:28px!important}"
      ].join("");

      const XE_POLISH_JS = `(function(){if(window.__tnXeJs)return;window.__tnXeJs=1;function rep(){try{var ck=document.getElementById("ck")||document.getElementById("chk"),rd=document.getElementById("rd")||document.getElementById("spk"),pl=document.getElementById("pl"),rs=document.getElementById("rs");var hasRd=!!(rd&&!rd.hidden&&rd.style.display!=="none");var isDone=!!(ck&&ck.disabled&&(window.__tnXeChecked||document.querySelector("#a .ok,#a .no,#a .dung,#a .sai,#a .right,#a .wrong")||(rs&&!rs.hidden)));var msg={type:"tn-xe-meta",hasCheck:!!ck,checkDisabled:!!(ck&&ck.disabled),hasRead:hasRd,hasAudio:!!(pl&&!pl.hidden),done:isDone};var ts=[];if(window.parent&&window.parent!==window)ts.push(window.parent);try{if(window.parent&&window.parent.parent&&ts.indexOf(window.parent.parent)<0&&window.parent.parent!==window)ts.push(window.parent.parent)}catch(_){}try{if(window.top&&ts.indexOf(window.top)<0&&window.top!==window)ts.push(window.top)}catch(_){}for(var i=0;i<ts.length;i++){try{ts[i].postMessage(msg,"*")}catch(_){}}}catch(_){}}function eq(){try{var a=document.getElementById("a");if(!a||a.dataset.tnEqBusy==="1")return;var L=a.querySelectorAll(".cl>.it,.col>.it"),R=a.querySelectorAll(".cl>.sl,.col>.sl");if(!L.length||!R.length)return;a.dataset.tnEqBusy="1";a.style.removeProperty("--tn-eq-h");var m=0,i;for(i=0;i<L.length;i++)m=Math.max(m,Math.ceil(L[i].getBoundingClientRect().height));for(i=0;i<R.length;i++)m=Math.max(m,Math.ceil(R[i].getBoundingClientRect().height));var rp=R[0].parentElement;if(rp){var pr=R[0].cloneNode(true);pr.removeAttribute("id");pr.classList.remove("ok","no","dung","sai","tn-try-no");pr.style.cssText="position:absolute!important;left:0!important;right:0!important;top:0!important;visibility:hidden!important;pointer-events:none!important;height:auto!important;min-height:0!important;margin:0!important;z-index:-1!important";var ps=pr.querySelector("span"),pos=getComputedStyle(rp).position;if(!pos||pos==="static")rp.style.position="relative";rp.appendChild(pr);try{for(i=0;i<L.length;i++){if(ps)ps.textContent=L[i].textContent||"";else pr.textContent=L[i].textContent||"";m=Math.max(m,Math.ceil(pr.getBoundingClientRect().height))}}finally{pr.remove()}}var rows=Math.max(L.length,R.length),ah=a.clientHeight;if(ah>0&&rows>0){var mf=Math.floor((ah-14*(rows-1))/rows);if(mf>=56&&m>mf)m=mf}a.style.setProperty("--tn-eq-h",Math.max(66,m)+"px")}catch(_){}finally{var b=document.getElementById("a");if(b)b.dataset.tnEqBusy="0"}}function vc(){var de=document.documentElement;if(!de||de.dataset.tnVcBusy==="1")return;de.dataset.tnVcBusy="1";try{var box=document.getElementById("app")||document.getElementById("root"),a=document.getElementById("a"),bg=document.getElementById("bg"),bar=document.getElementById("bar"),i,cs,cr,minT,maxB,dy;if(box){var H=box.clientHeight,br=box.getBoundingClientRect(),bt=parseFloat(getComputedStyle(box).borderTopWidth)||0,els=[],skipId=/^(bar|bg|chk|ck|fb|ex|rst|retry)$/,skipCls=/\b(star|cf)\b/;for(i=0;i<box.children.length;i++){var ch=box.children[i],tg=ch.tagName;if(tg==="SCRIPT"||tg==="STYLE"||(ch.id&&skipId.test(ch.id))||(ch.className&&typeof ch.className==="string"&&skipCls.test(ch.className)))continue;cs=getComputedStyle(ch);if(cs.display==="none"||cs.visibility==="hidden")continue;if(ch.dataset.tnOrigMt===undefined)ch.dataset.tnOrigMt=String(parseFloat(cs.marginTop)||0);ch.style.marginTop=ch.dataset.tnOrigMt+"px";els.push(ch)}minT=1e9;maxB=-1e9;for(i=0;i<els.length;i++){cr=els[i].getBoundingClientRect();if(cr.height<2)continue;var t0=cr.top-br.top-bt,b0=cr.bottom-br.top-bt;if(t0<minT)minT=t0;if(b0>maxB)maxB=b0}if(maxB>minT&&H>(maxB-minT)+16){dy=Math.round((H-(maxB-minT))/2-minT);if(dy>4){for(i=0;i<els.length;i++)els[i].style.marginTop=(parseFloat(els[i].dataset.tnOrigMt)+dy)+"px"}}}else if(a&&bg){var acs=getComputedStyle(a);if(!((acs.display==="flex"&&acs.flexDirection!=="column")||acs.display==="grid")){if(a.dataset.tnOrigPt===undefined)a.dataset.tnOrigPt=String(parseFloat(acs.paddingTop)||0);var origPt=parseFloat(a.dataset.tnOrigPt)||0;a.style.paddingTop=origPt+"px";var aH=a.clientHeight,ar=a.getBoundingClientRect();minT=1e9;maxB=-1e9;for(i=0;i<a.children.length;i++){var ac=a.children[i],atg=ac.tagName;if(atg==="SCRIPT"||atg==="STYLE")continue;cs=getComputedStyle(ac);if(cs.display==="none"||cs.visibility==="hidden")continue;cr=ac.getBoundingClientRect();if(cr.height<2)continue;var ct=cr.top-ar.top,cb=cr.bottom-ar.top;if(ct<minT)minT=ct;if(cb>maxB)maxB=cb}if(maxB>minT){var sp=aH-(maxB-minT);if(sp>20){a.style.boxSizing="border-box";a.style.paddingTop=(origPt+Math.round(sp/2))+"px"}}}}else if(a&&!bg&&bar&&getComputedStyle(bar).display==="none"){var vH=de.clientHeight,ex=document.getElementById("ex"),tgts=ex?[a,ex]:[a];for(i=0;i<tgts.length;i++){cs=getComputedStyle(tgts[i]);if(tgts[i].dataset.tnOrigMt===undefined)tgts[i].dataset.tnOrigMt=String(parseFloat(cs.marginTop)||0);tgts[i].style.marginTop=tgts[i].dataset.tnOrigMt+"px"}var ar2=a.getBoundingClientRect(),exb=ex?ex.getBoundingClientRect().bottom:0;minT=ar2.top;maxB=Math.max(ar2.bottom,exb);if(maxB>minT&&vH>(maxB-minT)+16){dy=Math.round((vH-(maxB-minT))/2-minT);if(dy>6){for(i=0;i<tgts.length;i++)tgts[i].style.marginTop=(parseFloat(tgts[i].dataset.tnOrigMt)+dy)+"px"}}}}catch(_){}finally{de.dataset.tnVcBusy="0"}}function clr(){var xs=document.querySelectorAll("#a .tn-try-no");for(var i=0;i<xs.length;i++)xs[i].classList.remove("tn-try-no")}function onAct(){clr();setTimeout(rep,20)}function init(){var a=document.getElementById("a");if(a){a.addEventListener("click",onAct,true);a.addEventListener("input",onAct,true);a.addEventListener("change",onAct,true);if(window.MutationObserver){var mo=new MutationObserver(function(){if(a.dataset.tnEqBusy!=="1"){eq();vc()}});mo.observe(a,{childList:true})}}var rs=document.getElementById("rs");if(rs)rs.addEventListener("click",function(){window.__tnXeChecked=0;clr();setTimeout(rep,30)},true);document.addEventListener("click",function(e){var bt=e.target&&e.target.closest?e.target.closest("#ck,#chk"):null;if(!bt)return;window.__tnXeChecked=1;setTimeout(function(){try{var fb=document.getElementById("fb"),rt=document.getElementById("a");if(fb&&rt){var tx=(fb.textContent||"").trim();var w=(/^✗/.test(tx)||/chưa đúng|gần đúng|sai|not quite|try again|almost/i.test(tx))&&!/em làm xong|finish|bấm số|đáp án đúng|right answer/i.test(tx);if(w&&!rt.querySelector(".ok,.no,.dung,.sai,.bad,.right,.wrong")){clr();var s1=rt.querySelectorAll(".op.on,.op.sel,.rw button.on,#box,#in,select");for(var i=0;i<s1.length;i++)s1[i].classList.add("tn-try-no");var sls=rt.querySelectorAll(".sl");for(var j=0;j<sls.length;j++){var sp=sls[j].querySelector("span");if(sp&&(sp.textContent||"").trim().length>0)sls[j].classList.add("tn-try-no")}}}}catch(_){}rep()},0)});window.addEventListener("message",function(ev){var d=ev&&ev.data;if(!d||!d.type)return;if(d.type==="tn-xe-check"){var now=Date.now();if(now-(window.__tnLastCk||0)<180)return;window.__tnLastCk=now;window.__tnXeChecked=1;var ck=document.getElementById("ck")||document.getElementById("chk");if(ck&&!ck.disabled)ck.click();setTimeout(rep,30)}else if(d.type==="tn-xe-read"){var rd=document.getElementById("rd")||document.getElementById("spk");if(rd&&!rd.disabled)rd.click()}else if(d.type==="tn-xe-query"){rep()}});eq();vc();rep();if(window.requestAnimationFrame)requestAnimationFrame(function(){eq();vc();rep()});setTimeout(function(){eq();vc();rep()},120);if(document.fonts&&document.fonts.ready&&document.fonts.ready.then)document.fonts.ready.then(function(){eq();vc()})}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init()})()`;

      const XE_SPEAKER_SVG = `<svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" style="flex:none" aria-hidden="true"><path d="M3 10.2A2.2 2.2 0 0 1 5.2 8h2.5l4.4-3.7a1.3 1.3 0 0 1 2.14 1v13.4a1.3 1.3 0 0 1-2.14 1L7.7 16H5.2A2.2 2.2 0 0 1 3 13.8v-3.6Z"/><path d="M16.9 7.8a1 1 0 0 1 1.4.08 6.4 6.4 0 0 1 0 8.24 1 1 0 0 1-1.56-1.26 4.4 4.4 0 0 0 0-5.72 1 1 0 0 1 .16-1.34Z" opacity=".48"/><path d="M19.6 5.2a1 1 0 0 1 1.4.12 10.2 10.2 0 0 1 0 13.36 1 1 0 0 1-1.54-1.28 8.2 8.2 0 0 0 0-10.8 1 1 0 0 1 .14-1.4Z" opacity=".36"/></svg>`;
      const XE_MUSIC_SVG = `<svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" style="flex:none" aria-hidden="true"><path d="M9.5 6.4 18.8 4a1.2 1.2 0 0 1 1.5 1.16v10.2a3.3 3.3 0 1 1-2-3.03V8.3l-7.3 1.88v7.18a3.3 3.3 0 1 1-2-3.03V7.56a1.2 1.2 0 0 1 .5-.99Z" opacity=".48"/><circle cx="7" cy="17.36" r="3.3"/><circle cx="17" cy="15.36" r="3.3"/></svg>`;
      const XE_ROTATE_SVG = `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" style="flex:none" aria-hidden="true"><path d="M4.6 12a7.4 7.4 0 1 0 2.2-5.2L4.2 9.3"/><path d="M4.2 4.6v4.7h4.7"/></svg>`;

      function polishXeSrcdoc(html) {
        if (!isInteractive || typeof html !== "string" || !html || html.includes("tn-ix-xe-polish")) return html;
        let out = html;
        out = out.replace(/(<button[^>]*\bid=["']rd["'][^>]*>)\s*🔊\s*/gi, `$1${XE_SPEAKER_SVG}<span>`).replace(/(<button[^>]*\bid=["']rd["'][^>]*>[^<]*?<\/svg><span>[^<]*)(<\/button>)/gi, "$1</span>$2");
        out = out.replace(/(<button[^>]*\bid=["']spk["'][^>]*>)\s*🔊\s*(<\/button>)/gi, `$1${XE_SPEAKER_SVG}$2`);
        out = out.replace(/(<button[^>]*\bid=["']pl["'][^>]*>)\s*🎵\s*/gi, `$1${XE_MUSIC_SVG}<span>`).replace(/(<button[^>]*\bid=["']pl["'][^>]*>[^<]*?<\/svg><span>[^<]*)(<\/button>)/gi, "$1</span>$2");
        out = out.replace(/(<button[^>]*\bid=["']pl["'][^>]*>)\s*🔊\s*/gi, `$1${XE_SPEAKER_SVG}<span>`).replace(/(<button[^>]*\bid=["']pl["'][^>]*>[^<]*?<\/svg><span>[^<]*)(<\/button>)/gi, "$1</span>$2");
        out = out.replace(/(<button[^>]*\bid=["']rs["'][^>]*>)\s*↻\s*/gi, `$1${XE_ROTATE_SVG}<span>`).replace(/(<button[^>]*\bid=["']rs["'][^>]*>[^<]*?<\/svg><span>[^<]*)(<\/button>)/gi, "$1</span>$2");
        const styleTag = `<style id="tn-ix-xe-polish">${XE_POLISH_CSS}</style><script id="tn-ix-xe-js">${XE_POLISH_JS}<\/script>`;
        if (/<\/body>/i.test(out)) {
          out = out.replace(/<\/body>/i, `${styleTag}</body>`);
        } else {
          out = out + styleTag;
        }
        return out;
      }

      function hookDeckXeSrcdoc(deckWin) {
        if (!isInteractive || !deckWin || deckWin.__tnXeSrcdocHooked) return;
        try {
          const proto = deckWin.HTMLIFrameElement && deckWin.HTMLIFrameElement.prototype;
          const desc = proto && Object.getOwnPropertyDescriptor(proto, "srcdoc");
          if (!desc || typeof desc.set !== "function") return;
          deckWin.__tnXeSrcdocHooked = true;
          Object.defineProperty(proto, "srcdoc", {
            configurable: true,
            enumerable: desc.enumerable,
            get: desc.get,
            set(val) {
              return desc.set.call(this, polishXeSrcdoc(val));
            }
          });
        } catch (_) {}
      }

      function syncEqualTwoColBoxes(doc) {
        try {
          const aEl = doc.getElementById("a");
          if (!aEl || aEl.dataset.tnEqBusy === "1") return;
          const lefts = Array.from(aEl.querySelectorAll(".cl > .it, .col > .it"));
          const rights = Array.from(aEl.querySelectorAll(".cl > .sl, .col > .sl"));
          if (!lefts.length || !rights.length) return;
          aEl.dataset.tnEqBusy = "1";
          const prevH = aEl.style.getPropertyValue("--tn-eq-h");
          aEl.style.removeProperty("--tn-eq-h");
          let maxH = 0;
          lefts.forEach((el) => {
            maxH = Math.max(maxH, Math.ceil(el.getBoundingClientRect().height));
          });
          rights.forEach((el) => {
            maxH = Math.max(maxH, Math.ceil(el.getBoundingClientRect().height));
          });
          const rParent = rights[0].parentElement;
          if (rParent) {
            const probe = rights[0].cloneNode(true);
            probe.removeAttribute("id");
            probe.classList.remove("ok", "no", "dung", "sai", "tn-try-no");
            probe.style.cssText = "position:absolute!important;left:0!important;right:0!important;top:0!important;visibility:hidden!important;pointer-events:none!important;height:auto!important;min-height:0!important;margin:0!important;z-index:-1!important";
            const pSpan = probe.querySelector("span");
            const rPos = doc.defaultView ? doc.defaultView.getComputedStyle(rParent).position : "";
            if (!rPos || rPos === "static") rParent.style.position = "relative";
            rParent.appendChild(probe);
            try {
              lefts.forEach((itEl) => {
                if (pSpan) pSpan.textContent = itEl.textContent || "";
                else probe.textContent = itEl.textContent || "";
                maxH = Math.max(maxH, Math.ceil(probe.getBoundingClientRect().height));
              });
            } finally {
              probe.remove();
            }
          }
          const rows = Math.max(lefts.length, rights.length);
          const aH = aEl.clientHeight;
          if (aH > 0 && rows > 0) {
            const maxFit = Math.floor((aH - 14 * (rows - 1)) / rows);
            if (maxFit >= 56 && maxH > maxFit) maxH = maxFit;
          }
          const targetH = Math.max(66, maxH);
          const nextVal = `${targetH}px`;
          if (prevH !== nextVal) aEl.style.setProperty("--tn-eq-h", nextVal);
          else aEl.style.setProperty("--tn-eq-h", prevH);
        } catch (_) {} finally {
          const aEl = doc && doc.getElementById("a");
          if (aEl) aEl.dataset.tnEqBusy = "0";
        }
      }

      function bindFirstTryWrongHighlight(doc) {
        try {
          if (!doc.documentElement || doc.documentElement.dataset.tnTryBound === "1") return;
          doc.documentElement.dataset.tnTryBound = "1";
          const clearTry = () => {
            doc.querySelectorAll("#a .tn-try-no").forEach((el) => el.classList.remove("tn-try-no"));
          };
          const aEl = doc.getElementById("a");
          if (aEl) {
            aEl.addEventListener("click", clearTry, true);
            aEl.addEventListener("input", clearTry, true);
            aEl.addEventListener("change", clearTry, true);
          }
          const rsEl = doc.getElementById("rs");
          if (rsEl) rsEl.addEventListener("click", clearTry, true);
          doc.addEventListener("click", (e) => {
            const btn = e.target && e.target.closest ? e.target.closest("#ck, #chk") : null;
            if (!btn) return;
            setTimeout(() => {
              try {
                const fb = doc.getElementById("fb");
                const root = doc.getElementById("a");
                if (!fb || !root) return;
                const txt = (fb.textContent || "").trim();
                const isWrong = (/^✗/.test(txt) || /chưa đúng|gần đúng|sai|not quite|try again|almost/i.test(txt))
                  && !/em làm xong|finish|bấm số|đáp án đúng|right answer/i.test(txt);
                if (!isWrong) return;
                if (root.querySelector(".ok, .no, .dung, .sai, .bad, .right, .wrong")) return;
                clearTry();
                root.querySelectorAll(".op.on, .op.sel, .rw button.on, #box, #in, select").forEach((el) => el.classList.add("tn-try-no"));
                root.querySelectorAll(".sl").forEach((sl) => {
                  const sp = sl.querySelector("span");
                  if (sp && (sp.textContent || "").trim().length > 0) sl.classList.add("tn-try-no");
                });
              } catch (_) {}
            }, 0);
          });
        } catch (_) {}
      }

      function injectXeInteractivePolish(doc) {
        if (!isInteractive || !doc || !doc.head) return;
        try {
          if (!doc.getElementById("tn-ix-xe-polish")) {
            const stEl = doc.createElement("style");
            stEl.id = "tn-ix-xe-polish";
            stEl.textContent = XE_POLISH_CSS;
            doc.head.appendChild(stEl);
          }
          const rd = doc.getElementById("rd");
          if (rd && !rd.dataset.tnIconized) {
            const label = (rd.textContent || "").replace(/^\s*🔊\s*/, "").trim();
            rd.dataset.tnIconized = "1";
            rd.innerHTML = label ? `${XE_SPEAKER_SVG}<span>${esc(label)}</span>` : XE_SPEAKER_SVG;
          }
          const spk = doc.getElementById("spk");
          if (spk && !spk.dataset.tnIconized) {
            const label = (spk.textContent || "").replace(/^\s*🔊\s*/, "").trim();
            spk.dataset.tnIconized = "1";
            spk.innerHTML = label ? `${XE_SPEAKER_SVG}<span>${esc(label)}</span>` : XE_SPEAKER_SVG;
          }
          const pl = doc.getElementById("pl");
          if (pl && !pl.dataset.tnIconized) {
            const rawTxt = pl.textContent || "";
            const isMusic = /🎵/.test(rawTxt);
            const label = rawTxt.replace(/^\s*(?:🎵|🔊)\s*/, "").trim();
            pl.dataset.tnIconized = "1";
            const ic = isMusic ? XE_MUSIC_SVG : XE_SPEAKER_SVG;
            pl.innerHTML = label ? `${ic}<span>${esc(label)}</span>` : ic;
          }
          const rs = doc.getElementById("rs");
          if (rs && !rs.dataset.tnIconized) {
            const label = (rs.textContent || "").replace(/^\s*↻\s*/, "").trim() || "Làm lại";
            rs.dataset.tnIconized = "1";
            rs.innerHTML = `${XE_ROTATE_SVG}<span>${esc(label)}</span>`;
          }
          bindFirstTryWrongHighlight(doc);
          syncEqualTwoColBoxes(doc);
          const aEl = doc.getElementById("a");
          if (aEl && !aEl.dataset.tnEqObs && doc.defaultView && doc.defaultView.MutationObserver) {
            aEl.dataset.tnEqObs = "1";
            const mo = new doc.defaultView.MutationObserver(() => {
              if (aEl.dataset.tnEqBusy === "1") return;
              syncEqualTwoColBoxes(doc);
            });
            mo.observe(aEl, { childList: true });
          }
          if (doc.defaultView && doc.defaultView.requestAnimationFrame) {
            doc.defaultView.requestAnimationFrame(() => syncEqualTwoColBoxes(doc));
          }
          if (doc.fonts && doc.fonts.ready && typeof doc.fonts.ready.then === "function") {
            doc.fonts.ready.then(() => syncEqualTwoColBoxes(doc)).catch(() => {});
          }
        } catch (_) {}
      }

      function syncNestedIframeFonts(deckDoc) {
        if (!deckDoc) return;
        try {
          injectDeckPolish(deckDoc);
          const applyAll = () => {
            deckDoc.querySelectorAll(".xe iframe").forEach((nf) => {
              if (isInteractive && !nf.dataset.tnSrcdocPatched) {
                try {
                  const cur = nf.srcdoc;
                  if (cur && !cur.includes("tn-ix-xe-polish")) {
                    nf.dataset.tnSrcdocPatched = "1";
                    nf.srcdoc = polishXeSrcdoc(cur);
                  }
                } catch (_) {}
              }
              try {
                injectInterIntoDoc(nf.contentDocument);
                injectXeInteractivePolish(nf.contentDocument);
                if (nf.contentWindow) {
                  nf.contentWindow.postMessage({ type: "xe-fb-mode", on: Boolean(st.buddyOn) }, "*");
                }
              } catch (_) {}
              if (!nf.dataset.tnInterBound) {
                nf.dataset.tnInterBound = "1";
                nf.addEventListener("load", () => {
                  try {
                    injectInterIntoDoc(nf.contentDocument);
                    injectXeInteractivePolish(nf.contentDocument);
                    if (nf.contentWindow) {
                      nf.contentWindow.postMessage({ type: "xe-fb-mode", on: Boolean(st.buddyOn) }, "*");
                    }
                    if (isInteractive) { queryActiveXeMeta(); syncNextBtnState(false); }
                  } catch (_) {}
                });
              }
            });
          };
          applyAll();
          if (deckMo) {
            try { deckMo.disconnect(); } catch (_) {}
          }
          if (typeof MutationObserver === "function" && deckDoc.body) {
            deckMo = new MutationObserver(applyAll);
            deckMo.observe(deckDoc.body, { childList: true, subtree: true });
          }
        } catch (_) {}
      }

      frame.addEventListener("load", () => {
        try {
          if (boundFrameWin) {
            try { boundFrameWin.removeEventListener("message", onFrameWinMessage); } catch (_) {}
          }
          boundFrameWin = frame.contentWindow;
          if (boundFrameWin) boundFrameWin.addEventListener("message", onFrameWinMessage);
        } catch (_) {}
        try { hookDeckXeSrcdoc(frame.contentWindow); } catch (_) {}
        sendHello();
        st.buddyOn = null;
        syncBuddyMode(true);
        try { bindDeckAudioLipSync(frame.contentWindow); } catch (_) {}
        try { syncNestedIframeFonts(frame.contentDocument); } catch (_) {}
        syncFullscreenSlideBg();
        setTimeout(syncFullscreenSlideBg, 160);
        if (isInteractive) setTimeout(() => { syncSlideHints(); queryActiveXeMeta(); }, 140);
        try { frame.contentWindow.focus(); } catch (_) {}
      });

      if (dhintBtn && dhintCard) {
        dhintBtn.addEventListener("click", () => {
          if (!st.hints.length) return;
          noteDeckActivity(true);
          closeDeckPops();
          const idxShow = Math.min(st.hintIdx, st.hints.length - 1);
          const text = st.hints[idxShow];
          st.hintIdx = (st.hintIdx + 1) % st.hints.length;
          st.hintsUsedCount = Math.max(st.hintsUsedCount, idxShow + 1);
          const stepLabel = st.hints.length > 1 ? `Bước ${idxShow + 1}/${st.hints.length}` : "";
          dhintCard.hidden = false;
          dhintCard.innerHTML = `
            <div class="tnp-explain-head">
              <div class="tnp-explain-title-wrap">
                <span class="tnp-explain-ic">${TB_ICONS.bulb}</span>
                <span class="tnp-explain-title">Gợi ý cho em</span>
              </div>
              <div class="tnp-dhint-head-r">
                ${stepLabel ? `<span class="tnp-explain-pill">${esc(stepLabel)}</span>` : ""}
                <button type="button" class="tnp-drawer-close tnp-dhint-close" aria-label="Đóng gợi ý">${TB_ICONS.close}</button>
              </div>
            </div>
            <div class="tnp-explain-body">${replaceAppleEmoji(esc(text))}</div>`;
          const closeH = dhintCard.querySelector(".tnp-dhint-close");
          if (closeH) closeH.addEventListener("click", () => { dhintCard.hidden = true; });
          setDeckCompanion("idle", "Mình bật gợi ý nhỏ cho em rồi nè!", "is-hint", true);
        });
      }

      dnavBtn.addEventListener("click", () => { noteDeckActivity(true); closeDeckPops(); openSlideDrawer(); });
      dplayBtn.addEventListener("click", () => {
        noteDeckActivity(false);
        closeDeckPops();
        if (!st.lg.on) st.forceReplayNextSay = true;
        sendCmd({ id: "bg" });
      });
      dvpBtn.addEventListener("click", () => toggleDeckPop("vp"));
      dvpPop.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-tnp-vp]");
        if (!btn) return;
        sendCmd({ vp: btn.dataset.tnpVp });
      });
      body.querySelector("#tnp-dzo").addEventListener("click", () => sendCmd({ id: "zo" }));
      dzlbl.addEventListener("click", () => sendCmd({ id: "z0" }));
      body.querySelector("#tnp-dzi").addEventListener("click", () => sendCmd({ id: "zi" }));
      dlaserBtn.addEventListener("click", () => sendCmd({ id: "blz" }));
      dpenBtn.addEventListener("click", () => sendCmd({ id: "bpen" }));
      deraserBtn.addEventListener("click", () => sendCmd({ id: "bclr" }));
      dclearBtn.addEventListener("click", () => sendCmd({ id: "bclear" }));
      drpBtn.addEventListener("click", () => {
        if (st.rp) {
          closeDeckPops();
          sendCmd({ id: "rpnew" });
        } else {
          toggleDeckPop("rp");
        }
      });
      drpPop.addEventListener("click", (e) => {
        if (!e.target.closest("[data-tnp-rp]")) return;
        st.rpSent = true;
        renderRpPop();
        if (rpTimer) clearTimeout(rpTimer);
        rpTimer = setTimeout(() => {
          rpTimer = null;
          closeDeckPops();
        }, 1200);
      });
      dmoreBtn.addEventListener("click", () => toggleDeckPop("more"));
      dmNotes.addEventListener("click", () => {
        st.notesOpen = !st.notesOpen;
        closeDeckPops();
        syncNotesUI();
      });
      dmEraser.addEventListener("click", () => { closeDeckPops(); sendCmd({ id: "bclr" }); });
      dmClear.addEventListener("click", () => { closeDeckPops(); sendCmd({ id: "bclear" }); });
      body.querySelector("#tnp-dm-list").addEventListener("click", () => { closeDeckPops(); openSlideDrawer(); });
      dmPet.addEventListener("click", () => {
        st.petOn = !st.petOn;
        closeDeckPops();
        syncDeckUI();
      });
      body.querySelector("#tnp-dm-keys").addEventListener("click", () => { closeDeckPops(); sendCmd({ id: "bkeys" }); });
      body.querySelector("#tnp-dnotes-close").addEventListener("click", () => {
        st.notesOpen = false;
        syncNotesUI();
      });
      dpetBtn.addEventListener("click", () => {
        st.petOn = !st.petOn;
        syncDeckUI();
      });
      dprevBtn.addEventListener("click", () => { noteDeckActivity(true); closeDeckPops(); sendCmd({ id: "bp" }); });
      dnextBtn.addEventListener("click", () => {
        noteDeckActivity(false);
        closeDeckPops();
        if (dnextBtn.dataset.mode === "check") {
          let sent = false;
          if (frame && frame.contentWindow) {
            try {
              frame.contentWindow.postMessage({ type: "tn-deck-cmd", cmd: "xe-check" }, "*");
              sent = true;
            } catch (_) {}
          }
          if (!sent) {
            const nf = getActiveXeIframe();
            if (nf && nf.contentWindow) {
              try { nf.contentWindow.postMessage({ type: "tn-xe-check" }, "*"); } catch (_) {}
            }
          }
          return;
        }
        if (st.lg.wait) {
          sendCmd({ id: "lgc" });
        } else if (st.i >= st.n - 1 && st.left <= 0) {
          if (isDeckEndSlide()) {
            close();
          } else if (isInteractive) {
            const totalQ = Math.max(1, hasCoverSlide() ? st.n - 1 : st.n);
            const scoreQ = Object.values(st.resultsBySid).filter(Boolean).length;
            const answeredQ = Object.keys(st.resultsBySid).length;
            st.practiceResult = {
              score: scoreQ,
              n: answeredQ,
              total: totalQ,
              hints: st.hintsUsedCount || 0,
              elapsedSec: st.startedAt ? Math.max(1, Math.round((Date.now() - st.startedAt) / 1000)) : 5
            };
            st.endShown = false;
            syncDeckUI();
          } else {
            if (st.soundOn) playTone("win");
            setDeckCompanion("celebrating", "Hoàn thành rồi! Em giỏi quá!", "is-ok", false, "Ăn mừng");
            setTimeout(() => close(), 900);
          }
        } else {
          sendCmd({ id: "bn" });
        }
      });

      drawerBackdrop.addEventListener("click", (e) => {
        if (e.target === drawerBackdrop || e.target.closest("#tnp-drawer-close")) {
          closeDrawer();
          return;
        }
        const jb = e.target.closest("[data-tnp-djump]");
        if (jb) {
          const targetIdx = Number(jb.dataset.tnpDjump);
          closeDrawer();
          sendCmd({ go: targetIdx });
        }
      });

      syncFsBtn();
      syncDeckUI();
      setDeckCompanion("talking", "Chào mừng em đến với bài học hôm nay!", "", false, "Đang nói");
      armDeckIdleTimer();
    }

    showDeckIntro();
  }

  /* ---------- Bộ câu hỏi ---------- */
  function loadQuizData(id) {
    return new Promise((resolve, reject) => {
      if (window.TN_QUIZ && window.TN_QUIZ[id]) return resolve(window.TN_QUIZ[id]);
      const s = document.createElement("script");
      s.src = `${BASE}quiz/${id}.js?v=ai6`;
      s.onload = () => (window.TN_QUIZ && window.TN_QUIZ[id] ? resolve(window.TN_QUIZ[id]) : reject(new Error("empty")));
      s.onerror = () => reject(new Error("load"));
      document.head.appendChild(s);
    });
  }

  function renderQuiz(body, actions, id) {
    body.innerHTML = `<div class="tnp-quiz"><div class="tnp-loading">Đang tải bài…</div></div>`;
    Promise.all([loadQuizData(id), loadKatex()])
      .then(([data]) => {
        if (!current || current.id !== id) return;
        startQuiz(body.querySelector(".tnp-quiz"), actions, data);
      })
      .catch(() => {
        body.innerHTML = `<div class="tnp-quiz"><div class="tnp-loading">Không tải được bài học này.</div></div>`;
      });
  }

  function renderFigure(it) {
    if (!it) return { box: "", inner: "" };
    if (typeof it.fig === "string" && it.fig.trim().startsWith("<svg")) {
      const inner = `<div class="tnp-fig-svg">${it.fig}</div>`;
      return {
        inner,
        box: `<div class="tnp-fig-box" data-tnp-zoom="1">${inner}<button type="button" class="tnp-zoom-btn" data-tnp-zoom="1" aria-label="Phóng to hình minh họa" title="Phóng to">${TB_ICONS.zoomIn}</button></div>`
      };
    }
    if (it.img) {
      const src = /[./]/.test(it.img) ? it.img : `${BASE}media/${it.img}.webp`;
      const inner = `<img class="tnp-fig-img" src="${esc(src)}" alt="${esc(it.alt || "")}" />`;
      return {
        inner,
        box: `<div class="tnp-fig-box" data-tnp-zoom="1">${inner}<button type="button" class="tnp-zoom-btn" data-tnp-zoom="1" aria-label="Phóng to hình minh họa" title="Phóng to">${TB_ICONS.zoomIn}</button></div>`
      };
    }
    return { box: "", inner: "" };
  }

  function computeTiers(n) {
    if (n <= 0) return { easy: 0, mid: 0, hard: 0 };
    if (n === 1) return { easy: 1, mid: 0, hard: 0 };
    if (n === 2) return { easy: 1, mid: 1, hard: 0 };
    const easy = Math.round(n * 0.42);
    const mid = Math.round(n * 0.33);
    const hard = Math.max(0, n - easy - mid);
    return { easy, mid, hard };
  }

  function formatElapsed(sec) {
    const s = Math.max(1, Math.round(sec || 0));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${rem < 10 ? "0" : ""}${rem}`;
  }

  function renderStar3D(filled) {
    const src = filled
      ? "./assets/illustrations/result-star-gold.png?v=1"
      : "./assets/illustrations/result-star-empty.png?v=1";
    return `<img class="tnp-res-star-img" src="${src}" alt="" aria-hidden="true" draggable="false" />`;
  }

  function getCompanionMarkup(elemId) {
    const stuCfg =
      window.TruongNhaRoles && typeof window.TruongNhaRoles.getStudentAvatarConfig === "function"
        ? window.TruongNhaRoles.getStudentAvatarConfig()
        : null;
    const av3d = window.TruongNhaAvatar3D;
    const sp3d = stuCfg && av3d && av3d.is3D(stuCfg.species) ? stuCfg.species : "fox";
    const out3d = stuCfg && av3d && typeof av3d.normOutfit === "function" ? av3d.normOutfit(stuCfg.outfit) : "none";
    const hat3d = stuCfg && av3d && Array.isArray(av3d.HATS_3D) && av3d.HATS_3D.includes(stuCfg.hat) ? stuCfg.hat : "none";
    const scarf3d = stuCfg && av3d && Array.isArray(av3d.SCARVES_3D) && av3d.SCARVES_3D.includes(stuCfg.scarf) ? stuCfg.scarf : "none";
    const headphones3d = stuCfg && av3d && Array.isArray(av3d.HEADPHONES_3D) && av3d.HEADPHONES_3D.includes(stuCfg.headphones) ? stuCfg.headphones : "none";
    const gls3d = stuCfg && av3d && typeof av3d.normGlasses === "function" ? av3d.normGlasses(stuCfg.glasses) : "none";
    const bag3d = stuCfg && av3d && Array.isArray(av3d.BAGS_3D) && av3d.BAGS_3D.includes(stuCfg.bag) ? stuCfg.bag : "none";
    const shoes3d = stuCfg && av3d && Array.isArray(av3d.SHOES_3D) && av3d.SHOES_3D.includes(stuCfg.shoes) ? stuCfg.shoes : "none";
    const accColorsAttr =
      stuCfg && stuCfg.accColors && typeof stuCfg.accColors === "object"
        ? Object.entries(stuCfg.accColors)
            .filter(([, col]) => col && col !== "default")
            .map(([slot, col]) => `${slot}:${col}`)
            .join(",")
        : "";
    const idAttr = elemId ? ` id="${esc(elemId)}"` : "";
    return `<tn-avatar${idAttr} character="${esc(sp3d)}" outfit="${esc(out3d)}" hat="${esc(hat3d)}" scarf="${esc(scarf3d)}" headphones="${esc(headphones3d)}" glasses="${esc(gls3d)}" bag="${esc(bag3d)}" shoes="${esc(shoes3d)}" acc-colors="${esc(accColorsAttr)}" state="idle" loop interactive></tn-avatar>`;
  }

  function startQuiz(host, actions, data) {
    const items = data.items || [];
    const st = {
      screen: "intro",
      i: 0,
      results: new Array(items.length).fill(null),
      checked: false,
      streak: 0,
      wrongStreak: 0,
      bestStreak: 0,
      bonusStars: 0,
      startedAt: 0,
      scale: 1,
      soundOn: true,
      penOn: false,
      penColor: "#2563EB",
      boardOn: false
    };
    const idlePrompts = [
      "Cùng đọc kỹ câu hỏi nhé!",
      "Mình tin em làm được!",
      "Suy nghĩ kỹ rồi nộp nhé!",
      "Cố lên, mình cổ vũ em!"
    ];

    let mainHost = null;
    let quizFull = null;
    let quizScroll = null;
    let petFloat = null;
    let resAnimRaf = 0;
    let companionStage = null;
    let bubbleEl = null;
    let bottomBar = null;
    let streakPill = null;
    let streakNum = null;
    let qnavTxt = null;
    let zoomLbl = null;
    let penBtn = null;
    let boardBtn = null;
    let soundBtn = null;
    let drawerBackdrop = null;
    let drawerGrid = null;
    let drawerSub = null;
    let drawerProgFill = null;
    let drawerProgPct = null;
    let dsOk = null;
    let dsBad = null;
    let dsLeft = null;
    let progressFill = null;
    let activeQ = null;
    let streakFx = null;
    let streakTimer = null;
    let streakOutTimer = null;
    let quizIdleTimer = null;
    let quizNudged = false;
    let quizNudgeIdx = 0;
    let listenRate = 1;
    let listenPlaying = false;
    let listenBtnRef = null;
    let listenSeq = 0;
    let listenAudio = null;

    function fmtAudioTime(sec) {
      const s = Number.isFinite(sec) && sec > 0 ? Math.floor(sec) : 0;
      const m = Math.floor(s / 60);
      return `${m}:${String(s % 60).padStart(2, "0")}`;
    }

    function normalizeSayText(say) {
      if (Array.isArray(say)) {
        return say
          .map((line) => String(line || "").replace(/^[A-Z][a-zA-Z0-9 .'-]{0,20}:\s*/, "").trim())
          .filter(Boolean)
          .join(" ");
      }
      return String(say || "").trim();
    }

    function syncListenBtn(playing) {
      listenPlaying = Boolean(playing);
      if (!listenBtnRef) return;
      listenBtnRef.classList.toggle("is-playing", listenPlaying);
      listenBtnRef.setAttribute("aria-pressed", listenPlaying ? "true" : "false");
      const ic = listenBtnRef.querySelector(".tnp-listen-ic");
      const lbl = listenBtnRef.querySelector(".tnp-listen-lbl");
      if (ic) ic.innerHTML = listenPlaying ? TB_ICONS.pause : TB_ICONS.play;
      if (lbl) lbl.textContent = listenPlaying ? "Tạm dừng" : "Nghe đoạn thu âm";
    }

    function stopQuizTts() {
      listenSeq++;
      syncListenBtn(false);
      if (listenAudio) {
        try {
          listenAudio.pause();
          listenAudio.removeAttribute("src");
          listenAudio.load();
        } catch (_) {}
        listenAudio = null;
      }
      try {
        if (typeof window !== "undefined" && window.speechSynthesis) {
          window.speechSynthesis.cancel();
        }
      } catch (_) {}
    }

    function clearQuizIdleTimer() {
      if (quizIdleTimer) {
        clearTimeout(quizIdleTimer);
        quizIdleTimer = null;
      }
    }

    function wakeQuizCompanion() {
      quizNudged = false;
      setCompanionMood("excited", "Tuyệt vời! Mình cùng làm tiếp nhé!", "is-ok", false);
      armQuizIdleTimer();
    }

    function armQuizIdleTimer() {
      clearQuizIdleTimer();
      quizIdleTimer = setTimeout(() => {
        quizIdleTimer = null;
        if (!current || !root || root.hidden || st.screen !== "quiz" || st.checked) return;
        quizNudged = true;
        const pIdx = quizNudgeIdx++ % NUDGE_PROMPTS.length;
        const curHints = (items[st.i] && items[st.i].hints) || [];
        const qHintBtn = bottomBar && bottomBar.querySelector("#tnp-hint");
        const canHint = !st.checked && curHints.length > 0 && qHintBtn && !qHintBtn.hidden;
        let msg = NUDGE_PROMPTS[pIdx];
        let acts = [];
        if (canHint) {
          if (pIdx === 2) msg = "Chưa vội đâu, em cần xem gợi ý không?";
          acts = [
            { label: "Xem gợi ý", kind: "pri", onClick: () => { quizNudged = false; qHintBtn.click(); } },
            { label: "Tự làm tiếp", kind: "sec", onClick: wakeQuizCompanion }
          ];
        } else {
          if (pIdx === 0) msg = "Ôi, mình chờ hơi lâu rồi nè… Mình làm tiếp nhé!";
          acts = [{ label: "Làm tiếp nào", kind: "pri", onClick: wakeQuizCompanion }];
        }
        setCompanionMood("sleepy", msg, "is-hint", true, acts);
      }, getIdleNudgeMs());
    }

    function onQuizActivity(e) {
      if (e && e.target && e.target.closest && e.target.closest(".tnp-bub-acts")) return;
      if (st.screen !== "quiz" || st.checked || !root || root.hidden) return;
      if (quizNudged) {
        quizNudged = false;
        setCompanionMood("surprised", "A! Cùng làm tiếp nào!", "", false);
      }
      armQuizIdleTimer();
    }

    const QUIZ_ACT_EVENTS = ["pointerdown", "keydown", "input", "change"];
    QUIZ_ACT_EVENTS.forEach((ev) => host.addEventListener(ev, onQuizActivity, { passive: true }));
    function cancelResAnim() {
      if (resAnimRaf) {
        cancelAnimationFrame(resAnimRaf);
        resAnimRaf = 0;
      }
    }

    quizCleanup = () => {
      cancelResAnim();
      clearQuizIdleTimer();
      stopQuizTts();
      listenBtnRef = null;
      quizNudged = false;
      QUIZ_ACT_EVENTS.forEach((ev) => host.removeEventListener(ev, onQuizActivity));
    };
    let scratchWrap = null;
    let scratchCanvas = null;
    let scratchCtx = null;
    let drawing = false;
    let lastPt = null;

    function resizeScratchCanvas(clearAll) {
      if (!scratchCanvas || !scratchWrap) return;
      const rect = scratchWrap.getBoundingClientRect();
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (!clearAll && scratchCanvas.width === w && scratchCanvas.height === h) return;
      scratchCanvas.width = w;
      scratchCanvas.height = h;
      scratchCtx = scratchCanvas.getContext("2d");
      if (scratchCtx) {
        scratchCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        scratchCtx.lineCap = "round";
        scratchCtx.lineJoin = "round";
        scratchCtx.lineWidth = 3.2;
        scratchCtx.strokeStyle = st.penColor;
      }
    }

    function clearScratch() {
      if (!scratchCanvas || !scratchCtx) return;
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      scratchCtx.clearRect(0, 0, scratchCanvas.width / dpr, scratchCanvas.height / dpr);
    }

    function setPenOpen(open) {
      st.penOn = Boolean(open);
      if (scratchWrap) scratchWrap.hidden = !st.penOn;
      if (penBtn) {
        penBtn.classList.toggle("is-active", st.penOn);
        penBtn.setAttribute("aria-pressed", st.penOn ? "true" : "false");
      }
      if (st.penOn) resizeScratchCanvas(false);
    }

    scratchCloser = () => {
      if (!st.penOn) return false;
      setPenOpen(false);
      return true;
    };

    function applyScale() {
      if (mainHost) {
        mainHost.style.setProperty("--tnp-font-scale", String(st.scale));
      }
      if (zoomLbl) {
        zoomLbl.textContent = Math.round(st.scale * 100) + "%";
      }
      if (activeQ && typeof activeQ.relayout === "function") {
        activeQ.relayout();
      }
    }

    function hideStreakFx() {
      if (streakTimer) { clearTimeout(streakTimer); streakTimer = null; }
      if (streakOutTimer) { clearTimeout(streakOutTimer); streakOutTimer = null; }
      if (streakFx) {
        streakFx.hidden = true;
        streakFx.classList.remove("is-show", "is-out");
        streakFx.innerHTML = "";
      }
    }

    function triggerStreakCelebration(count, bonusAwarded) {
      if (!streakFx) return;
      hideStreakFx();
      const sparks = [
        [-170, -110, "-28deg", "#4F46E5", "is-pill", "0.02s"],
        [168, -104, "32deg", "#FACC15", "is-dot", "0.05s"],
        [-195, 16, "48deg", "#22C55E", "is-pill", "0.04s"],
        [192, 18, "-42deg", "#38BDF8", "is-pill", "0.07s"],
        [-152, 118, "24deg", "#A855F7", "is-dot", "0.06s"],
        [154, 112, "-30deg", "#FB7185", "is-pill", "0.03s"],
        [-84, -148, "18deg", "#38BDF8", "is-dot", "0.01s"],
        [88, -144, "-22deg", "#22C55E", "is-pill", "0.06s"],
        [-92, 146, "-40deg", "#FACC15", "is-pill", "0.05s"],
        [90, 142, "36deg", "#4F46E5", "is-dot", "0.08s"],
        [-228, -52, "-16deg", "#FB7185", "is-dot", "0.09s"],
        [226, -48, "20deg", "#A855F7", "is-dot", "0.04s"],
        [0, -162, "12deg", "#F59E0B", "is-pill", "0.03s"],
        [0, 158, "-14deg", "#22C55E", "is-dot", "0.07s"]
      ]
        .map(
          ([dx, dy, rot, col, shape, delay]) =>
            `<span class="tnp-sf-spark ${shape}" style="--dx:${dx}px;--dy:${dy}px;--rot:${rot};--col:${col};--delay:${delay}"></span>`
        )
        .join("");
      const ms = getComboMilestone(count);
      const subText = (ms && ms.sub) || (count >= 6 ? "Siêu đẳng! Em đang bất bại!" : "Tuyệt đỉnh! Giữ vững phong độ nhé!");
      const bonusHtml = bonusAwarded
        ? `<div class="tnp-sf-bonus">${TB_ICONS.starFill}<span>+${bonusAwarded} sao thưởng</span></div>`
        : "";
      streakFx.innerHTML = `
        <div class="tnp-sf-ring" aria-hidden="true"></div>
        <div class="tnp-sf-confetti" aria-hidden="true">${sparks}</div>
        <div class="tnp-sf-card" role="status">
          <div class="tnp-sf-emblem">${TB_ICONS.comboBoltBig}<span class="tnp-sf-num">${count}</span></div>
          <div class="tnp-sf-title">Đúng liên tiếp ${count} câu!</div>
          <div class="tnp-sf-sub">${subText}</div>
          ${bonusHtml}
          <div class="tnp-sf-dots" aria-hidden="true">
            <span class="tnp-sf-dot">${TB_ICONS.check}</span>
            <span class="tnp-sf-dot">${TB_ICONS.check}</span>
            <span class="tnp-sf-dot">${TB_ICONS.check}</span>
          </div>
        </div>`;
      streakFx.hidden = false;
      void streakFx.offsetWidth;
      streakFx.classList.add("is-show");
      streakOutTimer = setTimeout(() => {
        if (streakFx) streakFx.classList.add("is-out");
      }, 2100);
      streakTimer = setTimeout(hideStreakFx, 2500);
    }

    function updateStreak(pop) {
      if (!streakPill || !streakNum) return;
      streakPill.classList.toggle("is-hot", st.streak >= 3);
      if (st.streak >= 1) {
        streakNum.textContent = String(st.streak);
        streakPill.hidden = false;
        if (pop) {
          streakPill.classList.remove("is-pop");
          void streakPill.offsetWidth;
          streakPill.classList.add("is-pop");
        }
      } else {
        streakPill.hidden = true;
        streakPill.classList.remove("is-pop");
      }
    }

    function updateQnav() {
      const total = Math.max(1, items.length);
      const doneCount = st.results.filter((r) => r !== null).length;
      const okCount = st.results.filter((r) => r && r.ok === true).length;
      const badCount = st.results.filter((r) => r && r.ok === false).length;
      const leftCount = Math.max(0, items.length - doneCount);
      const donePct = items.length ? Math.round((doneCount / total) * 100) : 0;

      if (qnavTxt) {
        qnavTxt.textContent = `Câu ${Math.min(st.i + 1, total)}/${items.length}`;
      }
      if (progressFill) {
        const pct =
          st.screen === "result"
            ? 100
            : Math.max(
                donePct,
                Math.round(((st.i) / total) * 100)
              );
        progressFill.style.width = `${Math.max(4, pct)}%`;
      }
      if (drawerSub) drawerSub.textContent = `Đã làm ${doneCount}/${items.length} câu`;
      if (drawerProgPct) drawerProgPct.textContent = `${donePct}%`;
      if (drawerProgFill) drawerProgFill.style.width = `${donePct}%`;
      if (dsOk) dsOk.textContent = String(okCount);
      if (dsBad) dsBad.textContent = String(badCount);
      if (dsLeft) dsLeft.textContent = String(leftCount);
      if (drawerGrid) {
        drawerGrid.innerHTML = items
          .map((_, idx) => {
            const res = st.results[idx];
            const cls = [
              "tnp-dq",
              idx === st.i && st.screen === "quiz" ? "is-cur" : "",
              res && res.ok === true ? "is-ok" : "",
              res && res.ok === false ? "is-bad" : "",
              res && res.ok === null ? "is-done" : ""
            ]
              .filter(Boolean)
              .join(" ");
            return `<button type="button" class="${cls}" data-tnp-jump="${idx}" aria-label="Câu ${idx + 1}">${idx + 1}</button>`;
          })
          .join("");
      }
    }

    function openDrawer() {
      if (!drawerBackdrop) return;
      updateQnav();
      drawerBackdrop.hidden = false;
      drawerOpen = true;
    }

    function mountQuizShell() {
      host.innerHTML = `
        <div class="tnp-quiz-full">
          <div class="tnp-progress-track" aria-hidden="true"><span class="tnp-progress-fill" id="tnp-progress-fill"></span></div>
          <div class="tnp-quiz-scroll" id="tnp-quiz-scroll">
            <div class="tnp-q-wrap" id="tnp-quiz-main"></div>
          </div>
          <div class="tnp-scratch-wrap" id="tnp-scratch-wrap" hidden>
            <canvas class="tnp-scratch-canvas" id="tnp-scratch-canvas" aria-label="Bảng nháp"></canvas>
            <div class="tnp-scratch-tools" role="toolbar" aria-label="Công cụ viết nháp">
              <button type="button" class="tnp-sc-col is-on" data-sc-col="#2563EB" style="background:#2563EB" aria-label="Bút xanh"></button>
              <button type="button" class="tnp-sc-col" data-sc-col="#E11D48" style="background:#E11D48" aria-label="Bút đỏ"></button>
              <button type="button" class="tnp-sc-col" data-sc-col="#1E293B" style="background:#1E293B" aria-label="Bút đen"></button>
              <span class="tnp-sc-sep" aria-hidden="true"></span>
              <button type="button" class="tnp-sc-act" id="tnp-sc-clear">Xóa nháp</button>
              <button type="button" class="tnp-sc-act is-close" id="tnp-sc-close" aria-label="Đóng bảng nháp">${TB_ICONS.close}</button>
            </div>
          </div>
          <aside class="tnp-pet-float" id="tnp-companion" aria-label="Bạn đồng hành 3D">
            <div class="tnp-pet-bubble" id="tnp-bubble">${idlePrompts[0]}</div>
            <div class="tnp-pet-stage" id="tnp-companion-stage">${getCompanionMarkup("tnp-companion-avatar")}</div>
          </aside>
          <div class="tnp-streak-fx" id="tnp-streak-fx" hidden aria-live="polite"></div>
          <footer class="tnp-bottom-bar" id="tnp-bottom-bar"></footer>
        </div>
        <div class="tnp-drawer-backdrop" id="tnp-drawer-backdrop" hidden>
          <aside class="tnp-drawer" role="dialog" aria-modal="true" aria-label="Danh sách câu hỏi">
            <div class="tnp-drawer-head">
              <div class="tnp-drawer-title-wrap">
                <span class="tnp-drawer-ic" aria-hidden="true">${TB_ICONS.grid}</span>
                <div>
                  <strong>Danh sách câu hỏi</strong>
                  <div class="tnp-drawer-sub" id="tnp-drawer-sub">Đã làm 0/${items.length} câu</div>
                </div>
              </div>
              <button type="button" class="tnp-drawer-close" id="tnp-drawer-close" aria-label="Đóng">${TB_ICONS.close}</button>
            </div>
            <div class="tnp-drawer-summary">
              <div class="tnp-drawer-prog-head">
                <span>Tiến độ hoàn thành</span>
                <strong id="tnp-drawer-prog-pct">0%</strong>
              </div>
              <div class="tnp-drawer-prog" aria-hidden="true"><span id="tnp-drawer-prog-fill" style="width:0%"></span></div>
              <div class="tnp-drawer-stats">
                <div class="tnp-ds is-ok"><b id="tnp-ds-ok">0</b><span>Đúng</span></div>
                <div class="tnp-ds is-bad"><b id="tnp-ds-bad">0</b><span>Chưa đúng</span></div>
                <div class="tnp-ds is-left"><b id="tnp-ds-left">${items.length}</b><span>Còn lại</span></div>
              </div>
            </div>
            <div class="tnp-drawer-body">
              <div class="tnp-drawer-grid" id="tnp-drawer-grid"></div>
            </div>
            <div class="tnp-drawer-foot" aria-label="Chú thích trạng thái">
              <span class="tnp-legend-item"><i class="tnp-legend-dot is-cur"></i>Đang xem</span>
              <span class="tnp-legend-item"><i class="tnp-legend-dot is-ok"></i>Đúng</span>
              <span class="tnp-legend-item"><i class="tnp-legend-dot is-bad"></i>Chưa đúng</span>
              <span class="tnp-legend-item"><i class="tnp-legend-dot is-empty"></i>Chưa làm</span>
            </div>
          </aside>
        </div>`;
      mainHost = host.querySelector("#tnp-quiz-main");
      quizFull = host.querySelector(".tnp-quiz-full");
      quizScroll = host.querySelector("#tnp-quiz-scroll");
      petFloat = host.querySelector("#tnp-companion");
      companionStage = host.querySelector("#tnp-companion-stage");
      bubbleEl = host.querySelector("#tnp-bubble");
      bottomBar = host.querySelector("#tnp-bottom-bar");
      drawerBackdrop = host.querySelector("#tnp-drawer-backdrop");
      drawerGrid = host.querySelector("#tnp-drawer-grid");
      drawerSub = host.querySelector("#tnp-drawer-sub");
      drawerProgFill = host.querySelector("#tnp-drawer-prog-fill");
      drawerProgPct = host.querySelector("#tnp-drawer-prog-pct");
      dsOk = host.querySelector("#tnp-ds-ok");
      dsBad = host.querySelector("#tnp-ds-bad");
      dsLeft = host.querySelector("#tnp-ds-left");
      progressFill = host.querySelector("#tnp-progress-fill");
      streakFx = host.querySelector("#tnp-streak-fx");
      scratchWrap = host.querySelector("#tnp-scratch-wrap");
      scratchCanvas = host.querySelector("#tnp-scratch-canvas");

      if (actions) {
        actions.innerHTML = `
          <span class="tnp-streak-pill" id="tnp-streak-pill" hidden title="Đúng liên tiếp trong bài">${TB_ICONS.comboBolt}<span class="tnp-streak-lbl">Đúng liên tiếp</span><b id="tnp-streak-num">0</b></span>
          <button type="button" class="tnp-qnav-btn" id="tnp-qnav-btn" aria-label="Danh sách câu hỏi" title="Danh sách câu hỏi"><span class="tnp-qnav-ic">${TB_ICONS.grid}</span><span id="tnp-qnav-txt"></span></button>
          <div class="tnp-zoom-pill" aria-label="Cỡ chữ">
            <button type="button" id="tnp-zout" aria-label="Thu nhỏ" title="Thu nhỏ">${TB_ICONS.zoomOut}</button>
            <button type="button" class="tnp-zlbl-btn" id="tnp-zlbl" aria-label="Đặt lại cỡ chữ 100%" title="Đặt lại 100%">100%</button>
            <button type="button" id="tnp-zin" aria-label="Phóng to" title="Phóng to">${TB_ICONS.zoomIn}</button>
          </div>
          <button type="button" class="tnp-ic-btn" id="tnp-pen-btn" aria-label="Viết nháp" title="Viết nháp" aria-pressed="false">${TB_ICONS.pen}</button>
          <button type="button" class="tnp-ic-btn" id="tnp-board-btn" aria-label="Chế độ trình chiếu" title="Chế độ trình chiếu" aria-pressed="false">${TB_ICONS.board}</button>
          <button type="button" class="tnp-ic-btn is-tinted" id="tnp-sound-btn" aria-label="Tắt âm thanh" title="Bật/tắt âm thanh" aria-pressed="true">${TB_ICONS.soundOn}</button>
          <button type="button" class="tnp-ic-btn" id="tnp-fs-btn" data-tnp="fs" aria-label="Xem toàn màn hình" title="Xem toàn màn hình" aria-pressed="false">${TB_ICONS.fsEnter}</button>`;
        streakPill = actions.querySelector("#tnp-streak-pill");
        streakNum = actions.querySelector("#tnp-streak-num");
        const qnavBtn = actions.querySelector("#tnp-qnav-btn");
        qnavTxt = actions.querySelector("#tnp-qnav-txt");
        zoomLbl = actions.querySelector("#tnp-zlbl");
        penBtn = actions.querySelector("#tnp-pen-btn");
        boardBtn = actions.querySelector("#tnp-board-btn");
        soundBtn = actions.querySelector("#tnp-sound-btn");

        qnavBtn.addEventListener("click", () => {
          if (drawerOpen) closeDrawer();
          else openDrawer();
        });
        actions.querySelector("#tnp-zout").addEventListener("click", () => {
          st.scale = Math.max(0.85, Math.round((st.scale - 0.1) * 100) / 100);
          applyScale();
        });
        zoomLbl.addEventListener("click", () => {
          st.scale = 1;
          applyScale();
        });
        actions.querySelector("#tnp-zin").addEventListener("click", () => {
          st.scale = Math.min(1.25, Math.round((st.scale + 0.1) * 100) / 100);
          applyScale();
        });
        penBtn.addEventListener("click", () => {
          setPenOpen(!st.penOn);
        });
        boardBtn.addEventListener("click", () => {
          st.boardOn = !st.boardOn;
          root.classList.toggle("tnp--board", st.boardOn);
          boardBtn.classList.toggle("is-active", st.boardOn);
          boardBtn.setAttribute("aria-pressed", st.boardOn ? "true" : "false");
        });
        soundBtn.addEventListener("click", () => {
          st.soundOn = !st.soundOn;
          if (!st.soundOn) stopResultSound();
          soundBtn.innerHTML = st.soundOn ? TB_ICONS.soundOn : TB_ICONS.soundOff;
          soundBtn.classList.toggle("is-tinted", st.soundOn);
          soundBtn.setAttribute("aria-pressed", st.soundOn ? "true" : "false");
          soundBtn.setAttribute("aria-label", st.soundOn ? "Tắt âm thanh" : "Bật âm thanh");
        });
        syncFsBtn();
      }

      if (scratchCanvas) {
        const getPt = (e) => {
          const r = scratchCanvas.getBoundingClientRect();
          return { x: e.clientX - r.left, y: e.clientY - r.top };
        };
        scratchCanvas.addEventListener("pointerdown", (e) => {
          if (!st.penOn) return;
          if (!scratchCtx) resizeScratchCanvas(false);
          drawing = true;
          lastPt = getPt(e);
          try { scratchCanvas.setPointerCapture(e.pointerId); } catch (_) {}
          if (scratchCtx) {
            scratchCtx.strokeStyle = st.penColor;
            scratchCtx.beginPath();
            scratchCtx.moveTo(lastPt.x, lastPt.y);
            scratchCtx.lineTo(lastPt.x + 0.1, lastPt.y + 0.1);
            scratchCtx.stroke();
          }
        });
        scratchCanvas.addEventListener("pointermove", (e) => {
          if (!drawing || !scratchCtx) return;
          const pt = getPt(e);
          scratchCtx.strokeStyle = st.penColor;
          scratchCtx.beginPath();
          scratchCtx.moveTo(lastPt.x, lastPt.y);
          scratchCtx.lineTo(pt.x, pt.y);
          scratchCtx.stroke();
          lastPt = pt;
        });
        const stopDraw = (e) => {
          if (!drawing) return;
          drawing = false;
          lastPt = null;
          try { scratchCanvas.releasePointerCapture(e.pointerId); } catch (_) {}
        };
        scratchCanvas.addEventListener("pointerup", stopDraw);
        scratchCanvas.addEventListener("pointercancel", stopDraw);
      }

      scratchWrap.querySelectorAll("[data-sc-col]").forEach((btn) => {
        btn.addEventListener("click", () => {
          st.penColor = btn.dataset.scCol;
          scratchWrap.querySelectorAll("[data-sc-col]").forEach((b) => b.classList.toggle("is-on", b === btn));
        });
      });
      scratchWrap.querySelector("#tnp-sc-clear").addEventListener("click", clearScratch);
      scratchWrap.querySelector("#tnp-sc-close").addEventListener("click", () => setPenOpen(false));

      drawerBackdrop.addEventListener("click", (e) => {
        if (e.target === drawerBackdrop || e.target.closest("#tnp-drawer-close")) {
          closeDrawer();
          return;
        }
        const jb = e.target.closest("[data-tnp-jump]");
        if (jb) {
          st.i = Number(jb.dataset.tnpJump);
          st.screen = "quiz";
          closeDrawer();
          show();
        }
      });
      applyScale();
      updateStreak(false);
      updateQnav();
    }

    function setCompanionMood(state, message, tone, loopMood, actions) {
      if (bubbleEl) {
        renderBubbleContent(bubbleEl, message, "tnp-pet-bubble", tone, Array.isArray(actions) ? actions : null);
      }
      if (companionStage) {
        companionStage.classList.remove("is-ok", "is-bad", "is-pop");
        if (tone === "is-ok" || tone === "is-bad") {
          void companionStage.offsetWidth;
          companionStage.classList.add(tone, "is-pop");
        }
      }
      const av = host.querySelector("#tnp-companion-avatar");
      if (!av) return;
      try {
        if (typeof av.play === "function") av.play(state, Boolean(loopMood));
        else {
          av.toggleAttribute("loop", Boolean(loopMood));
          av.setAttribute("state", state);
        }
      } catch (_) {
        av.toggleAttribute("loop", Boolean(loopMood));
        av.setAttribute("state", state);
      }
    }

    function showIntro() {
      st.screen = "intro";
      setIntroRail(true);
      if (actions) {
        actions.innerHTML = `<button type="button" class="tnp-ic-btn" id="tnp-fs-btn" data-tnp="fs" aria-label="Xem toàn màn hình" title="Xem toàn màn hình" aria-pressed="false">${TB_ICONS.fsEnter}</button>`;
        syncFsBtn();
      }
      const kickerText = (root && root.querySelector("#tnp-kicker")?.textContent) || "";
      const doneCount = st.results.filter((r) => r !== null).length;
      const pct = Math.round((doneCount / Math.max(1, items.length)) * 100);
      const tiers = computeTiers(items.length);
      const estMin = Math.max(3, Math.round(items.length * 0.8));
      const ctaLabel = doneCount > 0 ? "Tiếp tục làm bài" : "Bắt đầu làm bài";
      host.innerHTML = `
        <div class="tnp-intro-shell">
        <section class="tnp-intro" aria-label="Bắt đầu bài tập">
          <span class="tnp-intro-dots" aria-hidden="true"></span>
          <div class="tnp-intro-grid">
            <div class="tnp-intro-left">
              ${kickerText ? `<div class="tnp-intro-badge"><span>${esc(kickerText)}</span></div>` : ""}
              <h1 class="tnp-intro-title">${esc(data.title || "Bài tập")}</h1>
              <p class="tnp-intro-lead">Luyện tập với hình minh họa trực quan và gợi ý cho từng câu.</p>
              <div class="tnp-intro-actions">
                <button type="button" class="tnp-intro-cta" id="tnp-start-btn">${TB_ICONS.pencil}<span>${ctaLabel}</span></button>
                <div class="tnp-intro-meta">
                  <span>${TB_ICONS.clock}Khoảng ${estMin} phút</span>
                  <span>${TB_ICONS.bulb}Có gợi ý từng câu</span>
                </div>
              </div>
            </div>
            <div class="tnp-intro-summary">
              <div class="tnp-sum-head">
                <div class="tnp-sum-total"><strong>${items.length}</strong> câu</div>
                ${doneCount > 0 ? `<span class="tnp-sum-pct">${pct}%</span>` : `<span class="tnp-sum-pct">Bài tập</span>`}
              </div>
              ${doneCount > 0 ? `<div class="tnp-sum-sub">Em đã làm ${doneCount}/${items.length} câu hỏi</div><div class="tnp-sum-bar"><span style="width:${pct}%"></span></div>` : ""}
              <ul class="tnp-sum-tiers">
                <li><span class="tnp-tier-ic easy">${TB_ICONS.bookOpen}</span><span>Làm quen</span><b>${tiers.easy} câu</b></li>
                <li><span class="tnp-tier-ic mid">${TB_ICONS.bulb}</span><span>Hiểu bài</span><b>${tiers.mid} câu</b></li>
                <li><span class="tnp-tier-ic hard">${TB_ICONS.rocket}</span><span>Thử thách</span><b>${tiers.hard} câu</b></li>
              </ul>
            </div>
          </div>
          <div class="tnp-intro-pet">
            <div class="tnp-intro-bubble">${doneCount > 0 ? `Làm tiếp nào, còn ${items.length - doneCount} câu thôi!` : `Sẵn sàng chưa? Cùng bắt đầu nhé!`}</div>
            <div class="tnp-intro-stage">${getCompanionMarkup("tnp-intro-avatar")}</div>
          </div>
        </section>
        </div>`;
      const introAv = host.querySelector("#tnp-intro-avatar");
      if (introAv) {
        try {
          if (typeof introAv.play === "function") introAv.play("wave", false);
          else {
            introAv.removeAttribute("loop");
            introAv.setAttribute("state", "wave");
          }
        } catch (_) {
          introAv.removeAttribute("loop");
          introAv.setAttribute("state", "wave");
        }
      }
      host.querySelector("#tnp-start-btn").addEventListener("click", () => {
        st.screen = "quiz";
        if (!st.startedAt) st.startedAt = Date.now();
        setIntroRail(false);
        mountQuizShell();
        show();
      });
    }

    function show() {
      if (st.i >= items.length) return showResult();
      cancelResAnim();
      if (petFloat) petFloat.hidden = false;
      if (quizScroll) quizScroll.classList.remove("is-result");
      if (quizFull) quizFull.classList.remove("is-result", "is-gold", "is-blue", "is-warm");
      const it = items[st.i];
      st.checked = false;
      const q = makeQuestion(it);
      activeQ = q;
      const fig = renderFigure(it);
      const sideBySide = Boolean(fig.box) && (it.type === "short" || it.type === "pick" || it.type === "multi");
      const hints = it.hints || [];
      clearScratch();
      stopQuizTts();
      listenBtnRef = null;
      hideStreakFx();
      clearCorrectFx(host);
      updateQnav();
      quizNudged = false;
      setCompanionMood("idle", idlePrompts[st.i % idlePrompts.length], "", true);
      armQuizIdleTimer();
      const scrollEl = host.querySelector("#tnp-quiz-scroll");
      if (scrollEl) scrollEl.scrollTop = 0;

      const hasAudioFile = Boolean(it.audio);
      const sayPlain = normalizeSayText(it.say);
      const hasListen = Boolean(hasAudioFile || (it.listen && sayPlain) || sayPlain);
      const listenHtml = hasListen
        ? `<div class="tnp-listen-box" id="tnp-listen-box">
             <button type="button" class="tnp-listen-btn" id="tnp-listen-btn" aria-pressed="false">
               <span class="tnp-listen-ic">${TB_ICONS.play}</span>
               <span class="tnp-listen-lbl">Nghe đoạn thu âm</span>
               <span class="tnp-listen-wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
             </button>
             ${hasAudioFile ? `<div class="tnp-listen-prog" id="tnp-listen-prog" aria-label="Tiến độ âm thanh"><div class="tnp-listen-track" id="tnp-listen-track"><div class="tnp-listen-fill" id="tnp-listen-fill"></div></div><span class="tnp-listen-time" id="tnp-listen-time">0:00 / --:--</span></div>` : ""}
             <button type="button" class="tnp-listen-rate" id="tnp-listen-rate" title="Đổi tốc độ đọc">${listenRate === 1 ? "1×" : "0.85×"}</button>
             <button type="button" class="tnp-listen-script-btn" id="tnp-listen-script-btn" hidden>Hiện lời thoại</button>
           </div>
           ${sayPlain ? `<div class="tnp-passage tnp-listen-script" id="tnp-listen-script" hidden>${fmt(sayPlain)}</div>` : ""}`
        : "";
      const contentHtml = sideBySide
        ? `<div class="tnp-q-split">${fig.box}<div class="tnp-answer" id="tnp-answer"></div></div>`
        : `${fig.box ? `<div class="tnp-q-figtop">${fig.box}</div>` : ""}<div class="tnp-answer" id="tnp-answer"></div>`;
      mainHost.innerHTML = `
        ${it.passage ? `<div class="tnp-passage">${fmt(it.passage)}</div>` : ""}
        <h2 class="tnp-q">${fmt(it.q || "")}</h2>
        ${listenHtml}
        ${contentHtml}
        <div class="tnp-explain-card" id="tnp-fb" hidden></div>`;
      mainHost.classList.remove("is-enter");
      void mainHost.offsetWidth;
      mainHost.classList.add("is-enter");

      bottomBar.className = "tnp-bottom-bar";
      bottomBar.innerHTML = `
        <div class="tnp-bb-inner">
          <div class="tnp-bb-left">
            <button type="button" class="tnp-hint-btn" id="tnp-hint" ${hints.length ? "" : "hidden"}>${TB_ICONS.bulb}<span>Gợi ý (${hints.length})</span></button>
          </div>
          <div class="tnp-bb-right">
            <button type="button" class="tnp-ic-btn tnp-fs-exit-bb" data-tnp="fs" aria-label="Thoát toàn màn hình" title="Thoát toàn màn hình">${TB_ICONS.fsExit}</button>
            <button type="button" class="tnp-bb-btn primary" id="tnp-check">${TB_ICONS.send}<span>Kiểm tra</span></button>
          </div>
        </div>`;

      if (fig.inner) {
        mainHost.querySelectorAll("[data-tnp-zoom]").forEach((el) => {
          el.addEventListener("click", (ev) => {
            ev.stopPropagation();
            openLightbox(fig.inner);
          });
        });
      }

      if (hasListen) {
        const lBtn = mainHost.querySelector("#tnp-listen-btn");
        const lRateBtn = mainHost.querySelector("#tnp-listen-rate");
        const lScriptBtn = mainHost.querySelector("#tnp-listen-script-btn");
        const lScriptEl = mainHost.querySelector("#tnp-listen-script");
        const lTrack = mainHost.querySelector("#tnp-listen-track");
        const lFill = mainHost.querySelector("#tnp-listen-fill");
        const lTime = mainHost.querySelector("#tnp-listen-time");
        listenBtnRef = lBtn;
        const canTts = typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance === "function";
        const revealScriptFallback = () => {
          if (lScriptBtn && lScriptEl) {
            lScriptBtn.hidden = false;
            lScriptBtn.textContent = "Ẩn lời thoại";
            lScriptEl.hidden = false;
          }
        };
        const syncAudioUi = () => {
          if (!listenAudio) return;
          const dur = listenAudio.duration;
          const cur = listenAudio.currentTime || 0;
          const pct = Number.isFinite(dur) && dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;
          if (lFill) lFill.style.width = `${pct}%`;
          if (lTime) lTime.textContent = `${fmtAudioTime(cur)} / ${Number.isFinite(dur) && dur > 0 ? fmtAudioTime(dur) : "--:--"}`;
        };
        const playTtsFallback = () => {
          if (!canTts || !sayPlain) {
            revealScriptFallback();
            return;
          }
          const mySeq = ++listenSeq;
          try {
            window.speechSynthesis.cancel();
            const utt = new SpeechSynthesisUtterance(sayPlain);
            utt.lang = "en-US";
            utt.rate = listenRate;
            const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
            const pickVoice =
              voices.find((v) => /^en[-_]US$/i.test(v.lang)) ||
              voices.find((v) => /^en[-_]/i.test(v.lang)) ||
              voices.find((v) => /^en/i.test(v.lang));
            if (pickVoice) utt.voice = pickVoice;
            utt.onend = () => { if (listenSeq === mySeq) syncListenBtn(false); };
            utt.onerror = () => {
              if (listenSeq === mySeq) {
                syncListenBtn(false);
                if (lScriptBtn) lScriptBtn.hidden = false;
              }
            };
            syncListenBtn(true);
            window.speechSynthesis.speak(utt);
          } catch (_) {
            syncListenBtn(false);
            revealScriptFallback();
          }
        };

        if (hasAudioFile && typeof Audio === "function") {
          const aud = new Audio(it.audio);
          aud.preload = "metadata";
          aud.playbackRate = listenRate;
          listenAudio = aud;
          const mySeq = listenSeq;
          aud.addEventListener("loadedmetadata", () => {
            if (listenSeq === mySeq) syncAudioUi();
          });
          aud.addEventListener("timeupdate", () => {
            if (listenSeq === mySeq) syncAudioUi();
          });
          aud.addEventListener("ended", () => {
            if (listenSeq !== mySeq) return;
            aud.currentTime = 0;
            syncAudioUi();
            syncListenBtn(false);
          });
          aud.addEventListener("error", () => {
            if (listenSeq !== mySeq) return;
            syncListenBtn(false);
            if (lScriptBtn && lScriptEl) lScriptBtn.hidden = false;
          });
          if (lBtn) {
            lBtn.addEventListener("click", () => {
              if (!listenAudio) return;
              if (!listenAudio.paused && !listenAudio.ended) {
                listenAudio.pause();
                syncListenBtn(false);
              } else {
                listenAudio.playbackRate = listenRate;
                syncListenBtn(true);
                const p = listenAudio.play();
                if (p && typeof p.catch === "function") {
                  p.catch(() => {
                    syncListenBtn(false);
                    playTtsFallback();
                  });
                }
              }
            });
          }
          if (lTrack) {
            lTrack.addEventListener("click", (ev) => {
              if (!listenAudio || !Number.isFinite(listenAudio.duration) || listenAudio.duration <= 0) return;
              const r = lTrack.getBoundingClientRect();
              const ratio = Math.max(0, Math.min(1, (ev.clientX - r.left) / Math.max(1, r.width)));
              listenAudio.currentTime = ratio * listenAudio.duration;
              syncAudioUi();
            });
          }
          if (lRateBtn) {
            lRateBtn.addEventListener("click", () => {
              listenRate = listenRate === 1 ? 0.85 : 1;
              lRateBtn.textContent = listenRate === 1 ? "1×" : "0.85×";
              if (listenAudio) listenAudio.playbackRate = listenRate;
            });
          }
        } else {
          if (!canTts && lScriptBtn && lScriptEl) lScriptBtn.hidden = false;
          if (lBtn) {
            lBtn.addEventListener("click", () => {
              if (listenPlaying) stopQuizTts();
              else playTtsFallback();
            });
          }
          if (lRateBtn) {
            lRateBtn.addEventListener("click", () => {
              listenRate = listenRate === 1 ? 0.85 : 1;
              lRateBtn.textContent = listenRate === 1 ? "1×" : "0.85×";
              if (listenPlaying) playTtsFallback();
            });
          }
        }
        if (lScriptBtn && lScriptEl) {
          lScriptBtn.addEventListener("click", () => {
            const showScript = lScriptEl.hidden;
            lScriptEl.hidden = !showScript;
            lScriptBtn.textContent = showScript ? "Ẩn lời thoại" : "Hiện lời thoại";
          });
        }
      }

      const ans = mainHost.querySelector("#tnp-answer");
      q.mount(ans);
      let attTriggered = false;
      const onAnswerInteract = () => {
        if (st.checked || attTriggered) return;
        attTriggered = true;
        setCompanionMood("surprised", "Ồ, xem đáp án này đúng không nào!", "is-hint", false);
        quizNudged = false;
        armQuizIdleTimer();
      };
      ans.addEventListener("click", onAnswerInteract, { passive: true });
      ans.addEventListener("input", onAnswerInteract, { passive: true });
      const shortInp = ans.querySelector("input.tnp-input");
      let hintIdx = 0;
      const hintBtn = bottomBar.querySelector("#tnp-hint");
      const fb = mainHost.querySelector("#tnp-fb");
      const checkBtn = bottomBar.querySelector("#tnp-check");

      if (shortInp) {
        shortInp.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            checkBtn.click();
          }
        });
      }

      if (hintBtn) {
        hintBtn.addEventListener("click", () => {
          const idxShow = Math.min(hintIdx, hints.length - 1);
          const h = hints[idxShow];
          hintIdx++;
          const stepLabel = hints.length > 1 ? `Bước ${idxShow + 1}/${hints.length}` : "Mẹo nhỏ";
          fb.hidden = false;
          fb.className = "tnp-explain-card is-hint";
          fb.innerHTML = `
            <div class="tnp-explain-head">
              <div class="tnp-explain-title-wrap">
                <span class="tnp-explain-ic">${TB_ICONS.bulb}</span>
                <span class="tnp-explain-title">Gợi ý cho em</span>
              </div>
              <span class="tnp-explain-pill">${stepLabel}</span>
            </div>
            <div class="tnp-explain-body">${fmt(h)}</div>`;
          setCompanionMood("thinking", "Mình có gợi ý nhỏ nè!", "is-hint", true);
          quizNudged = false;
          armQuizIdleTimer();
        });
      }

      checkBtn.addEventListener("click", () => {
        if (!st.checked) {
          const r = q.check();
          if (r === null) return;
          st.checked = true;
          clearQuizIdleTimer();
          quizNudged = false;
          st.results[st.i] = r;
          q.lock();
          updateQnav();

          if (shortInp) {
            shortInp.classList.toggle("is-right", r.ok === true);
            shortInp.classList.toggle("is-wrong", r.ok === false);
          }

          if (r.detail || it.explain) {
            fb.hidden = false;
            fb.className = "tnp-explain-card";
            fb.innerHTML = `
              <div class="tnp-explain-head">
                <div class="tnp-explain-title-wrap">
                  <span class="tnp-explain-ic">${TB_ICONS.bookOpen}</span>
                  <span class="tnp-explain-title">Hướng dẫn làm bài</span>
                </div>
              </div>
              <div class="tnp-explain-body">
                ${r.detail ? `<div class="tnp-exp-detail">${r.detail}</div>` : ""}
                ${it.explain ? `<div class="tnp-exp${r.detail ? " has-sep" : ""}">${fmt(it.explain)}</div>` : ""}
              </div>`;
          }

          const nextLabelText = st.i + 1 >= items.length ? "Xem kết quả" : "Tiếp tục";
          const bbLeft = bottomBar.querySelector(".tnp-bb-left");
          if (r.ok === true) {
            bottomBar.className = "tnp-bottom-bar is-ok";
            bbLeft.innerHTML = `<span class="tnp-bb-status is-ok"><i class="tnp-bb-ic">${TB_ICONS.check}</i>Đúng rồi!</span>`;
            checkBtn.className = "tnp-bb-btn is-ok";
            st.streak += 1;
            st.wrongStreak = 0;
            if (st.streak > st.bestStreak) st.bestStreak = st.streak;
            updateStreak(true);
            const ms = getComboMilestone(st.streak);
            if (ms) {
              st.bonusStars = (st.bonusStars || 0) + ms.bonus;
              if (st.soundOn) playTone("streak", st.streak);
              triggerCorrectFx(host, {
                companionEl: petFloat,
                progressBarEl: progressFill,
                streak: st.streak,
                compact: true
              });
              triggerStreakCelebration(st.streak, ms.bonus);
              setCompanionMood("celebrating", ms.praise, "is-ok", false);
            } else {
              if (st.soundOn) playTone("ok", st.streak);
              triggerCorrectFx(host, {
                companionEl: petFloat,
                progressBarEl: progressFill,
                streak: st.streak,
                compact: false
              });
              if (st.streak >= 2) {
                setCompanionMood("clap", "Đúng liên tiếp! Tuyệt vời!", "is-ok", false);
              } else {
                setCompanionMood("excited", "Chính xác! Giỏi quá!", "is-ok", false);
              }
            }
          } else if (r.ok === false) {
            bottomBar.className = "tnp-bottom-bar is-bad";
            bbLeft.innerHTML = `<span class="tnp-bb-status is-bad"><i class="tnp-bb-ic">${TB_ICONS.close}</i>Chưa đúng</span>`;
            checkBtn.className = "tnp-bb-btn is-bad";
            st.streak = 0;
            st.wrongStreak = (st.wrongStreak || 0) + 1;
            updateStreak(false);
            if (st.soundOn) playTone("bad");
            if (st.wrongStreak >= 2) {
              const nextActs = [{ label: st.i + 1 >= items.length ? "Xem kết quả" : "Câu tiếp theo", kind: "pri", onClick: () => { if (checkBtn) checkBtn.click(); } }];
              setCompanionMood("encourage", "Không sao đâu, xem hướng dẫn rồi thử câu tiếp nhé!", "is-bad", false, nextActs);
            } else {
              setCompanionMood("sad", "Tiếc quá! Xem hướng dẫn nhé!", "is-bad", false);
            }
          } else {
            bottomBar.className = "tnp-bottom-bar is-info";
            bbLeft.innerHTML = `<span class="tnp-bb-status is-info"><i class="tnp-bb-ic">${TB_ICONS.check}</i>Đã ghi nhận</span>`;
            checkBtn.className = "tnp-bb-btn primary";
            setCompanionMood("excited", "Đã ghi nhận câu trả lời!", "is-ok", false);
          }
          checkBtn.innerHTML = `<span>${nextLabelText}</span>${TB_ICONS.arrowRight}`;
          if (hintBtn) hintBtn.hidden = true;
        } else {
          st.i++;
          show();
        }
      });
    }

    function showResult() {
      cancelResAnim();
      st.screen = "result";
      clearQuizIdleTimer();
      quizNudged = false;
      hideStreakFx();
      updateQnav();
      if (progressFill) progressFill.style.width = "100%";
      if (petFloat) petFloat.hidden = true;
      if (quizScroll) quizScroll.classList.add("is-result");
      const scored = st.results.filter((r) => r && r.ok !== null && r.ok !== undefined);
      const totalCount = scored.length || items.length;
      const good = scored.filter((r) => r.ok).length;
      const pct = scored.length ? Math.round((good / scored.length) * 100) : 100;
      const elapsedSec = st.startedAt ? Math.max(1, Math.round((Date.now() - st.startedAt) / 1000)) : Math.max(5, totalCount * 8);
      const stars = pct >= 80 ? 3 : pct >= 50 ? 2 : 1;
      let tier = "is-warm";
      let headline = "Tiếc quá! Thử lại nhé!";
      let sub = "Xem lại lời giải rồi thử làm lại một lần nữa để nhớ bài thật chắc nào.";
      let pctHead = "CHÍNH XÁC";
      let avState = "sad";
      let soundTier = "retry";
      if (pct >= 95) {
        tier = "is-gold";
        headline = pct === 100 ? "Hoàn hảo!" : "Quá xuất sắc!";
        sub = pct === 100
          ? "Không sai câu nào! Em làm bài quá xuất sắc."
          : "Gần như tuyệt đối! Em làm bài quá xuất sắc.";
        pctHead = "TUYỆT VỜI";
        avState = "celebrating";
        soundTier = "perfect";
      } else if (pct >= 80) {
        tier = "is-gold";
        headline = "Xuất sắc!";
        sub = "Em đã nắm rất vững kiến thức bài này rồi đấy.";
        pctHead = "XUẤT SẮC";
        avState = "excited";
        soundTier = "great";
      } else if (pct >= 60) {
        tier = "is-blue";
        headline = "Khá lắm!";
        sub = "Em làm rất tốt, ôn thêm chút nữa là đạt điểm tối đa.";
        pctHead = "CHÍNH XÁC";
        avState = "clap";
        soundTier = "good";
      } else if (pct >= 35) {
        tier = "is-warm";
        headline = "Cố lên nhé!";
        sub = "Sắp nắm chắc rồi! Ôn lại bài chút nữa rồi thử lại nhé.";
        pctHead = "CHÍNH XÁC";
        avState = "encourage";
        soundTier = "encourage";
      }
      if (st.soundOn) playResultSound(soundTier);
      if (quizFull) {
        quizFull.classList.remove("is-gold", "is-blue", "is-warm");
        quizFull.classList.add("is-result", tier);
      }
      const burstColors = ["#FFC800", "#58CC02", "#1CB0F6", "#FF9600", "#A855F7", "#FB7185"];
      const burstPts = pct >= 60
        ? [
            [-190, -110, -32, "is-pill"], [192, -104, 34, "is-pill"],
            [-224, -18, 42, "is-dot"], [228, -14, -46, "is-dot"],
            [-176, 86, -24, "is-pill"], [178, 82, 26, "is-pill"],
            [-112, -148, 18, "is-dot"], [116, -142, -22, "is-dot"],
            [-138, 126, 36, "is-pill"], [142, 122, -38, "is-pill"],
            [-60, -164, -16, "is-pill"], [64, -160, 20, "is-pill"],
            [-240, 44, -52, "is-pill"], [244, 48, 48, "is-pill"],
            [0, -172, 12, "is-dot"], [0, 146, -14, "is-dot"]
          ]
        : [];
      const burstHtml = burstPts
        .map(([bx, by, br, kind], idx) => `<i class="tnp-rb-p ${kind}" style="--bx:${bx}px;--by:${by}px;--br:${br}deg;--bc:${burstColors[idx % burstColors.length]};--bd:${(idx * 0.022).toFixed(3)}s"></i>`)
        .join("");
      const starDelays = ["0.20s", "0.31s", "0.42s"];
      const starRow = [0, 1, 2]
        .map((idx) => {
          const pos = idx === 0 ? " is-l" : idx === 1 ? " is-mid" : " is-r";
          return `<span class="tnp-res-star${idx < stars ? " is-on" : ""}${pos}" style="--sd:${starDelays[idx]}">${renderStar3D(idx < stars, idx)}</span>`;
        })
        .join("");
      mainHost.innerHTML = `
        <section class="tnp-result-stage ${tier}" data-result-sound="${soundTier}" aria-label="Kết quả bài tập">
          <div class="tnp-res-stars" aria-label="${stars} trên 3 sao">${starRow}</div>
          <div class="tnp-res-hero-av">
            <span class="tnp-res-aura" aria-hidden="true"></span>
            <div class="tnp-res-burst" aria-hidden="true">${burstHtml}</div>
            <span class="tnp-res-twinkle is-1" aria-hidden="true">${TB_ICONS.spark}</span>
            <span class="tnp-res-twinkle is-2" aria-hidden="true">${TB_ICONS.spark}</span>
            <span class="tnp-res-twinkle is-3" aria-hidden="true">${TB_ICONS.spark}</span>
            <span class="tnp-res-twinkle is-4" aria-hidden="true">${TB_ICONS.spark}</span>
            <span class="tnp-res-twinkle is-5" aria-hidden="true">${TB_ICONS.spark}</span>
            <div class="tnp-res-avatar-stage">${getCompanionMarkup("tnp-result-avatar")}</div>
            <span class="tnp-res-shadow" aria-hidden="true"></span>
          </div>
          <h2 class="tnp-res-headline">${headline}</h2>
          <p class="tnp-res-sub">${sub}</p>
          <div class="tnp-res-cards">
            <div class="tnp-rcard is-gold" style="--cd:0.42s">
              <div class="tnp-rcard-head">CÂU ĐÚNG</div>
              <div class="tnp-rcard-body">
                <span class="tnp-rcard-ic">${TB_ICONS.bolt}</span>
                <strong id="tnp-rc-score">0/${totalCount}</strong>
              </div>
            </div>
            <div class="tnp-rcard is-green${pct >= 80 ? " is-shine" : ""}" style="--cd:0.54s">
              <div class="tnp-rcard-head">${pctHead}</div>
              <span class="tnp-rcard-spark is-a" aria-hidden="true">${TB_ICONS.spark}</span>
              <span class="tnp-rcard-spark is-b" aria-hidden="true">${TB_ICONS.spark}</span>
              <div class="tnp-rcard-body">
                <span class="tnp-rcard-ic">${TB_ICONS.target}</span>
                <strong id="tnp-rc-pct">0%</strong>
              </div>
            </div>
            <div class="tnp-rcard is-blue" style="--cd:0.66s">
              <div class="tnp-rcard-head">THỜI GIAN</div>
              <div class="tnp-rcard-body">
                <span class="tnp-rcard-ic">${TB_ICONS.clock}</span>
                <strong id="tnp-rc-time">0:00</strong>
              </div>
            </div>
          </div>
          ${(st.bestStreak >= 2 || st.bonusStars > 0) ? `
            <div class="tnp-res-combo-row">
              ${st.bestStreak >= 2 ? `<div class="tnp-res-streak-chip">${TB_ICONS.comboBolt}<span>Đúng liên tiếp cao nhất: <strong>${st.bestStreak} câu</strong></span></div>` : ""}
              ${st.bonusStars > 0 ? `<div class="tnp-res-bonus-chip">${TB_ICONS.starFill}<span>Thưởng đúng liên tiếp: <strong>+${st.bonusStars} sao</strong></span></div>` : ""}
            </div>` : ""}
        </section>`;
      const resAv = mainHost.querySelector("#tnp-result-avatar");
      if (resAv) {
        const playRes = (state, loopMood) => {
          try {
            if (typeof resAv.play === "function") resAv.play(state, Boolean(loopMood));
            else {
              resAv.toggleAttribute("loop", Boolean(loopMood));
              resAv.setAttribute("state", state);
            }
          } catch (_) {
            resAv.toggleAttribute("loop", Boolean(loopMood));
            resAv.setAttribute("state", state);
          }
        };
        playRes(avState, false);
        resAv.addEventListener("avatar-end", () => {
          if (st.screen === "result") playRes("idle", true);
        });
      }
      const scoreEl = mainHost.querySelector("#tnp-rc-score");
      const pctEl = mainHost.querySelector("#tnp-rc-pct");
      const timeEl = mainHost.querySelector("#tnp-rc-time");
      const reduceMotion = Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      if (reduceMotion) {
        if (scoreEl) scoreEl.textContent = `${good}/${totalCount}`;
        if (pctEl) pctEl.textContent = `${pct}%`;
        if (timeEl) timeEl.textContent = formatElapsed(elapsedSec);
      } else {
        const tStart = performance.now() + 380;
        const dur = 700;
        const tick = (now) => {
          if (st.screen !== "result") { resAnimRaf = 0; return; }
          const raw = Math.max(0, Math.min(1, (now - tStart) / dur));
          const ease = 1 - Math.pow(1 - raw, 3);
          if (scoreEl) scoreEl.textContent = `${Math.round(good * ease)}/${totalCount}`;
          if (pctEl) pctEl.textContent = `${Math.round(pct * ease)}%`;
          if (timeEl) timeEl.textContent = raw === 0 ? "0:00" : formatElapsed(elapsedSec * ease);
          if (raw < 1) {
            resAnimRaf = requestAnimationFrame(tick);
          } else {
            resAnimRaf = 0;
            if (scoreEl) scoreEl.textContent = `${good}/${totalCount}`;
            if (pctEl) pctEl.textContent = `${pct}%`;
            if (timeEl) timeEl.textContent = formatElapsed(elapsedSec);
          }
        };
        resAnimRaf = requestAnimationFrame(tick);
      }
      bottomBar.className = "tnp-bottom-bar is-res-enter";
      bottomBar.innerHTML = `
        <div class="tnp-bb-inner">
          <button type="button" class="tnp-hint-btn" id="tnp-again">${TB_ICONS.rotate}<span>Làm lại</span></button>
          <button type="button" class="tnp-bb-btn is-ok" data-tnp="close"><span>Hoàn thành</span>${TB_ICONS.check}</button>
        </div>`;
      bottomBar.querySelector("#tnp-again").addEventListener("click", () => {
        stopResultSound();
        st.i = 0;
        st.results = new Array(items.length).fill(null);
        st.streak = 0;
        st.wrongStreak = 0;
        st.bestStreak = 0;
        st.bonusStars = 0;
        st.startedAt = Date.now();
        updateStreak(false);
        st.screen = "quiz";
        show();
      });
    }

    showIntro();
  }

  /* ---------- Từng dạng câu hỏi ---------- */
  function makeQuestion(it) {
    const makers = { pick, multi, tf, order, sort, match, short, cloze, open: openq };
    return (makers[it.type] || fallback)(it);
  }

  function fallback(it) {
    return {
      mount(el) { el.innerHTML = `<p class="tnp-muted">Dạng câu hỏi này chưa hỗ trợ trong bản xem thử.</p>`; },
      check() { return { ok: null }; },
      lock() {}
    };
  }

  function pick(it) {
    let sel = -1;
    let el;
    return {
      mount(host) {
        el = host;
        host.innerHTML = `<div class="tnp-opts">${it.opts.map((o, i) => `<button type="button" class="tnp-opt" data-i="${i}"><span class="tnp-key">${String.fromCharCode(65 + i)}</span><span>${fmt(o)}</span></button>`).join("")}</div>`;
        host.addEventListener("click", (e) => {
          const b = e.target.closest(".tnp-opt");
          if (!b || host.classList.contains("locked")) return;
          sel = Number(b.dataset.i);
          host.querySelectorAll(".tnp-opt").forEach((x) => x.classList.toggle("on", x === b));
        });
      },
      check() {
        if (sel < 0) return null;
        const ok = sel === it.ans;
        const why = it.why && it.why[sel];
        return { ok, detail: !ok && why ? fmt(why) : "" };
      },
      lock() {
        el.classList.add("locked");
        el.querySelectorAll(".tnp-opt").forEach((b, i) => {
          if (i === it.ans) b.classList.add("right");
          else if (i === sel) b.classList.add("wrong");
        });
      }
    };
  }

  function multi(it) {
    const sel = new Set();
    const ansSet = new Set(Array.isArray(it.ans) ? it.ans : []);
    let el;
    return {
      mount(host) {
        el = host;
        host.innerHTML = `<div class="tnp-multi-hint">Chọn tất cả phương án đúng</div><div class="tnp-opts tnp-opts-multi">${it.opts.map((o, i) => `<button type="button" class="tnp-opt" data-i="${i}"><span class="tnp-key">${String.fromCharCode(65 + i)}</span><span class="tnp-opt-txt">${fmt(o)}</span></button>`).join("")}</div>`;
        host.addEventListener("click", (e) => {
          const b = e.target.closest(".tnp-opt");
          if (!b || host.classList.contains("locked")) return;
          const i = Number(b.dataset.i);
          if (sel.has(i)) sel.delete(i);
          else sel.add(i);
          b.classList.toggle("on", sel.has(i));
        });
      },
      check() {
        if (sel.size === 0) return null;
        const ok = sel.size === ansSet.size && [...ansSet].every((i) => sel.has(i));
        const letters = [...ansSet].sort((a, b) => a - b).map((i) => String.fromCharCode(65 + i)).join(", ");
        return { ok, detail: ok ? "" : `Đáp án đúng: ${letters}` };
      },
      lock() {
        el.classList.add("locked");
        el.querySelectorAll(".tnp-opt").forEach((b, i) => {
          if (ansSet.has(i) && sel.has(i)) b.classList.add("right");
          else if (ansSet.has(i) && !sel.has(i)) b.classList.add("right", "missed");
          else if (!ansSet.has(i) && sel.has(i)) b.classList.add("wrong");
        });
      }
    };
  }

  function tf(it) {
    const val = it.rows.map(() => null);
    const lblTrue = (Array.isArray(it.labels) && it.labels[0]) || "Đúng";
    const lblFalse = (Array.isArray(it.labels) && it.labels[1]) || "Sai";
    let el;
    return {
      mount(host) {
        el = host;
        host.innerHTML = it.rows.map((r, i) => `
          <div class="tnp-tf" data-i="${i}">
            <div class="tnp-tf-t">${fmt(r.t)}</div>
            <div class="tnp-tf-b"><button type="button" data-v="1">${esc(lblTrue)}</button><button type="button" data-v="0">${esc(lblFalse)}</button></div>
          </div>`).join("");
        host.addEventListener("click", (e) => {
          const b = e.target.closest("button[data-v]");
          if (!b || host.classList.contains("locked")) return;
          const row = b.closest(".tnp-tf");
          const i = Number(row.dataset.i);
          val[i] = b.dataset.v === "1";
          row.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
        });
      },
      check() {
        if (val.some((v) => v === null)) return null;
        const ok = val.every((v, i) => v === it.rows[i].v);
        return { ok, detail: "" };
      },
      lock() {
        el.classList.add("locked");
        el.querySelectorAll(".tnp-tf").forEach((row, i) => {
          const rowOk = val[i] === it.rows[i].v;
          row.classList.add(rowOk ? "is-right" : "is-wrong");
          const good = it.rows[i].v ? "1" : "0";
          row.querySelectorAll("button").forEach((b) => {
            if (b.dataset.v === good) b.classList.add("right");
            else if (b.classList.contains("on")) b.classList.add("wrong");
          });
        });
      }
    };
  }

  function order(it) {
    const list = shuffle(it.order);
    const count = list.length;
    const plainLen = (s) => String(s || "").replace(/\$|\\\w+|\{|\}|<[^>]+>/g, "").trim().length;
    const maxLen = Math.max(0, ...it.order.map(plainLen));
    const layout = (maxLen <= 14 && count <= 6) ? "is-compact" : (maxLen > 56 ? "is-stack" : "is-grid");
    const chosen = [];
    let el;
    function draw() {
      const out = el.querySelector(".tnp-ord-out");
      const pool = el.querySelector(".tnp-ord-pool");
      const resetBtn = el.querySelector("#tnp-ord-reset");
      out.innerHTML = list.map((_, n) => {
        if (n < chosen.length) {
          const k = chosen[n];
          return `<button type="button" class="tnp-chip placed" data-k="${k}" data-pos="${n}"><span class="tnp-ord-num">${n + 1}</span><span class="tnp-ord-txt">${fmt(list[k].v)}</span></button>`;
        }
        return `<div class="tnp-ord-slot"><span class="tnp-ord-slot-num">${n + 1}</span><span class="tnp-ord-slot-ph">Vị trí ${n + 1}</span></div>`;
      }).join("");
      pool.innerHTML = list.map((o, k) => (chosen.includes(k) ? "" : `<button type="button" class="tnp-chip" data-k="${k}"><span class="tnp-ord-txt">${fmt(o.v)}</span></button>`)).join("");
      pool.classList.toggle("is-empty", chosen.length >= count);
      if (resetBtn) resetBtn.disabled = chosen.length === 0;
    }
    return {
      mount(host) {
        el = host;
        host.innerHTML = `<div class="tnp-ord-wrap ${layout}" style="--ord-cols:${count}"><div class="tnp-ord-out"></div><div class="tnp-ord-pool"></div><div class="tnp-ord-reset-wrap"><button type="button" class="tnp-ord-reset" id="tnp-ord-reset">${TB_ICONS.rotate}<span>Làm lại thứ tự</span></button></div></div>`;
        draw();
        host.addEventListener("click", (e) => {
          if (host.classList.contains("locked")) return;
          const c = e.target.closest(".tnp-ord-pool .tnp-chip");
          if (c) { chosen.push(Number(c.dataset.k)); draw(); return; }
          const p = e.target.closest(".tnp-ord-out .tnp-chip.placed");
          if (p) { chosen.splice(chosen.indexOf(Number(p.dataset.k)), 1); draw(); return; }
          if (e.target.closest("#tnp-ord-reset")) { chosen.length = 0; draw(); }
        });
      },
      check() {
        if (chosen.length < list.length) return null;
        const got = chosen.map((k) => list[k].v);
        const ok = got.every((v, i) => v === it.order[i]);
        return { ok, detail: ok ? "" : `Thứ tự đúng: ${it.order.map(fmt).join(" → ")}` };
      },
      lock() {
        el.classList.add("locked");
        const resetBtn = el.querySelector("#tnp-ord-reset");
        if (resetBtn) resetBtn.disabled = true;
        el.querySelectorAll(".tnp-ord-out .tnp-chip.placed").forEach((chip, n) => {
          const isRight = list[Number(chip.dataset.k)].v === it.order[n];
          chip.classList.add(isRight ? "right" : "wrong");
        });
      }
    };
  }

  function sort(it) {
    const val = it.items.map(() => -1);
    let el;
    return {
      mount(host) {
        el = host;
        host.innerHTML = it.items.map((x, i) => `
          <div class="tnp-sort" data-i="${i}">
            <div class="tnp-sort-t">${fmt(x.t)}</div>
            <div class="tnp-sort-b">${it.cats.map((c, ci) => `<button type="button" data-c="${ci}">${fmt(c)}</button>`).join("")}</div>
          </div>`).join("");
        host.addEventListener("click", (e) => {
          const b = e.target.closest("button[data-c]");
          if (!b || host.classList.contains("locked")) return;
          const row = b.closest(".tnp-sort");
          val[Number(row.dataset.i)] = Number(b.dataset.c);
          row.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
        });
      },
      check() {
        if (val.some((v) => v < 0)) return null;
        const ok = val.every((v, i) => v === it.items[i].c);
        return { ok, detail: "" };
      },
      lock() {
        el.classList.add("locked");
        el.querySelectorAll(".tnp-sort").forEach((row, i) => {
          const rowOk = val[i] === it.items[i].c;
          row.classList.add(rowOk ? "is-right" : "is-wrong");
          row.querySelectorAll("button").forEach((b) => {
            if (Number(b.dataset.c) === it.items[i].c) b.classList.add("right");
            else if (b.classList.contains("on")) b.classList.add("wrong");
          });
        });
      }
    };
  }

  function match(it) {
    const rights = shuffle(it.pairs.map((p) => p[1]));
    const pairing = it.pairs.map(() => -1);
    let selL = -1;
    let locked = false;
    let el;
    let stageEl;
    let svgEl;
    let ro = null;

    function equalizeMatchHeights() {
      if (!el) return;
      const matchEl = el.querySelector(".tnp-match");
      if (!matchEl) return;
      if (window.innerWidth <= 760) {
        matchEl.style.removeProperty("--tnp-m-h");
        return;
      }
      matchEl.style.removeProperty("--tnp-m-h");
      let maxH = 0;
      matchEl.querySelectorAll(".tnp-m").forEach((btn) => {
        maxH = Math.max(maxH, Math.ceil(btn.getBoundingClientRect().height));
      });
      if (maxH > 0) matchEl.style.setProperty("--tnp-m-h", `${maxH}px`);
    }

    function drawLines() {
      if (!stageEl || !svgEl || !stageEl.isConnected) return;
      requestAnimationFrame(() => {
        if (!stageEl || !svgEl || !stageEl.isConnected) return;
        const sRect = stageEl.getBoundingClientRect();
        if (sRect.width <= 0 || sRect.height <= 0) return;
        const W = Math.round(sRect.width);
        const H = Math.round(sRect.height);
        svgEl.setAttribute("viewBox", `0 0 ${W} ${H}`);
        let paths = "";
        pairing.forEach((k, i) => {
          if (k < 0) return;
          const ld = el.querySelector(`[data-l="${i}"] .tnp-m-dot`);
          const rd = el.querySelector(`[data-r="${k}"] .tnp-m-dot`);
          if (!ld || !rd) return;
          const lr = ld.getBoundingClientRect();
          const rr = rd.getBoundingClientRect();
          const x1 = lr.left + lr.width / 2 - sRect.left;
          const y1 = lr.top + lr.height / 2 - sRect.top;
          const x2 = rr.left + rr.width / 2 - sRect.left;
          const y2 = rr.top + rr.height / 2 - sRect.top;
          const cx = (x1 + x2) / 2;
          const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${cx.toFixed(1)} ${y1.toFixed(1)}, ${cx.toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
          const isOk = rights[k].v === it.pairs[i][1];
          const col = locked ? (isOk ? "#16A34A" : "#E11D48") : MATCH_PALETTE[i % MATCH_PALETTE.length];
          const dash = locked && !isOk ? ` stroke-dasharray="7 6"` : "";
          paths += `<path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" opacity="0.92"/>`;
          paths += `<path d="${d}" fill="none" stroke="${col}" stroke-width="3.6" stroke-linecap="round"${dash}/>`;
        });
        svgEl.innerHTML = paths;
      });
    }

    function draw() {
      const rightPairIdx = new Array(rights.length).fill(-1);
      pairing.forEach((k, i) => {
        if (k >= 0) rightPairIdx[k] = i;
      });
      el.querySelector(".tnp-m-l").innerHTML = it.pairs
        .map((p, i) => {
          const k = pairing[i];
          const paired = k >= 0;
          const ci = paired ? i % MATCH_PALETTE.length : -1;
          const stateCls = locked && paired ? (rights[k].v === p[1] ? "is-right" : "is-wrong") : "";
          const colAttr = paired ? ` data-pair-col="${ci}"` : "";
          return `<button type="button" class="tnp-m ${selL === i ? "on" : ""} ${paired ? "is-paired" : ""} ${stateCls}" data-l="${i}"${colAttr}><span class="tnp-m-badge">${i + 1}</span><span class="tnp-m-txt">${fmt(p[0])}${paired ? `<em class="tnp-m-mobile-link">→ ${fmt(rights[k].v)}</em>` : ""}</span><span class="tnp-m-dot" aria-hidden="true"></span></button>`;
        })
        .join("");
      el.querySelector(".tnp-m-r").innerHTML = rights
        .map((r, k) => {
          const li = rightPairIdx[k];
          const paired = li >= 0;
          const ci = paired ? li % MATCH_PALETTE.length : -1;
          const stateCls = locked && paired ? (r.v === it.pairs[li][1] ? "is-right" : "is-wrong") : "";
          const colAttr = paired ? ` data-pair-col="${ci}"` : "";
          return `<button type="button" class="tnp-m ${paired ? "is-paired" : ""} ${stateCls}" data-r="${k}"${colAttr}><span class="tnp-m-dot" aria-hidden="true"></span><span class="tnp-m-badge">${String.fromCharCode(65 + k)}</span><span class="tnp-m-txt">${fmt(r.v)}</span></button>`;
        })
        .join("");
      equalizeMatchHeights();
      drawLines();
    }

    return {
      mount(host) {
        el = host;
        host.innerHTML = `<div class="tnp-match-stage"><svg class="tnp-match-lines" aria-hidden="true"></svg><div class="tnp-match"><div class="tnp-m-l"></div><div class="tnp-m-r"></div></div></div>`;
        stageEl = host.querySelector(".tnp-match-stage");
        svgEl = host.querySelector(".tnp-match-lines");
        draw();
        if (window.ResizeObserver && stageEl) {
          ro = new ResizeObserver(() => {
            if (!stageEl.isConnected) {
              ro.disconnect();
              return;
            }
            equalizeMatchHeights();
            drawLines();
          });
          ro.observe(stageEl);
        }
        host.addEventListener("click", (e) => {
          if (host.classList.contains("locked")) return;
          const l = e.target.closest("[data-l]");
          if (l) {
            const i = Number(l.dataset.l);
            if (pairing[i] >= 0) pairing[i] = -1;
            selL = selL === i ? -1 : i;
            draw();
            return;
          }
          const r = e.target.closest("[data-r]");
          if (r && selL >= 0) {
            const k = Number(r.dataset.r);
            const prev = pairing.indexOf(k);
            if (prev >= 0) pairing[prev] = -1;
            pairing[selL] = k;
            selL = -1;
            draw();
          }
        });
      },
      check() {
        if (pairing.some((p) => p < 0)) return null;
        const ok = pairing.every((k, i) => rights[k].v === it.pairs[i][1]);
        return { ok, detail: ok ? "" : it.pairs.map((p) => `${fmt(p[0])} → ${fmt(p[1])}`).join("<br>") };
      },
      lock() {
        locked = true;
        el.classList.add("locked");
        draw();
      },
      relayout: drawLines
    };
  }

  function short(it) {
    let input;
    let el;
    return {
      mount(host) {
        el = host;
        host.innerHTML = `<input type="text" class="tnp-input" placeholder="Nhập câu trả lời…" autocomplete="off">`;
        input = host.querySelector("input");
        input.focus();
      },
      check() {
        const v = norm(input.value);
        if (!v) return null;
        const ok = (it.answers || []).some((a) => norm(a) === v);
        return { ok, detail: ok ? "" : `Đáp án: ${(it.answers || []).map(esc).join(" / ")}` };
      },
      lock() {
        if (el) el.classList.add("locked");
        input.disabled = true;
      }
    };
  }

  function cloze(it) {
    const answers = [];
    const parts = String(it.template || "").split(/\{([^}]*)\}/);
    const filled = [];
    let el;
    parts.forEach((p, idx) => { if (idx % 2 === 1) answers.push(p); });
    const chips = shuffle(it.chips || answers);
    function draw() {
      let b = 0;
      el.querySelector(".tnp-cz-text").innerHTML = parts.map((p, idx) => {
        if (idx % 2 === 0) return fmt(p);
        const n = b++;
        return `<button type="button" class="tnp-blank ${filled[n] != null ? "on" : ""}" data-b="${n}">${filled[n] != null ? fmt(chips[filled[n]].v) : "&nbsp;&nbsp;&nbsp;&nbsp;"}</button>`;
      }).join("");
      el.querySelector(".tnp-cz-pool").innerHTML = chips.map((c, k) => (filled.includes(k) ? "" : `<button type="button" class="tnp-chip" data-k="${k}">${fmt(c.v)}</button>`)).join("");
    }
    return {
      mount(host) {
        el = host;
        host.innerHTML = `<div class="tnp-cz-text"></div><div class="tnp-cz-pool"></div>`;
        draw();
        host.addEventListener("click", (e) => {
          if (host.classList.contains("locked")) return;
          const bl = e.target.closest("[data-b]");
          if (bl) { filled[Number(bl.dataset.b)] = null; draw(); return; }
          const c = e.target.closest(".tnp-cz-pool [data-k]");
          if (c) {
            let slot = 0;
            while (slot < answers.length && filled[slot] != null) slot++;
            if (slot < answers.length) { filled[slot] = Number(c.dataset.k); draw(); }
          }
        });
      },
      check() {
        for (let n = 0; n < answers.length; n++) if (filled[n] == null) return null;
        const ok = answers.every((a, n) => norm(chips[filled[n]].v) === norm(a));
        return { ok, detail: ok ? "" : `Đáp án: ${answers.map(esc).join(", ")}` };
      },
      lock() {
        el.classList.add("locked");
        el.querySelectorAll(".tnp-blank[data-b]").forEach((bl) => {
          const n = Number(bl.dataset.b);
          const isRight = filled[n] != null && norm(chips[filled[n]].v) === norm(answers[n]);
          bl.classList.remove("on");
          bl.classList.add(isRight ? "right" : "wrong");
          bl.disabled = true;
        });
        el.querySelectorAll(".tnp-cz-pool .tnp-chip").forEach((c) => { c.disabled = true; });
      }
    };
  }

  function openq(it) {
    let area;
    let el;
    return {
      mount(host) {
        el = host;
        host.innerHTML = `<textarea class="tnp-input area" rows="4" placeholder="Viết câu trả lời của em…"></textarea>`;
        area = host.querySelector("textarea");
      },
      check() {
        if (!norm(area.value)) return null;
        return { ok: null, detail: it.sample ? `<strong>Gợi ý đáp án:</strong> ${fmt(it.sample)}` : "" };
      },
      lock() {
        if (el) el.classList.add("locked");
        area.disabled = true;
      }
    };
  }
  window.TruongNhaPlayer = { open, close, has, playResultSound };
})();
