/* ==========================================================================
   TRƯỜNG NHÀ UI — LOGIC TƯƠNG TÁC (ĐỒNG BỘ 100% DỮ LIỆU TRANG GỐC)
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.TRUONGNHA_DATA;
  if (!DATA) return;

  const ORIGIN_BASE = "https://staging-truongnha.saokhue.io";

  const SUBJECT_ALIASES = {
    "tieng-viet": "tv",
    "dao-duc": "dd",
    "am-nhac": "an",
    "tieng-anh": "ta"
  };

  const SOLAR = window.TRUONGNHA_ICONS || {};

  const NAV_ICONS = {
    account: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7.5" r="4.2" fill="currentColor"/><path fill="currentColor" d="M4.2 18.6C4.2 15.6 7.7 13.5 12 13.5C16.3 13.5 19.8 15.6 19.8 18.6C19.8 20.6 18 22 15.4 22H8.6C6 22 4.2 20.6 4.2 18.6Z" opacity=".5"/></svg>`,
    more: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor" opacity=".5"/><circle cx="7.4" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="16.6" cy="12" r="1.6" fill="currentColor"/></svg>`,
    help: SOLAR.help || `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor" opacity=".5"/><path fill="currentColor" d="M12 7.75c-.62 0-1.12.5-1.12 1.12a.75.75 0 0 1-1.5 0A2.63 2.63 0 0 1 12 6.25a2.63 2.63 0 0 1 2.62 2.62c0 .71-.28 1.36-.74 1.83l-.84.88c-.22.28-.29.49-.29.67V13a.75.75 0 0 1-1.5 0v-.75c0-.66.3-1.19.61-1.58l.75-.82c.32-.28.51-.62.51-.98 0-.62-.5-1.12-1.12-1.12Z"/><circle cx="12" cy="16" r="1" fill="currentColor"/></svg>`,
    home: SOLAR.home || `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2 12.2039C2 9.91549 2 8.77128 2.5192 7.82274C3.0384 6.87421 3.98695 6.28551 5.88403 5.10813L7.88403 3.86687C9.88939 2.62229 10.8921 2 12 2C13.1079 2 14.1106 2.62229 16.116 3.86687L18.116 5.10812C20.0131 6.28551 20.9616 6.87421 21.4808 7.82274C22 8.77128 22 9.91549 22 12.2039V13.725C22 17.6258 22 19.5763 20.8284 20.7881C19.6569 22 17.7712 22 14 22H10C6.22876 22 4.34315 22 3.17157 20.7881C2 19.5763 2 17.6258 2 13.725V12.2039Z" opacity=".5"/><path fill="currentColor" d="M9.44666 15.3975C9.11389 15.1509 8.64418 15.2207 8.39752 15.5534C8.15086 15.8862 8.22067 16.3559 8.55343 16.6026C9.52585 17.3234 10.7151 17.75 12 17.75C13.285 17.75 14.4742 17.3234 15.4467 16.6026C15.7794 16.3559 15.8492 15.8862 15.6026 15.5534C15.3559 15.2207 14.8862 15.1509 14.5534 15.3975C13.8251 15.9374 12.9459 16.25 12 16.25C11.0541 16.25 10.175 15.9374 9.44666 15.3975Z"/></svg>`,
    book: SOLAR.library || `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 18H7.42578C6.34231 18 5.96314 18.0059 5.67285 18.0684C5.15962 18.1788 4.71302 18.4149 4.3877 18.7344C4.27803 18.8421 4.22312 18.8962 4.09668 19.2393C4.0241 19.4362 4.00002 19.5686 4 19.7002V7.8418C4 6.24463 4.0022 5.13053 4.11426 4.29004C4.22312 3.47366 4.42217 3.04134 4.72754 2.7334C5.03292 2.42551 5.46192 2.225 6.27148 2.11523C7.10491 2.00228 8.20938 2 9.79297 2H14.207C15.7906 2 16.8951 2.00228 17.7285 2.11523C18.5381 2.225 18.9671 2.42551 19.2725 2.7334C19.5778 3.04134 19.7769 3.47366 19.8857 4.29004C19.9978 5.13053 20 6.24463 20 7.8418V18H12V20.0283C12 20.3053 12 20.444 11.9053 20.5C11.8104 20.556 11.6804 20.4941 11.4209 20.3701L10.1787 19.7764C10.0911 19.7345 10.0472 19.7139 10 19.7139C9.95283 19.7139 9.9089 19.7345 9.82129 19.7764L8.5791 20.3701C8.31965 20.4941 8.18958 20.556 8.09473 20.5C7.99997 20.444 8 20.3053 8 20.0283V18Z" opacity=".5"/><path fill="currentColor" d="M8 18V20.0283C8 20.3053 8 20.444 8.09473 20.5C8.18958 20.556 8.31965 20.4941 8.5791 20.3701L9.82129 19.7764C9.9089 19.7345 9.95283 19.7139 10 19.7139C10.0472 19.7139 10.0911 19.7345 10.1787 19.7764L11.4209 20.3701C11.6804 20.4941 11.8104 20.556 11.9053 20.5C12 20.444 12 20.3053 12 20.0283V18H20C19.9964 18.9296 19.9785 19.6231 19.8867 20.1709C19.7774 20.8229 19.577 21.1681 19.2705 21.4141C18.9639 21.66 18.5333 21.8205 17.7207 21.9082C16.884 21.9984 15.7752 22 14.1855 22H9.75488C8.16487 22 7.05545 21.9985 6.21875 21.9082C5.40608 21.8205 4.97549 21.6601 4.66895 21.4141C4.36255 21.1681 4.16298 20.8228 4.05371 20.1709C4.04552 20.122 4.03733 20.0717 4.03027 20.0205C3.99018 19.7292 3.97014 19.5826 4.09668 19.2393C4.22312 18.8962 4.27803 18.8421 4.3877 18.7344C4.71302 18.4149 5.15962 18.1788 5.67285 18.0684C5.96314 18.0059 6.34231 18 7.42578 18H8Z"/></svg>`,
    clip: SOLAR.quiz || `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21 16V10C21 7.17 21 5.76 20.12 4.88C19.35 4.11 18.18 4.01 16 4H8C5.82 4.01 4.65 4.11 3.88 4.88C3 5.76 3 7.17 3 10V16C3 18.83 3 20.24 3.88 21.12C4.76 22 6.17 22 9 22H15C17.83 22 19.24 22 20.12 21.12C21 20.24 21 18.83 21 16Z" opacity=".5"/><path fill="currentColor" d="M14.5 2C15.33 2 16 2.67 16 3.5V4.5C16 5.33 15.33 6 14.5 6H9.5C8.67 6 8 5.33 8 4.5V3.5C8 2.67 8.67 2 9.5 2H14.5Z"/></svg>`,
    chart: SOLAR.chart || `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21 21.25a.75.75 0 0 1 0 1.5H3a.75.75 0 0 1 0-1.5h18Z"/><rect x="3" y="9" width="4" height="10" rx="2" fill="currentColor"/><rect x="10" y="5" width="4" height="14" rx="2" fill="currentColor" opacity=".5"/><rect x="17" y="2" width="4" height="17" rx="2" fill="currentColor" opacity=".5"/></svg>`,
    trophy: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 5.2H4.5A2.5 2.5 0 0 0 2 7.7v.6a4 4 0 0 0 4 4h1.1l-.5-7.1Zm10.8 0h2.1A2.5 2.5 0 0 1 22 7.7v.6a4 4 0 0 1-4 4h-1.1l.5-7.1ZM11 14.8h2v4.1h3a1.1 1.1 0 1 1 0 2.2H8a1.1 1.1 0 1 1 0-2.2h3v-4.1Z" opacity=".5"/><path fill="currentColor" d="M6.5 4.2A1.7 1.7 0 0 1 8.2 2.5h7.6a1.7 1.7 0 0 1 1.7 1.7v5.3a5.5 5.5 0 0 1-11 0V4.2Z"/></svg>`,
    users: `<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor" opacity=".5"><circle cx="16.8" cy="8.2" r="2.9"/><path d="M15.4 13.8c-.4 0-.8 0-1.2.1 1.8.9 3 2.4 3 4.3 0 .8-.2 1.5-.5 2.1h2.7c1.6 0 2.8-1 2.8-2.4 0-2.3-3-4.1-6.8-4.1Z"/></g><g fill="currentColor"><circle cx="9.2" cy="7.4" r="3.9"/><path d="M2.2 18.2c0-2.9 3.1-5 7-5s7 2.1 7 5c0 1.9-1.5 3.3-3.7 3.3H5.9c-2.2 0-3.7-1.4-3.7-3.3Z"/></g></svg>`,
    inbox: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2.6 12.2V8.5C2.6 5.4 2.6 3.9 3.6 2.9C4.6 2 6.1 2 9.2 2H14.8C17.9 2 19.4 2 20.4 2.9C21.4 3.9 21.4 5.4 21.4 8.5V12.2H16.2C15.1 12.2 14.3 12.9 13.8 13.8C13.4 14.5 12.8 15 12 15C11.2 15 10.6 14.5 10.2 13.8C9.7 12.9 8.9 12.2 7.8 12.2H2.6Z" opacity=".5"/><path fill="currentColor" d="M2.6 12.2H7.8C8.9 12.2 9.7 12.9 10.2 13.8C10.6 14.5 11.2 15 12 15C12.8 15 13.4 14.5 13.8 13.8C14.3 12.9 15.1 12.2 16.2 12.2H21.4V15.5C21.4 18.6 21.4 20.1 20.4 21.1C19.4 22 17.9 22 14.8 22H9.2C6.1 22 4.6 22 3.6 21.1C2.6 20.1 2.6 18.6 2.6 15.5V12.2Z"/></svg>`,
    pencil: SOLAR.pencil || `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14.7 4.4a2.8 2.8 0 0 1 3.96 0l.94.94a2.8 2.8 0 0 1 0 3.96L17.9 11l-4.9-4.9 1.7-1.7Z" opacity=".5"/><path fill="currentColor" d="m13 6.1 4.9 4.9-8.1 8.1a3 3 0 0 1-1.35.78l-3.9 1.05a1.1 1.1 0 0 1-1.34-1.34l1.05-3.9a3 3 0 0 1 .78-1.35L13 6.1Z"/></svg>`,
    layers: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="m2.9 12.7 8.4 4.7a1.4 1.4 0 0 0 1.4 0l8.4-4.7a1 1 0 0 0 0-1.74l-1.2-.68-7.2 4a1.4 1.4 0 0 1-1.4 0l-7.2-4-1.2.68a1 1 0 0 0 0 1.74Zm0 4.2 8.4 4.7a1.4 1.4 0 0 0 1.4 0l8.4-4.7a1 1 0 0 0 0-1.74l-1.2-.68-7.2 4a1.4 1.4 0 0 1-1.4 0l-7.2-4-1.2.68a1 1 0 0 0 0 1.74Z" opacity=".5"/><path fill="currentColor" d="M11.3 2.6 2.9 7.3a1 1 0 0 0 0 1.74l8.4 4.7a1.4 1.4 0 0 0 1.4 0l8.4-4.7a1 1 0 0 0 0-1.74l-8.4-4.7a1.4 1.4 0 0 0-1.4 0Z"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.2 4.6 5.1A2 2 0 0 0 3.3 7v4.9c0 5.3 3.7 9 8.7 10.3 5-1.3 8.7-5 8.7-10.3V7a2 2 0 0 0-1.3-1.9L12 2.2Z" opacity=".5"/><path fill="currentColor" d="M15.8 9.2a1 1 0 0 1 0 1.42l-4.2 4.2a1 1 0 0 1-1.42 0l-2-2a1 1 0 1 1 1.42-1.42l1.29 1.3 3.49-3.5a1 1 0 0 1 1.42 0Z"/></svg>`
  };

  const ROLE_CONFIG = {
    parent: {
      label: "Phụ huynh",
      desc: "Theo dõi con, giao bài & đồng hành",
      email: "manhdv+cn-ph1@saokhue.io",
      primaryNav: "Con tôi",
      avatarText: "P",
      accountName: "Phụ huynh",
      accountHint: "Tài khoản",
      avatarClass: "",
      defaultView: "family",
      defaultTab: "overview",
      slideCta: "Xem cùng con →",
      exerciseCta: "Luyện cùng con →",
      modalCta: "Mở bài học cùng con"
    },
    student: {
      label: "Học sinh",
      desc: "Học ở trường · Ôn ở nhà · Sao & huy hiệu",
      email: "manhdv+cn-hs1@saokhue.io",
      primaryNav: "Tổng quan",
      avatarText: "1",
      accountName: "[TEST] CN Học sinh 1",
      accountHint: "Học sinh",
      avatarClass: "role-student",
      defaultView: "role",
      defaultTab: "overview",
      slideCta: "Học ngay →",
      exerciseCta: "Làm bài →",
      modalCta: "Bắt đầu học ngay",
      navSections: [
        {
          label: "HỌC TẬP",
          items: [
            { nav: "role-tab", tab: "overview", label: "Tổng quan", icon: "home" },
            { nav: "thu-vien", label: "Thư viện", icon: "book" },
            { nav: "role-tab", tab: "assignments", label: "Bài tập", icon: "clip" },
            { nav: "role-tab", tab: "results", label: "Kết quả", icon: "chart" },
            { nav: "role-tab", tab: "achievements", label: "Thành tích", icon: "trophy" }
          ]
        }
      ]
    },
    teacher: {
      label: "Giáo viên",
      desc: "Không gian giảng dạy, lớp học & giao bài",
      email: "manhdv+cn-gv1@saokhue.io",
      primaryNav: "Tổng quan",
      avatarText: "1",
      accountName: "[TEST] CN Giáo viên 1",
      accountHint: "Giáo viên",
      avatarClass: "role-teacher",
      defaultView: "role",
      defaultTab: "overview",
      slideCta: "Trình chiếu →",
      exerciseCta: "Giao bài →",
      modalCta: "Trình chiếu trên lớp",
      navSections: [
        {
          label: "DẠY HỌC",
          items: [
            { nav: "role-tab", tab: "overview", label: "Tổng quan", icon: "home" },
            { nav: "thu-vien", label: "Thư viện", icon: "book" },
            { nav: "role-tab", tab: "classes", label: "Lớp học", icon: "users" }
          ]
        },
        {
          label: "TRAO ĐỔI",
          items: [{ nav: "role-tab", tab: "inbox", label: "Hộp thư", icon: "inbox" }]
        }
      ]
    },
    author: {
      label: "Tác giả",
      desc: "Không gian sáng tạo, Xưởng soạn & Kho câu hỏi",
      email: "manhdv+cn-tg1@saokhue.io",
      primaryNav: "Tổng quan",
      avatarText: "1",
      accountName: "[TEST] CN Tác giả 1",
      accountHint: "Tác giả",
      avatarClass: "role-author",
      defaultView: "role",
      defaultTab: "overview",
      slideCta: "Mở slide →",
      exerciseCta: "Mở câu hỏi →",
      modalCta: "Mở trong Xưởng soạn",
      navSections: [
        {
          label: "DẠY HỌC",
          items: [
            { nav: "role-tab", tab: "overview", label: "Tổng quan", icon: "home" },
            { nav: "thu-vien", label: "Thư viện", icon: "book" }
          ]
        },
        {
          label: "SOẠN VÀ DUYỆT",
          items: [
            { nav: "role-tab", tab: "studio", label: "Xưởng soạn", icon: "pencil" },
            { nav: "role-tab", tab: "qbank", label: "Kho câu hỏi", icon: "layers" }
          ]
        },
        {
          label: "TRAO ĐỔI",
          items: [{ nav: "role-tab", tab: "inbox", label: "Hộp thư", icon: "inbox" }]
        }
      ]
    },
    admin: {
      label: "Quản trị nội dung",
      desc: "Duyệt nội dung, Xưởng soạn, Kho câu hỏi & Mục lục",
      email: "manhdv+cn-qtnd1@saokhue.io",
      primaryNav: "Tổng quan",
      avatarText: "1",
      accountName: "[TEST] CN Quản trị nội dung 1",
      accountHint: "Quản trị nội dung",
      avatarClass: "role-admin",
      defaultView: "role",
      defaultTab: "overview",
      slideCta: "Kiểm tra →",
      exerciseCta: "Xem bộ câu →",
      modalCta: "Mở trong Duyệt nội dung",
      navSections: [
        {
          label: "DẠY HỌC",
          items: [
            { nav: "role-tab", tab: "overview", label: "Tổng quan", icon: "home" },
            { nav: "thu-vien", label: "Thư viện", icon: "book" }
          ]
        },
        {
          label: "SOẠN VÀ DUYỆT",
          items: [
            { nav: "role-tab", tab: "studio", label: "Xưởng soạn", icon: "pencil" },
            { nav: "role-tab", tab: "qbank", label: "Kho câu hỏi", icon: "layers" },
            { nav: "role-tab", tab: "moderation", label: "Duyệt nội dung", icon: "shield" }
          ]
        },
        {
          label: "TRAO ĐỔI",
          items: [{ nav: "role-tab", tab: "inbox", label: "Hộp thư", icon: "inbox" }]
        }
      ]
    }
  };

  const LIBRARY_CATALOG = { grade: 2, bookSet: "kntt" };

  const MOBILE_NAV = {
    parent: ["primary", "thu-vien", "account"],
    student: ["overview", "thu-vien", "assignments", "progress", "account"],
    teacher: ["overview", "thu-vien", "classes", "inbox", "account"],
    author: ["overview", "studio", "qbank", "inbox", "more"],
    admin: ["overview", "moderation", "qbank", "inbox", "more"]
  };
  const MOBILE_EXTRAS = {
    author: ["thu-vien", "account", "help"],
    admin: ["studio", "thu-vien", "account", "help"]
  };
  const mobileWidth = window.matchMedia("(max-width: 760px)");

  const NAV_STORAGE_KEY = "truongnha_nav_state_v1";
  let isBooting = false;

  const state = {
    view: "intro", // 'intro' | 'login' | 'library' | 'family' | 'role'
    role: "parent", // 'parent' | 'student' | 'teacher' | 'author' | 'admin'
    roleTab: "overview",
    libScopeMode: "all", // 'all' | 'assigned'
    highContrast: false,
    bookSet: LIBRARY_CATALOG.bookSet,
    grade: LIBRARY_CATALOG.grade,
    subject: "toan",
    filter: "all", // 'all' | 'slide' | 'exercise'
    search: "",
    activeChapter: "ch-0",
    lessonId: null,
    railMin: false,
    tocWidth: 352
  };

  const els = {
    body: document.body,
    libraryView: document.getElementById("library-view"),
    familyView: document.getElementById("family-view"),
    roleView: document.getElementById("role-view"),
    loginView: document.getElementById("login-view"),
    introView: document.getElementById("intro-view"),
    introFrame: document.getElementById("intro-frame"),
    libRoleBar: document.getElementById("lib-role-bar"),
    sidebar: document.getElementById("sidebar"),
    sidebarNav: document.querySelector("#sidebar .nav"),
    sidebarBackdrop: document.getElementById("sidebar-backdrop"),
    railToggle: document.getElementById("rail-toggle"),
    primaryNavLabel: document.getElementById("primary-nav-label"),
    roleSwitcher: document.getElementById("role-switcher"),
    accountBtn: document.getElementById("account-btn"),
    accountAvatar: document.getElementById("account-avatar"),
    accountName: document.getElementById("account-name"),
    accountHint: document.querySelector("#account-btn .acct-hint"),
    helpBtn: document.getElementById("help-btn"),
    guideBtn: document.getElementById("guide-btn"),
    feedbackBtn: document.getElementById("feedback-btn"),
    mobileNav: document.getElementById("mobile-bottom-nav"),
    mobileSheet: document.getElementById("mobile-nav-sheet"),
    mobileSheetItems: document.getElementById("mobile-nav-sheet-items"),
    mobileTocBtn: document.getElementById("mobile-toc-btn"),
    tabletTocBtn: document.getElementById("tablet-toc-btn"),
    closeTocBtn: document.getElementById("close-toc-btn"),
    contextBtn: document.getElementById("pick-context-btn"),
    contextLabel: document.getElementById("current-context-label"),
    searchInput: document.getElementById("lesson-search"),
    libSearchToggle: document.getElementById("lib-search-toggle"),
    searchClearBtn: document.getElementById("search-clear-btn"),
    subjectTabs: document.getElementById("subject-tabs"),
    subjectMore: document.getElementById("subject-more"),
    spotlightSlot: document.getElementById("spotlight-slot"),
    catDetail: document.getElementById("cat-detail"),
    chaptersContainer: document.getElementById("chapters-container"),
    catToc: document.getElementById("cat-toc"),
    tocCount: document.getElementById("toc-count"),
    tocList: document.getElementById("toc-list"),
    splitter: document.getElementById("cat-splitter"),
    pickerModal: document.getElementById("picker-modal"),
    pickerModalBody: document.getElementById("picker-modal-body"),
    pickerDoneBtn: document.getElementById("picker-done-btn"),
    previewModal: document.getElementById("preview-modal"),
    previewKicker: document.getElementById("preview-modal-kicker"),
    previewTitle: document.getElementById("preview-modal-title"),
    previewBody: document.getElementById("preview-modal-body"),
    previewFoot: document.getElementById("preview-modal-foot")
  };

  /* ------------------------------------------------------------------------
     BIỂU TƯỢNG SVG & MINH HỌA ĐA LỚP
     ------------------------------------------------------------------------ */
  const ICONS = window.TRUONGNHA_ICONS || {};
  const SUBJECT_ARTS = window.TRUONGNHA_SUBJECT_ARTS || {};

  const SUBJECT_ICONS = {
    pencil: ICONS.pencil || "",
    calc: ICONS.calc || "",
    heart: ICONS.heart || "",
    leaf: ICONS.leaf || "",
    music: ICONS.music || "",
    translate: ICONS.translate || ""
  };

  const TYPE_ICONS = {
    slide: ICONS.slide || "",
    quiz: ICONS.quiz || "",
    interactive: ICONS.interactive || "",
    game: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="5"/><path d="M6 12h4M8 10v4"/><circle cx="15.5" cy="11" r="1" fill="currentColor" stroke="none"/><circle cx="18" cy="13" r="1" fill="currentColor" stroke="none"/></svg>`
  };

  const CHECK_ICON = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m3.5 8.5 3 3 6-6.5"/></svg>`;

  const SLIDE_IMAGES = {
    bee: { bg: "#F9B900", src: "./assets/illustrations/slide-bee-2d.svg?v=flat" },
    space: { bg: "#4F7CF6", src: "./assets/illustrations/slide-space-2d.svg?v=flat2" },
    cloud: { bg: "#3BB8F5", src: "./assets/illustrations/slide-cloud-2d.svg?v=flat" },
    camp: { bg: "#69C41B", src: "./assets/illustrations/slide-camp-2d.svg?v=flat" },
    harvest: { bg: "#F37A55", src: "./assets/illustrations/slide-library-2d.svg?v=flat2" },
    owl: { bg: "#F37A55", src: "./assets/illustrations/slide-library-2d.svg?v=flat2" },
    frog: { bg: "#29C0A4", src: "./assets/illustrations/slide-nature-2d.svg?v=flat" },
    star: { bg: "#4F7CF6", src: "./assets/illustrations/slide-space-2d.svg?v=flat2" }
  };

  const QUIZ_IMAGE = "./assets/illustrations/card-quiz-2d.svg?v=flat";
  const INTERACTIVE_IMAGE = "./assets/illustrations/card-interactive-2d.svg?v=flat";

  const SUBJECT_HERO = {
    tv: {
      svg: `<svg class="hero-subj-svg" viewBox="0 0 240 104" fill="none" aria-hidden="true">
        <circle cx="140" cy="52" r="44" fill="#FFFFFF" fill-opacity="0.14"/>
        <circle cx="140" cy="52" r="34" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="1.4" stroke-dasharray="5 5"/>
        <rect x="76" y="42" width="112" height="44" rx="14" fill="#BAE6FD" fill-opacity="0.34"/>
        <path d="M90 36c0-4.4 3.6-8 8-8h34c4.4 0 8 3.6 8 8v44c-10-4.5-24-5.5-50 0V36Z" fill="#FFFFFF"/>
        <path d="M190 36c0-4.4-3.6-8-8-8h-34c-4.4 0-8 3.6-8 8v44c10-4.5 24-5.5 50 0V36Z" fill="#E0F2FE"/>
        <rect x="102" y="41" width="24" height="4" rx="2" fill="#93C5FD"/>
        <rect x="102" y="51" width="18" height="4" rx="2" fill="#BAE6FD"/>
        <rect x="102" y="61" width="22" height="4" rx="2" fill="#BAE6FD"/>
        <rect x="150" y="41" width="24" height="4" rx="2" fill="#60A5FA"/>
        <rect x="150" y="51" width="26" height="4" rx="2" fill="#93C5FD"/>
        <rect x="150" y="61" width="16" height="4" rx="2" fill="#BAE6FD"/>
        <rect x="52" y="18" width="46" height="30" rx="12" fill="#FB7185"/>
        <path d="M72 48l-7 8 1-8Z" fill="#FB7185"/>
        <circle cx="67" cy="33" r="2.6" fill="#FFFFFF"/>
        <circle cx="75" cy="33" r="2.6" fill="#FFFFFF"/>
        <circle cx="83" cy="33" r="2.6" fill="#FFFFFF"/>
        <g transform="rotate(-32 190 34)">
          <rect x="172" y="25" width="38" height="12" rx="6" fill="#FDE047"/>
          <rect x="200" y="25" width="10" height="12" rx="4" fill="#FDA4AF"/>
          <polygon points="173,25 162,31 173,37" fill="#FFFFFF"/>
          <circle cx="164.5" cy="31" r="2" fill="#128CFF"/>
        </g>
        <path d="M214 66l2.5 5.5 5.5 2.5-5.5 2.5-2.5 5.5-2.5-5.5-5.5-2.5 5.5-2.5Z" fill="#6EE7B7"/>
        <circle cx="58" cy="70" r="4" fill="#FDE047"/>
      </svg>`,
      desc: "Đọc hiểu, viết sáng tạo và mở rộng vốn từ"
    },
    toan: {
      svg: `<svg class="hero-subj-svg" viewBox="0 0 240 104" fill="none" aria-hidden="true">
        <rect x="64" y="20" width="144" height="68" rx="34" fill="#FFFFFF" fill-opacity="0.14"/>
        <circle cx="136" cy="52" r="43" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="1.4"/>
        <path d="M148 82V20l58 62h-58Z" fill="#FDE047"/>
        <path d="M161 68V47l20 21h-20Z" fill="#128CFF" fill-opacity="0.16"/>
        <rect x="148" y="34" width="6" height="3" rx="1.5" fill="#FFFFFF"/>
        <rect x="148" y="45" width="9" height="3" rx="1.5" fill="#FFFFFF"/>
        <rect x="148" y="56" width="6" height="3" rx="1.5" fill="#FFFFFF"/>
        <rect x="76" y="26" width="54" height="54" rx="16" fill="#FFFFFF"/>
        <rect x="99" y="39" width="8" height="28" rx="4" fill="#128CFF"/>
        <rect x="89" y="49" width="28" height="8" rx="4" fill="#128CFF"/>
        <path d="M120 80a26 26 0 0 1 26-26v26h-26Z" fill="#FB7185"/>
        <circle cx="136" cy="68" r="7" fill="#FDA4AF"/>
        <circle cx="192" cy="36" r="19" fill="#6EE7B7"/>
        <rect x="183" y="31" width="18" height="4" rx="2" fill="#FFFFFF"/>
        <rect x="183" y="38" width="18" height="4" rx="2" fill="#FFFFFF"/>
        <path d="M58 24l2.5 5.5 5.5 2.5-5.5 2.5-2.5 5.5-2.5-5.5-5.5-2.5 5.5-2.5Z" fill="#FDE047"/>
        <circle cx="218" cy="64" r="4.5" fill="#BAE6FD"/>
      </svg>`,
      desc: "Tư duy số học, hình học và giải toán qua câu chuyện"
    },
    dd: {
      svg: `<svg class="hero-subj-svg" viewBox="0 0 240 104" fill="none" aria-hidden="true">
        <circle cx="136" cy="52" r="44" fill="#FFFFFF" fill-opacity="0.14"/>
        <circle cx="136" cy="52" r="32" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="1.4"/>
        <path d="M74 62c12 18 35 28 62 28s50-10 62-28c-16 8-38 12-62 12s-46-4-62-12Z" fill="#6EE7B7"/>
        <path d="M88 54c10 14 28 22 48 22s38-8 48-22c-12 6-30 9-48 9s-36-3-48-9Z" fill="#FFFFFF"/>
        <path d="M136 69C118 58 108 46 108 35.5c0-7.5 6-13.5 13.5-13.5 5.2 0 9.8 2.9 14.5 7.5 4.7-4.6 9.3-7.5 14.5-7.5 7.5 0 13.5 6 13.5 13.5C164 46 154 58 136 69Z" fill="#FB7185"/>
        <path d="M119 29c-3.5 0-6 2.7-6 6" stroke="#FDA4AF" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M174 16l3.2 7.5 7.5 3.2-7.5 3.2-3.2 7.5-3.2-7.5-7.5-3.2 7.5-3.2Z" fill="#FDE047"/>
        <circle cx="88" cy="30" r="6" fill="#E0F2FE"/>
        <circle cx="196" cy="48" r="4" fill="#FFFFFF" fill-opacity="0.72"/>
      </svg>`,
      desc: "Bồi dưỡng thói quen tốt, lòng nhân ái và kỹ năng sống"
    },
    tnxh: {
      svg: `<svg class="hero-subj-svg" viewBox="0 0 240 104" fill="none" aria-hidden="true">
        <rect x="60" y="24" width="146" height="64" rx="32" fill="#FFFFFF" fill-opacity="0.14"/>
        <circle cx="94" cy="38" r="18" fill="#FDE047"/>
        <circle cx="94" cy="38" r="24" stroke="#FDE047" stroke-opacity="0.38" stroke-width="1.5"/>
        <rect x="118" y="20" width="54" height="18" rx="9" fill="#FFFFFF" fill-opacity="0.88"/>
        <circle cx="136" cy="20" r="10" fill="#FFFFFF" fill-opacity="0.88"/>
        <path d="M84 82c8-26 30-42 58-42 8 24-4 42-28 42H84Z" fill="#6EE7B7"/>
        <path d="M126 82c10-22 30-34 54-32 4 20-8 32-28 32h-26Z" fill="#34D399"/>
        <rect x="148" y="54" width="38" height="28" rx="5" fill="#FFFFFF"/>
        <path d="M142 56l25-20 25 20h-50Z" fill="#FB7185"/>
        <rect x="162" y="64" width="10" height="18" rx="5" fill="#128CFF"/>
        <circle cx="204" cy="40" r="4" fill="#E0F2FE"/>
        <path d="M68 62l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2Z" fill="#FFFFFF"/>
      </svg>`,
      desc: "Khám phá thiên nhiên, gia đình và thế giới quanh em"
    },
    an: {
      svg: `<svg class="hero-subj-svg" viewBox="0 0 240 104" fill="none" aria-hidden="true">
        <circle cx="136" cy="52" r="44" fill="#FFFFFF" fill-opacity="0.14"/>
        <circle cx="136" cy="52" r="33" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="1.4"/>
        <rect x="68" y="48" width="10" height="28" rx="5" fill="#6EE7B7"/>
        <rect x="83" y="34" width="10" height="42" rx="5" fill="#FDE047"/>
        <rect x="98" y="54" width="10" height="22" rx="5" fill="#FB7185"/>
        <rect x="116" y="48" width="76" height="32" rx="10" fill="#FFFFFF"/>
        <rect x="131" y="48" width="8" height="17" rx="3" fill="#2563EB"/>
        <rect x="149" y="48" width="8" height="17" rx="3" fill="#2563EB"/>
        <rect x="167" y="48" width="8" height="17" rx="3" fill="#2563EB"/>
        <path d="M150 40V18l30-5v22" stroke="#FDE047" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M150 18l30-5v7l-30 5v-7Z" fill="#FDE047"/>
        <circle cx="144" cy="40" r="7.5" fill="#FDE047"/>
        <circle cx="174" cy="35" r="7.5" fill="#FDE047"/>
        <path d="M206 28l2.2 5 5 2.2-5 2.2-2.2 5-2.2-5-5-2.2 5-2.2Z" fill="#FFFFFF"/>
      </svg>`,
      desc: "Cảm thụ giai điệu, tiết tấu và nhạc cụ vui nhộn"
    },
    ta: {
      svg: `<svg class="hero-subj-svg" viewBox="0 0 240 104" fill="none" aria-hidden="true">
        <circle cx="138" cy="52" r="44" fill="#FFFFFF" fill-opacity="0.14"/>
        <circle cx="138" cy="52" r="34" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="1.4" stroke-dasharray="6 5"/>
        <circle cx="122" cy="52" r="30" fill="#E0F2FE"/>
        <path d="M100 44c8-10 20-12 24-4 4 8-8 14-6 22 2 6 10 8 10 16-14 0-28-14-28-34Z" fill="#6EE7B7"/>
        <path d="M138 30c8 4 14 14 14 22-8 2-14-4-16-10-2-6 0-10 2-12Z" fill="#34D399"/>
        <rect x="134" y="18" width="60" height="38" rx="14" fill="#FFFFFF"/>
        <path d="M146 56l-2 10 12-10Z" fill="#FFFFFF"/>
        <path d="M158 46l7.5-18h5.5l7.5 18h-4.8l-1.5-4h-7.8l-1.5 4H158Zm7.7-7.8h5.2l-2.6-7.2-2.6 7.2Z" fill="#128CFF"/>
        <rect x="74" y="48" width="52" height="32" rx="12" fill="#FDE047"/>
        <path d="M88 80l-4 9 12-9Z" fill="#FDE047"/>
        <rect x="86" y="59" width="28" height="4.5" rx="2.25" fill="#FFFFFF"/>
        <rect x="86" y="67" width="18" height="4.5" rx="2.25" fill="#FFFFFF" fill-opacity="0.8"/>
        <circle cx="204" cy="64" r="5" fill="#FB7185"/>
        <path d="M82 24l2.2 5 5 2.2-5 2.2-2.2 5-2.2-5-5-2.2 5-2.2Z" fill="#FFFFFF"/>
      </svg>`,
      desc: "Từ vựng, phát âm và giao tiếp tiếng Anh sinh động"
    }
  };

  /* ------------------------------------------------------------------------
     HÀM HỖ TRỢ & TRA CỨU DỮ LIỆU
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getBookSetObj(bookSetId) {
    return (DATA.bookSets || []).find((b) => b.id === bookSetId) || (DATA.bookSets || [])[0] || { id: "kntt", label: "Kết nối tri thức", short: "KNTT" };
  }

  function getGradeGroupsForBook(bookSetId) {
    if (DATA.gradeGroupsByBook && DATA.gradeGroupsByBook[bookSetId]) {
      return DATA.gradeGroupsByBook[bookSetId];
    }
    return (DATA.gradeGroups || []).map((grp) => ({
      label: grp.label,
      grades: grp.grades.map((g) => (typeof g === "object" ? g : { g, label: `Lớp ${g}` }))
    }));
  }

  function getAvailableGradesForBook(bookSetId) {
    const bookCat = DATA.catalog && DATA.catalog[bookSetId];
    if (!bookCat) return bookSetId === LIBRARY_CATALOG.bookSet ? [LIBRARY_CATALOG.grade] : [];
    return Object.keys(bookCat).map(Number).filter((n) => !Number.isNaN(n)).sort((a, b) => a - b);
  }

  function getGradeLabel(bookSetId, grade) {
    const groups = getGradeGroupsForBook(bookSetId);
    for (const grp of groups) {
      for (const item of grp.grades || []) {
        if (Number(item.g) === Number(grade)) return item.label || `Lớp ${grade}`;
      }
    }
    return `Lớp ${grade}`;
  }

  function getSubjectObj(id) {
    if (DATA.subjectCatalog && DATA.subjectCatalog[id]) return DATA.subjectCatalog[id];
    return DATA.subjects.find((s) => s.id === id) || DATA.subjects[1] || { id, name: id, tabName: id, color: "#3470D6", icon: "book" };
  }

  function getSubjectsForCurrentCatalog() {
    const entry = DATA.catalog && DATA.catalog[state.bookSet] && DATA.catalog[state.bookSet][String(state.grade)];
    if (entry && Array.isArray(entry.subjects) && entry.subjects.length) {
      return entry.subjects.map((id) => getSubjectObj(id));
    }
    return DATA.subjects;
  }

  function getChaptersForSubject(subjectId) {
    const entry = DATA.catalog && DATA.catalog[state.bookSet] && DATA.catalog[state.bookSet][String(state.grade)];
    if (entry && entry.curricula) {
      return entry.curricula[subjectId] || [];
    }
    return hasLibraryCatalog() ? DATA.curricula[subjectId] || [] : [];
  }

  function hasLibraryCatalog() {
    if (DATA.catalog) {
      return Boolean(DATA.catalog[state.bookSet] && DATA.catalog[state.bookSet][String(state.grade)]);
    }
    return state.grade === LIBRARY_CATALOG.grade && state.bookSet === LIBRARY_CATALOG.bookSet;
  }

  function countResources(chapters) {
    let slide = 0;
    let exercise = 0;
    let populatedLessons = 0;
    let totalLessons = 0;

    chapters.forEach((ch) => {
      ch.lessons.forEach((les) => {
        totalLessons += 1;
        const cards = les.cards || [];
        if (cards.length > 0) populatedLessons += 1;
        cards.forEach((c) => {
          if (c.kind === "slide") slide += 1;
          else exercise += 1;
        });
      });
    });
    return { all: slide + exercise, slide, exercise, populatedLessons, totalLessons };
  }

  function findFirstPopulatedTarget(chapters) {
    for (const ch of chapters) {
      for (const les of ch.lessons) {
        if (les.cards && les.cards.length > 0) {
          const preferred = les.cards.find((c) => c.kind === "slide") || les.cards[0];
          return { ch, les, card: preferred };
        }
      }
    }
    return null;
  }

  function findCardById(cardId) {
    const chapters = getChaptersForSubject(state.subject);
    for (const ch of chapters) {
      for (const les of ch.lessons) {
        for (const card of les.cards || []) {
          if (card.id === cardId) return { ch, les, card };
        }
      }
    }
    return null;
  }

  function renderSidebarNav() {
    if (!els.sidebarNav) return;
    const roleMeta = ROLE_CONFIG[state.role] || ROLE_CONFIG.parent;
    if (state.role === "parent") {
      els.sidebarNav.innerHTML = `
        <button type="button" class="nav-item" data-nav="primary" id="primary-nav-btn">
          <span class="nav-ic" aria-hidden="true">${NAV_ICONS.home}</span>
          <span class="nav-label" id="primary-nav-label">${escapeHtml(roleMeta.primaryNav)}</span>
        </button>
        <button type="button" class="nav-item" data-nav="thu-vien">
          <span class="nav-ic" aria-hidden="true">${NAV_ICONS.book}</span>
          <span class="nav-label">Thư viện</span>
        </button>
      `;
      els.primaryNavLabel = document.getElementById("primary-nav-label");
      return;
    }

    const sectionsHtml = (roleMeta.navSections || [])
      .map(
        (sec) => `
        <div class="nav-group-label">${escapeHtml(sec.label)}</div>
        ${sec.items
          .map(
            (item) => `
          <button
            type="button"
            class="nav-item"
            data-nav="${escapeHtml(item.nav)}"
            ${item.tab ? `data-role-tab="${escapeHtml(item.tab)}"` : ""}
          >
            <span class="nav-ic" aria-hidden="true">${NAV_ICONS[item.icon] || NAV_ICONS.home}</span>
            <span class="nav-label">${escapeHtml(item.label)}</span>
          </button>
        `
          )
          .join("")}
      `
      )
      .join("");
    els.sidebarNav.innerHTML = sectionsHtml;
    els.primaryNavLabel = null;
  }

  function mobileNavItems() {
    const role = ROLE_CONFIG[state.role];
    const items = Object.fromEntries((role.navSections || []).flatMap((group) =>
      group.items.map((item) => [item.tab || item.nav, item])
    ));
    return {
      ...items,
      primary: { nav: "primary", label: role.primaryNav, icon: "home" },
      "thu-vien": { nav: "thu-vien", label: "Thư viện", icon: "book" },
      progress: { nav: "role-tab", tab: "results", label: "Tiến độ", icon: "chart" },
      account: { label: "Tài khoản", icon: "account" },
      more: { label: "Thêm", icon: "more" },
      help: { label: "Trợ giúp", icon: "help" }
    };
  }

  function renderMobileNav() {
    els.mobileNav.hidden = state.view === "login" || state.view === "intro";
    if (els.mobileNav.hidden) return;
    const items = mobileNavItems();
    const extras = MOBILE_EXTRAS[state.role] || [];
    const current = state.view === "library" ? "thu-vien"
      : state.view === "family" ? "primary"
      : state.role === "student" && ["results", "achievements"].includes(state.roleTab)
        ? "progress" : state.roleTab;
    const renderButton = (id) => {
      const item = items[id];
      const active = id === current || (id === "more" && extras.includes(current));
      return `<button type="button" data-mobile-nav="${id}" ${active ? 'aria-current="page"' : ""}
        ${id === "more" ? 'aria-haspopup="dialog" aria-controls="mobile-nav-sheet"' : ""}>
        ${NAV_ICONS[item.icon]}<span>${escapeHtml(item.label)}</span>
      </button>`;
    };
    const focusedId = els.mobileNav.contains(document.activeElement) ? document.activeElement.dataset.mobileNav : "";
    els.mobileNav.innerHTML = MOBILE_NAV[state.role].map(renderButton).join("");
    els.mobileSheetItems.innerHTML = extras.map(renderButton).join("");
    if (focusedId) els.mobileNav.querySelector(`[data-mobile-nav="${focusedId}"]`)?.focus({ preventScroll: true });
  }

  function navigateMain(nav, tab, resetMobileScroll = false) {
    if (nav === "primary") {
      switchView("family", "primary");
      window.TruongNhaFamily?.render({ resetScroll: true });
    } else if (nav === "role-tab") {
      state.roleTab = tab || "overview";
      switchView("role", "role-tab");
    } else if (nav === "thu-vien") {
      switchView("library", "thu-vien");
    }
    if (resetMobileScroll && mobileWidth.matches) window.scrollTo(0, 0);
  }

  function goOverview() {
    if (window.TruongNhaPlayer && typeof window.TruongNhaPlayer.close === "function") {
      window.TruongNhaPlayer.close();
    }
    if (els.sidebar) els.sidebar.classList.remove("mobile-open");
    if (els.catToc) els.catToc.classList.remove("mobile-open");
    if (els.sidebarBackdrop) els.sidebarBackdrop.hidden = true;
    if (els.mobileSheet && els.mobileSheet.open) els.mobileSheet.close();
    if (els.previewModal && typeof closeModal === "function") closeModal(els.previewModal);
    if (state.role === "parent") {
      window.TruongNhaFamily?.restoreNavState?.({ subPage: "dashboard" });
      navigateMain("primary", null, true);
    } else {
      window.TruongNhaRoles?.restoreNavState?.({ studentSubPage: "main" });
      navigateMain("role-tab", ROLE_CONFIG[state.role]?.defaultTab || "overview", true);
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function getVisibleSubjects() {
    const pool = getSubjectsForCurrentCatalog();
    if (state.libScopeMode !== "assigned") {
      return pool;
    }
    const rData = window.TRUONGNHA_ROLES_DATA || {};
    let allowedIds = null;
    if (state.role === "parent") {
      allowedIds = ["toan", "tv", "nv", "ta", "eng", "dd", "gdcd"];
    } else if (state.role === "student") {
      const quick = rData.student && Array.isArray(rData.student.quickSubjects) ? rData.student.quickSubjects : null;
      allowedIds = quick ? quick.map((s) => s.id) : ["dd", "gdcd", "toan", "tv", "nv", "ta", "eng"];
    } else if (state.role === "teacher") {
      const rolesApi = window.TruongNhaRoles;
      if (rolesApi && typeof rolesApi.getTeacherAssignedSubjectIds === "function") {
        const ids = rolesApi.getTeacherAssignedSubjectIds();
        if (Array.isArray(ids) && ids.length) allowedIds = ids;
      }
    } else if (state.role === "author" || state.role === "admin") {
      const scopeSubj = rData.author && rData.author.assignedScope ? rData.author.assignedScope.subjectId : "toan";
      allowedIds = [scopeSubj || "toan"];
    }
    if (!allowedIds || !allowedIds.length) return pool;
    const filtered = pool.filter((s) => allowedIds.includes(s.id));
    return filtered.length ? filtered : pool;
  }

  function ensureVisibleSubject() {
    const visible = getVisibleSubjects();
    if (!visible.length) return;
    if (!visible.some((s) => s.id === state.subject)) {
      const equivMap = { tv: "nv", nv: "tv", ta: "eng", eng: "ta", tnxh: "khtn", kh: "khtn", khtn: "tnxh", dd: "gdcd", gdcd: "dd" };
      const mapped = equivMap[state.subject];
      state.subject = mapped && visible.some((s) => s.id === mapped) ? mapped : visible[0].id;
      const chapters = getChaptersForSubject(state.subject);
      state.activeChapter = chapters[0]?.key || "ch-0";
    }
  }

  function renderLibraryRoleBar() {
    if (!els.libRoleBar) return;
    els.libRoleBar.hidden = false;
    const assignedLabel = {
      parent: "Môn con đang học",
      student: "Môn em đang học",
      teacher: "Môn tôi dạy"
    }[state.role] || "Môn được giao";
    const showMore = state.role === "author" || state.role === "admin";
    els.libRoleBar.innerHTML = `
      <div class="lib-seg-wrap" role="radiogroup" aria-label="Phạm vi môn">
        <button type="button" class="lib-seg-btn ${state.libScopeMode === "assigned" ? "active" : ""}" data-lib-scope="assigned">${assignedLabel}</button>
        <button type="button" class="lib-seg-btn ${state.libScopeMode === "all" ? "active" : ""}" data-lib-scope="all">Tất cả môn</button>
      </div>
      <select class="lib-scope-select" aria-label="Phạm vi môn">
        <option value="all" ${state.libScopeMode === "all" ? "selected" : ""}>Tất cả môn</option>
        <option value="assigned" ${state.libScopeMode === "assigned" ? "selected" : ""}>${assignedLabel}</option>
      </select>
      ${
        showMore
          ? `<div class="lib-more-wrap">
               <button type="button" class="lib-more-btn" id="lib-more-btn" aria-haspopup="true" aria-expanded="false">•••</button>
               <div class="lib-more-menu" id="lib-more-menu" hidden>
                 ${state.role === "admin" ? `<button type="button" data-lib-extra="add-toc">+ Thêm bài vào mục lục</button>` : ""}
                 <button type="button" data-lib-extra="print-wb">In sách bài tập</button>
               </div>
             </div>`
          : ""
      }
    `;
  }

  function applyThemeAndRole() {
    const subj = getSubjectObj(state.subject);
    const book = getBookSetObj(state.bookSet);
    const gradeLabel = getGradeLabel(state.bookSet, state.grade);
    const roleMeta = ROLE_CONFIG[state.role] || ROLE_CONFIG.parent;

    document.documentElement.style.setProperty("--lib-c", subj.color);
    document.documentElement.style.setProperty("--toc-w", state.tocWidth + "px");
    document.body.dataset.role = state.role;
    document.body.classList.toggle("high-contrast", Boolean(state.highContrast));
    if (els.libraryView) {
      els.libraryView.dataset.subject = state.subject;
    }
    els.contextLabel.textContent = `${gradeLabel} · ${book.label}`;
    els.contextBtn.setAttribute("aria-label", els.contextLabel.textContent);
    document.getElementById("current-context-short").textContent = `${gradeLabel} · ${book.short || (book.id === "kntt" ? "KNTT" : book.label)}`;

    renderSidebarNav();
    if (els.primaryNavLabel) els.primaryNavLabel.textContent = roleMeta.primaryNav;
    els.accountAvatar.textContent = roleMeta.avatarText;
    els.accountAvatar.className = `av ${roleMeta.avatarClass}`.trim();
    els.accountName.textContent = roleMeta.accountName;
    if (els.accountHint) els.accountHint.textContent = roleMeta.accountHint || "Tài khoản";
    renderLibraryRoleBar();

    if (els.roleSwitcher) {
      els.roleSwitcher.querySelectorAll(".role-btn").forEach((btn) => {
        const active = btn.dataset.role === state.role;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", String(active));
      });
    }

    if (state.view === "family" && window.TruongNhaFamily) {
      window.TruongNhaFamily.render();
    } else if (state.view === "role" && window.TruongNhaRoles) {
      window.TruongNhaRoles.render(state.role, state.roleTab, { preserveSubPage: isBooting });
    }
  }

  function isFileProtocol() {
    return window.location.protocol === "file:";
  }

  function readUrlParams() {
    if (isFileProtocol()) {
      const hashStr = String(window.location.hash || "").replace(/^#/, "");
      if (hashStr) return new URLSearchParams(hashStr);
    }
    return new URLSearchParams(window.location.search || "");
  }

  function writeUrlParams(params) {
    const qs = params.toString();
    if (isFileProtocol()) {
      try {
        window.history.replaceState(null, "", qs ? `#${qs}` : "#");
      } catch (_) {
        try {
          window.location.hash = qs;
        } catch (__) {}
      }
      return;
    }
    try {
      window.history.replaceState(null, "", qs ? `${window.location.pathname}?${qs}` : window.location.pathname);
    } catch (_) {}
  }

  function saveNavSession(snapshot) {
    try {
      if (window.sessionStorage) {
        window.sessionStorage.setItem(NAV_STORAGE_KEY, JSON.stringify(snapshot));
      }
    } catch (_) {}
  }

  function readNavSession() {
    try {
      if (!window.sessionStorage) return null;
      const raw = window.sessionStorage.getItem(NAV_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function syncUrlQuery() {
    if (isBooting) return;
    const params = isFileProtocol() ? new URLSearchParams() : new URLSearchParams(window.location.search);
    ["sub", "child", "panel", "cls", "clstab", "mode", "scope", "filter", "bo", "bai"].forEach((k) => params.delete(k));
    if (state.role !== "parent" && state.view !== "login" && state.view !== "intro") params.set("role", state.role);
    else params.delete("role");

    if (state.view === "login") {
      params.set("tab", "login");
      params.delete("lop");
      params.delete("mon");
      params.delete("chuong");
      if (window.TruongNhaLogin && typeof window.TruongNhaLogin.getMode === "function") {
        const mode = window.TruongNhaLogin.getMode();
        if (["password", "card", "register"].includes(mode)) params.set("mode", mode);
      }
    } else if (state.view === "intro") {
      params.set("tab", "gioi-thieu");
      params.delete("lop");
      params.delete("mon");
      params.delete("chuong");
    } else if (state.view === "family") {
      params.set("tab", "con-toi");
      params.delete("lop");
      params.delete("mon");
      params.delete("chuong");
      if (window.TruongNhaFamily && typeof window.TruongNhaFamily.getNavState === "function") {
        const fn = window.TruongNhaFamily.getNavState();
        if (fn.childId && fn.childId !== fn.defaultChildId) params.set("child", fn.childId);
        if (fn.subPage === "avatar") params.set("sub", "avatar");
        if (fn.panelTab && fn.panelTab !== "objectives") params.set("panel", fn.panelTab);
      }
    } else if (state.view === "role") {
      params.set("tab", state.roleTab || "overview");
      params.delete("lop");
      params.delete("mon");
      params.delete("chuong");
      if (window.TruongNhaRoles && typeof window.TruongNhaRoles.getNavState === "function") {
        const rn = window.TruongNhaRoles.getNavState();
        if (state.role === "student" && rn.studentSubPage === "avatar") {
          params.set("sub", "avatar");
        }
        if (state.role === "teacher" && state.roleTab === "classes" && rn.teacherClassId) {
          params.set("cls", rn.teacherClassId);
          if (rn.teacherClassTab && rn.teacherClassTab !== "overview") params.set("clstab", rn.teacherClassTab);
        }
      }
    } else {
      params.set("tab", "thu-vien");
      if (state.bookSet && state.bookSet !== "kntt") params.set("bo", state.bookSet);
      const chapters = getChaptersForSubject(state.subject);
      const activeCh = chapters.find((c) => c.key === state.activeChapter) || chapters[0];
      params.set("lop", String(state.grade));
      params.set("mon", state.subject);
      if (activeCh && activeCh.param) params.set("chuong", activeCh.param);
      else params.delete("chuong");
      if (state.libScopeMode && state.libScopeMode !== "all") params.set("scope", state.libScopeMode);
      if (state.filter && state.filter !== "all") params.set("filter", state.filter);
      if (state.lessonId) params.set("bai", state.lessonId);
    }
    writeUrlParams(params);
    saveNavSession({
      view: state.view,
      role: state.role,
      roleTab: state.roleTab,
      bookSet: state.bookSet,
      grade: state.grade,
      subject: state.subject,
      activeChapter: state.activeChapter,
      libScopeMode: state.libScopeMode,
      filter: state.filter,
      params: params.toString()
    });
  }

  function switchView(nextView, activeNavOverride) {
    if (nextView === "login") state.view = "login";
    else if (nextView === "intro") state.view = "intro";
    else if (nextView === "library") state.view = "library";
    else if (nextView === "role" || state.role !== "parent") state.view = nextView === "family" && state.role === "parent" ? "family" : "role";
    else state.view = "family";

    const isLogin = state.view === "login";
    const isIntro = state.view === "intro";
    const isFamily = state.view === "family";
    const isLibrary = state.view === "library";
    const isRole = state.view === "role";

    document.body.classList.toggle("login-mode", isLogin);
    document.body.classList.toggle("intro-mode", isIntro);
    if (els.loginView) els.loginView.hidden = !isLogin;
    if (els.introView) els.introView.hidden = !isIntro;
    if (els.libraryView) els.libraryView.hidden = !isLibrary;
    if (els.familyView) els.familyView.hidden = !isFamily;
    if (els.roleView) els.roleView.hidden = !isRole;
    if (els.mobileTocBtn) els.mobileTocBtn.hidden = !isLibrary;
    if (els.mobileSheet.open) els.mobileSheet.close();
    renderMobileNav();

    const roleMeta = ROLE_CONFIG[state.role] || ROLE_CONFIG.parent;
    if (isLogin) document.title = "Trường Nhà — Đăng nhập";
    else if (isIntro) document.title = "Trường Nhà — Giới thiệu";
    else if (isFamily) document.title = "Trường Nhà — Con tôi";
    else if (isLibrary) document.title = "Trường Nhà — Thư viện học liệu";
    else document.title = `Trường Nhà — ${roleMeta.label}`;

    if (isLogin) {
      if (window.TruongNhaLogin) window.TruongNhaLogin.render(isBooting ? undefined : "otp");
      syncUrlQuery();
      return;
    }

    if (isIntro) {
      if (els.introFrame) {
        if (!els.introFrame.dataset.loaded) {
          els.introFrame.dataset.loaded = "1";
          if (window.TRUONGNHA_INTRO_HTML) {
            els.introFrame.removeAttribute("src");
            els.introFrame.srcdoc = window.TRUONGNHA_INTRO_HTML;
          }
        } else if (els.introFrame.contentWindow) {
          els.introFrame.contentWindow.postMessage(
            { type: "truongnha-intro-sync", scrollTop: true },
            "*"
          );
        }
      }
      syncUrlQuery();
      return;
    }

    renderSidebarNav();
    const targetNav = activeNavOverride || (isFamily ? "primary" : isLibrary ? "thu-vien" : "role-tab");
    els.sidebar.querySelectorAll(".nav-item[data-nav]").forEach((btn) => {
      const isCurrent =
        btn.dataset.nav === targetNav &&
        (targetNav !== "role-tab" || btn.dataset.roleTab === (state.roleTab || "overview"));
      btn.classList.toggle("active", isCurrent);
      if (isCurrent) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });

    if (isFamily && window.TruongNhaFamily && !activeNavOverride) {
      window.TruongNhaFamily.render();
    } else if (isRole && window.TruongNhaRoles) {
      window.TruongNhaRoles.render(state.role, state.roleTab, { preserveSubPage: isBooting });
    } else if (isLibrary) {
      renderLibraryRoleBar();
      window.requestAnimationFrame(() => {
        revealSelectedLibrarySubject();
        syncChapterShoulders();
      });
    }
    syncUrlQuery();
  }

  /* ------------------------------------------------------------------------
     RENDER SPOTLIGHT THEO VAI TRÒ & GIAO DIỆN CHÍNH
     ------------------------------------------------------------------------ */
  const SUBJECT_HERO_ALIAS = {
    nv: "tv",
    eng: "ta",
    gp: "ta",
    khtn: "tnxh",
    kh: "tnxh",
    vl: "tnxh",
    hh: "tnxh",
    sh: "tnxh",
    dl: "tnxh",
    gdcd: "dd",
    gdktpl: "dd",
    gdqp: "dd",
    wb: "dd",
    mt: "an",
    tin: "toan",
    cn: "toan",
    ls: "tv",
    lsdl: "tv",
    hdtn: "tnxh",
    hdtnhn: "tnxh",
    gdtc: "tnxh",
    ailoi: "toan",
    aimn: "toan",
    aith: "toan",
    aipt: "toan",
    aitx: "toan",
    aidh: "toan"
  };

  function renderSpotlight() {
    const heroKey = SUBJECT_HERO[state.subject] ? state.subject : (SUBJECT_HERO_ALIAS[state.subject] || "toan");
    const hero = SUBJECT_HERO[heroKey] || SUBJECT_HERO.toan;
    els.spotlightSlot.innerHTML = `
      <div class="hero-stage-halo"></div>
      ${hero.svg || ""}
    `;
  }

  function renderSubjectTabs() {
    const prevScroll = els.subjectTabs.scrollLeft || 0;
    const visibleSubjects = getVisibleSubjects();
    els.subjectTabs.innerHTML = visibleSubjects
      .map((subj) => {
        const selected = subj.id === state.subject;
        const sCounts = countResources(getChaptersForSubject(subj.id));
        return `
          <button
            type="button"
            class="subj-tab"
            role="tab"
            aria-selected="${selected}"
            aria-label="${escapeHtml(subj.name)} (${sCounts.all} học liệu)"
            data-subject="${subj.id}"
            style="--c: ${subj.color}"
          >
            <span class="cat-subject-icon" aria-hidden="true">${SUBJECT_ARTS[subj.id] || SUBJECT_ICONS[subj.icon] || ""}</span>
            <span class="subj-tab-name">${escapeHtml(subj.tabName || subj.name)}</span>
            <span class="subj-tab-count">${sCounts.all}</span>
          </button>
        `;
      })
      .join("");
    if (prevScroll > 0) els.subjectTabs.scrollLeft = prevScroll;
    revealSelectedLibrarySubject();
  }

  function syncLibrarySubjectMore() {
    const strip = els.subjectTabs;
    const maxScroll = strip.scrollWidth - strip.clientWidth;
    const more = els.subjectMore;
    more.hidden = !strip.clientWidth || maxScroll < 2;
    const atEnd = strip.scrollLeft >= maxScroll - 2;
    more.textContent = atEnd ? "‹" : "›";
    more.setAttribute("aria-label", atEnd ? "Về đầu danh sách môn" : "Xem thêm môn");
  }

  function revealSelectedLibrarySubject() {
    const strip = els.subjectTabs;
    if (!strip.clientWidth) return;
    syncLibrarySubjectMore();
    const active = strip.querySelector('.subj-tab[aria-selected="true"]');
    if (!active) return;
    const frame = strip.getBoundingClientRect();
    const tab = active.getBoundingClientRect();
    if (tab.left < frame.left) {
      strip.scrollLeft += tab.left - frame.left - 2;
    } else if (tab.right > frame.right) {
      strip.scrollLeft += tab.right - frame.right + 2;
    }
    syncLibrarySubjectMore();
  }

  function buildResourceFilterHtml() {
    const chapters = getChaptersForSubject(state.subject);
    const counts = countResources(chapters);
    const options = [
      { id: "all", label: "Tất cả", count: counts.all },
      { id: "slide", label: "Bài giảng", count: counts.slide },
      { id: "exercise", label: "Bài tập", count: counts.exercise }
    ];

    return `<div class="cat-tabs lib-resource-tabs" role="tablist" aria-label="Loại học liệu">
      ${options.map((item) => {
        const active = state.filter === item.id;
        return `<button type="button" class="cat-tab" role="tab" aria-selected="${active}"
          tabindex="${active ? 0 : -1}" data-resource-filter="${item.id}">
          <span>${item.label}</span><span class="cat-tab-n">${item.count}</span>
        </button>`;
      }).join("")}
    </div>
    <select class="lib-resource-filter" aria-label="Loại học liệu">
      ${options.map((item) => `<option value="${item.id}" ${state.filter === item.id ? "selected" : ""}>${item.label} (${item.count})</option>`).join("")}
    </select>`;
  }

  function isLessonCompleted(chKey, les) {
    if (state.role !== "student" && state.role !== "parent") return false;
    return state.bookSet === "kntt" && state.grade === 2 && state.subject === "toan" && chKey === "ch-0" && (les.no === "Bài 1" || les.no === "Bài 2");
  }

  function renderCoverArtwork(card, lessonTitle, cssClass) {
    if (card.cover) {
      return `<img class="lc-cover-img" src="${card.cover}" alt="" loading="lazy" />`;
    }
    if (window.TruongNhaCovers && typeof window.TruongNhaCovers.renderCoverSvg === "function") {
      const subjLabel = `${getSubjectObj(state.subject).name} · ${getGradeLabel(state.bookSet, state.grade)}`;
      return window.TruongNhaCovers.renderCoverSvg({
        kind: card.kind,
        title: card.title,
        cardTitle: card.cardTitle,
        lessonTitle: lessonTitle || "",
        subject: state.subject,
        subjectLabel: subjLabel,
        theme: card.theme,
        question: card.question,
        className: cssClass || "lc-cover-svg"
      });
    }
    if (card.kind === "slide") {
      const theme = SLIDE_IMAGES[card.theme] || SLIDE_IMAGES.bee;
      return `<img class="lc-cover-img" src="${theme.src}" alt="" loading="lazy" />`;
    }
    return `<img class="lc-cover-img" src="${card.kind === "quiz" ? QUIZ_IMAGE : INTERACTIVE_IMAGE}" alt="" loading="lazy" />`;
  }

  function getCardCoverBg(card) {
    if (card.coverBg) return card.coverBg;
    if (window.TruongNhaCovers && typeof window.TruongNhaCovers.getCoverBg === "function") {
      return window.TruongNhaCovers.getCoverBg(card.kind, card.theme, state.subject, card.title);
    }
    if (card.kind === "slide") {
      return (SLIDE_IMAGES[card.theme] || SLIDE_IMAGES.bee).bg;
    }
    return card.kind === "quiz" ? "#29AEF2" : "#8565E5";
  }

  function renderSlideCover(card, completed, les) {
    const bg = getCardCoverBg(card);
    return `
      <span class="lc-type-pill slide">${TYPE_ICONS.slide} Bài giảng</span>
      <div class="lc-cover${card.cover ? " lc-cover--custom" : ""}" style="background: ${bg}">
        ${completed ? `<span class="lc-done-badge" title="Đã hoàn thành">${CHECK_ICON}</span>` : ""}
        ${renderCoverArtwork(card, les ? les.title : "", "lc-cover-svg")}
      </div>
    `;
  }

  function renderQuizCover(card, completed, les) {
    const bg = getCardCoverBg(card);
    return `
      <span class="lc-type-pill quiz">${TYPE_ICONS.quiz} Bài tập</span>
      <div class="lc-cover${card.cover ? " lc-cover--custom" : ""}" style="background: ${bg}">
        ${completed ? `<span class="lc-done-badge" title="Đã hoàn thành">${CHECK_ICON}</span>` : ""}
        ${renderCoverArtwork(card, les ? les.title : "", "lc-cover-svg")}
      </div>
    `;
  }

  function renderInteractiveCover(card, completed, les) {
    const bg = getCardCoverBg(card);
    return `
      <span class="lc-type-pill interactive">${TYPE_ICONS.interactive} Tương tác</span>
      <div class="lc-cover${card.cover ? " lc-cover--custom" : ""}" style="background: ${bg}">
        ${completed ? `<span class="lc-done-badge" title="Đã hoàn thành">${CHECK_ICON}</span>` : ""}
        ${renderCoverArtwork(card, les ? les.title : "", "lc-cover-svg")}
      </div>
    `;
  }

  function renderGameCover(card, completed, les) {
    const bg = getCardCoverBg(card);
    return `
      <span class="lc-type-pill game">${TYPE_ICONS.game} Trò chơi</span>
      <div class="lc-cover${card.cover ? " lc-cover--custom" : ""}" style="background: ${bg}">
        ${completed ? `<span class="lc-done-badge" title="Đã hoàn thành">${CHECK_ICON}</span>` : ""}
        ${renderCoverArtwork(card, les ? les.title : "", "lc-cover-svg")}
      </div>
    `;
  }

  function renderChapters() {
    if (!hasLibraryCatalog()) {
      els.chaptersContainer.innerHTML = `
        <div class="empty-search">
          <h3>Chưa có học liệu cho Lớp ${state.grade}</h3>
          <p>Bản xem thử hiện có học liệu Lớp 2, bộ Kết nối tri thức.</p>
          <button type="button" class="btn-secondary" id="open-available-catalog">Xem học liệu Lớp 2</button>
        </div>
      `;
      return;
    }
    const chapters = getChaptersForSubject(state.subject);
    const q = state.search.trim().toLowerCase();
    const roleMeta = ROLE_CONFIG[state.role];
    const filterHtml = buildResourceFilterHtml();
    let filterPlaced = false;

    const sectionsHtml = chapters
      .map((ch, chIdx) => {
        const chMatches = q && `${ch.badge} ${ch.title}`.toLowerCase().includes(q);
        const lessonsHtml = ch.lessons
          .map((les) => {
            const rawCards = les.cards || [];
            if (q && !chMatches) {
              const hay = [
                les.no,
                les.title,
                ...rawCards.map((c) => `${c.title} ${c.cardTitle || ""}`)
              ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();
              if (!hay.includes(q)) return "";
            }

            if (les.empty || rawCards.length === 0) {
              if (state.filter !== "all") return "";
              return `
                <article class="ch-les empty">
                  <div class="ch-les-h">
                    ${les.no ? `<span class="ch-no">${escapeHtml(les.no)}</span>` : ""}
                    <button type="button" class="ch-les-t" data-lesson-title="${escapeHtml(les.title)}" data-ch-key="${ch.key}">
                      ${escapeHtml(les.title)}
                    </button>
                    <span class="ch-soon-pill">Sắp cập nhật</span>
                  </div>
                </article>
              `;
            }

            const completed = isLessonCompleted(ch.key, les);
            const CARD_KIND_ORDER = { slide: 0, quiz: 1, interactive: 2, game: 3 };
            const filteredCards = rawCards
              .filter((card) => {
                if (state.filter === "all") return true;
                if (state.filter === "slide") return card.kind === "slide";
                return card.kind === "quiz" || card.kind === "interactive";
              })
              .sort((a, b) => (CARD_KIND_ORDER[a.kind] ?? 99) - (CARD_KIND_ORDER[b.kind] ?? 99));

            if (filteredCards.length === 0) return "";

            const cardsHtml = filteredCards
              .map((card) => {
                if (card.kind === "slide") {
                  const titleText = card.cardTitle || "Bài giảng tương tác";
                  return `
                    <button type="button" class="lc-card" data-card-id="${escapeHtml(card.id)}">
                      ${renderSlideCover(card, completed, les)}
                      <div class="lc-body">
                        <h3 class="lc-title">${escapeHtml(titleText)}</h3>
                        <div class="lc-meta-row">
                          <span class="lc-meta">${TYPE_ICONS.slide} ${card.count} slide</span>
                          <span class="lc-cta">${roleMeta.slideCta}</span>
                        </div>
                      </div>
                    </button>
                  `;
                }

                if (card.kind === "quiz") {
                  const titleText = card.cardTitle || "Bộ câu hỏi luyện tập";
                  return `
                    <button type="button" class="lc-card" data-card-id="${escapeHtml(card.id)}">
                      ${renderQuizCover(card, completed, les)}
                      <div class="lc-body">
                        <h3 class="lc-title">${escapeHtml(titleText)}</h3>
                        <div class="lc-meta-row">
                          <span class="lc-meta">${TYPE_ICONS.quiz} ${card.count} câu</span>
                          <span class="lc-cta">${roleMeta.exerciseCta}</span>
                        </div>
                      </div>
                    </button>
                  `;
                }

                if (card.kind === "game") {
                  const titleText = card.cardTitle || card.title || "Trò chơi ôn tập";
                  return `
                    <button type="button" class="lc-card" data-card-id="${escapeHtml(card.id)}">
                      ${renderGameCover(card, completed, les)}
                      <div class="lc-body">
                        <h3 class="lc-title">${escapeHtml(titleText)}</h3>
                        <div class="lc-meta-row">
                          <span class="lc-meta">${TYPE_ICONS.game} ${escapeHtml(card.meta || "Trò chơi ôn tập")}</span>
                          <span class="lc-cta">Chơi ngay →</span>
                        </div>
                      </div>
                    </button>
                  `;
                }

                const titleText = card.cardTitle || "Bài tập tương tác";
                return `
                  <button type="button" class="lc-card" data-card-id="${escapeHtml(card.id)}">
                    ${renderInteractiveCover(card, completed, les)}
                    <div class="lc-body">
                      <h3 class="lc-title">${escapeHtml(titleText)}</h3>
                      <div class="lc-meta-row">
                        <span class="lc-meta">${TYPE_ICONS.interactive} ${card.count} câu</span>
                        <span class="lc-cta">${roleMeta.exerciseCta}</span>
                      </div>
                    </div>
                  </button>
                `;
              })
              .join("");

            return `
              <article class="ch-les">
                <div class="ch-les-h">
                  ${les.no ? `<span class="ch-no">${escapeHtml(les.no)}</span>` : ""}
                  <button type="button" class="ch-les-t" data-lesson-title="${escapeHtml(les.title)}" data-ch-key="${ch.key}">
                    ${escapeHtml(les.title)}
                  </button>
                  ${completed ? `<span class="ch-done-pill">✓ Đã học</span>` : ""}
                </div>
                <div class="lc-grid">${cardsHtml}</div>
              </article>
            `;
          })
          .join("");

        if (!lessonsHtml.trim()) return "";

        const isFirstRendered = !filterPlaced;
        if (isFirstRendered) filterPlaced = true;

        return `
          <section class="ch-sec${ch.badge ? " ch-sec--split-title" : ""}" id="${ch.key}" data-ch-key="${ch.key}">
            <header class="ch-head${isFirstRendered ? " ch-head--with-filter" : ""}">
              <div class="ch-head-main">
                ${ch.badge ? `<span class="ch-head-num">${escapeHtml(ch.badge)}</span>` : ""}
                <h2>${escapeHtml(ch.title)}</h2>
                <span class="ch-head-count">${ch.totalLessons} bài</span>
                <svg class="ch-head-shoulder" aria-hidden="true" viewBox="0 0 64 51.5" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="ch-sh-g-${chIdx}" gradientUnits="userSpaceOnUse" x1="0" y1="1.5" x2="0" y2="51.5">
                      <stop offset="0%" stop-color="#F1F6FF"/>
                      <stop offset="100%" stop-color="#E4EEFF"/>
                    </linearGradient>
                  </defs>
                  <path class="ch-sh-outer" d="M-2 3 L4 3 C19 3 23 11 31 26.5 C39 42 44 50 60 50 L66 50" fill="none" stroke="#B7D1F8" stroke-width="6"/>
                  <path class="ch-sh-fill" d="M-2 3 L4 3 C19 3 23 11 31 26.5 C39 42 44 50 60 50 L66 50 L66 51.5 L-2 51.5 Z" fill="url(#ch-sh-g-${chIdx})"/>
                  <path class="ch-sh-inner" d="M-2 3 L4 3 C19 3 23 11 31 26.5 C39 42 44 50 60 50 L66 50" fill="none" stroke="#FFFFFF" stroke-width="3"/>
                </svg>
              </div>
              ${isFirstRendered ? filterHtml : ""}
            </header>
            <div class="ch-frame-body">${ch.badge ? `<div class="ch-body-title" aria-hidden="true">${escapeHtml(ch.title)}</div>` : ""}${lessonsHtml}</div>
          </section>
        `;
      })
      .join("");

    if (!sectionsHtml.trim()) {
      els.chaptersContainer.innerHTML = `
        <div class="lib-empty-bar">${filterHtml}</div>
        <div class="empty-search">
          <h3>Không tìm thấy bài học phù hợp</h3>
          ${q ? `<p>Không có kết quả cho từ khóa "<strong>${escapeHtml(state.search)}</strong>" với loại học liệu đã chọn.</p>
            <button type="button" class="btn-secondary" id="reset-search-btn">Xóa từ khóa tìm kiếm</button>`
            : "<p>Thử chọn loại học liệu khác hoặc quay về Tất cả.</p>"}
        </div>
      `;
      return;
    }

    els.chaptersContainer.innerHTML = sectionsHtml;
    syncChapterShoulders();
  }

  function syncChapterShoulders() {
    if (!els.chaptersContainer) return;
    els.chaptersContainer.querySelectorAll(".ch-head-main").forEach((head) => {
      const svg = head.querySelector(".ch-head-shoulder");
      if (!svg) return;
      const svgH = +svg.getBoundingClientRect().height.toFixed(2);
      if (!svgH || svgH < 20) return;
      const overlap = parseFloat(getComputedStyle(svg).getPropertyValue("--ch-shoulder-overlap")) || 0;
      const frameTop = svgH - overlap;
      const yTop = 3;
      const yBot = frameTop - 1.5;
      const span = yBot - yTop;
      const yMid = +(yTop + span * 0.5).toFixed(2);
      const c1y = +(yTop + span * 0.17).toFixed(2);
      const c2y = +(yBot - span * 0.17).toFixed(2);
      const strokeD = `M-2 ${yTop} L4 ${yTop} C19 ${yTop} 23 ${c1y} 31 ${yMid} C39 ${c2y} 44 ${yBot} 60 ${yBot} L66 ${yBot}`;
      const fillD = `${strokeD} L66 ${svgH} L-2 ${svgH} Z`;
      svg.setAttribute("viewBox", `0 0 64 ${svgH}`);
      const grad = svg.querySelector("linearGradient");
      if (grad) grad.setAttribute("y2", String(frameTop));
      const outer = svg.querySelector(".ch-sh-outer");
      const fill = svg.querySelector(".ch-sh-fill");
      const inner = svg.querySelector(".ch-sh-inner");
      if (outer) outer.setAttribute("d", strokeD);
      if (fill) fill.setAttribute("d", fillD);
      if (inner) inner.setAttribute("d", strokeD);
    });
  }

  function renderToc() {
    const chapters = getChaptersForSubject(state.subject);
    els.tocCount.textContent = `${chapters.length} chương`;
    els.tocList.innerHTML = chapters
      .map((ch) => {
        const isActive = ch.key === state.activeChapter;
        const tocLabel = ch.badge || ch.tocCode;
        return `
          <button
            type="button"
            class="cat-chap ${isActive ? "on" : ""}"
            aria-pressed="${isActive}"
            data-toc-ch="${ch.key}"
          >
            <span class="cat-chap-no">${escapeHtml(tocLabel)}</span>
            <span class="cat-chap-title">${escapeHtml(ch.title)}</span>
          </button>
        `;
      })
      .join("");
  }

  function setActiveTocChapter(chKey) {
    if (state.activeChapter === chKey) return;
    state.activeChapter = chKey;
    els.tocList.querySelectorAll(".cat-chap").forEach((btn) => {
      const on = btn.dataset.tocCh === chKey;
      btn.classList.toggle("on", on);
      btn.setAttribute("aria-pressed", String(on));
    });
    syncUrlQuery();
  }

  function renderAll() {
    ensureVisibleSubject();
    applyThemeAndRole();
    renderSubjectTabs();
    renderSpotlight();
    renderChapters();
    renderToc();
    syncUrlQuery();
  }

  /* ------------------------------------------------------------------------
     MODAL CHỌN CHƯƠNG TRÌNH & MODAL XEM TRƯỚC
     ------------------------------------------------------------------------ */
  function renderPickerModal() {
    const bookChips = (DATA.bookSets || [])
      .map((b) => {
        const available = Boolean(DATA.catalog ? DATA.catalog[b.id] : b.id === LIBRARY_CATALOG.bookSet);
        return `
        <button type="button" class="picker-chip ${b.id === state.bookSet ? "active" : ""} ${!available ? "unavailable" : ""}" data-pick-book="${b.id}" ${!available ? "disabled" : ""}>
          ${escapeHtml(b.label)} ${!available ? '<span class="chip-soon">Chưa có</span>' : ""}
        </button>
      `;
      })
      .join("");

    const availGrades = getAvailableGradesForBook(state.bookSet);
    const gradeHtml = getGradeGroupsForBook(state.bookSet)
      .map(
        (grp) => `
        <div class="picker-sublabel">${escapeHtml(grp.label)}</div>
        <div class="picker-chips">
          ${grp.grades
            .map((item) => {
              const g = Number(item.g);
              const gLabel = item.label || `Lớp ${g}`;
              const available = availGrades.includes(g);
              return `
              <button type="button" class="picker-chip ${g === state.grade ? "active" : ""} ${!available ? "unavailable" : ""}" data-pick-grade="${g}" ${!available ? "disabled" : ""}>
                ${escapeHtml(gLabel)}
              </button>
            `;
            })
            .join("")}
        </div>
      `
      )
      .join("");

    const currentSubjects = getSubjectsForCurrentCatalog();
    const subjectChips = currentSubjects
      .map((s) => {
        const active = s.id === state.subject;
        return `
          <button
            type="button"
            class="picker-chip ${active ? "active" : ""}"
            data-pick-subject="${s.id}"
          >
            ${escapeHtml(s.name)}
          </button>
        `;
      })
      .join("");

    els.pickerModalBody.innerHTML = `
      <div>
        <div class="picker-group-label">Bộ sách</div>
        <div class="picker-chips">${bookChips}</div>
      </div>
      <div>
        <div class="picker-group-label">${state.bookSet === "cam" ? "Cấp độ" : state.bookSet === "bdai" ? "Khóa học" : "Lớp"}</div>
        ${gradeHtml}
      </div>
      <div>
        <div class="picker-group-label">Môn học</div>
        <div class="picker-chips">${subjectChips}</div>
      </div>
    `;
  }

  function openModal(modalEl) {
    modalEl.hidden = false;
  }

  function closeModal(modalEl) {
    modalEl.hidden = true;
  }

  function openLocalLesson(cardId) {
    const player = window.TruongNhaPlayer;
    if (!player || !player.has(cardId)) return false;
    const found = findCardById(cardId);
    const subj = getSubjectObj(state.subject);
    const context = found
      ? [subj.name, getGradeLabel(state.bookSet, state.grade), found.les && found.les.no].filter(Boolean).join(" · ")
      : "";
    closeModal(els.previewModal);
    return player.open(cardId, { context });
  }

  function openResourcePreview(cardId) {
    const found = findCardById(cardId);
    if (!found) return;
    els.previewModal.dataset.cardId = cardId;
    const { ch, les, card } = found;

    const roleMeta = ROLE_CONFIG[state.role];
    let coverHtml = "";
    let extraHtml = "";

    if (card.kind === "slide") {
      const bg = getCardCoverBg(card);
      coverHtml = `
        <div class="preview-cover-box${card.cover ? " preview-cover-box--custom" : ""}" style="background: ${bg}">
          <span class="lc-type-pill slide">${TYPE_ICONS.slide} ${escapeHtml(card.meta || `Bài giảng · ${card.count} slide`)}</span>
          ${renderCoverArtwork(card, les ? les.title : "", "lc-cover-svg")}
        </div>
      `;
      extraHtml = `
        <div class="preview-sample-box">
          <div class="preview-sample-label">Thông tin học liệu</div>
          <div class="preview-sample-q">${escapeHtml(card.meta || `${card.count} slide tương tác`)}</div>
        </div>
      `;
    } else if (card.kind === "quiz") {
      const bg = getCardCoverBg(card);
      coverHtml = `
        <div class="preview-cover-box${card.cover ? " preview-cover-box--custom" : ""}" style="background: ${bg}">
          <span class="lc-type-pill quiz">${TYPE_ICONS.quiz} ${escapeHtml(card.meta || `Bộ câu hỏi · ${card.count} câu`)}</span>
          ${renderCoverArtwork(card, les ? les.title : "", "lc-cover-svg")}
        </div>
      `;
      const chips = (card.chips || [])
        .map((c) => `<span class="preview-chip">${escapeHtml(c.label)} · ${c.count}</span>`)
        .join("");
      const more =
        card.moreCount > 0 ? `<span class="preview-chip">+${card.moreCount} dạng khác</span>` : "";
      extraHtml = `
        <div class="preview-sample-box">
          <div class="preview-sample-label">Câu hỏi mẫu (Câu 1)</div>
          <div class="preview-sample-q">${escapeHtml(card.question || card.title)}</div>
          <div class="preview-chips">${chips}${more}</div>
        </div>
      `;
    } else if (card.kind === "game") {
      const bg = getCardCoverBg(card);
      coverHtml = `
        <div class="preview-cover-box${card.cover ? " preview-cover-box--custom" : ""}" style="background: ${bg}">
          <span class="lc-type-pill game">${TYPE_ICONS.game} ${escapeHtml(card.meta || "Trò chơi ôn tập")}</span>
          ${renderCoverArtwork(card, les ? les.title : "", "lc-cover-svg")}
        </div>
      `;
      extraHtml = `
        <div class="preview-sample-box">
          <div class="preview-sample-label">Trò chơi tương tác ôn tập</div>
          <div class="preview-sample-q">${escapeHtml(card.meta || "Chơi cá nhân hoặc chia đội ngay trên lớp")}</div>
        </div>
      `;
    } else {
      const bg = getCardCoverBg(card);
      coverHtml = `
        <div class="preview-cover-box${card.cover ? " preview-cover-box--custom" : ""}" style="background: ${bg}">
          <span class="lc-type-pill interactive">${TYPE_ICONS.interactive} ${escapeHtml(card.meta || `Bài tập tương tác · ${card.count} câu`)}</span>
          ${renderCoverArtwork(card, les ? les.title : "", "lc-cover-svg")}
        </div>
      `;
      extraHtml = `
        <div class="preview-sample-box">
          <div class="preview-sample-label">Hoạt động luyện tập tương tác</div>
          <div class="preview-sample-q">${escapeHtml(card.meta || `${card.count} câu hỏi kéo thả / điền đáp án`)}</div>
        </div>
      `;
    }

    const kickerParts = [ch.badge, les.no].filter(Boolean);
    const stuCfg =
      window.TruongNhaRoles && typeof window.TruongNhaRoles.getStudentAvatarConfig === "function"
        ? window.TruongNhaRoles.getStudentAvatarConfig()
        : null;
    const sp3d =
      stuCfg && window.TruongNhaAvatar3D && window.TruongNhaAvatar3D.is3D(stuCfg.species)
        ? stuCfg.species
        : "fox";
    const av3dApi = window.TruongNhaAvatar3D;
    const out3d = stuCfg && av3dApi ? av3dApi.normOutfit(stuCfg.outfit) : "none";
    const hat3d = stuCfg && av3dApi && av3dApi.HATS_3D.includes(stuCfg.hat) ? stuCfg.hat : "none";
    const scarf3d = stuCfg && av3dApi && av3dApi.SCARVES_3D && av3dApi.SCARVES_3D.includes(stuCfg.scarf) ? stuCfg.scarf : "none";
    const headphones3d = stuCfg && av3dApi && av3dApi.HEADPHONES_3D && av3dApi.HEADPHONES_3D.includes(stuCfg.headphones) ? stuCfg.headphones : "none";
    const gls3d = stuCfg && av3dApi ? av3dApi.normGlasses(stuCfg.glasses) : "none";
    const bag3d = stuCfg && av3dApi && av3dApi.BAGS_3D.includes(stuCfg.bag) ? stuCfg.bag : "none";
    const shoes3d = stuCfg && av3dApi && av3dApi.SHOES_3D.includes(stuCfg.shoes) ? stuCfg.shoes : "none";
    const accColorsAttr = stuCfg && stuCfg.accColors && typeof stuCfg.accColors === "object"
      ? Object.entries(stuCfg.accColors)
          .filter(([, col]) => col && col !== "default")
          .map(([slot, col]) => `${slot}:${col}`)
          .join(",")
      : "";
    const companionBarHtml = `
      <div class="preview-3d-companion" aria-label="Bạn đồng hành 3D">
        <div class="preview-3d-stage">
          <tn-avatar id="preview-companion-avatar" style="--avatar-size:96px" character="${sp3d}" outfit="${out3d}" hat="${hat3d}" scarf="${scarf3d}" headphones="${headphones3d}" glasses="${gls3d}" bag="${bag3d}" shoes="${shoes3d}" acc-colors="${escapeHtml(accColorsAttr)}" state="idle" interactive></tn-avatar>
        </div>
        <div class="preview-3d-body">
          <div class="preview-3d-title">Bạn đồng hành 3D</div>
          <div class="preview-3d-sub" id="preview-3d-status">Kéo để xoay 360° hoặc bấm cảm xúc thử nhé!</div>
          <div class="preview-3d-actions">
            <button type="button" class="picker-chip active" data-p3d-state="idle">Đứng chờ</button>
            <button type="button" class="picker-chip" data-p3d-state="talking">Đang nói</button>
            <button type="button" class="picker-chip" data-p3d-state="excited">Phấn khởi!</button>
            <button type="button" class="picker-chip" data-p3d-state="celebrating">Làm đúng!</button>
            <button type="button" class="picker-chip" data-p3d-state="sad">Thử lại</button>
          </div>
        </div>
      </div>
    `;
    els.previewKicker.textContent = kickerParts.length ? kickerParts.join(" · ") : ch.title;
    els.previewTitle.textContent = card.title;
    els.previewBody.innerHTML = `
      ${coverHtml}
      ${companionBarHtml}
      <div class="preview-details">
        <div><strong>Bài học:</strong> ${escapeHtml(les.title)}</div>
        ${extraHtml}
        <div id="preview-action-feedback" hidden class="preview-action-note"></div>
      </div>
    `;
    els.previewFoot.innerHTML = `
      <a class="preview-origin-link" href="${ORIGIN_BASE}${escapeHtml(card.href)}" target="_blank" rel="noopener">
        Mở trên trang gốc ↗
      </a>
      <button type="button" class="btn-secondary" data-close-modal="preview-modal">Đóng</button>
      <button type="button" class="btn-primary" id="preview-primary-cta">${escapeHtml(roleMeta.modalCta)}</button>
    `;
    openModal(els.previewModal);
  }

  function openLessonPreview(chKey, lesTitle) {
    const chapters = getChaptersForSubject(state.subject);
    const ch = chapters.find((c) => c.key === chKey);
    if (!ch) return;

    els.previewKicker.textContent = [ch.badge, ch.title].filter(Boolean).join(" · ");
    els.previewTitle.textContent = lesTitle;
    els.previewBody.innerHTML = `
      <div class="preview-details">
        <div>Chọn một thẻ bài giảng, bộ câu hỏi hoặc bài tập tương tác bên dưới bài học để xem nội dung chi tiết.</div>
      </div>
    `;
    els.previewFoot.innerHTML = `
      <button type="button" class="btn-secondary" data-close-modal="preview-modal">Đóng</button>
    `;
    openModal(els.previewModal);
  }

  function openAccountModal() {
    const roleMeta = ROLE_CONFIG[state.role] || ROLE_CONFIG.parent;
    const roleIds = ["parent", "student", "teacher", "author", "admin"];
    const roleButtons = roleIds
      .map((id) => {
        const meta = ROLE_CONFIG[id];
        return `
          <button type="button" class="picker-chip ${state.role === id ? "active" : ""}" data-modal-role="${id}">
            ${escapeHtml(meta.label)}
          </button>
        `;
      })
      .join("");

    els.previewKicker.textContent = "Tài khoản đang sử dụng";
    els.previewTitle.textContent = roleMeta.accountName;
    els.previewBody.innerHTML = `
      <div class="preview-details">
        <div><strong>Email:</strong> ${escapeHtml(roleMeta.email)}</div>
        <div><strong>Vai trò hiện tại:</strong> ${escapeHtml(roleMeta.label)} — ${escapeHtml(roleMeta.desc)}</div>
        <div class="preview-sample-box">
          <div class="preview-sample-label">Xem giao diện như (5 vai trò)</div>
          <div class="picker-chips">${roleButtons}</div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:12px;background:#F8FBFF;border:1px solid #E2ECF8;">
          <span style="font-size:13px;font-weight:600;">Tương phản cao</span>
          <button type="button" class="picker-chip ${state.highContrast ? "active" : ""}" id="toggle-contrast-btn">${state.highContrast ? "Đang bật" : "Đang tắt"}</button>
        </div>
        <div class="preview-action-note">Giao diện đồng bộ theo hệ thống Trường Nhà (staging-truongnha.saokhue.io).</div>
        <div class="mobile-account-support" aria-label="Hỗ trợ">
          <button type="button" class="picker-chip" data-mobile-support="help">Trợ giúp</button>
          <button type="button" class="picker-chip" data-mobile-support="guide">Hướng dẫn</button>
          <button type="button" class="picker-chip" data-mobile-support="feedback">Góp ý</button>
        </div>
      </div>
    `;
    els.previewFoot.innerHTML = `
      <button type="button" class="rp-btn-danger" id="account-logout-btn">Đăng xuất</button>
      <button type="button" class="btn-primary" data-close-modal="preview-modal">Đóng</button>
    `;
    openModal(els.previewModal);
  }

  function openHelpModal() {
    els.previewKicker.textContent = "Trợ giúp nhanh";
    els.previewTitle.textContent = "Khám phá giao diện Trường Nhà";
    els.previewBody.innerHTML = `
      <div class="preview-details">
        <div>• <strong>Dữ liệu đồng bộ 1:1:</strong> Đầy đủ 6 môn Lớp 2 (Bộ Kết nối tri thức) với 61 chương/chủ đề, 279 bài học và 226 học liệu.</div>
        <div>• <strong>Góc nhìn (Phụ huynh / Học sinh / Giáo viên):</strong> Bấm vào nút <strong>Tài khoản</strong> ở góc dưới thanh bên trái để chuyển nhanh trải nghiệm theo từng đối tượng.</div>
        <div>• <strong>Xem trước & liên kết trang gốc:</strong> Bấm vào từng thẻ để xem câu hỏi mẫu hoặc mở trực tiếp trên trang gốc.</div>
      </div>
    `;
    els.previewFoot.innerHTML = `
      <button type="button" class="btn-primary" data-close-modal="preview-modal">Đã hiểu</button>
    `;
    openModal(els.previewModal);
  }

  function openGuideModal() {
    els.previewKicker.textContent = "Hướng dẫn sử dụng";
    els.previewTitle.textContent = "3 bước học cùng Trường Nhà";
    els.previewBody.innerHTML = `
      <div class="preview-details">
        <div><strong>1. Chọn chương trình & môn học ở Thư viện:</strong> Đổi bộ sách/lớp ở thanh trên cùng và bấm chọn 1 trong 6 môn học để xem bài giảng, bài tập, hoạt động tương tác.</div>
        <div><strong>2. Theo dõi lộ trình & mục tiêu ở Con tôi:</strong> Xem nhịp học, hành trình 9 tuần, và bấm từng môn để lọc theo mức độ đã làm tốt hoặc cần luyện thêm.</div>
        <div><strong>3. Xem minh chứng kỹ năng & gửi lời khích lệ:</strong> Chuyển tới mục Vườn kỹ năng để xem từng câu con đã làm và gửi lời khen động viên kịp thời.</div>
      </div>
    `;
    els.previewFoot.innerHTML = `
      <button type="button" class="btn-primary" data-close-modal="preview-modal">Đã hiểu</button>
    `;
    openModal(els.previewModal);
  }

  function openFeedbackModal() {
    const topics = ["Giao diện", "Học liệu", "Tính năng", "Báo lỗi"];
    const chipsHtml = topics
      .map(
        (topic, idx) =>
          `<button type="button" class="picker-chip ${idx === 0 ? "active" : ""}" data-feedback-topic="${escapeHtml(topic)}">${escapeHtml(topic)}</button>`
      )
      .join("");

    els.previewKicker.textContent = "Góp ý phát triển";
    els.previewTitle.textContent = "Gửi góp ý cho Trường Nhà";
    els.previewBody.innerHTML = `
      <div class="fam-form">
        <div class="fam-field">
          <label>Chủ đề góp ý</label>
          <div class="picker-chips" id="feedback-topics">${chipsHtml}</div>
        </div>
        <div class="fam-field">
          <label for="feedback-text">Nội dung góp ý</label>
          <textarea id="feedback-text" rows="3" placeholder="Chia sẻ cảm nhận hoặc đề xuất cải tiến giao diện của bạn..."></textarea>
        </div>
        <div class="preview-action-note" id="feedback-note" hidden></div>
      </div>
    `;
    els.previewFoot.innerHTML = `
      <button type="button" class="btn-secondary" data-close-modal="preview-modal">Hủy</button>
      <button type="button" class="btn-primary" id="submit-feedback-btn">Gửi góp ý</button>
    `;
    openModal(els.previewModal);

    let selectedTopic = topics[0];
    const topicWrap = document.getElementById("feedback-topics");
    if (topicWrap) {
      topicWrap.addEventListener("click", (e) => {
        const chip = e.target.closest("[data-feedback-topic]");
        if (!chip) return;
        selectedTopic = chip.dataset.feedbackTopic;
        topicWrap.querySelectorAll("[data-feedback-topic]").forEach((btn) => {
          btn.classList.toggle("active", btn === chip);
        });
      });
    }

    const submitBtn = document.getElementById("submit-feedback-btn");
    const textarea = document.getElementById("feedback-text");
    const noteEl = document.getElementById("feedback-note");
    if (submitBtn) {
      submitBtn.addEventListener("click", () => {
        const msg = textarea ? textarea.value.trim() : "";
        if (textarea && !msg) {
          textarea.focus();
          textarea.placeholder = "Vui lòng nhập đôi lời góp ý trước khi gửi...";
          return;
        }
        if (noteEl) {
          noteEl.textContent = `Cảm ơn bạn đã gửi góp ý (${selectedTopic}) cho Trường Nhà!`;
          noteEl.hidden = false;
        }
        if (textarea) textarea.value = "";
        submitBtn.disabled = true;
      });
    }
  }

  /* ------------------------------------------------------------------------
     SỰ KIỆN TƯƠNG TÁC
     ------------------------------------------------------------------------ */
  function initSplitter() {
    let dragging = false;
    let startX = 0;
    let startWidth = state.tocWidth;

    els.splitter.addEventListener("pointerdown", (e) => {
      dragging = true;
      startX = e.clientX;
      startWidth = els.catToc.getBoundingClientRect().width;
      els.splitter.classList.add("dragging");
      els.splitter.setPointerCapture(e.pointerId);
    });

    els.splitter.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const delta = startX - e.clientX;
      const clamped = Math.max(240, Math.min(500, Math.round(startWidth + delta)));
      state.tocWidth = clamped;
      document.documentElement.style.setProperty("--toc-w", clamped + "px");
    });

    const stopDrag = () => {
      if (!dragging) return;
      dragging = false;
      els.splitter.classList.remove("dragging");
    };

    els.splitter.addEventListener("pointerup", stopDrag);
    els.splitter.addEventListener("pointercancel", stopDrag);
  }

  function initScrollSpy() {
    let ticking = false;
    els.catDetail.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        const containerTop = els.catDetail.getBoundingClientRect().top;
        const sections = Array.from(els.chaptersContainer.querySelectorAll(".ch-sec"));
        if (!sections.length) return;
        let current = sections[0].dataset.chKey;
        for (const sec of sections) {
          if (sec.getBoundingClientRect().top - containerTop <= 80) {
            current = sec.dataset.chKey;
          } else {
            break;
          }
        }
        setActiveTocChapter(current);
      });
    });
  }

  function bindEvents() {
    els.railToggle.addEventListener("click", () => {
      state.railMin = !state.railMin;
      els.body.classList.toggle("rail-min", state.railMin);
      els.railToggle.setAttribute("aria-pressed", String(state.railMin));
    });

    if (els.roleSwitcher) {
      els.roleSwitcher.addEventListener("click", (e) => {
        const btn = e.target.closest(".role-btn[data-role]");
        if (!btn || btn.dataset.role === state.role) return;
        state.role = btn.dataset.role;
        state.libScopeMode = "all";
        applyThemeAndRole();
        renderSpotlight();
        renderChapters();
      });
    }

    els.accountBtn.addEventListener("click", openAccountModal);

    els.previewBody.addEventListener("click", (e) => {
      const p3dBtn = e.target.closest("[data-p3d-state]");
      if (p3dBtn) {
        const nextSt = p3dBtn.dataset.p3dState;
        const av = document.getElementById("preview-companion-avatar");
        const stEl = document.getElementById("preview-3d-status");
        if (av && typeof av.play === "function") {
          av.play(nextSt, nextSt === "idle" || nextSt === "talking");
        }
        els.previewBody.querySelectorAll("[data-p3d-state]").forEach((b) => {
          b.classList.toggle("active", b === p3dBtn);
        });
        if (stEl) {
          stEl.textContent =
            nextSt === "talking"
              ? "Bạn đồng hành đang trò chuyện cùng em!"
              : nextSt === "excited"
              ? "Tuyệt quá! Bạn đồng hành đang bật nhảy phấn khởi cùng em!"
              : nextSt === "celebrating"
              ? "Tuyệt vời! Bạn đồng hành đang nhảy ăn mừng xoay 360°!"
              : nextSt === "sad"
              ? "Không sao đâu, mình thử lại lần nữa nhé!"
              : "Kéo để xoay 360° hoặc bấm cảm xúc thử nhé!";
        }
        return;
      }
      const support = e.target.closest("[data-mobile-support]")?.dataset.mobileSupport;
      if (support) {
        ({ help: openHelpModal, guide: openGuideModal, feedback: openFeedbackModal })[support]();
        els.previewModal.querySelector(".modal-close")?.focus();
        return;
      }
      if (e.target.closest("#toggle-contrast-btn")) {
        state.highContrast = !state.highContrast;
        document.body.classList.toggle("high-contrast", state.highContrast);
        openAccountModal();
        return;
      }
      const roleBtn = e.target.closest("[data-modal-role]");
      if (!roleBtn) return;
      const next = roleBtn.dataset.modalRole;
      if (next && ROLE_CONFIG[next]) {
        state.role = next;
        state.roleTab = ROLE_CONFIG[next].defaultTab || "overview";
        state.libScopeMode = "all";
        if (next === "teacher") {
          state.grade = 2;
        } else if (next === "author" || next === "admin") {
          state.grade = 3;
          state.subject = "toan";
        }
        renderAll();
        switchView(ROLE_CONFIG[next].defaultView);
        closeModal(els.previewModal);
      }
    });

    if (els.libRoleBar) {
      function setLibraryScope(scope, restoreFocus = false) {
        state.libScopeMode = scope;
        if (scope === "assigned") {
          if (state.role === "author" || state.role === "admin") {
            state.grade = 3;
            state.subject = "toan";
          } else {
            state.grade = LIBRARY_CATALOG.grade;
          }
        }
        renderAll();
        if (restoreFocus) els.libRoleBar.querySelector(".lib-scope-select")?.focus({ preventScroll: true });
      }

      els.libRoleBar.addEventListener("change", (e) => {
        if (e.target.matches(".lib-scope-select")) setLibraryScope(e.target.value, true);
      });
      els.libRoleBar.addEventListener("click", (e) => {
        const seg = e.target.closest("[data-lib-scope]");
        if (seg) {
          setLibraryScope(seg.dataset.libScope);
          return;
        }
        const moreBtn = e.target.closest("#lib-more-btn");
        if (moreBtn) {
          const menu = document.getElementById("lib-more-menu");
          if (menu) {
            menu.hidden = !menu.hidden;
            moreBtn.setAttribute("aria-expanded", String(!menu.hidden));
          }
          return;
        }
        const extra = e.target.closest("[data-lib-extra]");
        if (extra) {
          const menu = document.getElementById("lib-more-menu");
          const btn = document.getElementById("lib-more-btn");
          if (menu) menu.hidden = true;
          if (btn) btn.setAttribute("aria-expanded", "false");
          els.previewKicker.textContent = "Thư viện";
          els.previewTitle.textContent = extra.dataset.libExtra === "add-toc" ? "+ Thêm bài vào mục lục" : "In sách bài tập";
          els.previewBody.innerHTML = `<div class="preview-details"><div>Chức năng đồng bộ theo quyền <strong>${escapeHtml(ROLE_CONFIG[state.role].label)}</strong> trên trang gốc.</div></div>`;
          els.previewFoot.innerHTML = `<button type="button" class="btn-primary" data-close-modal="preview-modal">Đóng</button>`;
          openModal(els.previewModal);
        }
      });
      document.addEventListener("click", (e) => {
        if (!e.target.closest(".lib-more-wrap")) {
          const menu = document.getElementById("lib-more-menu");
          const btn = document.getElementById("lib-more-btn");
          if (menu && !menu.hidden) menu.hidden = true;
          if (btn) btn.setAttribute("aria-expanded", "false");
        }
      });
    }

    const openTocDrawer = () => {
      els.catToc.classList.add("mobile-open");
      els.sidebarBackdrop.hidden = false;
    };

    els.mobileTocBtn.addEventListener("click", openTocDrawer);

    if (els.tabletTocBtn) {
      els.tabletTocBtn.addEventListener("click", openTocDrawer);
    }

    const closeDrawers = () => {
      els.sidebar.classList.remove("mobile-open");
      els.catToc.classList.remove("mobile-open");
      els.sidebarBackdrop.hidden = true;
    };

    if (els.helpBtn) {
      els.helpBtn.addEventListener("click", () => {
        openHelpModal();
        closeDrawers();
      });
    }
    if (els.guideBtn) {
      els.guideBtn.addEventListener("click", () => {
        openGuideModal();
        closeDrawers();
      });
    }
    if (els.feedbackBtn) {
      els.feedbackBtn.addEventListener("click", () => {
        openFeedbackModal();
        closeDrawers();
      });
    }

    els.sidebarBackdrop.addEventListener("click", closeDrawers);
    els.closeTocBtn.addEventListener("click", closeDrawers);

    const brandHomeLink = document.getElementById("brand-home-link");
    if (brandHomeLink) {
      brandHomeLink.addEventListener("click", (e) => {
        e.preventDefault();
        goOverview();
      });
    }
    const mobileBrandHome = document.getElementById("mobile-brand-home");
    if (mobileBrandHome) {
      mobileBrandHome.addEventListener("click", () => {
        goOverview();
      });
    }

    els.sidebar.addEventListener("click", (e) => {
      const navBtn = e.target.closest(".nav-item[data-nav]");
      if (!navBtn) return;
      if (window.TruongNhaPlayer && typeof window.TruongNhaPlayer.close === "function") {
        window.TruongNhaPlayer.close();
      }
      navigateMain(navBtn.dataset.nav, navBtn.dataset.roleTab);
      closeDrawers();
    });

    function handleMobileNav(e) {
      const id = e.target.closest("[data-mobile-nav]")?.dataset.mobileNav;
      if (!id) return;
      if (id === "more") {
        closeDrawers();
        els.mobileSheet.showModal();
        return;
      }
      if (els.mobileSheet.open) els.mobileSheet.close();
      closeDrawers();
      if (id === "account" || id === "help") {
        if (id === "account") openAccountModal();
        else openHelpModal();
        els.previewModal.querySelector(".modal-close")?.focus();
        return;
      }
      const item = mobileNavItems()[id];
      if (item?.nav) navigateMain(item.nav, item.tab, true);
    }

    els.mobileNav.addEventListener("click", handleMobileNav);
    els.mobileSheetItems.addEventListener("click", handleMobileNav);
    els.mobileSheet.addEventListener("click", (e) => {
      if (e.target !== els.mobileSheet) return;
      const rect = els.mobileSheet.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
        els.mobileSheet.close();
      }
    });
    mobileWidth.addEventListener("change", () => {
      if (!mobileWidth.matches && els.mobileSheet.open) els.mobileSheet.close();
    });
    els.roleView.addEventListener("click", (e) => {
      const tab = e.target.closest("[data-mobile-progress]")?.dataset.mobileProgress;
      if (!tab || tab === state.roleTab) return;
      navigateMain("role-tab", tab, true);
      els.roleView.querySelector('[data-mobile-progress][aria-current="page"]')?.focus({ preventScroll: true });
    });

    function setMobileSearchExpanded(expanded) {
      els.libSearchToggle.setAttribute("aria-expanded", String(expanded));
      (expanded ? els.searchInput : els.libSearchToggle).focus();
    }

    els.libSearchToggle.addEventListener("click", () => {
      setMobileSearchExpanded(els.libSearchToggle.getAttribute("aria-expanded") !== "true");
    });

    els.searchInput.closest(".search-box").addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !mobileWidth.matches) return;
      e.preventDefault();
      setMobileSearchExpanded(false);
    });

    els.searchInput.addEventListener("input", () => {
      state.search = els.searchInput.value;
      els.searchClearBtn.hidden = !state.search;
      renderSpotlight();
      renderChapters();
    });

    els.searchClearBtn.addEventListener("click", () => {
      state.search = "";
      els.searchInput.value = "";
      els.searchClearBtn.hidden = true;
      renderSpotlight();
      renderChapters();
      els.searchInput.focus();
    });

    els.subjectTabs.addEventListener("scroll", syncLibrarySubjectMore, { passive: true });
    window.addEventListener("resize", revealSelectedLibrarySubject);
    els.subjectMore.addEventListener("click", () => {
      const strip = els.subjectTabs;
      const end = strip.scrollWidth - strip.clientWidth;
      strip.scrollTo({
        left: strip.scrollLeft >= end - 2 ? 0 : strip.scrollLeft + strip.clientWidth * 0.75,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
      });
    });
    els.subjectTabs.addEventListener("click", (e) => {
      const tab = e.target.closest(".subj-tab[data-subject]");
      if (!tab) return;
      state.subject = tab.dataset.subject;
      const chapters = getChaptersForSubject(state.subject);
      state.activeChapter = chapters[0]?.key || "ch-0";
      els.catDetail.scrollTop = 0;
      renderAll();
    });

    els.tocList.addEventListener("click", (e) => {
      const btn = e.target.closest(".cat-chap[data-toc-ch]");
      if (!btn) return;
      const chKey = btn.dataset.tocCh;
      setActiveTocChapter(chKey);
      const target = document.getElementById(chKey);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      closeDrawers();
    });

    els.spotlightSlot.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-spotlight-card-id]");
      if (!btn) return;
      openResourcePreview(btn.dataset.spotlightCardId);
    });

    els.chaptersContainer.addEventListener("change", (e) => {
      if (!e.target.matches(".lib-resource-filter")) return;
      state.filter = e.target.value;
      renderChapters();
      els.chaptersContainer.querySelector(".lib-resource-filter")?.focus({ preventScroll: true });
    });

    function selectResourceTab(tab) {
      const value = tab.dataset.resourceFilter;
      if (value === state.filter) return;
      state.filter = value;
      renderChapters();
      els.chaptersContainer.querySelector('.lib-resource-tabs [aria-selected="true"]')?.focus({ preventScroll: true });
    }

    els.chaptersContainer.addEventListener("keydown", (e) => {
      const tab = e.target.closest("[data-resource-filter]");
      if (!tab || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
      const tabs = [...tab.parentElement.querySelectorAll("[data-resource-filter]")];
      const index = tabs.indexOf(tab);
      const next = e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1
        : (index + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
      e.preventDefault();
      selectResourceTab(tabs[next]);
    });

    els.chaptersContainer.addEventListener("click", (e) => {
      const filterTab = e.target.closest("[data-resource-filter]");
      if (filterTab) {
        selectResourceTab(filterTab);
        return;
      }
      if (e.target.closest("#open-available-catalog")) {
        window.TruongNhaApp.openLibrary(LIBRARY_CATALOG.grade, state.subject);
        return;
      }
      const resetBtn = e.target.closest("#reset-search-btn");
      if (resetBtn) {
        state.search = "";
        els.searchInput.value = "";
        els.searchClearBtn.hidden = true;
        renderSpotlight();
        renderChapters();
        return;
      }

      const card = e.target.closest(".lc-card[data-card-id]");
      if (card) {
        if (!openLocalLesson(card.dataset.cardId)) openResourcePreview(card.dataset.cardId);
        return;
      }
      const lesBtn = e.target.closest(".ch-les-t[data-lesson-title]");
      if (lesBtn) {
        openLessonPreview(lesBtn.dataset.chKey, lesBtn.dataset.lessonTitle);
      }
    });

    els.contextBtn.addEventListener("click", () => {
      renderPickerModal();
      openModal(els.pickerModal);
    });

    els.pickerModalBody.addEventListener("click", (e) => {
      const bookChip = e.target.closest("[data-pick-book]");
      if (bookChip && !bookChip.disabled) {
        const nextBook = bookChip.dataset.pickBook;
        state.bookSet = nextBook;
        const avail = getAvailableGradesForBook(nextBook);
        if (avail.length && !avail.includes(Number(state.grade))) {
          state.grade = avail[0];
        }
        state.libScopeMode = "all";
        ensureVisibleSubject();
        const chapters = getChaptersForSubject(state.subject);
        state.activeChapter = chapters[0]?.key || "ch-0";
        renderPickerModal();
        renderAll();
        return;
      }
      const gradeChip = e.target.closest("[data-pick-grade]");
      if (gradeChip && !gradeChip.disabled) {
        state.grade = Number(gradeChip.dataset.pickGrade);
        state.libScopeMode = "all";
        ensureVisibleSubject();
        const chapters = getChaptersForSubject(state.subject);
        state.activeChapter = chapters[0]?.key || "ch-0";
        renderPickerModal();
        renderAll();
        return;
      }
      const subjChip = e.target.closest("[data-pick-subject]");
      if (subjChip) {
        state.subject = subjChip.dataset.pickSubject;
        const chapters = getChaptersForSubject(state.subject);
        state.activeChapter = chapters[0]?.key || "ch-0";
        renderPickerModal();
        renderAll();
      }
    });

    els.pickerDoneBtn.addEventListener("click", () => closeModal(els.pickerModal));

    els.previewFoot.addEventListener("click", (e) => {
      const closeBtn = e.target.closest("[data-close-modal]");
      if (closeBtn) {
        const modal = document.getElementById(closeBtn.dataset.closeModal);
        if (modal) closeModal(modal);
        return;
      }
      if (e.target.closest("#account-logout-btn")) {
        closeModal(els.previewModal);
        switchView("login");
        return;
      }
      const ctaBtn = e.target.closest("#preview-primary-cta");
      if (ctaBtn) {
        const pid = els.previewModal.dataset.cardId;
        if (pid && openLocalLesson(pid)) return;
        const feedback = document.getElementById("preview-action-feedback");
        if (feedback) {
          const msgMap = {
            parent: "Đã mở chế độ đồng hành cùng con (bản mô phỏng giao diện).",
            student: "Đã sẵn sàng! Bắt đầu bài học ngay thôi.",
            teacher: "Đã bật chế độ trình chiếu toàn màn hình cho lớp học.",
            author: "Đã mở học liệu trong Xưởng soạn (bản mô phỏng giao diện).",
            admin: "Đã mở học liệu trong hàng Duyệt nội dung (bản mô phỏng giao diện)."
          };
          feedback.textContent = msgMap[state.role] || "";
          feedback.hidden = false;
        }
      }
    });

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const modal = document.getElementById(btn.dataset.closeModal);
        if (modal) closeModal(modal);
      });
    });

    [els.pickerModal, els.previewModal].forEach((modal) => {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal(modal);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModal(els.pickerModal);
        closeModal(els.previewModal);
        closeDrawers();
      }
    });

    window.addEventListener("message", (e) => {
      if (e.origin && e.origin !== "null" && e.origin !== window.location.origin) return;
      const data = e.data;
      if (!data || data.type !== "truongnha-intro-action") return;
      if (data.action === "login" || data.action === "start") {
        switchView("login");
      }
    });
  }

  function openIntro() {
    switchView("intro");
  }

  function hydrateFromQuery() {
    let params = readUrlParams();
    const hasUrlNav = params.has("tab") || params.has("role");
    if (!hasUrlNav) {
      const saved = readNavSession();
      if (saved && saved.params) {
        params = new URLSearchParams(saved.params);
      }
    }
    const roleParam = params.get("role");
    if (roleParam && ROLE_CONFIG[roleParam]) {
      state.role = roleParam;
    }
    const tabParam = params.get("tab");
    if (tabParam === "login") {
      state.view = "login";
    } else if (tabParam === "gioi-thieu" || tabParam === "intro") {
      state.view = "intro";
    } else if (tabParam === "thu-vien") {
      state.view = "library";
    } else if (tabParam === "con-toi") {
      state.view = "family";
    } else if (roleParam && ROLE_CONFIG[roleParam]) {
      if (state.role !== "parent") {
        state.view = "role";
        state.roleTab = tabParam || "overview";
      } else {
        state.view = "family";
      }
    } else if (tabParam) {
      state.view = state.role === "parent" ? "family" : "role";
      state.roleTab = tabParam;
    } else {
      state.view = "intro";
    }
    const boParam = params.get("bo");
    if (boParam && DATA.catalog && DATA.catalog[boParam]) {
      state.bookSet = boParam;
    }
    const lop = Number(params.get("lop"));
    const availGrades = getAvailableGradesForBook(state.bookSet);
    if (lop >= 1 && lop <= 12 && (!availGrades.length || availGrades.includes(lop))) {
      state.grade = lop;
    } else if (availGrades.length && !availGrades.includes(state.grade)) {
      state.grade = availGrades[0];
    }
    const rawMon = params.get("mon");
    const mon = SUBJECT_ALIASES[rawMon] || rawMon;
    const catSubjects = getSubjectsForCurrentCatalog();
    if (mon && catSubjects.some((s) => s.id === mon)) state.subject = mon;
    const chuong = params.get("chuong");
    if (chuong) {
      const chapters = getChaptersForSubject(state.subject);
      const found = chapters.find((c) => c.param === chuong);
      if (found) state.activeChapter = found.key;
    }
    const scopeParam = params.get("scope");
    if (scopeParam === "all" || scopeParam === "assigned") state.libScopeMode = scopeParam;
    const filterParam = params.get("filter");
    if (filterParam === "all" || filterParam === "slide" || filterParam === "exercise") state.filter = filterParam;
    state.pendingLessonId = params.get("bai") || null;

    if (state.view === "login") {
      const modeParam = params.get("mode");
      if (modeParam && ["otp", "password", "card", "register"].includes(modeParam) && window.TruongNhaLogin) {
        if (typeof window.TruongNhaLogin.restoreMode === "function") {
          window.TruongNhaLogin.restoreMode(modeParam);
        } else if (typeof window.TruongNhaLogin.setMode === "function") {
          window.TruongNhaLogin.setMode(modeParam);
        }
      }
    }
    if (window.TruongNhaFamily && typeof window.TruongNhaFamily.restoreNavState === "function") {
      window.TruongNhaFamily.restoreNavState({
        childId: params.get("child"),
        subPage: params.get("sub"),
        panelTab: params.get("panel")
      });
    }
    if (window.TruongNhaRoles && typeof window.TruongNhaRoles.restoreNavState === "function") {
      window.TruongNhaRoles.restoreNavState({
        studentSubPage: params.get("sub") === "avatar" ? "avatar" : "main",
        teacherClassId: params.get("cls"),
        teacherClassTab: params.get("clstab")
      });
    }
  }

  window.TruongNhaApp = {
    getRole() {
      return state.role;
    },
    loginAs(nextRole) {
      const target = ROLE_CONFIG[nextRole] ? nextRole : "parent";
      state.role = target;
      state.roleTab = ROLE_CONFIG[target].defaultTab || "overview";
      state.libScopeMode = "all";
      if (target === "teacher") {
        state.grade = 2;
      } else if (target === "author" || target === "admin") {
        state.grade = 3;
        state.subject = "toan";
      }
      renderAll();
      switchView(ROLE_CONFIG[target].defaultView);
    },
    logout() {
      switchView("login");
    },
    openIntro() {
      openIntro();
    },
    goOverview() {
      goOverview();
    },
    navigateRoleTab(tabId) {
      state.roleTab = tabId || "overview";
      switchView("role", "role-tab");
    },
    setLesson(id) {
      state.lessonId = id || null;
      syncUrlQuery();
    },
    isRailMin() {
      return Boolean(state.railMin);
    },
    setRailMin(min) {
      state.railMin = Boolean(min);
      els.body.classList.toggle("rail-min", state.railMin);
      if (els.railToggle) els.railToggle.setAttribute("aria-pressed", String(state.railMin));
    },
    openLibrary(grade, subject, query, bookSet) {
      if (bookSet && DATA.catalog && DATA.catalog[bookSet]) state.bookSet = bookSet;
      if (grade) state.grade = Number(grade);
      if (typeof query === "string") {
        state.search = query;
        state.filter = "all";
        if (!bookSet) state.bookSet = LIBRARY_CATALOG.bookSet;
        els.searchInput.value = query;
        els.searchClearBtn.hidden = !query;
        if (mobileWidth.matches) els.libSearchToggle.setAttribute("aria-expanded", "true");
      }
      const catSubjects = getSubjectsForCurrentCatalog();
      if (subject && catSubjects.some((s) => s.id === subject)) {
        state.subject = subject;
        if (!getVisibleSubjects().some((s) => s.id === subject)) {
          state.libScopeMode = "all";
        }
        const ch = getChaptersForSubject(state.subject);
        state.activeChapter = ch[0]?.key || "ch-0";
      } else {
        ensureVisibleSubject();
        const ch = getChaptersForSubject(state.subject);
        state.activeChapter = ch[0]?.key || "ch-0";
      }
      renderAll();
      switchView("library", "thu-vien");
      if (typeof query === "string" && mobileWidth.matches) window.scrollTo(0, 0);
    },
    openModal(kicker, title, bodyHtml, footHtml) {
      els.previewKicker.textContent = kicker || "";
      els.previewTitle.textContent = title || "";
      els.previewBody.innerHTML = bodyHtml || "";
      els.previewFoot.innerHTML = footHtml || `<button type="button" class="btn-primary" data-close-modal="preview-modal">Đóng</button>`;
      openModal(els.previewModal);
    },
    refreshLibrary() {
      ensureVisibleSubject();
      renderAll();
    },
    syncUrl() {
      syncUrlQuery();
    }
  };

  isBooting = true;
  hydrateFromQuery();
  renderAll();
  switchView(state.view);
  isBooting = false;
  syncUrlQuery();
  if (state.pendingLessonId && state.view === "library") {
    const pid = state.pendingLessonId;
    state.pendingLessonId = null;
    window.setTimeout(() => openLocalLesson(pid), 0);
  }
  initSplitter();
  initScrollSpy();
  if (els.chaptersContainer && typeof ResizeObserver === "function") {
    new ResizeObserver(syncChapterShoulders).observe(els.chaptersContainer);
  }
  bindEvents();
})();
