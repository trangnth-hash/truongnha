/* ==========================================================================
   TRƯỜNG NHÀ UI — BỘ MÁY RENDER 3D HIGH-POLY DÙNG CHUNG (1 WEBGL CONTEXT)
   Đồng bộ 10 nhân vật Chibi 3D Mịn (?v=chibi54):
     Cáo (fox), Sư tử (lion), Gấu trúc (panda), Ếch xanh (frog), Heo hồng (pig),
     Thỏ vàng (bunny), Mèo bông (cat), Khủng long (dino), Poodle xù (poodle),
     Capybara (capybara) + Tủ đồ 3D 19 món (wardrobe_hp_3d.glb) + 4 chuyển động.
   - Hiện ngay ảnh poster 3D ở t=0ms (hoạt động cả khi offline / file://)
   - Dùng chung 1 THREE.WebGLRenderer ẩn duy nhất, blit ra các <canvas> của
     <tn-avatar> nên không bao giờ chạm giới hạn WebGL context của trình duyệt.
   - Hỗ trợ thay trang phục / mũ / khăn / tai nghe / kính / ba lô / giày dép 3D.
   - Hỗ trợ kéo chuột xoay 360° cho <tn-avatar interactive>.
   ========================================================================== */
(function () {
  "use strict";

  const VER = "3d60";
  const ASSET_BASE = (document.currentScript && document.currentScript.src)
    ? new URL("./", document.currentScript.src).href
    : "./assets/avatar-3d/";

  const SPECIES_CONFIG = {
    fox: {
      url: `${ASSET_BASE}fox_hp_cc0.glb?v=${VER}`,
      poster: `${ASSET_BASE}posters/fox.png?v=${VER}`,
      height: 1.95,
      offKey: "fox_hp"
    },
    lion: {
      url: `${ASSET_BASE}lion_hp_cc0.glb?v=${VER}`,
      poster: `${ASSET_BASE}posters/lion.png?v=${VER}`,
      height: 1.98,
      offKey: "lion_hp"
    },
    panda: {
      url: `${ASSET_BASE}panda_hp_cc0.glb?v=${VER}`,
      poster: `${ASSET_BASE}posters/panda.png?v=${VER}`,
      height: 1.90,
      offKey: "panda_hp"
    },
    frog: {
      url: `${ASSET_BASE}frog_hp_cc0.glb?v=${VER}`,
      poster: `${ASSET_BASE}posters/frog.png?v=${VER}`,
      height: 1.88,
      offKey: "frog_hp"
    },
    pig: {
      url: `${ASSET_BASE}pig_hp_cc0.glb?v=${VER}`,
      poster: `${ASSET_BASE}posters/pig.png?v=${VER}`,
      height: 1.90,
      offKey: "pig_hp"
    },
    bunny: {
      url: `${ASSET_BASE}bunny_hp_cc0.glb?v=${VER}`,
      poster: `${ASSET_BASE}posters/bunny.png?v=${VER}`,
      height: 2.22,
      offKey: "bunny_hp"
    },
    cat: {
      url: `${ASSET_BASE}cat_hp_cc0.glb?v=${VER}`,
      poster: `${ASSET_BASE}posters/cat.png?v=${VER}`,
      height: 1.98,
      offKey: "cat_hp"
    },
    dino: {
      url: `${ASSET_BASE}dino_hp_cc0.glb?v=${VER}`,
      poster: `${ASSET_BASE}posters/dino.png?v=${VER}`,
      height: 1.95,
      offKey: "dino_hp"
    },
    poodle: {
      url: `${ASSET_BASE}poodle_hp_cc0.glb?v=${VER}`,
      poster: `${ASSET_BASE}posters/poodle.png?v=${VER}`,
      height: 1.96,
      offKey: "poodle_hp"
    },
    capybara: {
      url: `${ASSET_BASE}capybara_hp_cc0.glb?v=${VER}`,
      poster: `${ASSET_BASE}posters/capybara.png?v=${VER}`,
      height: 1.95,
      offKey: "capybara_hp"
    },
    corgi: {
      url: `${ASSET_BASE}corgi_hp_cc0.glb?v=${VER}`,
      poster: `${ASSET_BASE}posters/corgi.png?v=${VER}`,
      height: 2.18,
      offKey: "corgi_hp"
    },
    owl: {
      url: `${ASSET_BASE}owl_hp_cc0.glb?v=${VER}`,
      poster: `${ASSET_BASE}posters/owl.png?v=${VER}`,
      height: 1.84,
      offKey: "owl_hp"
    }
  };

  const SPECIES_ID_MAP = {
    piglet: "pig",
    greenRabbit: "bunny",
    whiteCat: "cat",
    dinosaur: "dino",
    fluffyPuddle: "poodle",
    fox_hp: "fox", fox_chibi: "fox",
    lion_hp: "lion", lion_chibi: "lion",
    panda_hp: "panda", panda_chibi: "panda",
    frog_hp: "frog", frog_chibi: "frog",
    pig_hp: "pig", pig_chibi: "pig",
    bunny_hp: "bunny", bunny_chibi: "bunny",
    cat_hp: "cat", cat_chibi: "cat",
    dino_hp: "dino", dino_chibi: "dino",
    poodle_hp: "poodle",
    capybara_hp: "capybara",
    corgi_hp: "corgi",
    owl_hp: "owl"
  };

  const WARDROBE_URL = `${ASSET_BASE}wardrobe_hp_3d.glb?v=${VER}`;
  const EMBEDDED_SCRIPT_URL = `${ASSET_BASE}embedded-mascots.js?v=${VER}`;

  const OUTFITS_3D = ["none", "truongnha-boy", "truongnha-girl", "overalls", "hoodie", "cape", "grad-gown", "astronaut"];
  const HATS_3D = ["none", "crown", "grad", "sprout", "red-scarf", "headphones", "babushka"];
  const SCARVES_3D = ["none", "red-scarf", "babushka"];
  const HEADPHONES_3D = ["none", "headphones"];

  const ACC_COLOR_PRESETS = {
    Hat_crown: {
      default: {},
      rose: { W_Gold: "#F4A7B9" },
      silver: { W_Gold: "#D8E4F0" },
      lavender: { W_Gold: "#B794F4" }
    },
    Hat_grad: {
      default: {},
      navy: { W_Charcoal: "#2B509A" },
      burgundy: { W_Charcoal: "#9B2C3B" },
      emerald: { W_Charcoal: "#237A57" }
    },
    Hat_sprout: {
      default: {},
      sakura: { W_LeafGreen: "#FF8FB1", W_StemGreen: "#E06B92" },
      autumn: { W_LeafGreen: "#F6B93B", W_StemGreen: "#D98F1E" },
      mint: { W_LeafGreen: "#4FD1C5", W_StemGreen: "#319795" }
    },
    "Hat_red-scarf": {
      default: {},
      sky: { W_Red: "#3B9DF5", W_RedDark: "#2573C2" },
      sunny: { W_Red: "#F7C137", W_RedDark: "#D69B19" },
      violet: { W_Red: "#9B72F2", W_RedDark: "#774EC9" }
    },
    Hat_babushka: {
      default: {},
      sky: { W_BabushkaRed: "#64B5F6" },
      butter: { W_BabushkaRed: "#F7C948" },
      mint: { W_BabushkaRed: "#57C49B" }
    },
    Hat_headphones: {
      default: {},
      sky: { W_CoralRed: "#38A5F5" },
      mint: { W_CoralRed: "#47C79B" },
      violet: { W_CoralRed: "#9B72F2" }
    },
    Glasses_round: {
      default: {},
      ink: { W_FrameGold: "#3B4252" },
      rose: { W_FrameGold: "#EC6B93" },
      sky: { W_FrameGold: "#3B9DF5" }
    },
    Glasses_shades: {
      default: {},
      cobalt: { W_Charcoal: "#2E7BE6", W_ShadeLens: "#1E3A5F" },
      coral: { W_Charcoal: "#F2635C", W_ShadeLens: "#4A2830" },
      amber: { W_Charcoal: "#C87D32", W_ShadeLens: "#4B3621" }
    },
    "Glasses_cat-eye": {
      default: {},
      violet: { W_CatEyeFrame: "#8B5CF6" },
      teal: { W_CatEyeFrame: "#22B8CF" },
      noir: { W_CatEyeFrame: "#343A46" }
    },
    Shoes_sneakers: {
      default: {},
      sky: { W_CoralRed: "#3B9DF5" },
      mint: { W_CoralRed: "#4AC77E" },
      sunny: { W_CoralRed: "#F7B928" }
    },
    "Shoes_flip-flops": {
      default: {},
      pink: { W_HoodieTeal: "#F78DA7", W_AstroOrange: "#FFD166" },
      lime: { W_HoodieTeal: "#7BD858", W_AstroOrange: "#FF9F43" },
      lavender: { W_HoodieTeal: "#A78BFA", W_AstroOrange: "#F9A8D4" }
    },
    Bag_backpack: {
      default: {},
      sky: { W_Yellow: "#5BB8FF", W_CoralRed: "#2F74D0" },
      pink: { W_Yellow: "#FF99B8", W_CoralRed: "#E5527E" },
      mint: { W_Yellow: "#6FE0B0", W_CoralRed: "#2DA37B" }
    }
  };

  const ACC_COLOR_SLOT_ORDER = ["hat", "scarf", "headphones", "glasses", "shoes", "bag"];

  function parseAccColors(raw) {
    const map = {};
    if (raw && typeof raw === "string") {
      raw.split(",").forEach((part) => {
        const idx = part.indexOf(":");
        if (idx > 0) {
          const slot = part.slice(0, idx).trim();
          const col = part.slice(idx + 1).trim();
          if (slot && col && col !== "default") map[slot] = col;
        }
      });
    } else if (raw && typeof raw === "object") {
      ACC_COLOR_SLOT_ORDER.forEach((slot) => {
        const col = raw[slot];
        if (typeof col === "string" && col && col !== "default") map[slot] = col;
      });
    }
    const keyParts = [];
    ACC_COLOR_SLOT_ORDER.forEach((slot) => {
      if (map[slot]) keyParts.push(slot + ":" + map[slot]);
    });
    return { map, key: keyParts.join(",") };
  }
  const GLASSES_3D = ["none", "round", "shades", "cat-eye"];
  const BAGS_3D = ["none", "backpack"];
  const SHOES_3D = ["none", "sneakers", "flip-flops"];

  const STATES_3D = {
    idle: "Đứng chờ",
    wave: "Chào đón",
    talking: "Đang nói",
    surprised: "Ngạc nhiên",
    thinking: "Suy nghĩ",
    excited: "Phấn khởi",
    clap: "Vỗ tay",
    celebrating: "Vui mừng 360°",
    encourage: "Động viên",
    sad: "Tiếc nuối",
    sleepy: "Nhắc học (Ngủ gật)"
  };

  // Canonical pivots & per-species High-Poly rest-pose offsets in glTF Y-up meters
  const W_HAT_PIVOT = [0.0, 2.88, 0.04];
  const W_GLS_PIVOT = [0.0, 2.11, 0.96];
  const W_SCF_PIVOT = [0.0, 1.49, 0.0];
  const W_HPH_PIVOT = [0.0, 2.04, 0.08];
  const W_BAB_PIVOT = [0.0, 2.05, 0.06];

  const W_HPH_OFF = {
    fox_hp:      { sx: 1.05, sy: 1.02, sz: 1.00, dy: 0.01, dz: 0.00 },
    panda_hp:    { sx: 1.00, sy: 0.99, sz: 1.00, dy: -0.01, dz: 0.00 },
    lion_hp:     { sx: 1.22, sy: 1.18, sz: 1.10, dy: 0.16, dz: -0.02 },
    frog_hp:     { sx: 1.00, sy: 0.88, sz: 0.96, dy: -0.22, dz: 0.02 },
    pig_hp:      { sx: 1.04, sy: 1.04, sz: 1.00, dy: 0.02, dz: -0.02, rx: -0.44 },
    bunny_hp:    { sx: 0.96, sy: 1.00, sz: 0.98, dy: -0.01, dz: 0.00 },
    cat_hp:      { sx: 1.06, sy: 1.02, sz: 1.00, dy: 0.00, dz: 0.01 },
    dino_hp:     { sx: 1.08, sy: 0.95, sz: 1.02, dy: -0.06, dz: -0.03 },
    poodle_hp:   { sx: 1.04, sy: 1.04, sz: 1.04, dy: 0.04, dz: 0.00 },
    capybara_hp: { sx: 0.92, sy: 1.03, sz: 1.02, dy: 0.02, dz: 0.02 },
    corgi_hp:    { sx: 1.06, sy: 1.02, sz: 1.00, dy: 0.00, dz: 0.00 },
    owl_hp:      { sx: 1.06, sy: 1.02, sz: 1.02, dy: -0.14, dz: 0.00 }
  };

  const W_BAB_OFF = {
    fox_hp:      { sx: 1.02, sy: 0.96, sz: 1.02, dy: -0.03, dz: 0.01 },
    panda_hp:    { sx: 0.99, sy: 0.95, sz: 1.02, dy: -0.04, dz: 0.01 },
    lion_hp:     { sx: 1.18, sy: 1.14, sz: 1.14, dy: 0.10, dz: 0.02 },
    frog_hp:     { sx: 0.98, sy: 0.84, sz: 0.92, dy: -0.22, dz: -0.02 },
    pig_hp:      { sx: 1.02, sy: 0.98, sz: 1.03, dy: -0.01, dz: 0.00 },
    bunny_hp:    { sx: 0.96, sy: 0.95, sz: 0.99, dy: -0.04, dz: 0.00 },
    cat_hp:      { sx: 1.05, sy: 0.99, sz: 0.99, dy: -0.04, dz: -0.01 },
    dino_hp:     { sx: 0.96, sy: 0.90, sz: 1.00, dy: -0.11, dz: 0.02 },
    poodle_hp:   { sx: 1.04, sy: 1.02, sz: 1.04, dy: 0.01, dz: 0.01 },
    capybara_hp: { sx: 0.94, sy: 1.00, sz: 1.05, dy: -0.02, dz: 0.04 },
    corgi_hp:    { sx: 1.04, sy: 0.98, sz: 1.02, dy: -0.04, dz: 0.01 },
    owl_hp:      { sx: 1.04, sy: 0.98, sz: 1.02, dy: -0.17, dz: 0.01 }
  };

  const W_SHOE_OFF = {
    frog_hp:     { dx: -0.026, s: 0.94 },
    panda_hp:    { dx: 0.035, s: 1.05 },
    pig_hp:      { dx: 0.035, s: 1.05 },
    bunny_hp:    { dx: 0.005, s: 1.01 },
    cat_hp:      { dx: 0.005, s: 1.01 },
    dino_hp:     { dx: 0.030, s: 1.04 },
    poodle_hp:   { dx: 0.005, s: 1.01 },
    capybara_hp: { dx: 0.030, s: 1.04 },
    corgi_hp:    { dx: 0.015, s: 1.02 },
    owl_hp:      { dx: -0.075, s: 0.92 }
  };

  const W_BAG_OFF = {
    dino_hp: { syPack: 0.90, dyPack: 0.06, dzPack: -0.18 }
  };

  const HIGH_BACKPACK_TAILS = new Set(["TailMesh", "CatTail", "PoodleTail", "PigTail", "BunnyTail", "CorgiTail", "OwlTail"]);

  const W_HAT_OFF = {
    fox_hp:   { default: { dy: -0.17, dz: 0.0, s: 0.90 } },
    panda_hp: { default: { dy: -0.20, dz: 0.0, s: 0.95 } },
    lion_hp:  { default: { dy: 0.12, dz: 0.02, s: 1.02 } },
    frog_hp: {
      grad:    { dy: -0.39, dz: -0.02, s: 0.88 },
      crown:   { dy: -0.45, dz: -0.01, s: 0.78 },
      sprout:  { dy: -0.45, dz: -0.01, s: 0.86 },
      default: { dy: -0.45, dz: -0.01, s: 0.82 }
    },
    pig_hp:      { default: { dy: -0.15, dz: 0.0, s: 0.92 } },
    bunny_hp:    { default: { dy: -0.20, dz: 0.0, s: 0.78 } },
    cat_hp:      { default: { dy: -0.21, dz: -0.02, s: 0.88 } },
    dino_hp:     { default: { dy: -0.32, dz: 0.0, s: 0.92 } },
    poodle_hp:   { default: { dy: -0.03, dz: 0.00, s: 0.94 } },
    capybara_hp: { default: { dy: -0.10, dz: 0.00, s: 0.86 } },
    corgi_hp:    { grad: { dy: -0.16, dz: 0.00, s: 0.64 }, default: { dy: -0.22, dz: 0.00, s: 0.84 } },
    owl_hp:      { default: { dy: -0.31, dz: 0.00, s: 0.88 } }
  };

  const W_GLS_OFF = {
    fox_hp:      { dy: -0.17, dz: 0.02, sx: 1.08, sy: 1.08, sz: 1.0 },
    panda_hp:    { dy: -0.16, dz: -0.01, sx: 1.02, sy: 1.0, sz: 1.0 },
    lion_hp:     { dy: -0.09, dz: 0.14, sx: 1.10, sy: 1.06, sz: 1.0 },
    frog_hp:     { dy: 0.08, dz: -0.16, sx: 1.34, sy: 1.20, sz: 1.0 },
    pig_hp:      { dy: -0.07, dz: 0.04, sx: 1.09, sy: 1.04, sz: 1.0 },
    bunny_hp:    { dy: -0.11, dz: 0.03, sx: 1.10, sy: 1.12, sz: 1.0 },
    cat_hp:      { dy: -0.20, dz: 0.02, sx: 1.14, sy: 1.06, sz: 1.0 },
    dino_hp:     { dy: -0.12, dz: 0.04, sx: 1.18, sy: 1.10, sz: 1.0 },
    poodle_hp:   { dy: -0.16, dz: 0.04, sx: 1.08, sy: 1.08, sz: 1.0 },
    capybara_hp: { dy: -0.07, dz: 0.05, sx: 1.24, sy: 1.04, sz: 1.0 },
    corgi_hp:    { dy: -0.13, dz: -0.02, sx: 1.06, sy: 1.06, sz: 1.0 },
    owl_hp:      { dy: -0.26, dz: -0.12, sx: 1.08, sy: 1.08, sz: 1.0 }
  };

  const W_SCF_OFF = {
    lion_hp:     { dy: -0.02, dz: 0.12, sx: 1.08, sy: 1.0, sz: 1.10 },
    panda_hp:    { dy: -0.01, dz: 0.01, sx: 1.05, sy: 1.0, sz: 1.04 },
    pig_hp:      { dy: -0.01, dz: 0.01, sx: 1.05, sy: 1.0, sz: 1.04 },
    dino_hp:     { dy: -0.01, dz: 0.01, sx: 1.04, sy: 1.0, sz: 1.03 },
    poodle_hp:   { dy: -0.01, dz: 0.01, sx: 1.02, sy: 1.0, sz: 1.02 },
    capybara_hp: { dy: -0.01, dz: 0.01, sx: 1.05, sy: 1.0, sz: 1.04 },
    corgi_hp:    { dy: -0.01, dz: 0.01, sx: 1.03, sy: 1.0, sz: 1.02 },
    owl_hp:      { dy: -0.01, dz: 0.08, sx: 1.06, sy: 1.0, sz: 1.18 }
  };

  const W_OUTFIT_OFF = {
    lion_hp:     { sxShoulder: 1.02, sxTorso: 1.05, sxFoot: 1.01, sz: 1.10, dz: 0.020 },
    frog_hp:     { sxShoulder: 0.98, sxTorso: 1.00, sxFoot: 0.96, sz: 1.02, dySleeve: -0.058 },
    panda_hp:    { sxShoulder: 1.12, sxTorso: 1.19, sxFoot: 1.09, sxCollar: 1.03, sxSleeveTip: 1.07, sz: 1.04 },
    pig_hp:      { sxShoulder: 1.12, sxTorso: 1.19, sxFoot: 1.09, sxCollar: 1.03, sxSleeveTip: 1.07, sz: 1.04 },
    bunny_hp:    { sxShoulder: 1.05, sxTorso: 1.09, sxFoot: 1.04, sxCollar: 1.01, sxSleeveTip: 1.03, sz: 1.02 },
    cat_hp:      { sxShoulder: 1.04, sxTorso: 1.07, sxFoot: 1.03, sxCollar: 1.01, sxSleeveTip: 1.02, sz: 1.02 },
    dino_hp:     { sxShoulder: 1.10, sxTorso: 1.16, sxFoot: 1.08, sxCollar: 1.02, sxSleeveTip: 1.05, sz: 1.03, dzBack: -0.22 },
    poodle_hp:   { sxShoulder: 1.04, sxTorso: 1.07, sxFoot: 1.03, sxCollar: 1.01, sxSleeveTip: 1.02, sz: 1.02 },
    capybara_hp: { sxShoulder: 1.12, sxTorso: 1.18, sxFoot: 1.08, sxCollar: 1.03, sxSleeveTip: 1.06, sz: 1.04 },
    corgi_hp:    { sxShoulder: 1.06, sxTorso: 1.11, sxFoot: 1.05, sxCollar: 1.01, sxSleeveTip: 1.04, sz: 1.02 },
    owl_hp:      { sxShoulder: 1.10, sxTorso: 1.28, sxFoot: 1.18, sxCollar: 1.03, sxSleeveTip: 1.06, sz: 1.04, szTorso: 1.26, szBelly: 0.30, szLow: 0.42, dzBelly: 0.012, wBodyY0: 0.22, wBodySpan: 0.07, dyCrotch: 0.13 }
  };

  const OUTFIT_SHOE_Y_CUT = {
    "Outfit_truongnha-boy":  { W_White: 0.46, W_TNBlue: 0.26 },
    "Outfit_truongnha-girl": { W_White: 0.46, W_TNPink: 0.26 },
    "Outfit_grad-gown":      { W_White: 0.46, W_Charcoal: 0.26 },
    "Outfit_astronaut":      { W_TNSky: 0.46, W_AstroWhite: 0.26, W_Charcoal: 0.26 }
  };

  function prepareOutfitOverrideData(cm, itemName) {
    const mat = Array.isArray(cm.material) ? cm.material[0] : cm.material;
    const matName = ((mat && mat.name) || "").split(".")[0];
    const cuts = OUTFIT_SHOE_Y_CUT[itemName];
    if (cuts && cuts[matName] != null && cm.geometry && cm.geometry.index && cm.geometry.attributes && cm.geometry.attributes.position) {
      const yCut = cuts[matName];
      const pos = cm.geometry.attributes.position;
      const idx = cm.geometry.index;
      const arr = idx.array;
      const kept = [];
      for (let k = 0; k < arr.length; k += 3) {
        const a = arr[k], b = arr[k + 1], c = arr[k + 2];
        if (Math.max(pos.getY(a), pos.getY(b), pos.getY(c)) >= yCut) {
          kept.push(a, b, c);
        }
      }
      if (kept.length < arr.length) {
        cm.userData = cm.userData || {};
        cm.userData.origIndex = idx;
        cm.userData.noShoesIndex = kept.length > 0 ? new THREE.BufferAttribute(new arr.constructor(kept), 1) : null;
        cm.userData.hasBuiltInShoes = true;
      }
    }
    if ((itemName === "Outfit_truongnha-boy" || itemName === "Outfit_truongnha-girl") && (matName === "W_Red" || matName === "W_RedDark")) {
      cm.userData = cm.userData || {};
      cm.userData.isBuiltInScarf = true;
    }
  }

  function applyOutfitOverrides(node, overrideShoes, overrideScarf) {
    if (!node) return;
    node.traverse((cm) => {
      if (!cm.isMesh || !cm.userData) return;
      if (cm.userData.isBuiltInScarf) {
        cm.visible = !overrideScarf;
      } else if (cm.userData.hasBuiltInShoes) {
        if (overrideShoes) {
          if (cm.userData.noShoesIndex) {
            cm.geometry.setIndex(cm.userData.noShoesIndex);
            cm.visible = true;
          } else {
            cm.visible = false;
          }
        } else {
          cm.geometry.setIndex(cm.userData.origIndex);
          cm.visible = true;
        }
      }
    });
  }

  const OUTFITS_WITH_SHOES = new Set(["truongnha-boy", "truongnha-girl", "grad-gown", "astronaut"]);
  const OUTFITS_COVER_BELLY = new Set(["truongnha-boy", "truongnha-girl", "overalls", "hoodie", "grad-gown", "astronaut"]);

  const DEFAULT_DIST = 4.95;
  const DEFAULT_YAW = 0.15;
  const DEFAULT_PITCH = 0.08;
  const TARGET_Y = 1.08;
  const RENDER_SIZE = 480;
  const THUMB_SIZE = 384;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  const instances = new Set();
  const posterCache = new Map();
  const gltfCache = new Map(); // id -> Promise<gltf>
  const gltfResolved = new Map(); // id -> gltf
  const idleActorCache = new Map(); // id -> shared ambient idle actor
  const idleActorPending = new Map(); // id -> Promise<actor>
  let wardrobePromise = null;
  let wardrobeTemplates = null; // Map<nodeName, Object3D>
  let embeddedPromise = null;

  let THREE = null;
  let gltfLoader = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let shadowMesh = null;
  let rafId = 0;
  let lastFrameMs = 0;
  let listenersAttached = false;
  let gazeOverride = null; // { nx, ny } or null to follow live pointer
  const globalPointer = { x: 0, y: 0, active: false, lastMoveMs: 0 };

  function normSpecies(id) {
    const raw = String(id || "").trim();
    return SPECIES_ID_MAP[raw] || raw;
  }

  function is3D(id) {
    return Object.prototype.hasOwnProperty.call(SPECIES_CONFIG, normSpecies(id));
  }

  function normItem(val, list) {
    return list.includes(val) ? val : "none";
  }

  function normOutfit(val) {
    if (val === "school-uniform") return "truongnha-boy";
    if (val === "grad-robe") return "grad-gown";
    return normItem(val, OUTFITS_3D);
  }

  function normGlasses(val) {
    if (val === "star") return "cat-eye";
    return normItem(val, GLASSES_3D);
  }

  const PROC_STATES = new Set(["talking", "thinking", "sleepy", "wave", "surprised", "clap", "encourage"]);
  const PROC_ONESHOT_DUR = { wave: 2.4, surprised: 1.9, clap: 2.2, encourage: 2.5, talking: 3.6, thinking: 3.6 };

  function mapState(state) {
    if (state === "talking" || state === "speaking") return "talking";
    if (state === "sleepy" || state === "nudge" || state === "bored" || state === "waiting") return "sleepy";
    if (state === "thinking") return "thinking";
    if (state === "wave" || state === "greeting" || state === "hello") return "wave";
    if (state === "surprised" || state === "shocked" || state === "wow") return "surprised";
    if (state === "clap" || state === "clapping" || state === "applause") return "clap";
    if (state === "encourage" || state === "cheer" || state === "support") return "encourage";
    if (state === "excited" || state === "happy") return "excited";
    if (state === "celebrating" || state === "proud") return "celebrating";
    if (state === "sad") return "sad";
    return "idle";
  }

  let talkInput = null; // null | { level, viseme?, sx?, sy?, spread? }
  let lipAudioCtx = null;
  let lipAnalyser = null;
  let lipData = null;
  let lipFreq = null;
  let lipEl = null;
  let lipMicStream = null;
  let lipMicSource = null;
  const lipSourceCache = new WeakMap();
  let liveAudioActive = false;

  const VISEME_SHAPES = {
    closed: { open: 0.00, sx: 0.96, sy: 0.36 },
    wide:   { open: 0.64, sx: 1.16, sy: 0.52 },
    round:  { open: 0.78, sx: 0.62, sy: 0.86 },
    mid:    { open: 0.68, sx: 0.88, sy: 0.68 },
    open:   { open: 0.98, sx: 1.06, sy: 1.08 }
  };
  const PROC_VISEMES = ["wide", "open", "round", "mid", "open", "wide", "round", "closed"];
  const GESTURE_SEQ = [0, 2, 1, 3, 2, 0, 3, 1];

  function resolveTalkTarget(input, t, phraseEnv) {
    if (input && input.viseme && VISEME_SHAPES[input.viseme]) {
      const sh = VISEME_SHAPES[input.viseme];
      const lvl = input.level !== undefined ? input.level : (sh.open > 0 ? 0.78 : 0);
      return { open: sh.open > 0 ? clampVal(lvl, 0, 1) : 0, sx: sh.sx, sy: sh.sy, gesture: 0.65 };
    }
    if (input && typeof input.sx === "number" && typeof input.sy === "number") {
      const lvl = clampVal(input.level || 0, 0, 1);
      return { open: lvl, sx: input.sx, sy: input.sy, gesture: clampVal(0.24 + lvl * 0.80, 0.16, 1.0) };
    }
    if (input && typeof input.level === "number") {
      const lvl = clampVal(input.level, 0, 1);
      const open = clampVal((lvl - 0.035) / 0.56, 0, 1);
      const spread = typeof input.spread === "number" ? clampVal(input.spread, 0, 1) : 0.5;
      let sx, sy;
      if (spread > 0.62) {
        const k = (spread - 0.5) * 2;
        sx = 0.88 + 0.28 * k;
        sy = 0.48 + 0.30 * open * (1 - (spread - 0.5) * 0.85);
      } else if (spread < 0.38) {
        sx = 0.62 + 0.26 * (spread / 0.38);
        sy = 0.44 + 0.48 * open;
      } else {
        sx = 0.86 + 0.20 * open;
        sy = 0.40 + 0.68 * open;
      }
      return { open, sx, sy, gesture: clampVal(0.22 + lvl * 0.82, 0.14, 1.0) };
    }
    const stepDur = 0.24;
    const f = t / stepDur;
    const i0 = Math.floor(f) % PROC_VISEMES.length;
    const i1 = (i0 + 1) % PROC_VISEMES.length;
    const u = 0.5 - 0.5 * Math.cos(Math.PI * (f - Math.floor(f)));
    const s0 = VISEME_SHAPES[PROC_VISEMES[i0]];
    const s1 = VISEME_SHAPES[PROC_VISEMES[i1]];
    return {
      open: phraseEnv * (s0.open + (s1.open - s0.open) * u),
      sx: s0.sx + (s1.sx - s0.sx) * u,
      sy: s0.sy + (s1.sy - s0.sy) * u,
      gesture: 0.20 + 0.75 * phraseEnv
    };
  }

  function ensureLipAnalyser() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!lipAudioCtx) {
      lipAudioCtx = new AC();
      lipAnalyser = lipAudioCtx.createAnalyser();
      lipAnalyser.fftSize = 256;
      lipAnalyser.smoothingTimeConstant = 0.72;
      lipData = new Uint8Array(lipAnalyser.fftSize);
      lipFreq = new Uint8Array(lipAnalyser.frequencyBinCount);
    }
    if (lipAudioCtx.state === "suspended") {
      lipAudioCtx.resume().catch(() => {});
    }
    return lipAnalyser;
  }

  function sampleLiveAudioLevel() {
    const micOn = Boolean(lipMicStream);
    const elOn = Boolean(lipEl && !lipEl.paused && !lipEl.ended && lipEl.readyState >= 2);
    if ((!micOn && !elOn) || !lipAnalyser || !lipData) {
      liveAudioActive = false;
      return null;
    }
    try {
      lipAnalyser.getByteTimeDomainData(lipData);
      let sum = 0;
      for (let i = 0; i < lipData.length; i += 1) {
        const d = (lipData[i] - 128) / 128;
        sum += d * d;
      }
      const rms = Math.sqrt(sum / lipData.length);
      const level = clampVal((rms - 0.018) * 5.2, 0, 1);
      let spread = 0.5;
      if (lipFreq) {
        lipAnalyser.getByteFrequencyData(lipFreq);
        let lowE = 0;
        let highE = 0;
        for (let i = 2; i <= 8 && i < lipFreq.length; i += 1) lowE += lipFreq[i];
        for (let i = 9; i <= 28 && i < lipFreq.length; i += 1) highE += lipFreq[i];
        spread = clampVal((highE / (lowE + highE + 0.001) - 0.24) / 0.42, 0, 1);
      }
      liveAudioActive = true;
      return { level, spread };
    } catch (_err) {
      liveAudioActive = false;
      return null;
    }
  }

  let _procEuler = null;
  let _procQuat = null;

  function clampVal(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function expDamp(cur, target, rate, dt) {
    if (dt <= 0) return cur;
    return cur + (target - cur) * (1 - Math.exp(-rate * dt));
  }

  const MOUTH_ANCHOR = {
    fox:      [-0.0039, 0.0090, 1.46], fox_hp:      [-0.0039, 0.0090, 1.46],
    lion:     [-0.0024, 0.0103, 0.71], lion_hp:     [-0.0024, 0.0103, 0.71],
    panda:    [-0.0030, 0.0099, 1.05], panda_hp:    [-0.0030, 0.0099, 1.05],
    frog:     [-0.0033, 0.0084, 0.43], frog_hp:     [-0.0033, 0.0084, 0.43],
    pig:      [-0.0032, 0.0088, 0.55], pig_hp:      [-0.0032, 0.0088, 0.55],
    bunny:    [-0.0035, 0.0090, 0.84], bunny_hp:    [-0.0035, 0.0090, 0.84],
    cat:      [-0.0035, 0.0088, 0.66], cat_hp:      [-0.0035, 0.0088, 0.66],
    dino:     [-0.0045, 0.0085, 0.77], dino_hp:     [-0.0045, 0.0085, 0.77],
    poodle:   [-0.0036, 0.0092, 0.83], poodle_hp:   [-0.0036, 0.0092, 0.83],
    capybara: [-0.0037, 0.0096, 1.28], capybara_hp: [-0.0037, 0.0096, 1.28],
    corgi:    [-0.0029, 0.0101, 1.24], corgi_hp:    [-0.0029, 0.0101, 1.24],
    owl:      [-0.0027, 0.0078, 0.00], owl_hp:      [-0.0027, 0.0078, 0.00]
  };

  function makeProcState(initialState) {
    return {
      talkW: initialState === "talking" ? 1 : 0,
      sleepyW: initialState === "sleepy" ? 1 : 0,
      thinkW: initialState === "thinking" ? 1 : 0,
      thinkTime: 0,
      waveW: initialState === "wave" ? 1 : 0,
      waveTime: 0,
      surpW: initialState === "surprised" ? 1 : 0,
      surpTime: 0,
      clapW: initialState === "clap" ? 1 : 0,
      clapTime: 0,
      encW: initialState === "encourage" ? 1 : 0,
      encTime: 0,
      gazeYaw: 0,
      gazePitch: 0,
      lifeTime: 0,
      talkTime: 0,
      sleepyTime: 0,
      mouthOpen: 0,
      mouthSx: 0.96,
      mouthSy: 0.36,
      prevOpen: 0,
      headBeat: 0,
      gestureEnv: 0,
      headRx: 0, headRy: 0, headRz: 0,
      torsoRx: 0, torsoRy: 0, torsoRz: 0,
      armLx: 0, armLz: 0, armRx: 0, armRz: 0,
      foreL: 0, foreR: 0,
      blinkTimer: 1.8 + Math.random() * 2.6,
      blinkLeft: 0,
      doubleBlink: false,
      squashS: 0,
      squashV: 0,
      saved: null
    };
  }

  function triggerSquash(actor, vel) {
    if (!actor || !actor.proc) return;
    actor.proc.squashV = clampVal(actor.proc.squashV + vel, -2.6, 2.6);
  }

  function getBone(boneMap, name) {
    return boneMap.get(name) || boneMap.get(name.replace(/\./g, "")) || null;
  }

  function addBoneRot(bone, rx, ry, rz) {
    if (!bone || !THREE) return;
    if (!_procEuler) _procEuler = new THREE.Euler(0, 0, 0, "XYZ");
    if (!_procQuat) _procQuat = new THREE.Quaternion();
    _procEuler.set(rx, ry, rz, "XYZ");
    _procQuat.setFromEuler(_procEuler);
    bone.quaternion.multiply(_procQuat);
  }

  function smoothstep01(x) {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  }

  let _zzzTex = null;
  function getZzzTexture() {
    if (_zzzTex || !THREE) return _zzzTex;
    const cv = document.createElement("canvas");
    cv.width = 128;
    cv.height = 128;
    const ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, 128, 128);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '900 84px "Inter", "Nunito", "Arial Rounded MT Bold", system-ui, sans-serif';
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.save();
    ctx.shadowColor = "rgba(37, 99, 235, 0.28)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 5;
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 18;
    ctx.strokeText("Z", 64, 66);
    ctx.restore();
    const grad = ctx.createLinearGradient(28, 24, 100, 104);
    grad.addColorStop(0, "#60A5FA");
    grad.addColorStop(1, "#4F46E5");
    ctx.fillStyle = grad;
    ctx.fillText("Z", 64, 66);
    const tex = new THREE.CanvasTexture(cv);
    if ("colorSpace" in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    _zzzTex = tex;
    return tex;
  }

  function ensureZzzGroup(actor) {
    if (actor.zzzGroup) return actor.zzzGroup;
    if (!actor.root || !THREE) return null;
    const grp = new THREE.Group();
    grp.name = "SleepyZzzGroup";
    grp.visible = false;
    const tex = getZzzTexture();
    for (let i = 0; i < 3; i += 1) {
      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        opacity: 0
      });
      const sp = new THREE.Sprite(mat);
      sp.renderOrder = 20;
      grp.add(sp);
    }
    actor.root.add(grp);
    actor.zzzGroup = grp;
    return grp;
  }

  function updateSleepyZzz(actor, sw, drowse, sleepyTime) {
    const alphaMul = sw * drowse;
    if (alphaMul <= 0.02) {
      if (actor.zzzGroup) actor.zzzGroup.visible = false;
      return;
    }
    const grp = ensureZzzGroup(actor);
    if (!grp) return;
    grp.visible = true;
    const cfg = SPECIES_CONFIG[actor.id];
    const baseH = (cfg && cfg.height) ? cfg.height : 1.95;
    const x0 = 0.44;
    const y0 = Math.min(1.58, baseH * 0.76);
    const z0 = 0.36;
    const period = 1.65;
    for (let i = 0; i < grp.children.length; i += 1) {
      const sp = grp.children[i];
      const u = ((sleepyTime / period) + i / 3) % 1;
      const x = x0 + 0.34 * u + 0.075 * Math.sin(u * Math.PI * 2 + i * 1.4);
      const y = y0 + 0.56 * u;
      const z = z0 + 0.08 * u;
      sp.position.set(x, y, z);
      const sc = 0.17 + 0.21 * Math.pow(u, 0.75);
      sp.scale.set(sc, sc, 1);
      sp.material.rotation = -0.18 + 0.32 * Math.sin(u * Math.PI + i);
      sp.material.opacity = smoothstep01(u / 0.18) * (1 - smoothstep01((u - 0.68) / 0.32)) * alphaMul;
    }
  }

  function restoreProcPose(actor) {
    if (!actor || !actor.proc) return;
    const saved = actor.proc.saved;
    if (saved) {
      for (let i = 0; i < saved.length; i += 1) {
        const s = saved[i];
        s.bone.quaternion.copy(s.q);
        s.bone.position.copy(s.p);
        s.bone.scale.copy(s.s);
      }
      actor.proc.saved = null;
    }
    if (actor.root) {
      actor.root.position.y = 0;
      actor.root.scale.set(1, 1, 1);
    }
    if (actor.zzzGroup) {
      actor.zzzGroup.visible = false;
    }
    if (actor.thinkGroup) {
      actor.thinkGroup.visible = false;
    }
  }

  let _think3D = null;

  function getThink3DAssets() {
    if (_think3D || !THREE) return _think3D;
    const lobes = [
      [0.35, -0.02, 0.195],
      [0.21, 0.16, 0.175],
      [-0.04, 0.22, 0.215],
      [-0.27, 0.12, 0.170],
      [-0.37, -0.07, 0.180],
      [-0.13, -0.17, 0.180],
      [0.16, -0.16, 0.180]
    ];
    const rf = 0.036;
    const outerInter = function (c0, c1) {
      const x0 = c0[0], y0 = c0[1], r0 = c0[2];
      const x1 = c1[0], y1 = c1[1], r1 = c1[2];
      const dx = x1 - x0;
      const dy = y1 - y0;
      const d = Math.hypot(dx, dy);
      const a = (r0 * r0 - r1 * r1 + d * d) / (2 * d);
      const h = Math.sqrt(Math.max(0, r0 * r0 - a * a));
      const mx = x0 + (a * dx) / d;
      const my = y0 + (a * dy) / d;
      const rx = (-dy * h) / d;
      const ry = (dx * h) / d;
      const p1 = [mx + rx, my + ry];
      const p2 = [mx - rx, my - ry];
      return (p1[0] * p1[0] + p1[1] * p1[1]) >= (p2[0] * p2[0] + p2[1] * p2[1]) ? p1 : p2;
    };
    const nL = lobes.length;
    const fcs = [];
    for (let i = 0; i < nL; i += 1) {
      const c0 = lobes[i];
      const c1 = lobes[(i + 1) % nL];
      fcs.push(outerInter([c0[0], c0[1], c0[2] + rf], [c1[0], c1[1], c1[2] + rf]));
    }
    const raw = [];
    const addArc = function (cx, cy, r, a0, a1, cw) {
      let da = a1 - a0;
      if (cw) {
        while (da >= 0) da -= Math.PI * 2;
      } else {
        while (da <= 0) da += Math.PI * 2;
      }
      const segs = Math.max(6, Math.floor((Math.abs(da) * r) / 0.012));
      for (let k = 0; k < segs; k += 1) {
        const ang = a0 + (da * k) / segs;
        raw.push([cx + r * Math.cos(ang), cy + r * Math.sin(ang)]);
      }
    };
    for (let i = 0; i < nL; i += 1) {
      const x = lobes[i][0], y = lobes[i][1], r = lobes[i][2];
      const fp = fcs[(i + nL - 1) % nL];
      const fn = fcs[i];
      addArc(x, y, r, Math.atan2(fp[1] - y, fp[0] - x), Math.atan2(fn[1] - y, fn[0] - x), false);
      const nx = lobes[(i + 1) % nL][0], ny = lobes[(i + 1) % nL][1];
      addArc(fn[0], fn[1], rf, Math.atan2(y - fn[1], x - fn[0]), Math.atan2(ny - fn[1], nx - fn[0]), true);
    }
    const cum = [0];
    for (let i = 0; i < raw.length; i += 1) {
      const p0 = raw[i];
      const p1 = raw[(i + 1) % raw.length];
      cum.push(cum[cum.length - 1] + Math.hypot(p1[0] - p0[0], p1[1] - p0[1]));
    }
    const perim = cum[cum.length - 1];
    const M = 256;
    const bx = new Float64Array(M);
    const by = new Float64Array(M);
    let j = 0;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < M; i += 1) {
      const s = (perim * i) / M;
      while (j + 1 < raw.length && cum[j + 1] < s) j += 1;
      const p0 = raw[j];
      const p1 = raw[(j + 1) % raw.length];
      const seg = cum[j + 1] - cum[j];
      const u = seg > 1e-9 ? (s - cum[j]) / seg : 0;
      const vx = p0[0] + (p1[0] - p0[0]) * u;
      const vy = p0[1] + (p1[1] - p0[1]) * u;
      bx[i] = vx;
      by[i] = vy;
      if (vx < minX) minX = vx;
      if (vx > maxX) maxX = vx;
      if (vy < minY) minY = vy;
      if (vy > maxY) maxY = vy;
    }
    const cx0 = (minX + maxX) * 0.5;
    const cy0 = (minY + maxY) * 0.5;
    for (let i = 0; i < M; i += 1) {
      bx[i] -= cx0;
      by[i] -= cy0;
    }
    const Kmax = 32;
    const axc = new Float64Array(Kmax + 1);
    const axs = new Float64Array(Kmax + 1);
    const ayc = new Float64Array(Kmax + 1);
    const ays = new Float64Array(Kmax + 1);
    for (let k = 0; k <= Kmax; k += 1) {
      const w = k === 0 ? 1 / M : 2 / M;
      let sx1 = 0, sx2 = 0, sy1 = 0, sy2 = 0;
      for (let m = 0; m < M; m += 1) {
        const ang = (Math.PI * 2 * k * m) / M;
        const ck = Math.cos(ang);
        const sk = Math.sin(ang);
        sx1 += bx[m] * ck;
        sx2 += bx[m] * sk;
        sy1 += by[m] * ck;
        sy2 += by[m] * sk;
      }
      axc[k] = w * sx1;
      axs[k] = w * sx2;
      ayc[k] = w * sy1;
      ays[k] = w * sy2;
    }
    const H = 0.205;
    const GAM = 0.72;
    const R = 44;
    const T = 128;
    const stride = T + 1;
    const vCount = (R + 1) * stride;
    const positions = new Float32Array(vCount * 3);
    const normals = new Float32Array(vCount * 3);
    const cosKT = new Float64Array(stride * (Kmax + 1));
    const sinKT = new Float64Array(stride * (Kmax + 1));
    for (let ti = 0; ti <= T; ti += 1) {
      const th = (Math.PI * 2 * (ti % T)) / T;
      for (let k = 1; k <= Kmax; k += 1) {
        cosKT[ti * (Kmax + 1) + k] = Math.cos(k * th);
        sinKT[ti * (Kmax + 1) + k] = Math.sin(k * th);
      }
    }
    const rhoPow = new Float64Array(Kmax + 1);
    for (let ri = 0; ri <= R; ri += 1) {
      const phi = (Math.PI * ri) / R;
      const rho = Math.sin(phi);
      const c = Math.cos(phi);
      const isPole = ri === 0 || ri === R;
      const isEq = ri === R / 2;
      rhoPow[0] = 1;
      for (let k = 1; k <= Kmax; k += 1) rhoPow[k] = rhoPow[k - 1] * rho;
      const zVal = isEq ? 0 : H * (c >= 0 ? 1 : -1) * Math.pow(Math.abs(c), GAM);
      const dzdp = isEq || isPole ? 0 : -H * GAM * Math.pow(Math.abs(c), GAM - 1) * rho;
      for (let ti = 0; ti <= T; ti += 1) {
        const idx = ri * stride + ti;
        let px = axc[0], py = ayc[0];
        let dxdp = 0, dydp = 0, dxdt = 0, dydt = 0;
        const baseOff = ti * (Kmax + 1);
        for (let k = 1; k <= Kmax; k += 1) {
          const ck = cosKT[baseOff + k];
          const sk = sinKT[baseOff + k];
          const fx = axc[k] * ck + axs[k] * sk;
          const fy = ayc[k] * ck + ays[k] * sk;
          px += rhoPow[k] * fx;
          py += rhoPow[k] * fy;
          if (!isPole) {
            const rpPrev = rhoPow[k - 1];
            dxdp += k * rpPrev * c * fx;
            dydp += k * rpPrev * c * fy;
            dxdt += k * rhoPow[k] * (-axc[k] * sk + axs[k] * ck);
            dydt += k * rhoPow[k] * (-ayc[k] * sk + ays[k] * ck);
          }
        }
        positions[idx * 3] = px;
        positions[idx * 3 + 1] = py;
        positions[idx * 3 + 2] = zVal;
        let nx = 0, ny = 0, nz = ri === 0 ? 1 : -1;
        if (isEq) {
          const nl = Math.hypot(dydt, -dxdt) || 1;
          nx = dydt / nl;
          ny = -dxdt / nl;
          nz = 0;
        } else if (!isPole) {
          nx = -dzdp * dydt;
          ny = dzdp * dxdt;
          nz = dxdp * dydt - dydp * dxdt;
          const nl = Math.hypot(nx, ny, nz) || 1;
          nx /= nl;
          ny /= nl;
          nz /= nl;
        }
        normals[idx * 3] = nx;
        normals[idx * 3 + 1] = ny;
        normals[idx * 3 + 2] = nz;
      }
    }
    const indices = new Uint32Array(R * T * 6);
    let ptr = 0;
    for (let ri = 0; ri < R; ri += 1) {
      for (let ti = 0; ti < T; ti += 1) {
        const a = ri * stride + ti;
        const b = (ri + 1) * stride + ti;
        const cIdx = (ri + 1) * stride + ti + 1;
        const d = ri * stride + ti + 1;
        indices[ptr++] = a;
        indices[ptr++] = b;
        indices[ptr++] = cIdx;
        indices[ptr++] = a;
        indices[ptr++] = cIdx;
        indices[ptr++] = d;
      }
    }
    const cloudGeo = new THREE.BufferGeometry();
    cloudGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    cloudGeo.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
    cloudGeo.setIndex(new THREE.BufferAttribute(indices, 1));
    cloudGeo.computeBoundingBox();
    cloudGeo.computeBoundingSphere();

    const dotXs = [-0.23, 0.0, 0.23];
    const dotAnchors = dotXs.map(function (tx) {
      let bestD = Infinity;
      let bestIdx = 0;
      for (let ri = 0; ri < R / 2; ri += 1) {
        for (let ti = 0; ti < T; ti += 1) {
          const idx = ri * stride + ti;
          const d = Math.hypot(positions[idx * 3] - tx, positions[idx * 3 + 1] - (-0.01));
          if (d < bestD) {
            bestD = d;
            bestIdx = idx;
          }
        }
      }
      return {
        x: positions[bestIdx * 3],
        z: positions[bestIdx * 3 + 2],
        nx: normals[bestIdx * 3],
        ny: normals[bestIdx * 3 + 1],
        nz: normals[bestIdx * 3 + 2]
      };
    });

    const sphereGeo = new THREE.SphereGeometry(1, 24, 18);
    const shadowGeo = new THREE.CircleGeometry(1, 20);

    const MatCls = THREE.MeshPhysicalMaterial || THREE.MeshStandardMaterial;
    const whiteMat = new MatCls({
      color: "#FAFBFD",
      roughness: 0.34,
      metalness: 0.0,
      clearcoat: 0.45,
      clearcoatRoughness: 0.22
    });
    const blueMat = new MatCls({
      color: "#38B8DA",
      roughness: 0.28,
      metalness: 0.0,
      clearcoat: 0.35,
      clearcoatRoughness: 0.22,
      emissive: "#16708A",
      emissiveIntensity: 0.05
    });

    const scv = document.createElement("canvas");
    scv.width = 64;
    scv.height = 64;
    const sctx = scv.getContext("2d");
    const sgrad = sctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    sgrad.addColorStop(0.0, "rgba(15, 23, 42, 0.24)");
    sgrad.addColorStop(0.65, "rgba(15, 23, 42, 0.10)");
    sgrad.addColorStop(1.0, "rgba(15, 23, 42, 0)");
    sctx.fillStyle = sgrad;
    sctx.fillRect(0, 0, 64, 64);
    const shadowTex = new THREE.CanvasTexture(scv);
    const dotShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false
    });

    _think3D = { cloudGeo, sphereGeo, shadowGeo, whiteMat, blueMat, dotShadowMat, dotAnchors };
    return _think3D;
  }

  function ensureThinkGroup(actor) {
    if (actor.thinkGroup) return actor.thinkGroup;
    if (!actor.root || !THREE) return null;
    const a = getThink3DAssets();
    if (!a) return null;
    const grp = new THREE.Group();
    grp.name = "ThinkBubbleGroup";
    grp.visible = false;

    const trails = [];
    for (let i = 0; i < 3; i += 1) {
      const m = new THREE.Mesh(a.sphereGeo, a.whiteMat);
      m.castShadow = false;
      m.receiveShadow = false;
      grp.add(m);
      trails.push(m);
    }

    const cloudPivot = new THREE.Group();
    const cloudMesh = new THREE.Mesh(a.cloudGeo, a.whiteMat);
    cloudMesh.castShadow = false;
    cloudMesh.receiveShadow = false;
    cloudPivot.add(cloudMesh);

    const zAxis = new THREE.Vector3(0, 0, 1);
    const blueDots = [];
    for (let i = 0; i < 3; i += 1) {
      const anc = a.dotAnchors[i];
      const dg = new THREE.Group();
      const sh = new THREE.Mesh(a.shadowGeo, a.dotShadowMat);
      sh.position.set(anc.nx * 0.005, -0.018 + anc.ny * 0.005, anc.z + anc.nz * 0.005);
      sh.scale.set(0.082, 0.082, 1);
      sh.quaternion.setFromUnitVectors(zAxis, new THREE.Vector3(anc.nx, anc.ny, anc.nz));
      sh.castShadow = false;
      sh.receiveShadow = false;
      dg.add(sh);

      const dm = new THREE.Mesh(a.sphereGeo, a.blueMat);
      dm.position.set(0, 0, anc.z + 0.014);
      dm.scale.set(0.066, 0.066, 0.052);
      dm.castShadow = false;
      dm.receiveShadow = false;
      dg.add(dm);

      cloudPivot.add(dg);
      blueDots.push(dg);
    }
    grp.add(cloudPivot);

    grp.userData = { trails, cloudPivot, blueDots, dotAnchors: a.dotAnchors };
    actor.root.add(grp);
    actor.thinkGroup = grp;
    return grp;
  }

  function updateThinkBubble(actor, thw, thinkTime) {
    if (thw <= 0.02) {
      if (actor.thinkGroup) actor.thinkGroup.visible = false;
      return;
    }
    const grp = ensureThinkGroup(actor);
    if (!grp) return;
    grp.visible = true;
    const trails = grp.userData.trails;
    const cloudPivot = grp.userData.cloudPivot;
    const blueDots = grp.userData.blueDots;
    const dotAnchors = grp.userData.dotAnchors;
    const scFade = smoothstep01(thw / 0.85);
    const cfg = SPECIES_CONFIG[actor.id];
    const baseH = (cfg && cfg.height) ? cfg.height : 1.95;
    const yBase = Math.min(1.48, baseH * 0.76);
    const trailDefs = [
      [0.38, yBase + 0.16, 0.034, 0.00],
      [0.44, yBase + 0.21, 0.052, 0.10],
      [0.51, yBase + 0.27, 0.072, 0.20]
    ];
    for (let i = 0; i < 3; i += 1) {
      const tx = trailDefs[i][0], ty = trailDefs[i][1], tr = trailDefs[i][2], delay = trailDefs[i][3];
      const pop = smoothstep01((thinkTime - delay) / 0.18);
      const r = Math.max(0.0001, tr * pop * scFade);
      const m = trails[i];
      m.position.set(tx, ty + 0.010 * Math.sin(thinkTime * 2.1 - i * 0.5), 0.22);
      m.scale.set(r, r, r * 0.85);
    }
    const cloudPop = smoothstep01((thinkTime - 0.26) / 0.26);
    const popSc = 0.20 + 0.80 * cloudPop;
    const floatY = 0.024 * Math.sin(thinkTime * 2.1);
    const bSc = 1 + 0.025 * Math.sin(thinkTime * 2.1 - 0.5);
    const cs = Math.max(0.0001, 0.56 * bSc * popSc * scFade);
    cloudPivot.position.set(0.66, yBase + 0.50 + floatY, 0.22);
    cloudPivot.rotation.set(0, 0.06, 0);
    cloudPivot.scale.setScalar(cs);

    for (let i = 0; i < 3; i += 1) {
      const pulse = Math.pow(Math.max(0, Math.sin(thinkTime * 3.0 - i * 0.75)), 3);
      const dg = blueDots[i];
      dg.position.set(dotAnchors[i].x, 0.010 + 0.026 * pulse, 0);
      dg.scale.setScalar(1 + 0.12 * pulse);
    }
  }

  function getActiveExprWeight(actor) {
    if (!actor || !actor.actions) return { exprW: 0, celebrateW: 0 };
    let exprW = 0;
    const keys = ["excited", "celebrating", "sad"];
    for (let i = 0; i < keys.length; i += 1) {
      const a = actor.actions[keys[i]];
      if (a && a.isRunning()) exprW += a.getEffectiveWeight();
    }
    const ca = actor.actions.celebrating;
    const celebrateW = (ca && ca.isRunning()) ? ca.getEffectiveWeight() : 0;
    return { exprW, celebrateW };
  }

  function stepProcTimers(actor, dt, opts) {
    const p = actor.proc;
    if (!p || dt <= 0) return;
    const isSharedIdle = Boolean(opts && opts.isSharedIdle);
    p.lifeTime += dt;

    // Organic blink timer
    if (p.blinkLeft > 0) {
      p.blinkLeft -= dt;
      if (p.blinkLeft <= 0) {
        if (p.doubleBlink) {
          p.doubleBlink = false;
          p.blinkTimer = 0.085;
          p.blinkLeft = 0;
        } else {
          p.blinkTimer = 2.4 + Math.random() * 2.8;
          p.blinkLeft = 0;
        }
      }
    } else {
      p.blinkTimer -= dt;
      if (p.blinkTimer <= 0) {
        p.blinkLeft = 0.125;
        p.doubleBlink = !p.doubleBlink && Math.random() < 0.22;
      }
    }

    if (isSharedIdle) return;

    // Smooth procedural state weights
    const st = actor.currentState;
    p.talkW = expDamp(p.talkW, st === "talking" ? 1 : 0, 10, dt);
    if (p.talkW < 0.002 && st !== "talking") p.talkW = 0;
    if (p.talkW > 0.01) p.talkTime += dt;

    p.thinkW = expDamp(p.thinkW, st === "thinking" ? 1 : 0, 8, dt);
    if (p.thinkW < 0.002 && st !== "thinking") p.thinkW = 0;
    if (p.thinkW > 0.01) p.thinkTime += dt;

    p.sleepyW = expDamp(p.sleepyW, st === "sleepy" ? 1 : 0, 6.5, dt);
    if (p.sleepyW < 0.002 && st !== "sleepy") p.sleepyW = 0;
    if (p.sleepyW > 0.01) p.sleepyTime += dt;
    const sleepyCyc = (p.sleepyTime % 4.8) / 4.8;

    p.waveW = expDamp(p.waveW, st === "wave" ? 1 : 0, 9, dt);
    if (p.waveW < 0.002 && st !== "wave") p.waveW = 0;
    if (p.waveW > 0.01) p.waveTime += dt;

    p.surpW = expDamp(p.surpW, st === "surprised" ? 1 : 0, 11, dt);
    if (p.surpW < 0.002 && st !== "surprised") p.surpW = 0;
    if (p.surpW > 0.01) p.surpTime += dt;

    p.clapW = expDamp(p.clapW, st === "clap" ? 1 : 0, 10, dt);
    if (p.clapW < 0.002 && st !== "clap") p.clapW = 0;
    if (p.clapW > 0.01) p.clapTime += dt;

    p.encW = expDamp(p.encW, st === "encourage" ? 1 : 0, 8.5, dt);
    if (p.encW < 0.002 && st !== "encourage") p.encW = 0;
    if (p.encW > 0.01) p.encTime += dt;

    // Gaze spring
    const { celebrateW } = getActiveExprWeight(actor);
    const sleepyGazeMul = 1 - p.sleepyW * (sleepyCyc < 0.58 ? 0.95 : 0.35);
    const gazeFade = Math.max(0, 1 - celebrateW * 1.4) * Math.max(0, sleepyGazeMul);
    let targetYaw = 0;
    let targetPitch = 0;
    if (opts && opts.allowGaze) {
      targetYaw = clampVal(opts.gazeNx, -1, 1) * 0.34 * gazeFade;
      targetPitch = clampVal(opts.gazeNy, -1, 1) * 0.18 * gazeFade;
    }
    p.gazeYaw = expDamp(p.gazeYaw, targetYaw, 7.5, dt);
    p.gazePitch = expDamp(p.gazePitch, targetPitch, 7.5, dt);

    // Volume-preserving squash & stretch spring
    const sDt = Math.min(dt, 0.04);
    const acc = -220 * p.squashS - 16 * p.squashV;
    p.squashV += acc * sDt;
    p.squashS = clampVal(p.squashS + p.squashV * sDt, -0.14, 0.16);
    if (Math.abs(p.squashS) < 0.0004 && Math.abs(p.squashV) < 0.001) {
      p.squashS = 0;
      p.squashV = 0;
    }
  }

  function applyDuolingoMotion(actor, dt, opts) {
    if (!actor || !actor.boneMap || !actor.proc) return;
    const isSharedIdle = Boolean(opts && opts.isSharedIdle);
    const paused = Boolean(opts && opts.paused);
    if (!paused && dt > 0) {
      stepProcTimers(actor, dt, opts);
    }

    const p = actor.proc;
    const { exprW } = getActiveExprWeight(actor);
    const touched = new Set();
    const saved = [];
    const touch = (name) => {
      const b = getBone(actor.boneMap, name);
      if (b && !touched.has(b.uuid)) {
        touched.add(b.uuid);
        saved.push({ bone: b, q: b.quaternion.clone(), p: b.position.clone(), s: b.scale.clone() });
      }
      return b;
    };

    // Layer A — Organic blink (overrides idle clip's rigid blink when not in expression clip, sleepy, wave, clap, or surprised)
    if (exprW < 0.15 && p.sleepyW <= 0.15 && p.waveW <= 0.25 && p.clapW <= 0.25 && p.surpW <= 0.25) {
      const blinking = p.blinkLeft > 0;
      const eOpen = touch("F_Eye_Open");
      const eBlink = touch("F_Eye_Blink");
      const eHappy = touch("F_Eye_Happy");
      const eSad = touch("F_Eye_Sad");
      if (eOpen) eOpen.scale.setScalar(blinking ? 0.01 : 1.0);
      if (eBlink) eBlink.scale.setScalar(blinking ? 1.0 : 0.01);
      if (eHappy) eHappy.scale.setScalar(0.01);
      if (eSad) eSad.scale.setScalar(0.01);
    }

    // Layer B — Subtle micro-life breathing & curiosity sway
    const calmW = Math.max(0, 1 - exprW);
    if (calmW > 0.02) {
      const lt = p.lifeTime;
      const breath = Math.sin(lt * 2.15);
      addBoneRot(
        touch("Head"),
        0.022 * calmW * Math.sin(lt * 1.13),
        0.032 * calmW * Math.sin(lt * 0.57 + 1.1),
        0.026 * calmW * Math.sin(lt * 0.79 + 0.4)
      );
      const torso = touch("Torso");
      if (torso) {
        const bScaleXZ = 1 - 0.005 * breath * calmW;
        const bScaleY = 1 + 0.011 * breath * calmW;
        torso.scale.set(
          torso.scale.x * bScaleXZ,
          torso.scale.y * bScaleY,
          torso.scale.z * bScaleXZ
        );
      }
      const earCuriosity = 0.035 * calmW * Math.pow(Math.max(0, Math.sin(lt * 0.91 + 0.7)), 6);
      if (earCuriosity > 0.0005) {
        addBoneRot(touch("Ear1.L"), 0, 0, earCuriosity);
        addBoneRot(touch("Ear1.R"), 0, 0, -earCuriosity);
      }
    }

    let rootBounceY = 0;
    if (!isSharedIdle) {
      // Layer C — Pointer gaze tracking
      if (Math.abs(p.gazeYaw) > 0.001 || Math.abs(p.gazePitch) > 0.001) {
        addBoneRot(touch("Head"), p.gazePitch * 0.75, p.gazeYaw * 0.75, -p.gazeYaw * 0.12);
        addBoneRot(touch("Torso"), p.gazePitch * 0.25, p.gazeYaw * 0.25, 0);
        const gPerk = -p.gazePitch * 0.12;
        addBoneRot(touch("Ear1.L"), 0, 0, gPerk);
        addBoneRot(touch("Ear1.R"), 0, 0, -gPerk);
      }

      const speciesId = actor.id;

      // Layer D1 — Blended 5-viseme mouth morph + phrase-based conversational arms + speech-coupled head
      const tw = p.talkW;
      const effDt = paused ? 0 : dt;
      if (tw > 0.01) {
        const t = p.talkTime;
        const cyc = (t % 3.8) / 3.8;
        const phraseEnv = smoothstep01(cyc / 0.08) * (1 - smoothstep01((cyc - 0.78) / 0.12));
        const activeInput = (opts && opts.audioInput !== undefined) ? opts.audioInput : talkInput;
        const tgt = resolveTalkTarget(activeInput, t, phraseEnv);

        p.prevOpen = p.mouthOpen;
        const mRate = tgt.open > p.mouthOpen ? 20 : 11;
        p.mouthOpen = expDamp(p.mouthOpen, tgt.open, mRate, effDt);
        p.mouthSx = expDamp(p.mouthSx, tgt.sx, 16, effDt);
        p.mouthSy = expDamp(p.mouthSy, tgt.sy, 16, effDt);
        p.gestureEnv = expDamp(p.gestureEnv, tgt.gesture, 3.2, effDt);

        const rise = Math.max(0, p.mouthOpen - p.prevOpen);
        const beatTarget = p.mouthOpen < 0.08 ? 0 : Math.min(1, p.headBeat + rise * 3.8);
        p.headBeat = expDamp(p.headBeat, p.mouthOpen < 0.08 ? 0 : beatTarget * 0.65, 7.0, effDt);

        if (tw > 0.15 && exprW < 0.25) {
          const openAmt = p.mouthOpen * tw;
          const mIdle = touch("F_Mouth_Idle");
          const mHappy = touch("F_Mouth_Happy");
          const mSad = touch("F_Mouth_Sad");
          if (mSad) mSad.scale.setScalar(0.01);
          if (openAmt < 0.08) {
            if (mIdle) mIdle.scale.set(0.97 + 0.04 * (p.mouthSx - 0.9), 1.0, 1.0);
            if (mHappy) mHappy.scale.setScalar(0.01);
          } else {
            const a = clampVal((openAmt - 0.08) / 0.92, 0, 1);
            const sy = clampVal(0.36 + (p.mouthSy - 0.36) * (0.35 + 0.65 * a), 0.36, 1.10);
            const sx = clampVal(p.mouthSx, 0.60, 1.18);
            const [ay, az, ky] = MOUTH_ANCHOR[speciesId] || [-0.0034, 0.0090, 0.80];
            let sz = 1.0, rx = 0.0, dzExtra = 0.0;
            if (ky > 0.01) {
              sz = clampVal(sx * sx, 0.56, 1.30);
              rx = clampVal(Math.atan2(ky * (sz - sy), sy + ky * ky * sz), -0.45, 0.72);
              dzExtra = 0.00012;
            }
            const cr = Math.cos(rx), sr = Math.sin(rx);
            const dty = ay - (cr * sy * ay + sr * sz * az);
            const dtz = az - (-sr * sy * ay + cr * sz * az) + dzExtra;
            if (mIdle) mIdle.scale.setScalar(0.01);
            if (mHappy) {
              mHappy.scale.set(sx, sy, sz);
              if (rx !== 0) addBoneRot(mHappy, rx, 0, 0);
              mHappy.position.y += dty;
              mHappy.position.z += dtz;
            }
          }
        }

        const gEnergy = p.gestureEnv * tw;
        const pIdx = GESTURE_SEQ[Math.floor(t / 2.3) % GESTURE_SEQ.length];
        const pu = (t % 2.3) / 2.3;
        const bell = smoothstep01(pu / 0.26) * (1 - smoothstep01((pu - 0.66) / 0.32));
        const bellLag = smoothstep01((pu - 0.09) / 0.26) * (1 - smoothstep01((pu - 0.72) / 0.28));

        let tUaLx = 0.04, tUaLz = 0.04, tLaLx = 0.05;
        let tUaRx = 0.04, tUaRz = -0.04, tLaRx = 0.05;
        let tHeadRx = -0.010, tHeadRy = 0.0, tHeadRz = -0.055;
        if (pIdx === 0) {
          tUaRx = 0.36 * bell; tUaRz = -0.24 * bell; tLaRx = 0.28 * bell;
          tUaLx = 0.05 * bell; tUaLz = 0.05 * bell; tLaLx = 0.06 * bell;
          tHeadRy = 0.080; tHeadRz = 0.060; tHeadRx = 0.015;
        } else if (pIdx === 1) {
          tUaLx = 0.34 * bell; tUaLz = 0.22 * bell; tLaLx = 0.26 * bell;
          tUaRx = 0.06 * bell; tUaRz = -0.05 * bell; tLaRx = 0.06 * bell;
          tHeadRy = -0.080; tHeadRz = -0.060; tHeadRx = 0.015;
        } else if (pIdx === 2) {
          tUaRx = 0.30 * bell; tUaRz = -0.26 * bell; tLaRx = 0.22 * bell;
          tUaLx = 0.26 * bellLag; tUaLz = 0.24 * bellLag; tLaLx = 0.20 * bellLag;
          tHeadRy = 0.0; tHeadRz = 0.025; tHeadRx = 0.030;
        } else {
          const swB = 0.02 * Math.sin(t * 1.4);
          tUaLx = 0.04 + swB; tUaRx = 0.04 - swB;
          tUaLz = 0.04; tUaRz = -0.04;
          tLaLx = 0.05; tLaRx = 0.05;
          tHeadRy = 0.0; tHeadRz = -0.055; tHeadRx = -0.010;
        }

        const coupHeadRx = (tHeadRx * bell) * gEnergy + (-0.030 * p.mouthOpen + 0.040 * p.headBeat) * tw;
        const coupHeadRy = (tHeadRy * bell + 0.028 * Math.sin(t * 1.25)) * tw;
        const coupHeadRz = (tHeadRz * bell + 0.020 * Math.sin(t * 1.6 + 0.5)) * tw;

        p.headRx = expDamp(p.headRx, coupHeadRx, 3.6, effDt);
        p.headRy = expDamp(p.headRy, coupHeadRy, 3.6, effDt);
        p.headRz = expDamp(p.headRz, coupHeadRz, 3.6, effDt);

        p.torsoRx = expDamp(p.torsoRx, 0.38 * p.headRx, 2.4, effDt);
        p.torsoRy = expDamp(p.torsoRy, 0.38 * p.headRy, 2.4, effDt);
        p.torsoRz = expDamp(p.torsoRz, 0.38 * p.headRz, 2.4, effDt);

        p.armLx = expDamp(p.armLx, tUaLx * gEnergy, 4.8, effDt);
        p.armLz = expDamp(p.armLz, tUaLz * gEnergy, 4.8, effDt);
        p.armRx = expDamp(p.armRx, tUaRx * gEnergy, 4.8, effDt);
        p.armRz = expDamp(p.armRz, tUaRz * gEnergy, 4.8, effDt);
        p.foreL = expDamp(p.foreL, tLaLx * gEnergy, 3.4, effDt);
        p.foreR = expDamp(p.foreR, tLaRx * gEnergy, 3.4, effDt);

        addBoneRot(touch("Head"), p.headRx, p.headRy, p.headRz);
        addBoneRot(touch("Torso"), p.torsoRx, p.torsoRy, p.torsoRz);
        addBoneRot(touch("Abdomen"), 0.48 * p.torsoRx, 0.48 * p.torsoRy, 0.48 * p.torsoRz);

        const uaL = touch("UpperArm.L");
        const uaR = touch("UpperArm.R");
        const laL = touch("LowerArm.L");
        const laR = touch("LowerArm.R");
        if (speciesId === "owl" || speciesId === "owl_hp") {
          addBoneRot(uaL, 0.72 * p.armLx, 0, 0.65 * p.armLz);
          addBoneRot(uaR, 0.72 * p.armRx, 0, 0.65 * p.armRz);
        } else {
          addBoneRot(uaL, p.armLx, -0.06 * p.armLx, p.armLz);
          addBoneRot(uaR, p.armRx, 0.06 * p.armRx, p.armRz);
          addBoneRot(laL, p.foreL, 0, 0);
          addBoneRot(laR, p.foreR, 0, 0);
        }

        const earPerk = 0.040 * p.mouthOpen * tw - 0.14 * p.headRx;
        addBoneRot(touch("Ear1.L"), 0, 0, earPerk);
        addBoneRot(touch("Ear1.R"), 0, 0, -earPerk);
        addBoneRot(touch("Tail"), 0, 0.14 * tw * Math.sin(t * 2.8), 0);
        rootBounceY += 0.006 * gEnergy * (0.5 - 0.5 * Math.cos(t * 2.4));
      } else {
        p.mouthOpen = expDamp(p.mouthOpen, 0, 12, effDt);
        p.mouthSx = expDamp(p.mouthSx, 0.96, 8, effDt);
        p.mouthSy = expDamp(p.mouthSy, 0.36, 8, effDt);
        p.headBeat = expDamp(p.headBeat, 0, 8, effDt);
        p.gestureEnv = expDamp(p.gestureEnv, 0, 6, effDt);
        p.headRx = expDamp(p.headRx, 0, 5, effDt);
        p.headRy = expDamp(p.headRy, 0, 5, effDt);
        p.headRz = expDamp(p.headRz, 0, 5, effDt);
        p.torsoRx = expDamp(p.torsoRx, 0, 5, effDt);
        p.torsoRy = expDamp(p.torsoRy, 0, 5, effDt);
        p.torsoRz = expDamp(p.torsoRz, 0, 5, effDt);
        p.armLx = expDamp(p.armLx, 0, 5, effDt);
        p.armLz = expDamp(p.armLz, 0, 5, effDt);
        p.armRx = expDamp(p.armRx, 0, 5, effDt);
        p.armRz = expDamp(p.armRz, 0, 5, effDt);
        p.foreL = expDamp(p.foreL, 0, 5, effDt);
        p.foreR = expDamp(p.foreR, 0, 5, effDt);
      }

      // Layer D2 — Blended procedural thinking
      const thw = p.thinkW;
      if (thw > 0.01) {
        const t = p.lifeTime;
        if (thw > 0.25 && tw <= 0.15 && exprW < 0.25) {
          const mIdle = touch("F_Mouth_Idle");
          const mHappy = touch("F_Mouth_Happy");
          const mSad = touch("F_Mouth_Sad");
          if (mIdle) mIdle.scale.setScalar(1.0);
          if (mHappy) mHappy.scale.setScalar(0.01);
          if (mSad) mSad.scale.setScalar(0.01);
        }

        const sway = Math.sin(t * 1.35);
        const nod = Math.sin(t * 1.9 + 0.3);
        addBoneRot(touch("Head"), thw * (-0.24 + 0.035 * nod), thw * (0.10 + 0.08 * Math.sin(t * 0.85 + 0.4)), thw * (-0.18 - 0.03 * sway));
        addBoneRot(touch("Torso"), thw * -0.04, thw * (0.03 + 0.03 * Math.sin(t * 0.85)), thw * (-0.05 - 0.015 * sway));
        addBoneRot(touch("Abdomen"), thw * -0.015, thw * 0.015 * Math.sin(t * 0.85), thw * (-0.02 - 0.01 * sway));

        const uaL = touch("UpperArm.L");
        const uaR = touch("UpperArm.R");
        const laL = touch("LowerArm.L");
        const laR = touch("LowerArm.R");
        if (speciesId === "owl" || speciesId === "owl_hp") {
          addBoneRot(uaR, thw * (1.65 + 0.05 * nod), thw * 0.25, thw * 1.05);
          addBoneRot(uaL, thw * (0.14 + 0.03 * sway), 0, thw * -0.18);
        } else {
          addBoneRot(uaR, thw * (1.65 + 0.04 * nod), thw * 0.40, thw * 1.30);
          addBoneRot(laR, thw * (0.05 + 0.06 * Math.sin(t * 2.2)), 0, thw * -0.20);
          addBoneRot(uaL, thw * (0.14 + 0.03 * sway), 0, thw * -0.22);
          addBoneRot(laL, thw * 0.10, 0, thw * -0.20);
        }

        const earPerk = thw * 0.085 * (0.5 + 0.5 * Math.sin(t * 1.8));
        addBoneRot(touch("Ear1.L"), 0, 0, earPerk * 0.6);
        addBoneRot(touch("Ear1.R"), 0, 0, -earPerk);
        addBoneRot(touch("Tail"), 0, thw * 0.14 * Math.sin(t * 1.7), 0);
        rootBounceY += thw * 0.008 * Math.sin(t * 1.9);
        updateThinkBubble(actor, thw, p.thinkTime);
      } else if (actor.thinkGroup) {
        actor.thinkGroup.visible = false;
      }

      // Layer D3 — Blended procedural sleepy / inactivity wave-nudge
      const sw = p.sleepyW;
      var extraSquash = 0;
      if (sw > 0.01) {
        const t = p.sleepyTime;
        const cyc = (t % 4.8) / 4.8;
        const side = (Math.floor(t / 4.8) % 2 === 0) ? 1 : -1;
        const drowse = smoothstep01(cyc / 0.14) * (1 - smoothstep01((cyc - 0.54) / 0.04));
        const yawn = smoothstep01((cyc - 0.16) / 0.05) * (1 - smoothstep01((cyc - 0.30) / 0.05));
        const wake = smoothstep01((cyc - 0.58) / 0.03) * (1 - smoothstep01((cyc - 0.79) / 0.05));
        const joltU = Math.min(1, Math.max(0, (cyc - 0.58) / 0.08));
        const jolt = Math.sin(joltU * Math.PI);
        const pause = smoothstep01((cyc - 0.82) / 0.05) * (1 - smoothstep01((cyc - 0.96) / 0.04));

        const headRx = sw * (drowse * (0.26 + 0.045 * Math.sin(cyc * 18)) - yawn * 0.18 - 0.11 * jolt);
        const headRy = sw * wake * 0.22 * Math.sin(((cyc - 0.58) / 0.24) * Math.PI * 2);
        const headRz = sw * (drowse * side * (0.18 + 0.03 * Math.sin(cyc * 10)) + pause * (-side) * 0.09);
        addBoneRot(touch("Head"), headRx, headRy, headRz);

        const torso = touch("Torso");
        addBoneRot(torso, sw * drowse * 0.095, 0, sw * drowse * side * 0.055);
        if (torso) {
          const sBreath = Math.sin(t * 1.45) * drowse * sw;
          torso.scale.set(
            torso.scale.x * (1 - 0.010 * sBreath),
            torso.scale.y * (1 + 0.020 * sBreath),
            torso.scale.z * (1 - 0.010 * sBreath)
          );
        }
        addBoneRot(touch("Abdomen"), sw * drowse * 0.05, 0, 0);

        const uaL = touch("UpperArm.L");
        const uaR = touch("UpperArm.R");
        const laR = touch("LowerArm.R");
        const waveAmp = wake * sw;
        if (speciesId === "owl" || speciesId === "owl_hp") {
          addBoneRot(uaL, -0.06 * drowse * sw + 0.25 * waveAmp, 0, 0.06 * drowse * sw);
          addBoneRot(uaR, -0.06 * drowse * sw + 0.65 * waveAmp + 0.16 * waveAmp * Math.sin(t * 18), 0, -0.06 * drowse * sw - 0.25 * waveAmp);
        } else {
          addBoneRot(uaL, -0.10 * drowse * sw, 0, 0.10 * drowse * sw);
          addBoneRot(uaR, -0.10 * drowse * sw + 0.88 * waveAmp, 0, -0.10 * drowse * sw - 0.34 * waveAmp + 0.22 * waveAmp * Math.sin(t * 18));
          addBoneRot(laR, 0.35 * waveAmp, 0, 0.20 * waveAmp * Math.sin(t * 18 - 0.4));
        }

        addBoneRot(touch("Ear1.L"), 0, 0, (-0.22 * drowse + 0.14 * wake) * sw);
        addBoneRot(touch("Ear1.R"), 0, 0, (0.22 * drowse - 0.14 * wake) * sw);
        addBoneRot(touch("Tail"), 0, 0.08 * sw * Math.sin(t * 1.2), 0);

        if (sw > 0.15 && exprW < 0.25) {
          const eyesClosed = cyc >= 0.06 && cyc < 0.58;
          const eOpen = touch("F_Eye_Open");
          const eBlink = touch("F_Eye_Blink");
          const eHappy = touch("F_Eye_Happy");
          const eSad = touch("F_Eye_Sad");
          if (eOpen) eOpen.scale.setScalar(eyesClosed ? 0.01 : 1.0);
          if (eBlink) eBlink.scale.setScalar(eyesClosed ? 1.0 : 0.01);
          if (eHappy) eHappy.scale.setScalar(0.01);
          if (eSad) eSad.scale.setScalar(0.01);

          if (tw <= 0.15 && thw <= 0.15) {
            const mOpen = (cyc >= 0.18 && cyc <= 0.31) || (cyc >= 0.65 && cyc <= 0.77);
            const mIdle = touch("F_Mouth_Idle");
            const mHappy = touch("F_Mouth_Happy");
            const mSad = touch("F_Mouth_Sad");
            if (mIdle) mIdle.scale.setScalar(mOpen ? 0.01 : 1.0);
            if (mHappy) mHappy.scale.setScalar(mOpen ? 1.0 : 0.01);
            if (mSad) mSad.scale.setScalar(0.01);
          }
        }
        extraSquash = (-0.025 * drowse + 0.075 * jolt) * sw;
        updateSleepyZzz(actor, sw, drowse, p.sleepyTime);
      } else if (actor.zzzGroup) {
        actor.zzzGroup.visible = false;
      }

      const isOwl = speciesId === "owl" || speciesId === "owl_hp";

      // Layer D4 — Procedural wave (Chào đón)
      const wv = p.waveW;
      if (wv > 0.01) {
        const t = p.waveTime;
        const cyc = (t % 2.4) / 2.4;
        const env = smoothstep01(cyc / 0.14) * (1 - smoothstep01((cyc - 0.80) / 0.18));
        const wA = wv * env;
        addBoneRot(touch("Head"), (-0.05 + 0.03 * Math.sin(t * 5.2)) * wA, 0.08 * wA, -0.14 * wA);
        addBoneRot(touch("Torso"), -0.02 * wA, 0.04 * wA, -0.05 * wA);
        const uaL = touch("UpperArm.L");
        const uaR = touch("UpperArm.R");
        const laR = touch("LowerArm.R");
        if (isOwl) {
          addBoneRot(uaR, (0.78 + 0.22 * Math.sin(t * 14)) * wA, 0, 0.16 * wA);
          addBoneRot(uaL, 0.18 * wA, 0, -0.10 * wA);
        } else {
          addBoneRot(uaR, (1.08 + 0.20 * Math.sin(t * 14)) * wA, 0, 0.18 * wA);
          addBoneRot(laR, (0.36 + 0.30 * Math.sin(t * 14 - 0.5)) * wA, 0, 0.14 * wA);
          addBoneRot(uaL, 0.14 * wA, 0, -0.10 * wA);
        }
        addBoneRot(touch("Ear1.L"), 0, 0, 0.12 * wA);
        addBoneRot(touch("Ear1.R"), 0, 0, -0.12 * wA);
        addBoneRot(touch("Tail"), 0, 0.26 * Math.sin(t * 9.5) * wA, 0);
        rootBounceY += 0.022 * wA * Math.abs(Math.sin(t * 5.2));
        if (wv > 0.25 && exprW < 0.25 && tw <= 0.15) {
          const eOpen = touch("F_Eye_Open");
          const eBlink = touch("F_Eye_Blink");
          const eHappy = touch("F_Eye_Happy");
          const eSad = touch("F_Eye_Sad");
          const happyEye = env > 0.35;
          if (eOpen) eOpen.scale.setScalar(happyEye ? 0.01 : 1.0);
          if (eBlink) eBlink.scale.setScalar(0.01);
          if (eHappy) eHappy.scale.setScalar(happyEye ? 1.0 : 0.01);
          if (eSad) eSad.scale.setScalar(0.01);

          const mIdle = touch("F_Mouth_Idle");
          const mHappy = touch("F_Mouth_Happy");
          const mSad = touch("F_Mouth_Sad");
          const openM = env > 0.22;
          if (mIdle) mIdle.scale.setScalar(openM ? 0.01 : 1.0);
          if (mHappy) mHappy.scale.setScalar(openM ? 1.0 : 0.01);
          if (mSad) mSad.scale.setScalar(0.01);
        }
      }

      // Layer D5 — Procedural surprised (Ngạc nhiên)
      const suw = p.surpW;
      if (suw > 0.01) {
        const t = p.surpTime;
        const cyc = (t % 1.9) / 1.9;
        const pop = smoothstep01(cyc / 0.10) * (1 - smoothstep01((cyc - 0.74) / 0.22));
        const jump = Math.sin(Math.min(1, cyc / 0.22) * Math.PI);
        const sA = suw * pop;
        addBoneRot(touch("Head"), (-0.18 + 0.04 * Math.sin(t * 9)) * sA, 0.06 * Math.sin(t * 4.5) * sA, -0.08 * sA);
        addBoneRot(touch("Torso"), -0.09 * sA, 0, -0.03 * sA);
        const uaL = touch("UpperArm.L");
        const uaR = touch("UpperArm.R");
        const laL = touch("LowerArm.L");
        const laR = touch("LowerArm.R");
        if (isOwl) {
          addBoneRot(uaL, 0.85 * sA, 0, -0.18 * sA);
          addBoneRot(uaR, 0.85 * sA, 0, 0.18 * sA);
        } else {
          addBoneRot(uaL, 1.05 * sA, 0, -0.22 * sA);
          addBoneRot(uaR, 1.05 * sA, 0, 0.22 * sA);
          addBoneRot(laL, 0.35 * sA, 0, -0.12 * sA);
          addBoneRot(laR, 0.35 * sA, 0, 0.12 * sA);
        }
        addBoneRot(touch("Ear1.L"), 0, 0, 0.28 * sA);
        addBoneRot(touch("Ear1.R"), 0, 0, -0.28 * sA);
        addBoneRot(touch("Tail"), 0, 0.22 * Math.sin(t * 14) * sA, 0);
        rootBounceY += 0.11 * suw * jump;
        extraSquash += (0.11 * jump - 0.03 * pop) * suw;
        if (suw > 0.25 && exprW < 0.25 && tw <= 0.15) {
          const eOpen = touch("F_Eye_Open");
          const eBlink = touch("F_Eye_Blink");
          const eHappy = touch("F_Eye_Happy");
          const eSad = touch("F_Eye_Sad");
          if (eOpen) eOpen.scale.setScalar(1.0);
          if (eBlink) eBlink.scale.setScalar(0.01);
          if (eHappy) eHappy.scale.setScalar(0.01);
          if (eSad) eSad.scale.setScalar(0.01);

          const mIdle = touch("F_Mouth_Idle");
          const mHappy = touch("F_Mouth_Happy");
          const mSad = touch("F_Mouth_Sad");
          if (mSad) mSad.scale.setScalar(0.01);
          if (pop > 0.18) {
            const sx = 0.62;
            const sy = 0.88 * clampVal(pop, 0.45, 1.0);
            const [ay, az, ky] = MOUTH_ANCHOR[speciesId] || [-0.0034, 0.0090, 0.80];
            let sz = 1.0, rx = 0.0, dzExtra = 0.0;
            if (ky > 0.01) {
              sz = clampVal(sx * sx, 0.56, 1.30);
              rx = clampVal(Math.atan2(ky * (sz - sy), sy + ky * ky * sz), -0.45, 0.72);
              dzExtra = 0.00012;
            }
            const cr = Math.cos(rx), sr = Math.sin(rx);
            const dty = ay - (cr * sy * ay + sr * sz * az);
            const dtz = az - (-sr * sy * ay + cr * sz * az) + dzExtra;
            if (mIdle) mIdle.scale.setScalar(0.01);
            if (mHappy) {
              mHappy.scale.set(sx, sy, sz);
              if (rx !== 0) addBoneRot(mHappy, rx, 0, 0);
              mHappy.position.y += dty;
              mHappy.position.z += dtz;
            }
          } else {
            if (mIdle) mIdle.scale.setScalar(1.0);
            if (mHappy) mHappy.scale.setScalar(0.01);
          }
        }
      }

      // Layer D6 — Procedural clap (Vỗ tay khen)
      const cw = p.clapW;
      if (cw > 0.01) {
        const t = p.clapTime;
        const cyc = (t % 2.2) / 2.2;
        const env = smoothstep01(cyc / 0.12) * (1 - smoothstep01((cyc - 0.84) / 0.14));
        const beat = 0.5 - 0.5 * Math.cos(t * 15.0);
        const cA = cw * env;
        addBoneRot(touch("Head"), (-0.05 + 0.06 * beat) * cA, 0, 0.07 * Math.sin(t * 7.5) * cA);
        addBoneRot(touch("Torso"), -0.03 * cA, 0, 0.025 * Math.sin(t * 7.5) * cA);
        const uaL = touch("UpperArm.L");
        const uaR = touch("UpperArm.R");
        const laL = touch("LowerArm.L");
        const laR = touch("LowerArm.R");
        if (isOwl) {
          addBoneRot(uaL, (0.30 + 0.14 * beat) * cA, 0, -(0.65 + 0.85 * beat) * cA);
          addBoneRot(uaR, (0.30 + 0.14 * beat) * cA, 0, (0.65 + 0.85 * beat) * cA);
        } else {
          addBoneRot(uaL, 0.28 * cA, 0, -(0.88 + 0.68 * beat) * cA);
          addBoneRot(uaR, 0.28 * cA, 0, (0.88 + 0.68 * beat) * cA);
          addBoneRot(laL, 0.08 * cA, 0, -(0.35 + 0.55 * beat) * cA);
          addBoneRot(laR, 0.08 * cA, 0, (0.35 + 0.55 * beat) * cA);
        }
        addBoneRot(touch("Ear1.L"), 0, 0, (0.08 + 0.08 * beat) * cA);
        addBoneRot(touch("Ear1.R"), 0, 0, -(0.08 + 0.08 * beat) * cA);
        addBoneRot(touch("Tail"), 0, 0.28 * Math.sin(t * 11) * cA, 0);
        rootBounceY += 0.038 * cA * beat;
        extraSquash += (0.045 * beat - 0.020) * cA;
        if (cw > 0.25 && exprW < 0.25 && tw <= 0.15) {
          const eOpen = touch("F_Eye_Open");
          const eBlink = touch("F_Eye_Blink");
          const eHappy = touch("F_Eye_Happy");
          const eSad = touch("F_Eye_Sad");
          if (eOpen) eOpen.scale.setScalar(0.01);
          if (eBlink) eBlink.scale.setScalar(0.01);
          if (eHappy) eHappy.scale.setScalar(1.0);
          if (eSad) eSad.scale.setScalar(0.01);

          const mIdle = touch("F_Mouth_Idle");
          const mHappy = touch("F_Mouth_Happy");
          const mSad = touch("F_Mouth_Sad");
          if (mIdle) mIdle.scale.setScalar(0.01);
          if (mHappy) mHappy.scale.setScalar(1.0);
          if (mSad) mSad.scale.setScalar(0.01);
        }
      }

      // Layer D7 — Procedural encourage (Động viên)
      const ew = p.encW;
      if (ew > 0.01) {
        const t = p.encTime;
        const cyc = (t % 2.5) / 2.5;
        const nodP = smoothstep01(cyc / 0.12) * (1 - smoothstep01((cyc - 0.38) / 0.10));
        const pump = smoothstep01((cyc - 0.40) / 0.10) * (1 - smoothstep01((cyc - 0.84) / 0.14));
        const pulse = 0.5 + 0.5 * Math.sin((cyc - 0.44) * Math.PI * 5);
        addBoneRot(touch("Head"), (0.09 * nodP + 0.09 * Math.sin(cyc * Math.PI * 6) * nodP - 0.05 * pump) * ew, 0.06 * pump * ew, (0.14 * nodP - 0.07 * pump) * ew);
        addBoneRot(touch("Torso"), (0.04 * nodP - 0.02 * pump) * ew, 0.03 * pump * ew, (0.05 * nodP - 0.03 * pump) * ew);
        const uaL = touch("UpperArm.L");
        const uaR = touch("UpperArm.R");
        const laL = touch("LowerArm.L");
        const laR = touch("LowerArm.R");
        if (isOwl) {
          addBoneRot(uaR, (0.15 * nodP + (0.68 + 0.20 * pulse) * pump) * ew, 0, (0.14 * nodP + 0.20 * pump) * ew);
          addBoneRot(uaL, (0.15 * nodP + 0.24 * pump) * ew, 0, (-0.14 * nodP - 0.12 * pump) * ew);
        } else {
          addBoneRot(uaR, (0.18 * nodP + (0.78 + 0.26 * pulse) * pump) * ew, 0, (0.22 * nodP + 0.28 * pump) * ew);
          addBoneRot(laR, (0.14 * nodP + (0.30 + 0.16 * pulse) * pump) * ew, 0, (0.16 * nodP + 0.28 * pump) * ew);
          addBoneRot(uaL, (0.16 * nodP + 0.24 * pump) * ew, 0, (-0.22 * nodP - 0.18 * pump) * ew);
          addBoneRot(laL, (0.14 * nodP + 0.18 * pump) * ew, 0, -0.14 * nodP * ew);
        }
        addBoneRot(touch("Ear1.L"), 0, 0, (-0.08 * nodP + 0.12 * pump) * ew);
        addBoneRot(touch("Ear1.R"), 0, 0, (0.08 * nodP - 0.12 * pump) * ew);
        addBoneRot(touch("Tail"), 0, 0.20 * Math.sin(t * 7.5) * ew, 0);
        rootBounceY += 0.024 * ew * pump * pulse;
        extraSquash += 0.035 * ew * pump * pulse;
        if (ew > 0.25 && exprW < 0.25 && tw <= 0.15) {
          const mIdle = touch("F_Mouth_Idle");
          const mHappy = touch("F_Mouth_Happy");
          const mSad = touch("F_Mouth_Sad");
          const cheerM = cyc >= 0.44 && cyc <= 0.88;
          if (mIdle) mIdle.scale.setScalar(cheerM ? 0.01 : 1.0);
          if (mHappy) mHappy.scale.setScalar(cheerM ? 1.0 : 0.01);
          if (mSad) mSad.scale.setScalar(0.01);
        }
      }
    }

    p.saved = saved;

    if (actor.root) {
      actor.root.position.y = rootBounceY;
      // Layer E — Volume-preserving squash & stretch (feet grounded at y=0)
      if (!isSharedIdle) {
        const totalSquash = clampVal(p.squashS + (extraSquash || 0), -0.14, 0.16);
        if (Math.abs(totalSquash) > 0.0005) {
          const sy = 1 + totalSquash;
          const sxz = 1 / Math.sqrt(Math.max(0.65, sy));
          actor.root.scale.set(sxz, sy, sxz);
        }
      }
    }
  }

  function ensureEmbeddedBundle() {
    if (window.__TN_EMBEDDED_GLB) return Promise.resolve(window.__TN_EMBEDDED_GLB);
    const needsEmbedded =
      window.location.protocol === "file:" ||
      new URLSearchParams(window.location.search).has("standalone");
    if (!needsEmbedded) return Promise.resolve(null);
    if (embeddedPromise) return embeddedPromise;
    embeddedPromise = new Promise((resolve) => {
      const s = document.createElement("script");
      s.src = EMBEDDED_SCRIPT_URL;
      s.onload = () => resolve(window.__TN_EMBEDDED_GLB || null);
      s.onerror = () => resolve(null);
      document.head.appendChild(s);
    });
    return embeddedPromise;
  }

  function b64ToBuffer(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes.buffer;
  }

  function parseGltfBuffer(buf) {
    return new Promise((resolve, reject) => {
      gltfLoader.parse(buf, "", resolve, reject);
    });
  }

  function getPoster(id) {
    if (posterCache.has(id)) return posterCache.get(id);
    const cfg = SPECIES_CONFIG[id];
    if (!cfg) return null;
    const img = new Image();
    img.src = cfg.poster;
    img.onload = () => {
      instances.forEach((el) => {
        if (el._tn3d && el._tn3d.id === id && !el._tn3d.has3DFrame) {
          drawPoster(el, id);
        }
      });
    };
    posterCache.set(id, img);
    return img;
  }

  function drawPoster(el, id) {
    const img = getPoster(id);
    if (!img || !img.complete || !img.naturalWidth || !el.ctx || !el.canvas) return false;
    const w = el.canvas.width;
    const h = el.canvas.height;
    el.ctx.clearRect(0, 0, w, h);
    el.ctx.drawImage(img, 0, 0, w, h);
    return true;
  }

  function createShadowTexture() {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, "rgba(15, 23, 42, 0.20)");
    grad.addColorStop(0.55, "rgba(15, 23, 42, 0.08)");
    grad.addColorStop(1, "rgba(15, 23, 42, 0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  function setCameraOrbit(yaw, pitch, dist) {
    if (!camera) return;
    const d = dist || DEFAULT_DIST;
    const cosP = Math.cos(pitch);
    const x = d * cosP * Math.sin(yaw);
    const y = TARGET_Y + d * Math.sin(pitch);
    const z = d * cosP * Math.cos(yaw);
    camera.position.set(x, y, z);
    camera.lookAt(0, TARGET_Y, 0);
  }

  function styleWardrobeMaterial(m) {
    if (!m) return;
    const nm = m.name || "";
    if (nm.startsWith("W_GlassLens")) {
      m.transparent = true;
      m.opacity = 0.16;
      m.depthWrite = false;
      m.roughness = 0.12;
      m.metalness = 0.0;
    } else if (nm.startsWith("W_ShadeLens") || nm.startsWith("W_CatEyeLens")) {
      m.roughness = 0.10;
      m.metalness = 0.10;
    } else if (nm.startsWith("W_CatEyeFrame")) {
      m.roughness = 0.22;
      m.metalness = 0.05;
    } else if (nm.startsWith("W_Gold") || nm.startsWith("W_FrameGold")) {
      m.roughness = 0.36;
      m.metalness = 0.25;
    } else if (nm.startsWith("W_AstroSilver")) {
      m.roughness = 0.30;
      m.metalness = 0.35;
    } else {
      m.metalness = 0;
      m.metalnessMap = null;
      m.roughness = 0.72;
    }
    m.flatShading = false;
    m.needsUpdate = true;
  }

  function loadWardrobe() {
    if (wardrobeTemplates) return Promise.resolve(wardrobeTemplates);
    if (wardrobePromise) return wardrobePromise;
    if (!gltfLoader) return Promise.resolve(null);

    wardrobePromise = ensureEmbeddedBundle()
      .then(() => {
        const embedded = window.__TN_EMBEDDED_GLB && window.__TN_EMBEDDED_GLB.wardrobe;
        return embedded
          ? parseGltfBuffer(b64ToBuffer(embedded))
          : gltfLoader.loadAsync(WARDROBE_URL);
      })
      .then((gltf) => {
        const map = new Map();
        const wArm = gltf.scene.getObjectByName("CharacterArmature") || gltf.scene;
        const candidates = [];
        wArm.children.forEach((c) => candidates.push(c));
        gltf.scene.children.forEach((c) => {
          if (c !== wArm) candidates.push(c);
        });
        candidates.forEach((child) => {
          if (
            child.name.startsWith("Outfit_") ||
            child.name.startsWith("Hat_") ||
            child.name.startsWith("Glasses_") ||
            child.name.startsWith("Bag_") ||
            child.name.startsWith("Shoes_")
          ) {
            child.traverse((o) => {
              if (o.isMesh) {
                o.frustumCulled = false;
                const mats = Array.isArray(o.material) ? o.material : [o.material];
                mats.forEach(styleWardrobeMaterial);
              }
            });
            map.set(child.name, child);
          }
        });
        console.log("[TruongNhaAvatar3D] Loaded HP wardrobe items:", map.size, [...map.keys()]);
        wardrobeTemplates = map;
        wakeLoop();
        return map;
      })
      .catch((err) => {
        console.warn("[TruongNhaAvatar3D] Failed to load wardrobe", err);
        wardrobePromise = null;
        return null;
      });
    return wardrobePromise;
  }

  function applyItemGeometryOffset(geom, sp, name) {
    const pos = geom.attributes && geom.attributes.position;
    if (!pos) return;
    if (name === "Hat_red-scarf") {
      const o = W_SCF_OFF[sp];
      if (!o) return;
      const [px, py, pz] = W_SCF_PIVOT;
      for (let i = 0; i < pos.count; i += 1) {
        pos.setXYZ(
          i,
          px + (pos.getX(i) - px) * o.sx,
          py + (pos.getY(i) - py) * o.sy + o.dy,
          pz + (pos.getZ(i) - pz) * o.sz + o.dz
        );
      }
    } else if (name === "Hat_headphones") {
      const o = W_HPH_OFF[sp];
      if (!o) return;
      const [px, py, pz] = W_HPH_PIVOT;
      const rx = o.rx || 0;
      const cr = Math.cos(rx);
      const sr = Math.sin(rx);
      for (let i = 0; i < pos.count; i += 1) {
        const lx = (pos.getX(i) - px) * o.sx;
        const ly = (pos.getY(i) - py) * o.sy;
        const lz = (pos.getZ(i) - pz) * o.sz;
        pos.setXYZ(
          i,
          px + lx,
          py + (ly * cr - lz * sr) + o.dy,
          pz + (ly * sr + lz * cr) + o.dz
        );
      }
    } else if (name === "Hat_babushka") {
      const o = W_BAB_OFF[sp];
      if (!o) return;
      const [px, py, pz] = W_BAB_PIVOT;
      for (let i = 0; i < pos.count; i += 1) {
        pos.setXYZ(
          i,
          px + (pos.getX(i) - px) * o.sx,
          py + (pos.getY(i) - py) * o.sy + o.dy,
          pz + (pos.getZ(i) - pz) * o.sz + o.dz
        );
      }
    } else if (name.startsWith("Hat_")) {
      const so = W_HAT_OFF[sp];
      if (!so) return;
      const hKey = name.slice(4);
      const o = so[hKey] || so.default;
      const [px, py, pz] = W_HAT_PIVOT;
      for (let i = 0; i < pos.count; i += 1) {
        pos.setXYZ(
          i,
          px + (pos.getX(i) - px) * o.s,
          py + (pos.getY(i) - py) * o.s + o.dy,
          pz + (pos.getZ(i) - pz) * o.s + o.dz
        );
      }
    } else if (name.startsWith("Glasses_")) {
      const o = W_GLS_OFF[sp];
      if (!o) return;
      const [px, py, pz] = W_GLS_PIVOT;
      for (let i = 0; i < pos.count; i += 1) {
        pos.setXYZ(
          i,
          px + (pos.getX(i) - px) * o.sx,
          py + (pos.getY(i) - py) * o.sy + o.dy,
          pz + (pos.getZ(i) - pz) * o.sz + o.dz
        );
      }
    } else if (name.startsWith("Outfit_") || name.startsWith("Bag_")) {
      const o = W_OUTFIT_OFF[sp];
      if (!o) return;
      const bo = name.startsWith("Bag_") ? W_BAG_OFF[sp] : null;
      const ss = (t) => {
        const c = Math.max(0, Math.min(1, t));
        return c * c * (3 - 2 * c);
      };
      for (let i = 0; i < pos.count; i += 1) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const tT = ss((y - 0.35) / 0.30);
        const tS = ss((y - 1.10) / 0.28);
        let sx = o.sxFoot + (o.sxTorso - o.sxFoot) * tT + (o.sxShoulder - o.sxTorso) * tS;
        if (o.sxCollar != null && y > 1.22 && Math.abs(x) < 0.36) {
          const wc = ss((y - 1.22) / 0.14) * (1 - ss((Math.abs(x) - 0.20) / 0.16));
          sx = sx * (1 - wc) + o.sxCollar * wc;
        }
        if (o.sxSleeveTip != null && y > 1.10 && Math.abs(x) > 0.48) {
          const ws = ss((y - 1.10) / 0.14) * ss((Math.abs(x) - 0.48) / 0.26);
          sx = sx * (1 - ws) + o.sxSleeveTip * ws;
        }
        const dyC = o.dyCollar || 0;
        const dyS = (o.dySleeve || 0) * ss((y - 1.02) / 0.18) * ss((Math.abs(x) - 0.34) / 0.18);
        let yOut = y - dyC * ss((y - 0.35) / 1.00) + dyS;
        if (o.dyCrotch && name.startsWith("Outfit_") && y > 0.245) {
          const wH = ss((y - 0.245) / 0.04) * (1 - ss((y - 0.32) / 0.24));
          const wCtr = 1 - 0.55 * ss((Math.abs(x) - 0.20) / 0.26);
          yOut -= o.dyCrotch * wH * wCtr;
        }
        let szEff = o.sz;
        let dzEff = o.dz || 0;
        if (o.szTorso != null) {
          const wBody = ss((y - (o.wBodyY0 != null ? o.wBodyY0 : 0.24)) / (o.wBodySpan != null ? o.wBodySpan : 0.16));
          const wBelly = Math.exp(-Math.pow((y - 0.68) / 0.42, 2));
          const wLow = Math.exp(-Math.pow((y - 0.38) / 0.22, 2));
          szEff = o.sz + (o.szTorso - o.sz) * wBody + (o.szBelly || 0) * wBelly * wBody + (o.szLow || 0) * wLow * wBody;
          dzEff += (o.dzBelly || 0) * wBelly * wBody;
        }
        let zOut = z * szEff + dzEff;
        if (o.dzBack && name.startsWith("Outfit_") && z < 0 && y > 0.45) {
          const wBack = ss(-z / 0.32) * ss((y - 0.45) / 0.28) * (1 - 0.80 * ss((Math.abs(x) - 0.24) / 0.26));
          zOut += o.dzBack * wBack;
        }
        let yFinal = yOut;
        let zFinal = zOut;
        if (bo) {
          const wPack = ss((-z - 0.18) / 0.16);
          const yPacked = 1.44 + (yOut - 1.44) * bo.syPack + bo.dyPack;
          yFinal = yOut * (1 - wPack) + yPacked * wPack;
          zFinal = zOut + bo.dzPack * wPack;
        }
        pos.setXYZ(i, x * sx, yFinal, zFinal);
      }
    } else if (name.startsWith("Shoes_")) {
      const o = W_SHOE_OFF[sp];
      if (!o) return;
      for (let i = 0; i < pos.count; i += 1) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const sgn = x >= 0 ? 1 : -1;
        const cx = sgn * 0.380;
        pos.setXYZ(i, cx + sgn * o.dx + (x - cx) * o.s, y * o.s, z * o.s);
      }
    }
    pos.needsUpdate = true;
    geom.computeBoundingSphere();
    geom.computeBoundingBox();
  }

  function getOrAttachWardrobeItem(actor, itemName) {
    if (actor.wardrobe.has(itemName)) return actor.wardrobe.get(itemName);
    if (!wardrobeTemplates || !wardrobeTemplates.has(itemName)) return null;

    const src = wardrobeTemplates.get(itemName);
    const cloned = src.clone(true);
    const targetBones = actor.boneMap;
    const refBind = actor.refBindMatrix;

    const srcMeshes = [];
    const dstMeshes = [];
    src.traverse((o) => { if (o.isSkinnedMesh) srcMeshes.push(o); });
    cloned.traverse((o) => { if (o.isSkinnedMesh) dstMeshes.push(o); });

    for (let i = 0; i < dstMeshes.length; i += 1) {
      const sm = srcMeshes[i];
      const cm = dstMeshes[i];
      cm.geometry = sm.geometry.clone();
      prepareOutfitOverrideData(cm, itemName);
      applyItemGeometryOffset(cm.geometry, actor.offKey, itemName);
      const newBones = sm.skeleton.bones.map((b) => targetBones.get(b.name) || b);
      const newInverses = sm.skeleton.boneInverses.map((m) => m.clone());
      cm.bind(new THREE.Skeleton(newBones, newInverses), refBind ? refBind.clone() : cm.bindMatrix.clone());
      cm.frustumCulled = false;
      const cloneAndStyleMat = (mat) => {
        if (!mat) return mat;
        const c = typeof mat.clone === "function" ? mat.clone() : mat;
        styleWardrobeMaterial(c);
        if (c.color && typeof c.color.clone === "function") {
          c.userData = c.userData || {};
          c.userData.origColor = c.color.clone();
        }
        return c;
      };
      cm.material = Array.isArray(cm.material)
        ? cm.material.map(cloneAndStyleMat)
        : cloneAndStyleMat(cm.material);
    }

    cloned.visible = false;
    (actor.armature || actor.model).add(cloned);
    actor.wardrobe.set(itemName, cloned);
    return cloned;
  }

  function applyItemColorOverride(node, itemName, colorId) {
    if (!node) return;
    const presets = ACC_COLOR_PRESETS[itemName];
    const ov = presets && colorId && Object.prototype.hasOwnProperty.call(presets, colorId)
      ? presets[colorId]
      : null;
    node.traverse((o) => {
      if (!o.isMesh || !o.material) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (let i = 0; i < mats.length; i += 1) {
        const m = mats[i];
        if (!m || !m.color) continue;
        if (m.userData && m.userData.origColor) {
          m.color.copy(m.userData.origColor);
        }
        if (ov && m.name && Object.prototype.hasOwnProperty.call(ov, m.name)) {
          m.color.set(ov[m.name]);
        }
      }
    });
  }

  function syncActorWardrobe(actor, outfit, hat, glasses, bag, shoes, scarf, headphones, accColors) {
    const active = new Set();
    const itemColorMap = new Map();
    const colors = accColors && typeof accColors === "object" ? accColors : {};
    if (outfit && outfit !== "none") active.add("Outfit_" + outfit);
    if (hat && hat !== "none") {
      const n = "Hat_" + hat;
      active.add(n);
      if (colors.hat) itemColorMap.set(n, colors.hat);
    }
    if (scarf && scarf !== "none") {
      const n = "Hat_" + scarf;
      active.add(n);
      if (colors.scarf) itemColorMap.set(n, colors.scarf);
    }
    if (headphones && headphones !== "none") {
      const n = "Hat_" + headphones;
      active.add(n);
      if (colors.headphones) itemColorMap.set(n, colors.headphones);
    }
    if (glasses && glasses !== "none") {
      const n = "Glasses_" + glasses;
      active.add(n);
      if (colors.glasses) itemColorMap.set(n, colors.glasses);
    }
    if (bag && bag !== "none") {
      const n = "Bag_" + bag;
      active.add(n);
      if (colors.bag) itemColorMap.set(n, colors.bag);
    }
    if (shoes && shoes !== "none") {
      const n = "Shoes_" + shoes;
      active.add(n);
      if (colors.shoes) itemColorMap.set(n, colors.shoes);
    }

    const overrideShoes = Boolean(shoes && shoes !== "none");
    const overrideScarf = Boolean(scarf === "red-scarf" || scarf === "babushka" || hat === "red-scarf" || hat === "babushka");
    active.forEach((itemName) => getOrAttachWardrobeItem(actor, itemName));
    actor.wardrobe.forEach((node, itemName) => {
      const isVis = active.has(itemName);
      node.visible = isVis;
      if (isVis) {
        if (itemName.startsWith("Outfit_")) {
          applyOutfitOverrides(node, overrideShoes, overrideScarf);
        }
        applyItemColorOverride(node, itemName, itemColorMap.get(itemName) || "default");
      }
    });

    const hideBareFeet = overrideShoes ? (shoes === "sneakers") : Boolean(outfit && OUTFITS_WITH_SHOES.has(outfit));
    const hideBelly = Boolean(outfit && OUTFITS_COVER_BELLY.has(outfit));
    const hasBabushka = hat === "babushka" || scarf === "babushka";
    const hasHeadphones = hat === "headphones" || headphones === "headphones";
    const hideDinoCrown = Boolean((hat && hat !== "none" && hat !== "red-scarf") || hasBabushka || hasHeadphones);
    const hideBabushkaEars = hasBabushka;
    const hidePoodleEars = hasBabushka || hasHeadphones;

    const root = actor.model || actor.armature;
    if (root && typeof root.traverse === "function") {
      root.traverse((o) => {
        if (!o.name) return;
        if (o.name.startsWith("ChibiFeet") || o.name.startsWith("FoxFeet")) {
          o.visible = !hideBareFeet;
        } else if (o.name.endsWith("Belly")) {
          o.visible = !hideBelly;
        } else if (o.name === "PoodleEars") {
          o.visible = !hidePoodleEars;
        } else if (o.name.endsWith("Ears") || o.name.startsWith("DinoBackSpikes")) {
          o.visible = !hideBabushkaEars;
        } else if (o.name.startsWith("DinoCrownSpikes")) {
          o.visible = !hideDinoCrown;
        } else if (o.name.startsWith("DinoSpineSpikes")) {
          o.visible = (!outfit || outfit === "none") && (!bag || bag === "none");
        } else if (HIGH_BACKPACK_TAILS.has(o.name)) {
          o.visible = !bag || bag === "none";
        }
      });
    }
  }

  function init(deps) {
    if (renderer) return;
    if (!deps || !deps.THREE || !deps.GLTFLoader) return;
    THREE = deps.THREE;
    gltfLoader = typeof deps.GLTFLoader === "function" ? new deps.GLTFLoader() : deps.GLTFLoader;

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: false });
    renderer.setPixelRatio(1);
    renderer.setSize(RENDER_SIZE, RENDER_SIZE, false);
    renderer.setClearColor(0x000000, 0);
    if ("outputColorSpace" in renderer && THREE.SRGBColorSpace) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    }

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    setCameraOrbit(DEFAULT_YAW, DEFAULT_PITCH, DEFAULT_DIST);

    scene.add(new THREE.HemisphereLight("#ffffff", "#f3dcc2", 2.6));
    const key = new THREE.DirectionalLight("#fff4e6", 2.3);
    key.position.set(3, 6, 4);
    scene.add(key);
    const rim = new THREE.DirectionalLight("#d8e8ff", 1.0);
    rim.position.set(-4, 3, -4);
    scene.add(rim);

    shadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.55, 1.55),
      new THREE.MeshBasicMaterial({
        map: createShadowTexture(),
        transparent: true,
        depthWrite: false
      })
    );
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = 0.002;
    scene.add(shadowMesh);

    attachGlobalListeners();

    instances.forEach((el) => {
      if (el._tn3d) {
        ensureIdleActor(el._tn3d.id);
        if (needsOwnActor(el, el._tn3d)) {
          loadRawGltf(el._tn3d.id);
        }
        if (
          el._tn3d.outfit !== "none" ||
          el._tn3d.hat !== "none" ||
          el._tn3d.glasses !== "none" ||
          el._tn3d.bag !== "none" ||
          el._tn3d.shoes !== "none"
        ) {
          loadWardrobe();
        }
      }
    });
    wakeLoop();
  }

  function attachGlobalListeners() {
    if (listenersAttached) return;
    listenersAttached = true;
    const onWake = () => wakeLoop();
    window.addEventListener("scroll", onWake, { passive: true, capture: true });
    window.addEventListener("resize", onWake, { passive: true });
    window.addEventListener("pointermove", (e) => {
      globalPointer.x = e.clientX;
      globalPointer.y = e.clientY;
      globalPointer.active = true;
      globalPointer.lastMoveMs = performance.now();
      wakeLoop();
    }, { passive: true });
    document.addEventListener("pointerleave", () => {
      globalPointer.active = false;
    }, { passive: true });
    reduced.addEventListener("change", onWake);
  }

  function findClip(clips, target) {
    if (!clips || !clips.length) return null;
    const exact = clips.find((a) => a.name === target);
    if (exact) return exact;
    const lower = target.toLowerCase();
    return clips.find((a) => a.name.toLowerCase().includes(lower)) || clips[0];
  }

  function loadRawGltf(id) {
    if (gltfCache.has(id)) return gltfCache.get(id);
    const cfg = SPECIES_CONFIG[id];
    const promise = ensureEmbeddedBundle()
      .then(() => {
        const embedded = window.__TN_EMBEDDED_GLB && window.__TN_EMBEDDED_GLB[id];
        return embedded
          ? parseGltfBuffer(b64ToBuffer(embedded))
          : gltfLoader.loadAsync(cfg.url);
      })
      .then((gltf) => {
        if (gltf) gltfResolved.set(id, gltf);
        wakeLoop();
        return gltf;
      })
      .catch((err) => {
        console.warn("[TruongNhaAvatar3D] Failed to load", id, err);
        gltfCache.delete(id);
        return null;
      });
    gltfCache.set(id, promise);
    return promise;
  }

  function cloneSkinnedHierarchy(source) {
    const cloned = source.clone(true);
    const clonedBones = new Map();
    cloned.traverse((o) => {
      if (o.isBone) clonedBones.set(o.name, o);
    });
    const sourceMeshes = [];
    const clonedMeshes = [];
    source.traverse((o) => { if (o.isSkinnedMesh) sourceMeshes.push(o); });
    cloned.traverse((o) => { if (o.isSkinnedMesh) clonedMeshes.push(o); });
    for (let i = 0; i < clonedMeshes.length; i += 1) {
      const sm = sourceMeshes[i];
      const cm = clonedMeshes[i];
      const newBones = sm.skeleton.bones.map((b) => clonedBones.get(b.name) || b);
      cm.bind(new THREE.Skeleton(newBones, sm.skeleton.boneInverses.map((m) => m.clone())), cm.bindMatrix.clone());
    }
    return cloned;
  }

  function autoFitModel(model, targetHeight) {
    const wrapper = new THREE.Group();
    model.updateMatrixWorld(true);
    const box = new THREE.Box3();
    const v = new THREE.Vector3();
    model.traverse((o) => {
      if (o.isMesh && o.visible) {
        const pos = o.geometry.attributes.position;
        if (o.isSkinnedMesh && typeof o.applyBoneTransform === "function") {
          o.skeleton.update();
          for (let i = 0; i < pos.count; i += 1) {
            v.fromBufferAttribute(pos, i);
            o.applyBoneTransform(i, v);
            v.applyMatrix4(o.matrixWorld);
            box.expandByPoint(v);
          }
        } else {
          if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
          box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));
        }
      }
    });
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const h = size.y > 0.001 ? size.y : 1;
    const s = targetHeight / h;
    model.scale.setScalar(s);
    model.position.set(-center.x * s, -box.min.y * s, -center.z * s);
    wrapper.add(model);
    return wrapper;
  }

  function prepareModel(rawScene, targetHeight) {
    const model = cloneSkinnedHierarchy(rawScene);
    const boneMap = new Map();
    let refBindMatrix = null;
    model.traverse((o) => {
      if (o.isBone) boneMap.set(o.name, o);
      if (o.isSkinnedMesh && !refBindMatrix && (o.name === "Body" || o.name.startsWith("Body"))) {
        refBindMatrix = o.bindMatrix.clone();
      }
      if (o.isMesh) {
        if (o.name === "Icosphere") {
          o.visible = false;
          return;
        }
        o.frustumCulled = false;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((m) => {
          if (!m) return;
          m.metalness = 0;
          m.metalnessMap = null;
          if (typeof m.roughness === "number" && m.roughness > 0.45) {
            m.roughness = 0.70;
          }
          m.flatShading = false;
          m.needsUpdate = true;
        });
      }
    });
    return { model, root: autoFitModel(model, targetHeight), boneMap, refBindMatrix };
  }

  function buildActor(id, gltf, initialState, looping) {
    const cfg = SPECIES_CONFIG[id];
    const { model, root, boneMap, refBindMatrix } = prepareModel(gltf.scene, cfg.height);
    const mixer = new THREE.AnimationMixer(model);
    const actions = {};
    const durations = {};
    const clipNames = ["idle", "excited", "celebrating", "sad"];
    for (let i = 0; i < clipNames.length; i += 1) {
      const name = clipNames[i];
      const clip = findClip(gltf.animations, name);
      if (clip) {
        const act = mixer.clipAction(clip);
        actions[name] = act;
        durations[name] = clip.duration || 1.6;
      } else {
        durations[name] = 1.6;
      }
    }
    const initClip = (initialState === "talking" || initialState === "thinking" || initialState === "sleepy") ? "idle" : initialState;
    const startAction = actions[initClip] || actions.idle;
    if (startAction) {
      startAction.setLoop(looping || initClip === "idle" ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
      startAction.clampWhenFinished = true;
      startAction.play();
    }
    mixer.update(0);
    return {
      id,
      offKey: cfg.offKey || id + "_hp",
      currentState: initialState,
      activeClip: initClip,
      looping: Boolean(looping || initClip === "idle"),
      stateElapsed: 0,
      finishedEmitted: false,
      root,
      model,
      mixer,
      actions,
      durations,
      proc: makeProcState(initialState),
      armature: model.getObjectByName("CharacterArmature") || model,
      boneMap,
      refBindMatrix,
      wardrobe: new Map()
    };
  }

  function transitionActor(actor, nextState, looping, opts) {
    if (!actor) return;
    const prevState = actor.currentState;
    const prevClip = actor.activeClip;
    const nextClip = PROC_STATES.has(nextState) ? "idle" : nextState;
    const prevAction = actor.actions[prevClip];
    const nextAction = actor.actions[nextClip] || actor.actions.idle;

    actor.currentState = nextState;
    actor.looping = Boolean(looping);
    actor.stateElapsed = 0;
    actor.finishedEmitted = false;

    if (nextState === "talking" && prevState !== "talking" && actor.proc) {
      actor.proc.talkTime = 0;
    }
    if (nextState === "sleepy" && prevState !== "sleepy" && actor.proc) {
      actor.proc.sleepyTime = 0;
    }
    if (nextState === "thinking" && prevState !== "thinking" && actor.proc) {
      actor.proc.thinkTime = 0;
    }
    if (nextState === "wave" && actor.proc) {
      actor.proc.waveTime = 0;
    }
    if (nextState === "surprised" && actor.proc) {
      actor.proc.surpTime = 0;
    }
    if (nextState === "clap" && actor.proc) {
      actor.proc.clapTime = 0;
    }
    if (nextState === "encourage" && actor.proc) {
      actor.proc.encTime = 0;
    }

    if (nextAction && prevAction !== nextAction) {
      const fadeSec = (nextState === "excited" || nextState === "celebrating")
        ? 0.24
        : (nextState === "sad" ? 0.30 : 0.34);
      nextAction.reset();
      nextAction.setEffectiveTimeScale(1);
      nextAction.setEffectiveWeight(1);
      nextAction.setLoop(looping || nextClip === "idle" ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
      nextAction.clampWhenFinished = true;
      nextAction.play();
      if (prevAction && prevAction.isRunning()) {
        prevAction.crossFadeTo(nextAction, fadeSec, false);
      }
      actor.activeClip = nextClip;
    } else if (nextAction && nextClip !== "idle") {
      nextAction.reset();
      nextAction.setEffectiveTimeScale(1);
      nextAction.setEffectiveWeight(1);
      nextAction.setLoop(looping ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
      nextAction.clampWhenFinished = true;
      nextAction.play();
    } else if (nextAction && !nextAction.isRunning()) {
      nextAction.setLoop(THREE.LoopRepeat, Infinity);
      nextAction.play();
    }

    if (!(opts && opts.silent) && prevState !== nextState) {
      if (nextState === "excited" || nextState === "celebrating") triggerSquash(actor, -1.55);
      else if (nextState === "sad") triggerSquash(actor, -0.80);
      else if (nextState === "talking") triggerSquash(actor, +0.70);
      else if (nextState === "sleepy") triggerSquash(actor, -0.45);
      else if (nextState === "thinking") triggerSquash(actor, -0.50);
      else if (nextState === "wave") triggerSquash(actor, +0.85);
      else if (nextState === "clap") triggerSquash(actor, -0.95);
      else if (nextState === "encourage") triggerSquash(actor, -0.60);
      else if (nextState === "surprised") triggerSquash(actor, +1.25);
      else if (nextState === "idle") triggerSquash(actor, -0.50);
    }
  }

  function disposeOwnActor(st) {
    if (!st || !st.ownActor) return;
    restoreProcPose(st.ownActor);
    if (st.ownActor.mixer) st.ownActor.mixer.stopAllAction();
    st.ownActor = null;
  }

  function needsOwnActor(el, st) {
    return el.hasAttribute("interactive") || st.mappedState !== "idle" || Boolean(st.hasTransitioned);
  }

  function ensureIdleActor(id) {
    if (!gltfLoader) return null;
    if (idleActorCache.has(id)) return idleActorCache.get(id);
    if (idleActorPending.has(id)) return null;

    const promise = loadRawGltf(id).then((gltf) => {
      idleActorPending.delete(id);
      if (!gltf) return null;
      const actor = buildActor(id, gltf, "idle", true);
      idleActorCache.set(id, actor);
      wakeLoop();
      return actor;
    });
    idleActorPending.set(id, promise);
    return null;
  }

  function promoteToOwnActor(el, st, initialState, initialLoop) {
    if (!st || st.ownActor) return st ? st.ownActor : null;
    const gltf = gltfResolved.get(st.id);
    if (!gltf) {
      if (gltfLoader) loadRawGltf(st.id);
      return null;
    }
    const actor = buildActor(st.id, gltf, initialState, initialLoop);
    if (initialState === "idle") {
      const shared = idleActorCache.get(st.id);
      if (shared && shared.actions.idle && actor.actions.idle) {
        actor.actions.idle.time = shared.actions.idle.time;
        actor.mixer.update(0);
      }
    }
    st.ownActor = actor;
    st.hasTransitioned = true;
    return actor;
  }

  function isElementVisible(el) {
    if (!el.isConnected) return false;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    return (
      r.bottom >= -60 &&
      r.top <= (window.innerHeight || 900) + 60 &&
      r.right >= -60 &&
      r.left <= (window.innerWidth || 1440) + 60
    );
  }

  function bindTapHandlers(el) {
    if (el._tn3dTapBound || !el.canvas) return;
    el._tn3dTapBound = true;
    const canvas = el.canvas;
    let tapX = 0;
    let tapY = 0;
    let tapMs = 0;

    canvas.addEventListener("pointerdown", (e) => {
      tapX = e.clientX;
      tapY = e.clientY;
      tapMs = performance.now();
    }, { passive: true });

    canvas.addEventListener("pointerup", (e) => {
      const st = el._tn3d;
      if (!st) return;
      const dist = Math.hypot(e.clientX - tapX, e.clientY - tapY);
      const dur = performance.now() - tapMs;
      if (dist < 6 && dur < 260) {
        const actor = st.ownActor || promoteToOwnActor(el, st, st.mappedState, isLoopingEl(el, st.rawState));
        if (actor) {
          triggerSquash(actor, -1.35);
          st.needsRedraw = true;
          wakeLoop();
        }
      }
    }, { passive: true });
  }

  function bindOrbitHandlers(el) {
    if (el._tn3dOrbitBound) return;
    el._tn3dOrbitBound = true;
    const canvas = el.canvas;
    if (!canvas) return;

    let dragging = false;
    let startX = 0;
    let startY = 0;
    let baseYaw = DEFAULT_YAW;
    let basePitch = DEFAULT_PITCH;

    const onDown = (e) => {
      if (!el.hasAttribute("interactive") || !el._tn3d) return;
      dragging = true;
      el._tn3d.dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      baseYaw = el._tn3d.yaw;
      basePitch = el._tn3d.pitch;
      el._tn3d.resetTarget = null;
      canvas.style.cursor = "grabbing";
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(e.pointerId); } catch (_err) { /* ignore */ }
      }
      e.stopPropagation();
    };

    const onMove = (e) => {
      if (!dragging || !el._tn3d) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      el._tn3d.yaw = baseYaw - dx * 0.012;
      el._tn3d.pitch = Math.max(-0.25, Math.min(0.55, basePitch + dy * 0.008));
      el._tn3d.hasCustomOrbit = true;
      el._tn3d.needsRedraw = true;
      wakeLoop();
      e.stopPropagation();
    };

    const onUp = (e) => {
      if (!dragging) return;
      dragging = false;
      if (el._tn3d) el._tn3d.dragging = false;
      canvas.style.cursor = el.hasAttribute("interactive") ? "grab" : "";
      if (canvas.releasePointerCapture) {
        try { canvas.releasePointerCapture(e.pointerId); } catch (_err) { /* ignore */ }
      }
    };

    const onDblClick = () => {
      if (!el.hasAttribute("interactive") || !el._tn3d) return;
      el._tn3d.resetTarget = { yaw: DEFAULT_YAW, pitch: DEFAULT_PITCH };
      wakeLoop();
    };

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("dblclick", onDblClick);
  }

  function updateInteractiveCursor(el) {
    if (!el.canvas) return;
    bindTapHandlers(el);
    if (el.hasAttribute("interactive")) {
      el.canvas.style.cursor = "grab";
      el.canvas.style.touchAction = "none";
      bindOrbitHandlers(el);
    } else {
      el.canvas.style.cursor = "";
      el.canvas.style.touchAction = "";
    }
  }

  function isLoopingEl(el, rawState) {
    return el.hasAttribute("loop") || rawState === "idle" || rawState === "thinking" || rawState === "sleepy";
  }

  function sync(el, opts) {
    const id = normSpecies(opts.id);
    const rawState = opts.state || "idle";
    const outfit = normOutfit(opts.outfit || el.getAttribute("outfit") || "none");
    const hat = normItem(opts.hat || el.getAttribute("hat") || "none", HATS_3D);
    const scarf = normItem(opts.scarf || el.getAttribute("scarf") || "none", SCARVES_3D);
    const headphones = normItem(opts.headphones || el.getAttribute("headphones") || "none", HEADPHONES_3D);
    const glasses = normGlasses(opts.glasses || el.getAttribute("glasses") || "none");
    const bag = normItem(opts.bag || el.getAttribute("bag") || "none", BAGS_3D);
    const shoes = normItem(opts.shoes || el.getAttribute("shoes") || "none", SHOES_3D);
    const parsedAccColors = parseAccColors(opts.accColors != null ? opts.accColors : (el.getAttribute("acc-colors") || ""));
    const resume = Boolean(opts.resume);
    if (!is3D(id)) {
      unmount(el);
      return;
    }

    const mappedState = mapState(rawState);
    const interactive = el.hasAttribute("interactive");
    const targetPx = interactive ? RENDER_SIZE : THUMB_SIZE;
    if (el.canvas.width !== targetPx || el.canvas.height !== targetPx) {
      el.canvas.width = targetPx;
      el.canvas.height = targetPx;
    }

    const prev = el._tn3d;
    if (prev && prev.skipNextSyncReset && prev.id === id && prev.mappedState === mappedState) {
      prev.skipNextSyncReset = false;
      prev.outfit = outfit;
      prev.hat = hat;
      prev.scarf = scarf;
      prev.headphones = headphones;
      prev.glasses = glasses;
      prev.bag = bag;
      prev.shoes = shoes;
      prev.accColors = parsedAccColors.map;
      prev.accColorsKey = parsedAccColors.key;
      prev.needsRedraw = true;
      updateInteractiveCursor(el);
      wakeLoop();
      return;
    }

    const changedSpecies = Boolean(prev && prev.id !== id);
    const prevMappedState = prev ? prev.mappedState : "idle";
    const changedState = !prev || prev.mappedState !== mappedState;
    const wardrobeChanged = Boolean(
      prev && !changedSpecies && (
        prev.outfit !== outfit ||
        prev.hat !== hat ||
        prev.scarf !== scarf ||
        prev.headphones !== headphones ||
        prev.glasses !== glasses ||
        prev.bag !== bag ||
        prev.shoes !== shoes ||
        prev.accColorsKey !== parsedAccColors.key
      )
    );

    if (changedSpecies) {
      disposeOwnActor(prev);
    }

    const st = prev || {
      id, rawState, mappedState, outfit, hat, scarf, headphones, glasses, bag, shoes,
      accColors: parsedAccColors.map,
      accColorsKey: parsedAccColors.key,
      yaw: DEFAULT_YAW, pitch: DEFAULT_PITCH,
      hasCustomOrbit: false, resetTarget: null, dragging: false,
      has3DFrame: false, needsFirst3DFrame: true, needsRedraw: true,
      ownActor: null, hasTransitioned: false, skipNextSyncReset: false,
      pendingTransition: false
    };

    st.id = id;
    st.rawState = rawState;
    st.mappedState = mappedState;
    st.outfit = outfit;
    st.hat = hat;
    st.scarf = scarf;
    st.headphones = headphones;
    st.glasses = glasses;
    st.bag = bag;
    st.shoes = shoes;
    st.accColors = parsedAccColors.map;
    st.accColorsKey = parsedAccColors.key;
    if (changedSpecies) {
      st.has3DFrame = false;
      st.hasTransitioned = false;
      st.pendingTransition = false;
      st.skipNextSyncReset = false;
    }

    el._tn3d = st;
    instances.add(el);
    updateInteractiveCursor(el);

    const wantLoop = isLoopingEl(el, rawState);
    if (changedSpecies || changedState || !resume) {
      st.needsFirst3DFrame = true;
      st.needsRedraw = true;
    } else {
      st.needsRedraw = true;
    }

    const anyWardrobe = outfit !== "none" || hat !== "none" || scarf !== "none" || headphones !== "none" || glasses !== "none" || bag !== "none" || shoes !== "none";
    if (!st.has3DFrame && !anyWardrobe) {
      drawPoster(el, id);
    }

    if (gltfLoader) {
      if (anyWardrobe) loadWardrobe();
      if (needsOwnActor(el, st)) {
        if (!st.ownActor) {
          if (gltfResolved.has(id)) {
            const initFrom = changedSpecies ? "idle" : prevMappedState;
            const actor = promoteToOwnActor(el, st, initFrom, true);
            if (actor) {
              transitionActor(actor, mappedState, wantLoop, { silent: changedSpecies && mappedState === "idle" });
            }
          } else {
            loadRawGltf(id);
            st.pendingTransition = true;
          }
        } else if (changedState || !resume) {
          transitionActor(st.ownActor, mappedState, wantLoop, { silent: false });
        } else {
          st.ownActor.looping = wantLoop;
        }
      } else {
        ensureIdleActor(id);
      }

      if (wardrobeChanged) {
        const targetActor = st.ownActor || (interactive && gltfResolved.has(id)
          ? promoteToOwnActor(el, st, mappedState, wantLoop)
          : null);
        if (targetActor) triggerSquash(targetActor, +1.00);
      }
    }
    wakeLoop();
  }

  function unmount(el) {
    if (el && el._tn3d) {
      disposeOwnActor(el._tn3d);
      instances.delete(el);
      el._tn3d = null;
      if (el.canvas) {
        el.canvas.style.cursor = "";
        el.canvas.style.touchAction = "";
      }
    }
  }

  function wakeLoop() {
    if (rafId || !renderer) return;
    lastFrameMs = performance.now();
    rafId = window.requestAnimationFrame(tick);
  }

  function blitToCanvas(el) {
    const w = el.canvas.width;
    const h = el.canvas.height;
    el.ctx.clearRect(0, 0, w, h);
    el.ctx.drawImage(renderer.domElement, 0, 0, w, h);
    if (el._tn3d) {
      el._tn3d.has3DFrame = true;
      el._tn3d.needsFirst3DFrame = false;
      el._tn3d.needsRedraw = false;
    }
  }

  function computeElGaze(el, st, now) {
    if (gazeOverride) {
      return { allowGaze: true, gazeNx: gazeOverride.nx, gazeNy: gazeOverride.ny };
    }
    if (!globalPointer.active || st.dragging || (now - globalPointer.lastMoveMs >= 3500)) {
      return { allowGaze: false, gazeNx: 0, gazeNy: 0 };
    }
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) {
      return { allowGaze: false, gazeNx: 0, gazeNy: 0 };
    }
    const cx = r.left + r.width * 0.5;
    const cy = r.top + r.height * 0.48;
    return {
      allowGaze: true,
      gazeNx: clampVal((globalPointer.x - cx) / Math.max(180, r.width * 2.2), -1, 1),
      gazeNy: clampVal((globalPointer.y - cy) / Math.max(180, r.height * 2.2), -1, 1)
    };
  }

  function tick(now) {
    rafId = 0;
    if (!renderer) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameMs) / 1000));
    lastFrameMs = now;

    const sharedBuckets = new Map();
    const ownEntries = [];
    const endedQueue = [];
    let anyAnimating = false;
    let anyPending = false;

    instances.forEach((el) => {
      if (!el.isConnected || !el._tn3d) {
        if (el._tn3d) disposeOwnActor(el._tn3d);
        instances.delete(el);
        return;
      }
      const st = el._tn3d;
      const visible = isElementVisible(el);
      if (!visible && !st.needsFirst3DFrame) return;

      if (st.resetTarget) {
        const dy = st.resetTarget.yaw - st.yaw;
        const dp = st.resetTarget.pitch - st.pitch;
        st.yaw += dy * Math.min(1, dt * 10);
        st.pitch += dp * Math.min(1, dt * 10);
        if (Math.abs(dy) < 0.002 && Math.abs(dp) < 0.002) {
          st.yaw = st.resetTarget.yaw;
          st.pitch = st.resetTarget.pitch;
          st.hasCustomOrbit = false;
          st.resetTarget = null;
        } else {
          st.needsRedraw = true;
          anyAnimating = true;
        }
      }

      const needsWardrobe =
        st.outfit !== "none" ||
        st.hat !== "none" ||
        st.scarf !== "none" ||
        st.headphones !== "none" ||
        st.glasses !== "none" ||
        st.bag !== "none" ||
        st.shoes !== "none";
      if (needsWardrobe && !wardrobeTemplates) {
        loadWardrobe();
        anyPending = true;
      }

      const paused = el.hasAttribute("paused") || reduced.matches;
      const wantOwn = needsOwnActor(el, st);
      let actor = st.ownActor;

      if (wantOwn && !actor) {
        if (gltfResolved.has(st.id)) {
          actor = promoteToOwnActor(el, st, "idle", true);
          if (actor && (st.mappedState !== "idle" || st.pendingTransition)) {
            st.pendingTransition = false;
            transitionActor(actor, st.mappedState, isLoopingEl(el, st.rawState), { silent: st.mappedState === "idle" });
          }
        } else {
          loadRawGltf(st.id);
          anyPending = true;
          return;
        }
      }

      if (!wantOwn) {
        actor = ensureIdleActor(st.id);
        if (!actor) {
          anyPending = true;
          return;
        }
      }

      if (!paused) anyAnimating = true;

      const needsRender = st.needsFirst3DFrame || st.needsRedraw || !paused;
      if (!needsRender) return;

      if (st.ownActor) {
        ownEntries.push({ el, st, actor: st.ownActor, paused });
      } else {
        let bucket = sharedBuckets.get(st.id);
        if (!bucket) {
          bucket = { actor, defaultGroups: new Map(), advanceMixer: false };
          sharedBuckets.set(st.id, bucket);
        }
        if (!paused) bucket.advanceMixer = true;
        const wKey = st.outfit + "|" + st.hat + "|" + st.scarf + "|" + st.headphones + "|" + st.glasses + "|" + st.bag + "|" + st.shoes + "|" + (st.accColorsKey || "");
        let grp = bucket.defaultGroups.get(wKey);
        if (!grp) {
          grp = { outfit: st.outfit, hat: st.hat, scarf: st.scarf, headphones: st.headphones, glasses: st.glasses, bag: st.bag, shoes: st.shoes, accColors: st.accColors, els: [] };
          bucket.defaultGroups.set(wKey, grp);
        }
        grp.els.push(el);
      }
    });

    // 1) Shared ambient idle thumbnails batched by species & wardrobe combo
    sharedBuckets.forEach((bucket) => {
      const actor = bucket.actor;
      restoreProcPose(actor);
      if (bucket.advanceMixer) {
        actor.mixer.update(dt);
      }
      applyDuolingoMotion(actor, bucket.advanceMixer ? dt : 0, {
        paused: !bucket.advanceMixer,
        isSharedIdle: true
      });
      scene.add(actor.root);
      bucket.defaultGroups.forEach((grp) => {
        syncActorWardrobe(actor, grp.outfit, grp.hat, grp.glasses, grp.bag, grp.shoes, grp.scarf, grp.headphones, grp.accColors);
        setCameraOrbit(DEFAULT_YAW, DEFAULT_PITCH, DEFAULT_DIST);
        renderer.render(scene, camera);
        for (let i = 0; i < grp.els.length; i += 1) {
          blitToCanvas(grp.els[i]);
        }
      });
      scene.remove(actor.root);
    });

    // 2) Per-element state-machine ownActors with smooth crossfading, gaze, talking & squash
    const liveInp = sampleLiveAudioLevel();
    const effectiveTalkInput = liveInp !== null ? liveInp : talkInput;
    for (let i = 0; i < ownEntries.length; i += 1) {
      const entry = ownEntries[i];
      const el = entry.el;
      const st = entry.st;
      const actor = entry.actor;
      const paused = entry.paused;
      const effDt = paused ? 0 : dt;

      restoreProcPose(actor);
      if (effDt > 0) {
        actor.mixer.update(effDt);
        actor.stateElapsed += effDt;

        // Smooth one-shot auto-return without snap
        if (!actor.looping && actor.currentState !== "idle" && !actor.finishedEmitted) {
          const isProc = PROC_STATES.has(actor.currentState);
          const dur = isProc ? (PROC_ONESHOT_DUR[actor.currentState] || 3.6) : (actor.durations[actor.activeClip] || 1.6);
          const triggerAt = isProc ? dur : Math.max(0.25, dur - 0.16);
          if (actor.stateElapsed >= triggerAt) {
            actor.finishedEmitted = true;
            const finishedRawState = st.rawState;
            transitionActor(actor, "idle", true, { silent: true });
            st.rawState = "idle";
            st.mappedState = "idle";
            st.skipNextSyncReset = true;
            endedQueue.push({ el, id: st.id, state: finishedRawState });
          }
        }
      }

      const gaze = paused ? { allowGaze: false, gazeNx: 0, gazeNy: 0 } : computeElGaze(el, st, now);
      applyDuolingoMotion(actor, effDt, {
        paused,
        isSharedIdle: false,
        allowGaze: gaze.allowGaze,
        gazeNx: gaze.gazeNx,
        gazeNy: gaze.gazeNy,
        audioInput: effectiveTalkInput
      });

      syncActorWardrobe(actor, st.outfit, st.hat, st.glasses, st.bag, st.shoes, st.scarf, st.headphones, st.accColors);
      scene.add(actor.root);
      setCameraOrbit(
        st.hasCustomOrbit ? st.yaw : DEFAULT_YAW,
        st.hasCustomOrbit ? st.pitch : DEFAULT_PITCH,
        DEFAULT_DIST
      );
      renderer.render(scene, camera);
      blitToCanvas(el);
      scene.remove(actor.root);
    }

    for (let i = 0; i < endedQueue.length; i += 1) {
      const item = endedQueue[i];
      if (!item.el.isConnected) continue;
      item.el.setAttribute("state", "idle");
      item.el.dispatchEvent(
        new CustomEvent("avatar-end", { detail: { id: item.id, state: item.state } })
      );
    }

    if (anyAnimating || anyPending) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  window.TruongNhaAvatar3D = {
    is3D,
    normSpecies,
    normOutfit,
    normGlasses,
    STATES_3D,
    OUTFITS_3D,
    HATS_3D,
    SCARVES_3D,
    HEADPHONES_3D,
    GLASSES_3D,
    BAGS_3D,
    SHOES_3D,
    ACC_COLOR_PRESETS,
    mapState,
    init,
    sync,
    unmount,
    setTalkLevel(v, visemeOrSpread) {
      if (v === null || v === undefined) {
        talkInput = null;
      } else if (typeof v === "object") {
        talkInput = v;
      } else if (typeof visemeOrSpread === "string" && VISEME_SHAPES[visemeOrSpread]) {
        talkInput = { level: Math.max(0, Math.min(1, Number(v))), viseme: visemeOrSpread };
      } else {
        talkInput = {
          level: Math.max(0, Math.min(1, Number(v))),
          spread: typeof visemeOrSpread === "number" ? visemeOrSpread : 0.5
        };
      }
      wakeLoop();
    },
    attachAudio(audioEl) {
      if (!audioEl) return false;
      const analyser = ensureLipAnalyser();
      if (!analyser) return false;
      try {
        let src = lipSourceCache.get(audioEl);
        if (!src) {
          src = lipAudioCtx.createMediaElementSource(audioEl);
          src.connect(analyser);
          analyser.connect(lipAudioCtx.destination);
          lipSourceCache.set(audioEl, src);
        }
        lipEl = audioEl;
        liveAudioActive = true;
        if (!audioEl._tnLipBound) {
          audioEl._tnLipBound = true;
          const cleanup = () => {
            if (lipEl === audioEl) {
              lipEl = null;
              liveAudioActive = Boolean(lipMicStream);
            }
          };
          audioEl.addEventListener("ended", cleanup);
          audioEl.addEventListener("pause", cleanup);
        }
        wakeLoop();
        return true;
      } catch (_err) {
        return false;
      }
    },
    detachAudio() {
      lipEl = null;
      liveAudioActive = Boolean(lipMicStream);
    },
    async startMic() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
      const analyser = ensureLipAnalyser();
      if (!analyser) return false;
      try {
        if (lipMicStream) return true;
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        lipMicStream = stream;
        lipMicSource = lipAudioCtx.createMediaStreamSource(stream);
        lipMicSource.connect(analyser);
        liveAudioActive = true;
        wakeLoop();
        return true;
      } catch (_err) {
        return false;
      }
    },
    stopMic() {
      if (lipMicStream) {
        lipMicStream.getTracks().forEach((tr) => tr.stop());
        lipMicStream = null;
      }
      if (lipMicSource) {
        try { lipMicSource.disconnect(); } catch (_err) {}
        lipMicSource = null;
      }
      liveAudioActive = Boolean(lipEl && !lipEl.paused && !lipEl.ended);
    },
    hasLiveAudio() {
      return Boolean(liveAudioActive);
    },
    boop(el, vel) {
      if (!el || !el._tn3d) return;
      const st = el._tn3d;
      const actor = st.ownActor || promoteToOwnActor(el, st, st.mappedState, isLoopingEl(el, st.rawState));
      if (actor) {
        triggerSquash(actor, typeof vel === "number" ? vel : -1.35);
        st.needsRedraw = true;
        wakeLoop();
      }
    },
    setGaze(nx, ny) {
      gazeOverride = (nx === null || nx === undefined) ? null : { nx: Number(nx) || 0, ny: Number(ny) || 0 };
      wakeLoop();
    },
    _debugState(el) {
      if (!el || !el._tn3d) return null;
      const st = el._tn3d;
      const actor = st.ownActor || idleActorCache.get(st.id);
      const activeActions = {};
      if (actor && actor.actions) {
        Object.keys(actor.actions).forEach((k) => {
          const a = actor.actions[k];
          if (a && a.isRunning()) activeActions[k] = Number(a.getEffectiveWeight().toFixed(3));
        });
      }
      return {
        id: st.id,
        state: st.mappedState,
        activeClip: actor ? actor.activeClip : null,
        talkW: actor && actor.proc ? Number(actor.proc.talkW.toFixed(3)) : 0,
        mouthEnv: actor && actor.proc ? Number(actor.proc.mouthOpen.toFixed(3)) : 0,
        mouthSx: actor && actor.proc ? Number(actor.proc.mouthSx.toFixed(3)) : 0.96,
        mouthSy: actor && actor.proc ? Number(actor.proc.mouthSy.toFixed(3)) : 0.36,
        sleepyW: actor && actor.proc ? Number(actor.proc.sleepyW.toFixed(3)) : 0,
        thinkW: actor && actor.proc ? Number(actor.proc.thinkW.toFixed(3)) : 0,
        gazeYaw: actor && actor.proc ? Number(actor.proc.gazeYaw.toFixed(3)) : 0,
        gazePitch: actor && actor.proc ? Number(actor.proc.gazePitch.toFixed(3)) : 0,
        squashS: actor && actor.proc ? Number(actor.proc.squashS.toFixed(4)) : 0,
        audioLevel: talkInput && typeof talkInput.level === "number" ? Number(talkInput.level.toFixed(3)) : null,
        liveAudio: Boolean(liveAudioActive),
        hasOwnActor: Boolean(st.ownActor),
        activeActions
      };
    },
    SPECIES_CONFIG
  };
})();
