/* ==========================================================================
   TRƯỜNG NHÀ UI — LOGIC MÀN HÌNH ĐĂNG NHẬP VỞ KẺ NGANG (NHÃN VỞ)
   Hỗ trợ: Google · Email OTP (mã 6 số) · Thẻ học sinh · Đăng ký · 5 vai trò
   ========================================================================== */

(function () {
  "use strict";

  const st = {
    mode: "otp", // 'otp' | 'otp-verify' | 'card' | 'register'
    otpOrigin: "otp", // 'otp' | 'register'
    email: "",
    cardCode: "",
    cardPin: "",
    regRole: "student",
    otpDigits: ["", "", "", "", "", ""],
    error: "",
    bound: false
  };

  const GOOGLE_ICON_SVG = `<svg class="login-google-ic" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z"/><path fill="#FBBC05" d="M5.27 14.29a7.18 7.18 0 0 1 0-4.58V6.62H1.29a11.98 11.98 0 0 0 0 10.76l3.98-3.09Z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"/></svg>`;

  const GOOGLE_DEMO_ACCOUNTS = [
    { role: "student", name: "Nguyễn Minh An", email: "minhan.hs@truong.edu.vn", label: "Học sinh", initials: "MA", color: "#2563EB" },
    { role: "parent", name: "Nguyễn Thu Trang", email: "thutrang.ph@gmail.com", label: "Phụ huynh", initials: "TT", color: "#0D9488" },
    { role: "teacher", name: "Cô Nguyễn Lan", email: "co.lan.gv@truong.edu.vn", label: "Giáo viên", initials: "NL", color: "#7C3AED" },
    { role: "author", name: "Trần Minh Đức", email: "duc.tacgia@truongnha.vn", label: "Tác giả", initials: "MĐ", color: "#D97706" },
    { role: "admin", name: "Lê Quản Trị", email: "qtnd@truongnha.vn", label: "Quản trị nội dung", initials: "QT", color: "#DC2626" }
  ];

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function container() {
    return document.getElementById("login-view");
  }

  function appApi() {
    return window.TruongNhaApp || null;
  }

  function detectRoleFromEmail(email) {
    const clean = String(email || "").trim().toLowerCase();
    if (clean.includes("qtnd") || clean.includes("admin")) return "admin";
    if (clean.includes("-tg") || clean.includes("tacgia") || clean.includes("author")) return "author";
    if (clean.includes("-gv") || clean.includes("teacher") || clean.includes("giaovien")) return "teacher";
    if (clean.includes("-hs") || clean.includes("student") || clean.includes("hocsinh")) return "student";
    return "parent";
  }

  function renderMethodTabs(activeMode) {
    const tabs = [
      { id: "otp", label: "Email" },
      { id: "card", label: "Thẻ học sinh" }
    ];
    return `
      <div class="login-mode-tabs is-two" role="tablist" aria-label="Cách đăng nhập khác">
        ${tabs
          .map((t) => {
            const active = activeMode === t.id;
            return `<button type="button" role="tab" aria-selected="${active}" class="login-mode-tab ${active ? "active" : ""}" data-login-mode="${t.id}">${esc(t.label)}</button>`;
          })
          .join("")}
      </div>
    `;
  }

  function renderCardBody() {
    const errHtml = st.error ? `<div class="login-error-msg" role="alert">${esc(st.error)}</div>` : "";
    const legalFoot = `
      <div class="login-legal-foot">
        <button type="button" class="login-legal-link" data-login-modal="privacy">Chính sách quyền riêng tư</button>
        <span aria-hidden="true">·</span>
        <button type="button" class="login-legal-link" data-login-modal="terms">Điều khoản sử dụng</button>
      </div>
    `;

    if (st.mode === "otp-verify") {
      const fromReg = st.otpOrigin === "register";
      return `
        <button type="button" class="login-back-btn" data-login-mode="${fromReg ? "register" : "otp"}">‹ Đổi email khác</button>
        <div class="login-card-head">
          <h1 class="login-card-title">Nhập mã 6 số</h1>
        </div>
        ${errHtml}
        <p class="login-helper-text login-helper-left">
          Đã gửi mã tới <strong>${esc(st.email || "ten@truong.edu.vn")}</strong>. Bấm điền nhanh mã thử nghiệm <strong>482913</strong> hoặc nhập 6 số bất kỳ:
        </p>
        <div class="login-otp-boxes">
          ${st.otpDigits
            .map((d, i) => `<input class="login-otp-box" type="text" inputmode="numeric" maxlength="1" data-login-otp-idx="${i}" value="${esc(d)}" aria-label="Số thứ ${i + 1}" />`)
            .join("")}
        </div>
        <div class="login-otp-sample-row">
          <button type="button" class="login-text-link" data-login-action="fill-sample-otp">Điền nhanh mã mẫu 482 913</button>
        </div>
        <button type="button" class="login-submit-btn" data-login-action="verify-otp">${fromReg ? "Hoàn tất đăng ký" : "Đăng nhập"}</button>
        ${legalFoot}
      `;
    }

    if (st.mode === "register") {
      const roles = [
        { id: "student", label: "Học sinh" },
        { id: "teacher", label: "Giáo viên" },
        { id: "parent", label: "Phụ huynh" }
      ];
      return `
        <div class="login-card-head">
          <div>
            <h1 class="login-card-title">Đăng ký</h1>
            <p class="login-card-sub">Tạo tài khoản mới với Google hoặc email</p>
          </div>
        </div>
        ${errHtml}
        <div class="login-field-label">Bạn là</div>
        <div class="login-role-pills" role="radiogroup" aria-label="Bạn là">
          ${roles.map((r) => `<button type="button" class="login-role-pill ${st.regRole === r.id ? "active" : ""}" data-login-reg-role="${r.id}">${esc(r.label)}</button>`).join("")}
        </div>
        <button type="button" class="login-google-btn" data-login-action="google-register">
          ${GOOGLE_ICON_SVG}
          <span>Đăng ký bằng Google</span>
        </button>
        <div class="login-divider"><span>hoặc nhận mã qua email</span></div>
        <form data-login-form="register" novalidate>
          <div class="login-field">
            <label for="login-email-reg">Email</label>
            <div class="login-input-wrap">
              <input id="login-email-reg" class="login-input" type="email" data-login-bind="email" value="${esc(st.email)}" placeholder="ten@truong.edu.vn" />
            </div>
          </div>
          <button type="submit" class="login-submit-btn">Gửi mã 6 số</button>
        </form>
        <p class="login-helper-text">Không cần mật khẩu: mã 6 số tới hộp thư sau vài giây.</p>
        <div class="login-reg-row">Đã có tài khoản? <button type="button" class="login-text-link" data-login-mode="otp">Đăng nhập</button></div>
        ${legalFoot}
      `;
    }

    // Mặc định: Google riêng ở trên + 2 tab (Email | Thẻ học sinh)
    const isCard = st.mode === "card";
    const tabBody = isCard
      ? `
        <form data-login-form="card" novalidate>
          <div class="login-field">
            <label for="login-card-code">Mã đăng nhập</label>
            <div class="login-input-wrap">
              <input id="login-card-code" class="login-input" type="text" data-login-bind="cardCode" value="${esc(st.cardCode)}" placeholder="VD: K7Q2MZ12" />
            </div>
          </div>
          <div class="login-pin-row">
            <div class="login-field" style="margin-bottom:0;">
              <label for="login-card-pin">Mã PIN</label>
              <div class="login-input-wrap">
                <input id="login-card-pin" class="login-input" type="password" inputmode="numeric" data-login-bind="cardPin" value="${esc(st.cardPin)}" placeholder="••••••" />
              </div>
            </div>
            <div class="login-pin-hint">← 6 số mặt sau thẻ lớp</div>
          </div>
          <button type="submit" class="login-submit-btn">Vào học ngay</button>
        </form>
      `
      : `
        <form data-login-form="otp" novalidate>
          <div class="login-field">
            <label for="login-email-otp">Email</label>
            <div class="login-input-wrap">
              <input id="login-email-otp" class="login-input" type="email" data-login-bind="email" value="${esc(st.email)}" placeholder="ten@truong.edu.vn" autocomplete="username" />
            </div>
          </div>
          <button type="submit" class="login-submit-btn">Gửi mã 6 số</button>
        </form>
        <p class="login-helper-text">Không cần mật khẩu: mã 6 số tới hộp thư sau vài giây.</p>
      `;

    return `
      <div class="login-card-head">
        <div>
          <h1 class="login-card-title">Đăng nhập</h1>
        </div>
      </div>
      ${errHtml}
      <button type="button" class="login-google-btn" data-login-action="google">
        ${GOOGLE_ICON_SVG}
        <span>Đăng nhập bằng Google</span>
      </button>
      <div class="login-divider"><span>hoặc</span></div>
      ${renderMethodTabs(isCard ? "card" : "otp")}
      ${tabBody}
      <div class="login-reg-row">Chưa có tài khoản? <button type="button" class="login-text-link" data-login-mode="register">Đăng ký</button></div>
      ${legalFoot}
    `;
  }

  function render() {
    const el = container();
    if (!el) return;

    el.innerHTML = `
      <div class="login-bg-art" aria-hidden="true">
        <svg class="login-bg-doodles" viewBox="0 0 1200 850" fill="none" stroke="white" stroke-width="4" stroke-linejoin="round" preserveAspectRatio="xMidYMin slice">
          <circle cx="927" cy="351" r="285"/>
          <circle cx="927" cy="351" r="192"/>
          <path transform="translate(-260 132)" d="M349 81l-17 19 19 14m20-39-8 48m24-42 19 16-19 18"/>
          <path transform="translate(-115 -8)" d="M539 132l7 15 17 3-12 12 3 17-15-8-15 8 3-17-12-12 17-3Z"/>
          <path d="M594 640q-126 124-223 38t-104 14"/>
          <g transform="translate(105 600) rotate(-38)">
            <circle r="23"/>
            <ellipse rx="42" ry="10"/>
          </g>
          <circle cx="1050" cy="119" r="9"/>
          <circle cx="1145" cy="445" r="12"/>
          <path transform="translate(0 36)" d="M216 73c-22-32-40 16-17 12 15-2 20-32 35-20s-5 33-18 8"/>
        </svg>
        <svg class="login-bg-wave" viewBox="0 0 1440 200" preserveAspectRatio="none">
          <path fill="#32adff" d="M0 70Q330 180 745 81T1440 50V200H0Z"/>
          <path fill="#1388ec" d="M0 101Q390 190 802 94T1440 85V200H0Z"/>
        </svg>
      </div>

      <header class="login-topbar">
        <button type="button" class="login-top-brand" data-login-modal="about" aria-label="Về trang giới thiệu Trường Nhà">
          <img src="./assets/illustrations/logo-truongnha.png?v=2" alt="" />
          <span class="login-top-brand-name">Trường Nhà</span>
          <small class="login-top-brand-tag">(thử nghiệm)</small>
        </button>
        <button type="button" class="login-top-back" data-login-modal="about">← Về trang giới thiệu</button>
      </header>

      <div class="login-grid">
        <section class="login-hero">
          <h2 class="login-headline">Học ở trường,<span>ôn ở nhà.</span></h2>
          <p class="login-lead">Slide sinh động trên lớp, bài tập tương tác cho lớp <span class="login-nowrap">1–12.</span><br/>Mở vở ra, học tiếp từ chỗ hôm qua.</p>

          <div class="login-feature-pills">
            <span class="login-feat-pill">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4m-2-10 4 2-4 2V10Z"/></svg>
              Bài giảng tự động
            </span>
            <span class="login-feat-pill">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8.5 12.2 2.4 2.4 4.8-5"/></svg>
              Luyện tập tức thì
            </span>
            <span class="login-feat-pill">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19V11M12 19V5M19 19v-8"/></svg>
              Theo dõi mỗi ngày
            </span>
          </div>
        </section>

        <section class="login-card-col">
          <div class="login-card">
            <div class="login-nb-holes" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
            <button type="button" class="login-nb-ribbon" data-login-modal="guide" title="Hướng dẫn đăng nhập" aria-label="Hướng dẫn đăng nhập">
              <span class="login-nb-ribbon-q" aria-hidden="true">?</span>
            </button>
            <div class="login-card-inner">
              ${renderCardBody()}
            </div>
          </div>
        </section>
      </div>
    `;

    bindEvents();
    if (window.TruongNhaApp && typeof window.TruongNhaApp.syncUrl === "function") {
      window.TruongNhaApp.syncUrl();
    }
  }

  function openLoginModal(type) {
    const api = appApi();
    if (type === "about" && api && typeof api.openIntro === "function") {
      api.openIntro("login");
      return;
    }
    if (!api || typeof api.openModal !== "function") return;
    if (type === "guide") {
      api.openModal(
        "",
        "Cách đăng nhập",
        `
          <div class="login-guide-modal">
            <h3 class="login-guide-section-title">Bằng email hoặc Google</h3>
            <div class="login-guide-grid">
              <div class="login-guide-step lg-row-e lg-step-1">
                <div class="lg-stage" aria-hidden="true">
                  <div class="lg-ui">
                    <div class="lg-input">
                      <span class="lg-type lg-type-email">co.lan@truong.edu.vn</span>
                    </div>
                    <div class="lg-btn lg-btn-blue lg-btn-send">
                      Gửi mã
                      <span class="lg-tap lg-tap-e1"></span>
                    </div>
                  </div>
                </div>
                <p class="lg-caption"><span class="lg-step-num">1</span>Bấm Đăng nhập bằng Google, hoặc chọn tab Email, gõ email rồi bấm Gửi mã 6 số.</p>
              </div>

              <div class="login-guide-step lg-row-e lg-step-2">
                <div class="lg-stage" aria-hidden="true">
                  <div class="lg-envelope">
                    <svg class="lg-env-flap" viewBox="0 0 140 30" preserveAspectRatio="none"><path d="M0 0h140L70 28Z" fill="#dbe6f9"/></svg>
                    <span class="lg-env-label">Mã đăng nhập</span>
                    <strong class="lg-env-code">482&nbsp;&nbsp;913</strong>
                  </div>
                </div>
                <p class="lg-caption"><span class="lg-step-num">2</span>Mở hộp thư, tìm thư có mã 6 số (xem cả mục Spam).</p>
              </div>

              <div class="login-guide-step lg-row-e lg-step-3">
                <div class="lg-stage" aria-hidden="true">
                  <div class="lg-ui">
                    <div class="lg-otp-row">
                      <span class="lg-otp-d" style="--d:0">4</span>
                      <span class="lg-otp-d" style="--d:1">8</span>
                      <span class="lg-otp-d" style="--d:2">2</span>
                      <span class="lg-otp-d" style="--d:3">9</span>
                      <span class="lg-otp-d" style="--d:4">1</span>
                      <span class="lg-otp-d" style="--d:5">3</span>
                    </div>
                    <div class="lg-btn lg-btn-blue lg-btn-verify">
                      Đăng nhập
                      <span class="lg-tap lg-tap-e3"></span>
                    </div>
                  </div>
                </div>
                <p class="lg-caption"><span class="lg-step-num">3</span>Gõ mã vào ô, bấm Đăng nhập. Không cần mật khẩu.</p>
              </div>
            </div>

            <h3 class="login-guide-section-title">Bằng thẻ của lớp</h3>
            <div class="login-guide-grid">
              <div class="login-guide-step lg-row-c lg-step-1">
                <div class="lg-stage" aria-hidden="true">
                  <div class="lg-class-card">
                    <strong class="lg-cc-name">Nguyễn Minh An</strong>
                    <span class="lg-cc-label">Mã đăng nhập</span>
                    <span class="lg-cc-val">K7Q2MZ12</span>
                    <span class="lg-cc-label">Mã PIN</span>
                    <span class="lg-cc-pin">4&nbsp;&nbsp;8&nbsp;&nbsp;2&nbsp;&nbsp;9</span>
                  </div>
                </div>
                <p class="lg-caption"><span class="lg-step-num">1</span>Lấy thẻ đăng nhập thầy cô phát.</p>
              </div>

              <div class="login-guide-step lg-row-c lg-step-2">
                <div class="lg-stage" aria-hidden="true">
                  <div class="lg-ui">
                    <div class="lg-btn lg-btn-outline lg-btn-cardmode">
                      Thẻ học sinh
                      <span class="lg-tap lg-tap-c2"></span>
                    </div>
                  </div>
                </div>
                <p class="lg-caption"><span class="lg-step-num">2</span>Chọn tab Thẻ học sinh.</p>
              </div>

              <div class="login-guide-step lg-row-c lg-step-3">
                <div class="lg-stage" aria-hidden="true">
                  <div class="lg-ui lg-ui-compact">
                    <div class="lg-input">
                      <span class="lg-type lg-type-code">K7Q2MZ12</span>
                    </div>
                    <div class="lg-input lg-input-pin">
                      <span class="lg-pin-dots">••••</span>
                    </div>
                    <div class="lg-btn lg-btn-blue lg-btn-enter">
                      Vào học
                      <span class="lg-tap lg-tap-c3"></span>
                    </div>
                  </div>
                </div>
                <p class="lg-caption"><span class="lg-step-num">3</span>Gõ mã đăng nhập và mã PIN, bấm Vào học.</p>
              </div>
            </div>
          </div>
        `,
        `<button type="button" class="btn-primary login-guide-ok-btn" data-close-modal="preview-modal">Đã hiểu</button>`
      );
    } else if (type === "privacy") {
      api.openModal(
        "CHÍNH SÁCH QUYỀN RIÊNG TƯ",
        "Chính sách quyền riêng tư",
        `
          <div class="preview-details">
            <div><strong>1. Phạm vi và mục đích:</strong> Bảo vệ dữ liệu học tập của học sinh, phụ huynh và giáo viên trên nền tảng Trường Nhà.</div>
            <div><strong>2. Dữ liệu được ghi nhận:</strong> Tiến độ luyện tập, lịch sử làm bài và mã lớp phục vụ theo dõi học tập.</div>
          </div>
        `
      );
    } else if (type === "terms") {
      api.openModal(
        "ĐIỀU KHOẢN SỬ DỤNG",
        "Điều khoản sử dụng",
        `
          <div class="preview-details">
            <div><strong>1. Mục đích và phạm vi:</strong> Tài khoản sử dụng cho hoạt động dạy và học trực tuyến theo chương trình phổ thông.</div>
            <div><strong>2. Học liệu và bản quyền:</strong> Bài giảng và bộ câu hỏi thuộc quyền quản lý của Trường Nhà.</div>
          </div>
        `
      );
    } else {
      api.openModal(
        "HỌC Ở TRƯỜNG · ÔN Ở NHÀ",
        "Giới thiệu Trường Nhà (thử nghiệm)",
        `
          <div class="preview-details">
            <div><strong>Bài giảng sinh động trên lớp, ôn luyện vui ở nhà:</strong> Đồng bộ cho 5 vai trò Phụ huynh, Học sinh, Giáo viên, Tác giả và Quản trị nội dung.</div>
            <div>Bạn có thể đăng nhập bằng email thử nghiệm (như <code>manhdv+cn-hs1@saokhue.io</code>, <code>-gv1</code>, <code>-tg1</code>, <code>-qtnd1</code>, <code>-ph1</code>) hoặc dùng hàng nút <strong>Vào nhanh</strong> ngay dưới thẻ Nhãn Vở.</div>
          </div>
        `
      );
    }
  }

  function openGooglePicker(preferredRole) {
    const api = appApi();
    if (!api || typeof api.openModal !== "function") {
      submitRole(preferredRole || "student");
      return;
    }
    const list = preferredRole
      ? [
          ...GOOGLE_DEMO_ACCOUNTS.filter((a) => a.role === preferredRole),
          ...GOOGLE_DEMO_ACCOUNTS.filter((a) => a.role !== preferredRole)
        ]
      : GOOGLE_DEMO_ACCOUNTS;
    const rowsHtml = list
      .map((acc) => {
        const isPref = preferredRole && acc.role === preferredRole;
        return `
          <button type="button" class="login-gpick-item${isPref ? " is-preferred" : ""}" data-google-pick-role="${acc.role}">
            <span class="login-gpick-av" style="background:${acc.color}">${esc(acc.initials)}</span>
            <span class="login-gpick-meta">
              <strong>${esc(acc.name)}</strong>
              <small>${esc(acc.email)}</small>
            </span>
            <span class="login-gpick-role">${esc(acc.label)}</span>
          </button>
        `;
      })
      .join("");
    api.openModal(
      "ĐĂNG NHẬP BẰNG GOOGLE",
      "Chọn tài khoản Google",
      `
        <div class="login-gpick-wrap">
          <div class="login-gpick-head">${GOOGLE_ICON_SVG}<span>Tài khoản thử nghiệm (chọn để tiếp tục tới Trường Nhà)</span></div>
          <div class="login-gpick-list">${rowsHtml}</div>
        </div>
      `,
      `<button type="button" class="btn-secondary" data-close-modal="preview-modal">Hủy</button>`
    );
    const modal = document.getElementById("preview-modal");
    if (modal) {
      modal.querySelectorAll("[data-google-pick-role]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const picked = btn.dataset.googlePickRole;
          modal.hidden = true;
          submitRole(picked);
        });
      });
    }
  }

  function submitRole(role) {
    const api = appApi();
    if (api && typeof api.loginAs === "function") {
      api.loginAs(role);
    }
  }

  function bindEvents() {
    const el = container();
    if (!el || st.bound) return;
    st.bound = true;

    el.addEventListener("click", (e) => {
      const modeBtn = e.target.closest("[data-login-mode]");
      if (modeBtn) {
        st.mode = modeBtn.dataset.loginMode;
        st.error = "";
        render();
        return;
      }
      const regRole = e.target.closest("[data-login-reg-role]");
      if (regRole) {
        st.regRole = regRole.dataset.loginRegRole;
        render();
        return;
      }
      const quickBtn = e.target.closest("[data-login-quick]");
      if (quickBtn) {
        submitRole(quickBtn.dataset.loginQuick);
        return;
      }
      const modalBtn = e.target.closest("[data-login-modal]");
      if (modalBtn) {
        openLoginModal(modalBtn.dataset.loginModal);
        return;
      }
      const actBtn = e.target.closest("[data-login-action]");
      if (!actBtn) return;
      const act = actBtn.dataset.loginAction;
      if (act === "google") {
        openGooglePicker(null);
      } else if (act === "google-register") {
        openGooglePicker(st.regRole || "student");
      } else if (act === "fill-sample-otp") {
        st.otpDigits = ["4", "8", "2", "9", "1", "3"];
        st.error = "";
        render();
      } else if (act === "verify-otp") {
        const joined = st.otpDigits.join("");
        if (joined.length < 6) {
          st.error = "Vui lòng nhập đủ 6 chữ số hoặc bấm Điền nhanh mã mẫu.";
          render();
          return;
        }
        submitRole(st.otpOrigin === "register" ? (st.regRole || "student") : detectRoleFromEmail(st.email));
      }
    });

    el.addEventListener("input", (e) => {
      const field = e.target.dataset.loginBind;
      if (field) {
        st[field] = e.target.value;
        st.error = "";
        return;
      }
      if (e.target.dataset.loginOtpIdx != null) {
        const idx = Number(e.target.dataset.loginOtpIdx);
        st.otpDigits[idx] = e.target.value.replace(/\D/g, "").slice(0, 1);
        if (st.otpDigits[idx] && idx < 5) {
          const next = el.querySelector(`[data-login-otp-idx="${idx + 1}"]`);
          if (next) next.focus();
        }
      }
    });

    el.addEventListener("submit", (e) => {
      const form = e.target.closest("[data-login-form]");
      if (!form) return;
      e.preventDefault();
      const kind = form.dataset.loginForm;
      if (kind === "otp") {
        if (!st.email.trim()) {
          st.error = "Vui lòng nhập email để nhận mã 6 số.";
          render();
          return;
        }
        st.error = "";
        st.otpOrigin = "otp";
        st.otpDigits = ["", "", "", "", "", ""];
        st.mode = "otp-verify";
        render();
      } else if (kind === "card") {
        if (!st.cardCode.trim()) {
          st.error = "Vui lòng nhập Mã đăng nhập trên thẻ học sinh.";
          render();
          return;
        }
        submitRole("student");
      } else if (kind === "register") {
        if (!st.email.trim()) {
          st.error = "Vui lòng nhập email để tạo tài khoản.";
          render();
          return;
        }
        st.error = "";
        st.otpOrigin = "register";
        st.otpDigits = ["", "", "", "", "", ""];
        st.mode = "otp-verify";
        render();
      }
    });
  }

  window.TruongNhaLogin = {
    getMode() {
      return st.mode;
    },
    restoreMode(mode) {
      if (mode === "password") {
        st.mode = "otp";
      } else if (["otp", "card", "register"].includes(mode)) {
        st.mode = mode;
      }
    },
    render(initialMode) {
      if (initialMode) {
        st.mode = initialMode === "password" ? "otp" : initialMode;
      }
      st.error = "";
      render();
    },
    setMode(mode) {
      st.mode = mode && mode !== "password" ? mode : "otp";
      st.error = "";
      render();
    }
  };
})();
