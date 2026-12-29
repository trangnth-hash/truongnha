/* ==========================================================================
   TRƯỜNG NHÀ UI — BỘ VẼ ẢNH BÌA THẺ HỌC LIỆU 2D PHẲNG + AVATAR TỰ NHIÊN
   - Chữ bo tròn CoverDisplay (PoetsenOne-Vi) thuần phẳng, KHÔNG viền stroke
   - Bảng 8 màu nền tươi sáng đa dạng theo chủ đề và loại thẻ
   - Hình minh họa 2D phẳng hoàn toàn KHÔNG viền bo
   - Chọn lọc nhân vật Avatar Studio xuất hiện tự nhiên ở các thẻ phù hợp nội dung
     (ngồi thuyền, đứng cắm trại, ló đầu sau sách/cây/góc thẻ), giữ các thẻ còn
     lại thoáng sạch sẽ với minh họa thuần túy
   ========================================================================== */

(function () {
  "use strict";

  const FONT_STACK = "'CoverDisplay', 'Baloo 2', ui-rounded, sans-serif";

  const PALETTES = {
    sky: { key: "sky", bg: "#0CA8EE", title: "#FFE938", sub: "#FFFFFF", fold: "#95EAFE", ink: "#005EB8" },
    azure: { key: "azure", bg: "#2188F6", title: "#FFE938", sub: "#FFFFFF", fold: "#A8D5FF", ink: "#1254B5" },
    leaf: { key: "leaf", bg: "#42AE32", title: "#FFE938", sub: "#FFFFFF", fold: "#B3EEAA", ink: "#1E7416" },
    coral: { key: "coral", bg: "#F05C7A", title: "#FFE938", sub: "#FFFFFF", fold: "#FFC2CE", ink: "#B62448" },
    indigo: { key: "indigo", bg: "#5B6BF7", title: "#FFE938", sub: "#FFFFFF", fold: "#C5CCFF", ink: "#2C39B8" },
    teal: { key: "teal", bg: "#10AB93", title: "#FFE938", sub: "#FFFFFF", fold: "#9FF0E2", ink: "#086E5E" },
    violet: { key: "violet", bg: "#875AF2", title: "#FFE938", sub: "#FFFFFF", fold: "#D6C4FF", ink: "#5228B8" },
    tangerine: { key: "tangerine", bg: "#F2742B", title: "#FFFFFF", sub: "#FFF4CC", fold: "#FFD0B0", ink: "#B84209" }
  };

  const PALETTE_ORDER = ["azure", "leaf", "coral", "indigo", "teal", "violet", "tangerine", "sky"];

  const THEME_TO_PALETTE = {
    space: "sky",
    cloud: "azure",
    camp: "leaf",
    owl: "coral",
    star: "indigo",
    frog: "teal",
    harvest: "tangerine",
    bee: "tangerine"
  };

  const AVATAR_POOL = [
    "dino",
    "fox",
    "puppy",
    "cat-brown",
    "cat",
    "husky",
    "poodle",
    "spaniel",
    "bear",
    "panda",
    "bunny",
    "fluffy-bunny",
    "cow",
    "calf"
  ];

  const CONFLICTING_SPECIES_BY_PALETTE = {
    leaf: ["dino"],
    teal: ["dino", "bunny"],
    sky: ["bunny"],
    azure: ["bunny"],
    coral: ["bear"],
    tangerine: ["fox", "poodle", "spaniel", "calf"],
    violet: ["fluffy-bunny"],
    indigo: ["fluffy-bunny"]
  };

  const TOPIC_DEFAULT_SPECIES = {
    numline: "dino",
    "sailboat-math": "fox",
    "camp-compare": "puppy",
    "kitchen-add": "squirrel",
    "abacus-100": "husky",
    "harvest-calc": "dino",
    "frog-jump": "frog",
    "star-table": "hedgehog",
    geometry: "cat-brown",
    measure: "pelican",
    "clock-time": "fluffy-bunny",
    "owl-books": "owl",
    "tv-school": "cat",
    "tv-kite": "spaniel",
    "tv-story": "calf",
    "dd-heart": "owl",
    "tnxh-safety": "bee",
    "tnxh-plant": "bunny",
    "an-music": "cat-brown",
    "ta-food": "panda",
    "ta-play": "poodle",
    "ta-phonics": "dino"
  };

  const STORY_PALETTE_FIX = {
    frog: { bad: ["leaf", "teal"], fix: "azure" },
    pelican: { bad: ["sky", "azure", "teal"], fix: "violet" },
    pig: { bad: ["coral", "tangerine"], fix: "teal" },
    crane: { bad: ["coral", "tangerine"], fix: "azure" },
    flamingo: { bad: ["coral", "tangerine"], fix: "azure" },
    owl: { bad: ["tangerine"], fix: "indigo" },
    turtle: { bad: ["leaf", "teal", "tangerine"], fix: "azure" },
    squirrel: { bad: ["tangerine"], fix: "teal" },
    bee: { bad: ["tangerine"], fix: "sky" },
    hedgehog: { bad: ["tangerine"], fix: "indigo" },
    bear: { bad: ["coral"], fix: "violet" }
  };

  const CHARACTER_SLIDE_TOPICS = {
    "sailboat-math": true,
    "camp-compare": true,
    "owl-books": true,
    "frog-jump": true,
    "kitchen-add": true,
    "tnxh-plant": true,
    "tv-kite": true
  };

  const STORY_CHARACTER_RE =
    /bồ nông|ỉn|hạc|rùa|nghé|gấu mật|ong bi|cú bông|nhím|ếch|sóc|cú sách|đốm|thuyền mây|mèo|bê vàng|gọi bạn|tớ nhớ cậu|thả diều|yêu quý bạn bè|cảm xúc|kitten|pet|zoo|fox/i;

  const SUBJECT_LABELS = {
    toan: "Toán 2",
    tv: "Tiếng Việt 2",
    dd: "Đạo đức 2",
    tnxh: "Tự nhiên & Xã hội 2",
    an: "Âm nhạc 2",
    ta: "English 2",
    tin: "Tin học"
  };

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function hashSeed(str) {
    const s = String(str || "");
    let h = 2166136261;
    for (let i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function detectStorySpecies(text) {
    const hay = String(text || "").toLowerCase();
    if (hay.includes("bồ nông")) return "pelican";
    if (hay.includes("nhím")) return "hedgehog";
    if (hay.includes("ỉn") || hay.includes("heo")) return "pig";
    if (hay.includes("hạc")) return "crane";
    if (hay.includes("ếch")) return "frog";
    if (hay.includes("sóc")) return "squirrel";
    if (hay.includes("cú sách") || hay.includes("cú bông") || hay.includes("cú ")) return "owl";
    if (hay.includes("rùa")) return "turtle";
    if (hay.includes("ong bi") || hay.includes("ong ")) return "bee";
    if (hay.includes("đốm") || hay.includes("cắm trại")) return "puppy";
    if (hay.includes("nghé") || hay.includes("bê vàng") || hay.includes("trâu")) return "calf";
    if (hay.includes("gấu trúc")) return "panda";
    if (hay.includes("gấu mật") || hay.includes("gấu ")) return "bear";
    if (hay.includes("mèo") || hay.includes("kitten")) return "cat-brown";
    if (hay.includes("thuyền mây") || hay.includes("cáo") || /\bfox\b/.test(hay)) return "fox";
    if (hay.includes("bò sữa")) return "cow";
    if (hay.includes("thỏ ")) return "bunny";
    if (hay.includes("khủng long")) return "dino";
    return "";
  }

  function resolvePaletteKey(kind, theme, subject, seed) {
    const cleanSeed = String(seed || subject || kind || "tn");
    let slideKey =
      theme && THEME_TO_PALETTE[theme]
        ? THEME_TO_PALETTE[theme]
        : PALETTE_ORDER[hashSeed(`${cleanSeed}:${subject || ""}`) % PALETTE_ORDER.length];

    if (kind === "slide") {
      const sp = detectStorySpecies(cleanSeed);
      const fixRule = sp && STORY_PALETTE_FIX[sp];
      if (fixRule && fixRule.bad.indexOf(slideKey) !== -1) {
        slideKey = fixRule.fix;
      }
      return slideKey;
    }

    if (kind === "quiz") {
      if (/tia số|liền trước/i.test(cleanSeed)) {
        return "violet";
      }
      let idx = (hashSeed(cleanSeed) + 3) % PALETTE_ORDER.length;
      if (PALETTE_ORDER[idx] === slideKey) {
        idx = (idx + 1) % PALETTE_ORDER.length;
      }
      return PALETTE_ORDER[idx];
    }

    if (kind === "interactive") {
      let idx = (hashSeed(cleanSeed) + 5) % PALETTE_ORDER.length;
      if (PALETTE_ORDER[idx] === slideKey) {
        idx = (idx + 2) % PALETTE_ORDER.length;
      }
      return PALETTE_ORDER[idx];
    }

    return slideKey;
  }

  function resolvePalette(kind, theme, subject, seed) {
    const key = resolvePaletteKey(kind, theme, subject, seed);
    return PALETTES[key] || PALETTES.azure;
  }

  function getCoverBg(kind, theme, subject, seed) {
    return resolvePalette(kind, theme, subject, seed).bg;
  }

  function capFirst(str) {
    const s = String(str || "").trim();
    if (!s) return "";
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function cleanSubPrefix(str) {
    return String(str || "")
      .replace(/^(Bài\s+\d+\s*:\s*|Unit\s+\d+\s+[^:]*:\s*|Bài tập\s*:\s*|Practice\s*:\s*|Luyện tập\s*:\s*)/i, "")
      .replace(/\s*\(Bản\s*\d+\)\s*$/i, "")
      .trim();
  }

  function cleanRawTitle(str) {
    const s = String(str || "").trim();
    if (!s || s.endsWith("…") || s.endsWith("...")) return "";
    return s;
  }

  function isGenericTitle(str) {
    return /^(Bài giảng tương tác|Bộ câu hỏi luyện tập|Bài tập luyện tập|Luyện tập|Hoạt động tương tác)(\s*\(Bản\s*\d+\))?$/i.test(
      String(str || "").trim()
    );
  }

  function wrapLines(text, maxChars, maxLines) {
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) return [];
    const words = clean.split(" ");
    const lines = [];
    let cur = "";
    for (let i = 0; i < words.length; i += 1) {
      let w = words[i];
      if (!cur) {
        if (w.length > maxChars + 2) {
          w = `${w.slice(0, maxChars - 1)}…`;
        }
        cur = w;
      } else if (`${cur} ${w}`.length <= maxChars) {
        cur = `${cur} ${w}`;
      } else {
        lines.push(cur);
        cur = w;
        if (lines.length === maxLines) {
          const prev = lines[maxLines - 1];
          lines[maxLines - 1] =
            prev.length >= maxChars ? `${prev.slice(0, maxChars - 1)}…` : `${prev}…`;
          return lines;
        }
      }
    }
    if (cur) {
      if (lines.length < maxLines) {
        lines.push(cur);
      } else if (lines.length > 0) {
        const last = lines[lines.length - 1];
        lines[lines.length - 1] =
          last.length >= maxChars ? `${last.slice(0, maxChars - 1)}…` : `${last}…`;
      }
    }
    return lines;
  }

  function splitByDash(text) {
    if (text.includes(" – ")) {
      const parts = text.split(" – ");
      return [parts[0].trim(), capFirst(parts.slice(1).join(" – ").trim())];
    }
    if (text.includes(" - ")) {
      const parts = text.split(" - ");
      return [parts[0].trim(), capFirst(parts.slice(1).join(" - ").trim())];
    }
    return [text, ""];
  }

  function parseCardCopy(opts) {
    const kind = opts.kind || "slide";
    const fullTitle = String(opts.title || "").trim();
    const usableCardTitle = cleanRawTitle(opts.cardTitle);
    const lessonTitle = String(opts.lessonTitle || "").trim();
    const subjLabel = opts.subjectLabel || SUBJECT_LABELS[opts.subject] || "Học liệu Trường Nhà";

    if (kind === "quiz") {
      const candidate =
        (lessonTitle && !isGenericTitle(lessonTitle) && lessonTitle) ||
        cleanSubPrefix(fullTitle) ||
        subjLabel;
      const cleanQuizSub = candidate.replace(/^Tia số\.\s+/i, "").trim();
      return {
        headlineLines: ["Bộ câu hỏi", "luyện tập"],
        subText: capFirst(cleanQuizSub || candidate)
      };
    }

    if (kind === "interactive") {
      const candidate =
        (lessonTitle && !isGenericTitle(lessonTitle) && lessonTitle) ||
        cleanSubPrefix(fullTitle) ||
        subjLabel;
      return {
        headlineLines: ["Hoạt động", "tương tác"],
        subText: capFirst(candidate)
      };
    }

    const tiaMatch = fullTitle.match(/^Tia số\s+trên\s+(.+)/i);
    if (tiaMatch) {
      return {
        headlineLines: ["Tia số"],
        subText: `Trên ${tiaMatch[1].trim()}`
      };
    }

    let headline = "";
    let subtitle = "";

    const colonIdx = fullTitle.indexOf(":");
    if (colonIdx > 0) {
      const before = fullTitle.slice(0, colonIdx).trim();
      const after = fullTitle.slice(colonIdx + 1).trim();
      if (/^(Unit|Bài|Chủ đề)\b/i.test(before)) {
        const dashed = splitByDash(after);
        headline = dashed[0] || after || before;
        subtitle = dashed[1] || before;
      } else {
        headline = before;
        subtitle = capFirst(after);
      }
    } else {
      const dashed = splitByDash(fullTitle);
      headline = dashed[0];
      subtitle = dashed[1];
    }

    if (usableCardTitle && !isGenericTitle(usableCardTitle) && !usableCardTitle.includes(" – ") && !usableCardTitle.includes(" - ")) {
      if (!headline || headline.length > 26) {
        headline = usableCardTitle;
      }
    }

    if (!headline || isGenericTitle(headline)) {
      headline = (lessonTitle && !isGenericTitle(lessonTitle) && lessonTitle) || subjLabel;
    }

    if (isGenericTitle(subtitle) || /^Bài tập luyện tập/i.test(subtitle)) {
      subtitle = lessonTitle && lessonTitle.toLowerCase() !== headline.toLowerCase() ? lessonTitle : subjLabel;
    }

    if (!subtitle) {
      subtitle = lessonTitle && lessonTitle.toLowerCase() !== headline.toLowerCase() ? lessonTitle : subjLabel;
    }
    if (subtitle.toLowerCase() === headline.toLowerCase()) {
      subtitle = subjLabel;
    }

    headline = headline.replace(/\s*\(Bản\s*\d+\)\s*$/i, "").trim();

    let hLines;
    if (headline.length <= 8) {
      hLines = [headline];
    } else {
      hLines = wrapLines(headline, 14, 2);
    }

    return {
      headlineLines: hLines,
      subText: capFirst(subtitle)
    };
  }

  function detectTopic(opts) {
    const hay = `${opts.title || ""} ${opts.cardTitle || ""} ${opts.lessonTitle || ""} ${opts.question || ""}`.toLowerCase();
    const subject = opts.subject || "";
    const theme = opts.theme || "";

    if (hay.includes("tia số") || hay.includes("liền trước") || hay.includes("liền sau") || hay.includes("dãy số")) {
      return "numline";
    }
    if (hay.includes("căn bếp") || hay.includes("sóc dẻ") || hay.includes("thêm, bớt") || hay.includes("thêm một số") || hay.includes("bớt một số")) {
      return "kitchen-add";
    }
    if (hay.includes("thuyền mây") || hay.includes("thành phần") || hay.includes("số hạng") || hay.includes("tổng") || hay.includes("số bị trừ") || hay.includes("hiệu")) {
      return "sailboat-math";
    }
    if (hay.includes("cắm trại") || hay.includes("hơn, kém") || hay.includes("nhiều hơn") || hay.includes("ít hơn")) {
      return "camp-compare";
    }
    if (hay.includes("bảng sao") || hay.includes("nhím su") || hay.includes("bảng cộng") || hay.includes("bảng trừ") || hay.includes("bảng nhân") || hay.includes("bảng chia") || hay.includes("phép nhân") || hay.includes("phép chia")) {
      return "star-table";
    }
    if (hay.includes("ếch") || hay.includes("qua 10") || hay.includes("phạm vi 20")) {
      return "frog-jump";
    }
    if (hay.includes("mùa gặt") || hay.includes("cộng, trừ") || hay.includes("phạm vi 100") || hay.includes("phạm vi 1000") || hay.includes("có nhớ") || hay.includes("không nhớ")) {
      return "harvest-calc";
    }
    if (hay.includes("đến 100") || hay.includes("chục") || hay.includes("đơn vị") || hay.includes("ước lượng") || (subject === "toan" && theme === "bee")) {
      return "abacus-100";
    }
    if (hay.includes("hình ") || hay.includes("tứ giác") || hay.includes("tam giác") || hay.includes("đường ") || hay.includes("khối ") || hay.includes("điểm") || hay.includes("đoạn thẳng")) {
      return "geometry";
    }
    if (hay.includes("ki-lô-gam") || hay.includes(" kg") || hay.includes(" lít") || hay.includes("xăng-ti-mét") || hay.includes("đề-xi-mét") || hay.includes(" mét") || hay.includes("độ dài") || hay.includes("nặng")) {
      return "measure";
    }
    if (hay.includes("giờ") || hay.includes("phút") || hay.includes("lịch") || hay.includes("đồng hồ") || hay.includes("ngày, tháng") || hay.includes("thời gian")) {
      return "clock-time";
    }
    if (hay.includes("cú sách") || hay.includes("luyện tập chung") || hay.includes("ôn tập chung")) {
      return "owl-books";
    }

    if (subject === "ta") {
      if (/(pizza|pasta|popcorn|bakery|cake|yummy|bread|food|fruit|juice|milk)/.test(hay)) {
        return "ta-food";
      }
      if (/(kite|bike|kitten|park|toy|play|ball|pet|cat|dog|zoo)/.test(hay)) {
        return "ta-play";
      }
      return "ta-phonics";
    }

    if (subject === "tv") {
      if (hay.includes("trường") || hay.includes("lớp") || hay.includes("chữ hoa") || hay.includes("viết chữ") || hay.includes("chữ a") || hay.includes("chữ cái")) {
        return "tv-school";
      }
      if (hay.includes("diều") || hay.includes("mây") || hay.includes("biển") || hay.includes("gió")) {
        return "tv-kite";
      }
      return "tv-story";
    }

    if (subject === "dd") return "dd-heart";
    if (subject === "tnxh") {
      if (hay.includes("an toàn") || hay.includes("giao thông") || hay.includes("vệ sinh") || hay.includes("trường")) {
        return "tnxh-safety";
      }
      return "tnxh-plant";
    }
    if (subject === "an") return "an-music";

    return "owl-books";
  }

  function extractTargetLetter(opts) {
    const text = `${opts.title || ""} ${opts.lessonTitle || ""}`;
    const mVi = text.match(/chữ\s+(?:hoa\s+)?([A-ZĂÂĐÊÔƠƯ]{1,2})\b/i);
    if (mVi) return mVi[1].toUpperCase();
    const mEn = text.match(/\b([A-Z]{1}[a-z]?)\b(?=\s*$|\s*[:,-])/);
    if (mEn && !/^(Unit|Bai)$/i.test(mEn[1])) return mEn[1];
    const mCap = text.match(/\bwith\s+([A-Z])\b/i);
    if (mCap) return `${mCap[1].toUpperCase()}${mCap[1].toLowerCase()}`;
    return null;
  }

  /* ------------------------------------------------------------------------
     CHỌN LỌC & NHÚNG AVATAR TỰ NHIÊN THEO NGỮ CẢNH BÀI HỌC
     ------------------------------------------------------------------------ */
  function shouldShowMascot(topic, opts, kind, subLinesCount) {
    const hay = `${opts.title || ""} ${opts.cardTitle || ""} ${opts.lessonTitle || ""}`;
    const hasStoryCue = STORY_CHARACTER_RE.test(hay);

    if (kind === "slide") {
      return Boolean(CHARACTER_SLIDE_TOPICS[topic] || hasStoryCue);
    }

    if (subLinesCount !== 1) return false;
    if (topic === "numline") return false;
    if (CHARACTER_SLIDE_TOPICS[topic] || hasStoryCue) return false;

    const seed = String(opts.title || opts.lessonTitle || opts.subject || "tn");
    return topic === "abacus-100" || hashSeed(seed) % 4 === 0;
  }

  function pickMascotSpecies(topic, opts, palKey, kind) {
    const conflicts = CONFLICTING_SPECIES_BY_PALETTE[palKey] || [];
    const hay = `${opts.title || ""} ${opts.cardTitle || ""} ${opts.lessonTitle || ""}`;
    const seedStr = String(opts.title || opts.lessonTitle || opts.subject || "tn");

    let preferred = "";
    if (kind === "slide") {
      preferred =
        detectStorySpecies(hay) ||
        TOPIC_DEFAULT_SPECIES[topic] ||
        AVATAR_POOL[hashSeed(seedStr) % AVATAR_POOL.length];
      if (detectStorySpecies(hay)) {
        return preferred;
      }
    } else {
      const offset = kind === "quiz" ? 4 : 7;
      preferred = AVATAR_POOL[(hashSeed(seedStr) + offset) % AVATAR_POOL.length];
    }

    if (conflicts.indexOf(preferred) === -1) {
      return preferred;
    }

    const startIdx = Math.max(0, AVATAR_POOL.indexOf(preferred));
    for (let step = 1; step <= AVATAR_POOL.length; step += 1) {
      const candidate = AVATAR_POOL[(startIdx + step) % AVATAR_POOL.length];
      if (conflicts.indexOf(candidate) === -1) {
        return candidate;
      }
    }
    return "panda";
  }

  function renderAvatarMascot(species, x, y, size, rotateDeg) {
    let rawSvg = "";
    if (window.TruongNhaStoryMascots && window.TruongNhaStoryMascots.hasMascot(species)) {
      rawSvg = window.TruongNhaStoryMascots.renderMascotSvg(species);
    } else if (window.TruongNhaAvatar && typeof window.TruongNhaAvatar.renderAvatarSvg === "function") {
      rawSvg = window.TruongNhaAvatar.renderAvatarSvg(
        {
          species: species || "dino",
          color: "native",
          expression: "cute",
          hat: "none",
          glasses: "none",
          outfit: "none",
          bg: "sky"
        },
        {
          transparentBg: true,
          viewBox: "0 0 240 240"
        }
      );
    }
    if (!rawSvg) return "";
    const sized = rawSvg.replace(
      /<svg\b/,
      `<svg x="${x}" y="${y}" width="${size}" height="${size}" overflow="hidden"`
    );
    if (rotateDeg) {
      const cx = Math.round((x + size / 2) * 10) / 10;
      const cy = Math.round((y + size / 2) * 10) / 10;
      return `<g transform="rotate(${rotateDeg} ${cx} ${cy})">${sized}</g>`;
    }
    return sized;
  }

  function renderCornerPeekMascot(species, corner) {
    if (corner === "bottom-left") {
      return renderAvatarMascot(species, 20, 268, 128, 12);
    }
    return renderAvatarMascot(species, 508, 258, 134, -14);
  }

  /* ------------------------------------------------------------------------
     BÚT CHÌ 2D PHẲNG KHÔNG VIỀN
     ------------------------------------------------------------------------ */
  function renderQuizPencil(tx, ty, rot) {
    const x = tx ?? 566;
    const y = ty ?? 234;
    const r = rot ?? 24;
    return `
      <g transform="translate(${x} ${y}) rotate(${r})">
        <path d="M -14 -54 Q -14 -67 0 -67 Q 14 -67 14 -54 V -44 H -14 Z" fill="#FD7EA3"/>
        <rect x="-8" y="-61" width="10" height="4" rx="2" fill="#FFC2D4"/>
        <rect x="-14" y="-44" width="28" height="10" fill="#D6ECFF"/>
        <rect x="0" y="-44" width="14" height="10" fill="#A8D8FF"/>
        <rect x="-14" y="-34" width="28" height="70" fill="#FEE910"/>
        <rect x="2" y="-34" width="12" height="70" fill="#F7C600"/>
        <rect x="-10" y="-34" width="5" height="70" fill="#FFF59D"/>
        <path d="M -14 36 Q -7 41 0 36 Q 7 41 14 36 L 0 68 Z" fill="#FFE3B5"/>
        <polygon points="-6.5,53 6.5,53 0,68" fill="#1E3A8A"/>
      </g>
    `;
  }

  /* ------------------------------------------------------------------------
     NỘI DUNG PHIẾU BÀI TẬP — HÌNH PHẲNG KHÔNG VIỀN (VỪA KHUNG 196×238)
     ------------------------------------------------------------------------ */
  function renderQuizPageContent(topic, letter, pal) {
    const ink = pal.ink;
    const softBar = pal.fold;

    if (topic === "numline" || topic === "abacus-100") {
      const a = topic === "abacus-100" ? "20" : "3";
      const b = topic === "abacus-100" ? "40" : "5";
      const c = topic === "abacus-100" ? "60" : "6";
      return `
        <g font-family="${FONT_STACK}" font-size="27" font-weight="700" fill="${ink}">
          <rect x="24" y="55" width="134" height="5" rx="2.5" fill="${ink}"/>
          <polygon points="154,48 168,57.5 154,67" fill="${ink}"/>
          <rect x="45.5" y="49" width="5" height="17" rx="2.5" fill="${ink}"/>
          <rect x="91.5" y="49" width="5" height="17" rx="2.5" fill="${ink}"/>
          <rect x="137.5" y="49" width="5" height="17" rx="2.5" fill="${ink}"/>
          <text x="48" y="103" text-anchor="middle">${a}</text>
          <rect x="74" y="74" width="40" height="38" rx="9" fill="#FFF1A8"/>
          <text x="140" y="103" text-anchor="middle">${b}</text>

          <rect x="24" y="139" width="134" height="5" rx="2.5" fill="${ink}"/>
          <polygon points="154,132 168,141.5 154,151" fill="${ink}"/>
          <rect x="45.5" y="133" width="5" height="17" rx="2.5" fill="${ink}"/>
          <rect x="91.5" y="133" width="5" height="17" rx="2.5" fill="${ink}"/>
          <rect x="137.5" y="133" width="5" height="17" rx="2.5" fill="${ink}"/>
          <rect x="28" y="158" width="40" height="38" rx="9" fill="#FFF1A8"/>
          <text x="94" y="187" text-anchor="middle">${c}</text>
          <rect x="120" y="158" width="40" height="38" rx="9" fill="#FFF1A8"/>
        </g>
      `;
    }

    if (topic === "camp-compare") {
      return `
        <g font-family="${FONT_STACK}" font-weight="700">
          <rect x="24" y="54" width="128" height="26" rx="13" fill="${ink}"/>
          <text x="88" y="74" text-anchor="middle" font-size="18" fill="#FFFFFF">7</text>
          <rect x="24" y="92" width="76" height="26" rx="13" fill="#FD7EA3"/>
          <text x="62" y="112" text-anchor="middle" font-size="18" fill="#FFFFFF">4</text>
          <rect x="108" y="102" width="14" height="5" rx="2.5" fill="${ink}"/>
          <rect x="128" y="102" width="14" height="5" rx="2.5" fill="${ink}"/>

          <text x="24" y="178" font-size="30" fill="${ink}">7 − 4 =</text>
          <rect x="122" y="148" width="42" height="40" rx="10" fill="#FFF1A8"/>
        </g>
      `;
    }

    if (topic === "sailboat-math" || topic === "harvest-calc" || topic === "frog-jump" || topic === "kitchen-add" || topic === "star-table") {
      const topLeft =
        topic === "frog-jump"
          ? "8 + 5"
          : topic === "star-table"
            ? "9 + 4"
            : topic === "kitchen-add"
              ? "12 + 6"
              : topic === "harvest-calc"
                ? "42 + 15"
                : "24 +";
      const useBotBoxFirst = topic === "sailboat-math";
      return `
        <g font-family="${FONT_STACK}" font-size="28" font-weight="700" fill="${ink}">
          <text x="24" y="94">${topLeft}${useBotBoxFirst ? "" : " ="}</text>
          <rect x="122" y="64" width="42" height="40" rx="10" fill="#FFF1A8"/>
          ${
            useBotBoxFirst
              ? `
                <rect x="24" y="140" width="42" height="40" rx="10" fill="#FFF1A8"/>
                <text x="76" y="170">= 39</text>
              `
              : `
                <text x="24" y="170">${topic === "star-table" ? "13 −" : "18 −"}</text>
                <rect x="94" y="140" width="42" height="40" rx="10" fill="#FFF1A8"/>
                <text x="142" y="170">?</text>
              `
          }
        </g>
      `;
    }

    if (topic === "geometry") {
      return `
        <g font-family="${FONT_STACK}" font-size="28" font-weight="700" fill="${ink}">
          <polygon points="56,50 86,102 26,102" fill="#0CA8EE"/>
          <circle cx="132" cy="76" r="25" fill="#FD7EA3"/>
          <rect x="30" y="132" width="48" height="48" rx="10" fill="#2ED16F"/>
          <rect x="106" y="132" width="48" height="48" rx="11" fill="#FFF1A8"/>
          <text x="130" y="166" text-anchor="middle">?</text>
        </g>
      `;
    }

    if (topic === "clock-time" || topic === "measure") {
      return `
        <g font-family="${FONT_STACK}" font-size="28" font-weight="700" fill="${ink}">
          <circle cx="96" cy="78" r="36" fill="${ink}"/>
          <circle cx="96" cy="78" r="30" fill="#E0F4FF"/>
          <rect x="93.5" y="54" width="5" height="26" rx="2.5" fill="#FF4941"/>
          <rect x="94" y="76" width="22" height="5" rx="2.5" transform="rotate(24 96 78)" fill="#FF4941"/>
          <circle cx="96" cy="78" r="5" fill="${ink}"/>
          <rect x="30" y="138" width="48" height="42" rx="10" fill="#FFF1A8"/>
          <text x="96" y="168" text-anchor="middle">:</text>
          <rect x="114" y="138" width="48" height="42" rx="10" fill="#FFF1A8"/>
        </g>
      `;
    }

    if (topic === "an-music") {
      return `
        <g>
          <rect x="24" y="62" width="140" height="3.5" rx="1.75" fill="${softBar}"/>
          <rect x="24" y="82" width="140" height="3.5" rx="1.75" fill="${softBar}"/>
          <rect x="24" y="102" width="140" height="3.5" rx="1.75" fill="${softBar}"/>
          <rect x="60" y="48" width="5.5" height="52" rx="2.75" fill="${ink}"/>
          <rect x="104" y="40" width="5.5" height="52" rx="2.75" fill="${ink}"/>
          <polygon points="60,48 109.5,40 109.5,48 60,56" fill="${ink}"/>
          <circle cx="54" cy="100" r="11" fill="${ink}"/>
          <circle cx="98" cy="92" r="11" fill="${ink}"/>
          <rect x="143" y="42" width="5" height="38" rx="2.5" fill="#FD7EA3"/>
          <polygon points="143,42 162,50 159,56 143,49" fill="#FD7EA3"/>
          <circle cx="137" cy="80" r="10" fill="#FD7EA3"/>
          <rect x="28" y="136" width="136" height="44" rx="12" fill="#FFF1A8"/>
          <rect x="44" y="153" width="66" height="10" rx="5" fill="#FFFFFF"/>
          <circle cx="134" cy="158" r="12" fill="#2ED16F"/>
          <polygon points="128,158 131,155 133.5,157.5 140,151 142.5,153.5 133.5,162.5" fill="#FFFFFF"/>
        </g>
      `;
    }

    if (topic.startsWith("tv-") || topic.startsWith("ta-")) {
      const chA = letter || (topic.startsWith("ta-") ? "Aa" : "A");
      return `
        <g font-family="${FONT_STACK}" font-weight="700">
          <rect x="24" y="54" width="52" height="52" rx="12" fill="${softBar}" opacity="0.6"/>
          <text x="50" y="90" text-anchor="middle" font-size="28" fill="${ink}">${esc(chA)}</text>
          <rect x="86" y="54" width="52" height="52" rx="12" fill="#FFF1A8"/>
          <text x="112" y="90" text-anchor="middle" font-size="28" fill="${ink}">?</text>
          <circle cx="156" cy="80" r="13" fill="#2ED16F"/>
          <polygon points="150,80 152.5,77.5 155,80 161.5,73.5 164,76 155,85" fill="#FFFFFF"/>
          <rect x="24" y="130" width="140" height="14" rx="7" fill="${softBar}"/>
          <rect x="24" y="156" width="112" height="14" rx="7" fill="#CBD5E1"/>
          <rect x="24" y="182" width="124" height="14" rx="7" fill="#E2E8F0"/>
        </g>
      `;
    }

    return `
      <g>
        <circle cx="44" cy="70" r="14" fill="#2ED16F"/>
        <polygon points="38,70 40.5,67.5 43,70 49.5,63.5 52,66 43,75" fill="#FFFFFF"/>
        <rect x="70" y="63" width="94" height="14" rx="7" fill="${ink}" opacity="0.24"/>
        <rect x="28" y="106" width="32" height="32" rx="9" fill="#FFF1A8"/>
        <rect x="70" y="115" width="84" height="14" rx="7" fill="${softBar}"/>
        <rect x="28" y="158" width="32" height="32" rx="9" fill="#E2E8F0"/>
        <rect x="70" y="167" width="96" height="14" rx="7" fill="#CBD5E1"/>
      </g>
    `;
  }

  function renderQuizWorksheetArt(topic, letter, pal, mascot, showMascot) {
    return `
      <g>
        <g transform="translate(384 58) rotate(4)">
          <path d="M 0 20 Q 0 0 20 0 H 162 L 196 34 V 218 Q 196 238 176 238 H 20 Q 0 238 0 218 Z" fill="#FFFFFF"/>
          <path d="M 162 0 V 22 Q 162 34 174 34 H 196 Z" fill="${pal.fold}"/>
          ${renderQuizPageContent(topic, letter, pal)}
        </g>
        ${renderQuizPencil(566, 234, 24)}
        ${showMascot ? renderCornerPeekMascot(mascot, "bottom-left") : ""}
      </g>
    `;
  }

  function renderInteractiveArt(topic, letter, pal, mascot, showMascot) {
    return `
      <g>
        <g transform="translate(384 60) rotate(4)">
          <rect x="0" y="0" width="196" height="234" rx="22" fill="#FFFFFF"/>
          <path d="M 0 22 Q 0 0 22 0 H 174 Q 196 0 196 22 V 34 H 0 Z" fill="${pal.fold}"/>
          <circle cx="24" cy="17" r="5.5" fill="#FF4941"/>
          <circle cx="42" cy="17" r="5.5" fill="#FEE910"/>
          <circle cx="60" cy="17" r="5.5" fill="#2ED16F"/>
          <g transform="translate(0 18)">
            ${renderQuizPageContent(topic, letter, pal)}
          </g>
        </g>
        <g transform="translate(564 246)">
          <circle cx="0" cy="0" r="28" fill="#FFFFFF" opacity="0.32"/>
          <polygon points="0,-22 6.5,-7.5 22,-5.5 10,5.5 13.5,21 0,13 -13.5,21 -10,5.5 -22,-5.5 -6.5,-7.5" fill="#FEE910"/>
        </g>
        ${showMascot ? renderCornerPeekMascot(mascot, "bottom-left") : ""}
      </g>
    `;
  }

  /* ------------------------------------------------------------------------
     MINH HỌA BÀI GIẢNG 2D PHẲNG KHÔNG VIỀN + NHÂN VẬT TƯƠNG TÁC TỰ NHIÊN
     ------------------------------------------------------------------------ */
  function renderSlideArt(topic, letter, pal, mascot, showMascot, subLinesCount, measureUnit, isMinusTable) {
    const ink = pal.ink;
    switch (topic) {
      case "numline":
        return `
          <g>
            <g transform="translate(548 112) rotate(36)">
              <path d="M -14 26 L -28 42 L -10 34 Z" fill="#FF4941"/>
              <path d="M 14 26 L 28 42 L 10 34 Z" fill="#FF4941"/>
              <path d="M -9 34 Q 0 58 9 34 Z" fill="#FF9B24"/>
              <path d="M -5 34 Q 0 49 5 34 Z" fill="#FEE910"/>
              <path d="M 0 -42 C 18 -18, 20 14, 15 32 H -15 C -20 14, -18 -18, 0 -42 Z" fill="#FFFFFF"/>
              <path d="M 0 -42 C 10 -24, 15 -10, 16 -2 H -16 C -15 -10, -10 -24, 0 -42 Z" fill="#FF4941"/>
              <circle cx="0" cy="10" r="12" fill="#FFFFFF"/>
              <circle cx="0" cy="10" r="9" fill="#5FD7F9"/>
              <circle cx="-3" cy="7" r="2.8" fill="#FFFFFF"/>
            </g>
            <rect x="350" y="229" width="254" height="6" rx="3" fill="#FFFFFF"/>
            <polygon points="601,222 615,232 601,242" fill="#FFFFFF"/>
            <rect x="371" y="221" width="6" height="22" rx="3" fill="#FFFFFF"/>
            <rect x="423" y="221" width="6" height="22" rx="3" fill="#FFFFFF"/>
            <rect x="475" y="221" width="6" height="22" rx="3" fill="#FFFFFF"/>
            <rect x="527" y="221" width="6" height="22" rx="3" fill="#FFFFFF"/>
            <rect x="579" y="221" width="6" height="22" rx="3" fill="#FFFFFF"/>
            <path d="M 426 210 Q 452 184 474 208" fill="none" stroke="#FEE910" stroke-width="5.5" stroke-linecap="round"/>
            <polygon points="476,202 478,214 466,211" fill="#FEE910"/>
            <path d="M 480 210 Q 506 184 528 208" fill="none" stroke="#FFA3CF" stroke-width="5.5" stroke-linecap="round"/>
            <polygon points="530,202 532,214 520,211" fill="#FFA3CF"/>
            <circle cx="426" cy="272" r="20" fill="#FEE910"/>
            <circle cx="478" cy="272" r="20" fill="#FFA3CF"/>
            <circle cx="530" cy="272" r="20" fill="#FEE910"/>
            <g font-family="${FONT_STACK}" font-size="25" font-weight="700" text-anchor="middle">
              <text x="374" y="281" fill="#FFFFFF">3</text>
              <text x="426" y="281" fill="${ink}">4</text>
              <text x="478" y="281" fill="${ink}">5</text>
              <text x="530" y="281" fill="${ink}">6</text>
              <text x="582" y="281" fill="#FFFFFF">7</text>
            </g>
          </g>
        `;

      case "sailboat-math":
        return `
          <g>
            <g transform="translate(494 128)">
              <circle cx="-54" cy="22" r="18" fill="#FFFFFF"/>
              <circle cx="-32" cy="14" r="24" fill="#FFFFFF"/>
              <circle cx="-10" cy="24" r="16" fill="#FFFFFF"/>
              <rect x="2" y="-68" width="6.5" height="92" rx="3.25" fill="${ink}"/>
              <path d="M 7 -62 C 46 -36, 58 2, 58 22 H 9 Z" fill="#FEE910"/>
              <path d="M 2 -52 C -28 -26, -40 0, -42 22 H 2 Z" fill="#FF4941"/>
              ${renderAvatarMascot(mascot, -56, -48, 108, -6)}
              <path d="M -60 22 H 64 C 58 46, 42 54, 22 54 H -22 C -42 54, -56 44, -60 22 Z" fill="#FF9B24"/>
              <circle cx="40" cy="36" r="20" fill="#FFFFFF"/>
              <circle cx="64" cy="30" r="24" fill="#FFFFFF"/>
              <circle cx="88" cy="38" r="17" fill="#FFFFFF"/>
            </g>
            <circle cx="386" cy="264" r="23" fill="#FEE910"/>
            <text x="386" y="273" text-anchor="middle" font-family="${FONT_STACK}" font-size="24" font-weight="700" fill="${ink}">24</text>
            <text x="424" y="274" text-anchor="middle" font-family="${FONT_STACK}" font-size="28" font-weight="700" fill="#FFFFFF">+</text>
            <circle cx="462" cy="264" r="23" fill="#FFA3CF"/>
            <text x="462" y="273" text-anchor="middle" font-family="${FONT_STACK}" font-size="24" font-weight="700" fill="${ink}">15</text>
            <rect x="494" y="261" width="28" height="6" rx="3" fill="#FFFFFF"/>
            <polygon points="517,254 530,264 517,274" fill="#FFFFFF"/>
            <circle cx="566" cy="264" r="25" fill="#FEE910"/>
            <text x="566" y="273" text-anchor="middle" font-family="${FONT_STACK}" font-size="25" font-weight="700" fill="${ink}">39</text>
          </g>
        `;

      case "camp-compare":
        return `
          <g>
            <ellipse cx="496" cy="174" rx="112" ry="13" fill="#2A8A1D" opacity="0.55"/>
            <g transform="translate(502 124)">
              <rect x="-78" y="34" width="9" height="18" rx="3" fill="#8A3B12"/>
              <polygon points="-73,-18 -100,36 -46,36" fill="#1E7416"/>
              <polygon points="-73,-34 -94,8 -52,8" fill="#86EFAC"/>
              <polygon points="34,-54 -28,50 96,50" fill="#FEE910"/>
              <polygon points="34,-54 65,50 96,50" fill="#FF9B24"/>
              <polygon points="34,-10 14,50 54,50" fill="${ink}"/>
              <path d="M 34 -54 L 50 -58 L 34 -64 Z" fill="#FF4941"/>
              <circle cx="34" cy="-54" r="4" fill="#FFFFFF"/>
            </g>
            ${renderAvatarMascot(mascot, 434, 88, 92, -4)}
            <rect x="378" y="226" width="142" height="24" rx="12" fill="#FEE910"/>
            <text x="536" y="246" font-family="${FONT_STACK}" font-size="24" font-weight="700" fill="#FFFFFF">7</text>
            <rect x="378" y="264" width="84" height="24" rx="12" fill="#FFA3CF"/>
            <rect x="472" y="273" width="38" height="6" rx="3" fill="#FFFFFF"/>
            <polygon points="507,267 519,276 507,285" fill="#FFFFFF"/>
            <circle cx="560" cy="276" r="20" fill="#FEE910"/>
            <text x="560" y="284" text-anchor="middle" font-family="${FONT_STACK}" font-size="20" font-weight="700" fill="${ink}">+3?</text>
          </g>
        `;

      case "kitchen-add":
        return `
          <g>
            <g transform="translate(492 114)">
              <path d="M -36 16 H 36 L 26 52 H -26 Z" fill="#FF9B24"/>
              <path d="M -38 14 C -42 -14, -18 -24, 0 -22 C 18 -24, 42 -14, 38 14 Z" fill="#FFFFFF"/>
              <path d="M -34 10 C -36 -8, -16 -16, 0 -14 C 16 -16, 36 -8, 34 10 Z" fill="#FFA3CF"/>
              <circle cx="0" cy="-26" r="10" fill="#FF4941"/>
              <circle cx="-3" cy="-29" r="3" fill="#FFFFFF"/>
            </g>
            <circle cx="384" cy="236" r="21" fill="#FEE910"/>
            <text x="384" y="244" text-anchor="middle" font-family="${FONT_STACK}" font-size="22" font-weight="700" fill="${ink}">12</text>
            <text x="419" y="245" text-anchor="middle" font-family="${FONT_STACK}" font-size="26" font-weight="700" fill="#FFFFFF">+</text>
            <circle cx="452" cy="236" r="21" fill="#FFA3CF"/>
            <text x="452" y="244" text-anchor="middle" font-family="${FONT_STACK}" font-size="22" font-weight="700" fill="${ink}">6</text>
            <rect x="480" y="233" width="20" height="6" rx="3" fill="#FFFFFF"/>
            <polygon points="496,227 507,236 496,245" fill="#FFFFFF"/>
            <circle cx="534" cy="236" r="22" fill="#FEE910"/>
            <text x="534" y="244" text-anchor="middle" font-family="${FONT_STACK}" font-size="22" font-weight="700" fill="${ink}">18</text>
            ${renderCornerPeekMascot(mascot, "bottom-right")}
          </g>
        `;

      case "abacus-100":
        return `
          <g>
            <rect x="372" y="102" width="66" height="68" rx="18" fill="#FFFFFF"/>
            <rect x="452" y="84" width="70" height="72" rx="18" fill="#FEE910"/>
            <rect x="536" y="102" width="72" height="68" rx="18" fill="#FFA3CF"/>
            <text x="405" y="148" text-anchor="middle" font-family="${FONT_STACK}" font-size="30" font-weight="700" fill="${ink}">25</text>
            <text x="487" y="132" text-anchor="middle" font-family="${FONT_STACK}" font-size="32" font-weight="700" fill="${ink}">50</text>
            <text x="572" y="148" text-anchor="middle" font-family="${FONT_STACK}" font-size="28" font-weight="700" fill="${ink}">100</text>
            <rect x="382" y="218" width="214" height="32" rx="16" fill="#FFFFFF" opacity="0.92"/>
            <circle cx="412" cy="234" r="10" fill="#FF4941"/>
            <circle cx="448" cy="234" r="10" fill="#0CA8EE"/>
            <circle cx="484" cy="234" r="10" fill="#2ED16F"/>
            <circle cx="520" cy="234" r="10" fill="#FEE910"/>
            <circle cx="556" cy="234" r="10" fill="#875AF2"/>
          </g>
        `;

      case "harvest-calc":
        return `
          <g>
            <g transform="translate(490 132)">
              <circle cx="-26" cy="-16" r="18" fill="#FF4941"/>
              <circle cx="2" cy="-22" r="20" fill="#FEE910"/>
              <circle cx="28" cy="-14" r="17" fill="#FFA3CF"/>
              <rect x="-54" y="-8" width="108" height="16" rx="8" fill="#FDBA74"/>
              <path d="M -46 8 H 46 L 34 44 H -34 Z" fill="#FFFFFF"/>
            </g>
            <circle cx="386" cy="264" r="22" fill="#FEE910"/>
            <text x="386" y="273" text-anchor="middle" font-family="${FONT_STACK}" font-size="22" font-weight="700" fill="${ink}">42</text>
            <text x="424" y="274" text-anchor="middle" font-family="${FONT_STACK}" font-size="28" font-weight="700" fill="#FFFFFF">+</text>
            <circle cx="462" cy="264" r="22" fill="#FFA3CF"/>
            <text x="462" y="273" text-anchor="middle" font-family="${FONT_STACK}" font-size="22" font-weight="700" fill="${ink}">15</text>
            <rect x="494" y="261" width="28" height="6" rx="3" fill="#FFFFFF"/>
            <polygon points="517,254 530,264 517,274" fill="#FFFFFF"/>
            <circle cx="566" cy="264" r="24" fill="#FEE910"/>
            <text x="566" y="273" text-anchor="middle" font-family="${FONT_STACK}" font-size="23" font-weight="700" fill="${ink}">57</text>
          </g>
        `;

      case "frog-jump":
        return `
          <g>
            ${renderAvatarMascot(mascot, 420, 56, 122, -10)}
            <rect x="358" y="239" width="240" height="6" rx="3" fill="#FFFFFF"/>
            <polygon points="594,232 607,242 594,252" fill="#FFFFFF"/>
            <path d="M 404 222 Q 442 190 478 220" fill="none" stroke="#FEE910" stroke-width="5.5" stroke-linecap="round"/>
            <polygon points="480,213 482,225 470,222" fill="#FEE910"/>
            <path d="M 484 222 Q 522 190 558 220" fill="none" stroke="#FFA3CF" stroke-width="5.5" stroke-linecap="round"/>
            <polygon points="560,213 562,225 550,222" fill="#FFA3CF"/>
            <circle cx="404" cy="276" r="21" fill="#FEE910"/>
            <circle cx="480" cy="276" r="21" fill="#FFA3CF"/>
            <circle cx="556" cy="276" r="21" fill="#FEE910"/>
            <g font-family="${FONT_STACK}" font-size="23" font-weight="700" text-anchor="middle" fill="${ink}">
              <text x="404" y="284">8</text>
              <text x="480" y="284">10</text>
              <text x="556" y="284">13</text>
            </g>
          </g>
        `;

      case "star-table":
        return `
          <g>
            ${showMascot && subLinesCount > 1 ? renderAvatarMascot(mascot, 376, 74, 110, -8) : ""}
            <g transform="translate(534 114) rotate(12)">
              <polygon points="0,-46 13,-16 46,-11 21,11 27,44 0,27 -27,44 -21,11 -46,-11 -13,-16" fill="#FEE910"/>
              <polygon points="0,-29 8,-9 29,-6 13,7 17,28 0,17 -17,28 -13,7 -29,-6 -8,-9" fill="#FFF3A1"/>
            </g>
            ${!showMascot || subLinesCount === 1 ? `<circle cx="426" cy="118" r="15" fill="#FFA3CF"/>` : ""}
            <circle cx="402" cy="260" r="25" fill="#FEE910"/>
            <text x="402" y="269" text-anchor="middle" font-family="${FONT_STACK}" font-size="${isMinusTable ? 20 : 22}" font-weight="700" fill="${ink}">${isMinusTable ? "13−4" : "9+4"}</text>
            <rect x="438" y="257" width="32" height="6" rx="3" fill="#FFFFFF"/>
            <polygon points="465,250 478,260 465,270" fill="#FFFFFF"/>
            <circle cx="516" cy="260" r="24" fill="#FFA3CF"/>
            <text x="516" y="269" text-anchor="middle" font-family="${FONT_STACK}" font-size="24" font-weight="700" fill="${ink}">${isMinusTable ? "9" : "13"}</text>
            <circle cx="574" cy="260" r="18" fill="#FFFFFF"/>
            <polygon points="566,260 569,257 572.5,260.5 581,252 584,255 572.5,266.5" fill="${ink}"/>
            ${showMascot && subLinesCount === 1 ? renderCornerPeekMascot(mascot, "bottom-left") : ""}
          </g>
        `;

      case "geometry":
        return `
          <g>
            <polygon points="444,82 496,174 392,174" fill="#FEE910"/>
            <circle cx="556" cy="130" r="40" fill="#FFA3CF"/>
            <rect x="388" y="206" width="76" height="76" rx="16" fill="#FFFFFF"/>
            <rect x="486" y="218" width="114" height="52" rx="14" fill="#FEE910"/>
            <rect x="506" y="218" width="5" height="18" rx="2.5" fill="${ink}"/>
            <rect x="528" y="218" width="5" height="13" rx="2.5" fill="${ink}"/>
            <rect x="550" y="218" width="5" height="18" rx="2.5" fill="${ink}"/>
            <rect x="572" y="218" width="5" height="13" rx="2.5" fill="${ink}"/>
          </g>
        `;

      case "measure":
        return `
          <g>
            <rect x="388" y="${showMascot ? 72 : 88}" width="194" height="44" rx="14" fill="#FEE910"/>
            <rect x="410" y="${showMascot ? 72 : 88}" width="5" height="17" rx="2.5" fill="${ink}"/>
            <rect x="434" y="${showMascot ? 72 : 88}" width="5" height="12" rx="2.5" fill="${ink}"/>
            <rect x="458" y="${showMascot ? 72 : 88}" width="5" height="17" rx="2.5" fill="${ink}"/>
            <rect x="482" y="${showMascot ? 72 : 88}" width="5" height="12" rx="2.5" fill="${ink}"/>
            <rect x="506" y="${showMascot ? 72 : 88}" width="5" height="17" rx="2.5" fill="${ink}"/>
            <rect x="530" y="${showMascot ? 72 : 88}" width="5" height="12" rx="2.5" fill="${ink}"/>
            <rect x="554" y="${showMascot ? 72 : 88}" width="5" height="17" rx="2.5" fill="${ink}"/>
            ${showMascot ? renderAvatarMascot(mascot, 368, 150, 120, -6) : ""}
            <rect x="${showMascot ? 478 : 424}" y="170" width="${showMascot ? 114 : 122}" height="110" rx="22" fill="#FFFFFF"/>
            <rect x="${showMascot ? 506 : 454}" y="152" width="58" height="22" rx="9" fill="#FFA3CF"/>
            <text x="${showMascot ? 535 : 485}" y="236" text-anchor="middle" font-family="${FONT_STACK}" font-size="31" font-weight="700" fill="${ink}">${esc(measureUnit || "1 kg")}</text>
          </g>
        `;

      case "clock-time":
        return `
          <g>
            ${showMascot ? renderAvatarMascot(mascot, 366, 134, 122, -6) : ""}
            <g transform="translate(${showMascot ? 518 : 486} 188) scale(${showMascot ? 0.84 : 1})">
              <circle cx="0" cy="0" r="82" fill="#FFFFFF"/>
              <circle cx="0" cy="0" r="66" fill="#E0F4FF"/>
              <circle cx="0" cy="-54" r="6" fill="${ink}"/>
              <circle cx="54" cy="0" r="6" fill="${ink}"/>
              <circle cx="0" cy="54" r="6" fill="${ink}"/>
              <circle cx="-54" cy="0" r="6" fill="${ink}"/>
              <rect x="-4" y="-44" width="8" height="46" rx="4" fill="#FF4941"/>
              <rect x="-3" y="-4" width="42" height="8" rx="4" transform="rotate(24 0 0)" fill="#FF4941"/>
              <circle cx="0" cy="0" r="9" fill="${ink}"/>
            </g>
            <circle cx="576" cy="108" r="24" fill="#FEE910"/>
            <text x="576" y="116" text-anchor="middle" font-family="${FONT_STACK}" font-size="20" font-weight="700" fill="${ink}">9h</text>
          </g>
        `;

      case "owl-books":
        return `
          <g>
            ${renderAvatarMascot(mascot, 426, 86, 130, 4)}
            <rect x="404" y="174" width="164" height="32" rx="12" fill="#FFFFFF"/>
            <rect x="386" y="210" width="200" height="34" rx="12" fill="#FEE910"/>
            <rect x="410" y="248" width="152" height="28" rx="12" fill="#FFA3CF"/>
          </g>
        `;

      case "tv-school":
        return `
          <g>
            <g transform="translate(494 128)">
              <polygon points="0,-60 -68,0 68,0" fill="#FF4941"/>
              <rect x="-54" y="-2" width="108" height="72" rx="10" fill="#FFFFFF"/>
              <rect x="-15" y="28" width="30" height="42" rx="15" fill="#FF9B24"/>
              <rect x="-42" y="12" width="18" height="18" rx="4" fill="#5FD7F9"/>
              <rect x="24" y="12" width="18" height="18" rx="4" fill="#5FD7F9"/>
            </g>
            <circle cx="408" cy="264" r="24" fill="#FEE910"/>
            <text x="408" y="274" text-anchor="middle" font-family="${FONT_STACK}" font-size="26" font-weight="700" fill="${ink}">${esc(letter || "A")}</text>
            <circle cx="476" cy="264" r="20" fill="#FFA3CF"/>
            <text x="476" y="273" text-anchor="middle" font-family="${FONT_STACK}" font-size="22" font-weight="700" fill="${ink}">a</text>
            ${renderQuizPencil(562, 248, 24)}
          </g>
        `;

      case "tv-kite":
        return `
          <g>
            <g transform="translate(502 128) rotate(14)">
              <polygon points="0,-60 48,0 0,60 -48,0" fill="#FEE910"/>
              <polygon points="0,-60 48,0 0,0" fill="#FF4941"/>
              <polygon points="0,0 48,0 0,60" fill="#FFA3CF"/>
              <rect x="-1.75" y="-60" width="3.5" height="120" fill="#FFFFFF"/>
              <rect x="-48" y="-1.75" width="96" height="3.5" fill="#FFFFFF"/>
              <path d="M 0 60 Q 16 94 -12 126" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/>
            </g>
            <circle cx="400" cy="252" r="20" fill="#FFFFFF"/>
            <circle cx="426" cy="244" r="24" fill="#FFFFFF"/>
            <circle cx="454" cy="254" r="18" fill="#FFFFFF"/>
            ${showMascot ? renderCornerPeekMascot(mascot, "bottom-right") : ""}
          </g>
        `;

      case "tv-story":
        return `
          <g>
            ${showMascot ? renderAvatarMascot(mascot, 428, 76, 122, -4) : ""}
            <g transform="translate(490 ${showMascot ? 222 : 194})">
              <path d="M -92 -66 C -54 -76, -16 -70, 0 -52 V 66 C -22 52, -62 50, -92 62 Z" fill="#FFFFFF"/>
              <path d="M 92 -66 C 54 -76, 16 -70, 0 -52 V 66 C 22 52, 62 50, 92 62 Z" fill="#FEF3C7"/>
              <rect x="-74" y="-34" width="52" height="10" rx="5" fill="#FFA3CF"/>
              <rect x="-74" y="-12" width="42" height="10" rx="5" fill="#5FD7F9"/>
              <rect x="-74" y="10" width="48" height="10" rx="5" fill="#CBD5E1"/>
              <circle cx="46" cy="-6" r="22" fill="#FEE910"/>
              <polygon points="46,-18 50,-9 60,-8 52,-1 54,9 46,4 38,9 40,-1 32,-8 42,-9" fill="#FF4941"/>
            </g>
            <polygon points="576,78 581,90 594,92 584,101 586,114 576,107 566,114 568,101 558,92 571,90" fill="#FEE910"/>
          </g>
        `;

      case "dd-heart":
        return `
          <g>
            <circle cx="${showMascot ? 478 : 496}" cy="${showMascot ? 162 : 186}" r="${showMascot ? 70 : 78}" fill="#FFFFFF" opacity="0.94"/>
            <g transform="translate(${showMascot ? -18 : 0} ${showMascot ? -24 : 0})">
              <path d="M 496 234 C 440 198, 422 158, 448 134 C 466 118, 486 128, 496 146 C 506 128, 526 118, 544 134 C 570 158, 552 198, 496 234 Z" fill="#FF4941"/>
              <polygon points="572,96 577,107 589,109 580,117 582,129 572,123 562,129 564,117 555,109 567,107" fill="#FEE910"/>
              <circle cx="412" cy="118" r="15" fill="#FFA3CF"/>
            </g>
            ${showMascot ? renderCornerPeekMascot(mascot, "bottom-right") : ""}
          </g>
        `;

      case "tnxh-safety":
        return `
          <g>
            ${showMascot ? renderAvatarMascot(mascot, 376, 76, 112, -12) : ""}
            <g transform="translate(${showMascot ? 520 : 492} ${showMascot ? 196 : 190}) scale(${showMascot ? 0.88 : 1})">
              <path d="M 0 -96 L 72 -66 V -2 C 72 48, 36 84, 0 102 C -36 84, -72 48, -72 -2 V -66 Z" fill="#FFFFFF"/>
              <path d="M 0 -76 L 54 -54 V -2 C 54 36, 26 66, 0 82 C -26 66, -54 36, -54 -2 V -54 Z" fill="#FEE910"/>
              <polygon points="-30,0 -21,-9 -8,4 24,-30 33,-21 -8,22" fill="${ink}"/>
            </g>
          </g>
        `;

      case "tnxh-plant":
        return `
          <g>
            ${renderAvatarMascot(mascot, 404, 118, 114, -8)}
            <circle cx="574" cy="96" r="22" fill="#FEE910"/>
            <g transform="translate(524 186) scale(0.84)">
              <rect x="-5" y="-44" width="10" height="78" rx="5" fill="#4ADE80"/>
              <path d="M 0 -8 C -40 -18, -56 -50, -40 -70 C -16 -72, 2 -44, 0 -8 Z" fill="#FEE910"/>
              <path d="M 0 -22 C 40 -32, 56 -64, 40 -84 C 16 -86, -2 -58, 0 -22 Z" fill="#FFFFFF"/>
              <rect x="-54" y="28" width="108" height="20" rx="10" fill="#FF9B24"/>
              <polygon points="-44,48 44,48 34,104 -34,104" fill="#FFFFFF"/>
            </g>
          </g>
        `;

      case "an-music":
        return `
          <g>
            <g transform="translate(520 ${showMascot ? 114 : 126})">
              <rect x="-62" y="-30" width="10" height="70" rx="5" fill="#FEE910"/>
              <rect x="-6" y="-42" width="10" height="70" rx="5" fill="#FEE910"/>
              <polygon points="-62,-30 4,-42 4,-30 -62,-18" fill="#FEE910"/>
              <circle cx="-72" cy="40" r="17" fill="#FEE910"/>
              <circle cx="-14" cy="28" r="17" fill="#FEE910"/>
              <rect x="44" y="-42" width="8" height="50" rx="4" fill="#FFFFFF"/>
              <polygon points="44,-42 70,-29 66,-21 44,-32" fill="#FFFFFF"/>
              <circle cx="36" cy="8" r="14" fill="#FFFFFF"/>
            </g>
            ${showMascot ? renderAvatarMascot(mascot, 422, 134, 122, -6) : ""}
            <rect x="382" y="226" width="212" height="58" rx="16" fill="#FFFFFF"/>
            <rect x="398" y="236" width="28" height="38" rx="7" fill="#FF4941"/>
            <rect x="434" y="236" width="28" height="38" rx="7" fill="#FEE910"/>
            <rect x="470" y="236" width="28" height="38" rx="7" fill="#2ED16F"/>
            <rect x="506" y="236" width="28" height="38" rx="7" fill="#5FD7F9"/>
            <rect x="542" y="236" width="28" height="38" rx="7" fill="#FFA3CF"/>
          </g>
        `;

      case "ta-food":
        return `
          <g>
            <g transform="translate(442 180) rotate(-14)">
              <polygon points="0,-60 52,50 -52,50" fill="#FEE910"/>
              <rect x="-56" y="40" width="112" height="18" rx="9" fill="#FF9B24"/>
              <circle cx="-12" cy="12" r="9" fill="#FF4941"/>
              <circle cx="16" cy="24" r="8" fill="#FF4941"/>
              <circle cx="2" cy="-12" r="7" fill="#2ED16F"/>
            </g>
            <g transform="translate(550 242)">
              <polygon points="-30,0 30,0 22,40 -22,40" fill="#FFFFFF"/>
              <circle cx="0" cy="-10" r="28" fill="#FFA3CF"/>
              <circle cx="0" cy="-40" r="8" fill="#FF4941"/>
            </g>
            ${showMascot ? renderCornerPeekMascot(mascot, "bottom-left") : ""}
          </g>
        `;

      case "ta-play":
        return `
          <g>
            <circle cx="440" cy="240" r="34" fill="#FEE910"/>
            <path d="M 412 220 Q 440 244 468 220 M 412 260 Q 440 236 468 260" fill="none" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round"/>
            <g transform="translate(534 150) rotate(14)">
              <polygon points="0,-52 42,0 0,52 -42,0" fill="#FFFFFF"/>
              <polygon points="0,-52 42,0 0,0" fill="#FF4941"/>
              <polygon points="0,0 42,0 0,52" fill="#FFA3CF"/>
              <path d="M 0 52 Q 14 82 -10 108" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>
            </g>
            ${showMascot ? renderCornerPeekMascot(mascot, "bottom-right") : ""}
          </g>
        `;

      case "ta-phonics":
      default: {
        const badgeTxt = letter || "ABC";
        return `
          <g>
            <circle cx="494" cy="190" r="78" fill="#FFFFFF"/>
            <circle cx="494" cy="190" r="62" fill="#FEE910"/>
            <text x="494" y="212" text-anchor="middle" font-family="${FONT_STACK}" font-size="${badgeTxt.length > 2 ? 46 : 62}" font-weight="700" fill="${ink}">${esc(badgeTxt)}</text>
            <polygon points="582,84 587,95 599,97 590,105 592,117 582,111 572,117 574,105 565,97 577,95" fill="#FFFFFF"/>
          </g>
        `;
      }
    }
  }

  function renderCoverSvg(opts) {
    const o = opts || {};
    const kind = o.kind || "slide";
    const seed = o.title || o.lessonTitle || o.subject;
    const pal = resolvePalette(kind, o.theme, o.subject, seed);
    const copy = parseCardCopy(o);
    const topic = detectTopic(o);
    const letter = extractTargetLetter(o);

    const hLines = copy.headlineLines;
    const longestH = hLines.reduce((m, s) => Math.max(m, s.length), 0);

    let hFont;
    let hLineHeight;
    let hStartY;

    if (kind === "quiz") {
      hFont = 56;
      hLineHeight = 60;
      hStartY = 148;
    } else if (kind === "interactive") {
      hFont = 54;
      hLineHeight = 58;
      hStartY = 148;
    } else if (hLines.length === 1 && longestH <= 8) {
      hFont = 68;
      hLineHeight = 74;
      hStartY = 186;
    } else {
      hFont = Math.min(50, Math.max(35, Math.floor(530 / Math.max(10, longestH))));
      hLineHeight = Math.round(hFont * 1.12);
      hStartY = hLines.length === 1 ? 182 : 148;
    }

    const headlineSvg = hLines
      .map(
        (ln, i) => `
          <text x="26" y="${hStartY + i * hLineHeight}"
            font-family="${FONT_STACK}" font-size="${hFont}" font-weight="700"
            fill="${pal.title}">${esc(ln)}</text>
        `
      )
      .join("");

    const subText = copy.subText || "";
    let subFont = subText.length <= 27 ? 20.5 : subText.length <= 32 ? 18 : 17.5;
    const subLines = subText.length <= 32 ? [subText] : wrapLines(subText, 27, 2);
    if (subLines.length > 1) subFont = 17.5;
    const subYBase = hStartY + (hLines.length - 1) * hLineHeight + 36;

    const subSvg = subLines
      .map(
        (ln, i) => `
          <text x="26" y="${subYBase + i * 24}"
            font-family="${FONT_STACK}" font-size="${subFont}" font-weight="700"
            fill="${pal.sub}">${esc(ln)}</text>
        `
      )
      .join("");

    const showMascot = shouldShowMascot(topic, o, kind, subLines.length);
    const mascot = showMascot ? pickMascotSpecies(topic, o, pal.key, kind) : "";
    const hayAll = `${o.title || ""} ${o.lessonTitle || ""}`;
    const measureUnit = /ki-lô-gam|\bkg\b/i.test(hayAll) ? "1 kg" : /\blít/i.test(hayAll) ? "1 L" : "1 kg";
    const isMinusTable = /bảng trừ/i.test(hayAll);

    let artHtml = "";
    if (kind === "quiz") {
      artHtml = renderQuizWorksheetArt(topic, letter, pal, mascot, showMascot);
    } else if (kind === "interactive") {
      artHtml = renderInteractiveArt(topic, letter, pal, mascot, showMascot);
    } else {
      artHtml = renderSlideArt(topic, letter, pal, mascot, showMascot, subLines.length, measureUnit, isMinusTable);
    }

    const cls = o.className ? ` class="${esc(o.className)}"` : "";
    return `
      <svg${cls} viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="640" height="360" fill="${pal.bg}"/>
        ${artHtml}
        ${headlineSvg}
        ${subSvg}
      </svg>
    `;
  }

  window.TruongNhaCovers = {
    renderCoverSvg,
    getCoverBg
  };
})();
