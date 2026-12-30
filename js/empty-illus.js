/* ==========================================================================
   TRƯỜNG NHÀ UI — BỘ ILLUSTRATION TÔNG NEUTRAL CHO TRẠNG THÁI TRỐNG (EMPTY STATES)
   Phong cách vector bo tròn dịu nhẹ, bảng màu cool-slate trung tính (#F1F5F9–#64748B)
   ========================================================================== */
(function () {
  "use strict";

  const SVGS = {
    /* 1. Sách mở & thẻ bài học xếp nhẹ — Thư viện / Xưởng soạn / YCCĐ chưa có bài */
    books: `<svg viewBox="0 0 160 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="100" rx="58" ry="10" fill="#E2E8F0" opacity="0.72"/>
      <path d="M28 62c0-15 12-27 27-27 4-11 15-19 28-19 15 0 27 11 29 25 11 1 20 10 20 21H28Z" fill="#F1F5F9"/>
      <rect x="44" y="34" width="60" height="44" rx="8" fill="#E2E8F0" transform="rotate(-7 44 34)"/>
      <rect x="52" y="30" width="62" height="46" rx="8" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2" transform="rotate(5 52 30)"/>
      <path d="M36 52c0-4 3-7 7-7h28c6 0 9 3 9 8v41c-3-3-7-5-13-5H43c-4 0-7-3-7-7V52Z" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M124 52c0-4-3-7-7-7H89c-6 0-9 3-9 8v41c3-3 7-5 13-5h24c4 0 7-3 7-7V52Z" fill="#F8FAFC" stroke="#94A3B8" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="80" y1="53" x2="80" y2="94" stroke="#CBD5E1" stroke-width="2" stroke-linecap="round"/>
      <line x1="47" y1="60" x2="68" y2="60" stroke="#CBD5E1" stroke-width="3" stroke-linecap="round"/>
      <line x1="47" y1="69" x2="64" y2="69" stroke="#E2E8F0" stroke-width="3" stroke-linecap="round"/>
      <line x1="47" y1="78" x2="60" y2="78" stroke="#E2E8F0" stroke-width="3" stroke-linecap="round"/>
      <line x1="92" y1="60" x2="112" y2="60" stroke="#CBD5E1" stroke-width="3" stroke-linecap="round"/>
      <line x1="92" y1="69" x2="108" y2="69" stroke="#E2E8F0" stroke-width="3" stroke-linecap="round"/>
      <circle cx="128" cy="30" r="3" fill="#CBD5E1"/>
      <path d="M29 36l1.8 4.2 4.2 1.8-4.2 1.8L29 48l-1.8-4.2-4.2-1.8 4.2-1.8L29 36Z" fill="#CBD5E1"/>
      <circle cx="137" cy="48" r="2.2" fill="#E2E8F0"/>
    </svg>`,

    /* 2. Kính lúp trên trang tài liệu — Không tìm thấy kết quả phù hợp */
    search: `<svg viewBox="0 0 160 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="101" rx="54" ry="9" fill="#E2E8F0" opacity="0.72"/>
      <path d="M30 66c0-15 12-27 27-27 5-12 17-20 31-20 16 0 29 12 31 28 10 2 17 10 17 19H30Z" fill="#F1F5F9"/>
      <path d="M46 26h42l16 16v48a6 6 0 0 1-6 6H46a6 6 0 0 1-6-6V32a6 6 0 0 1 6-6Z" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2" stroke-dasharray="5 4" stroke-linejoin="round"/>
      <path d="M88 26v12a4 4 0 0 0 4 4h12" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="2" stroke-linejoin="round"/>
      <line x1="52" y1="50" x2="82" y2="50" stroke="#E2E8F0" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="52" y1="62" x2="74" y2="62" stroke="#E2E8F0" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="52" y1="74" x2="68" y2="74" stroke="#F1F5F9" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M107 79l14 14" stroke="#64748B" stroke-width="7" stroke-linecap="round"/>
      <path d="M107 79l14 14" stroke="#94A3B8" stroke-width="3" stroke-linecap="round"/>
      <circle cx="91" cy="63" r="22" fill="#FFFFFF" stroke="#94A3B8" stroke-width="3.2"/>
      <circle cx="91" cy="63" r="16" fill="#F1F5F9"/>
      <path d="M82 56a11 11 0 0 1 11-5" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="91" cy="65" r="2.2" fill="#94A3B8"/>
      <path d="M87.5 59c.5-2.6 2.1-4 4.2-4 2.3 0 3.8 1.3 3.8 3.3 0 1.8-1.1 2.7-2.6 3.5-1 .5-1.6 1-1.7 1.9" stroke="#94A3B8" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="32" cy="40" r="2.5" fill="#CBD5E1"/>
      <path d="M126 24l1.6 3.6 3.6 1.6-3.6 1.6-1.6 3.6-1.6-3.6-3.6-1.6 3.6-1.6 1.6-3.6Z" fill="#CBD5E1"/>
    </svg>`,

    /* 3. Bảng lớp & ghế/bóng học sinh rỗng — Chưa có lớp / chưa có học sinh */
    classroom: `<svg viewBox="0 0 160 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="102" rx="58" ry="9" fill="#E2E8F0" opacity="0.72"/>
      <rect x="34" y="20" width="92" height="52" rx="8" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2.4"/>
      <rect x="41" y="27" width="78" height="38" rx="4" fill="#F1F5F9"/>
      <line x1="52" y1="40" x2="88" y2="40" stroke="#CBD5E1" stroke-width="3" stroke-linecap="round"/>
      <line x1="52" y1="50" x2="74" y2="50" stroke="#E2E8F0" stroke-width="3" stroke-linecap="round"/>
      <rect x="92" y="59" width="16" height="4" rx="2" fill="#94A3B8"/>
      <circle cx="52" cy="80" r="9" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2"/>
      <path d="M36 99c0-7.7 7.2-13 16-13s16 5.3 16 13" fill="#F1F5F9" stroke="#94A3B8" stroke-width="2" stroke-linecap="round"/>
      <circle cx="108" cy="80" r="9" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2"/>
      <path d="M92 99c0-7.7 7.2-13 16-13s16 5.3 16 13" fill="#F1F5F9" stroke="#94A3B8" stroke-width="2" stroke-linecap="round"/>
      <circle cx="80" cy="76" r="11" fill="#FFFFFF" stroke="#64748B" stroke-width="2.2" stroke-dasharray="3.5 3"/>
      <path d="M61 99c0-9 8.5-15 19-15s19 6 19 15" fill="#FFFFFF" stroke="#64748B" stroke-width="2.2" stroke-dasharray="3.5 3" stroke-linecap="round"/>
      <path d="M134 25l1.6 3.6 3.6 1.6-3.6 1.6-1.6 3.6-1.6-3.6-3.6-1.6 3.6-1.6 1.6-3.6Z" fill="#CBD5E1"/>
      <circle cx="23" cy="44" r="2.8" fill="#CBD5E1"/>
    </svg>`,

    /* 4. Bảng kẹp bài tập & bút chì — Chưa giao bài / chưa có điểm / chưa có lịch sử */
    clipboard: `<svg viewBox="0 0 160 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="102" rx="52" ry="9" fill="#E2E8F0" opacity="0.72"/>
      <path d="M34 62c0-14 11-26 26-26 5-12 16-20 29-20 16 0 29 12 31 28 9 2 16 9 16 18H34Z" fill="#F1F5F9"/>
      <rect x="46" y="24" width="62" height="76" rx="10" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2.2"/>
      <rect x="53" y="34" width="48" height="58" rx="5" fill="#FFFFFF"/>
      <rect x="64" y="18" width="26" height="12" rx="5" fill="#CBD5E1" stroke="#64748B" stroke-width="2"/>
      <circle cx="77" cy="24" r="2" fill="#FFFFFF"/>
      <rect x="61" y="45" width="9" height="9" rx="2.5" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.8"/>
      <line x1="75" y1="49.5" x2="94" y2="49.5" stroke="#CBD5E1" stroke-width="3" stroke-linecap="round"/>
      <rect x="61" y="61" width="9" height="9" rx="2.5" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.8"/>
      <line x1="75" y1="65.5" x2="92" y2="65.5" stroke="#E2E8F0" stroke-width="3" stroke-linecap="round"/>
      <rect x="61" y="77" width="9" height="9" rx="2.5" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.8"/>
      <line x1="75" y1="81.5" x2="88" y2="81.5" stroke="#E2E8F0" stroke-width="3" stroke-linecap="round"/>
      <g transform="rotate(-38 113 72)">
        <rect x="108" y="46" width="10" height="40" rx="3" fill="#FFFFFF" stroke="#64748B" stroke-width="2"/>
        <path d="M108 82l5 10 5-10Z" fill="#E2E8F0" stroke="#64748B" stroke-width="2" stroke-linejoin="round"/>
        <rect x="108" y="44" width="10" height="8" rx="2" fill="#CBD5E1" stroke="#64748B" stroke-width="2"/>
      </g>
      <circle cx="33" cy="36" r="2.6" fill="#CBD5E1"/>
      <path d="M128 24l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5 1.5-3.5Z" fill="#CBD5E1"/>
    </svg>`,

    /* 5. Chậu cây & mầm ngủ yên — Vườn kỹ năng chưa có kỹ năng phù hợp */
    garden: `<svg viewBox="0 0 160 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="102" rx="54" ry="9" fill="#E2E8F0" opacity="0.72"/>
      <path d="M36 62c0-13 10-23 23-23 5-11 16-18 28-18 14 0 26 10 28 24 8 2 15 8 15 17H36Z" fill="#F1F5F9"/>
      <path d="M80 68V49" stroke="#64748B" stroke-width="3" stroke-linecap="round"/>
      <path d="M80 56c-12 0-19-8-18-16 9-1 18 5 18 16Z" fill="#CBD5E1" stroke="#64748B" stroke-width="2" stroke-linejoin="round"/>
      <path d="M80 52c11 0 18-7 17-15-9-1-17 5-17 15Z" fill="#E2E8F0" stroke="#64748B" stroke-width="2" stroke-linejoin="round"/>
      <path d="M56 68h48l-6 28a6 6 0 0 1-6 5H68a6 6 0 0 1-6-5l-6-28Z" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="52" y="64" width="56" height="9" rx="4.5" fill="#F1F5F9" stroke="#94A3B8" stroke-width="2.2"/>
      <ellipse cx="80" cy="83" rx="14" ry="4" fill="#F1F5F9"/>
      <path d="M36 42l1.6 3.6 3.6 1.6-3.6 1.6-1.6 3.6-1.6-3.6-3.6-1.6 3.6-1.6 1.6-3.6Z" fill="#CBD5E1"/>
      <circle cx="122" cy="36" r="2.6" fill="#CBD5E1"/>
    </svg>`,

    /* 6. Phong bì & bong bóng trống — Hộp thư / lời khích lệ / hỏi trợ lý trống */
    inbox: `<svg viewBox="0 0 160 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="102" rx="54" ry="9" fill="#E2E8F0" opacity="0.72"/>
      <path d="M30 62c0-14 11-26 26-26 6-11 18-18 31-18 16 0 29 12 31 27 8 2 14 9 14 17H30Z" fill="#F1F5F9"/>
      <path d="M40 50l40-20 40 20v40a8 8 0 0 1-8 8H48a8 8 0 0 1-8-8V50Z" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="52" y="34" width="56" height="38" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
      <line x1="63" y1="47" x2="97" y2="47" stroke="#E2E8F0" stroke-width="3" stroke-linecap="round"/>
      <line x1="63" y1="57" x2="86" y2="57" stroke="#F1F5F9" stroke-width="3" stroke-linecap="round"/>
      <path d="M40 54l40 26 40-26v36a8 8 0 0 1-8 8H48a8 8 0 0 1-8-8V54Z" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M119 21l18 6-10 5-2 7-3-7-3-11Z" fill="#E2E8F0" stroke="#64748B" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="30" cy="40" r="2.6" fill="#CBD5E1"/>
    </svg>`,

    /* 7. Khay hồ sơ & khiên tích neutral — Hàng chờ duyệt / xuất bản trống */
    queue: `<svg viewBox="0 0 160 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="102" rx="56" ry="9" fill="#E2E8F0" opacity="0.72"/>
      <path d="M32 64c0-14 11-26 25-26 5-11 16-18 28-18 16 0 28 11 30 26 9 2 15 9 15 18H32Z" fill="#F1F5F9"/>
      <rect x="44" y="64" width="72" height="32" rx="8" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2.2"/>
      <path d="M44 76h22c1 5 6 8 14 8s13-3 14-8h22v12a8 8 0 0 1-8 8H52a8 8 0 0 1-8-8V76Z" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M44 69l10-16a5 5 0 0 1 4.3-2.5h43.4a5 5 0 0 1 4.3 2.5l10 16" stroke="#94A3B8" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M80 18l20 7v16c0 12-8.4 22.6-20 26-11.6-3.4-20-14-20-26V25l20-7Z" fill="#FFFFFF" stroke="#64748B" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M71.5 41.5l5.8 5.8 11.5-11.8" stroke="#64748B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M31 38l1.6 3.6 3.6 1.6-3.6 1.6-1.6 3.6-1.6-3.6-3.6-1.6 3.6-1.6 1.6-3.6Z" fill="#CBD5E1"/>
      <circle cx="128" cy="34" r="2.6" fill="#CBD5E1"/>
    </svg>`
  };

  function render(kind, size) {
    const key = Object.prototype.hasOwnProperty.call(SVGS, kind) ? kind : "books";
    const sz = size === "lg" || size === "sm" ? size : "md";
    return `<div class="tn-empty-illus is-${sz}" aria-hidden="true">${SVGS[key]}</div>`;
  }

  window.TruongNhaEmptyIllus = { render, SVGS };
})();
