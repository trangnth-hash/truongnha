/* ==========================================================================
   TRƯỜNG NHÀ UI — BỘ NHÂN VẬT CÂU CHUYỆN RIÊNG THEO TỪNG BÀI HỌC
   Cùng phong cách Avatar Studio (chibi tròn 2D phẳng, KHÔNG viền stroke,
   mắt nâu đậm long lanh, má hồng phấn, bụng kem, nụ cười hồng san hô).
   Gồm 9 nhân vật: Nhím (hedgehog), Bồ nông (pelican), Ỉn (pig), Hạc (crane),
   Ếch (frog), Sóc (squirrel), Cú (owl), Rùa (turtle), Ong (bee).
   ========================================================================== */

(function () {
  "use strict";

  const ASSET_MASCOT_BOXES = {
    fox: { href: "./assets/avatar-3d/posters/fox.png?v=3d37", x: 8, y: 8, width: 224, height: 224 },
    lion: { href: "./assets/avatar-3d/posters/lion.png?v=3d37", x: 8, y: 8, width: 224, height: 224 },
    panda: { href: "./assets/avatar-3d/posters/panda.png?v=3d37", x: 8, y: 8, width: 224, height: 224 },
    frog: { href: "./assets/avatar-3d/posters/frog.png?v=3d37", x: 8, y: 8, width: 224, height: 224 },
    bunny: { href: "./assets/avatar-3d/posters/bunny.png?v=3d37", x: 8, y: 8, width: 224, height: 224 },
    cat: { href: "./assets/avatar-3d/posters/cat.png?v=3d37", x: 8, y: 8, width: 224, height: 224 },
    dino: { href: "./assets/avatar-3d/posters/dino.png?v=3d37", x: 8, y: 8, width: 224, height: 224 },
    poodle: { href: "./assets/avatar-3d/posters/poodle.png?v=3d37", x: 8, y: 8, width: 224, height: 224 },
    capybara: { href: "./assets/avatar-3d/posters/capybara.png?v=3d37", x: 8, y: 8, width: 224, height: 224 },
    corgi: { href: "./assets/avatar-3d/posters/corgi.png?v=3d37", x: 8, y: 8, width: 224, height: 224 },
    pelican: { href: "./assets/illustrations/avatar-pelican.png?v=2", x: 18.8, y: 15.2, width: 217.1, height: 217.1 },
    owl: { href: "./assets/avatar-3d/posters/owl.png?v=3d37", x: 8, y: 8, width: 224, height: 224 },
    crane: { href: "./assets/illustrations/avatar-flamingo.png?v=2", x: 15.4, y: 14.7, width: 217.6, height: 217.1 },
    flamingo: { href: "./assets/illustrations/avatar-flamingo.png?v=2", x: 15.4, y: 14.7, width: 217.6, height: 217.1 },
    pig: { href: "./assets/avatar-3d/posters/pig.png?v=3d37", x: 8, y: 8, width: 224, height: 224 },
    bee: { href: "./assets/illustrations/avatar-bee.png?v=2", x: 4.7, y: 5.6, width: 233.8, height: 233.3 },
    turtle: { href: "./assets/illustrations/avatar-turtle.png?v=2", x: 16.6, y: -0.6, width: 218.2, height: 218.2 },
    squirrel: { href: "./assets/illustrations/avatar-squirrel.png?v=2", x: 16.5, y: 1.3, width: 212.6, height: 236.7 }
  };

  const MASCOT_RENDERERS = {
    hedgehog: renderHedgehog
  };

  function hasMascot(species) {
    return Boolean(species && (MASCOT_RENDERERS[species] || ASSET_MASCOT_BOXES[species]));
  }

  function renderEyesAndCheeks(ey, cy, spread, eyeR) {
    const lx = 120 - spread;
    const rx = 120 + spread;
    const clx = lx - 14;
    const crx = rx + 14;
    return `
      <ellipse cx="${clx}" cy="${cy}" rx="9.5" ry="6.2" fill="#FFA7B8" opacity="0.88"/>
      <ellipse cx="${crx}" cy="${cy}" rx="9.5" ry="6.2" fill="#FFA7B8" opacity="0.88"/>
      <circle cx="${lx}" cy="${ey}" r="${eyeR}" fill="#3B1F0E"/>
      <circle cx="${rx}" cy="${ey}" r="${eyeR}" fill="#3B1F0E"/>
      <circle cx="${lx - 2.6}" cy="${ey - 2.8}" r="${Math.max(2.2, eyeR * 0.32)}" fill="#FFFFFF"/>
      <circle cx="${rx - 2.6}" cy="${ey - 2.8}" r="${Math.max(2.2, eyeR * 0.32)}" fill="#FFFFFF"/>
    `;
  }

  function renderSmileCup(cx, cy, w, h) {
    const hw = w / 2;
    return `
      <path d="M ${cx - hw} ${cy} C ${cx - hw} ${cy - 3}, ${cx + hw} ${cy - 3}, ${cx + hw} ${cy} C ${cx + hw} ${cy + h}, ${cx - hw} ${cy + h}, ${cx - hw} ${cy} Z" fill="#E95A6A"/>
      <ellipse cx="${cx}" cy="${cy + h * 0.65}" rx="${hw * 0.56}" ry="${h * 0.28}" fill="#FF929E"/>
    `;
  }

  /* 1. NHÍM SU / NHÍM NÂU */
  function renderHedgehog() {
    return `
      <g>
        <circle cx="120" cy="40" r="24" fill="#7C4A2B"/>
        <circle cx="92" cy="48" r="22" fill="#7C4A2B"/>
        <circle cx="148" cy="48" r="22" fill="#7C4A2B"/>
        <circle cx="68" cy="68" r="22" fill="#8C5432"/>
        <circle cx="172" cy="68" r="22" fill="#8C5432"/>
        <circle cx="56" cy="96" r="21" fill="#7C4A2B"/>
        <circle cx="184" cy="96" r="21" fill="#7C4A2B"/>
        <circle cx="60" cy="126" r="20" fill="#8C5432"/>
        <circle cx="180" cy="126" r="20" fill="#8C5432"/>
        <circle cx="72" cy="154" r="20" fill="#7C4A2B"/>
        <circle cx="168" cy="154" r="20" fill="#7C4A2B"/>

        <ellipse cx="78" cy="62" rx="13" ry="15" transform="rotate(-18 78 62)" fill="#C99972"/>
        <ellipse cx="162" cy="62" rx="13" ry="15" transform="rotate(18 162 62)" fill="#C99972"/>
        <ellipse cx="78" cy="63" rx="7.5" ry="9.5" transform="rotate(-18 78 63)" fill="#F9E8D2"/>
        <ellipse cx="162" cy="63" rx="7.5" ry="9.5" transform="rotate(18 162 63)" fill="#F9E8D2"/>

        <ellipse cx="96" cy="212" rx="16" ry="12" fill="#B8835B"/>
        <ellipse cx="144" cy="212" rx="16" ry="12" fill="#B8835B"/>
        <ellipse cx="120" cy="176" rx="46" ry="42" fill="#C99972"/>
        <ellipse cx="120" cy="180" rx="28" ry="26" fill="#F9E8D2"/>
        <ellipse cx="72" cy="168" rx="12" ry="16" transform="rotate(24 72 168)" fill="#C99972"/>
        <ellipse cx="168" cy="168" rx="12" ry="16" transform="rotate(-24 168 168)" fill="#C99972"/>
        <circle cx="68" cy="180" r="8.5" fill="#F9E8D2"/>
        <circle cx="172" cy="180" r="8.5" fill="#F9E8D2"/>

        <ellipse cx="120" cy="100" rx="60" ry="50" fill="#9A603B"/>
        <path d="M 120 60 C 96 52, 66 72, 66 104 C 66 132, 90 148, 120 148 C 150 148, 174 132, 174 104 C 174 72, 144 52, 120 60 Z" fill="#F9E8D2"/>
        ${renderEyesAndCheeks(103, 117, 22, 8.2)}
        <ellipse cx="120" cy="112" rx="7.5" ry="5.5" fill="#3B1F0E"/>
        ${renderSmileCup(120, 122, 18, 11)}
      </g>
    `;
  }

  function renderMascotSvg(species) {
    const asset = ASSET_MASCOT_BOXES[species];
    if (asset) {
      return `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg" data-story-mascot="${species}" aria-hidden="true"><image href="${asset.href}" x="${asset.x}" y="${asset.y}" width="${asset.width}" height="${asset.height}" preserveAspectRatio="xMidYMid meet"/></svg>`;
    }
    const fn = MASCOT_RENDERERS[species];
    if (!fn) return "";
    return `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg" data-story-mascot="${species}" aria-hidden="true">${fn()}</svg>`;
  }

  window.TruongNhaStoryMascots = {
    hasMascot,
    renderMascotSvg
  };
})();
