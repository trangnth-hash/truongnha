/* ==========================================================================
   TRƯỜNG NHÀ UI — XƯỞNG TẠO AVATAR HỌC SINH (FLAT 2D CHIBI KAWAII)
   12 nhân vật thú cưng chibi có tạo hình & sắc thái riêng biệt, không viền.
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "truongnha_avatars_v1";

  const PALETTES = [
    {
      id: "native",
      label: "Màu gốc",
      isNative: true
    },
    {
      id: "apricot",
      label: "Mơ vàng",
      body: "#FAA01E",
      shade: "#E68212",
      innerEar: "#FFFFFF",
      belly: "#FCEAD0",
      stripe: "#F07814"
    },
    {
      id: "fox",
      label: "Cam rực",
      body: "#E38942",
      shade: "#C96D2A",
      innerEar: "#FDBA9F",
      belly: "#FFF2E2",
      stripe: "#A34C18"
    },
    {
      id: "berry",
      label: "Tím kẹo",
      body: "#C45BB2",
      shade: "#A43F94",
      innerEar: "#F9BDD8",
      belly: "#FCE0F0",
      stripe: "#832B75"
    },
    {
      id: "cocoa",
      label: "Ca cao",
      body: "#A67658",
      shade: "#87593D",
      innerEar: "#EFC0AD",
      belly: "#F6E7D7",
      stripe: "#633D26"
    },
    {
      id: "peach",
      label: "Hồng đào",
      body: "#F497AE",
      shade: "#DC728E",
      innerEar: "#FFD2DF",
      belly: "#FFF0F4",
      stripe: "#BE4C6B"
    },
    {
      id: "mint",
      label: "Bạc hà",
      body: "#55C9A8",
      shade: "#34A988",
      innerEar: "#B8F2DF",
      belly: "#EBFCF6",
      stripe: "#1F7D63"
    },
    {
      id: "sky",
      label: "Xanh mây",
      body: "#67AEFA",
      shade: "#3B8CEB",
      innerEar: "#C2E1FF",
      belly: "#EDF6FF",
      stripe: "#1E66BE"
    },
    {
      id: "cream",
      label: "Kem sữa",
      body: "#F2E2C8",
      shade: "#DFC8A6",
      innerEar: "#FBB8CA",
      belly: "#FFFBF4",
      stripe: "#B6966C"
    }
  ];

  const SPECIES = [
    { id: "fox", label: "Cáo" },
    { id: "lion", label: "Sư tử" },
    { id: "panda", label: "Gấu trúc" },
    { id: "frog", label: "Ếch xanh" },
    { id: "pig", label: "Heo hồng" },
    { id: "bunny", label: "Thỏ vàng" },
    { id: "cat", label: "Mèo bông" },
    { id: "dino", label: "Khủng long" },
    { id: "poodle", label: "Poodle xù" },
    { id: "capybara", label: "Capybara" },
    { id: "corgi", label: "Chó Corgi" },
    { id: "owl", label: "Cú mèo" }
  ];

  const SPECIES_3D = new Set(["fox", "lion", "panda", "frog", "pig", "bunny", "cat", "dino", "poodle", "capybara", "corgi", "owl"]);
  const OUTFITS_3D_IDS = new Set(["none", "truongnha-boy", "truongnha-girl", "overalls", "hoodie", "cape", "grad-gown", "astronaut"]);
  const HATS_3D_IDS = new Set(["none", "crown", "grad", "sprout", "red-scarf", "headphones", "babushka"]);
  const HEAD_HATS_3D_IDS = new Set(["none", "crown", "grad", "sprout"]);
  const SCARVES_3D_IDS = new Set(["none", "red-scarf", "babushka"]);
  const HEADPHONES_3D_IDS = new Set(["none", "headphones"]);
  const GLASSES_3D_IDS = new Set(["none", "round", "shades", "cat-eye"]);
  const BAGS_3D_IDS = new Set(["none", "backpack"]);
  const SHOES_3D_IDS = new Set(["none", "sneakers", "flip-flops"]);
  const STATES_3D = [
    { id: "idle", label: "Đứng chờ" },
    { id: "wave", label: "Chào đón" },
    { id: "talking", label: "Đang nói" },
    { id: "surprised", label: "Ngạc nhiên" },
    { id: "thinking", label: "Suy nghĩ" },
    { id: "excited", label: "Phấn khởi" },
    { id: "clap", label: "Vỗ tay" },
    { id: "celebrating", label: "Vui mừng 360°" },
    { id: "encourage", label: "Động viên" },
    { id: "sad", label: "Tiếc nuối" },
    { id: "sleepy", label: "Ngủ gật" }
  ];

  const KIT_IDS = {
    "cat-brown": "brownCat", cat: "whiteCat", dino: "dinosaur", fox: "fox",
    puppy: "spottedDog", poodle: "fluffyPuddle", husky: "husky", spaniel: "floppyDog",
    bear: "pinkBear", panda: "panda", bunny: "greenRabbit", "fluffy-bunny": "purpleRabbit",
    cow: "milkCow", calf: "yellowBuffalo", pelican: "pelican", owl: "owl",
    flamingo: "crane", pig: "piglet", bee: "bee", turtle: "turtle",
    squirrel: "squirrel", frog: "frog", lion: "lion", capybara: "capybara", corgi: "corgi"
  };
  const motionStates = window.TruongNhaAvatars.states;

  const SPECIES_ALIASES = {
    "cat-brown": "cat",
    puppy: "poodle",
    husky: "poodle",
    spaniel: "poodle",
    "fluffy-bunny": "bunny",
    bear: "panda",
    cow: "capybara",
    calf: "capybara",
    deer: "capybara",
    buffalo: "capybara",
    pelican: "fox",
    flamingo: "fox",
    crane: "fox",
    bee: "fox",
    turtle: "fox",
    squirrel: "fox"
  };

  const EXPRESSIONS = [
    { id: "cute", label: "Tươi tắn" },
    { id: "wink", label: "Nháy mắt" },
    { id: "happy", label: "Cười tít" },
    { id: "sparkle", label: "Long lanh" },
    { id: "curious", label: "Hào hứng" },
    { id: "cool", label: "Tự tin" },
    { id: "sleepy", label: "Dịu dàng" }
  ];

  const NECK_ACCESSORY_IDS = new Set([
    "bell-collar",
    "red-scarf",
    "scarf",
    "bowtie",
    "medal",
    "wings"
  ]);

  const HATS = [
    { id: "none", label: "Không mũ · khăn" },
    { id: "crown", label: "Vương miện" },
    { id: "cap", label: "Mũ lưỡi trai" },
    { id: "grad", label: "Mũ cử nhân" },
    { id: "bow", label: "Nơ hồng" },
    { id: "sprout", label: "Mầm xanh" },
    { id: "star-clip", label: "Kẹp sao" },
    { id: "beret", label: "Mũ họa sĩ" },
    { id: "halo", label: "Vòng hoa" },
    { id: "headphones", label: "Tai nghe" },
    { id: "babushka", label: "Khăn trùm GD" },
    { id: "wizard", label: "Mũ phù thủy" },
    { id: "bell-collar", label: "Vòng chuông" },
    { id: "red-scarf", label: "Khăn quàng" },
    { id: "scarf", label: "Khăn vàng" },
    { id: "bowtie", label: "Nơ cổ" },
    { id: "medal", label: "Huy chương" },
    { id: "wings", label: "Cánh nhỏ" }
  ];

  const GLASSES = [
    { id: "none", label: "Không kính" },
    { id: "round", label: "Kính tròn" },
    { id: "star", label: "Kính sao" },
    { id: "shades", label: "Kính râm" },
    { id: "heart", label: "Kính tim" },
    { id: "cat-eye", label: "Kính mắt mèo" },
    { id: "goggles", label: "Kính phi công" },
    { id: "square", label: "Kính tri thức" }
  ];

  const OUTFITS = [
    { id: "none", label: "Tự nhiên" },
    { id: "truongnha-boy", label: "Đồng phục TN (Nam)" },
    { id: "truongnha-girl", label: "Đồng phục TN (Nữ)" },
    { id: "overalls", label: "Yếm denim" },
    { id: "hoodie", label: "Áo hoodie" },
    { id: "cape", label: "Áo choàng" },
    { id: "grad-gown", label: "Đồ cử nhân" },
    { id: "astronaut", label: "Phi hành gia" },
    { id: "sailor", label: "Áo thủy thủ" },
    { id: "school-uniform", label: "Đồng phục" },
    { id: "striped-tee", label: "Áo kẻ sọc" },
    { id: "sweater", label: "Áo len ấm" },
    { id: "dress", label: "Váy công chúa" },
    { id: "explorer", label: "Nhà thám hiểm" },
    { id: "ao-dai", label: "Áo dài Tết" },
    { id: "wizard-robe", label: "Áo phù thủy" },
    { id: "grad-robe", label: "Áo cử nhân" },
    { id: "sport-jersey", label: "Áo thể thao" },
    { id: "chef", label: "Đầu bếp nhí" }
  ];

  const BAGS = [
    { id: "none", label: "Không ba lô" },
    { id: "backpack", label: "Ba lô" }
  ];

  const SHOES = [
    { id: "none", label: "Chân trần" },
    { id: "sneakers", label: "Giày sneaker" },
    { id: "flip-flops", label: "Dép tông" }
  ];

  const BACKGROUNDS = [
    { id: "garden", label: "Vườn hoa" },
    { id: "sunshine", label: "Nắng vàng" },
    { id: "forest", label: "Khu rừng" },
    { id: "bamboo", label: "Rừng trúc" },
    { id: "mountain", label: "Đồi núi" },
    { id: "peach", label: "Hoa đào" },
    { id: "winter", label: "Mùa đông" },
    { id: "desert", label: "Sa mạc" },
    { id: "city", label: "Thành phố" },
    { id: "space", label: "Vũ trụ" }
  ];

  const BG_ALIASES = {
    rainbow: "sunshine",
    sky: "garden",
    meadow: "forest",
    mint: "mountain",
    lavender: "peach"
  };

  const PRESETS = [
    {
      id: "active-fox",
      label: "Cáo đồng phục",
      cfg: {
        species: "fox",
        color: "native",
        expression: "cute",
        hat: "none",
        scarf: "red-scarf",
        headphones: "none",
        glasses: "none",
        outfit: "truongnha-boy",
        bag: "backpack",
        shoes: "none",
        motion: "idle",
        bg: "forest"
      }
    },
    {
      id: "brave-lion",
      label: "Sư tử siêu nhân",
      cfg: {
        species: "lion",
        color: "native",
        expression: "happy",
        hat: "crown",
        scarf: "none",
        headphones: "none",
        glasses: "shades",
        outfit: "cape",
        bag: "none",
        shoes: "none",
        motion: "idle",
        bg: "sunshine"
      }
    },
    {
      id: "scholar-panda",
      label: "Gấu trúc cử nhân",
      cfg: {
        species: "panda",
        color: "native",
        expression: "sparkle",
        hat: "grad",
        scarf: "none",
        headphones: "none",
        glasses: "round",
        outfit: "hoodie",
        bag: "none",
        shoes: "none",
        motion: "idle",
        bg: "bamboo"
      }
    },
    {
      id: "happy-frog",
      label: "Ếch mầm xanh",
      cfg: {
        species: "frog",
        color: "native",
        expression: "cute",
        hat: "sprout",
        scarf: "none",
        headphones: "none",
        glasses: "cat-eye",
        outfit: "overalls",
        bag: "none",
        shoes: "none",
        motion: "idle",
        bg: "mountain"
      }
    }
  ];

  const ACC_COLOR_SLOTS = ["hat", "scarf", "headphones", "glasses", "shoes", "bag"];

  const ACC_PALETTES = {
    crown: [
      { id: "default", label: "Vàng kim", swatch: "#F9D34C" },
      { id: "rose", label: "Vàng hồng", swatch: "#F4A7B9" },
      { id: "silver", label: "Bạc băng", swatch: "#D8E4F0" },
      { id: "lavender", label: "Tím hoàng gia", swatch: "#B794F4" }
    ],
    grad: [
      { id: "default", label: "Đen than", swatch: "#444957" },
      { id: "navy", label: "Xanh cử nhân", swatch: "#2B509A" },
      { id: "burgundy", label: "Đỏ rượu", swatch: "#9B2C3B" },
      { id: "emerald", label: "Xanh lục bảo", swatch: "#237A57" }
    ],
    sprout: [
      { id: "default", label: "Xanh lá", swatch: "#68D061" },
      { id: "sakura", label: "Hồng đào", swatch: "#FF8FB1" },
      { id: "autumn", label: "Vàng thu", swatch: "#F6B93B" },
      { id: "mint", label: "Xanh ngọc", swatch: "#4FD1C5" }
    ],
    "red-scarf": [
      { id: "default", label: "Đỏ tươi", swatch: "#E34B54" },
      { id: "sky", label: "Xanh biển", swatch: "#3B9DF5" },
      { id: "sunny", label: "Vàng nắng", swatch: "#F7C137" },
      { id: "violet", label: "Tím mộng mơ", swatch: "#9B72F2" }
    ],
    babushka: [
      { id: "default", label: "Hồng dâu", swatch: "#E96482" },
      { id: "sky", label: "Xanh pastel", swatch: "#64B5F6" },
      { id: "butter", label: "Vàng bơ", swatch: "#F7C948" },
      { id: "mint", label: "Xanh bạc hà", swatch: "#57C49B" }
    ],
    headphones: [
      { id: "default", label: "Hồng san hô", swatch: "#F5808A" },
      { id: "sky", label: "Xanh năng động", swatch: "#38A5F5" },
      { id: "mint", label: "Xanh bạc hà", swatch: "#47C79B" },
      { id: "violet", label: "Tím mộng mơ", swatch: "#9B72F2" }
    ],
    round: [
      { id: "default", label: "Vàng đồng", swatch: "#C29B48" },
      { id: "ink", label: "Đen tri thức", swatch: "#3B4252" },
      { id: "rose", label: "Hồng ngọt", swatch: "#EC6B93" },
      { id: "sky", label: "Xanh trời", swatch: "#3B9DF5" }
    ],
    shades: [
      { id: "default", label: "Đen ngầu", swatch: "#444957" },
      { id: "cobalt", label: "Xanh dương", swatch: "#2E7BE6" },
      { id: "coral", label: "Đỏ cam", swatch: "#F2635C" },
      { id: "amber", label: "Nâu hổ phách", swatch: "#C87D32" }
    ],
    "cat-eye": [
      { id: "default", label: "Hồng cánh sen", swatch: "#DB4C74" },
      { id: "violet", label: "Tím kiêu sa", swatch: "#8B5CF6" },
      { id: "teal", label: "Xanh ngọc", swatch: "#22B8CF" },
      { id: "noir", label: "Đen cổ điển", swatch: "#343A46" }
    ],
    sneakers: [
      { id: "default", label: "Hồng san hô", swatch: "#F5808A" },
      { id: "sky", label: "Xanh thể thao", swatch: "#3B9DF5" },
      { id: "mint", label: "Xanh lá tươi", swatch: "#4AC77E" },
      { id: "sunny", label: "Vàng nổi bật", swatch: "#F7B928" }
    ],
    "flip-flops": [
      { id: "default", label: "Xanh biển", swatch: "#3EC3DB" },
      { id: "pink", label: "Hồng kẹo", swatch: "#F78DA7" },
      { id: "lime", label: "Xanh cốm", swatch: "#7BD858" },
      { id: "lavender", label: "Tím pastel", swatch: "#A78BFA" }
    ],
    backpack: [
      { id: "default", label: "Vàng cam", swatch: "#FBE261" },
      { id: "sky", label: "Xanh bầu trời", swatch: "#5BB8FF" },
      { id: "pink", label: "Hồng dâu", swatch: "#FF99B8" },
      { id: "mint", label: "Xanh bạc hà", swatch: "#6FE0B0" }
    ]
  };

  function normalizeAccColors(raw, cfg) {
    const out = {};
    const src = raw && typeof raw === "object" ? raw : {};
    ACC_COLOR_SLOTS.forEach((slot) => {
      const itemId = cfg && cfg[slot];
      const pal = itemId && itemId !== "none" ? ACC_PALETTES[itemId] : null;
      const cid = src[slot];
      if (pal && typeof cid === "string" && pal.some((p) => p.id === cid)) {
        out[slot] = cid;
      } else {
        out[slot] = "default";
      }
    });
    return out;
  }

  function serializeAccColors(accColors) {
    if (!accColors || typeof accColors !== "object") return "";
    const parts = [];
    ACC_COLOR_SLOTS.forEach((slot) => {
      const c = accColors[slot];
      if (c && c !== "default") parts.push(slot + ":" + c);
    });
    return parts.join(",");
  }

  const ACCESSORY_TABS = [
    {
      id: "hat",
      field: "hat",
      tileCat: "hat",
      label: "Mũ",
      items: [
        { id: "none", label: "Không mũ" },
        { id: "crown", label: "Vương miện" },
        { id: "grad", label: "Mũ cử nhân" },
        { id: "sprout", label: "Mầm xanh" }
      ],
      icon: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M17 39c0-9 6.8-15.5 15-15.5S47 30 47 39H17Z" fill="#C7B3FF"/><path d="M9.5 45.5L13 24l11.5 9L32 18l7.5 15L51 24l3.5 21.5H9.5Z" fill="#FFE082"/><rect x="10" y="45" width="44" height="8" rx="4" fill="#FFC299"/><circle cx="13" cy="21" r="4" fill="#FFE294"/><circle cx="32" cy="15" r="4.5" fill="#FFE294"/><circle cx="51" cy="21" r="4" fill="#FFE294"/><circle cx="32" cy="38.5" r="4" fill="#FFA3AE"/><circle cx="20.5" cy="39.5" r="3" fill="#93C5FD"/><circle cx="43.5" cy="39.5" r="3" fill="#86EFAC"/></svg>`
    },
    {
      id: "scarf",
      field: "scarf",
      tileCat: "hat",
      label: "Khăn",
      items: [
        { id: "none", label: "Không khăn" },
        { id: "red-scarf", label: "Khăn quàng" },
        { id: "babushka", label: "Khăn trùm GD" }
      ],
      icon: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M12 22c0-5 4-8 10-8h20c6 0 10 3 10 8s-4 8-10 8H22c-6 0-10-3-10-8Z" fill="#FF8A80"/><path d="M26 28l-8 23 11-5 6 7 3-25H26Z" fill="#EF5350"/><path d="M35 28l3 21 9-4-2-17H35Z" fill="#F87171"/><circle cx="32" cy="24" r="5" fill="#FCA5A5"/></svg>`
    },
    {
      id: "headphones",
      field: "headphones",
      tileCat: "hat",
      label: "Tai nghe",
      items: [
        { id: "none", label: "Không tai nghe" },
        { id: "headphones", label: "Tai nghe" }
      ],
      icon: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M14 35c0-10.5 8-19 18-19s18 8.5 18 19" stroke="#60A5FA" stroke-width="6" stroke-linecap="round"/><rect x="9" y="32" width="11" height="19" rx="5.5" fill="#3B82F6"/><rect x="44" y="32" width="11" height="19" rx="5.5" fill="#3B82F6"/><rect x="17" y="34" width="4" height="15" rx="2" fill="#BFDBFE"/><rect x="43" y="34" width="4" height="15" rx="2" fill="#BFDBFE"/></svg>`
    },
    {
      id: "glasses",
      field: "glasses",
      tileCat: "glasses",
      label: "Kính",
      items: [
        { id: "none", label: "Không kính" },
        { id: "round", label: "Kính tròn" },
        { id: "shades", label: "Kính râm" },
        { id: "cat-eye", label: "Kính mắt mèo" }
      ],
      icon: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><circle cx="19.5" cy="33.5" r="12" fill="#EFF7FF" stroke="#8AC7FF" stroke-width="5.2"/><circle cx="44.5" cy="33.5" r="12" fill="#EFF7FF" stroke="#8AC7FF" stroke-width="5.2"/><path d="M30.5 31.8c1-.9 2-.9 3 0" stroke="#8AC7FF" stroke-width="5.2" stroke-linecap="round"/><path d="M5.5 30.5h3M55.5 30.5h3" stroke="#8AC7FF" stroke-width="5.2" stroke-linecap="round"/><path d="M14.5 29.5l4.2-4.2M39.5 29.5l4.2-4.2" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round"/></svg>`
    },
    {
      id: "shoes",
      field: "shoes",
      tileCat: "shoes",
      label: "Giày dép",
      items: [
        { id: "none", label: "Chân trần" },
        { id: "sneakers", label: "Giày sneaker" },
        { id: "flip-flops", label: "Dép tông" }
      ],
      icon: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M10 38c0-6 5-12 12-12h10l6 10h12c5 0 8 4 8 8v3H10v-9Z" fill="#3B82F6"/><rect x="10" y="43" width="48" height="6" rx="3" fill="#FFFFFF"/><path d="M28 29l4 6M34 31l3 4" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/></svg>`
    },
    {
      id: "bag",
      field: "bag",
      tileCat: "bag",
      label: "Balo",
      items: [
        { id: "none", label: "Không ba lô" },
        { id: "backpack", label: "Ba lô" }
      ],
      icon: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M23 17a9 9 0 0 1 18 0" stroke="#F59E0B" stroke-width="5" stroke-linecap="round"/><rect x="14" y="18" width="36" height="36" rx="12" fill="#60A5FA"/><rect x="20" y="34" width="24" height="14" rx="6" fill="#93C5FD"/><rect x="24" y="24" width="16" height="5" rx="2.5" fill="#FDE68A"/></svg>`
    }
  ];

  const CATEGORIES = [
    {
      id: "species",
      label: "Bạn đồng hành",
      icon: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><ellipse cx="20" cy="21" rx="6.2" ry="8.2" transform="rotate(-14 20 21)" fill="#FFAFA6"/><ellipse cx="44" cy="21" rx="6.2" ry="8.2" transform="rotate(14 44 21)" fill="#FFAFA6"/><ellipse cx="11.5" cy="34.5" rx="5.5" ry="7.2" transform="rotate(-26 11.5 34.5)" fill="#FFC299"/><ellipse cx="52.5" cy="34.5" rx="5.5" ry="7.2" transform="rotate(26 52.5 34.5)" fill="#FFC299"/><path d="M32 29c-9 0-15.5 6.8-15.5 14.5 0 5.4 4.2 9 9.2 9 2.8 0 4.6-1.2 6.3-1.2s3.5 1.2 6.3 1.2c5 0 9.2-3.6 9.2-9C47.5 35.8 41 29 32 29Z" fill="#FFA3AE"/><path d="M23.5 39c1.2-2.6 3.5-4.2 6.2-4.5" stroke="#FFE4E8" stroke-width="3.2" stroke-linecap="round"/></svg>`
    },
    {
      id: "color",
      label: "Màu lông",
      icon: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M32 8C18.5 8 8 18.5 8 32s10.5 24 24 24c4.3 0 7-2.6 7-6 0-1.8-.7-3.2-1.6-4.4-.8-1 0-2.6 1.3-2.6h5.8C51.2 43 56 38 56 31.5 56 18.2 45 8 32 8Z" fill="#FFE294"/><circle cx="20" cy="31" r="4.6" fill="#FDA4AF"/><circle cx="26" cy="19.5" r="4.6" fill="#93C5FD"/><circle cx="39" cy="19.5" r="4.6" fill="#86EFAC"/><circle cx="46" cy="30" r="4.4" fill="#C7B3FF"/><circle cx="30" cy="44" r="4.2" fill="#FFFFFF"/></svg>`
    },
    {
      id: "expression",
      label: "Biểu cảm",
      icon: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><circle cx="32" cy="32" r="24" fill="#FFE082"/><path d="M18 20c2.2-3.4 5.4-5.6 9.2-6.5" stroke="#FFF6D6" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="18.5" cy="36.5" rx="4.6" ry="3" fill="#FFA3AE"/><ellipse cx="45.5" cy="36.5" rx="4.6" ry="3" fill="#FFA3AE"/><path d="M20.5 28.5c1.1-2.5 4.4-2.5 5.5 0" stroke="#9A6700" stroke-width="3.4" stroke-linecap="round"/><path d="M38 28.5c1.1-2.5 4.4-2.5 5.5 0" stroke="#9A6700" stroke-width="3.4" stroke-linecap="round"/><path d="M24 38.5c2 3.8 5.2 5.5 8 5.5s6-1.7 8-5.5" stroke="#9A6700" stroke-width="3.4" stroke-linecap="round"/></svg>`
    },
    {
      id: "hat",
      label: "Phụ kiện",
      icon: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M17 39c0-9 6.8-15.5 15-15.5S47 30 47 39H17Z" fill="#C7B3FF"/><path d="M9.5 45.5L13 24l11.5 9L32 18l7.5 15L51 24l3.5 21.5H9.5Z" fill="#FFE082"/><rect x="10" y="45" width="44" height="8" rx="4" fill="#FFC299"/><circle cx="13" cy="21" r="4" fill="#FFE294"/><circle cx="32" cy="15" r="4.5" fill="#FFE294"/><circle cx="51" cy="21" r="4" fill="#FFE294"/><circle cx="32" cy="38.5" r="4" fill="#FFA3AE"/><circle cx="20.5" cy="39.5" r="3" fill="#93C5FD"/><circle cx="43.5" cy="39.5" r="3" fill="#86EFAC"/></svg>`
    },
    {
      id: "outfit",
      label: "Trang phục",
      icon: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M21.5 11.5L8.5 19.5l6 10.5 6-3v23.5c0 2.8 2.2 5 5 5h13c2.8 0 5-2.2 5-5V27l6 3 6-10.5-13-8c-2.4 4.2-6.2 6.5-10.5 6.5s-8.1-2.3-10.5-6.5Z" fill="#FFA3AE"/><path d="M23.5 12.2c2.2 3.8 5.2 5.8 8.5 5.8s6.3-2 8.5-5.8" stroke="#FFE4E8" stroke-width="3.6" stroke-linecap="round"/><polygon points="32,27 34.4,32.2 40,32.9 35.9,36.8 37,42.4 32,39.6 27,42.4 28.1,36.8 24,32.9 29.6,32.2" fill="#FFE082"/></svg>`
    },
    {
      id: "bg",
      label: "Nền",
      icon: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><rect x="7" y="11" width="50" height="42" rx="11" fill="#BCE0FF"/><circle cx="21" cy="23.5" r="6" fill="#FFE28A"/><ellipse cx="42" cy="23" rx="7" ry="3.8" fill="#FFFFFF"/><path d="M7 42c7-8 15-8 23-1l12 12H18A11 11 0 0 1 7 42Z" fill="#86E3B4"/><path d="M24 53c10-15 22-18 33-11a11 11 0 0 1-11 11H24Z" fill="#7ADAA9"/></svg>`
    }
  ];

  const OPTION_MAP = {
    species: SPECIES,
    color: PALETTES,
    expression: EXPRESSIONS,
    hat: HATS,
    glasses: GLASSES,
    outfit: OUTFITS,
    bag: BAGS,
    shoes: SHOES,
    bg: BACKGROUNDS
  };

  const SPECIES_DEFAULT_NAMES = {
    fox: "Cáo Cam",
    lion: "Sư Tử",
    panda: "Gấu Trúc",
    frog: "Ếch Xanh",
    pig: "Heo Hồng",
    bunny: "Thỏ Vàng",
    cat: "Mèo Bông",
    dino: "Khủng Long",
    poodle: "Poodle Xù",
    capybara: "Capybara",
    corgi: "Chó Corgi",
    owl: "Cú Thông Thái"
  };

  function getDefaultSpeciesName(species) {
    return SPECIES_DEFAULT_NAMES[normalizeSpecies(species)] || "Bạn đồng hành";
  }

  function sanitizeCustomName(raw, species) {
    if (typeof raw !== "string") return "";
    const cleaned = raw.trim().replace(/\s+/g, " ").slice(0, 24).trim();
    if (!cleaned) return "";
    if (cleaned === getDefaultSpeciesName(species)) return "";
    return cleaned;
  }

  function getDisplayName(child, species) {
    const cfg = species ? getSpeciesConfig(child, species) : getConfig(child);
    const sp = normalizeSpecies(cfg && cfg.species ? cfg.species : species);
    const custom = sanitizeCustomName(cfg && cfg.customName, sp);
    return custom || getDefaultSpeciesName(sp);
  }

  const studioState = {
    activeCat: "species",
    activeAccSub: "hat",
    draft: null,
    childId: null,
    editingName: false,
    pendingName: ""
  };

  let svgUid = 0;

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normalizeSpecies(speciesId) {
    const raw = String(speciesId || "").trim();
    const mapped = SPECIES_ALIASES[raw] || raw;
    return SPECIES.some((s) => s.id === mapped) ? mapped : "fox";
  }

  function normalizeBg(bgId) {
    const raw = String(bgId || "").trim();
    if (raw === "studio-neutral") return "studio-neutral";
    const mapped = BG_ALIASES[raw] || raw;
    return BACKGROUNDS.some((b) => b.id === mapped) ? mapped : "garden";
  }

  function loadStore() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (_err) {
      return {};
    }
  }

  function saveStore(map) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    } catch (_err) {
      /* ignore quota / storage blocks */
    }
  }

  function getDefaultConfig(child) {
    if (child && child.defaultAvatar && typeof child.defaultAvatar === "object") {
      return Object.assign({}, child.defaultAvatar);
    }
    const id = child && child.id ? String(child.id) : "";
    const name = child && child.name ? String(child.name).toLowerCase() : "";
    if (!id || id === "7314e8f828c24a55" || name.includes("test2")) {
      return {
        species: "fox",
        color: "native",
        expression: "cute",
        hat: "none",
        glasses: "none",
        outfit: "none",
        motion: "idle",
        bg: "sunshine"
      };
    }
    if (name.includes("test 3") || name.includes("test3")) {
      return {
        species: "panda",
        color: "native",
        expression: "cute",
        hat: "none",
        glasses: "none",
        outfit: "none",
        motion: "idle",
        bg: "forest"
      };
    }
    const pool = [
      { species: "bunny", color: "native", expression: "cute", hat: "sprout", scarf: "none", headphones: "none", glasses: "none", outfit: "none", bag: "none", shoes: "none", motion: "idle", bg: "forest" },
      { species: "lion", color: "native", expression: "sparkle", hat: "crown", scarf: "none", headphones: "none", glasses: "none", outfit: "none", bag: "none", shoes: "none", motion: "idle", bg: "sunshine" },
      { species: "capybara", color: "native", expression: "curious", hat: "none", scarf: "none", headphones: "none", glasses: "none", outfit: "none", bag: "none", shoes: "none", motion: "idle", bg: "mountain" },
      { species: "panda", color: "native", expression: "happy", hat: "none", scarf: "red-scarf", headphones: "none", glasses: "none", outfit: "none", bag: "none", shoes: "none", motion: "idle", bg: "peach" }
    ];
    let hash = 0;
    for (let i = 0; i < id.length; i += 1) {
      hash = (hash * 31 + id.charCodeAt(i)) | 0;
    }
    return Object.assign({}, pool[Math.abs(hash) % pool.length]);
  }

  function normalizeConfig(cfg, fallback) {
    const base = Object.assign({}, fallback || getDefaultConfig(null), cfg || {});
    base.species = normalizeSpecies(base.species);
    base.bg = normalizeBg(base.bg);
    if (!PALETTES.some((p) => p.id === base.color)) base.color = "native";
    if (!EXPRESSIONS.some((ex) => ex.id === base.expression)) base.expression = "cute";
    if (NECK_ACCESSORY_IDS.has(base.outfit)) {
      if (!base.hat || base.hat === "none") base.hat = base.outfit;
      base.outfit = "none";
    }
    if (!HATS.some((h) => h.id === base.hat)) base.hat = "none";
    base.scarf = base.scarf || "none";
    base.headphones = base.headphones || "none";
    if (base.hat === "red-scarf" || base.hat === "babushka") {
      if (base.scarf === "none") base.scarf = base.hat;
      base.hat = "none";
    } else if (base.hat === "headphones") {
      if (base.headphones === "none") base.headphones = "headphones";
      base.hat = "none";
    }
    if (!SCARVES_3D_IDS.has(base.scarf)) base.scarf = "none";
    if (!HEADPHONES_3D_IDS.has(base.headphones)) base.headphones = "none";
    if (!OUTFITS.some((o) => o.id === base.outfit)) base.outfit = "none";
    if (SPECIES_3D.has(base.species)) {
      if (!HEAD_HATS_3D_IDS.has(base.hat)) base.hat = "none";
      if (base.outfit === "school-uniform") base.outfit = "truongnha-boy";
      if (base.outfit === "grad-robe") base.outfit = "grad-gown";
      if (base.glasses === "star") base.glasses = "cat-eye";
    }
    if (!BAGS.some((b) => b.id === base.bag)) base.bag = "none";
    if (!SHOES.some((s) => s.id === base.shoes)) base.shoes = "none";
    base.accColors = normalizeAccColors(base.accColors, base);
    base.customName = sanitizeCustomName(base.customName, base.species);
    return base;
  }

  const SPECIES_DEFAULT_BG = {
    fox: "forest",
    lion: "sunshine",
    panda: "peach",
    frog: "mountain",
    pig: "peach",
    bunny: "sunshine",
    cat: "bamboo",
    dino: "garden",
    poodle: "winter",
    capybara: "desert",
    corgi: "sunshine",
    owl: "space"
  };

  function getSpeciesDefaultConfig(species, fallbackBg) {
    const normSp = normalizeSpecies(species);
    const bg = fallbackBg || SPECIES_DEFAULT_BG[normSp] || "sunshine";
    return normalizeConfig({
      species: normSp,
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
      bg: bg,
      accColors: {},
      customName: ""
    }, getDefaultConfig(null));
  }

  function cloneCfg(cfg) {
    const copy = Object.assign({}, cfg || {});
    if (cfg && cfg.accColors && typeof cfg.accColors === "object") {
      copy.accColors = Object.assign({}, cfg.accColors);
    }
    return copy;
  }

  function getConfig(child) {
    const def = getDefaultConfig(child);
    if (!child || !child.id) return def;
    const store = loadStore();
    const saved = store[child.id];
    if (!saved || typeof saved !== "object") return def;
    return normalizeConfig(saved, def);
  }

  function getSpeciesConfig(child, species, fallbackBg) {
    const normSp = normalizeSpecies(species);
    const def = getSpeciesDefaultConfig(normSp, fallbackBg);
    if (!child || !child.id) return def;
    const store = loadStore();
    const spSaved = store[child.id + "::" + normSp];
    if (spSaved && typeof spSaved === "object") {
      return normalizeConfig(spSaved, def);
    }
    const active = store[child.id];
    if (active && typeof active === "object" && normalizeSpecies(active.species) === normSp) {
      return normalizeConfig(active, def);
    }
    return def;
  }

  function setConfig(child, cfg) {
    if (!child || !child.id) return;
    const store = loadStore();
    const next = normalizeConfig(cfg, getSpeciesDefaultConfig(cfg && cfg.species, cfg && cfg.bg));
    store[child.id] = next;
    store[child.id + "::" + next.species] = next;
    saveStore(store);
  }

  function switchSpecies(child, species, fallbackBg) {
    const normSp = normalizeSpecies(species);
    const def = getSpeciesDefaultConfig(normSp, fallbackBg);
    if (!child || !child.id) return def;
    const store = loadStore();
    const curRaw = store[child.id];
    if (curRaw && typeof curRaw === "object") {
      const cur = normalizeConfig(curRaw, getDefaultConfig(child));
      store[child.id + "::" + cur.species] = cur;
    }
    const spSaved = store[child.id + "::" + normSp];
    const next = spSaved && typeof spSaved === "object"
      ? normalizeConfig(spSaved, def)
      : def;
    store[child.id] = next;
    store[child.id + "::" + normSp] = next;
    saveStore(store);
    return next;
  }

  const NATIVE_SPECIES_COLORS = {
    puppy: {
      head: "#FFFFFF",
      body: "#FFFFFF",
      limbs: "#F4F6FA",
      ears: "#B4652A",
      earFold: "#8D4B1B",
      innerEar: "#FCE1E8",
      patch: "#B4652A",
      muzzle: "#FFF8F6",
      belly: "#FADADD",
      nose: "#4E2C1B",
      hoof: "#F4F6FA",
      whiskers: "#3F2319",
      isDarkEyeBg: false
    },
    poodle: {
      head: "#D47733",
      body: "#D47733",
      crown: "#E28A42",
      limbs: "#BE6020",
      ears: "#BE6020",
      earFold: "#A85118",
      innerEar: "#FDBB84",
      patch: "#E28A42",
      muzzle: "#FDBB84",
      belly: "#FDBB84",
      nose: "#4B2210",
      hoof: "#BE6020",
      paw: "#FDBB84",
      whiskers: "#4B2210",
      isDarkEyeBg: false
    },
    husky: {
      head: "#767A89",
      body: "#767A89",
      limbs: "#767A89",
      ears: "#767A89",
      earFold: "#616575",
      innerEar: "#F48FB1",
      patch: "#FFFFFF",
      muzzle: "#FFFFFF",
      belly: "#FFFFFF",
      nose: "#F47286",
      hoof: "#FFFFFF",
      whiskers: "#3F2319",
      isDarkEyeBg: false
    },
    spaniel: {
      head: "#C97834",
      body: "#C97834",
      limbs: "#B96726",
      ears: "#8D4B1E",
      earFold: "#723912",
      innerEar: "#F4C380",
      patch: "#FFF4E2",
      muzzle: "#F4C380",
      belly: "#F4C380",
      nose: "#F47C7C",
      hoof: "#B96726",
      whiskers: "#3F2319",
      isDarkEyeBg: false
    },
    bear: {
      head: "#FA74B3",
      body: "#FA74B3",
      limbs: "#F25CA2",
      ears: "#FA74B3",
      earFold: "#E55296",
      innerEar: "#E55296",
      patch: "#E55296",
      muzzle: "#FCE7CA",
      belly: "#FFB3D7",
      nose: "#4A2511",
      hoof: "#F25CA2",
      whiskers: "#3F2319",
      isDarkEyeBg: false
    },
    panda: {
      head: "#FFFFFF",
      body: "#FFFFFF",
      limbs: "#424752",
      ears: "#424752",
      earFold: "#2E333D",
      innerEar: "#636875",
      patch: "#424752",
      muzzle: "#F8FAFC",
      belly: "#F1F5F9",
      nose: "#2E333D",
      hoof: "#424752",
      whiskers: "#3F2319",
      isDarkEyeBg: true
    },
    bunny: {
      head: "#89C4F8",
      body: "#89C4F8",
      limbs: "#74B4F0",
      ears: "#89C4F8",
      earFold: "#74B4F0",
      innerEar: "#FFC4CC",
      patch: "#74B4F0",
      muzzle: "#FAF4EE",
      belly: "#FAF4EE",
      paw: "#FAF4EE",
      nose: "#4A2511",
      hoof: "#74B4F0",
      whiskers: "#4A2511",
      isDarkEyeBg: false
    },
    "fluffy-bunny": {
      head: "#BFA6E6",
      body: "#BFA6E6",
      crown: "#D1BDF0",
      limbs: "#AC90DB",
      ears: "#BFA6E6",
      earFold: "#AC90DB",
      innerEar: "#FFC4CC",
      patch: "#AC90DB",
      muzzle: "#FAF4EE",
      belly: "#FAF4EE",
      paw: "#FAF4EE",
      nose: "#4A2511",
      hoof: "#AC90DB",
      whiskers: "#4A2511",
      isDarkEyeBg: false
    },
    cow: {
      head: "#FFFFFF",
      body: "#FFFFFF",
      limbs: "#F3F5F9",
      ears: "#FFFFFF",
      earFold: "#3E434D",
      innerEar: "#FBC4CE",
      patch: "#3E434D",
      muzzle: "#FBC4CE",
      belly: "#F4F6FA",
      nose: "#4A2C2A",
      hoof: "#B6BCC8",
      horn: "#FDE073",
      whiskers: "#3F2319",
      isDarkEyeBg: false
    },
    calf: {
      head: "#FFBF29",
      body: "#FFBF29",
      limbs: "#EC900B",
      ears: "#EC900B",
      earFold: "#D97F06",
      innerEar: "#FFCCB6",
      patch: "#EC900B",
      muzzle: "#FFF2D6",
      belly: "#FFF2D6",
      nose: "#6B3F1F",
      hoof: "#6B3F1F",
      horn: "#6B3F1F",
      whiskers: "#4A2311",
      isDarkEyeBg: false
    },
    "cat-brown": {
      head: "#A86A4D",
      body: "#A86A4D",
      limbs: "#96593D",
      ears: "#A86A4D",
      earFold: "#874E34",
      innerEar: "#E7A38C",
      patch: "#874E34",
      muzzle: "#FFF4EC",
      belly: "#F4C8B4",
      nose: "#F27B89",
      hoof: "#96593D",
      paw: "#FFF4EC",
      stripe: "#8C5136",
      whiskers: "#3F2319",
      isDarkEyeBg: false
    },
    cat: {
      head: "#FFFFFF",
      body: "#FFFFFF",
      limbs: "#F4F6FA",
      ears: "#FFFFFF",
      earFold: "#E9EEF5",
      innerEar: "#F8A5B8",
      patch: "#FCE1E8",
      muzzle: "#FFF6F8",
      belly: "#FCE1E8",
      nose: "#F47286",
      hoof: "#F4F6FA",
      paw: "#F3F6FB",
      stripe: "#F8C8D8",
      whiskers: "#3F2319",
      isDarkEyeBg: false
    },
    dino: {
      head: "#96C449",
      body: "#96C449",
      limbs: "#78AC3F",
      ears: "#78AC3F",
      earFold: "#6A9B34",
      innerEar: "#FEF4E4",
      patch: "#78AC3F",
      muzzle: "#FEF4E4",
      belly: "#FEF4E4",
      paw: "#FEF4E4",
      nose: "#4A2511",
      hoof: "#78AC3F",
      whiskers: "#4A2511",
      isDarkEyeBg: false
    },
    fox: {
      head: "#F68A38",
      body: "#F68A38",
      limbs: "#E57726",
      ears: "#F68A38",
      earFold: "#E57726",
      innerEar: "#FEF1D8",
      patch: "#FEF1D8",
      muzzle: "#FEF1D8",
      belly: "#FEF4E4",
      paw: "#FEF4E4",
      nose: "#4A2511",
      hoof: "#E57726",
      whiskers: "#4A2511",
      isDarkEyeBg: false
    },
    pelican: {
      head: "#7CA2D1",
      body: "#7CA2D1",
      limbs: "#4E71A4",
      ears: "#4E71A4",
      earFold: "#3E6193",
      innerEar: "#F6ECE8",
      patch: "#FBBF3F",
      muzzle: "#F6ECE8",
      belly: "#F6ECE8",
      paw: "#F6ECE8",
      nose: "#F6A115",
      hoof: "#F6A115",
      whiskers: "#4A2B16",
      isDarkEyeBg: false
    },
    owl: {
      head: "#A96D46",
      body: "#A96D46",
      limbs: "#8F5936",
      ears: "#8F5936",
      earFold: "#7A4A2B",
      innerEar: "#F8E8D0",
      patch: "#F6B1A5",
      muzzle: "#F8E8D0",
      belly: "#F8E8D0",
      paw: "#F8E8D0",
      nose: "#F9A310",
      hoof: "#F7A310",
      whiskers: "#4A2B16",
      isDarkEyeBg: false
    },
    flamingo: {
      head: "#FBC4C4",
      body: "#F59094",
      limbs: "#D86970",
      ears: "#D86970",
      earFold: "#CC5A63",
      innerEar: "#F7E4DF",
      patch: "#CC5A63",
      muzzle: "#F7E4DF",
      belly: "#F7E4DF",
      paw: "#F7E4DF",
      nose: "#F4B333",
      hoof: "#784B2F",
      whiskers: "#4A2B16",
      isDarkEyeBg: false
    },
    pig: {
      head: "#F9BFC5",
      body: "#F9BFC5",
      limbs: "#E38187",
      ears: "#FBADB2",
      earFold: "#E38187",
      innerEar: "#FDE0E5",
      patch: "#CB4F53",
      muzzle: "#FDE0E5",
      belly: "#FAD7DF",
      paw: "#D46B70",
      nose: "#F7999E",
      hoof: "#D46B70",
      whiskers: "#4A2B16",
      stripe: "#D46B70",
      isDarkEyeBg: false
    },
    bee: {
      head: "#FCC243",
      body: "#FCC243",
      limbs: "#E6A726",
      ears: "#6F4528",
      earFold: "#6F4528",
      innerEar: "#DDE6F2",
      patch: "#6F4528",
      muzzle: "#DDE6F2",
      belly: "#FFF4CC",
      paw: "#DDE6F2",
      nose: "#4A2B16",
      hoof: "#6F4528",
      whiskers: "#4A2B16",
      stripe: "#6F4528",
      isDarkEyeBg: false
    },
    turtle: {
      head: "#B6C66A",
      body: "#B6C66A",
      limbs: "#9FB34B",
      ears: "#9FB34B",
      earFold: "#879B3B",
      innerEar: "#F4DAB4",
      patch: "#FAC043",
      muzzle: "#F4DAB4",
      belly: "#F4DAB4",
      paw: "#F3DBBA",
      nose: "#4A2B16",
      hoof: "#F3DBBA",
      whiskers: "#4A2B16",
      stripe: "#D5991E",
      isDarkEyeBg: false
    },
    squirrel: {
      head: "#FAF8F8",
      body: "#FAF8F8",
      limbs: "#E5E4E7",
      ears: "#E5E4E7",
      earFold: "#D5D4D8",
      innerEar: "#E0DFE2",
      patch: "#E5E4E7",
      muzzle: "#FFFFFF",
      belly: "#FFFFFF",
      paw: "#FFFFFF",
      nose: "#4A2B16",
      hoof: "#E5E4E7",
      whiskers: "#4A2B16",
      stripe: "#D5D4D8",
      isDarkEyeBg: false
    },
    frog: {
      head: "#95C649",
      body: "#95C649",
      limbs: "#7BB03B",
      ears: "#7BB03B",
      earFold: "#629428",
      innerEar: "#FBC4C9",
      patch: "#E8F2C0",
      muzzle: "#FBF0DE",
      belly: "#FBF0DE",
      paw: "#FBF0DE",
      nose: "#533118",
      hoof: "#7BB03B",
      whiskers: "#533118",
      stripe: "#629428",
      isDarkEyeBg: false
    },
    lion: {
      head: "#FBCA4D",
      body: "#FBCA4D",
      limbs: "#EE7C1D",
      ears: "#EE7C1D",
      earFold: "#D66614",
      innerEar: "#FAEBD6",
      patch: "#EE7C1D",
      muzzle: "#F9E9D4",
      belly: "#F9E9D4",
      paw: "#F9E9D4",
      nose: "#87400B",
      hoof: "#D66614",
      whiskers: "#4A2B16",
      stripe: "#D66614",
      isDarkEyeBg: false
    }
  };

  function getNativePawColor(sp, col) {
    if (col.paw) return col.paw;
    if (sp === "husky") return "#FFFFFF";
    if (sp === "puppy") return "#F4F6FA";
    if (sp === "panda") return "#424752";
    if (sp === "cow" || sp === "calf") return col.limbs;
    return col.belly;
  }

  function lightenHex(hex, amount) {
    const clean = String(hex || "").replace(/^#/, "");
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return hex;
    const r = Math.min(255, Math.round(parseInt(clean.slice(0, 2), 16) + (255 - parseInt(clean.slice(0, 2), 16)) * amount));
    const g = Math.min(255, Math.round(parseInt(clean.slice(2, 4), 16) + (255 - parseInt(clean.slice(2, 4), 16)) * amount));
    const b = Math.min(255, Math.round(parseInt(clean.slice(4, 6), 16) + (255 - parseInt(clean.slice(4, 6), 16)) * amount));
    return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
  }

  function darkenHex(hex, amount) {
    const clean = String(hex || "").replace(/^#/, "");
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return hex;
    const factor = Math.max(0, 1 - amount);
    const r = Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor));
    const g = Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor));
    const b = Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor));
    return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
  }

  function resolveSpeciesColors(species, colorId) {
    const sp = normalizeSpecies(species);
    const nativeCols = NATIVE_SPECIES_COLORS[sp] || NATIVE_SPECIES_COLORS.cat;
    if (!colorId || colorId === "native") {
      return Object.assign({}, nativeCols, {
        paw: getNativePawColor(sp, nativeCols),
        stripe: nativeCols.stripe || nativeCols.earFold,
        cheek: nativeCols.cheek || null,
        isColored: false
      });
    }

    const p = PALETTES.find((x) => x.id === colorId) || PALETTES[1];
    if (sp === "panda") {
      return Object.assign({}, nativeCols, {
        head: p.belly,
        body: p.belly,
        belly: "#FFFFFF",
        muzzle: "#FFFFFF",
        ears: p.stripe,
        limbs: p.stripe,
        patch: p.stripe,
        hoof: p.stripe,
        paw: p.stripe,
        stripe: p.stripe,
        cheek: p.innerEar,
        isColored: true,
        isDarkEyeBg: true
      });
    }

    const isColoredCat = sp === "cat" || sp === "cat-brown";
    return Object.assign({}, nativeCols, {
      head: p.body,
      body: p.body,
      crown: sp === "poodle" || sp === "fluffy-bunny" ? lightenHex(p.body, 0.16) : p.body,
      limbs: p.shade,
      ears: sp === "spaniel" || sp === "puppy" ? p.stripe : sp === "poodle" || sp === "calf" ? p.shade : p.body,
      earFold: p.shade,
      innerEar: isColoredCat ? "#FFFFFF" : p.innerEar,
      patch: sp === "husky" || sp === "spaniel" ? p.belly : p.shade,
      muzzle: sp === "husky" || isColoredCat ? "#FFFFFF" : p.belly,
      belly: p.belly,
      nose: isColoredCat ? p.stripe : nativeCols.nose,
      hoof: p.stripe,
      horn: sp === "calf" ? p.stripe : nativeCols.horn,
      paw: isColoredCat ? "#FFFFFF" : p.belly,
      stripe: p.stripe,
      cheek: p.innerEar,
      isColored: true
    });
  }

  /* ------------------------------------------------------------------------
     BỘ VẼ VECTOR 2D PHẲNG KHÔNG VIỀN (VIEWBOX 0 0 240 240)
     ------------------------------------------------------------------------ */
  function fivePetalFlower(cx, cy, r, petalCol, centerCol) {
    const d = r * 0.56;
    const pr = r * 0.44;
    let petals = "";
    for (let i = 0; i < 5; i += 1) {
      const ang = ((-90 + i * 72) * Math.PI) / 180;
      const px = (cx + Math.cos(ang) * d).toFixed(1);
      const py = (cy + Math.sin(ang) * d).toFixed(1);
      petals += `<circle cx="${px}" cy="${py}" r="${pr.toFixed(1)}" fill="${petalCol}"/>`;
    }
    return `<g>${petals}<circle cx="${cx}" cy="${cy}" r="${(r * 0.34).toFixed(1)}" fill="${centerCol}"/></g>`;
  }

  function renderBackgroundSvg(bgId, uid) {
    if (bgId === "studio-neutral") {
      return `<rect width="240" height="240" fill="#EFECE7"/>`;
    }
    const id = normalizeBg(bgId);
    const u = uid != null ? uid : ++svgUid;
    const skyId = `avbg-${u}-sky`;

    switch (id) {
      case "rainbow":
        return `
          <defs>
            <linearGradient id="${skyId}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#6DC5FC"/>
              <stop offset="100%" stop-color="#9BD9FE"/>
            </linearGradient>
          </defs>
          <rect width="240" height="240" fill="url(#${skyId})"/>
          <path d="M 38 102 A 82 82 0 0 1 202 102" fill="none" stroke="#FFA4DB" stroke-width="10"/>
          <path d="M 46 102 A 74 74 0 0 1 194 102" fill="none" stroke="#FFD08E" stroke-width="10"/>
          <path d="M 54 102 A 66 66 0 0 1 186 102" fill="none" stroke="#FFF082" stroke-width="10"/>
          <path d="M 62 102 A 58 58 0 0 1 178 102" fill="none" stroke="#A8EAB5" stroke-width="10"/>
          <path d="M 70 102 A 50 50 0 0 1 170 102" fill="none" stroke="#68B9FA" stroke-width="10"/>
          <g fill="#EDF7FF">
            <ellipse cx="48" cy="100" rx="22" ry="11"/>
            <circle cx="40" cy="92" r="11"/>
            <circle cx="56" cy="94" r="9"/>
            <ellipse cx="192" cy="100" rx="22" ry="11"/>
            <circle cx="184" cy="94" r="9"/>
            <circle cx="200" cy="92" r="11"/>
          </g>
        `;

      case "garden":
        return `
          <defs>
            <linearGradient id="${skyId}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#84CBFE"/>
              <stop offset="100%" stop-color="#B8E3FF"/>
            </linearGradient>
          </defs>
          <rect width="240" height="240" fill="url(#${skyId})"/>
          <g fill="#E8F5FF">
            <ellipse cx="62" cy="64" rx="22" ry="10"/>
            <circle cx="54" cy="56" r="10"/>
            <circle cx="69" cy="58" r="8"/>
          </g>
          <path d="M -8 192 Q 66 172 146 196 Q 200 176 248 190 L 248 248 L -8 248 Z" fill="#A5DA73"/>
          <path d="M -8 206 Q 112 184 248 206 L 248 248 L -8 248 Z" fill="#92CE5E"/>
          ${fivePetalFlower(50, 186, 17, "#FF85A1", "#FFE26A")}
          ${fivePetalFlower(190, 184, 17, "#FFD859", "#FFF3B0")}
          ${fivePetalFlower(120, 214, 10, "#FFFFFF", "#FFD859")}
        `;

      case "sunshine":
        return `
          <defs>
            <linearGradient id="${skyId}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FDE1AF"/>
              <stop offset="100%" stop-color="#FEF2D9"/>
            </linearGradient>
          </defs>
          <rect width="240" height="240" fill="url(#${skyId})"/>
          <g fill="#FFE45E">
            <circle cx="176" cy="56" r="14.5"/>
            <rect x="174" y="31" width="4" height="7" rx="2"/>
            <rect x="174" y="74" width="4" height="7" rx="2"/>
            <rect x="151" y="54" width="7" height="4" rx="2"/>
            <rect x="194" y="54" width="7" height="4" rx="2"/>
            <rect x="157" y="38" width="4" height="7" rx="2" transform="rotate(-45 159 41.5)"/>
            <rect x="191" y="69" width="4" height="7" rx="2" transform="rotate(-45 193 72.5)"/>
            <rect x="191" y="38" width="4" height="7" rx="2" transform="rotate(45 193 41.5)"/>
            <rect x="157" y="69" width="4" height="7" rx="2" transform="rotate(45 159 72.5)"/>
          </g>
          <g fill="#FFF9EC">
            <ellipse cx="62" cy="66" rx="22" ry="10"/>
            <circle cx="55" cy="58" r="10"/>
            <circle cx="70" cy="60" r="8"/>
          </g>
          <path d="M -8 182 Q 66 168 136 184 L 248 184 L 248 248 L -8 248 Z" fill="#B8E482"/>
          <path d="M -8 192 Q 72 184 128 194 L 248 190 L 248 248 L -8 248 Z" fill="#A0D566"/>
          <path d="M 102 184 Q 156 188 122 204 Q 78 220 42 246 L 146 246 Q 198 220 222 204 Q 232 192 178 184 Z" fill="#77C9FC"/>
        `;

      case "forest":
        return `
          <defs>
            <linearGradient id="${skyId}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#8DD1FE"/>
              <stop offset="100%" stop-color="#C8EBFF"/>
            </linearGradient>
          </defs>
          <rect width="240" height="240" fill="url(#${skyId})"/>
          <g fill="#B4754B">
            <path d="M -4 202 C 12 162, 16 112, 12 62 L 32 62 C 30 112, 32 162, 42 204 Z"/>
            <path d="M 244 202 C 228 162, 224 112, 228 62 L 208 62 C 210 112, 208 162, 198 204 Z"/>
          </g>
          <g fill="#8FD166">
            <circle cx="24" cy="36" r="34"/>
            <circle cx="60" cy="22" r="28"/>
            <circle cx="216" cy="36" r="34"/>
            <circle cx="180" cy="22" r="28"/>
          </g>
          <g fill="#A8DF7F">
            <circle cx="12" cy="50" r="24"/>
            <circle cx="44" cy="38" r="24"/>
            <circle cx="228" cy="50" r="24"/>
            <circle cx="196" cy="38" r="24"/>
          </g>
          <path d="M -8 202 Q 120 184 248 202 L 248 248 L -8 248 Z" fill="#BBE491"/>
        `;

      case "bamboo":
        return `
          <defs>
            <linearGradient id="${skyId}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#D6F3DF"/>
              <stop offset="100%" stop-color="#EFFBF2"/>
            </linearGradient>
          </defs>
          <rect width="240" height="240" fill="url(#${skyId})"/>
          <path d="M -8 190 Q 64 176 126 188 Q 186 176 248 190 L 248 248 L -8 248 Z" fill="#C4E8CC"/>
          <g transform="rotate(-4 52 120)">
            <rect x="46" y="-8" width="11" height="218" rx="4" fill="#B0DFB8"/>
            <rect x="45" y="48" width="13" height="3" rx="1.5" fill="#DDF5E1"/>
            <rect x="45" y="102" width="13" height="3" rx="1.5" fill="#DDF5E1"/>
            <rect x="45" y="156" width="13" height="3" rx="1.5" fill="#DDF5E1"/>
          </g>
          <g transform="rotate(4 188 120)">
            <rect x="183" y="-8" width="11" height="218" rx="4" fill="#B0DFB8"/>
            <rect x="182" y="42" width="13" height="3" rx="1.5" fill="#DDF5E1"/>
            <rect x="182" y="96" width="13" height="3" rx="1.5" fill="#DDF5E1"/>
            <rect x="182" y="150" width="13" height="3" rx="1.5" fill="#DDF5E1"/>
          </g>
          <g transform="rotate(-2 20 120)">
            <rect x="13" y="-8" width="14" height="224" rx="5" fill="#5BB773"/>
            <rect x="15" y="-8" width="4" height="224" fill="#7BD18D" opacity="0.6"/>
            <rect x="11.5" y="46" width="17" height="3.5" rx="1.7" fill="#C8F0CE"/>
            <rect x="11.5" y="96" width="17" height="3.5" rx="1.7" fill="#C8F0CE"/>
            <rect x="11.5" y="148" width="17" height="3.5" rx="1.7" fill="#C8F0CE"/>
          </g>
          <g transform="rotate(3 38 120)">
            <rect x="31" y="-8" width="12" height="224" rx="4.5" fill="#72C884"/>
            <rect x="33" y="-8" width="3.5" height="224" fill="#9AE2A7" opacity="0.65"/>
            <rect x="29.5" y="54" width="15" height="3.2" rx="1.6" fill="#D4F5DA"/>
            <rect x="29.5" y="106" width="15" height="3.2" rx="1.6" fill="#D4F5DA"/>
            <rect x="29.5" y="158" width="15" height="3.2" rx="1.6" fill="#D4F5DA"/>
          </g>
          <g transform="rotate(2 220 120)">
            <rect x="213" y="-8" width="14" height="224" rx="5" fill="#5BB773"/>
            <rect x="215" y="-8" width="4" height="224" fill="#7BD18D" opacity="0.6"/>
            <rect x="211.5" y="44" width="17" height="3.5" rx="1.7" fill="#C8F0CE"/>
            <rect x="211.5" y="96" width="17" height="3.5" rx="1.7" fill="#C8F0CE"/>
            <rect x="211.5" y="148" width="17" height="3.5" rx="1.7" fill="#C8F0CE"/>
          </g>
          <g transform="rotate(-3 202 120)">
            <rect x="197" y="-8" width="12" height="224" rx="4.5" fill="#72C884"/>
            <rect x="199" y="-8" width="3.5" height="224" fill="#9AE2A7" opacity="0.65"/>
            <rect x="195.5" y="52" width="15" height="3.2" rx="1.6" fill="#D4F5DA"/>
            <rect x="195.5" y="104" width="15" height="3.2" rx="1.6" fill="#D4F5DA"/>
            <rect x="195.5" y="156" width="15" height="3.2" rx="1.6" fill="#D4F5DA"/>
          </g>
          <g fill="#4BA964">
            <path d="M 38 54 Q 50 44 63 48 Q 52 58 38 54 Z"/>
            <path d="M 39 54 Q 53 56 61 66 Q 48 64 39 54 Z"/>
            <path d="M 202 52 Q 190 42 177 46 Q 188 56 202 52 Z"/>
            <path d="M 201 52 Q 187 54 179 64 Q 192 62 201 52 Z"/>
          </g>
          <g fill="#73CC85">
            <path d="M 39 53 Q 46 39 57 36 Q 51 49 39 53 Z"/>
            <path d="M 201 51 Q 194 37 183 34 Q 189 47 201 51 Z"/>
            <path d="M 41 146 Q 54 139 65 144 Q 53 153 41 146 Z"/>
            <path d="M 41 147 Q 54 150 61 159 Q 48 157 41 147 Z"/>
            <path d="M 199 148 Q 186 141 175 146 Q 187 155 199 148 Z"/>
            <path d="M 199 149 Q 186 152 179 161 Q 192 159 199 149 Z"/>
          </g>
          <path d="M -8 202 Q 120 186 248 202 L 248 248 L -8 248 Z" fill="#A4DA9E"/>
        `;

      case "mountain":
        return `
          <defs>
            <linearGradient id="${skyId}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#83CBFE"/>
              <stop offset="100%" stop-color="#BAE4FF"/>
            </linearGradient>
          </defs>
          <rect width="240" height="240" fill="url(#${skyId})"/>
          <g fill="#EAF6FF">
            <ellipse cx="180" cy="62" rx="22" ry="10"/>
            <circle cx="172" cy="54" r="9.5"/>
            <circle cx="187" cy="56" r="8"/>
          </g>
          <path d="M 68 208 L 116 174 Q 122 170 128 174 L 178 208 Z" fill="#B9BBF5"/>
          <path d="M -10 212 L 50 152 Q 56 146 62 152 L 136 216 Z" fill="#77C2C4"/>
          <path d="M 32 170 L 50 152 Q 56 146 62 152 L 79 167 Q 70 171 62 165 Q 52 172 42 167 Z" fill="#EAF6FF"/>
          <path d="M 102 216 L 182 140 Q 189 134 196 140 L 252 212 Z" fill="#7AA7E9"/>
          <path d="M 162 159 L 182 140 Q 189 134 196 140 L 216 164 Q 204 166 194 159 Q 181 168 168 161 Z" fill="#EAF6FF"/>
          <path d="M -8 204 Q 120 184 248 202 L 248 248 L -8 248 Z" fill="#A4D879"/>
        `;

      case "peach":
        return `
          <defs>
            <linearGradient id="${skyId}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FCD4DD"/>
              <stop offset="100%" stop-color="#FFEAF0"/>
            </linearGradient>
          </defs>
          <rect width="240" height="240" fill="url(#${skyId})"/>
          <path d="M 8 102 Q 68 62 138 6" fill="none" stroke="#9A604E" stroke-width="7" stroke-linecap="round"/>
          <path d="M 52 72 Q 36 82 28 96" fill="none" stroke="#9A604E" stroke-width="4" stroke-linecap="round"/>
          <circle cx="32" cy="88" r="7" fill="#FB9FB4"/>
          ${fivePetalFlower(64, 56, 17, "#FFF3F6", "#F697AE")}
          <g fill="#FDE073">
            <circle cx="64" cy="52" r="1.4"/><circle cx="60.5" cy="58" r="1.4"/><circle cx="67.5" cy="58" r="1.4"/>
          </g>
          ${fivePetalFlower(108, 34, 14, "#FFF3F6", "#F697AE")}
          <g fill="#FDE073">
            <circle cx="108" cy="31" r="1.2"/><circle cx="105" cy="36" r="1.2"/><circle cx="111" cy="36" r="1.2"/>
          </g>
          <path d="M -8 204 Q 60 186 126 206 Q 186 188 248 204 L 248 248 L -8 248 Z" fill="#F7B6C5"/>
          <g>
            <ellipse cx="174" cy="166" rx="6" ry="11" transform="rotate(-24 174 166)" fill="#8DC056"/>
            <ellipse cx="185" cy="167" rx="5.5" ry="10" transform="rotate(28 185 167)" fill="#7FB449"/>
            <path d="M 178 175 C 160 172, 152 192, 166 208 C 173 215, 183 215, 190 208 C 204 192, 196 172, 178 175 Z" fill="#FA9EAD"/>
            <path d="M 166 184 Q 162 192 166 198" fill="none" stroke="#FFD0DA" stroke-width="3" stroke-linecap="round"/>
          </g>
        `;

      case "winter":
        return `
          <defs>
            <linearGradient id="${skyId}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#93CEFA"/>
              <stop offset="100%" stop-color="#C6E6FD"/>
            </linearGradient>
          </defs>
          <rect width="240" height="240" fill="url(#${skyId})"/>
          <g fill="#FFFFFF" opacity="0.9">
            <circle cx="68" cy="52" r="3"/>
            <circle cx="148" cy="38" r="2.6"/>
            <circle cx="188" cy="64" r="3"/>
            <circle cx="46" cy="86" r="2.5"/>
          </g>
          <g>
            <path d="M 38 118 L 10 198 L 66 198 Z" fill="#3A7F88"/>
            <path d="M 38 118 L 26 150 Q 38 156 50 150 Z" fill="#F2F9FF"/>
            <path d="M 202 124 L 174 198 L 230 198 Z" fill="#3A7F88"/>
            <path d="M 202 124 L 190 154 Q 202 160 214 154 Z" fill="#F2F9FF"/>
          </g>
          <path d="M -8 194 Q 68 180 132 196 Q 192 184 248 194 L 248 248 L -8 248 Z" fill="#DCEEFF"/>
          <path d="M -8 204 Q 112 186 248 202 L 248 248 L -8 248 Z" fill="#F4FAFF"/>
        `;

      case "desert":
        return `
          <defs>
            <linearGradient id="${skyId}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FDE1A6"/>
              <stop offset="100%" stop-color="#FEF1D1"/>
            </linearGradient>
          </defs>
          <rect width="240" height="240" fill="url(#${skyId})"/>
          <g fill="#FFC93C">
            <circle cx="176" cy="56" r="14.5"/>
            <rect x="174" y="31" width="4" height="7" rx="2"/>
            <rect x="174" y="74" width="4" height="7" rx="2"/>
            <rect x="151" y="54" width="7" height="4" rx="2"/>
            <rect x="194" y="54" width="7" height="4" rx="2"/>
            <rect x="157" y="38" width="4" height="7" rx="2" transform="rotate(-45 159 41.5)"/>
            <rect x="191" y="69" width="4" height="7" rx="2" transform="rotate(-45 193 72.5)"/>
            <rect x="191" y="38" width="4" height="7" rx="2" transform="rotate(45 193 41.5)"/>
            <rect x="157" y="69" width="4" height="7" rx="2" transform="rotate(45 159 72.5)"/>
          </g>
          <path d="M -8 184 Q 76 168 160 192 Q 210 184 248 190 L 248 248 L -8 248 Z" fill="#F8BE58"/>
          <path d="M -8 206 Q 118 182 248 200 L 248 248 L -8 248 Z" fill="#EE8F4B"/>
          <g fill="#77B14A">
            <rect x="187" y="148" width="12" height="44" rx="6"/>
            <path d="M 187 174 H 180 A 5 5 0 0 1 175 169 V 161" fill="none" stroke="#77B14A" stroke-width="7" stroke-linecap="round"/>
            <path d="M 199 170 H 205 A 5 5 0 0 0 210 165 V 159" fill="none" stroke="#77B14A" stroke-width="7" stroke-linecap="round"/>
          </g>
        `;

      case "city":
        return `
          <defs>
            <linearGradient id="${skyId}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#86CCFE"/>
              <stop offset="100%" stop-color="#C0E7FF"/>
            </linearGradient>
          </defs>
          <rect width="240" height="240" fill="url(#${skyId})"/>
          <g fill="#EAF6FF">
            <ellipse cx="66" cy="58" rx="22" ry="10"/>
            <circle cx="58" cy="50" r="10"/>
            <circle cx="74" cy="52" r="8"/>
          </g>
          <g>
            <rect x="6" y="108" width="42" height="98" rx="4" fill="#64A9F2"/>
            <rect x="18" y="124" width="6" height="42" rx="3" fill="#B8DCFF" opacity="0.75"/>
            <rect x="30" y="124" width="6" height="42" rx="3" fill="#B8DCFF" opacity="0.75"/>
            <rect x="34" y="146" width="34" height="60" rx="4" fill="#FFD972"/>
            <rect x="44" y="160" width="14" height="6" rx="3" fill="#FFF4C2"/>
            <rect x="192" y="102" width="42" height="104" rx="4" fill="#A994F4"/>
            <rect x="204" y="118" width="18" height="6" rx="3" fill="#DDD5FE" opacity="0.8"/>
            <rect x="204" y="132" width="18" height="6" rx="3" fill="#DDD5FE" opacity="0.8"/>
            <rect x="172" y="152" width="38" height="54" rx="4" fill="#F99D82"/>
            <rect x="182" y="166" width="18" height="6" rx="3" fill="#FFDCD2"/>
          </g>
          <rect x="-8" y="204" width="256" height="44" fill="#9CA3C4"/>
          <rect x="-8" y="202" width="256" height="5" fill="#DCE3F2"/>
        `;

      case "space":
        return `
          <defs>
            <linearGradient id="${skyId}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#112066"/>
              <stop offset="100%" stop-color="#1E3286"/>
            </linearGradient>
          </defs>
          <rect width="240" height="240" fill="url(#${skyId})"/>
          <path d="M 80 42 A 22 22 0 1 0 96 76 A 16.5 16.5 0 1 1 80 42 Z" fill="#FFF07A"/>
          <g fill="#FFF07A">
            <path d="M 40 94 L 42.5 100.5 L 49 103 L 42.5 105.5 L 40 112 L 37.5 105.5 L 31 103 L 37.5 100.5 Z"/>
            <path d="M 148 30 L 150.5 36.5 L 157 39 L 150.5 41.5 L 148 48 L 145.5 41.5 L 139 39 L 145.5 36.5 Z"/>
          </g>
          <g transform="rotate(-18 178 76)">
            <circle cx="178" cy="76" r="15" fill="#9D7CF0"/>
            <ellipse cx="178" cy="77" rx="28" ry="6.5" fill="none" stroke="#C4B0FA" stroke-width="3.6"/>
          </g>
          <path d="M -8 192 Q 70 176 138 196 Q 194 182 248 196 L 248 248 L -8 248 Z" fill="#7A55D6"/>
          <ellipse cx="74" cy="206" rx="14" ry="5" fill="#172770"/>
        `;

      case "garden-fallback":
      default:
        return `
          <defs>
            <linearGradient id="${skyId}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#84CBFE"/>
              <stop offset="100%" stop-color="#B8E3FF"/>
            </linearGradient>
          </defs>
          <rect width="240" height="240" fill="url(#${skyId})"/>
        `;
    }
  }

  function getHeadPath(species) {
    if (species === "poodle") {
      return "M 120 60 C 154 60, 178 74, 184 98 C 190 120, 182 142, 162 150 C 148 155, 134 156, 120 156 C 106 156, 92 155, 78 150 C 58 142, 50 120, 56 98 C 62 74, 86 60, 120 60 Z";
    }
    if (species === "calf") {
      return "M 120 55 C 154 55, 180 69, 188 94 C 195 117, 187 140, 166 149 C 152 155, 136 156, 120 156 C 104 156, 88 155, 74 149 C 53 140, 45 117, 52 94 C 60 69, 86 55, 120 55 Z";
    }
    if (species === "bunny") {
      return "M 120 58 C 154 58, 179 71, 189 96 C 197 118, 190 140, 168 149 C 154 155, 137 156, 120 156 C 103 156, 86 155, 72 149 C 50 140, 43 118, 51 96 C 61 71, 86 58, 120 58 Z";
    }
    if (species === "fluffy-bunny") {
      return "M 120 57 C 138 57, 155 61, 164 68 C 178 67, 190 77, 189 90 C 201 97, 203 113, 194 123 C 200 135, 191 149, 174 149 C 162 156, 142 157, 120 157 C 98 157, 78 156, 66 149 C 49 149, 40 135, 46 123 C 37 113, 39 97, 51 90 C 50 77, 62 67, 76 68 C 85 61, 102 57, 120 57 Z";
    }
    if (species === "bear") {
      return "M 120 51 C 130 51, 139 54, 145 59 C 156 56, 170 61, 176 72 C 187 76, 195 88, 193 101 C 201 110, 200 126, 190 135 C 188 146, 174 153, 158 153 C 147 156, 134 156, 120 156 C 106 156, 93 156, 82 153 C 66 153, 52 146, 50 135 C 40 126, 39 110, 47 101 C 45 88, 53 76, 64 72 C 70 61, 84 56, 95 59 C 101 54, 110 51, 120 51 Z";
    }
    return "M 120 54 C 155 54, 182 67, 192 92 C 201 114, 195 138, 172 148 C 156 154, 138 155, 120 155 C 102 155, 84 154, 68 148 C 45 138, 39 114, 48 92 C 58 67, 85 54, 120 54 Z";
  }

  function renderTailSvg(species, col) {
    if (
      species === "bear" ||
      species === "fluffy-bunny" ||
      species === "panda" ||
      species === "bunny"
    ) {
      return "";
    }
    if (species === "calf") {
      return `
        <g>
          <path d="M 162 200 Q 182 207 192 192" fill="none" stroke="${col.ears}" stroke-width="6.5" stroke-linecap="round"/>
          <path d="M 189 194 C 185 184, 193 175, 203 172 C 206 184, 200 196, 189 194 Z" fill="${col.hoof}"/>
        </g>
      `;
    }
    if (species === "poodle") {
      return `
        <g fill="${col.ears}">
          <circle cx="173" cy="176" r="11.5"/>
          <circle cx="183" cy="182" r="10.5"/>
          <circle cx="182" cy="194" r="10"/>
          <circle cx="171" cy="194" r="10.5"/>
        </g>
      `;
    }
    if (species === "cow") {
      return `
        <g>
          <path d="M162 197 Q 186 193 190 175" fill="none" stroke="${col.body}" stroke-width="5" stroke-linecap="round"/>
          <ellipse cx="191" cy="172" rx="6" ry="8" transform="rotate(18 191 172)" fill="${col.patch}"/>
        </g>
      `;
    }
    if (species === "husky") {
      return `
        <path d="M161 198 C 190 199, 203 175, 190 160 C 181 151, 169 167, 167 185 Z" fill="${col.limbs}"/>
        <circle cx="187" cy="162" r="7.5" fill="${col.belly}"/>
      `;
    }
    if (species === "puppy" || species === "spaniel") {
      return `<path d="M161 197 C 183 198, 194 183, 189 169" fill="none" stroke="${col.ears}" stroke-width="11" stroke-linecap="round"/>`;
    }
    return `
      <g>
        <path d="M162 198 C 189 199, 200 179, 193 160" fill="none" stroke="${col.body}" stroke-width="12" stroke-linecap="round"/>
        <circle cx="193" cy="159" r="6.5" fill="${col.belly}"/>
      </g>
    `;
  }

  function renderEarsSvg(species, col) {
    if (species === "puppy") {
      return `
        <g>
          <path d="M 62 72 C 41 70, 32 92, 39 114 C 44 124, 57 118, 63 99 Z" fill="${col.ears}"/>
          <path d="M 178 72 C 199 70, 208 92, 201 114 C 196 124, 183 118, 177 99 Z" fill="${col.ears}"/>
          <path d="M 59 76 C 48 79, 43 93, 49 105 L 62 95 Z" fill="${col.earFold}" opacity="0.45"/>
          <path d="M 181 76 C 192 79, 197 93, 191 105 L 178 95 Z" fill="${col.earFold}" opacity="0.45"/>
        </g>
      `;
    }
    if (species === "poodle") {
      return `
        <g fill="${col.ears}">
          <ellipse cx="52" cy="106" rx="19" ry="34" transform="rotate(10 52 106)"/>
          <circle cx="56" cy="73" r="16"/>
          <circle cx="43" cy="91" r="16.5"/>
          <circle cx="40" cy="112" r="16"/>
          <circle cx="45" cy="131" r="16"/>
          <circle cx="58" cy="138" r="14.5"/>
          <ellipse cx="188" cy="106" rx="19" ry="34" transform="rotate(-10 188 106)"/>
          <circle cx="184" cy="73" r="16"/>
          <circle cx="197" cy="91" r="16.5"/>
          <circle cx="200" cy="112" r="16"/>
          <circle cx="195" cy="131" r="16"/>
          <circle cx="182" cy="138" r="14.5"/>
        </g>
      `;
    }
    if (species === "husky") {
      return `
        <g>
          <path d="M 54 94 C 54 64, 61 32, 74 24 C 86 19, 101 38, 110 60 Z" fill="${col.ears}"/>
          <path d="M 65 82 C 65 62, 69 44, 78 39 C 85 37, 94 49, 100 62 Z" fill="${col.innerEar}"/>
          <path d="M 186 94 C 186 64, 179 32, 166 24 C 154 19, 139 38, 130 60 Z" fill="${col.ears}"/>
          <path d="M 175 82 C 175 62, 171 44, 162 39 C 155 37, 146 49, 140 62 Z" fill="${col.innerEar}"/>
        </g>
      `;
    }
    if (species === "spaniel") {
      return `
        <g>
          <ellipse cx="44" cy="114" rx="17" ry="36" transform="rotate(14 44 114)" fill="${col.ears}"/>
          <ellipse cx="196" cy="114" rx="17" ry="36" transform="rotate(-14 196 114)" fill="${col.ears}"/>
          <ellipse cx="46" cy="122" rx="8.5" ry="22" transform="rotate(14 46 122)" fill="${col.earFold}" opacity="0.45"/>
          <ellipse cx="194" cy="122" rx="8.5" ry="22" transform="rotate(-14 194 122)" fill="${col.earFold}" opacity="0.45"/>
        </g>
      `;
    }
    if (species === "bear") {
      return `
        <g>
          <circle cx="64" cy="58" r="21" fill="${col.ears}"/>
          <circle cx="64" cy="58" r="11.5" fill="${col.innerEar}"/>
          <circle cx="176" cy="58" r="21" fill="${col.ears}"/>
          <circle cx="176" cy="58" r="11.5" fill="${col.innerEar}"/>
        </g>
      `;
    }
    if (species === "panda") {
      return `
        <g fill="${col.ears}">
          <circle cx="64" cy="58" r="21"/>
          <circle cx="176" cy="58" r="21"/>
        </g>
      `;
    }
    if (species === "bunny" || species === "fluffy-bunny") {
      return `
        <g>
          <ellipse cx="89" cy="48" rx="18.5" ry="31" transform="rotate(-13 89 48)" fill="${col.ears}"/>
          <ellipse cx="90" cy="51" rx="10" ry="20" transform="rotate(-13 90 51)" fill="${col.innerEar}"/>
          <ellipse cx="151" cy="48" rx="18.5" ry="31" transform="rotate(13 151 48)" fill="${col.ears}"/>
          <ellipse cx="150" cy="51" rx="10" ry="20" transform="rotate(13 150 51)" fill="${col.innerEar}"/>
        </g>
      `;
    }
    if (species === "cow") {
      return `
        <g>
          <path d="M 86 62 C 80 48, 84 38, 95 36 C 95 45, 98 52, 102 58 Z" fill="${col.horn}"/>
          <path d="M 154 62 C 160 48, 156 38, 145 36 C 145 45, 142 52, 138 58 Z" fill="${col.horn}"/>
          <path d="M 68 72 C 48 66, 26 72, 28 83 C 30 92, 48 92, 62 89 Z" fill="${col.earFold}"/>
          <path d="M 172 72 C 192 66, 214 72, 212 83 C 210 92, 192 92, 178 89 Z" fill="${col.ears}"/>
          <ellipse cx="197" cy="81" rx="8" ry="4.2" transform="rotate(-10 197 81)" fill="${col.innerEar}"/>
        </g>
      `;
    }
    if (species === "calf") {
      return `
        <g>
          <path d="M 83 64 C 72 62, 67 54, 70 46 C 72 41, 75 39, 75 36 C 75 32, 68 31, 63 34 C 53 40, 50 54, 57 65 C 62 73, 73 76, 84 74 Z" fill="${col.horn}"/>
          <path d="M 157 64 C 168 62, 173 54, 170 46 C 168 41, 165 39, 165 36 C 165 32, 172 31, 177 34 C 187 40, 190 54, 183 65 C 178 73, 167 76, 156 74 Z" fill="${col.horn}"/>
          <ellipse cx="46" cy="91" rx="25" ry="16" transform="rotate(-12 46 91)" fill="${col.ears}"/>
          <ellipse cx="47" cy="92" rx="17" ry="10.5" transform="rotate(-12 47 92)" fill="${col.innerEar}"/>
          <ellipse cx="194" cy="91" rx="25" ry="16" transform="rotate(12 194 91)" fill="${col.ears}"/>
          <ellipse cx="193" cy="92" rx="17" ry="10.5" transform="rotate(12 193 92)" fill="${col.innerEar}"/>
        </g>
      `;
    }
    return `
      <g>
        <path d="M 54 96 C 52 68, 60 36, 75 28 C 87 22, 102 38, 110 60 Z" fill="${col.ears}"/>
        <path d="M 64 82 C 63 64, 68 46, 78 41 C 85 38, 95 49, 100 62 C 90 70, 76 77, 64 82 Z" fill="${col.innerEar}"/>
        <path d="M 186 96 C 188 68, 180 36, 165 28 C 153 22, 138 38, 130 60 Z" fill="${col.ears}"/>
        <path d="M 176 82 C 177 64, 172 46, 162 41 C 155 38, 145 49, 140 62 C 150 70, 164 77, 176 82 Z" fill="${col.innerEar}"/>
      </g>
    `;
  }

  function renderHeadMarkings(species, col, clipId, skipClip) {
    if (species === "poodle") {
      return `
        <g fill="${col.crown || col.patch}">
          <ellipse cx="120" cy="63" rx="52" ry="24"/>
          <circle cx="104" cy="45" r="20"/>
          <circle cx="136" cy="45" r="20"/>
          <circle cx="80" cy="54" r="18"/>
          <circle cx="160" cy="54" r="18"/>
          <circle cx="67" cy="70" r="16"/>
          <circle cx="173" cy="70" r="16"/>
          <circle cx="77" cy="77" r="14"/>
          <circle cx="99" cy="78" r="14.5"/>
          <circle cx="120" cy="78.5" r="14"/>
          <circle cx="141" cy="78.5" r="14.5"/>
          <circle cx="163" cy="77" r="14"/>
        </g>
      `;
    }
    if (species === "puppy") {
      return `
        <g clip-path="url(#${clipId})">
          <path d="M 126 50 L 204 50 L 204 124 C 180 130, 142 124, 134 106 C 126 90, 136 68, 126 50 Z" fill="${col.patch}"/>
        </g>
      `;
    }
    if (species === "husky") {
      return `
        <g clip-path="url(#${clipId})">
          <path d="M 36 105 C 62 96, 86 95, 104 89 C 112 96, 117 101, 120 107 C 123 101, 128 96, 136 89 C 154 95, 178 96, 204 105 L 204 162 L 36 162 Z" fill="${col.patch}"/>
          <ellipse cx="98" cy="87" rx="7" ry="4.2" transform="rotate(-14 98 87)" fill="#FFFFFF"/>
          <ellipse cx="142" cy="87" rx="7" ry="4.2" transform="rotate(14 142 87)" fill="#FFFFFF"/>
        </g>
      `;
    }
    if (species === "spaniel") {
      return `
        <g clip-path="url(#${clipId})">
          <path d="M 109 50 L 131 50 L 128 108 L 112 108 Z" fill="${col.patch}"/>
          <path d="M 38 112 Q 120 96 202 112 L 202 162 L 38 162 Z" fill="${col.muzzle}"/>
        </g>
      `;
    }
    if (species === "bear") {
      return `<ellipse cx="120" cy="124" rx="24" ry="18" fill="${col.muzzle}"/>`;
    }
    if (species === "panda") {
      return `
        <g fill="${col.patch}">
          <ellipse cx="98" cy="110" rx="18.5" ry="15" transform="rotate(-22 98 110)"/>
          <ellipse cx="142" cy="110" rx="18.5" ry="15" transform="rotate(22 142 110)"/>
        </g>
      `;
    }
    if (species === "cow") {
      return `
        <g clip-path="url(#${clipId})">
          <path d="M 36 50 L 118 50 C 120 75, 100 96, 72 100 C 54 102, 42 93, 36 78 Z" fill="${col.patch}"/>
        </g>
      `;
    }
    if (species === "calf") {
      return `
        <path d="M 101 56 C 102 46, 120 44, 136 50 C 150 55, 161 64, 169 73 C 160 75, 152 74, 146 71 C 148 76, 145 79, 136 78 C 128 76, 122 71, 118 66 C 118 71, 116 74, 110 73 C 102 71, 99 63, 101 56 Z" fill="${col.patch}"/>
      `;
    }
    if ((species === "cat" && col.isColored) || species === "cat-brown") {
      const stripeCol = col.stripe || col.earFold;
      const inner = `
          <path d="M 36 105 C 68 112, 95 106, 108 96 C 114 91, 118 85, 120 82 C 122 85, 126 91, 132 96 C 145 106, 172 112, 204 105 L 204 162 L 36 162 Z" fill="${col.muzzle}"/>
          <g fill="${stripeCol}">
            <rect x="106" y="49" width="10" height="19" rx="5" transform="rotate(-8 111 58)"/>
            <rect x="124" y="49" width="10" height="19" rx="5" transform="rotate(8 129 58)"/>
            <path d="M 38 78 Q 56 76 70 84 Q 56 91 38 89 Z"/>
            <path d="M 38 93 Q 53 92 66 99 Q 53 105 38 103 Z"/>
            <path d="M 202 78 Q 184 76 170 84 Q 184 91 202 89 Z"/>
            <path d="M 202 93 Q 187 92 174 99 Q 187 105 202 103 Z"/>
          </g>
      `;
      return skipClip ? inner : `<g clip-path="url(#${clipId})">${inner}</g>`;
    }
    if (species === "cat") {
      return `
        <g fill="${col.patch}">
          <rect x="116" y="59" width="8" height="15" rx="4"/>
          <rect x="103" y="61" width="7" height="12" rx="3.5" transform="rotate(-12 106 67)"/>
          <rect x="130" y="61" width="7" height="12" rx="3.5" transform="rotate(12 134 67)"/>
        </g>
      `;
    }
    return "";
  }

  function renderEyesSvg(expression, isDarkBg, interactive) {
    const eyeFill = isDarkBg ? "#FFFFFF" : "#6E1B12";
    const highlightFill = isDarkBg ? "#3B2219" : "#FFFFFF";
    const hlOpen = interactive ? `<g data-av-layer="eye-hl" data-eye-max-x="3.0" data-eye-max-y="2.5">` : "";
    const hlClose = interactive ? `</g>` : "";
    const blinkWrap = (inner) =>
      interactive ? `<g data-av-layer="eye-blink" data-blink-cy="110">${inner}</g>` : inner;

    switch (expression) {
      case "happy":
        return `
          <g fill="none" stroke="${eyeFill}" stroke-width="5" stroke-linecap="round">
            <path d="M 90 112 Q 99 101 108 112"/>
            <path d="M 132 112 Q 141 101 150 112"/>
          </g>
        `;
      case "sparkle":
        return blinkWrap(`
          <g>
            <ellipse cx="99" cy="110" rx="8.2" ry="9" fill="${eyeFill}"/>
            <ellipse cx="141" cy="110" rx="8.2" ry="9" fill="${eyeFill}"/>
            ${hlOpen}
            <circle cx="96.5" cy="106.5" r="2.7" fill="${highlightFill}"/>
            <circle cx="138.5" cy="106.5" r="2.7" fill="${highlightFill}"/>
            <circle cx="101.8" cy="113" r="1.4" fill="${highlightFill}"/>
            <circle cx="143.8" cy="113" r="1.4" fill="${highlightFill}"/>
            ${hlClose}
          </g>
        `);
      case "curious":
        return `
          <g>
            ${blinkWrap(`
              <circle cx="99" cy="110" r="8" fill="${eyeFill}"/>
              <circle cx="141" cy="110" r="8" fill="${eyeFill}"/>
              ${hlOpen}
              <circle cx="101" cy="107" r="2.2" fill="${highlightFill}"/>
              <circle cx="143" cy="107" r="2.2" fill="${highlightFill}"/>
              ${hlClose}
            `)}
            <path d="M 91 96 Q 99 91 107 96" fill="none" stroke="${eyeFill}" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M 133 96 Q 141 91 149 96" fill="none" stroke="${eyeFill}" stroke-width="3.2" stroke-linecap="round"/>
          </g>
        `;
      case "cool":
        return `
          <g>
            ${blinkWrap(`<ellipse cx="99" cy="110" rx="7.8" ry="8.5" fill="${eyeFill}"/>`)}
            <path d="M 132 111 Q 141 102 150 111" fill="none" stroke="${eyeFill}" stroke-width="4.8" stroke-linecap="round"/>
            <path d="M 90 97 L 108 99" fill="none" stroke="${eyeFill}" stroke-width="3.2" stroke-linecap="round"/>
          </g>
        `;
      case "sleepy":
        return `
          <g fill="none" stroke="${eyeFill}" stroke-width="4.5" stroke-linecap="round">
            <path d="M 90 110 Q 99 117 108 110"/>
            <path d="M 132 110 Q 141 117 150 110"/>
          </g>
        `;
      case "wink":
        return `
          <g>
            ${blinkWrap(`
              <ellipse cx="99" cy="110" rx="7.8" ry="8.6" fill="${eyeFill}"/>
              ${hlOpen}<circle cx="96.6" cy="106.8" r="2.1" fill="${highlightFill}"/>${hlClose}
            `)}
            <path d="M 132 112 Q 141 101 150 112" fill="none" stroke="${eyeFill}" stroke-width="4.8" stroke-linecap="round"/>
          </g>
        `;
      case "cute":
      default:
        return blinkWrap(`
          <g>
            <circle cx="99" cy="110" r="8.2" fill="${eyeFill}"/>
            <circle cx="141" cy="110" r="8.2" fill="${eyeFill}"/>
            ${hlOpen}
            <circle cx="96.5" cy="106.8" r="2" fill="${highlightFill}"/>
            <circle cx="138.5" cy="106.8" r="2" fill="${highlightFill}"/>
            ${hlClose}
          </g>
        `);
    }
  }

  function renderSnoutAndCheeks(species, col, expression) {
    if (species === "cow") {
      const cowCheeks =
        col.isColored && col.cheek
          ? `
            <ellipse cx="68" cy="118" rx="9" ry="5.5" fill="${col.cheek}" opacity="0.88"/>
            <ellipse cx="172" cy="118" rx="9" ry="5.5" fill="${col.cheek}" opacity="0.88"/>
          `
          : "";
      return `
        <g>
          ${cowCheeks}
          <ellipse cx="120" cy="131" rx="31" ry="16.5" fill="${col.muzzle}"/>
          <ellipse cx="110" cy="126" rx="2.8" ry="3.8" fill="${col.nose}"/>
          <ellipse cx="130" cy="126" rx="2.8" ry="3.8" fill="${col.nose}"/>
          <path d="M 112 135 Q 120 141.5 128 135" fill="none" stroke="${col.nose}" stroke-width="3.2" stroke-linecap="round"/>
        </g>
      `;
    }
    if (species === "calf") {
      const calfCheeks =
        col.isColored && col.cheek
          ? `
            <ellipse cx="66" cy="116" rx="9" ry="5.5" fill="${col.cheek}" opacity="0.88"/>
            <ellipse cx="174" cy="116" rx="9" ry="5.5" fill="${col.cheek}" opacity="0.88"/>
          `
          : "";
      return `
        <g>
          ${calfCheeks}
          <ellipse cx="120" cy="132" rx="38" ry="19.5" fill="${col.muzzle}"/>
          <ellipse cx="107" cy="126.5" rx="3.8" ry="4.8" transform="rotate(-12 107 126.5)" fill="${col.nose}"/>
          <ellipse cx="133" cy="126.5" rx="3.8" ry="4.8" transform="rotate(12 133 126.5)" fill="${col.nose}"/>
          <path d="M 110 137.5 Q 120 144.5 130 137.5" fill="none" stroke="${col.whiskers || "#4A2311"}" stroke-width="3.6" stroke-linecap="round"/>
        </g>
      `;
    }
    if (species === "poodle") {
      const poodleCheek = col.isColored && col.cheek ? col.cheek : "#F68C85";
      const poodleCheekOpacity = col.isColored ? "0.92" : "0.82";
      const poodleMouth =
        expression !== "cool" && expression !== "sleepy"
          ? `
            <path d="M 112.5 121.5 Q 112.5 133, 120 133 Q 127.5 133, 127.5 121.5 L 120 119.5 Z" fill="#962F24"/>
            <path d="M 114.2 126 Q 120 123, 125.8 126 Q 124.5 133, 120 133 Q 115.5 133, 114.2 126 Z" fill="#FA7976"/>
            <path d="M 111.5 120 Q 115.8 124, 120 119.5 Q 124.2 124, 128.5 120" fill="none" stroke="${col.nose}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
          `
          : `<path d="M 111.5 121.5 Q 115.8 126.5 120 121.5 Q 124.2 126.5 128.5 121.5" fill="none" stroke="${col.nose}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`;
      return `
        <g>
          <ellipse cx="76" cy="122" rx="10" ry="6" fill="${poodleCheek}" opacity="${poodleCheekOpacity}"/>
          <ellipse cx="164" cy="122" rx="10" ry="6" fill="${poodleCheek}" opacity="${poodleCheekOpacity}"/>
          <ellipse cx="120" cy="111" rx="6" ry="4.4" fill="${col.nose}"/>
          <ellipse cx="118.2" cy="109.7" rx="1.9" ry="1.05" fill="#7C462A"/>
          <path d="M 120 115 V 119.5" fill="none" stroke="${col.nose}" stroke-width="2.4" stroke-linecap="round"/>
          ${poodleMouth}
        </g>
      `;
    }
    if (species === "bunny" || species === "fluffy-bunny") {
      const bunnyCheek = col.isColored && col.cheek ? col.cheek : "#FFB6C1";
      const bunnySmile =
        expression !== "cool" && expression !== "sleepy"
          ? `<path d="M 111.5 125.5 Q 120 134 128.5 125.5" fill="none" stroke="#E85D75" stroke-width="4" stroke-linecap="round"/>`
          : `<path d="M 113 127 Q 120 132 127 127" fill="none" stroke="#E85D75" stroke-width="3.6" stroke-linecap="round"/>`;
      return `
        <g>
          <ellipse cx="76" cy="121" rx="10.5" ry="8.5" fill="${bunnyCheek}" opacity="0.92"/>
          <ellipse cx="164" cy="121" rx="10.5" ry="8.5" fill="${bunnyCheek}" opacity="0.92"/>
          <ellipse cx="120" cy="115.5" rx="6.2" ry="4.5" fill="${col.nose}"/>
          ${bunnySmile}
        </g>
      `;
    }

    const showBlush = (col.isColored && Boolean(col.cheek)) || (species !== "panda" && species !== "cat-brown");
    const generalCheek =
      col.isColored && col.cheek
        ? col.cheek === "#FFFFFF" && col.muzzle === "#FFFFFF" && (species === "cat" || species === "cat-brown")
          ? col.belly
          : col.cheek
        : "#F78F9B";
    const blushOpacity = col.isColored ? "0.92" : "0.45";
    const blushHtml = showBlush
      ? `
        <ellipse cx="73" cy="121" rx="9.5" ry="5.5" fill="${generalCheek}" opacity="${blushOpacity}"/>
        <ellipse cx="167" cy="121" rx="9.5" ry="5.5" fill="${generalCheek}" opacity="${blushOpacity}"/>
      `
      : "";

    const strokeCol = col.isDarkEyeBg ? "#4A2C2A" : "#6E1B12";
    const useOpenSmile =
      expression !== "cool" && expression !== "sleepy";
    const mouthHtml = useOpenSmile
      ? `<path d="M 107.5 123 C 107.5 119, 114 118.5, 117.5 120.5 Q 120 122, 122.5 120.5 C 126 118.5, 132.5 119, 132.5 123 C 132.5 129.5, 127 133, 120 133 C 113 133, 107.5 129.5, 107.5 123 Z" fill="#F25A3C"/>`
      : `<path d="M 111 122.5 Q 115.5 127.8 120 122.5 Q 124.5 127.8 129 122.5" fill="none" stroke="${strokeCol}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;

    return `
      <g>
        ${blushHtml}
        <path d="M 114.8 108.5 Q 120 105.6 125.2 108.5 Q 124.2 114.5 120 114.5 Q 115.8 114.5 114.8 108.5 Z" fill="${col.nose}"/>
        <path d="M 120 114.2 V 119.5" fill="none" stroke="${col.nose}" stroke-width="2" stroke-linecap="round"/>
        ${mouthHtml}
      </g>
    `;
  }

  const SPECIES_ANCHORS = {
    cat: { dx: 0, hatDy: 0, eyeDy: 2, neckDy: 0 },
    "cat-brown": { dx: 0, hatDy: 0, eyeDy: 2, neckDy: 0 },
    bear: { dx: 0, hatDy: -4, eyeDy: -9, neckDy: -8 },
    panda: { dx: 0, hatDy: -8, eyeDy: -8, neckDy: -8 },
    husky: { dx: 0, hatDy: 0, eyeDy: -2, neckDy: -2 },
    spaniel: { dx: 0, hatDy: -16, eyeDy: -16, neckDy: -10 },
    puppy: { dx: 0, hatDy: -18, eyeDy: -16, neckDy: -12 },
    cow: { dx: 0, hatDy: -10, eyeDy: -8, neckDy: -10 },
    calf: { dx: 0, hatDy: -10, eyeDy: -12, neckDy: -12 },
    bunny: { dx: 0, hatDy: 10, eyeDy: 4, neckDy: 4 },
    "fluffy-bunny": { dx: 0, hatDy: 4, eyeDy: 4, neckDy: 4 },
    poodle: { dx: 0, hatDy: -18, eyeDy: -4, neckDy: -6 },
    dino: { dx: -10, hatDy: -4, hatScale: 0.86, eyeDy: -11, eyeScale: 0.84, hpDy: -10, hpScale: 0.88, neckDx: -10, neckDy: -6, neckScale: 0.82 },
    fox: { dx: -8, hatDy: -2, hatScale: 0.84, eyeDy: -6, eyeScale: 0.88, hpDy: -8, hpScale: 0.88, neckDx: -8, neckDy: -8, neckScale: 0.80 },
    pelican: { dx: -19, hatDx: -11, hatDy: -14, hatScale: 0.68, eyeDy: -37, eyeScale: 0.72, hpDx: -10, hpDy: -34, hpScale: 0.56, neckDx: 4, neckDy: -4, neckScale: 0.78, outfitDx: 5, outfitDy: -8, outfitScale: 0.80 },
    owl: { dx: 0, hatDy: -14, hatScale: 0.84, eyeDy: -12, eyeScale: 1.30, hpDy: -12, hpScale: 0.98, neckDy: -6, neckScale: 0.94 },
    flamingo: { dx: -15, hatDx: -12, hatDy: -20, hatScale: 0.54, eyeDy: -57, eyeScale: 0.56, hpDx: -12, hpDy: -54, hpScale: 0.42, neckDx: -12, neckDy: -52, neckScale: 0.46, outfitDx: 10, outfitDy: -30, outfitScale: 0.72 },
    pig: { dx: 0, hatDy: -13, hatScale: 0.84, eyeDy: -26, eyeScale: 1.28, hpDy: -20, hpScale: 0.92, neckDy: -11, neckScale: 0.88 },
    bee: { dx: -5, hatDx: -5, hatDy: 15, hatScale: 0.74, eyeDy: 0, eyeScale: 1.10, hpDx: -5, hpDy: 2, hpScale: 0.76, neckDx: -5, neckDy: -4, neckScale: 0.82 },
    turtle: { dx: -56, hatDx: -56, hatDy: 2, hatScale: 0.70, eyeDy: -18, eyeScale: 0.88, hpDx: -56, hpDy: -18, hpScale: 0.62, neckDx: -54, neckDy: -18, neckScale: 0.64, outfitDx: -44, outfitDy: -18, outfitScale: 0.68 },
    squirrel: { dx: -25, hatDx: -24, hatDy: -4, hatScale: 0.74, eyeDy: -9, eyeScale: 1.16, hpDx: -24, hpDy: -12, hpScale: 0.80, neckDx: -25, neckDy: -4, neckScale: 0.80 },
    frog: { dx: 0, hatDy: -10, hatScale: 0.72, eyeDy: -46, eyeScale: 1.56, hpDy: -10, hpScale: 0.96, neckDy: 2, neckScale: 0.90 },
    lion: { dx: 0, hatDy: -16, hatScale: 0.84, eyeDy: -14, eyeScale: 1.04, hpDy: -16, hpScale: 0.96, neckDy: 2, neckScale: 0.86 }
  };

  function getSpeciesAnchor(species) {
    return SPECIES_ANCHORS[normalizeSpecies(species)] || SPECIES_ANCHORS.cat;
  }

  function wrapAnchor(html, dx, dy, scale, refX, refY) {
    if (!html) return "";
    const tx = dx || 0;
    const ty = dy || 0;
    const sc = scale && scale !== 1 ? scale : 1;
    if (!tx && !ty && sc === 1) return html;
    if (sc === 1) return `<g transform="translate(${tx}, ${ty})">${html}</g>`;
    const rx = refX != null ? refX : 120;
    const ry = refY != null ? refY : 120;
    return `<g transform="translate(${tx}, ${ty}) translate(${rx}, ${ry}) scale(${sc}) translate(${-rx}, ${-ry})">${html}</g>`;
  }

  function renderBackAccessorySvg(hatId, species) {
    let html = "";
    switch (hatId) {
      case "wings":
        html = `
          <g>
            <path d="M 86 154 C 54 128, 30 138, 36 164 C 31 174, 38 188, 50 189 C 48 199, 60 206, 74 198 C 82 192, 88 180, 88 166 Z" fill="#E0F2FE"/>
            <path d="M 88 156 C 58 134, 38 142, 42 164 C 38 173, 44 184, 55 185 C 54 193, 64 199, 76 192 C 83 187, 88 176, 88 166 Z" fill="#FFFFFF"/>
            <path d="M 82 162 C 66 152, 54 156, 54 167 C 64 166, 74 168, 82 174 Z" fill="#BAE6FD" opacity="0.65"/>
            <path d="M 154 154 C 186 128, 210 138, 204 164 C 209 174, 202 188, 190 189 C 192 199, 180 206, 166 198 C 158 192, 152 180, 152 166 Z" fill="#E0F2FE"/>
            <path d="M 152 156 C 182 134, 202 142, 198 164 C 202 173, 196 184, 185 185 C 186 193, 176 199, 164 192 C 157 187, 152 176, 152 166 Z" fill="#FFFFFF"/>
            <path d="M 158 162 C 174 152, 186 156, 186 167 C 176 166, 166 168, 158 174 Z" fill="#BAE6FD" opacity="0.65"/>
          </g>
        `;
        break;
      default:
        return "";
    }
    if (!species) return html;
    const a = getSpeciesAnchor(species);
    const dx = a.outfitDx != null ? a.outfitDx : a.neckDx != null ? a.neckDx : a.dx;
    const dy = a.outfitDy != null ? a.outfitDy : a.neckDy;
    const sc = a.outfitScale != null ? a.outfitScale : a.neckScale;
    return wrapAnchor(html, dx, dy, sc, 120, 158);
  }

  function renderBackOutfitSvg(outfitId, species) {
    let html = "";
    switch (outfitId) {
      case "cape":
        html = `
          <g>
            <path d="M 74 148 L 40 214 Q 82 228 120 225 Q 158 228 200 214 L 166 148 Z" fill="#EF4444"/>
            <path d="M 78 150 L 55 212 Q 86 221 120 219 Q 154 221 185 212 L 162 150 Z" fill="#DC2626"/>
            <path d="M 92 152 L 82 218 Q 102 221 120 220 Q 138 221 158 218 L 148 152 Z" fill="#B91C1C" opacity="0.45"/>
          </g>
        `;
        break;
      case "dress":
        html = `
          <g>
            <path d="M 80 170 L 58 214 Q 120 225 182 214 L 160 170 Z" fill="#F9A8D4"/>
            <path d="M 65 208 Q 120 219 175 208 L 180 214 Q 120 224 60 214 Z" fill="#F472B6"/>
          </g>
        `;
        break;
      case "astronaut":
        html = `
          <g>
            <rect x="64" y="148" width="112" height="58" rx="16" fill="#CBD5E1"/>
            <rect x="70" y="152" width="100" height="48" rx="13" fill="#E2E8F0"/>
            <rect x="72" y="143" width="16" height="9" rx="4.5" fill="#60A5FA"/>
            <rect x="152" y="143" width="16" height="9" rx="4.5" fill="#F97316"/>
          </g>
        `;
        break;
      case "explorer":
        html = `
          <g>
            <rect x="66" y="150" width="108" height="54" rx="14" fill="#65A30D"/>
            <rect x="72" y="141" width="96" height="14" rx="7" fill="#EAB308"/>
            <rect x="78" y="143" width="84" height="5" rx="2.5" fill="#FEF08A" opacity="0.72"/>
          </g>
        `;
        break;
      case "wizard-robe":
        html = `
          <g>
            <path d="M 78 150 L 52 214 Q 120 225 188 214 L 162 150 Z" fill="#312E81"/>
            <path d="M 86 152 L 66 213 Q 120 221 174 213 L 154 152 Z" fill="#3730A3"/>
          </g>
        `;
        break;
      default:
        return "";
    }
    if (!species) return html;
    const a = getSpeciesAnchor(species);
    const dx = a.outfitDx != null ? a.outfitDx : a.neckDx != null ? a.neckDx : a.dx;
    const dy = a.outfitDy != null ? a.outfitDy : a.neckDy;
    const sc = a.outfitScale != null ? a.outfitScale : a.neckScale;
    return wrapAnchor(html, dx, dy, sc, 120, 158);
  }

  function buildTorsoPath(f) {
    const nl = (f.cx - f.neckW / 2).toFixed(1);
    const nr = (f.cx + f.neckW / 2).toFixed(1);
    const hl = (f.cx - f.hipW / 2).toFixed(1);
    const hr = (f.cx + f.hipW / 2).toFixed(1);
    const bl = (f.cx - f.bottomW / 2).toFixed(1);
    const br = (f.cx + f.bottomW / 2).toFixed(1);
    const midY = (f.topY + (f.hemY - f.topY) * 0.52).toFixed(1);
    const neckCtrlY = (f.topY + (f.neckDip != null ? f.neckDip : 10)).toFixed(1);
    return `M ${nl} ${f.topY} Q ${f.cx} ${neckCtrlY} ${nr} ${f.topY} C ${(Number(hr) + 2).toFixed(1)} ${f.topY + 12}, ${(Number(hr) + 2).toFixed(1)} ${(Number(midY) + 10).toFixed(1)}, ${br} ${f.hemY - 4} Q ${(Number(br) - 2).toFixed(1)} ${f.hemY} ${(Number(br) - 6).toFixed(1)} ${f.hemY} H ${(Number(bl) + 6).toFixed(1)} Q ${(Number(bl) + 2).toFixed(1)} ${f.hemY} ${bl} ${f.hemY - 4} C ${(Number(hl) - 2).toFixed(1)} ${(Number(midY) + 10).toFixed(1)}, ${(Number(hl) - 2).toFixed(1)} ${f.topY + 12}, ${nl} ${f.topY} Z`;
  }

  const SPECIES_BODY_FIT = {
    cat: {
      cx: 120,
      topY: 144,
      hemY: 209,
      neckW: 76,
      hipW: 98,
      bottomW: 86,
      neckDip: 11,
      torsoPath:
        "M 82 144 L 158 144 C 167 156, 170 176, 166 198 C 164 205, 160 209, 152 209 H 88 C 80 209, 76 205, 74 198 C 70 176, 73 156, 82 144 Z",
      sleeves: {
        left: "M 84 146 C 63 151, 52 161, 52 172 Q 65 168 78 173 C 83 168, 84 160, 84 146 Z",
        right: "M 156 146 C 177 151, 188 161, 188 172 Q 175 168 162 173 C 157 168, 156 160, 156 146 Z",
        leftCuff: "M 52 171 Q 65 167 78 172",
        rightCuff: "M 188 171 Q 175 167 162 172"
      }
    },
    bear: {
      cx: 119,
      topY: 136,
      hemY: 198,
      neckW: 72,
      hipW: 92,
      bottomW: 80,
      neckDip: 10,
      sleeves: {
        left: "M 82 138 C 64 143, 55 153, 54 163 Q 66 160 77 165 C 81 159, 82 150, 82 138 Z",
        right: "M 156 138 C 174 143, 182 153, 182 163 Q 170 160 160 165 C 156 159, 156 150, 156 138 Z",
        leftCuff: "M 54 162 Q 66 159 77 164",
        rightCuff: "M 182 162 Q 170 159 160 164"
      }
    },
    panda: {
      cx: 120,
      topY: 136,
      hemY: 197,
      neckW: 72,
      hipW: 92,
      bottomW: 80,
      neckDip: 10,
      sleeves: {
        left: "M 83 138 C 64 143, 55 154, 54 166 Q 66 163 78 168 C 82 161, 83 150, 83 138 Z",
        right: "M 157 138 C 176 143, 185 154, 186 166 Q 174 163 162 168 C 158 161, 157 150, 157 138 Z",
        leftCuff: "M 54 165 Q 66 162 78 167",
        rightCuff: "M 186 165 Q 174 162 162 167"
      }
    },
    husky: {
      cx: 120,
      topY: 145,
      hemY: 204,
      neckW: 72,
      hipW: 90,
      bottomW: 80,
      neckDip: 10,
      sleeves: {
        left: "M 83 147 C 66 152, 59 160, 59 168 Q 70 165 80 170 C 83 164, 83 156, 83 147 Z",
        right: "M 157 147 C 174 152, 181 160, 181 168 Q 170 165 160 170 C 157 164, 157 156, 157 147 Z",
        leftCuff: "M 59 167 Q 70 164 80 169",
        rightCuff: "M 181 167 Q 170 164 160 169"
      }
    },
    spaniel: {
      cx: 119,
      topY: 136,
      hemY: 197,
      neckW: 70,
      hipW: 88,
      bottomW: 78,
      neckDip: 10,
      sleeves: {
        left: "M 82 138 C 66 143, 58 152, 57 162 Q 68 159 78 164 C 82 158, 82 149, 82 138 Z",
        right: "M 156 138 C 172 143, 180 152, 181 162 Q 170 159 160 164 C 156 158, 156 149, 156 138 Z",
        leftCuff: "M 57 161 Q 68 158 78 163",
        rightCuff: "M 181 161 Q 170 158 160 163"
      }
    },
    puppy: {
      cx: 119,
      topY: 136,
      hemY: 199,
      neckW: 70,
      hipW: 90,
      bottomW: 78,
      neckDip: 10,
      sleeves: {
        left: "M 82 138 C 66 143, 59 152, 58 162 Q 69 159 78 164 C 82 158, 82 149, 82 138 Z",
        right: "M 156 138 C 172 143, 179 152, 180 162 Q 169 159 160 164 C 156 158, 156 149, 156 138 Z",
        leftCuff: "M 58 161 Q 69 158 78 163",
        rightCuff: "M 180 161 Q 169 158 160 163"
      }
    },
    cow: {
      cx: 119,
      topY: 136,
      hemY: 201,
      neckW: 70,
      hipW: 92,
      bottomW: 80,
      neckDip: 10,
      sleeves: {
        left: "M 82 138 C 65 143, 57 154, 56 165 Q 67 162 77 167 C 81 160, 82 149, 82 138 Z",
        right: "M 156 138 C 173 143, 181 154, 182 165 Q 171 162 161 167 C 157 160, 156 149, 156 138 Z",
        leftCuff: "M 56 164 Q 67 161 77 166",
        rightCuff: "M 182 164 Q 171 161 161 166"
      }
    },
    calf: {
      cx: 116,
      topY: 136,
      hemY: 201,
      neckW: 70,
      hipW: 88,
      bottomW: 78,
      neckDip: 10,
      sleeves: {
        left: "M 80 138 C 65 144, 58 154, 57 164 Q 67 161 76 166 C 79 160, 80 149, 80 138 Z",
        right: "M 152 138 C 167 144, 174 154, 175 164 Q 165 161 156 166 C 153 160, 152 149, 152 138 Z",
        leftCuff: "M 57 163 Q 67 160 76 165",
        rightCuff: "M 175 163 Q 165 160 156 165"
      }
    },
    bunny: {
      cx: 120,
      topY: 148,
      hemY: 206,
      neckW: 82,
      hipW: 102,
      bottomW: 86,
      neckDip: 10,
      sleeves: {
        left: "M 78 150 C 64 155, 58 163, 58 171 Q 68 168 77 173 C 80 167, 80 158, 78 150 Z",
        right: "M 162 150 C 176 155, 182 163, 182 171 Q 172 168 163 173 C 160 167, 160 158, 162 150 Z",
        leftCuff: "M 58 170 Q 68 167 77 172",
        rightCuff: "M 182 170 Q 172 167 163 172"
      }
    },
    "fluffy-bunny": {
      cx: 120,
      topY: 148,
      hemY: 206,
      neckW: 82,
      hipW: 102,
      bottomW: 86,
      neckDip: 10,
      sleeves: {
        left: "M 78 150 C 64 155, 57 163, 57 171 Q 67 168 77 173 C 80 167, 80 158, 78 150 Z",
        right: "M 162 150 C 176 155, 183 163, 183 171 Q 173 168 163 173 C 160 167, 160 158, 162 150 Z",
        leftCuff: "M 57 170 Q 67 167 77 172",
        rightCuff: "M 183 170 Q 173 167 163 172"
      }
    },
    poodle: {
      cx: 119,
      topY: 145,
      hemY: 205,
      neckW: 70,
      hipW: 84,
      bottomW: 78,
      neckDip: 9,
      sleeves: {
        left: "M 83 147 C 68 152, 62 160, 62 168 Q 71 165 80 170 C 83 164, 83 156, 83 147 Z",
        right: "M 155 147 C 170 152, 176 160, 176 168 Q 167 165 158 170 C 155 164, 155 156, 155 147 Z",
        leftCuff: "M 62 167 Q 71 164 80 169",
        rightCuff: "M 176 167 Q 167 164 158 169"
      }
    },
    dino: {
      cx: 110,
      topY: 138,
      hemY: 203,
      neckW: 64,
      hipW: 82,
      bottomW: 74,
      neckDip: 10,
      sleeves: {
        left: "M 78 142 C 64 148, 59 156, 60 164 Q 68 161 77 165 C 80 159, 80 151, 78 142 Z",
        right: "M 142 142 C 156 148, 161 156, 160 164 Q 152 161 143 165 C 140 159, 140 151, 142 142 Z",
        leftCuff: "M 60 163 Q 68 160 77 164",
        rightCuff: "M 160 163 Q 152 160 143 164"
      }
    },
    fox: {
      cx: 112,
      topY: 136,
      hemY: 202,
      neckW: 64,
      hipW: 80,
      bottomW: 72,
      neckDip: 10,
      sleeves: {
        left: "M 80 140 C 66 147, 61 155, 61 161 Q 70 158 79 162 C 82 157, 82 149, 80 140 Z",
        right: "M 144 140 C 158 147, 163 155, 163 161 Q 154 158 145 162 C 142 157, 142 149, 144 140 Z",
        leftCuff: "M 61 160 Q 70 157 79 161",
        rightCuff: "M 163 160 Q 154 157 145 161"
      }
    },
    pig: {
      cx: 120,
      topY: 134,
      hemY: 202,
      neckW: 72,
      hipW: 90,
      bottomW: 74,
      neckDip: 10,
      torsoPath:
        "M 84 134 Q 120 145 156 134 C 166 156, 166 184, 155 198 Q 152 202 146 202 H 94 Q 88 202 85 198 C 74 184, 74 156, 84 134 Z",
      sleeves: {
        left: "M 85 138 C 71 146, 62 159, 62 168 Q 72 165 82 170 C 85 163, 86 151, 85 138 Z",
        right: "M 155 138 C 169 146, 178 159, 178 168 Q 168 165 158 170 C 155 163, 154 151, 155 138 Z",
        leftCuff: "M 62 167 Q 72 164 82 169",
        rightCuff: "M 178 167 Q 168 164 158 169"
      }
    },
    lion: {
      cx: 120,
      topY: 148,
      hemY: 206,
      neckW: 68,
      hipW: 80,
      bottomW: 68,
      neckDip: 10,
      torsoPath:
        "M 86 148 Q 120 158 154 148 C 163 166, 162 195, 150 206 H 90 C 78 195, 77 166, 86 148 Z",
      sleeves: {
        left: "M 88 151 C 75 157, 68 167, 69 175 Q 78 172 87 176 C 89 169, 89 160, 88 151 Z",
        right: "M 152 151 C 165 157, 172 167, 171 175 Q 162 172 153 176 C 151 169, 151 160, 152 151 Z",
        leftCuff: "M 69 174 Q 78 171 87 175",
        rightCuff: "M 171 174 Q 162 171 153 175"
      }
    },
    owl: { cx: 120, topY: 140, hemY: 204, neckW: 86, hipW: 108, bottomW: 86, neckDip: 10 },
    frog: {
      cx: 119,
      topY: 150,
      hemY: 204,
      neckW: 72,
      hipW: 94,
      bottomW: 82,
      neckDip: 9,
      torsoPath:
        "M 83 150 Q 119 159 155 150 C 162 164, 169 183, 162 199 Q 159 204 152 204 H 86 Q 79 204 76 199 C 69 183, 76 164, 83 150 Z",
      sleeves: {
        left: "M 84 152 C 72 154, 64 160, 62 167 Q 72 164 82 168 C 84 162, 85 157, 84 152 Z",
        right: "M 154 152 C 166 154, 174 160, 176 167 Q 166 164 156 168 C 154 162, 153 157, 154 152 Z",
        leftCuff: "M 62 166 Q 72 163 82 167",
        rightCuff: "M 176 166 Q 166 163 156 167"
      }
    },
    bee: {
      cx: 116,
      topY: 143,
      hemY: 206,
      neckW: 72,
      hipW: 84,
      bottomW: 44,
      neckDip: 9,
      torsoPath:
        "M 80 144 Q 116 154 152 144 C 160 162, 158 188, 138 202 Q 116 210 94 202 C 74 188, 72 162, 80 144 Z"
    },
    squirrel: { cx: 95, topY: 142, hemY: 204, neckW: 66, hipW: 84, bottomW: 74, neckDip: 9 },
    pelican: {
      cx: 120,
      topY: 137,
      hemY: 197,
      neckW: 66,
      hipW: 86,
      bottomW: 60,
      neckDip: 10,
      torsoPath:
        "M 86 142 Q 118 151 154 137 C 166 154, 162 180, 146 194 Q 118 201 92 194 C 78 182, 76 158, 86 142 Z"
    },
    flamingo: {
      cx: 130,
      topY: 116,
      hemY: 174,
      neckW: 58,
      hipW: 84,
      bottomW: 64,
      neckDip: 8,
      torsoPath:
        "M 96 122 Q 126 130 160 116 C 174 132, 174 158, 154 170 Q 128 177 104 168 C 88 156, 86 136, 96 122 Z"
    },
    turtle: {
      cx: 80,
      topY: 130,
      hemY: 174,
      neckW: 52,
      hipW: 66,
      bottomW: 54,
      neckDip: 8,
      torsoPath:
        "M 54 134 Q 80 142 108 130 C 116 146, 114 164, 102 172 Q 80 178 60 172 C 48 162, 48 146, 54 134 Z"
    }
  };
  SPECIES_BODY_FIT["cat-brown"] = SPECIES_BODY_FIT.cat;

  function getSpeciesBodyFit(species) {
    return SPECIES_BODY_FIT[normalizeSpecies(species)] || SPECIES_BODY_FIT.cat;
  }

  function wrapBodyFit(html, fit) {
    if (!html) return "";
    const sx = fit.hipW / 98;
    const sy = (fit.hemY - fit.topY) / 65;
    if (fit.cx === 120 && fit.topY === 144 && Math.abs(sx - 1) < 0.004 && Math.abs(sy - 1) < 0.004) {
      return html;
    }
    return `<g transform="translate(${fit.cx}, ${fit.topY}) scale(${sx.toFixed(3)}, ${sy.toFixed(3)}) translate(-120, -144)">${html}</g>`;
  }

  const OUTFIT_SLEEVE_STYLES = {
    "school-uniform": { fill: "#1E3A8A", cuff: "#172554" },
    hoodie: { fill: "#2DD4BF", cuff: "#0D9488" },
    "striped-tee": { fill: "#FFFBEB", cuff: "#38BDF8" },
    sweater: { fill: "#FB923C", cuff: "#EA580C" },
    astronaut: { fill: "#F8FAFC", cuff: "#2563EB" },
    explorer: { fill: "#FFFBEB", cuff: "#D6B485" },
    "ao-dai": { fill: "#E11D48", cuff: "#FACC15" },
    "wizard-robe": { fill: "#4338CA", cuff: "#FACC15" },
    "grad-robe": { fill: "#1E293B", cuff: "#38BDF8" },
    "sport-jersey": { fill: "#10B981", cuff: "#059669" },
    chef: { fill: "#FFFFFF", cuff: "#E2E8F0" },
    sailor: { fill: "#FFFFFF", cuff: "#1D4ED8" },
    dress: { fill: "#F472B6", cuff: "#FDF2F8" }
  };

  function renderBackOutfitSvg(outfitId, species) {
    let html = "";
    switch (outfitId) {
      case "cape":
        html = `
          <g>
            <path d="M 70 144 L 34 218 Q 78 232 120 229 Q 162 232 206 218 L 170 144 Z" fill="#EF4444"/>
            <path d="M 74 146 L 49 216 Q 82 225 120 223 Q 158 225 191 216 L 166 146 Z" fill="#DC2626"/>
            <path d="M 90 148 L 79 221 Q 100 224 120 223 Q 140 224 161 221 L 150 148 Z" fill="#B91C1C" opacity="0.45"/>
          </g>
        `;
        break;
      case "dress":
        html = `
          <g>
            <path d="M 72 174 L 46 218 Q 120 229 194 218 L 168 174 Z" fill="#F9A8D4"/>
            <path d="M 53 212 Q 120 223 187 212 L 192 218 Q 120 228 48 218 Z" fill="#F472B6"/>
          </g>
        `;
        break;
      case "astronaut":
        html = `
          <g>
            <rect x="58" y="144" width="124" height="62" rx="17" fill="#CBD5E1"/>
            <rect x="65" y="148" width="110" height="52" rx="14" fill="#E2E8F0"/>
            <rect x="67" y="139" width="18" height="9" rx="4.5" fill="#60A5FA"/>
            <rect x="155" y="139" width="18" height="9" rx="4.5" fill="#F97316"/>
          </g>
        `;
        break;
      case "explorer":
        html = `
          <g>
            <rect x="60" y="146" width="120" height="58" rx="15" fill="#65A30D"/>
            <rect x="67" y="137" width="106" height="14" rx="7" fill="#EAB308"/>
            <rect x="74" y="139" width="92" height="5" rx="2.5" fill="#FEF08A" opacity="0.72"/>
          </g>
        `;
        break;
      case "wizard-robe":
        html = `
          <g>
            <path d="M 72 146 L 44 218 Q 120 229 196 218 L 168 146 Z" fill="#312E81"/>
            <path d="M 81 148 L 60 217 Q 120 225 180 217 L 159 148 Z" fill="#3730A3"/>
          </g>
        `;
        break;
      default:
        return "";
    }
    if (!species) return html;
    return wrapBodyFit(html, getSpeciesBodyFit(species));
  }

  function renderOutfitSvg(outfitId, species, uid) {
    let torsoInner = "";
    let outerHtml = "";
    switch (outfitId) {
      case "cape":
        outerHtml = `
          <g>
            <path d="M 72 143 Q 120 160 168 143 L 165 152 Q 120 169 75 152 Z" fill="#FACC15"/>
            <circle cx="85" cy="148" r="4.8" fill="#F59E0B"/>
            <circle cx="85" cy="148" r="3" fill="#FEF08A"/>
            <circle cx="155" cy="148" r="4.8" fill="#F59E0B"/>
            <circle cx="155" cy="148" r="3" fill="#FEF08A"/>
            <polygon points="120,147 123.3,154.2 131,155.2 125.3,160.4 126.8,168 120,164.2 113.2,168 114.7,160.4 109,155.2 116.7,154.2" fill="#F59E0B"/>
            <polygon points="120,150 122.2,155 127.4,155.6 123.5,159.2 124.5,164.4 120,161.8 115.5,164.4 116.5,159.2 112.6,155.6 117.8,155" fill="#FEF08A"/>
          </g>
        `;
        break;
      case "sailor":
        torsoInner = `
          <g>
            <rect x="66" y="141" width="108" height="72" fill="#FFFFFF"/>
            <rect x="66" y="201" width="108" height="12" fill="#E2E8F0"/>
          </g>
        `;
        outerHtml = `
          <g>
            <path d="M 70 144 L 78 175 L 120 172 L 162 175 L 170 144 Q 120 160 70 144 Z" fill="#1D4ED8"/>
            <path d="M 79 169 L 120 166 L 161 169" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M 76 162 L 120 160 L 164 162" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>
            <path d="M 117 167 L 111 190 L 119 187 Z" fill="#E11D48"/>
            <path d="M 123 167 L 129 190 L 121 187 Z" fill="#F43F5E"/>
            <path d="M 118 165 L 98 156 C 94 161, 94 169, 98 174 L 118 168 Z" fill="#F43F5E"/>
            <path d="M 122 165 L 142 156 C 146 161, 146 169, 142 174 L 122 168 Z" fill="#F43F5E"/>
            <circle cx="120" cy="165" r="5" fill="#BE123C"/>
            <ellipse cx="118.5" cy="163.5" rx="2.2" ry="1.3" fill="#FDA4AF"/>
          </g>
        `;
        break;
      case "overalls":
        torsoInner = `
          <g>
            <path d="M 78 141 L 94 142 L 99 170 L 82 170 Z" fill="#2563EB"/>
            <path d="M 162 141 L 146 142 L 141 170 L 158 170 Z" fill="#2563EB"/>
            <rect x="66" y="168" width="108" height="45" fill="#3B82F6"/>
            <path d="M 101 178 H 139 V 191 Q 120 201 101 191 Z" fill="#2563EB"/>
            <path d="M 103 180 H 137" fill="none" stroke="#93C5FD" stroke-width="1.9" stroke-linecap="round"/>
            <circle cx="91" cy="172" r="4" fill="#FACC15"/>
            <circle cx="149" cy="172" r="4" fill="#FACC15"/>
          </g>
        `;
        break;
      case "hoodie":
        torsoInner = `
          <g>
            <rect x="66" y="141" width="108" height="72" fill="#2DD4BF"/>
            <path d="M 74 144 Q 120 163 166 144 Q 158 161 120 167 Q 82 161 74 144 Z" fill="#14B8A6"/>
            <rect x="66" y="201" width="108" height="12" fill="#0D9488"/>
            <path d="M 96 183 H 144 L 151 201 H 89 Z" fill="#14B8A6"/>
            <path d="M 109 162 V 179" fill="none" stroke="#FEF3C7" stroke-width="2.6" stroke-linecap="round"/>
            <path d="M 131 162 V 179" fill="none" stroke="#FEF3C7" stroke-width="2.6" stroke-linecap="round"/>
            <circle cx="109" cy="179" r="2.4" fill="#FDE68A"/>
            <circle cx="131" cy="179" r="2.4" fill="#FDE68A"/>
            <polygon points="145,168 146.9,172 151.3,172.6 148,175.6 148.9,179.9 145,177.8 141.1,179.9 142,175.6 138.7,172.6 143.1,172" fill="#FACC15"/>
          </g>
        `;
        break;
      case "school-uniform":
        torsoInner = `
          <g>
            <rect x="66" y="141" width="108" height="72" fill="#1E3A8A"/>
            <path d="M 92 144 L 120 176 L 148 144 Q 120 155 92 144 Z" fill="#FFFFFF"/>
            <path d="M 91 145 L 120 177 L 149 145" fill="none" stroke="#60A5FA" stroke-width="2.8" stroke-linejoin="round"/>
            <path d="M 114.5 154 H 125.5 L 123 162 H 117 Z" fill="#DC2626"/>
            <path d="M 117 162 L 123 162 L 126.5 189 L 120 196 L 113.5 189 Z" fill="#EF4444"/>
            <path d="M 115.5 173 L 124.5 169 L 125.5 174 L 114.5 178 Z" fill="#FACC15"/>
            <rect x="66" y="201" width="108" height="12" fill="#172554"/>
            <circle cx="145" cy="177" r="4.6" fill="#FACC15"/>
          </g>
        `;
        break;
      case "striped-tee":
        torsoInner = `
          <g>
            <rect x="66" y="141" width="108" height="72" fill="#FFFBEB"/>
            <path d="M 66 162 Q 120 169 174 162 L 174 171 Q 120 178 66 171 Z" fill="#38BDF8"/>
            <path d="M 66 179 Q 120 186 174 179 L 174 188 Q 120 195 66 188 Z" fill="#38BDF8"/>
            <path d="M 66 196 Q 120 202 174 196 L 174 206 Q 120 212 66 206 Z" fill="#38BDF8"/>
            <path d="M 74 144 Q 120 162 166 144 L 163 153 Q 120 169 77 153 Z" fill="#FACC15"/>
            <rect x="135" y="168" width="18" height="17" rx="4" fill="#FB7185"/>
            <circle cx="144" cy="176.5" r="3.2" fill="#FFF1F2"/>
          </g>
        `;
        break;
      case "sweater":
        torsoInner = `
          <g>
            <rect x="66" y="141" width="108" height="72" fill="#FB923C"/>
            <path d="M 66 169 Q 120 179 174 169 L 174 184 Q 120 194 66 184 Z" fill="#FFF7ED"/>
            <polygon points="91,174 96.5,179.5 91,185 85.5,179.5" fill="#FACC15"/>
            <polygon points="120,176 125.5,181.5 120,187 114.5,181.5" fill="#F43F5E"/>
            <polygon points="149,174 154.5,179.5 149,185 143.5,179.5" fill="#FACC15"/>
            <path d="M 73 144 Q 120 163 167 144 L 164 154 Q 120 172 76 154 Z" fill="#FFEDD5"/>
            <rect x="66" y="200" width="108" height="13" fill="#EA580C"/>
          </g>
        `;
        break;
      case "dress":
        torsoInner = `
          <g>
            <rect x="66" y="141" width="108" height="72" fill="#F472B6"/>
            <path d="M 85 147 Q 102 159 120 160 Q 138 159 155 147 L 151 156 Q 120 167 89 156 Z" fill="#FDF2F8"/>
          </g>
        `;
        outerHtml = `
          <g>
            <path d="M 80 176 L 56 211 Q 120 222 184 211 L 160 176 Z" fill="#EC4899"/>
            <path d="M 90 179 L 78 213 L 100 214 L 107 179 Z" fill="#F9A8D4" opacity="0.55"/>
            <path d="M 133 179 L 140 214 L 162 213 L 150 179 Z" fill="#F9A8D4" opacity="0.55"/>
            <rect x="78" y="172" width="84" height="8.5" rx="4.2" fill="#FACC15"/>
            <circle cx="120" cy="176" r="4.5" fill="#F59E0B"/>
            <path d="M 118 176 L 107 170.5 V 181.5 Z" fill="#FACC15"/>
            <path d="M 122 176 L 133 170.5 V 181.5 Z" fill="#FACC15"/>
          </g>
        `;
        break;
      case "astronaut":
        torsoInner = `
          <g>
            <rect x="66" y="141" width="108" height="72" fill="#F8FAFC"/>
            <path d="M 66 144 L 89 149 L 89 172 L 66 168 Z" fill="#2563EB"/>
            <path d="M 174 144 L 151 149 L 151 172 L 174 168 Z" fill="#2563EB"/>
            <path d="M 74 144 Q 120 161 166 144 L 163 152 Q 120 168 77 152 Z" fill="#60A5FA"/>
            <rect x="101" y="167" width="38" height="23" rx="6" fill="#334155"/>
            <circle cx="111" cy="175" r="3.1" fill="#38BDF8"/>
            <circle cx="120" cy="175" r="3.1" fill="#4ADE80"/>
            <circle cx="129" cy="175" r="3.1" fill="#FACC15"/>
            <rect x="108" y="182" width="24" height="4" rx="2" fill="#F97316"/>
            <rect x="66" y="194" width="108" height="9" fill="#2563EB"/>
            <rect x="113" y="193" width="14" height="11" rx="3" fill="#FACC15"/>
          </g>
        `;
        break;
      case "explorer":
        torsoInner = `
          <g>
            <rect x="66" y="141" width="108" height="72" fill="#FFFBEB"/>
            <path d="M 66 144 L 112 157 L 110 212 H 66 Z" fill="#D6B485"/>
            <path d="M 174 144 L 128 157 L 130 212 H 174 Z" fill="#D6B485"/>
            <rect x="83" y="170" width="20" height="15" rx="3.2" fill="#B89362"/>
            <rect x="137" y="170" width="20" height="15" rx="3.2" fill="#B89362"/>
            <rect x="66" y="194" width="108" height="8" fill="#92400E"/>
            <rect x="113" y="193" width="14" height="10" rx="2.6" fill="#FACC15"/>
            <circle cx="146" cy="161" r="4.8" fill="#38BDF8"/>
            <circle cx="146" cy="161" r="2.2" fill="#FEF08A"/>
          </g>
        `;
        break;
      case "ao-dai":
        torsoInner = `
          <g>
            <rect x="66" y="141" width="108" height="72" fill="#E11D48"/>
            <path d="M 74 146 Q 120 160 166 146 L 163 156 Q 120 170 77 156 Z" fill="#BE123C"/>
            <path d="M 99 145 L 120 155 L 141 145 L 138 154 L 120 162 L 102 154 Z" fill="#FACC15"/>
            <rect x="94" y="198" width="52" height="14" fill="#FEF3C7"/>
            <path d="M 94 189 L 120 197 L 146 189 L 154 210 H 86 Z" fill="#E11D48"/>
            <circle cx="134" cy="163" r="2.2" fill="#FDE047"/>
            <circle cx="144" cy="168" r="2.2" fill="#FDE047"/>
            ${fivePetalFlower(120, 178, 10, "#FDE047", "#F59E0B")}
          </g>
        `;
        break;
      case "wizard-robe":
        torsoInner = `
          <g>
            <rect x="66" y="141" width="108" height="72" fill="#4338CA"/>
            <path d="M 115 156 H 125 V 212 H 115 Z" fill="#312E81"/>
            <path d="M 75 144 L 120 168 L 165 144 L 160 154 L 120 176 L 80 154 Z" fill="#FACC15"/>
            <rect x="66" y="188" width="108" height="8.5" fill="#E11D48"/>
            <circle cx="120" cy="192" r="4.2" fill="#FACC15"/>
            <path d="M 98 169 A 4.8 4.8 0 1 0 102 177 A 3.4 3.4 0 1 1 98 169 Z" fill="#FEF08A"/>
            <circle cx="142" cy="173" r="2.8" fill="#FEF08A"/>
            <circle cx="96" cy="202" r="2.4" fill="#FEF08A"/>
            <circle cx="144" cy="202" r="2.4" fill="#FEF08A"/>
          </g>
        `;
        break;
      case "grad-robe":
        torsoInner = `
          <g>
            <rect x="66" y="141" width="108" height="72" fill="#1E293B"/>
            <path d="M 98 148 L 120 176 L 142 148 Z" fill="#FFFFFF"/>
            <path d="M 85 144 L 113 198 L 120 198 L 100 144 Z" fill="#38BDF8"/>
            <path d="M 155 144 L 127 198 L 120 198 L 140 144 Z" fill="#38BDF8"/>
            <path d="M 99 144 L 118 198" fill="none" stroke="#FACC15" stroke-width="2" stroke-linecap="round"/>
            <path d="M 141 144 L 122 198" fill="none" stroke="#FACC15" stroke-width="2" stroke-linecap="round"/>
            <polygon points="101,166 102.6,169.4 106.2,169.8 103.5,172.3 104.2,175.8 101,174 97.8,175.8 98.5,172.3 95.8,169.8 99.4,169.4" fill="#FEF08A"/>
          </g>
        `;
        break;
      case "sport-jersey":
        torsoInner = `
          <g>
            <rect x="66" y="141" width="108" height="72" fill="#10B981"/>
            <rect x="66" y="141" width="22" height="72" fill="#059669"/>
            <rect x="152" y="141" width="22" height="72" fill="#059669"/>
            <path d="M 92 145 L 120 168 L 148 145" fill="none" stroke="#FFFFFF" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M 96 146 L 120 166 L 144 146" fill="none" stroke="#FACC15" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
            <polygon points="120,171 123.3,178 131,179 125.3,184.2 126.8,191.8 120,188 113.2,191.8 114.7,184.2 109,179 116.7,178" fill="#FACC15"/>
            <polygon points="120,174.8 122.1,179.3 127,180 123.4,183.4 124.3,188 120,185.7 115.7,188 116.6,183.4 113,180 117.9,179.3" fill="#FEF08A"/>
          </g>
        `;
        break;
      case "chef":
        torsoInner = `
          <g>
            <rect x="66" y="141" width="108" height="72" fill="#FFFFFF"/>
            <rect x="118" y="148" width="56" height="65" fill="#F1F5F9"/>
            <path d="M 80 146 Q 120 162 160 146 L 156 155 Q 120 171 84 155 Z" fill="#EF4444"/>
            <path d="M 116 158 L 107 175 L 118 172 L 120 159 Z" fill="#DC2626"/>
            <path d="M 124 158 L 133 175 L 122 172 L 120 159 Z" fill="#EF4444"/>
            <circle cx="120" cy="157" r="4.6" fill="#B91C1C"/>
            <circle cx="109" cy="180" r="2.5" fill="#475569"/>
            <circle cx="109" cy="192" r="2.5" fill="#475569"/>
            <circle cx="131" cy="180" r="2.5" fill="#475569"/>
            <circle cx="131" cy="192" r="2.5" fill="#475569"/>
            <rect x="139" y="172" width="15" height="13" rx="3.2" fill="#E2E8F0"/>
          </g>
        `;
        break;
      case "none":
      default:
        return "";
    }

    const fit = getSpeciesBodyFit(species || "cat");
    const torsoPath = fit.torsoPath || buildTorsoPath(fit);
    const sleeveStyle = OUTFIT_SLEEVE_STYLES[outfitId];
    const sleevesHtml =
      fit.sleeves && sleeveStyle
        ? `
          <g>
            <path d="${fit.sleeves.left}" fill="${sleeveStyle.fill}"/>
            <path d="${fit.sleeves.right}" fill="${sleeveStyle.fill}"/>
            ${
              sleeveStyle.cuff
                ? `<path d="${fit.sleeves.leftCuff}" fill="none" stroke="${sleeveStyle.cuff}" stroke-width="3.4" stroke-linecap="round"/>
                   <path d="${fit.sleeves.rightCuff}" fill="none" stroke="${sleeveStyle.cuff}" stroke-width="3.4" stroke-linecap="round"/>`
                : ""
            }
          </g>
        `
        : "";

    if (!species) {
      return `
        ${sleevesHtml}
        ${
          torsoInner
            ? `<defs><clipPath id="avc-tile-${outfitId}"><path d="${torsoPath}"/></clipPath></defs>
               <g clip-path="url(#avc-tile-${outfitId})">${torsoInner}</g>`
            : ""
        }
        ${outerHtml}
      `;
    }

    const clipId = `avc-${uid != null ? uid : ++svgUid}-outfit-torso`;
    const clippedTorso = torsoInner
      ? `
        <defs>
          <clipPath id="${clipId}">
            <path d="${torsoPath}"/>
          </clipPath>
        </defs>
        <g clip-path="url(#${clipId})">
          ${wrapBodyFit(torsoInner, fit)}
        </g>
      `
      : "";
    const wrappedOuter = outerHtml ? wrapBodyFit(outerHtml, fit) : "";
    return `${sleevesHtml}${clippedTorso}${wrappedOuter}`;
  }

  function renderFlamingoGlassesSvg(glassesId) {
    switch (glassesId) {
      case "round":
        return `
          <g>
            <path d="M 115.5 49 L 131.5 47.5" stroke="#5C3415" stroke-width="2.4" stroke-linecap="round"/>
            <circle cx="105" cy="51" r="10.8" fill="rgba(219, 234, 254, 0.36)" stroke="#5C3415" stroke-width="2.8"/>
            <path d="M 99 46.5 L 103.5 53.5 M 102.5 45 L 105 49.5" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" opacity="0.72"/>
          </g>
        `;
      case "star":
        return `
          <g>
            <path d="M 116 49.5 L 131.5 47.8" stroke="#F59E0B" stroke-width="2.4" stroke-linecap="round"/>
            <polygon points="105,38 108.6,45.5 117,46.6 110.8,52.3 112.4,60.5 105,56.5 97.6,60.5 99.2,52.3 93,46.6 101.4,45.5" fill="rgba(253, 224, 71, 0.34)" stroke="#F59E0B" stroke-width="2.5" stroke-linejoin="round"/>
            <circle cx="102.5" cy="47.5" r="1.6" fill="#FEF9C3"/>
          </g>
        `;
      case "shades":
        return `
          <g>
            <path d="M 91 48 L 132 46.5" stroke="#0F172A" stroke-width="2.8" stroke-linecap="round"/>
            <rect x="92.5" y="43.5" width="24" height="15" rx="5.5" fill="#1E293B" stroke="#0F172A" stroke-width="2"/>
            <path d="M 97 47 L 102.5 55.5 M 102 47 L 105.5 52.5" stroke="rgba(255, 255, 255, 0.48)" stroke-width="2" stroke-linecap="round"/>
            <circle cx="95.5" cy="46.2" r="1.2" fill="#FACC15"/>
          </g>
        `;
      case "heart":
        return `
          <g>
            <path d="M 115.5 49 L 131.5 47.5" stroke="#F43F5E" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M 105 60.5 C 95.5 54, 93 46.5, 97 43.2 C 100.2 40.8, 103.8 42.6, 105 45.8 C 106.2 42.6, 109.8 40.8, 113 43.2 C 117 46.5, 114.5 54, 105 60.5 Z" fill="rgba(251, 113, 133, 0.28)" stroke="#F43F5E" stroke-width="2.6" stroke-linejoin="round"/>
            <circle cx="100.5" cy="47" r="1.5" fill="#FFFFFF" opacity="0.85"/>
          </g>
        `;
      case "cat-eye":
        return `
          <g>
            <path d="M 115.5 48.5 L 131.5 47.2" stroke="#7C3AED" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M 91.5 43 Q 105 45 115.5 47.8 C 116.8 54.2, 112.5 59.5, 105 59.5 C 97.2 59.5, 92.8 53, 91.5 43 Z" fill="rgba(237, 233, 254, 0.36)" stroke="#7C3AED" stroke-width="2.6" stroke-linejoin="round"/>
            <circle cx="93.5" cy="45.2" r="1.3" fill="#FDE047"/>
          </g>
        `;
      case "goggles":
        return `
          <g>
            <rect x="85" y="47" width="46.5" height="8" rx="4" fill="#92400E"/>
            <circle cx="105" cy="51" r="11.8" fill="#D97706"/>
            <circle cx="105" cy="51" r="9.5" fill="#FACC15"/>
            <circle cx="105" cy="51" r="7.5" fill="#38BDF8"/>
            <path d="M 99.8 48.5 A 5.8 5.8 0 0 1 108.2 45.8" fill="none" stroke="#BAE6FD" stroke-width="2.1" stroke-linecap="round"/>
          </g>
        `;
      case "square":
        return `
          <g>
            <path d="M 116 49 L 131.5 47.5" stroke="#1D4ED8" stroke-width="2.4" stroke-linecap="round"/>
            <rect x="93.5" y="42" width="22.5" height="17.5" rx="4.5" fill="rgba(224, 242, 254, 0.35)" stroke="#1D4ED8" stroke-width="2.6"/>
            <path d="M 98 46 L 102.5 53.5" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" opacity="0.72"/>
          </g>
        `;
      case "none":
      default:
        return "";
    }
  }

  function renderGlassesSvg(glassesId, species) {
    if (species && normalizeSpecies(species) === "flamingo" && glassesId && glassesId !== "none") {
      return renderFlamingoGlassesSvg(glassesId);
    }
    let html = "";
    switch (glassesId) {
      case "round":
        html = `
          <g>
            <path d="M 70 105 L 81 107 M 159 107 L 170 105" stroke="#5C3415" stroke-width="3.6" stroke-linecap="round"/>
            <circle cx="98" cy="108" r="16.5" fill="rgba(219, 234, 254, 0.34)" stroke="#5C3415" stroke-width="4.2"/>
            <circle cx="142" cy="108" r="16.5" fill="rgba(219, 234, 254, 0.34)" stroke="#5C3415" stroke-width="4.2"/>
            <path d="M 114.5 106 Q 120 101 125.5 106" fill="none" stroke="#F59E0B" stroke-width="3.4" stroke-linecap="round"/>
            <path d="M 89 101 L 96 112 M 94 99 L 98 106" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.72"/>
            <path d="M 133 101 L 140 112 M 138 99 L 142 106" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.72"/>
          </g>
        `;
        break;
      case "star":
        html = `
          <g>
            <polygon points="98,89 103.5,100.4 116,102 106.8,110.6 109.2,123 98,117 86.8,123 89.2,110.6 80,102 92.5,100.4" fill="rgba(253, 224, 71, 0.32)" stroke="#F59E0B" stroke-width="3.6" stroke-linejoin="round"/>
            <polygon points="142,89 147.5,100.4 160,102 150.8,110.6 153.2,123 142,117 130.8,123 133.2,110.6 124,102 136.5,100.4" fill="rgba(253, 224, 71, 0.32)" stroke="#F59E0B" stroke-width="3.6" stroke-linejoin="round"/>
            <path d="M 113 106 Q 120 102 127 106" fill="none" stroke="#F59E0B" stroke-width="3.6" stroke-linecap="round"/>
            <circle cx="94" cy="103" r="2.2" fill="#FEF9C3"/>
            <circle cx="138" cy="103" r="2.2" fill="#FEF9C3"/>
          </g>
        `;
        break;
      case "shades":
        html = `
          <g>
            <path d="M 70 104 H 170" stroke="#0F172A" stroke-width="4" stroke-linecap="round"/>
            <rect x="78" y="96" width="38" height="24" rx="8.5" fill="#1E293B" stroke="#0F172A" stroke-width="2.6"/>
            <rect x="124" y="96" width="38" height="24" rx="8.5" fill="#1E293B" stroke="#0F172A" stroke-width="2.6"/>
            <path d="M 85 101 L 94 115 M 93 101 L 99 110" stroke="rgba(255, 255, 255, 0.48)" stroke-width="2.8" stroke-linecap="round"/>
            <path d="M 131 101 L 140 115 M 139 101 L 145 110" stroke="rgba(255, 255, 255, 0.48)" stroke-width="2.8" stroke-linecap="round"/>
            <circle cx="82" cy="100" r="1.8" fill="#FACC15"/>
            <circle cx="158" cy="100" r="1.8" fill="#FACC15"/>
          </g>
        `;
        break;
      case "heart":
        html = `
          <g>
            <path d="M 98 123 C 83 113, 79 101.5, 85.5 96.5 C 90.5 92.8, 96 95.5, 98 100.5 C 100 95.5, 105.5 92.8, 110.5 96.5 C 117 101.5, 113 113, 98 123 Z" fill="rgba(251, 113, 133, 0.26)" stroke="#F43F5E" stroke-width="3.8" stroke-linejoin="round"/>
            <path d="M 142 123 C 127 113, 123 101.5, 129.5 96.5 C 134.5 92.8, 140 95.5, 142 100.5 C 144 95.5, 149.5 92.8, 154.5 96.5 C 161 101.5, 157 113, 142 123 Z" fill="rgba(251, 113, 133, 0.26)" stroke="#F43F5E" stroke-width="3.8" stroke-linejoin="round"/>
            <path d="M 113 105 Q 120 101 127 105" fill="none" stroke="#F43F5E" stroke-width="3.4" stroke-linecap="round"/>
            <circle cx="91" cy="102" r="2.2" fill="#FFFFFF" opacity="0.85"/>
            <circle cx="135" cy="102" r="2.2" fill="#FFFFFF" opacity="0.85"/>
          </g>
        `;
        break;
      case "cat-eye":
        html = `
          <g>
            <path d="M 77 96 Q 97 99 113 103 C 115 113, 109 121, 98 121 C 86 121, 79 111, 77 96 Z" fill="rgba(237, 233, 254, 0.35)" stroke="#7C3AED" stroke-width="3.8" stroke-linejoin="round"/>
            <path d="M 163 96 Q 143 99 127 103 C 125 113, 131 121, 142 121 C 154 121, 161 111, 163 96 Z" fill="rgba(237, 233, 254, 0.35)" stroke="#7C3AED" stroke-width="3.8" stroke-linejoin="round"/>
            <path d="M 113 104 Q 120 101 127 104" fill="none" stroke="#7C3AED" stroke-width="3.4" stroke-linecap="round"/>
            <circle cx="80" cy="99" r="1.8" fill="#FDE047"/>
            <circle cx="160" cy="99" r="1.8" fill="#FDE047"/>
            <path d="M 88 104 L 94 113" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.72"/>
            <path d="M 134 104 L 140 113" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.72"/>
          </g>
        `;
        break;
      case "goggles":
        html = `
          <g>
            <rect x="68" y="102" width="104" height="12" rx="5" fill="#92400E"/>
            <circle cx="97" cy="108" r="18" fill="#D97706"/>
            <circle cx="97" cy="108" r="14.5" fill="#FACC15"/>
            <circle cx="97" cy="108" r="11.5" fill="#38BDF8"/>
            <path d="M 89 104 A 9 9 0 0 1 102 100" fill="none" stroke="#BAE6FD" stroke-width="3" stroke-linecap="round"/>
            <circle cx="143" cy="108" r="18" fill="#D97706"/>
            <circle cx="143" cy="108" r="14.5" fill="#FACC15"/>
            <circle cx="143" cy="108" r="11.5" fill="#38BDF8"/>
            <path d="M 135 104 A 9 9 0 0 1 148 100" fill="none" stroke="#BAE6FD" stroke-width="3" stroke-linecap="round"/>
            <rect x="114" y="104" width="12" height="7" rx="3.5" fill="#B45309"/>
          </g>
        `;
        break;
      case "square":
        html = `
          <g>
            <path d="M 70 105 L 80 106 M 160 106 L 170 105" stroke="#1D4ED8" stroke-width="3.6" stroke-linecap="round"/>
            <rect x="80" y="94" width="35" height="27" rx="7" fill="rgba(224, 242, 254, 0.34)" stroke="#1D4ED8" stroke-width="4"/>
            <rect x="125" y="94" width="35" height="27" rx="7" fill="rgba(224, 242, 254, 0.34)" stroke="#1D4ED8" stroke-width="4"/>
            <path d="M 115 105 H 125" stroke="#1D4ED8" stroke-width="3.8" stroke-linecap="round"/>
            <path d="M 87 100 L 94 112" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.72"/>
            <path d="M 132 100 L 139 112" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.72"/>
          </g>
        `;
        break;
      case "none":
      default:
        return "";
    }
    if (!species) return html;
    const a = getSpeciesAnchor(species);
    return wrapAnchor(html, a.dx, a.eyeDy, a.eyeScale, 120, 108);
  }

  function renderHatSvg(hatId, species) {
    let html = "";
    switch (hatId) {
      case "crown":
        html = `
          <g>
            <path d="M 86 55 L 82 26 Q 94 37 102 38 L 120 18 L 138 38 Q 146 37 158 26 L 154 55 Z" fill="#FACC15"/>
            <path d="M 94 53 L 96 34 L 106 42 L 120 22 L 120 53 Z" fill="#FEF08A" opacity="0.5"/>
            <rect x="84" y="51" width="72" height="9" rx="4.5" fill="#F59E0B"/>
            <rect x="90" y="53" width="60" height="3" rx="1.5" fill="#FEF08A" opacity="0.65"/>
            <circle cx="82" cy="25" r="3.8" fill="#FFFBEB"/>
            <circle cx="120" cy="17" r="4.5" fill="#FFFBEB"/>
            <circle cx="158" cy="25" r="3.8" fill="#FFFBEB"/>
            <circle cx="120" cy="40" r="4.8" fill="#F43F5E"/>
            <circle cx="118.5" cy="38.5" r="1.6" fill="#FDA4AF"/>
            <circle cx="100" cy="43" r="3.4" fill="#38BDF8"/>
            <circle cx="140" cy="43" r="3.4" fill="#34D399"/>
          </g>
        `;
        break;
      case "cap":
        html = `
          <g>
            <path d="M 72 58 C 72 22, 168 22, 168 58 Z" fill="#2563EB"/>
            <path d="M 96 58 C 96 28, 144 28, 144 58 Z" fill="#60A5FA"/>
            <path d="M 94 55 L 178 48 C 186 49, 188 60, 178 62 L 94 64 Z" fill="#1D4ED8"/>
            <path d="M 102 56 Q 144 53 176 52" fill="none" stroke="#93C5FD" stroke-width="2.2" stroke-linecap="round"/>
            <circle cx="120" cy="28" r="4.2" fill="#FACC15"/>
            <polygon points="120,35 121.8,39.4 126.5,39.8 122.9,42.8 124,47.4 120,44.8 116,47.4 117.1,42.8 113.5,39.8 118.2,39.4" fill="#FDE047"/>
          </g>
        `;
        break;
      case "grad":
        html = `
          <g>
            <path d="M 88 42 L 152 42 L 149 58 Q 120 63 91 58 Z" fill="#1E293B"/>
            <polygon points="120,17 170,34 120,51 70,34" fill="#334155"/>
            <polygon points="120,19 162,33 120,47 78,33" fill="#475569" opacity="0.55"/>
            <path d="M 120 34 Q 152 38 159 46 V 62" fill="none" stroke="#FACC15" stroke-width="3.2" stroke-linecap="round"/>
            <circle cx="120" cy="34" r="4" fill="#FACC15"/>
            <circle cx="159" cy="61" r="4" fill="#F59E0B"/>
            <path d="M 155 64 L 163 64 L 165 74 L 153 74 Z" fill="#FACC15"/>
          </g>
        `;
        break;
      case "bow":
        html = `
          <g>
            <path d="M 150 56 L 140 76 L 149 71 L 154 78 L 155 56 Z" fill="#E11D48"/>
            <path d="M 160 56 L 170 76 L 161 71 L 156 78 L 155 56 Z" fill="#F43F5E"/>
            <path d="M 154 52 L 133 38 C 127 46, 128 60, 136 65 L 154 56 Z" fill="#F43F5E"/>
            <path d="M 156 52 L 177 38 C 183 46, 182 60, 174 65 L 156 56 Z" fill="#FB7185"/>
            <path d="M 151 52 L 137 44 C 135 48, 136 55, 139 58 Z" fill="#FDA4AF" opacity="0.72"/>
            <path d="M 159 52 L 173 44 C 175 48, 174 55, 171 58 Z" fill="#FECDD3" opacity="0.72"/>
            <rect x="148.5" y="47" width="13" height="13" rx="5.5" fill="#BE123C"/>
            <ellipse cx="153.5" cy="50.5" rx="3" ry="1.8" fill="#FDA4AF"/>
          </g>
        `;
        break;
      case "sprout":
        html = `
          <g>
            <path d="M 120 57 Q 119 42 122 29" fill="none" stroke="#15803D" stroke-width="5" stroke-linecap="round"/>
            <path d="M 120 38 C 103 20, 86 27, 94 42 C 101 50, 115 44, 120 38 Z" fill="#22C55E"/>
            <path d="M 116 37 Q 105 31 99 35" fill="none" stroke="#BBF7D0" stroke-width="2" stroke-linecap="round"/>
            <path d="M 121 32 C 138 14, 155 21, 147 36 C 140 44, 126 38, 121 32 Z" fill="#4ADE80"/>
            <path d="M 125 31 Q 136 25 142 29" fill="none" stroke="#DCFCE7" stroke-width="2" stroke-linecap="round"/>
            <circle cx="139" cy="24" r="2.2" fill="#FFFFFF" opacity="0.85"/>
          </g>
        `;
        break;
      case "star-clip":
        html = `
          <g>
            <rect x="141" y="55" width="34" height="6" rx="3" transform="rotate(-12 158 58)" fill="#FB7185"/>
            <polygon points="154,39 158.6,48.2 168.8,49.6 161.4,56.8 163.2,66.8 154,62 144.8,66.8 146.6,56.8 139.2,49.6 149.4,48.2" fill="#FACC15"/>
            <polygon points="154,44 156.8,49.8 163.2,50.6 158.6,55 159.7,61.4 154,58.4 148.3,61.4 149.4,55 144.8,50.6 151.2,49.8" fill="#FEF9C3"/>
            <polygon points="171,41 173,45 177.5,45.6 174.2,48.8 175,53.2 171,51 167,53.2 167.8,48.8 164.5,45.6 169,45" fill="#F472B6"/>
          </g>
        `;
        break;
      case "beret":
        html = `
          <g transform="rotate(-8 120 46)">
            <path d="M 119 19 Q 123 13 128 16" fill="none" stroke="#9F1239" stroke-width="4.2" stroke-linecap="round"/>
            <path d="M 74 49 C 68 25, 102 18, 134 21 C 164 24, 174 42, 162 52 Q 120 57 74 49 Z" fill="#F43F5E"/>
            <path d="M 86 38 C 94 25, 128 23, 152 32 C 132 30, 104 32, 86 38 Z" fill="#FB7185" opacity="0.72"/>
            <path d="M 80 48 Q 120 56 160 48 L 158 55 Q 120 62 82 55 Z" fill="#BE123C"/>
          </g>
        `;
        break;
      case "halo":
        html = `
          <g>
            <path d="M 76 54 Q 120 40 164 54" fill="none" stroke="#4ADE80" stroke-width="5.2" stroke-linecap="round"/>
            <ellipse cx="94" cy="43" rx="6" ry="3.5" transform="rotate(-24 94 43)" fill="#22C55E"/>
            <ellipse cx="146" cy="43" rx="6" ry="3.5" transform="rotate(24 146 43)" fill="#22C55E"/>
            ${fivePetalFlower(82, 51, 9.5, "#FDA4AF", "#FDE047")}
            ${fivePetalFlower(106, 44, 10.5, "#FEF08A", "#FB923C")}
            ${fivePetalFlower(134, 44, 10.5, "#BAE6FD", "#FDE047")}
            ${fivePetalFlower(158, 51, 9.5, "#DDD6FE", "#FDE047")}
          </g>
        `;
        break;
      case "headphones":
        html = `
          <g>
            <path d="M 46 104 C 44 36, 196 36, 194 104" fill="none" stroke="#38BDF8" stroke-width="10" stroke-linecap="round"/>
            <path d="M 62 66 C 84 44, 156 44, 178 66" fill="none" stroke="#BAE6FD" stroke-width="3.6" stroke-linecap="round"/>
            <rect x="44" y="88" width="12" height="38" rx="6" fill="#E2E8F0"/>
            <rect x="33" y="90" width="15" height="34" rx="7.5" fill="#0284C7"/>
            <circle cx="39" cy="107" r="4.5" fill="#FACC15"/>
            <rect x="184" y="88" width="12" height="38" rx="6" fill="#E2E8F0"/>
            <rect x="192" y="90" width="15" height="34" rx="7.5" fill="#0284C7"/>
            <circle cx="201" cy="107" r="4.5" fill="#FACC15"/>
          </g>
        `;
        break;
      case "wizard":
        html = `
          <g>
            <ellipse cx="120" cy="54" rx="52" ry="12" fill="#4F46E5"/>
            <path d="M 88 52 L 116 11 Q 124 8 134 19 L 127 25 L 152 52 Z" fill="#6366F1"/>
            <path d="M 96 51 L 117 16 L 122 51 Z" fill="#818CF8" opacity="0.48"/>
            <path d="M 88 47 Q 120 55 152 47 L 154 53 Q 120 61 86 53 Z" fill="#FACC15"/>
            <path d="M 118 26 A 6.5 6.5 0 1 0 124 37 A 4.8 4.8 0 1 1 118 26 Z" fill="#FEF08A"/>
            <circle cx="131" cy="39" r="2" fill="#FEF08A"/>
            <circle cx="105" cy="40" r="1.8" fill="#FEF08A"/>
          </g>
        `;
        break;
      case "bell-collar":
        html = `
          <g>
            <path d="M 74 146 Q 120 165 166 146 L 163 156 Q 120 175 77 156 Z" fill="#0284C7"/>
            <path d="M 75 144 Q 120 163 165 144 L 163 152 Q 120 171 77 152 Z" fill="#38BDF8"/>
            <path d="M 88 152 Q 120 163 152 152" fill="none" stroke="#BAE6FD" stroke-width="2" stroke-linecap="round"/>
            <circle cx="120" cy="160" r="3.4" fill="#F59E0B"/>
            <circle cx="120" cy="171" r="10.5" fill="#FACC15"/>
            <path d="M 110 174 A 10.5 10.5 0 0 0 130 174 Q 120 178 110 174 Z" fill="#F59E0B"/>
            <ellipse cx="116" cy="167" rx="3.2" ry="2" transform="rotate(-24 116 167)" fill="#FEF9C3"/>
            <circle cx="120" cy="173" r="2.2" fill="#92400E"/>
            <rect x="119" y="173" width="2" height="5" rx="1" fill="#92400E"/>
          </g>
        `;
        break;
      case "red-scarf":
        html = `
          <g>
            <path d="M 75 145 Q 120 163 165 145 L 161 157 Q 120 175 79 157 Z" fill="#EF4444"/>
            <path d="M 82 153 Q 120 169 158 153" fill="none" stroke="#B91C1C" stroke-width="2.2" stroke-linecap="round" opacity="0.5"/>
            <path d="M 115 159 L 106 190 L 118 186 L 120 162 Z" fill="#DC2626"/>
            <path d="M 125 159 L 134 190 L 122 186 L 120 162 Z" fill="#EF4444"/>
            <rect x="112" y="153" width="16" height="12" rx="5.5" fill="#B91C1C"/>
            <ellipse cx="118" cy="156" rx="4.5" ry="2.2" fill="#F87171"/>
          </g>
        `;
        break;
      case "scarf":
        html = `
          <g>
            <path d="M 124 157 L 139 155 L 143 190 L 126 192 Z" fill="#F59E0B"/>
            <path d="M 126 166 L 140 164 L 141 169 L 127 171 Z" fill="#FEF08A"/>
            <path d="M 127 178 L 141 176 L 142 181 L 128 183 Z" fill="#FEF08A"/>
            <circle cx="130" cy="193" r="2" fill="#F59E0B"/>
            <circle cx="135" cy="193" r="2" fill="#F59E0B"/>
            <circle cx="140" cy="192" r="2" fill="#F59E0B"/>
            <path d="M 74 146 Q 120 165 166 146 C 169 154, 166 162, 158 164 Q 120 177 82 164 C 74 162, 71 154, 74 146 Z" fill="#FBBF24"/>
            <path d="M 82 158 Q 120 171 158 158" fill="none" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/>
            <path d="M 94 153 Q 112 159 128 157" fill="none" stroke="#FEF08A" stroke-width="2.4" stroke-linecap="round"/>
          </g>
        `;
        break;
      case "bowtie":
        html = `
          <g>
            <path d="M 116 157 L 91 144 C 85 151, 85 164, 91 170 L 116 160 Z" fill="#3B82F6"/>
            <path d="M 124 157 L 149 144 C 155 151, 155 164, 149 170 L 124 160 Z" fill="#3B82F6"/>
            <path d="M 114 157 L 95 149 C 93 153, 93 158, 95 161 Z" fill="#60A5FA"/>
            <path d="M 126 157 L 145 149 C 147 153, 147 158, 145 161 Z" fill="#60A5FA"/>
            <path d="M 114 159 L 97 166 L 114 161 Z" fill="#1D4ED8"/>
            <path d="M 126 159 L 143 166 L 126 161 Z" fill="#1D4ED8"/>
            <rect x="113.5" y="151" width="13" height="14" rx="5.5" fill="#1D4ED8"/>
            <ellipse cx="118.5" cy="154.5" rx="3" ry="1.8" fill="#60A5FA"/>
          </g>
        `;
        break;
      case "medal":
        html = `
          <g>
            <path d="M 85 144 L 114 166 L 126 166 L 155 144 L 145 142 L 120 160 L 95 142 Z" fill="#2563EB"/>
            <path d="M 90 144 L 116 164 L 124 164 L 150 144" fill="none" stroke="#EF4444" stroke-width="3.2" stroke-linejoin="round"/>
            <rect x="115" y="160" width="10" height="6" rx="2.5" fill="#F59E0B"/>
            <circle cx="120" cy="178" r="14" fill="#F59E0B"/>
            <circle cx="120" cy="178" r="11" fill="#FACC15"/>
            <path d="M 111 172 A 10 10 0 0 1 128 171" fill="none" stroke="#FEF9C3" stroke-width="2.2" stroke-linecap="round"/>
            <polygon points="120,170 122.4,175.2 128,175.8 123.9,179.6 124.9,185.2 120,182.4 115.1,185.2 116.1,179.6 112,175.8 117.6,175.2" fill="#FFFBEB"/>
          </g>
        `;
        break;
      case "wings":
        html = `
          <g>
            <path d="M 78 146 Q 120 162 162 146 L 160 152 Q 120 168 80 152 Z" fill="#BAE6FD"/>
            <path d="M 120 168 C 111 161, 108 153, 113 150 C 116 148, 119 150, 120 153 C 121 150, 124 148, 127 150 C 132 153, 129 161, 120 168 Z" fill="#FACC15"/>
            <circle cx="116" cy="154" r="1.8" fill="#FEF9C3"/>
          </g>
        `;
        break;
      case "none":
      default:
        return "";
    }
    if (!species) return html;
    const a = getSpeciesAnchor(species);
    if (hatId === "wings") {
      const dx = a.outfitDx != null ? a.outfitDx : a.neckDx != null ? a.neckDx : a.dx;
      const dy = a.outfitDy != null ? a.outfitDy : a.neckDy;
      const sc = a.outfitScale != null ? a.outfitScale : a.neckScale;
      return wrapAnchor(html, dx, dy, sc, 120, 158);
    }
    if (NECK_ACCESSORY_IDS.has(hatId)) {
      const dx = a.neckDx != null ? a.neckDx : a.dx;
      return wrapAnchor(html, dx, a.neckDy, a.neckScale, 120, 158);
    }
    if (hatId === "headphones") {
      const dx = a.hpDx != null ? a.hpDx : a.dx;
      const dy = a.hpDy != null ? a.hpDy : a.eyeDy;
      const sc = a.hpScale != null ? a.hpScale : a.eyeScale;
      return wrapAnchor(html, dx, dy, sc, 120, 108);
    }
    const hatDx = a.hatDx != null ? a.hatDx : a.dx;
    return wrapAnchor(html, hatDx, a.hatDy, a.hatScale, 120, 50);
  }

  const WARDROBE_3D_ICONS = {
    "hat:crown": "Hat_crown.png",
    "hat:grad": "Hat_grad.png",
    "hat:sprout": "Hat_sprout.png",
    "hat:red-scarf": "Hat_red-scarf.png",
    "hat:babushka": "Hat_babushka.png",
    "hat:headphones": "Hat_headphones.png",
    "glasses:round": "Glasses_round.png",
    "glasses:shades": "Glasses_shades.png",
    "glasses:cat-eye": "Glasses_cat-eye.png",
    "bag:backpack": "Bag_backpack.png",
    "shoes:sneakers": "Shoes_sneakers.png",
    "shoes:flip-flops": "Shoes_flip-flops.png",
    "outfit:truongnha-boy": "Outfit_truongnha-boy.png",
    "outfit:truongnha-girl": "Outfit_truongnha-girl.png",
    "outfit:overalls": "Outfit_overalls.png",
    "outfit:hoodie": "Outfit_hoodie.png",
    "outfit:cape": "Outfit_cape.png",
    "outfit:grad-gown": "Outfit_grad-gown.png",
    "outfit:astronaut": "Outfit_astronaut.png"
  };

  function renderAccessoryTileSvg(cat, optId) {
    if (optId === "none") {
      return `
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <circle cx="50" cy="50" r="26" fill="none" stroke="#CBD5E1" stroke-width="5"/>
          <path d="M 32 68 L 68 32" stroke="#CBD5E1" stroke-width="5" stroke-linecap="round"/>
        </svg>
      `;
    }
    const icon3d = WARDROBE_3D_ICONS[cat + ":" + optId];
    if (icon3d) {
      return `<img class="avstudio-thumb-img" src="./assets/avatar-3d/wardrobe-icons/${icon3d}?v=3d31" alt="" loading="lazy" draggable="false" />`;
    }
    let vb = "56 2 128 84";
    let inner = "";
    if (cat === "hat") {
      if (optId === "babushka") {
        vb = "0 0 100 100";
        inner = `<path d="M18 56C18 28 32 14 50 14C68 14 82 28 82 56L72 86H28L18 56Z" fill="#EC4899"/><path d="M30 50C30 34 39 24 50 24C61 24 70 34 70 50C70 64 61 72 50 72C39 72 30 64 30 50Z" fill="#FDE68A"/><circle cx="38" cy="36" r="4" fill="#FBCFE8"/><circle cx="63" cy="38" r="3.5" fill="#FBCFE8"/><circle cx="50" cy="79" r="5" fill="#F9A8D4"/>`;
      } else {
        if (optId === "bow" || optId === "star-clip") vb = "116 20 78 68";
        else if (optId === "headphones") vb = "22 14 196 128";
        else if (optId === "wings") vb = "28 122 184 116";
        else if (NECK_ACCESSORY_IDS.has(optId)) vb = "58 128 124 88";
        inner = optId === "wings" ? `${renderBackAccessorySvg(optId)}${renderHatSvg(optId)}` : renderHatSvg(optId);
      }
    } else if (cat === "glasses") {
      vb = "58 68 124 80";
      inner = renderGlassesSvg(optId);
    } else if (cat === "bag") {
      vb = "0 0 100 100";
      inner = `<path d="M35 28a15 15 0 0 1 30 0" fill="none" stroke="#EA580C" stroke-width="7" stroke-linecap="round"/><rect x="20" y="26" width="60" height="58" rx="18" fill="#3B82F6"/><rect x="30" y="50" width="40" height="24" rx="10" fill="#60A5FA"/><rect x="36" y="36" width="28" height="7" rx="3.5" fill="#FDE047"/>`;
    } else if (cat === "shoes") {
      vb = "0 0 100 100";
      if (optId === "flip-flops") {
        inner = `<rect x="22" y="18" width="24" height="62" rx="12" fill="#38BDF8"/><rect x="54" y="18" width="24" height="62" rx="12" fill="#38BDF8"/><path d="M26 42L34 32L42 42" fill="none" stroke="#F472B6" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M58 42L66 32L74 42" fill="none" stroke="#F472B6" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
      } else {
        inner = `<path d="M12 58C12 46 22 36 36 36H48L58 52H76C84 52 90 58 90 66V72H12V58Z" fill="#EF4444"/><rect x="12" y="65" width="78" height="10" rx="5" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="2"/><path d="M40 42L46 50M50 45L55 51" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>`;
      }
    } else if (cat === "outfit") {
      if (optId === "truongnha-boy") {
        vb = "0 0 100 100";
        inner = `<path d="M24 22L10 34L22 48L28 43V62H72V43L78 48L90 34L76 22L60 18L50 28L40 18Z" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3" stroke-linejoin="round"/><path d="M40 18L50 38L60 18L50 24Z" fill="#EF4444"/><rect x="28" y="62" width="44" height="24" rx="6" fill="#2563EB"/><rect x="28" y="58" width="44" height="8" rx="3" fill="#1E3A8A"/><rect x="44" y="58" width="12" height="8" rx="2" fill="#FACC15"/><circle cx="62" cy="40" r="5" fill="#F59E0B"/>`;
      } else if (optId === "truongnha-girl") {
        vb = "0 0 100 100";
        inner = `<path d="M24 22L10 34L22 48L28 43V60H72V43L78 48L90 34L76 22L60 18L50 28L40 18Z" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3" stroke-linejoin="round"/><path d="M40 18L50 38L60 18L50 24Z" fill="#EF4444"/><path d="M28 58H72L82 86H18Z" fill="#2563EB"/><path d="M36 58L32 86M50 58V86M64 58L68 86" stroke="#1D4ED8" stroke-width="2.5"/><circle cx="62" cy="40" r="5" fill="#F59E0B"/>`;
      } else if (optId === "grad-gown") {
        vb = "42 136 156 88";
        inner = renderOutfitSvg("grad-robe");
      } else if (optId === "cape" || optId === "dress" || optId === "astronaut" || optId === "explorer" || optId === "wizard-robe") {
        vb = "32 132 176 98";
        inner = `${renderBackOutfitSvg(optId)}${renderOutfitSvg(optId)}`;
      } else {
        vb = "42 136 156 88";
        inner = renderOutfitSvg(optId);
      }
    }
    return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
  }

  function renderCustomEyes(spec, expression, interactive) {
    const eyeFill = spec.eyeFill || "#4A2B16";
    const hl = spec.highlightFill || "#FFFFFF";
    const exp = expression || "cute";

    if (spec.single) {
      const { x, y, rxEye, ryEye } = spec;
      const sw = Math.max(2.6, Math.round(rxEye * 0.48 * 10) / 10);
      const hlTag = interactive
        ? (inner) => `<g data-av-layer="eye-hl" data-eye-max-x="${(rxEye * 0.36).toFixed(1)}" data-eye-max-y="${(ryEye * 0.34).toFixed(1)}">${inner}</g>`
        : (inner) => inner;
      switch (exp) {
        case "wink":
        case "happy":
          return `
            <path d="M ${(x - rxEye * 0.9).toFixed(1)} ${(y + 1.5).toFixed(1)} Q ${x.toFixed(1)} ${(y - ryEye * 1.05).toFixed(1)} ${(x + rxEye * 0.9).toFixed(1)} ${(y + 1.5).toFixed(1)}" fill="none" stroke="${eyeFill}" stroke-width="${sw}" stroke-linecap="round"/>
          `;
        case "sleepy":
          return `
            <path d="M ${(x - rxEye * 0.9).toFixed(1)} ${y.toFixed(1)} Q ${x.toFixed(1)} ${(y + ryEye * 0.95).toFixed(1)} ${(x + rxEye * 0.9).toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="${eyeFill}" stroke-width="${sw}" stroke-linecap="round"/>
          `;
        case "cool":
          return `
            <g>
              <ellipse cx="${x}" cy="${(y + 1).toFixed(1)}" rx="${(rxEye * 0.95).toFixed(1)}" ry="${(ryEye * 0.88).toFixed(1)}" fill="${eyeFill}"/>
              ${hlTag(`<circle cx="${(x + rxEye * 0.25).toFixed(1)}" cy="${(y - ryEye * 0.22).toFixed(1)}" r="${(rxEye * 0.28).toFixed(1)}" fill="${hl}"/>`)}
              <path d="M ${(x - rxEye * 1.15).toFixed(1)} ${(y - ryEye * 1.05).toFixed(1)} L ${(x + rxEye * 1.15).toFixed(1)} ${(y - ryEye * 1.3).toFixed(1)}" fill="none" stroke="${eyeFill}" stroke-width="${(sw * 0.85).toFixed(1)}" stroke-linecap="round"/>
            </g>
          `;
        case "curious":
          return `
            <g>
              <ellipse cx="${x}" cy="${y}" rx="${rxEye}" ry="${ryEye}" fill="${eyeFill}"/>
              ${hlTag(`<circle cx="${(x + rxEye * 0.32).toFixed(1)}" cy="${(y - ryEye * 0.32).toFixed(1)}" r="${(rxEye * 0.34).toFixed(1)}" fill="${hl}"/>`)}
              <path d="M ${(x - rxEye * 0.9).toFixed(1)} ${(y - ryEye * 1.4).toFixed(1)} Q ${x.toFixed(1)} ${(y - ryEye * 1.95).toFixed(1)} ${(x + rxEye * 0.9).toFixed(1)} ${(y - ryEye * 1.4).toFixed(1)}" fill="none" stroke="${eyeFill}" stroke-width="${(sw * 0.8).toFixed(1)}" stroke-linecap="round"/>
            </g>
          `;
        case "sparkle":
          return `
            <g>
              <ellipse cx="${x}" cy="${y}" rx="${(rxEye * 1.1).toFixed(1)}" ry="${(ryEye * 1.1).toFixed(1)}" fill="${eyeFill}"/>
              ${hlTag(`
                <circle cx="${(x + rxEye * 0.3).toFixed(1)}" cy="${(y - ryEye * 0.35).toFixed(1)}" r="${(rxEye * 0.38).toFixed(1)}" fill="${hl}"/>
                <circle cx="${(x - rxEye * 0.25).toFixed(1)}" cy="${(y + ryEye * 0.32).toFixed(1)}" r="${(rxEye * 0.19).toFixed(1)}" fill="${hl}"/>
              `)}
            </g>
          `;
        case "cute":
        default:
          return `
            <g>
              <ellipse cx="${x}" cy="${y}" rx="${rxEye}" ry="${ryEye}" fill="${eyeFill}"/>
              ${hlTag(`<circle cx="${(x + rxEye * 0.3).toFixed(1)}" cy="${(y - ryEye * 0.32).toFixed(1)}" r="${(rxEye * 0.32).toFixed(1)}" fill="${hl}"/>`)}
            </g>
          `;
      }
    }

    const { lx, rx, y, rxEye, ryEye, whiteRingR } = spec;
    const sw = Math.max(2.6, Math.round(rxEye * 0.48 * 10) / 10);
    const whiteRings = whiteRingR
      ? `<circle cx="${lx}" cy="${y}" r="${whiteRingR}" fill="#FFFFFF"/><circle cx="${rx}" cy="${y}" r="${whiteRingR}" fill="#FFFFFF"/>`
      : "";
    const hlTag = interactive
      ? (inner) => `<g data-av-layer="eye-hl" data-eye-max-x="${(rxEye * 0.38).toFixed(1)}" data-eye-max-y="${(ryEye * 0.36).toFixed(1)}">${inner}</g>`
      : (inner) => inner;

    let eyesInner = "";
    switch (exp) {
      case "happy":
        eyesInner = `
          <path d="M ${(lx - rxEye * 0.95).toFixed(1)} ${(y + 2).toFixed(1)} Q ${lx} ${(y - ryEye * 1.05).toFixed(1)} ${(lx + rxEye * 0.95).toFixed(1)} ${(y + 2).toFixed(1)}" fill="none" stroke="${eyeFill}" stroke-width="${sw}" stroke-linecap="round"/>
          <path d="M ${(rx - rxEye * 0.95).toFixed(1)} ${(y + 2).toFixed(1)} Q ${rx} ${(y - ryEye * 1.05).toFixed(1)} ${(rx + rxEye * 0.95).toFixed(1)} ${(y + 2).toFixed(1)}" fill="none" stroke="${eyeFill}" stroke-width="${sw}" stroke-linecap="round"/>
        `;
        break;
      case "wink":
        eyesInner = `
          <ellipse cx="${lx}" cy="${y}" rx="${rxEye}" ry="${ryEye}" fill="${eyeFill}"/>
          ${hlTag(`<circle cx="${(lx + rxEye * 0.28).toFixed(1)}" cy="${(y - ryEye * 0.3).toFixed(1)}" r="${(rxEye * 0.32).toFixed(1)}" fill="${hl}"/>`)}
          <path d="M ${(rx - rxEye * 0.95).toFixed(1)} ${(y + 2).toFixed(1)} Q ${rx} ${(y - ryEye * 1.05).toFixed(1)} ${(rx + rxEye * 0.95).toFixed(1)} ${(y + 2).toFixed(1)}" fill="none" stroke="${eyeFill}" stroke-width="${sw}" stroke-linecap="round"/>
        `;
        break;
      case "sparkle":
        eyesInner = `
          <ellipse cx="${lx}" cy="${y}" rx="${(rxEye * 1.08).toFixed(1)}" ry="${(ryEye * 1.1).toFixed(1)}" fill="${eyeFill}"/>
          <ellipse cx="${rx}" cy="${y}" rx="${(rxEye * 1.08).toFixed(1)}" ry="${(ryEye * 1.1).toFixed(1)}" fill="${eyeFill}"/>
          ${hlTag(`
            <circle cx="${(lx + rxEye * 0.3).toFixed(1)}" cy="${(y - ryEye * 0.34).toFixed(1)}" r="${(rxEye * 0.36).toFixed(1)}" fill="${hl}"/>
            <circle cx="${(rx + rxEye * 0.3).toFixed(1)}" cy="${(y - ryEye * 0.34).toFixed(1)}" r="${(rxEye * 0.36).toFixed(1)}" fill="${hl}"/>
            <circle cx="${(lx - rxEye * 0.26).toFixed(1)}" cy="${(y + ryEye * 0.32).toFixed(1)}" r="${(rxEye * 0.18).toFixed(1)}" fill="${hl}"/>
            <circle cx="${(rx - rxEye * 0.26).toFixed(1)}" cy="${(y + ryEye * 0.32).toFixed(1)}" r="${(rxEye * 0.18).toFixed(1)}" fill="${hl}"/>
          `)}
        `;
        break;
      case "curious":
        eyesInner = `
          <ellipse cx="${lx}" cy="${y}" rx="${rxEye}" ry="${ryEye}" fill="${eyeFill}"/>
          <ellipse cx="${rx}" cy="${y}" rx="${rxEye}" ry="${ryEye}" fill="${eyeFill}"/>
          ${hlTag(`
            <circle cx="${(lx + rxEye * 0.28).toFixed(1)}" cy="${(y - ryEye * 0.32).toFixed(1)}" r="${(rxEye * 0.32).toFixed(1)}" fill="${hl}"/>
            <circle cx="${(rx + rxEye * 0.28).toFixed(1)}" cy="${(y - ryEye * 0.32).toFixed(1)}" r="${(rxEye * 0.32).toFixed(1)}" fill="${hl}"/>
          `)}
          <path d="M ${(lx - rxEye * 0.9).toFixed(1)} ${(y - ryEye * 1.38).toFixed(1)} Q ${lx} ${(y - ryEye * 1.95).toFixed(1)} ${(lx + rxEye * 0.9).toFixed(1)} ${(y - ryEye * 1.38).toFixed(1)}" fill="none" stroke="${eyeFill}" stroke-width="${(sw * 0.72).toFixed(1)}" stroke-linecap="round"/>
          <path d="M ${(rx - rxEye * 0.9).toFixed(1)} ${(y - ryEye * 1.38).toFixed(1)} Q ${rx} ${(y - ryEye * 1.95).toFixed(1)} ${(rx + rxEye * 0.9).toFixed(1)} ${(y - ryEye * 1.38).toFixed(1)}" fill="none" stroke="${eyeFill}" stroke-width="${(sw * 0.72).toFixed(1)}" stroke-linecap="round"/>
        `;
        break;
      case "cool":
        eyesInner = `
          <ellipse cx="${lx}" cy="${(y + 0.5).toFixed(1)}" rx="${(rxEye * 0.96).toFixed(1)}" ry="${ryEye}" fill="${eyeFill}"/>
          ${hlTag(`<circle cx="${(lx + rxEye * 0.26).toFixed(1)}" cy="${(y - ryEye * 0.28).toFixed(1)}" r="${(rxEye * 0.28).toFixed(1)}" fill="${hl}"/>`)}
          <path d="M ${(lx - rxEye * 1.1).toFixed(1)} ${(y - ryEye * 1.35).toFixed(1)} L ${(lx + rxEye * 1.05).toFixed(1)} ${(y - ryEye * 1.12).toFixed(1)}" fill="none" stroke="${eyeFill}" stroke-width="${(sw * 0.72).toFixed(1)}" stroke-linecap="round"/>
          <path d="M ${(rx - rxEye * 0.95).toFixed(1)} ${(y + 1.5).toFixed(1)} Q ${rx} ${(y - ryEye * 0.9).toFixed(1)} ${(rx + rxEye * 0.95).toFixed(1)} ${(y + 1.5).toFixed(1)}" fill="none" stroke="${eyeFill}" stroke-width="${sw}" stroke-linecap="round"/>
        `;
        break;
      case "sleepy":
        eyesInner = `
          <path d="M ${(lx - rxEye * 0.92).toFixed(1)} ${(y - 1).toFixed(1)} Q ${lx} ${(y + ryEye * 0.9).toFixed(1)} ${(lx + rxEye * 0.92).toFixed(1)} ${(y - 1).toFixed(1)}" fill="none" stroke="${eyeFill}" stroke-width="${sw}" stroke-linecap="round"/>
          <path d="M ${(rx - rxEye * 0.92).toFixed(1)} ${(y - 1).toFixed(1)} Q ${rx} ${(y + ryEye * 0.9).toFixed(1)} ${(rx + rxEye * 0.92).toFixed(1)} ${(y - 1).toFixed(1)}" fill="none" stroke="${eyeFill}" stroke-width="${sw}" stroke-linecap="round"/>
        `;
        break;
      case "cute":
      default:
        eyesInner = `
          <ellipse cx="${lx}" cy="${y}" rx="${rxEye}" ry="${ryEye}" fill="${eyeFill}"/>
          <ellipse cx="${rx}" cy="${y}" rx="${rxEye}" ry="${ryEye}" fill="${eyeFill}"/>
          ${hlTag(`
            <circle cx="${(lx + rxEye * 0.28).toFixed(1)}" cy="${(y - ryEye * 0.32).toFixed(1)}" r="${(rxEye * 0.31).toFixed(1)}" fill="${hl}"/>
            <circle cx="${(rx + rxEye * 0.28).toFixed(1)}" cy="${(y - ryEye * 0.32).toFixed(1)}" r="${(rxEye * 0.31).toFixed(1)}" fill="${hl}"/>
          `)}
        `;
        break;
    }
    return `<g>${whiteRings}${eyesInner}</g>`;
  }

  function renderCustomMouth(cx, cy, w, expression, strokeCol) {
    const col = strokeCol || "#4A2B16";
    const hw = w * 0.5;
    const sw = Math.max(2.8, Math.round(w * 0.22 * 10) / 10);
    switch (expression) {
      case "happy":
        return `
          <g>
            <path d="M ${(cx - hw * 0.92).toFixed(1)} ${(cy - 2).toFixed(1)} Q ${cx} ${(cy + w * 0.85).toFixed(1)} ${(cx + hw * 0.92).toFixed(1)} ${(cy - 2).toFixed(1)} Z" fill="#962F24"/>
            <ellipse cx="${cx}" cy="${(cy + w * 0.36).toFixed(1)}" rx="${(hw * 0.55).toFixed(1)}" ry="${(w * 0.18).toFixed(1)}" fill="#FB7185"/>
          </g>
        `;
      case "sparkle":
        return `
          <g>
            <path d="M ${(cx - hw * 0.78).toFixed(1)} ${(cy - 1.5).toFixed(1)} Q ${cx} ${(cy + w * 0.72).toFixed(1)} ${(cx + hw * 0.78).toFixed(1)} ${(cy - 1.5).toFixed(1)} Z" fill="#962F24"/>
            <ellipse cx="${cx}" cy="${(cy + w * 0.3).toFixed(1)}" rx="${(hw * 0.45).toFixed(1)}" ry="${(w * 0.15).toFixed(1)}" fill="#FB7185"/>
          </g>
        `;
      case "curious":
        return `
          <g>
            <ellipse cx="${cx}" cy="${(cy + 3).toFixed(1)}" rx="${(w * 0.24).toFixed(1)}" ry="${(w * 0.28).toFixed(1)}" fill="#962F24"/>
            <ellipse cx="${cx}" cy="${(cy + 4.8).toFixed(1)}" rx="${(w * 0.14).toFixed(1)}" ry="${(w * 0.11).toFixed(1)}" fill="#FB7185"/>
          </g>
        `;
      case "cool":
        return `<path d="M ${(cx - hw * 0.7).toFixed(1)} ${(cy + 2).toFixed(1)} Q ${(cx + hw * 0.15).toFixed(1)} ${(cy + w * 0.38).toFixed(1)} ${(cx + hw * 0.85).toFixed(1)} ${(cy - 2).toFixed(1)}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`;
      case "sleepy":
        return `<path d="M ${(cx - hw * 0.58).toFixed(1)} ${(cy + 1).toFixed(1)} Q ${cx} ${(cy + w * 0.32).toFixed(1)} ${(cx + hw * 0.58).toFixed(1)} ${(cy + 1).toFixed(1)}" fill="none" stroke="${col}" stroke-width="${(sw * 0.88).toFixed(1)}" stroke-linecap="round"/>`;
      case "wink":
        return `<path d="M ${(cx - hw * 0.92).toFixed(1)} ${(cy - 1).toFixed(1)} Q ${(cx + hw * 0.05).toFixed(1)} ${(cy + w * 0.58).toFixed(1)} ${(cx + hw * 0.98).toFixed(1)} ${(cy - 3).toFixed(1)}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`;
      case "cute":
      default:
        return `<path d="M ${(cx - hw).toFixed(1)} ${(cy - 1).toFixed(1)} Q ${cx} ${(cy + w * 0.55).toFixed(1)} ${(cx + hw).toFixed(1)} ${(cy - 1).toFixed(1)}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`;
    }
  }

  function renderCustomVectorSpecies(species, col, expression, uid) {
    const exp = expression || "cute";
    switch (species) {
      case "pelican": {
        const main = col.body;
        const wingDark = col.isColored ? col.stripe : col.limbs;
        const face = col.belly;
        const beak = "#FBBF3F";
        const beakShade = "#E49D23";
        const foot = "#F6A115";
        const cheek = col.isColored && col.cheek ? col.cheek : "#F9AFAC";
        const beakMouth =
          exp === "happy" || exp === "curious"
            ? `<path d="M 38 97 Q 68 106 96 86 Q 70 94 38 97 Z" fill="#C25912"/>`
            : "";
        return `
          <g transform="translate(4, -3)">
            <g fill="${foot}">
              <rect x="92" y="190" width="12" height="22" rx="4"/>
              <path d="M 69 214 C 68 208, 86 205, 104 207 C 111 208, 113 216, 105 221 C 99 224, 92 221, 86 225 C 79 228, 76 223, 75 219 C 69 220, 69 217, 69 214 Z"/>
              <rect x="128" y="192" width="12" height="22" rx="4"/>
              <path d="M 114 216 C 114 210, 130 207, 146 210 C 157 212, 163 218, 156 222 C 150 225, 143 221, 138 227 C 132 230, 128 224, 126 221 C 118 222, 114 220, 114 216 Z"/>
            </g>
            <path d="M 118 140 C 158 124, 198 140, 206 158 C 209 166, 201 172, 192 170 C 198 178, 193 189, 178 186 C 166 184, 146 178, 116 168 Z" fill="${wingDark}"/>
            <path d="M 65 76 C 63 48, 84 36, 106 36 C 112 28, 121 19, 125 22 C 128 24, 124 33, 125 34 C 132 31, 138 33, 137 39 C 136 44, 130 45, 128 46 C 141 60, 142 84, 126 100 C 118 108, 120 111, 134 114 C 156 120, 174 140, 166 168 C 158 190, 136 202, 108 202 C 78 202, 62 180, 62 148 C 62 122, 68 96, 65 76 Z" fill="${main}"/>
            <path d="M 67 77 C 67 52, 86 43, 105 44 C 124 45, 133 62, 127 81 C 123 93, 107 98, 102 108 C 96 121, 108 136, 130 148 C 148 158, 152 179, 138 194 C 123 202, 98 200, 82 185 C 68 171, 67 142, 71 116 C 74 100, 67 89, 67 77 Z" fill="${face}"/>
            <path d="M 114 110 C 148 106, 188 124, 195 142 C 198 150, 190 156, 179 154 C 186 164, 178 175, 165 170 C 156 166, 150 158, 146 154 C 151 165, 149 178, 138 180 C 121 182, 101 166, 97 144 C 94 126, 102 112, 114 110 Z" fill="${main}"/>
            <path d="M 34 95 C 30 124, 46 146, 67 146 C 89 146, 104 122, 105 88 C 106 78, 97 70, 86 73 C 62 79, 41 87, 34 95 Z" fill="${beak}"/>
            <path d="M 25 99 C 22 95, 29 88, 44 82 C 62 74, 84 69, 97 73 C 104 75, 106 83, 98 87 C 75 95, 45 103, 25 99 Z" fill="${beak}"/>
            ${beakMouth || `<path d="M 28 97 Q 65 92 98 82" fill="none" stroke="${beakShade}" stroke-width="3" stroke-linecap="round"/>`}
            <ellipse cx="112" cy="83" rx="7.2" ry="4.8" fill="${cheek}"/>
            ${renderCustomEyes({ lx: 81.7, rx: 112.6, y: 74.0, rxEye: 5.0, ryEye: 6.2 }, exp)}
          </g>
        `;
      }
      case "owl": {
        const main = col.body;
        const shade = col.limbs;
        const face = col.belly;
        const beak = "#F9A310";
        const foot = "#F7A310";
        const cheek = col.isColored && col.cheek ? col.cheek : "#F6B1A5";
        const openBeak =
          exp === "happy" || exp === "curious"
            ? `<path d="M 115 113 Q 120 124 125 113 Z" fill="#B45309"/><ellipse cx="120" cy="116.5" rx="3" ry="1.8" fill="#FB7185"/>`
            : "";
        return `
          <g>
            <g fill="${foot}">
              <path d="M 79 214 C 80 203, 108 203, 109 214 C 109 220, 103 223, 99 220 C 97 225, 91 225, 89 220 C 84 222, 79 219, 79 214 Z"/>
              <path d="M 131 214 C 132 203, 160 203, 161 214 C 161 220, 155 223, 151 220 C 149 225, 143 225, 141 220 C 136 222, 131 219, 131 214 Z"/>
            </g>
            <ellipse cx="66" cy="166" rx="18" ry="30" transform="rotate(14 66 166)" fill="${shade}"/>
            <ellipse cx="174" cy="166" rx="18" ry="30" transform="rotate(-14 174 166)" fill="${shade}"/>
            <ellipse cx="120" cy="166" rx="64" ry="49" fill="${main}"/>
            <path d="M 64 134 C 46 150, 44 186, 61 196 C 72 202, 81 188, 78 164 Z" fill="${main}"/>
            <path d="M 176 134 C 194 150, 196 186, 179 196 C 168 202, 159 188, 162 164 Z" fill="${main}"/>
            <ellipse cx="120" cy="98" rx="73" ry="56" fill="${main}"/>
            <ellipse cx="72" cy="57" rx="15" ry="6" transform="rotate(-10 72 57)" fill="${shade}"/>
            <ellipse cx="168" cy="57" rx="15" ry="6" transform="rotate(10 168 57)" fill="${shade}"/>
            <path d="M 55 57 C 46 36, 62 28, 86 44 C 89 48, 77 58, 63 59 Z" fill="${main}"/>
            <path d="M 185 57 C 194 36, 178 28, 154 44 C 151 48, 163 58, 177 59 Z" fill="${main}"/>
            <path d="M 120 75 C 106 54, 65 58, 63 98 C 62 122, 76 136, 91 140 C 78 154, 77 182, 92 202 C 105 213, 135 213, 148 202 C 163 182, 162 154, 149 140 C 164 136, 178 122, 177 98 C 175 58, 134 54, 120 75 Z" fill="${face}"/>
            <ellipse cx="77" cy="113" rx="9.5" ry="6.5" fill="${cheek}"/>
            <ellipse cx="163" cy="113" rx="9.5" ry="6.5" fill="${cheek}"/>
            ${openBeak}
            <path d="M 120 96 C 127 96, 130 105, 126 113 C 123 118, 117 118, 114 113 C 110 105, 113 96, 120 96 Z" fill="${beak}"/>
            ${renderCustomEyes({ lx: 90.7, rx: 149.6, y: 95.7, rxEye: 9.0, ryEye: 10.8 }, exp)}
          </g>
        `;
      }
      case "flamingo": {
        const wingTop = col.isColored ? lightenHex(col.body, 0.24) : "#FBC4C4";
        const wingMid = col.body;
        const accent = col.isColored ? col.stripe : "#D86970";
        const crest = col.isColored ? col.stripe : "#E57A82";
        const face = col.belly;
        const beak = "#F4B333";
        const beakDark = "#DF9B1D";
        const leg = "#784B2F";
        const cheek = col.isColored && col.cheek ? col.cheek : "#F59FA1";
        const headClipId = `avc-${uid}-flam-head`;
        const openBeak =
          exp === "happy" || exp === "curious"
            ? `<path d="M 42 69 Q 66 75 84 62 L 82 59 Z" fill="#C25912"/>`
            : "";
        return `
          <g transform="translate(5, -4)">
            <defs>
              <clipPath id="${headClipId}">
                <ellipse cx="104" cy="54" rx="23" ry="23"/>
              </clipPath>
            </defs>
            <g fill="${leg}">
              <rect x="106" y="160" width="6.5" height="54" rx="3.2"/>
              <path d="M 92 215 C 92 209, 112 208, 117 214 C 118 218, 112 220, 108 217 C 104 221, 98 220, 92 215 Z"/>
              <rect x="122" y="160" width="6.5" height="54" rx="3.2"/>
              <path d="M 114 216 C 114 210, 134 209, 139 215 C 140 219, 134 221, 130 218 C 126 222, 120 221, 114 216 Z"/>
            </g>
            <path d="M 136 120 C 170 120, 198 158, 184 172 C 178 178, 172 172, 170 168 C 174 179, 169 190, 158 186 C 148 182, 128 164, 120 144 Z" fill="${accent}"/>
            <path d="M 81 54 C 81 30, 127 30, 127 54 C 127 72, 110 86, 101 102 C 94 117, 108 122, 125 128 C 144 136, 153 156, 134 166 C 118 172, 91 164, 80 144 C 70 126, 70 106, 78 88 C 84 76, 81 65, 81 54 Z" fill="${face}"/>
            <path d="M 88 73 C 77 92, 72 116, 79 138 C 83 148, 88 154, 92 156 C 85 138, 84 114, 93 92 C 97 82, 101 76, 102 72 Z" fill="${accent}"/>
            <path d="M 79 49 C 86 28, 124 28, 129 49 C 119 42, 97 42, 79 49 Z" fill="${crest}" clip-path="url(#${headClipId})"/>
            <path d="M 110 112 C 144 100, 184 134, 176 154 C 172 162, 164 160, 158 154 C 162 164, 154 172, 143 166 C 134 161, 114 148, 106 130 Z" fill="${wingMid}"/>
            <path d="M 103 102 C 132 90, 166 108, 166 132 C 166 142, 156 146, 148 140 C 150 149, 140 154, 130 146 C 126 143, 122 146, 116 144 C 102 140, 96 116, 103 102 Z" fill="${wingTop}"/>
            <path d="M 85 52 C 78 48, 62 54, 38 66 C 34 68, 35 73, 41 72 C 62 69, 78 65, 86 60 Z" fill="${beak}"/>
            ${openBeak}
            <path d="M 38 71 Q 64 67 86 59" fill="none" stroke="${beakDark}" stroke-width="2.4" stroke-linecap="round"/>
            <ellipse cx="109" cy="65" rx="6.2" ry="4.4" fill="${cheek}"/>
            ${renderCustomEyes({ single: true, x: 100.1, y: 54.7, rxEye: 4.8, ryEye: 5.8 }, exp)}
          </g>
        `;
      }
      case "pig": {
        const main = col.body;
        const earMain = col.isColored ? col.body : "#FBADB2";
        const earFold = col.isColored ? col.limbs : "#E38187";
        const belly = col.isColored ? col.belly : "#FAD7DF";
        const shade = col.isColored ? col.limbs : "#EE9BA3";
        const snout = col.isColored ? col.limbs : "#F7999E";
        const hoof = col.isColored ? col.stripe : "#D46B70";
        const nostril = col.isColored ? col.stripe : "#CB4F53";
        const tailCol = col.isColored ? col.limbs : "#F5A3AC";
        const cheek = col.isColored && col.cheek ? col.cheek : "#F9999E";
        const bodyClipId = `avc-${uid}-pig-body`;
        const armsClipId = `avc-${uid}-pig-arms`;
        const bodyPath =
          "M 84 134 H 156 C 166 156, 166 184, 155 198 L 154 212 C 153 219, 128 219, 127 212 L 126 203 Q 120 201 114 203 L 113 212 C 112 219, 87 219, 86 212 L 85 198 C 74 184, 74 156, 84 134 Z";
        const leftArmPath =
          "M 85 138 C 68 148, 59 170, 65 182 C 70 189, 82 185, 86 172 Z";
        const rightArmPath =
          "M 155 138 C 172 148, 181 170, 175 182 C 170 189, 158 185, 154 172 Z";
        return `
          <g>
            <defs>
              <clipPath id="${bodyClipId}">
                <path d="${bodyPath}"/>
              </clipPath>
              <clipPath id="${armsClipId}">
                <path d="${leftArmPath}"/>
                <path d="${rightArmPath}"/>
              </clipPath>
            </defs>
            <path d="M 158 197 C 174 202, 184 192, 179 183 C 175 177, 167 183, 172 188 C 175 191, 181 190, 183 185" fill="none" stroke="${tailCol}" stroke-width="5.2" stroke-linecap="round"/>
            <g>
              <path d="${leftArmPath}" fill="${main}"/>
              <path d="${rightArmPath}" fill="${main}"/>
              <g clip-path="url(#${armsClipId})">
                <ellipse cx="73" cy="180" rx="14" ry="11" fill="${hoof}"/>
                <ellipse cx="167" cy="180" rx="14" ry="11" fill="${hoof}"/>
              </g>
            </g>
            <g clip-path="url(#${bodyClipId})">
              <rect x="70" y="130" width="100" height="94" fill="${main}"/>
              <ellipse cx="120" cy="176" rx="29" ry="25" fill="${belly}"/>
              <path d="M 74 134 Q 120 150 166 134 V 142 Q 120 156 74 142 Z" fill="${shade}" opacity="0.58"/>
              <rect x="78" y="203" width="39" height="20" rx="6" fill="${hoof}"/>
              <rect x="123" y="203" width="39" height="20" rx="6" fill="${hoof}"/>
            </g>
            <ellipse cx="120" cy="84" rx="67" ry="51" fill="${main}"/>
            <path d="M 88 41 C 74 24, 52 34, 37 53 C 33 59, 40 79, 52 79 C 66 79, 78 56, 88 41 Z" fill="${earMain}"/>
            <path d="M 81 43 C 71 35, 58 51, 53 75 C 61 76, 73 57, 81 43 Z" fill="${earFold}" opacity="0.82"/>
            <path d="M 152 41 C 166 24, 188 34, 203 53 C 207 59, 200 79, 188 79 C 174 79, 162 56, 152 41 Z" fill="${earMain}"/>
            <path d="M 159 43 C 169 35, 182 51, 187 75 C 179 76, 167 57, 159 43 Z" fill="${earFold}" opacity="0.82"/>
            <ellipse cx="75" cy="97" rx="11" ry="6.5" fill="${cheek}"/>
            <ellipse cx="165" cy="97" rx="11" ry="6.5" fill="${cheek}"/>
            <ellipse cx="120" cy="95" rx="22" ry="15" fill="${snout}"/>
            <ellipse cx="111.5" cy="95" rx="3.8" ry="5.2" fill="${nostril}"/>
            <ellipse cx="128.5" cy="95" rx="3.8" ry="5.2" fill="${nostril}"/>
            ${renderCustomMouth(120.4, 112.0, 18, exp, "#4A2B16")}
            ${renderCustomEyes({ lx: 91.6, rx: 149.2, y: 82.2, rxEye: 7.6, ryEye: 8.8 }, exp)}
          </g>
        `;
      }
      case "bee": {
        const main = col.body;
        const stripeCol = col.isColored ? darkenHex(col.stripe, 0.25) : "#6F4528";
        const wingEdge = "#C2D0E4";
        const wingFill = "#DDE6F2";
        const cheek = col.isColored && col.cheek ? col.cheek : "#F2A37B";
        const bodyClipId = `avc-${uid}-bee-body`;
        return `
          <g transform="translate(-5, -3)">
            <defs>
              <clipPath id="${bodyClipId}">
                <ellipse cx="120" cy="167" rx="46" ry="46"/>
              </clipPath>
            </defs>
            <path d="M 82 126 C 48 86, 20 100, 22 124 C 24 146, 50 156, 80 150 Z" fill="${wingEdge}"/>
            <path d="M 79 128 C 52 96, 30 106, 31 124 C 33 140, 54 148, 78 144 Z" fill="${wingFill}"/>
            <path d="M 82 148 C 46 146, 30 162, 34 177 C 38 191, 60 194, 82 178 Z" fill="${wingEdge}"/>
            <path d="M 80 154 C 53 153, 40 164, 43 175 C 46 184, 62 186, 80 174 Z" fill="${wingFill}"/>
            <path d="M 158 126 C 192 86, 220 100, 218 124 C 216 146, 190 156, 160 150 Z" fill="${wingEdge}"/>
            <path d="M 161 128 C 188 96, 210 106, 209 124 C 207 140, 186 148, 162 144 Z" fill="${wingFill}"/>
            <path d="M 158 148 C 194 146, 210 162, 206 177 C 202 191, 180 194, 158 178 Z" fill="${wingEdge}"/>
            <path d="M 160 154 C 187 153, 200 164, 197 175 C 194 184, 178 186, 160 174 Z" fill="${wingFill}"/>
            <path d="M 106 78 Q 100 54 80 46" fill="none" stroke="${stripeCol}" stroke-width="8" stroke-linecap="round"/>
            <path d="M 134 78 Q 140 54 160 46" fill="none" stroke="${stripeCol}" stroke-width="8" stroke-linecap="round"/>
            <circle cx="78" cy="45" r="12.5" fill="${main}"/>
            <circle cx="162" cy="45" r="12.5" fill="${main}"/>
            <g clip-path="url(#${bodyClipId})">
              <ellipse cx="120" cy="167" rx="46" ry="46" fill="${main}"/>
              <path d="M 70 144 Q 120 160 170 144 L 170 162 Q 120 178 70 162 Z" fill="${stripeCol}"/>
              <path d="M 70 176 Q 120 192 170 176 L 170 195 Q 120 211 70 195 Z" fill="${stripeCol}"/>
            </g>
            <ellipse cx="120" cy="113" rx="55" ry="43" fill="${main}"/>
            <ellipse cx="79" cy="125" rx="10" ry="6.4" fill="${cheek}"/>
            <ellipse cx="161" cy="125" rx="10" ry="6.4" fill="${cheek}"/>
            ${renderCustomMouth(120, 122.8, 18, exp, "#4A2B16")}
            ${renderCustomEyes({ lx: 96.1, rx: 144.5, y: 111.3, rxEye: 7.1, ryEye: 8.1 }, exp)}
          </g>
        `;
      }
      case "turtle": {
        const skin = col.body;
        const skinShade = col.limbs;
        const belly = col.belly;
        const cheek = col.isColored && col.cheek ? col.cheek : "#F6AAA2";
        const isWarmBody = col.isColored && (col.body === "#FAA01E" || col.body === "#E38942");
        const shell = isWarmBody ? "#55C9A8" : "#FAC043";
        const shellBand = isWarmBody ? "#2F9E7D" : "#D5991E";
        const shellClipId = `avc-${uid}-turtle-shell`;
        return `
          <g transform="translate(0, -21)">
            <defs>
              <clipPath id="${shellClipId}">
                <path d="M 86 98 C 110 66, 168 68, 194 106 C 208 126, 224 140, 216 156 C 204 176, 134 182, 82 162 Z"/>
              </clipPath>
            </defs>
            <circle cx="47" cy="144" r="11" fill="${shellBand}"/>
            <path d="M 64 152 Q 124 198 186 164 L 176 184 Q 120 206 58 172 Z" fill="${belly}"/>
            <path d="M 48 138 L 96 142 L 96 172 Q 68 176 48 158 Z" fill="${skin}"/>
            <g>
              <path d="M 44 152 C 32 168, 28 192, 34 204 C 44 214, 66 212, 74 200 C 78 188, 72 166, 62 154 Z" fill="${skin}"/>
              <path d="M 44 152 L 62 154 Q 68 164 68 170 Q 52 162 44 152 Z" fill="${skinShade}" opacity="0.55"/>
              <path d="M 38 206 C 38 197, 48 197, 49 206 Z" fill="${belly}"/>
              <path d="M 53 206 C 53 197, 63 197, 64 206 Z" fill="${belly}"/>
            </g>
            <g>
              <path d="M 98 164 C 90 180, 86 202, 92 214 C 102 222, 126 222, 134 210 C 138 196, 130 174, 118 164 Z" fill="${skin}"/>
              <path d="M 98 164 L 118 164 L 124 176 Q 108 170 98 164 Z" fill="${skinShade}" opacity="0.55"/>
              <path d="M 98 214 C 98 204, 108 204, 109 214 Z" fill="${belly}"/>
              <path d="M 114 214 C 114 204, 124 204, 125 214 Z" fill="${belly}"/>
            </g>
            <g>
              <path d="M 168 158 C 162 174, 158 194, 164 206 C 174 214, 196 214, 204 202 C 208 190, 202 170, 192 158 Z" fill="${skin}"/>
              <path d="M 168 158 L 192 158 L 196 170 Q 180 164 168 158 Z" fill="${skinShade}" opacity="0.55"/>
              <path d="M 170 206 C 170 197, 180 197, 181 206 Z" fill="${belly}"/>
              <path d="M 185 206 C 185 197, 195 197, 196 206 Z" fill="${belly}"/>
            </g>
            <g clip-path="url(#${shellClipId})">
              <rect x="74" y="64" width="154" height="122" fill="${shell}"/>
              <path d="M 84 102 Q 144 126 200 98 L 206 107 Q 146 135 82 111 Z" fill="${shellBand}"/>
              <path d="M 76 136 Q 146 168 218 128 L 222 138 Q 148 178 74 145 Z" fill="${shellBand}"/>
            </g>
            <ellipse cx="64" cy="112" rx="45" ry="42" fill="${skin}"/>
            <ellipse cx="34" cy="121" rx="8.5" ry="5.8" fill="${cheek}"/>
            <ellipse cx="94" cy="121" rx="8.5" ry="5.8" fill="${cheek}"/>
            ${renderCustomMouth(62.9, 122.0, 16, exp, "#4A2B16")}
            ${renderCustomEyes({ lx: 44.4, rx: 82.8, y: 110.5, rxEye: 6.1, ryEye: 7.4 }, exp)}
          </g>
        `;
      }
      case "squirrel": {
        const main = col.body;
        const halo = col.limbs;
        const earInner = col.isColored ? col.belly : "#D5D4D8";
        const cheek = col.isColored && col.cheek ? col.cheek : "#F9B3B0";
        return `
          <g transform="translate(-8, -10)">
            <ellipse cx="75" cy="54" rx="22" ry="30" transform="rotate(-14 75 54)" fill="${halo}"/>
            <ellipse cx="76" cy="57" rx="13" ry="19" transform="rotate(-14 76 57)" fill="${earInner}"/>
            <ellipse cx="129" cy="56" rx="22" ry="29" transform="rotate(16 129 56)" fill="${halo}"/>
            <ellipse cx="128" cy="59" rx="13" ry="18" transform="rotate(16 128 59)" fill="${earInner}"/>
            <path d="M 122 126 C 148 92, 194 94, 206 134 C 216 166, 196 190, 174 188 C 166 212, 136 222, 118 214 Z" fill="${halo}"/>
            <path d="M 136 126 C 156 104, 190 108, 199 138 C 206 164, 190 183, 173 179 C 168 178, 165 170, 169 162 C 174 152, 165 144, 158 152 C 151 160, 158 176, 165 182 C 156 202, 134 210, 124 202 Z" fill="${main}"/>
            <ellipse cx="80" cy="210" rx="22" ry="13" fill="${halo}"/>
            <ellipse cx="125" cy="210" rx="22" ry="13" fill="${halo}"/>
            <ellipse cx="103" cy="178" rx="46" ry="39" fill="${halo}"/>
            <path d="M 103 60 C 85 60, 57 73, 51 100 C 38 105, 34 121, 43 131 C 39 142, 53 155, 71 157 C 85 159, 121 159, 135 157 C 153 155, 167 142, 163 131 C 172 121, 168 105, 155 100 C 149 73, 121 60, 103 60 Z" fill="${halo}"/>
            <ellipse cx="80" cy="210" rx="17.5" ry="9.5" fill="${main}"/>
            <ellipse cx="125" cy="210" rx="17.5" ry="9.5" fill="${main}"/>
            <ellipse cx="103" cy="177" rx="40.5" ry="34.5" fill="${main}"/>
            <path d="M 103 65 C 88 65, 62 76, 56 102 C 44 106, 40 120, 48 128 C 44 137, 56 149, 72 151 C 84 153, 122 153, 134 151 C 150 149, 162 137, 158 128 C 166 120, 162 106, 150 102 C 144 76, 118 65, 103 65 Z" fill="${main}"/>
            <polygon points="82,70 86,57 94,68" fill="${main}"/>
            <polygon points="112,68 120,57 124,70" fill="${main}"/>
            <path d="M 76 164 C 92 168, 98 182, 86 190 C 74 196, 63 184, 65 170 Z" fill="${halo}" opacity="0.8"/>
            <path d="M 76 162 C 90 166, 95 179, 85 186 C 75 191, 66 180, 68 168 Z" fill="${main}"/>
            <path d="M 130 164 C 114 168, 108 182, 120 190 C 132 196, 143 184, 141 170 Z" fill="${halo}" opacity="0.8"/>
            <path d="M 130 162 C 116 166, 111 179, 121 186 C 131 191, 140 180, 138 168 Z" fill="${main}"/>
            <ellipse cx="62" cy="124" rx="9" ry="5.8" fill="${cheek}"/>
            <ellipse cx="144" cy="124" rx="9" ry="5.8" fill="${cheek}"/>
            <ellipse cx="102.5" cy="117.5" rx="5.2" ry="3.5" fill="#4A2B16"/>
            ${renderCustomMouth(102.5, 126.2, 17, exp, "#4A2B16")}
            ${renderCustomEyes({ lx: 77.4, rx: 129.3, y: 109.3, rxEye: 7.8, ryEye: 9.0 }, exp)}
          </g>
        `;
      }
      case "frog": {
        const main = col.body;
        const shade = col.limbs;
        const chinShadow = col.isColored ? col.stripe : "#429318";
        const belly = col.belly;
        const cheek = col.isColored && col.cheek ? col.cheek : "#FABCB7";
        const webLight = lightenHex(col.belly, 0.08);
        return `
          <g>
            <ellipse cx="66" cy="176" rx="25" ry="29" transform="rotate(-24 66 176)" fill="${main}"/>
            <ellipse cx="66" cy="184" rx="15" ry="21" transform="rotate(-24 66 184)" fill="${shade}" opacity="0.55"/>
            <ellipse cx="174" cy="176" rx="25" ry="29" transform="rotate(24 174 176)" fill="${main}"/>
            <ellipse cx="174" cy="184" rx="15" ry="21" transform="rotate(24 174 184)" fill="${shade}" opacity="0.55"/>
            <g>
              <path d="M 46 213 C 46 203, 74 203, 76 213 C 77 219, 71 221, 67 218 C 64 223, 58 223, 55 218 C 51 221, 46 219, 46 213 Z" fill="${main}"/>
              <polygon points="56,208 51,216 55,216" fill="${webLight}"/>
              <polygon points="64,208 61,217 65,217" fill="${webLight}"/>
              <path d="M 164 213 C 166 203, 194 203, 194 213 C 194 219, 189 221, 185 218 C 182 223, 176 223, 173 218 C 169 221, 163 219, 164 213 Z" fill="${main}"/>
              <polygon points="176,208 175,217 179,217" fill="${webLight}"/>
              <polygon points="184,208 185,216 189,216" fill="${webLight}"/>
            </g>
            <ellipse cx="120" cy="170" rx="52" ry="44" fill="${main}"/>
            <ellipse cx="120" cy="175" rx="35" ry="37" fill="${belly}"/>
            <path d="M 74 142 L 88 148 L 98 206 L 80 207 Z" fill="${main}"/>
            <path d="M 166 142 L 152 148 L 142 206 L 160 207 Z" fill="${main}"/>
            <g>
              <path d="M 76 215 C 76 205, 102 205, 104 215 C 105 221, 99 223, 95 220 C 92 224, 86 224, 83 220 C 79 223, 76 220, 76 215 Z" fill="${main}"/>
              <polygon points="85,209 81,217 85,217" fill="${webLight}"/>
              <polygon points="94,209 92,218 96,218" fill="${webLight}"/>
              <path d="M 136 215 C 138 205, 164 205, 164 215 C 164 220, 161 223, 157 220 C 154 224, 148 224, 145 220 C 141 223, 135 221, 136 215 Z" fill="${main}"/>
              <polygon points="146,209 144,218 148,218" fill="${webLight}"/>
              <polygon points="155,209 155,217 159,217" fill="${webLight}"/>
            </g>
            <path d="M 68 118 Q 120 144 172 118 L 166 132 Q 120 152 74 132 Z" fill="${chinShadow}" opacity="0.88"/>
            <ellipse cx="120" cy="94" rx="68" ry="40" fill="${main}"/>
            <circle cx="83.7" cy="58.6" r="26.5" fill="${main}"/>
            <circle cx="156.0" cy="58.6" r="26.5" fill="${main}"/>
            <ellipse cx="68" cy="90" rx="11.5" ry="7.6" fill="${cheek}"/>
            <ellipse cx="172" cy="90" rx="11.5" ry="7.6" fill="${cheek}"/>
            ${renderCustomMouth(119.8, 88.8, 26, exp, "#4A2B16")}
            ${renderCustomEyes({ lx: 83.7, rx: 156.0, y: 58.6, rxEye: 12.2, ryEye: 13.0, whiteRingR: 18.8 }, exp)}
          </g>
        `;
      }
      case "lion": {
        const main = col.body;
        const maneCol = col.isColored ? col.stripe : "#EE7C1D";
        const maneShade = col.isColored ? darkenHex(col.stripe, 0.12) : "#D66614";
        const belly = col.belly;
        const pawLine = col.isColored ? col.stripe : "#C77D16";
        const noseCol = "#87400B";
        const cheek = col.isColored && col.cheek ? col.cheek : "#F9A782";
        return `
          <g>
            <g fill="${maneShade}">
              <circle cx="120" cy="48" r="24"/>
              <circle cx="91" cy="54" r="23"/>
              <circle cx="149" cy="54" r="23"/>
              <circle cx="67" cy="76" r="23"/>
              <circle cx="173" cy="76" r="23"/>
              <circle cx="62" cy="105" r="24"/>
              <circle cx="178" cy="105" r="24"/>
              <circle cx="76" cy="133" r="23"/>
              <circle cx="164" cy="133" r="23"/>
              <circle cx="102" cy="144" r="21"/>
              <circle cx="138" cy="144" r="21"/>
              <circle cx="120" cy="142" r="21"/>
            </g>
            <g fill="${maneCol}" transform="translate(0, -3)">
              <circle cx="120" cy="46" r="23"/>
              <circle cx="91" cy="52" r="22"/>
              <circle cx="149" cy="52" r="22"/>
              <circle cx="67" cy="74" r="22"/>
              <circle cx="173" cy="74" r="22"/>
              <circle cx="62" cy="102" r="23"/>
              <circle cx="178" cy="102" r="23"/>
              <circle cx="76" cy="129" r="22"/>
              <circle cx="164" cy="129" r="22"/>
              <circle cx="102" cy="140" r="20"/>
              <circle cx="138" cy="140" r="20"/>
              <circle cx="120" cy="138" r="20"/>
            </g>
            <path d="M 88 152 C 74 158, 66 174, 70 185 C 74 192, 85 190, 90 180 Z" fill="${main}"/>
            <path d="M 152 152 C 166 158, 174 174, 170 185 C 166 192, 155 190, 150 180 Z" fill="${main}"/>
            <path d="M 76 184 V 188 M 82 183 V 187 M 158 183 V 187 M 164 184 V 188" stroke="${pawLine}" stroke-width="1.8" stroke-linecap="round"/>
            <path d="M 86 148 H 154 C 163 166, 162 195, 150 207 L 150 215 C 150 220, 126 220, 126 215 L 126 210 H 114 L 114 215 C 114 220, 90 220, 90 215 L 90 207 C 78 195, 77 166, 86 148 Z" fill="${main}"/>
            <ellipse cx="120" cy="180" rx="29" ry="24" fill="${belly}"/>
            <ellipse cx="101" cy="213" rx="15" ry="9" fill="${main}"/>
            <ellipse cx="139" cy="213" rx="15" ry="9" fill="${main}"/>
            <path d="M 96 214 V 220 M 106 214 V 220 M 134 214 V 220 M 144 214 V 220" stroke="${pawLine}" stroke-width="1.8" stroke-linecap="round"/>
            <circle cx="84" cy="56" r="14" fill="${main}"/>
            <circle cx="84" cy="57" r="8.2" fill="${belly}"/>
            <circle cx="156" cy="56" r="14" fill="${main}"/>
            <circle cx="156" cy="57" r="8.2" fill="${belly}"/>
            <path d="M 120 56 C 110 47, 70 50, 68 92 C 68 122, 90 139, 120 139 C 150 139, 172 122, 172 92 C 170 50, 130 47, 120 56 Z" fill="${main}"/>
            <ellipse cx="77" cy="107" rx="10.5" ry="6.8" fill="${cheek}"/>
            <ellipse cx="163" cy="107" rx="10.5" ry="6.8" fill="${cheek}"/>
            <ellipse cx="120" cy="107" rx="22" ry="17" fill="${belly}"/>
            <path d="M 113 96 Q 120 93 127 96 Q 125 103 120 103 Q 115 103 113 96 Z" fill="${noseCol}"/>
            <path d="M 120 103 V 110" stroke="${noseCol}" stroke-width="2.4" stroke-linecap="round"/>
            ${renderCustomMouth(120, 111, 17, exp, "#7A3B10")}
            ${renderCustomEyes({ lx: 97.3, rx: 142.8, y: 94.2, rxEye: 7.9, ryEye: 9.1 }, exp)}
          </g>
        `;
      }
      case "dino": {
        const main = col.body;
        const plate = col.isColored ? col.stripe : col.limbs;
        const shade = col.limbs;
        const belly = col.belly;
        const cheek = col.isColored && col.cheek ? col.cheek : "#F9A3A0";
        return `
          <g>
            <g fill="${plate}">
              <circle cx="177" cy="154" r="9.5"/>
              <circle cx="189" cy="142" r="8"/>
              <circle cx="134" cy="53" r="10.5"/>
              <circle cx="151" cy="65" r="10"/>
              <circle cx="160" cy="84" r="10"/>
              <circle cx="160" cy="106" r="10"/>
              <circle cx="155" cy="129" r="9.5"/>
            </g>
            <path d="M 136 164 C 164 166, 184 156, 196 138 C 202 158, 190 186, 166 198 L 136 198 Z" fill="${main}"/>
            <path d="M 78 144 C 63 152, 57 170, 63 179 C 68 186, 78 183, 83 172 Z" fill="${main}"/>
            <path d="M 142 144 C 157 152, 163 170, 157 179 C 152 186, 142 183, 137 172 Z" fill="${main}"/>
            <circle cx="68" cy="174" r="8.5" fill="${belly}"/>
            <circle cx="152" cy="174" r="8.5" fill="${belly}"/>
            <path d="M 79 138 H 141 C 150 158, 149 188, 138 201 L 137 213 C 136 220, 114 220, 113 213 L 113 205 H 107 L 107 213 C 106 220, 84 220, 83 213 L 82 201 C 71 188, 70 158, 79 138 Z" fill="${main}"/>
            <ellipse cx="110" cy="177" rx="26" ry="23" fill="${belly}"/>
            <path d="M 76 139 Q 110 154 144 139 V 147 Q 110 160 76 147 Z" fill="${shade}" opacity="0.45"/>
            <ellipse cx="110" cy="96" rx="54" ry="46" fill="${main}"/>
            <ellipse cx="75" cy="108" rx="9.5" ry="6" fill="${cheek}"/>
            <ellipse cx="145" cy="108" rx="9.5" ry="6" fill="${cheek}"/>
            <ellipse cx="108.8" cy="103" rx="5.2" ry="3.5" fill="#4A2511"/>
            ${renderCustomMouth(108.8, 114, 17, exp, "#E0485A")}
            ${renderCustomEyes({ lx: 89.2, rx: 128.5, y: 96.5, rxEye: 6.8, ryEye: 7.5 }, exp)}
          </g>
        `;
      }
      case "fox": {
        const main = col.body;
        const shade = col.limbs;
        const belly = col.belly;
        const cheek = col.isColored && col.cheek ? col.cheek : "#F9A3A0";
        const tailClipId = `avc-${uid}-fox-tail`;
        const headClipId = `avc-${uid}-fox-head`;
        const tailPath =
          "M 140 184 C 166 190, 198 176, 202 146 C 204 128, 194 114, 182 114 C 166 114, 152 134, 146 158 Z";
        const headPath =
          "M 112 50 C 82 50, 58 66, 56 89 C 47 93, 45 103, 52 111 C 48 119, 58 131, 74 136 C 88 140, 136 140, 150 136 C 166 131, 176 119, 172 111 C 179 103, 177 93, 168 89 C 166 66, 142 50, 112 50 Z";
        return `
          <g>
            <defs>
              <clipPath id="${tailClipId}">
                <path d="${tailPath}"/>
              </clipPath>
              <clipPath id="${headClipId}">
                <path d="${headPath}"/>
              </clipPath>
            </defs>
            <g clip-path="url(#${tailClipId})">
              <rect x="136" y="110" width="72" height="86" fill="${main}"/>
              <path d="M 164 136 C 174 128, 186 134, 191 124 C 198 122, 208 134, 208 150 L 174 150 Z" fill="${belly}"/>
            </g>
            <path d="M 80 142 C 65 150, 59 168, 65 177 C 70 184, 80 181, 85 170 Z" fill="${main}"/>
            <path d="M 144 142 C 159 150, 165 168, 159 177 C 154 184, 144 181, 139 170 Z" fill="${main}"/>
            <circle cx="70" cy="171" r="8.2" fill="${belly}"/>
            <circle cx="154" cy="171" r="8.2" fill="${belly}"/>
            <path d="M 81 136 H 143 C 152 156, 151 188, 140 201 L 139 213 C 138 220, 116 220, 115 213 L 115 205 H 109 L 109 213 C 108 220, 86 220, 85 213 L 84 201 C 73 188, 72 156, 81 136 Z" fill="${main}"/>
            <ellipse cx="112" cy="176" rx="25" ry="23" fill="${belly}"/>
            <path d="M 78 137 Q 112 152 146 137 V 145 Q 112 158 78 145 Z" fill="${shade}" opacity="0.4"/>
            <path d="M 62 82 C 58 54, 66 30, 80 26 C 91 23, 102 42, 106 62 Z" fill="${main}"/>
            <path d="M 69 75 C 67 57, 72 41, 81 38 C 88 37, 95 48, 99 61 Z" fill="${belly}"/>
            <path d="M 162 82 C 166 54, 158 30, 144 26 C 133 23, 122 42, 118 62 Z" fill="${main}"/>
            <path d="M 155 75 C 157 57, 152 41, 143 38 C 136 37, 129 48, 125 61 Z" fill="${belly}"/>
            <path d="${headPath}" fill="${main}"/>
            <g clip-path="url(#${headClipId})">
              <path d="M 44 103 C 62 93, 81 95, 92 106 Q 103 114, 112 108 Q 121 114, 132 106 C 143 95, 162 93, 180 103 L 180 144 L 44 144 Z" fill="${belly}"/>
            </g>
            <ellipse cx="78" cy="112" rx="9.5" ry="6" fill="${cheek}"/>
            <ellipse cx="146" cy="112" rx="9.5" ry="6" fill="${cheek}"/>
            <ellipse cx="112" cy="107" rx="5.2" ry="3.5" fill="#4A2B16"/>
            ${renderCustomMouth(112, 118, 17, exp, "#4A2B16")}
            ${renderCustomEyes({ lx: 92.5, rx: 130.5, y: 102.5, rxEye: 6.8, ryEye: 7.4 }, exp)}
          </g>
        `;
      }
      default:
        return "";
    }
  }

  function getColoredPngHref(species, colorId) {
    return `./assets/illustrations/avatars-color/${species}-${colorId}.png?v=5`;
  }

  const CUSTOM_PNG_SPECIES = {
    lion: {
      href: "./assets/illustrations/avatar-lion.png?v=1",
      x: 24.1,
      y: 15.2,
      width: 193.3,
      height: 214.4,
      eyeMask: { lx: 97.3, rx: 142.8, y: 94.2, rxMask: 9.8, ryMask: 10.6, fill: "#FBCA4D", role: "body" },
      eyeSpec: { lx: 97.3, rx: 142.8, y: 94.2, rxEye: 7.9, ryEye: 9.1 },
      mouthMask: { cx: 120.3, cy: 112.6, rx: 14.2, ry: 6.2, fill: "#F9E9D4", role: "belly" },
      mouthSpec: { cx: 120.3, cy: 111.0, w: 17, col: "#7A3B10" }
    },
    pelican: {
      href: "./assets/illustrations/avatar-pelican.png?v=2",
      x: 18.8,
      y: 15.2,
      width: 217.1,
      height: 217.1,
      eyeMask: { lx: 85.7, rx: 116.6, y: 71.0, rxMask: 6.6, ryMask: 8.2, fill: "#F3E6E2", role: "belly" },
      eyeSpec: { lx: 85.7, rx: 116.6, y: 71.0, rxEye: 5.0, ryEye: 6.2 },
      beakOpenHtml: `<path d="M 42 96 Q 72 105 98 85 Q 74 93 42 96 Z" fill="#C25912"/>`
    },
    owl: {
      href: "./assets/illustrations/avatar-owl.png?v=2",
      x: 8.7,
      y: 7.5,
      width: 222.6,
      height: 222.6,
      eyeMask: { lx: 90.7, rx: 149.6, y: 95.7, rxMask: 10.8, ryMask: 12.6, fill: "#F7E3CC", role: "belly" },
      eyeSpec: { lx: 90.7, rx: 149.6, y: 95.7, rxEye: 9.0, ryEye: 10.8 },
      beakOpenHtml: `<path d="M 115 113 Q 120 124 125 113 Z" fill="#B45309"/><ellipse cx="120" cy="116.5" rx="3" ry="1.8" fill="#FB7185"/>`
    },
    flamingo: {
      href: "./assets/illustrations/avatar-flamingo.png?v=2",
      x: 15.4,
      y: 14.7,
      width: 217.6,
      height: 217.1,
      eyeMask: { single: true, x: 105.1, y: 50.7, rxMask: 6.0, ryMask: 7.2, fill: "#F3D8D0", role: "belly" },
      eyeSpec: { single: true, x: 105.1, y: 50.7, rxEye: 4.7, ryEye: 5.8 },
      beakOpenHtml: `<path d="M 46 65 Q 69 71 87 58 L 85 55 Z" fill="#C25912"/>`
    },
    pig: {
      href: "./assets/illustrations/avatar-pig.png?v=2",
      x: -2.6,
      y: -25.2,
      width: 247.0,
      height: 308.8,
      eyeMask: { lx: 91.6, rx: 149.2, y: 82.2, rxMask: 9.2, ryMask: 10.4, fill: "#F9BFC5", role: "body" },
      eyeSpec: { lx: 91.6, rx: 149.2, y: 82.2, rxEye: 7.6, ryEye: 8.8 },
      mouthMask: { cx: 120.4, cy: 112.8, rx: 12.5, ry: 5.6, fill: "#F9BFC5", role: "body" },
      mouthSpec: { cx: 120.4, cy: 112.0, w: 18, col: "#4A2B16" }
    },
    bee: {
      href: "./assets/illustrations/avatar-bee.png?v=2",
      x: 4.7,
      y: 5.6,
      width: 233.8,
      height: 233.3,
      eyeMask: { lx: 91.1, rx: 139.5, y: 108.3, rxMask: 8.6, ryMask: 9.6, fill: "#FBC141", role: "body" },
      eyeSpec: { lx: 91.1, rx: 139.5, y: 108.3, rxEye: 7.1, ryEye: 8.1 },
      mouthMask: { cx: 115.0, cy: 121.2, rx: 14.8, ry: 7.8, fill: "#FBC141", role: "body" },
      mouthSpec: { cx: 115.0, cy: 119.8, w: 18, col: "#4A2B16" }
    },
    turtle: {
      href: "./assets/illustrations/avatar-turtle.png?v=2",
      x: 16.6,
      y: -0.6,
      width: 218.2,
      height: 218.2,
      eyeMask: { lx: 44.4, rx: 82.8, y: 89.5, rxMask: 7.8, ryMask: 9.0, fill: "#C1C87B", role: "body" },
      eyeSpec: { lx: 44.4, rx: 82.8, y: 89.5, rxEye: 6.1, ryEye: 7.4 },
      mouthMask: { cx: 62.9, cy: 101.9, rx: 11.4, ry: 5.8, fill: "#C1C87B", role: "body" },
      mouthSpec: { cx: 62.9, cy: 101.0, w: 16, col: "#4A2B16" }
    },
    squirrel: {
      href: "./assets/illustrations/avatar-squirrel.png?v=2",
      x: 16.5,
      y: 1.3,
      width: 212.6,
      height: 236.7,
      eyeMask: { lx: 69.4, rx: 121.3, y: 99.3, rxMask: 9.4, ryMask: 10.6, fill: "#FAF9F8", role: "body" },
      eyeSpec: { lx: 69.4, rx: 121.3, y: 99.3, rxEye: 7.8, ryEye: 9.0 },
      mouthMask: { cx: 94.1, cy: 117.2, rx: 12.6, ry: 5.8, fill: "#FAF9F8", role: "body" },
      mouthSpec: { cx: 94.1, cy: 116.2, w: 18, col: "#4A2B16" }
    },
    frog: {
      href: "./assets/illustrations/avatar-frog.png?v=3",
      x: -36.4,
      y: -27.8,
      width: 315.3,
      height: 287.9,
      eyeMask: { lx: 84.4, rx: 154.4, y: 61.8, rxMask: 17.5, ryMask: 18.2, fill: "#FFFFFF", role: "white" },
      eyeSpec: { lx: 84.4, rx: 154.4, y: 61.8, rxEye: 13.8, ryEye: 14.5 },
      mouthMask: { cx: 120.0, cy: 97.5, rx: 21.5, ry: 10.5, fill: "#95C649", role: "body" },
      mouthSpec: { cx: 120.0, cy: 96.2, w: 28, col: "#533118" }
    },
    dino: {
      href: "./assets/illustrations/avatar-dino.png?v=2",
      x: -6.5,
      y: 5.6,
      width: 252.4,
      height: 230.5,
      eyeMask: { lx: 89.2, rx: 128.5, y: 96.5, rxMask: 9.2, ryMask: 9.2, fill: "#9EC243", role: "body" },
      eyeSpec: { lx: 89.2, rx: 128.5, y: 96.5, rxEye: 6.8, ryEye: 7.5 },
      mouthMask: { cx: 108.8, cy: 113.5, rx: 13.8, ry: 6.8, fill: "#9EC243", role: "body" },
      mouthSpec: { cx: 108.8, cy: 113.0, w: 17, col: "#E0485A" }
    },
    fox: {
      href: "./assets/illustrations/avatar-fox.png?v=2",
      x: -4.5,
      y: 6.5,
      width: 252.9,
      height: 230.9,
      customEyeMaskHtml: (uid, col) => {
        const clipId = `avc-${uid}-fox-eyemask`;
        const topCol = col && col.isColored ? col.body : "#F97B28";
        const botCol = col && col.isColored ? col.belly : "#FBE4C7";
        return `
          <defs>
            <clipPath id="${clipId}">
              <ellipse cx="92.5" cy="102.5" rx="8.8" ry="9.0"/>
              <ellipse cx="130.5" cy="102.5" rx="8.8" ry="9.0"/>
            </clipPath>
          </defs>
          <g clip-path="url(#${clipId})">
            <rect x="78" y="90" width="68" height="25" fill="${topCol}"/>
            <path d="M 78 103.5 Q 92.5 107.5 106 105.5 L 117 105.5 Q 130.5 107.5 145 103.5 V 116 H 78 Z" fill="${botCol}"/>
          </g>
        `;
      },
      eyeSpec: { lx: 92.5, rx: 130.5, y: 102.5, rxEye: 6.8, ryEye: 7.4 },
      mouthMask: { cx: 111.5, cy: 118.2, rx: 12.8, ry: 5.8, fill: "#FBE4C7", role: "belly" },
      mouthSpec: { cx: 111.5, cy: 117.5, w: 17, col: "#E0485A" }
    }
  };

  const ASSET_PNG_BOXES = {
    bear: { href: "./assets/illustrations/avatar-bear.png?v=2", x: -77.5, y: -12.7, width: 396.6, height: 264.1 },
    husky: { href: "./assets/illustrations/avatar-husky.png?v=2", x: -68.7, y: -10.7, width: 377.7, height: 251.5 },
    spaniel: { href: "./assets/illustrations/avatar-spaniel.png?v=2", x: -80.0, y: -18.4, width: 402.0, height: 267.7 },
    puppy: { href: "./assets/illustrations/avatar-puppy.png?v=2", x: -97.3, y: -27.3, width: 437.2, height: 291.2 },
    cow: { href: "./assets/illustrations/avatar-cow.png?v=2", x: -81.3, y: -16.2, width: 403.8, height: 268.9 },
    "fluffy-bunny": { href: "./assets/illustrations/avatar-fluffy-bunny.png?v=2", x: 35.2, y: 8.2, width: 170.7, height: 227.6 },
    panda: { href: "./assets/illustrations/avatar-panda.png?v=2", x: -94.0, y: -25.7, width: 428.8, height: 285.6 },
    bunny: { href: "./assets/illustrations/avatar-bunny.png?v=2", x: 10.5, y: -13.8, width: 221.0, height: 276.3 },
    poodle: { href: "./assets/illustrations/avatar-poodle.png?v=2", x: 0.5, y: 7.6, width: 244.7, height: 227.0 },
    calf: { href: "./assets/illustrations/avatar-calf.png?v=2", x: -4.6, y: 5.9, width: 251.5, height: 230.4 }
  };

  const PNG_EYE_RIGS = {
    lion: { eyeFill: "#4B2B0B" },
    pelican: { eyeFill: "#4B2D15" },
    owl: { eyeFill: "#4A2B15" },
    flamingo: { eyeFill: "#482310" },
    pig: { eyeFill: "#3F1C03" },
    bee: { eyeFill: "#563319" },
    turtle: { eyeFill: "#4B2D16" },
    squirrel: { eyeFill: "#5C3211" },
    frog: { eyeFill: "#533118", scleraSlide: true, scleraRx: 17.5, scleraRy: 18.2, lidFill: "#95C649", lidRole: "body" },
    dino: { eyeFill: "#351501" },
    fox: { eyeFill: "#3A1601", lidFill: "#F97B28", lidRole: "body" },
    bear: { lx: 98.6, rx: 141.1, y: 96.7, rxEye: 6.2, ryEye: 6.4, eyeFill: "#541008", lidFill: "#F76496", lidRole: "body" },
    husky: { lx: 100.5, rx: 139.5, y: 106.7, rxEye: 6.1, ryEye: 6.1, eyeFill: "#4A0E02", lidFill: "#696B72", lidRole: "body" },
    spaniel: { lx: 100.0, rx: 141.1, y: 91.1, rxEye: 6.5, ryEye: 6.6, eyeFill: "#4B1601", lidFill: "#D7874A", lidRole: "body" },
    puppy: { lx: 99.5, rx: 142.7, y: 90.5, rxEye: 6.6, ryEye: 6.5, eyeFill: "#4B1B01", lidFill: "#FAFAFA", lidRole: "body" },
    cow: { lx: 101.3, rx: 139.0, y: 95.8, rxEye: 6.4, ryEye: 5.7, eyeFill: "#561607", lidFill: "#FAFAFA", lidRole: "body" },
    "fluffy-bunny": { lx: 101.4, rx: 139.1, y: 110.7, rxEye: 4.9, ryEye: 5.1, eyeFill: "#391801", lidFill: "#BA96DE", lidRole: "body" },
    panda: { lx: 101.0, rx: 138.9, y: 98.9, rxEye: 3.1, ryEye: 3.1, eyeFill: "#3D2622", lidFill: "#3B3C40", lidRole: "body" },
    bunny: { lx: 102.3, rx: 139.3, y: 110.4, rxEye: 5.0, ryEye: 5.1, eyeFill: "#3C1601", lidFill: "#6AB5FA", lidRole: "body" },
    poodle: { lx: 99.0, rx: 141.6, y: 102.8, rxEye: 6.0, ryEye: 5.8, eyeFill: "#4A1E09", lidFill: "#DE7A35", lidRole: "body" },
    calf: { lx: 98.6, rx: 142.2, y: 91.9, rxEye: 5.5, ryEye: 4.8, eyeFill: "#3C1C02", lidFill: "#FBB61A", lidRole: "body" }
  };

  function getPngEyeRig(species) {
    const custom = CUSTOM_PNG_SPECIES[species];
    const rig = PNG_EYE_RIGS[species] || {};
    if (custom && custom.eyeSpec) {
      const es = custom.eyeSpec;
      const em = custom.eyeMask;
      return {
        single: Boolean(es.single),
        x: es.x,
        lx: es.lx,
        rx: es.rx,
        y: es.y,
        rxEye: es.rxEye,
        ryEye: es.ryEye,
        eyeFill: rig.eyeFill || "#4A2B16",
        scleraSlide: Boolean(rig.scleraSlide),
        scleraRx: rig.scleraRx || es.rxEye,
        scleraRy: rig.scleraRy || es.ryEye,
        lidFill: rig.lidFill || (em ? em.fill : "#F9E9D4"),
        lidRole: rig.lidRole || (em ? em.role : "body")
      };
    }
    if (rig.lx != null) return rig;
    return null;
  }

  function renderPngInteractiveEyes(species, expression, uid, col) {
    const custom = CUSTOM_PNG_SPECIES[species];
    if (custom && expression && expression !== "cute") return "";
    const rig = getPngEyeRig(species);
    if (!rig) return "";

    const lidFill = resolvePngMaskFill({ fill: rig.lidFill, role: rig.lidRole }, col);
    const irisFill = rig.eyeFill || "#42200E";
    const centers = rig.single ? [[rig.x, rig.y]] : [[rig.lx, rig.y], [rig.rx, rig.y]];
    const defsHtml = [];
    const eyesHtml = [];

    centers.forEach(([cx, cy], idx) => {
      const clipId = `avc-${uid}-peye-${idx}`;
      const clipRx = (rig.scleraSlide ? rig.scleraRx : rig.rxEye * 0.87).toFixed(1);
      const clipRy = (rig.scleraSlide ? rig.scleraRy : rig.ryEye * 0.87).toFixed(1);
      defsHtml.push(`<clipPath id="${clipId}"><ellipse cx="${cx}" cy="${cy}" rx="${clipRx}" ry="${clipRy}"/></clipPath>`);

      const topY = (cy - Number(clipRy) - 1.5).toFixed(1);
      const lidH = (Number(clipRy) * 2 + 3).toFixed(1);
      const lidW = (Number(clipRx) * 2 + 4).toFixed(1);
      const lidX = (cx - Number(clipRx) - 2).toFixed(1);

      let pupilContent = "";
      if (rig.scleraSlide) {
        pupilContent = `
          <ellipse cx="${cx}" cy="${cy}" rx="${clipRx}" ry="${clipRy}" fill="#FFFFFF"/>
          <g data-av-layer="pupil-move" data-eye-max-x="4.6" data-eye-max-y="3.8">
            <ellipse cx="${cx}" cy="${cy}" rx="${(rig.rxEye * 0.96).toFixed(1)}" ry="${(rig.ryEye * 0.96).toFixed(1)}" fill="${irisFill}"/>
            <circle cx="${(cx + rig.rxEye * 0.30).toFixed(1)}" cy="${(cy - rig.ryEye * 0.32).toFixed(1)}" r="${(rig.rxEye * 0.31).toFixed(1)}" fill="#FFFFFF"/>
          </g>
        `;
      } else {
        const hlX = (cx + rig.rxEye * 0.16).toFixed(1);
        const hlY = (cy - rig.ryEye * 0.24).toFixed(1);
        const hlR = Math.max(1.5, rig.rxEye * 0.30).toFixed(1);
        const maxX = Math.max(1.4, rig.rxEye * 0.42).toFixed(1);
        const maxY = Math.max(1.3, rig.ryEye * 0.40).toFixed(1);
        pupilContent = `
          <ellipse cx="${cx}" cy="${cy}" rx="${clipRx}" ry="${clipRy}" fill="${irisFill}"/>
          <g data-av-layer="pupil-move" data-eye-max-x="${maxX}" data-eye-max-y="${maxY}">
            <ellipse cx="${cx}" cy="${(cy + rig.ryEye * 0.28).toFixed(1)}" rx="${(rig.rxEye * 0.48).toFixed(1)}" ry="${(rig.ryEye * 0.22).toFixed(1)}" fill="#8A4B24" opacity="0.28"/>
            <circle cx="${hlX}" cy="${hlY}" r="${hlR}" fill="#FFFFFF"/>
          </g>
        `;
      }

      eyesHtml.push(`
        <g clip-path="url(#${clipId})">
          ${pupilContent}
          <g data-av-layer="eyelid" data-lid-y="${topY}" transform="translate(0, ${topY}) scale(1, 0) translate(0, ${(-Number(topY)).toFixed(1)})">
            <rect x="${lidX}" y="${topY}" width="${lidW}" height="${lidH}" rx="${Math.max(2, Number(clipRy) * 0.4).toFixed(1)}" fill="${lidFill}"/>
          </g>
        </g>
      `);
    });

    return `<defs>${defsHtml.join("")}</defs><g>${eyesHtml.join("")}</g>`;
  }

  function resolvePngMaskFill(maskObj, col) {
    if (!col || !col.isColored) return maskObj.fill;
    if (maskObj.role === "white") return "#FFFFFF";
    if (maskObj.role === "belly") return col.belly;
    return col.body;
  }

  function renderPngExpressionOverlay(spec, expression, uid, col, interactive) {
    if (!expression || expression === "cute") return "";
    let eyesMaskHtml = "";
    if (spec.customEyeMaskHtml) {
      eyesMaskHtml = spec.customEyeMaskHtml(uid, col);
    } else if (spec.eyeMask) {
      const em = spec.eyeMask;
      const eyeFill = resolvePngMaskFill(em, col);
      eyesMaskHtml = em.single
        ? `<ellipse cx="${em.x}" cy="${em.y}" rx="${em.rxMask}" ry="${em.ryMask}" fill="${eyeFill}"/>`
        : `
            <ellipse cx="${em.lx}" cy="${em.y}" rx="${em.rxMask}" ry="${em.ryMask}" fill="${eyeFill}"/>
            <ellipse cx="${em.rx}" cy="${em.y}" rx="${em.rxMask}" ry="${em.ryMask}" fill="${eyeFill}"/>
          `;
    }
    const mouthFill = spec.mouthMask ? resolvePngMaskFill(spec.mouthMask, col) : "";
    const mouthHtml = spec.mouthMask
      ? `
          <ellipse cx="${spec.mouthMask.cx}" cy="${spec.mouthMask.cy}" rx="${spec.mouthMask.rx}" ry="${spec.mouthMask.ry}" fill="${mouthFill}"/>
          ${renderCustomMouth(spec.mouthSpec.cx, spec.mouthSpec.cy, spec.mouthSpec.w, expression, spec.mouthSpec.col)}
        `
      : "";
    const beakHtml =
      spec.beakOpenHtml && (expression === "happy" || expression === "curious")
        ? spec.beakOpenHtml
        : "";
    return `<g>${eyesMaskHtml}${renderCustomEyes(spec.eyeSpec, expression, interactive)}${mouthHtml}${beakHtml}</g>`;
  }

  function renderAvatarSvg(cfg, opts) {
    const c = normalizeConfig(cfg, getDefaultConfig(null));
    const col = resolveSpeciesColors(c.species, c.color);
    const uid = ++svgUid;
    const headClipId = `avc-${uid}-head`;
    const bodyClipId = `avc-${uid}-body`;
    const armsClipId = `avc-${uid}-arms`;
    const headPath = getHeadPath(c.species);
    const bodyPath =
      "M 82 144 L 158 144 C 167 156, 170 176, 166 198 C 164 210, 159 224, 145 224 C 134 224, 128 219, 125 212 Q 120 205, 115 212 C 112 219, 106 224, 95 224 C 81 224, 76 210, 74 198 C 70 176, 73 156, 82 144 Z";
    const leftArmPath =
      "M 82 146 C 62 152, 50 168, 52 184 C 53 195, 64 198, 74 194 C 81 191, 84 182, 84 172 Z";
    const rightArmPath =
      "M 158 146 C 178 152, 190 168, 188 184 C 187 195, 176 198, 166 194 C 159 191, 156 182, 156 172 Z";
    const cls = opts && opts.className ? ` class="${esc(opts.className)}"` : "";
    const aria = opts && opts.ariaLabel ? ` role="img" aria-label="${esc(opts.ariaLabel)}"` : ` aria-hidden="true"`;
    const viewBox = (opts && opts.viewBox) || "0 0 240 240";
    const par = opts && opts.preserveAspectRatio ? ` preserveAspectRatio="${esc(opts.preserveAspectRatio)}"` : "";
    const bgHtml = opts && opts.transparentBg ? "" : renderBackgroundSvg(c.bg, uid);
    if (SPECIES_3D.has(c.species)) {
      const st3d = c.motion && Object.hasOwn(motionStates, c.motion) ? c.motion : "idle";
      const allowOrbit = Boolean(
        opts && (opts.orbit3d || (opts.interactive && String(opts.className || "").includes("avstudio-stage-svg")))
      );
      const foStyle = allowOrbit ? "" : ' style="pointer-events:none"';
      const orbitAttr = allowOrbit ? " interactive" : "";
      const out3d = OUTFITS_3D_IDS.has(c.outfit) ? c.outfit : (c.outfit === "school-uniform" ? "truongnha-boy" : (c.outfit === "grad-robe" ? "grad-gown" : "none"));
      const hat3d = HEAD_HATS_3D_IDS.has(c.hat) ? c.hat : "none";
      const scarf3d = SCARVES_3D_IDS.has(c.scarf) ? c.scarf : "none";
      const headphones3d = HEADPHONES_3D_IDS.has(c.headphones) ? c.headphones : "none";
      const gls3d = GLASSES_3D_IDS.has(c.glasses) ? c.glasses : (c.glasses === "star" ? "cat-eye" : "none");
      const bag3d = BAGS_3D_IDS.has(c.bag) ? c.bag : "none";
      const shoes3d = SHOES_3D_IDS.has(c.shoes) ? c.shoes : "none";
      const accColorsAttr = serializeAccColors(c.accColors);
      const mappedLabel =
        st3d === "talking"
          ? "talking"
          : st3d === "excited" || st3d === "happy"
          ? "excited"
          : st3d === "celebrating" || st3d === "proud"
          ? "celebrating"
          : st3d === "sad" || st3d === "surprised"
          ? "sad"
          : "idle";
      return `<svg${cls} viewBox="${esc(viewBox)}"${par} xmlns="http://www.w3.org/2000/svg"${aria}>
        ${bgHtml}
        <foreignObject x="0" y="0" width="240" height="240"${foStyle}>
          <div xmlns="http://www.w3.org/1999/xhtml" style="width:240px;height:240px;display:flex;align-items:center;justify-content:center;"><tn-avatar style="--avatar-size:240px;width:240px;height:240px;display:block;"
            character="${KIT_IDS[c.species]}" state="${mappedLabel}" outfit="${out3d}" hat="${hat3d}" scarf="${scarf3d}" headphones="${headphones3d}" glasses="${gls3d}" bag="${bag3d}" shoes="${shoes3d}" acc-colors="${esc(accColorsAttr)}" loop${orbitAttr}></tn-avatar></div>
        </foreignObject>
      </svg>`;
    }
    if (Object.hasOwn(motionStates, c.motion)) {
      return `<svg${cls} viewBox="${esc(viewBox)}"${par} xmlns="http://www.w3.org/2000/svg"${aria}>
        ${bgHtml}
        <foreignObject x="0" y="0" width="240" height="240" style="pointer-events:none">
          <div xmlns="http://www.w3.org/1999/xhtml"><tn-avatar style="--avatar-size:240px"
            character="${KIT_IDS[c.species]}" state="${c.motion}" loop></tn-avatar></div>
        </foreignObject>
      </svg>`;
    }
    const shadowFill = opts && opts.transparentBg ? "rgba(15, 23, 42, 0.16)" : "rgba(15, 23, 42, 0.08)";
    const interactive = Boolean(opts && opts.interactive);
    const isNeckHat = NECK_ACCESSORY_IDS.has(c.hat);
    const layer = (name, inner) => (inner && interactive ? `<g data-av-layer="${name}">${inner}</g>` : inner || "");

    const backCapeHtml = `${renderBackOutfitSvg(c.outfit, c.species)}${renderBackAccessorySvg(c.hat, c.species)}`;

    const customPng = CUSTOM_PNG_SPECIES[c.species];
    const assetBox = !customPng ? ASSET_PNG_BOXES[c.species] : null;
    const pngSpec = customPng || assetBox;
    if (pngSpec) {
      const pngHref = col.isColored ? getColoredPngHref(c.species, c.color) : pngSpec.href;
      const exprHtml = customPng ? renderPngExpressionOverlay(customPng, c.expression, uid, col, interactive) : "";
      const rigEyesHtml = interactive ? renderPngInteractiveEyes(c.species, c.expression, uid, col) : "";
      const rigAttrs = interactive ? ` data-av-rig="png" data-av-neck-hat="${isNeckHat ? "1" : "0"}"` : "";
      const outfitHtml = renderOutfitSvg(c.outfit, c.species, uid);
      const glassesHtml = renderGlassesSvg(c.glasses, c.species);
      const hatHtml = renderHatSvg(c.hat, c.species);
      const charInner = `<image href="${pngHref}" x="${pngSpec.x}" y="${pngSpec.y}" width="${pngSpec.width}" height="${pngSpec.height}" preserveAspectRatio="xMidYMid meet"/>${layer("expr", exprHtml)}${rigEyesHtml}`;
      return `
        <svg${cls} viewBox="${esc(viewBox)}"${par} xmlns="http://www.w3.org/2000/svg"${aria}${rigAttrs}>
          ${layer("bg", bgHtml)}
          ${layer("back-acc", backCapeHtml)}
          ${layer("character", charInner)}
          ${layer("outfit", outfitHtml)}
          ${layer("glasses", glassesHtml)}
          ${layer("hat", hatHtml)}
        </svg>
      `;
    }

    const vecAnchorSp =
      col.isColored && assetBox
        ? c.species === "poodle"
          ? "poodle"
          : c.species === "calf"
          ? "calf"
          : "cat"
        : c.species;
    const vecBackCapeHtml = `${renderBackOutfitSvg(c.outfit, "cat")}${renderBackAccessorySvg(c.hat, vecAnchorSp)}`;

    const isPanda = c.species === "panda";
    const isHooved = c.species === "cow" || c.species === "calf";
    const isBunny = c.species === "bunny" || c.species === "fluffy-bunny";
    const pawCol = col.paw || col.belly;
    const armFill = isPanda ? col.limbs : col.body;

    const leftArmInner = `
      <path d="${leftArmPath}" fill="${armFill}"/>
      ${!isPanda && !isHooved ? `<g clip-path="url(#${armsClipId}-l)"><ellipse cx="65" cy="186" rx="15" ry="12.5" transform="rotate(-12 65 186)" fill="${pawCol}"/></g>` : ""}
    `;
    const rightArmInner = `
      <path d="${rightArmPath}" fill="${armFill}"/>
      ${!isPanda && !isHooved ? `<g clip-path="url(#${armsClipId}-r)"><ellipse cx="175" cy="186" rx="15" ry="12.5" transform="rotate(12 175 186)" fill="${pawCol}"/></g>` : ""}
    `;
    const armsHtml = `
      <g>
        ${interactive ? `<g data-av-layer="arm-left">${leftArmInner}</g><g data-av-layer="arm-right">${rightArmInner}</g>` : `${leftArmInner}${rightArmInner}`}
      </g>
    `;

    const bodyHtml = isPanda
      ? `
        <path d="${bodyPath}" fill="${col.limbs}"/>
        <g clip-path="url(#${bodyClipId})">
          <path d="M 80 144 C 72 162, 72 190, 86 202 C 100 209, 140 209, 154 202 C 168 190, 168 162, 160 144 Z" fill="${col.body}"/>
        </g>
      `
      : isBunny
      ? `<path d="${bodyPath}" fill="${col.body}"/>`
      : `
        <path d="${bodyPath}" fill="${col.body}"/>
        <g clip-path="url(#${bodyClipId})">
          <rect x="64" y="${c.species === "calf" ? 207 : 211}" width="112" height="${c.species === "calf" ? 22 : 18}" fill="${isHooved ? col.hoof : pawCol}"/>
        </g>
      `;

    const fluffyShouldersHtml =
      c.species === "fluffy-bunny"
        ? `
          <g fill="${col.crown || lightenHex(col.body, 0.16)}" opacity="0.76">
            <circle cx="67" cy="162" r="10"/>
            <circle cx="58" cy="169" r="8"/>
            <circle cx="75" cy="169" r="8"/>
            <circle cx="173" cy="162" r="10"/>
            <circle cx="182" cy="169" r="8"/>
            <circle cx="165" cy="169" r="8"/>
          </g>
        `
        : "";

    const catOutfitHtml = renderOutfitSvg(c.outfit, "cat", uid);
    const isCapeOutfit = c.outfit === "cape";
    const rigAttrs = interactive ? ` data-av-rig="vector" data-av-exp="${esc(c.expression)}" data-av-neck-hat="${isNeckHat ? "1" : "0"}"` : "";

    const bodyInner = `
      ${armsHtml}
      ${bodyHtml}
      ${fluffyShouldersHtml}
      <ellipse cx="120" cy="179" rx="27" ry="23.5" fill="${col.belly}"/>
      ${isCapeOutfit ? "" : catOutfitHtml}
    `;
    const markingsHtml = interactive
      ? `<g clip-path="url(#${headClipId})"><g data-av-layer="markings">${renderHeadMarkings(c.species, col, headClipId, true)}</g></g>`
      : renderHeadMarkings(c.species, col, headClipId);
    const eyesRaw = renderEyesSvg(c.expression, col.isDarkEyeBg, interactive);
    const eyesBlock = c.species === "calf" ? `<g transform="translate(0, -10)">${eyesRaw}</g>` : eyesRaw;
    const headInner = `
      ${layer("ears", renderEarsSvg(c.species, col))}
      <path d="${headPath}" fill="${col.head}"/>
      ${markingsHtml}
      ${layer("eyes", eyesBlock)}
      ${layer("face-features", renderSnoutAndCheeks(c.species, col, c.expression))}
      ${isCapeOutfit ? layer("outfit-front", catOutfitHtml) : ""}
      ${layer("glasses", renderGlassesSvg(c.glasses, vecAnchorSp))}
      ${layer("hat", renderHatSvg(c.hat, vecAnchorSp))}
    `;

    return `
      <svg${cls} viewBox="${esc(viewBox)}" xmlns="http://www.w3.org/2000/svg"${aria}${rigAttrs}>
        <defs>
          <clipPath id="${headClipId}">
            <path d="${headPath}"/>
          </clipPath>
          <clipPath id="${bodyClipId}">
            <path d="${bodyPath}"/>
          </clipPath>
          <clipPath id="${armsClipId}-l">
            <path d="${leftArmPath}"/>
          </clipPath>
          <clipPath id="${armsClipId}-r">
            <path d="${rightArmPath}"/>
          </clipPath>
        </defs>
        ${layer("bg", bgHtml)}
        ${layer("shadow", `<ellipse cx="120" cy="224" rx="44" ry="5.5" fill="${shadowFill}"/>`)}
        ${layer("back-acc", vecBackCapeHtml)}
        ${layer("tail", renderTailSvg(c.species, col))}
        ${layer("body-group", bodyInner)}
        ${layer("head-group", headInner)}
      </svg>
    `;
  }

  function renderAvatarHtml(child, className) {
    const cfg = getConfig(child);
    const label = child && child.name ? `Bạn đồng hành của ${child.name}` : "Bạn đồng hành học sinh";
    return renderAvatarSvg(cfg, { className: className || "fam-mascot-svg", ariaLabel: label });
  }

  function renderMiniAvatarHtml(child, className) {
    const cfg = getConfig(child);
    return renderAvatarSvg(cfg, {
      className: className || "child-av-svg",
      viewBox: "0 0 240 240"
    });
  }

  function renderMascotHtml(child, className) {
    const cfg = getConfig(child);
    scheduleStudioMotion();
    return renderAvatarSvg(cfg, {
      className: className || "roadmap-mascot-svg",
      viewBox: "0 0 240 240",
      transparentBg: true,
      interactive: true
    });
  }

  /* ------------------------------------------------------------------------
     GIAO DIỆN TRANG XƯỞNG TẠO AVATAR
     ------------------------------------------------------------------------ */
  function startEditing(child) {
    studioState.childId = child ? child.id : null;
    studioState.draft = cloneCfg(getConfig(child));
    studioState.draftBySpecies = {};
    if (studioState.draft && studioState.draft.species) {
      studioState.draftBySpecies[studioState.draft.species] = cloneCfg(studioState.draft);
    }
    studioState.activeCat = "species";
    studioState.activeAccSub = "hat";
    studioState.editingName = false;
    studioState.pendingName = "";
  }

  function commitPendingName() {
    if (!studioState.editingName || !studioState.draft) return;
    const sp = normalizeSpecies(studioState.draft.species);
    studioState.draft.customName = sanitizeCustomName(studioState.pendingName, sp);
    if (!studioState.draftBySpecies) studioState.draftBySpecies = {};
    studioState.draftBySpecies[sp] = cloneCfg(studioState.draft);
    studioState.editingName = false;
    studioState.pendingName = "";
  }

  function getSavedCustomNameForSpecies(child, species) {
    const sp = normalizeSpecies(species);
    if (studioState.draftBySpecies && studioState.draftBySpecies[sp]) {
      return sanitizeCustomName(studioState.draftBySpecies[sp].customName, sp);
    }
    const saved = getSpeciesConfig(child, sp);
    return sanitizeCustomName(saved && saved.customName, sp);
  }

  function renderColorSwatch(opt, draftSpecies) {
    if (opt.isNative) {
      const nc = resolveSpeciesColors(draftSpecies, "native");
      const dotCol = nc.patch !== nc.head ? nc.patch : nc.innerEar;
      return `
        <span class="avstudio-swatch" style="background:${nc.head}">
          <span class="avstudio-swatch-belly" style="background:${nc.belly}"></span>
          <span class="avstudio-swatch-dot" style="background:${dotCol}"></span>
        </span>
      `;
    }
    return `
      <span class="avstudio-swatch" style="background:${opt.body}">
        <span class="avstudio-swatch-belly" style="background:${opt.belly}"></span>
        <span class="avstudio-swatch-dot" style="background:${opt.innerEar}"></span>
      </span>
    `;
  }

  function renderStudioPage(child) {
    if (!studioState.draft || studioState.childId !== (child ? child.id : null)) {
      startEditing(child);
    }

    const draft = studioState.draft;
    const is3d = SPECIES_3D.has(draft.species);
    const visibleCats = CATEGORIES.filter((cat) => cat.id !== "color" && cat.id !== "expression");
    if (!visibleCats.some((cat) => cat.id === studioState.activeCat)) {
      studioState.activeCat = "species";
    }
    const activeCat = studioState.activeCat;
    const isAccessoriesTab = activeCat === "hat";
    const motionTab = activeCat === "expression" && (is3d || Object.hasOwn(motionStates, draft.motion));
    const is3dWardrobeTab = is3d && (activeCat === "outfit" || isAccessoriesTab);
    const allowed3dSet =
      activeCat === "outfit"
        ? OUTFITS_3D_IDS
        : activeCat === "hat"
        ? HATS_3D_IDS
        : null;
    const opts = motionTab
      ? is3d
        ? STATES_3D
        : Object.entries(motionStates).map(([id, label]) => ({id, label}))
      : is3dWardrobeTab && !isAccessoriesTab
      ? (OPTION_MAP[activeCat] || []).filter((o) => allowed3dSet.has(o.id))
      : OPTION_MAP[activeCat] || SPECIES;
    const stars = child && child.thanhTich ? child.thanhTich.sao || 0 : 0;

    const catTabsHtml = visibleCats.map((cat) => {
      const active = cat.id === activeCat;
      const catLabel =
        cat.id === "expression" && is3d
          ? "Chuyển động 3D"
          : cat.id === "expression" && draft.motion
          ? "Chuyển động"
          : cat.label;
      return `
        <button type="button" class="avstudio-cat ${active ? "active" : ""}" role="tab" aria-selected="${active}" data-av-cat="${cat.id}">
          <span class="avstudio-cat-ic" aria-hidden="true">${cat.icon}</span>
          <span>${esc(catLabel)}</span>
        </button>
      `;
    }).join("");

    let pickerBodyHtml = "";
    if (isAccessoriesTab) {
      const activeSub = ACCESSORY_TABS.find((t) => t.id === studioState.activeAccSub) || ACCESSORY_TABS[0];
      studioState.activeAccSub = activeSub.id;
      const railHtml = ACCESSORY_TABS.map((tab) => {
        const isActiveSub = tab.id === activeSub.id;
        const equipped = (draft[tab.field] || "none") !== "none";
        return `
          <button type="button" class="avstudio-acc-tab${isActiveSub ? " active" : ""}" role="tab" aria-selected="${isActiveSub}" data-av-acc-sub="${tab.id}">
            <span class="avstudio-acc-tab-lbl">${esc(tab.label)}</span>
            ${equipped ? `<span class="avstudio-acc-dot" aria-hidden="true"></span>` : ""}
          </button>
        `;
      }).join("");
      const curVal = draft[activeSub.field] || "none";
      const fallbackItem = activeSub.items.find((o) => o.id !== "none");
      const colorTargetId = curVal !== "none" ? curVal : (fallbackItem ? fallbackItem.id : "");
      const palette = ACC_PALETTES[colorTargetId] || [];
      const curColor = (draft.accColors && draft.accColors[activeSub.field]) || "default";
      const colorRailHtml = palette.length
        ? `
          <div class="avstudio-color-rail${curVal === "none" ? " is-preview" : ""}" role="radiogroup" aria-label="Màu ${esc(activeSub.label)}">
            <span class="avstudio-color-rail-lbl">Màu</span>
            <div class="avstudio-color-dots">
              ${palette.map((col) => {
                const activeDot = curVal !== "none" && curColor === col.id;
                return `<button type="button" class="avstudio-color-dot${activeDot ? " active" : ""}" role="radio" aria-checked="${activeDot}" data-av-acc-color="${esc(col.id)}" data-av-color-field="${activeSub.field}" data-av-color-fallback="${esc(colorTargetId)}" style="--dot-color:${col.swatch}" title="${esc(col.label)}" aria-label="Màu ${esc(col.label)}"></button>`;
              }).join("")}
            </div>
          </div>
        `
        : "";
      const cardsHtml = activeSub.items.map((opt) => {
        const selected = curVal === opt.id;
        return `
          <button type="button" class="avstudio-opt ${selected ? "selected" : ""}" aria-pressed="${selected}" data-av-field="${activeSub.field}" data-av-opt="${esc(opt.id)}">
            <span class="avstudio-thumb-wrap">
              <span class="avstudio-thumb avstudio-thumb--item">${renderAccessoryTileSvg(activeSub.tileCat, opt.id)}</span>
              ${selected ? `<span class="avstudio-check" aria-hidden="true">✓</span>` : ""}
            </span>
            <span class="avstudio-opt-lbl">${esc(opt.label)}</span>
          </button>
        `;
      }).join("");
      pickerBodyHtml = `
        <div class="avstudio-acc-layout">
          <div class="avstudio-acc-rail" role="tablist" aria-orientation="vertical" aria-label="Nhóm phụ kiện">${railHtml}</div>
          <div class="avstudio-acc-pane" role="tabpanel">
            <div class="avstudio-acc-body">
              <div class="avstudio-grid avstudio-grid--acc">${cardsHtml}</div>
              ${colorRailHtml}
            </div>
          </div>
        </div>
      `;
    } else {
      const optsHtml = opts
        .map((opt) => {
          const selected = (motionTab ? (draft.motion || "idle") : draft[activeCat]) === opt.id;
          let thumbHtml = "";
          if (motionTab) {
            thumbHtml = `<span class="avstudio-thumb">${renderAvatarSvg({...draft, motion: opt.id})}</span>`;
          } else if (activeCat === "color") {
            thumbHtml = renderColorSwatch(opt, draft.species);
          } else if (activeCat === "species") {
            const speciesThumbCfg = {
              species: opt.id,
              color: "native",
              expression: "cute",
              hat: "none",
              glasses: "none",
              outfit: "none",
              motion: SPECIES_3D.has(opt.id) ? "idle" : "",
              bg: "studio-neutral"
            };
            thumbHtml = `<span class="avstudio-thumb avstudio-thumb--species">${renderAvatarSvg(speciesThumbCfg)}</span>`;
          } else if (activeCat === "bg") {
            thumbHtml = `<span class="avstudio-thumb avstudio-thumb--bg"><svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${renderBackgroundSvg(opt.id)}</svg></span>`;
          } else if (activeCat === "outfit") {
            thumbHtml = `<span class="avstudio-thumb avstudio-thumb--item">${renderAccessoryTileSvg(activeCat, opt.id)}</span>`;
          } else {
            const previewCfg = Object.assign({}, draft, { motion: "", [activeCat]: opt.id });
            thumbHtml = `<span class="avstudio-thumb">${renderAvatarSvg(previewCfg)}</span>`;
          }
          return `
            <button type="button" class="avstudio-opt ${selected ? "selected" : ""}" aria-pressed="${selected}" data-av-opt="${esc(opt.id)}">
              <span class="avstudio-thumb-wrap">
                ${thumbHtml}
                ${selected ? `<span class="avstudio-check" aria-hidden="true">✓</span>` : ""}
              </span>
              <span class="avstudio-opt-lbl">${esc(opt.label)}</span>
            </button>
          `;
        })
        .join("");
      pickerBodyHtml = `<div class="avstudio-grid">${optsHtml}</div>`;
    }
    const normDraft = normalizeConfig(draft);
    const matchKeys = ["species", "hat", "scarf", "headphones", "glasses", "outfit", "bag", "shoes", "motion", "bg"];
    const presetsHtml = PRESETS.map((pr) => {
      const normPr = normalizeConfig(pr.cfg);
      const isMatch = matchKeys.every((k) => (normDraft[k] || "none") === (normPr[k] || "none"));
      return `
        <button type="button" class="avstudio-preset ${isMatch ? "active" : ""}" data-av-preset="${esc(pr.id)}">
          <span class="avstudio-preset-thumb">${renderAvatarSvg(pr.cfg)}</span>
          <span class="avstudio-preset-lbl">${esc(pr.label)}</span>
        </button>
      `;
    }).join("");

    scheduleStudioMotion();
    return `
      <div class="avstudio-page" id="avatar-studio-page">
        <header class="avstudio-topbar">
          <div class="avstudio-top-left">
            <button type="button" class="avstudio-back-btn" data-av-action="back">
              <span>← Quay lại</span>
            </button>
            <div class="avstudio-top-titles">
              <h1 class="avstudio-title">Xưởng tạo bạn đồng hành của ${esc(child.name)}</h1>
              <p class="avstudio-sub">Tùy chỉnh nhân vật đồng hành đáng yêu theo ý thích</p>
            </div>
          </div>
          <div class="avstudio-top-actions">
            <button type="button" class="fam-btn glass" data-av-action="random">Ngẫu nhiên</button>
            <button type="button" class="fam-btn glass" data-av-action="reset">Đặt lại</button>
            <button type="button" class="fam-btn yellow" data-av-action="save">Lưu thay đổi</button>
          </div>
        </header>

        <div class="avstudio-workspace">
          <aside class="avstudio-stage-card" aria-label="Xem trước bạn đồng hành">
            <div class="avstudio-stage-ring">
              ${renderAvatarSvg(draft, { className: "avstudio-stage-svg", ariaLabel: `Xem trước bạn đồng hành của ${child.name}`, interactive: true })}
              <span class="avstudio-stage-glint" aria-hidden="true"></span>
            </div>

            ${
              is3d
                ? ""
                : `<div class="avstudio-motion-picker">
              <button type="button" class="fam-btn" data-av-action="toggle-motion">
                ${draft.motion ? "Dùng tạo hình tùy chỉnh" : "Dùng bạn đồng hành chuyển động"}
              </button>
            </div>`
            }
            <div class="avstudio-hello-chip">
              <span>“Xin chào! Hôm nay mình cùng học thật vui nhé!”</span>
            </div>

            ${(() => {
              const defaultName = getDefaultSpeciesName(draft.species);
              const customName = sanitizeCustomName(draft.customName, draft.species);
              const displayName = customName || defaultName;
              const editPencilSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14.7 4.4a2.8 2.8 0 0 1 3.96 0l.94.94a2.8 2.8 0 0 1 0 3.96L17.9 11l-4.9-4.9 1.7-1.7Z" opacity=".45"/><path d="m13 6.1 4.9 4.9-8.1 8.1a3 3 0 0 1-1.35.78l-3.9 1.05a1.1 1.1 0 0 1-1.34-1.34l1.05-3.9a3 3 0 0 1 .78-1.35L13 6.1Z"/></svg>`;
              const checkNameSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.03 6.97a1.25 1.25 0 0 1 0 1.77l-8.5 8.5a1.25 1.25 0 0 1-1.77 0l-4-4a1.25 1.25 0 1 1 1.77-1.77l3.12 3.12 7.62-7.62a1.25 1.25 0 0 1 1.76 0Z"/></svg>`;
              const closeNameSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.47 6.47a1.25 1.25 0 0 1 1.77 0L12 10.23l3.76-3.76a1.25 1.25 0 1 1 1.77 1.77L13.77 12l3.76 3.76a1.25 1.25 0 0 1-1.77 1.77L12 13.77l-3.76 3.76a1.25 1.25 0 0 1-1.77-1.77L10.23 12 6.47 8.24a1.25 1.25 0 0 1 0-1.77Z"/></svg>`;
              if (studioState.editingName) {
                return `
                  <div class="avstudio-name-block is-editing">
                    <div class="avstudio-name-editor">
                      <input type="text" class="avstudio-name-input" data-av-name-input maxlength="24" value="${esc(studioState.pendingName)}" placeholder="${esc(defaultName)}" aria-label="Nhập tên mới cho bạn đồng hành" />
                      <button type="button" class="avstudio-name-btn is-save" data-av-action="confirm-name" title="Xác nhận tên" aria-label="Xác nhận tên">${checkNameSvg}</button>
                      <button type="button" class="avstudio-name-btn is-cancel" data-av-action="cancel-name" title="Hủy" aria-label="Hủy">${closeNameSvg}</button>
                    </div>
                    <div class="avstudio-name-hint">Tối đa 24 ký tự · Nhấn Enter để xong</div>
                  </div>
                `;
              }
              return `
                <div class="avstudio-name-block">
                  <button type="button" class="avstudio-name-pill" data-av-action="edit-name" title="Đổi tên bạn đồng hành" aria-label="Đổi tên bạn đồng hành">
                    <span class="avstudio-name-text">${esc(displayName)}</span>
                    <span class="avstudio-name-edit-ic" aria-hidden="true">${editPencilSvg}</span>
                  </button>
                  ${customName ? `<div class="avstudio-name-species">${esc(defaultName)}</div>` : ""}
                </div>
              `;
            })()}

            <div class="avstudio-presets-block">
              <div class="avstudio-presets-title">Gợi ý nhanh</div>
              <div class="avstudio-presets-grid">${presetsHtml}</div>
            </div>
          </aside>

          <div class="avstudio-picker-wrap">
            <div class="avstudio-cats" role="tablist" aria-label="Nhóm phụ kiện">${catTabsHtml}</div>
            <section class="avstudio-picker-card${isAccessoriesTab ? " avstudio-picker-card--acc" : ""}" aria-label="Tùy chọn tùy chỉnh bạn đồng hành">
              ${pickerBodyHtml}
            </section>
          </div>
        </div>
      </div>
    `;
  }

  function handleClick(e, child, callbacks) {
    const catBtn = e.target.closest("[data-av-cat]");
    if (catBtn) {
      const cat = catBtn.dataset.avCat;
      if (OPTION_MAP[cat]) {
        studioState.activeCat = cat;
        if (callbacks && callbacks.onRerender) callbacks.onRerender();
      }
      return true;
    }

    const accSubBtn = e.target.closest("[data-av-acc-sub]");
    if (accSubBtn) {
      const subId = accSubBtn.dataset.avAccSub;
      if (ACCESSORY_TABS.some((t) => t.id === subId)) {
        studioState.activeAccSub = subId;
        if (callbacks && callbacks.onRerender) callbacks.onRerender();
      }
      return true;
    }

    const colorBtn = e.target.closest("[data-av-acc-color]");
    if (colorBtn) {
      if (!studioState.draft) startEditing(child);
      const field = colorBtn.dataset.avColorField;
      const colorId = colorBtn.dataset.avAccColor;
      const fallbackId = colorBtn.dataset.avColorFallback;
      if (ACC_COLOR_SLOTS.includes(field)) {
        if (!studioState.draft.accColors || typeof studioState.draft.accColors !== "object") {
          studioState.draft.accColors = normalizeAccColors(null, studioState.draft);
        }
        if ((!studioState.draft[field] || studioState.draft[field] === "none") && fallbackId) {
          studioState.draft[field] = fallbackId;
          if (field === "scarf" && fallbackId === "babushka") {
            studioState.draft.hat = "none";
            studioState.draft.headphones = "none";
          } else if ((field === "hat" || field === "headphones") && studioState.draft.scarf === "babushka") {
            studioState.draft.scarf = "none";
          }
        }
        const curItem = studioState.draft[field];
        const pal = ACC_PALETTES[curItem] || [];
        studioState.draft.accColors[field] = pal.some((p) => p.id === colorId) ? colorId : "default";
        triggerMotionBounce();
        if (callbacks && callbacks.onRerender) callbacks.onRerender();
      }
      return true;
    }

    const optBtn = e.target.closest("[data-av-opt]");
    if (optBtn) {
      if (!studioState.draft) startEditing(child);
      const targetField = optBtn.dataset.avField || studioState.activeCat;
      if (targetField === "species") {
        commitPendingName();
        if (!studioState.draftBySpecies) studioState.draftBySpecies = {};
        if (studioState.draft && studioState.draft.species) {
          studioState.draftBySpecies[studioState.draft.species] = cloneCfg(studioState.draft);
        }
        const nextSpecies = normalizeSpecies(optBtn.dataset.avOpt);
        const existing = studioState.draftBySpecies[nextSpecies];
        studioState.draft = existing
          ? cloneCfg(existing)
          : cloneCfg(getSpeciesConfig(child, nextSpecies));
      } else if (targetField === "expression" && (SPECIES_3D.has(studioState.draft.species) || studioState.draft.motion)) {
        studioState.draft.motion = optBtn.dataset.avOpt;
      } else if (SPECIES_3D.has(studioState.draft.species)) {
        const val = optBtn.dataset.avOpt;
        const prevVal = studioState.draft[targetField];
        studioState.draft[targetField] = val;
        if (ACC_COLOR_SLOTS.includes(targetField) && prevVal !== val) {
          if (!studioState.draft.accColors || typeof studioState.draft.accColors !== "object") {
            studioState.draft.accColors = normalizeAccColors(null, studioState.draft);
          }
          studioState.draft.accColors[targetField] = "default";
        }
        if (targetField === "scarf" && val === "babushka") {
          studioState.draft.hat = "none";
          studioState.draft.headphones = "none";
        } else if ((targetField === "hat" || targetField === "headphones") && val !== "none" && studioState.draft.scarf === "babushka") {
          studioState.draft.scarf = "none";
        }
        studioState.draft.motion = studioState.draft.motion || "idle";
      } else {
        if (targetField !== "bg") delete studioState.draft.motion;
        studioState.draft[targetField] = optBtn.dataset.avOpt;
      }
      triggerMotionBounce();
      if (callbacks && callbacks.onRerender) callbacks.onRerender();
      return true;
    }

    const presetBtn = e.target.closest("[data-av-preset]");
    if (presetBtn) {
      commitPendingName();
      const found = PRESETS.find((p) => p.id === presetBtn.dataset.avPreset);
      if (found) {
        if (!studioState.draftBySpecies) studioState.draftBySpecies = {};
        if (studioState.draft && studioState.draft.species) {
          studioState.draftBySpecies[studioState.draft.species] = cloneCfg(studioState.draft);
        }
        const nextSp = normalizeSpecies(found.cfg.species);
        const keptName = getSavedCustomNameForSpecies(child, nextSp);
        studioState.draft = Object.assign({}, found.cfg, { customName: keptName });
        triggerMotionBounce();
        if (callbacks && callbacks.onRerender) callbacks.onRerender();
      }
      return true;
    }

    const actBtn = e.target.closest("[data-av-action]");
    if (actBtn) {
      const act = actBtn.dataset.avAction;
      if (act === "edit-name") {
        if (!studioState.draft) startEditing(child);
        studioState.editingName = true;
        studioState.pendingName = studioState.draft.customName || getDefaultSpeciesName(studioState.draft.species);
        if (callbacks && callbacks.onRerender) callbacks.onRerender();
        if (typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
          window.requestAnimationFrame(() => {
            const inp = document.querySelector(".avstudio-page [data-av-name-input]");
            if (inp) {
              inp.focus();
              inp.select();
            }
          });
        }
      } else if (act === "confirm-name") {
        commitPendingName();
        triggerMotionBounce();
        if (callbacks && callbacks.onRerender) callbacks.onRerender();
      } else if (act === "cancel-name") {
        studioState.editingName = false;
        studioState.pendingName = "";
        if (callbacks && callbacks.onRerender) callbacks.onRerender();
      } else if (act === "toggle-motion") {
        studioState.draft.motion = studioState.draft.motion ? "" : "idle";
        studioState.activeCat = "expression";
        if (callbacks && callbacks.onRerender) callbacks.onRerender();
      } else if (act === "back") {
        if (callbacks && callbacks.onBack) callbacks.onBack();
      } else if (act === "reset") {
        studioState.editingName = false;
        studioState.pendingName = "";
        studioState.draft = getSpeciesDefaultConfig(studioState.draft ? studioState.draft.species : getDefaultConfig(child).species);
        if (studioState.draftBySpecies && studioState.draft.species) {
          studioState.draftBySpecies[studioState.draft.species] = cloneCfg(studioState.draft);
        }
        if (callbacks && callbacks.onRerender) callbacks.onRerender();
      } else if (act === "random") {
        commitPendingName();
        if (!studioState.draftBySpecies) studioState.draftBySpecies = {};
        if (studioState.draft && studioState.draft.species) {
          studioState.draftBySpecies[studioState.draft.species] = cloneCfg(studioState.draft);
        }
        const pick = (arr) => arr[Math.floor(Math.random() * arr.length)].id;
        const pickVal = (arr) => arr[Math.floor(Math.random() * arr.length)];
        const pickedSpecies = pick(SPECIES);
        const keptName = getSavedCustomNameForSpecies(child, pickedSpecies);
        if (SPECIES_3D.has(pickedSpecies)) {
          let randHat = pickVal([...HEAD_HATS_3D_IDS]);
          const randScarf = pickVal([...SCARVES_3D_IDS]);
          let randHeadphones = Math.random() < 0.35 ? "headphones" : "none";
          if (randScarf === "babushka") {
            randHat = "none";
            randHeadphones = "none";
          }
          studioState.draft = {
            species: pickedSpecies,
            color: "native",
            expression: "cute",
            hat: randHat,
            scarf: randScarf,
            headphones: randHeadphones,
            glasses: Math.random() < 0.65 ? pickVal([...GLASSES_3D_IDS]) : "none",
            outfit: pickVal([...OUTFITS_3D_IDS]),
            bag: Math.random() < 0.45 ? "backpack" : "none",
            shoes: pickVal([...SHOES_3D_IDS]),
            motion: "idle",
            bg: pick(BACKGROUNDS),
            customName: keptName
          };
          const randAccColors = {};
          ACC_COLOR_SLOTS.forEach((slot) => {
            const it = studioState.draft[slot];
            const pal = it && it !== "none" ? ACC_PALETTES[it] : null;
            randAccColors[slot] = pal && pal.length ? pick(pal) : "default";
          });
          studioState.draft.accColors = randAccColors;
        } else {
          const customPalettes = PALETTES.filter((p) => !p.isNative);
          const pickedColor = Math.random() < 0.7 ? "native" : pick(customPalettes);
          studioState.draft = {
            species: pickedSpecies,
            color: pickedColor,
            expression: pick(EXPRESSIONS),
            hat: pick(HATS),
            glasses: Math.random() < 0.45 ? pick(GLASSES) : "none",
            outfit: pick(OUTFITS),
            bg: pick(BACKGROUNDS),
            customName: keptName
          };
        }
        triggerMotionBounce();
        if (callbacks && callbacks.onRerender) callbacks.onRerender();
      } else if (act === "save") {
        commitPendingName();
        if (child && child.id && studioState.draftBySpecies) {
          const store = loadStore();
          Object.keys(studioState.draftBySpecies).forEach((sp) => {
            if (!studioState.draft || sp !== studioState.draft.species) {
              store[child.id + "::" + sp] = normalizeConfig(
                studioState.draftBySpecies[sp],
                getSpeciesDefaultConfig(sp)
              );
            }
          });
          saveStore(store);
        }
        setConfig(child, studioState.draft);
        if (callbacks && callbacks.onSave) callbacks.onSave(studioState.draft);
      }
      return true;
    }

    return false;
  }

  function handleInput(e) {
    if (e && e.target && e.target.matches && e.target.matches("[data-av-name-input]")) {
      studioState.pendingName = e.target.value;
      return true;
    }
    return false;
  }

  function handleKeydown(e, _child, callbacks) {
    if (!e || !e.target || !e.target.matches || !e.target.matches("[data-av-name-input]")) {
      return false;
    }
    if (e.isComposing || e.keyCode === 229) return true;
    if (e.key === "Enter") {
      e.preventDefault();
      commitPendingName();
      triggerMotionBounce();
      if (callbacks && callbacks.onRerender) callbacks.onRerender();
      return true;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      studioState.editingName = false;
      studioState.pendingName = "";
      if (callbacks && callbacks.onRerender) callbacks.onRerender();
      return true;
    }
    return false;
  }

  /* ------------------------------------------------------------------------
     CHUYỂN ĐỘNG TƯƠNG TÁC THEO CHUỘT CHỈ TRONG XƯỞNG TẠO AVATAR (60FPS)
     ------------------------------------------------------------------------ */
  const studioMotion = {
    rafId: 0,
    listenersReady: false,
    pointerX: 0,
    pointerY: 0,
    pointerActive: false,
    curX: 0,
    curY: 0,
    velX: 0,
    velY: 0,
    popImpulse: 0,
    lastTime: 0,
    blinkStart: 0,
    nextBlinkAt: 0,
    cachedSvg: null,
    cachedLayers: null
  };

  function triggerMotionBounce() {
    studioMotion.popImpulse = 1.0;
  }

  function isSvgVisible(el) {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function getActiveMotionSvg() {
    if (typeof document === "undefined") return null;
    const studioSvgs = document.querySelectorAll("#avatar-studio-page .avstudio-stage-svg[data-av-rig]");
    for (let i = 0; i < studioSvgs.length; i += 1) {
      if (isSvgVisible(studioSvgs[i])) return studioSvgs[i];
    }
    const mapSvgs = document.querySelectorAll(".roadmap-scene .roadmap-mascot-svg[data-av-rig], .rp-ach-hero .roadmap-mascot-svg[data-av-rig]");
    for (let i = 0; i < mapSvgs.length; i += 1) {
      if (isSvgVisible(mapSvgs[i])) return mapSvgs[i];
    }
    return null;
  }

  function ensureMotionListeners() {
    if (studioMotion.listenersReady || typeof window === "undefined") return;
    studioMotion.listenersReady = true;
    window.addEventListener(
      "pointermove",
      (ev) => {
        studioMotion.pointerX = ev.clientX;
        studioMotion.pointerY = ev.clientY;
        studioMotion.pointerActive = true;
        if (!studioMotion.rafId && getActiveMotionSvg()) {
          scheduleStudioMotion();
        }
      },
      { passive: true }
    );
    document.addEventListener("pointerleave", () => {
      studioMotion.pointerActive = false;
    });
    window.addEventListener("blur", () => {
      studioMotion.pointerActive = false;
    });
  }

  function collectRigLayers(svg) {
    const map = {};
    svg.querySelectorAll("[data-av-layer]").forEach((el) => {
      const k = el.getAttribute("data-av-layer");
      if (!map[k]) map[k] = [];
      map[k].push(el);
    });
    return map;
  }

  function setLayerTransform(layers, name, tf) {
    const list = layers[name];
    if (!list) return;
    for (let i = 0; i < list.length; i += 1) {
      list[i].setAttribute("transform", tf);
    }
  }

  function stepStudioMotion(now) {
    studioMotion.rafId = 0;
    if (typeof document === "undefined") return;
    const svg = getActiveMotionSvg();
    if (!svg) {
      studioMotion.cachedSvg = null;
      studioMotion.cachedLayers = null;
      return;
    }

    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    if (studioMotion.cachedSvg !== svg) {
      studioMotion.cachedSvg = svg;
      studioMotion.cachedLayers = collectRigLayers(svg);
      if (!studioMotion.nextBlinkAt) {
        studioMotion.nextBlinkAt = now + 2200 + Math.random() * 1800;
      }
    }

    const ring = svg.closest(".avstudio-stage-ring");
    const mapScene = !ring ? svg.closest(".roadmap-scene, .rp-ach-hero") : null;
    let targetX = 0;
    let targetY = 0;
    if (studioMotion.pointerActive) {
      if (ring) {
        const rect = ring.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const cx = rect.left + rect.width * 0.5;
          const cy = rect.top + rect.height * 0.5;
          const dx = studioMotion.pointerX - cx;
          const dy = studioMotion.pointerY - cy;
          const dist = Math.hypot(dx, dy);
          const normR = Math.max(rect.width * 0.72, 175);
          const maxReach = Math.max(rect.width * 2.7, 540);
          const falloff =
            dist <= maxReach * 0.68
              ? 1
              : Math.max(0, 1 - (dist - maxReach * 0.68) / (maxReach * 0.32));
          targetX = Math.tanh(dx / normR) * falloff;
          targetY = Math.tanh(dy / normR) * falloff;
        }
      } else if (mapScene) {
        const mRect = mapScene.getBoundingClientRect();
        const pad = 48;
        const inMap =
          studioMotion.pointerX >= mRect.left - pad &&
          studioMotion.pointerX <= mRect.right + pad &&
          studioMotion.pointerY >= mRect.top - pad &&
          studioMotion.pointerY <= mRect.bottom + pad;
        if (inMap) {
          const sRect = svg.getBoundingClientRect();
          if (sRect.width > 0 && sRect.height > 0) {
            const cx = sRect.left + sRect.width * 0.5;
            const cy = sRect.top + sRect.height * 0.5;
            const normR = 140;
            targetX = Math.tanh((studioMotion.pointerX - cx) / normR);
            targetY = Math.tanh((studioMotion.pointerY - cy) / normR);
          }
        }
      }
    }

    const dt = studioMotion.lastTime ? Math.min(0.05, Math.max(0.004, (now - studioMotion.lastTime) / 1000)) : 0.016;
    studioMotion.lastTime = now;

    // Frame-rate-independent damped spring physics
    const stiffness = 118;
    const damping = 16.5;
    const ax = (targetX - studioMotion.curX) * stiffness - studioMotion.velX * damping;
    const ay = (targetY - studioMotion.curY) * stiffness - studioMotion.velY * damping;
    studioMotion.velX += ax * dt;
    studioMotion.velY += ay * dt;
    studioMotion.curX += studioMotion.velX * dt;
    studioMotion.curY += studioMotion.velY * dt;

    if (studioMotion.popImpulse > 0.002) {
      studioMotion.popImpulse *= Math.exp(-dt * 8.5);
    } else {
      studioMotion.popImpulse = 0;
    }

    const px = studioMotion.curX;
    const py = studioMotion.curY;
    const t = now * 0.001;
    const breath = Math.sin(t * 2.15);
    const pop = studioMotion.popImpulse * Math.sin((1 - studioMotion.popImpulse) * Math.PI * 1.45);

    // Periodic natural blink (150ms crisp blink)
    if (now >= studioMotion.nextBlinkAt && !studioMotion.blinkStart) {
      studioMotion.blinkStart = now;
    }
    let blinkAmt = 0;
    if (studioMotion.blinkStart) {
      const bp = (now - studioMotion.blinkStart) / 150;
      if (bp >= 1) {
        studioMotion.blinkStart = 0;
        studioMotion.nextBlinkAt = now + 3200 + Math.random() * 2400;
      } else {
        blinkAmt = Math.sin(bp * Math.PI);
      }
    }

    // Subtle 3D perspective stage tilt + sheen glint
    if (ring) {
      svg.style.transform = `perspective(640px) scale(1.03) rotateY(${(px * 6.5).toFixed(2)}deg) rotateX(${(-py * 5.0).toFixed(2)}deg)`;
      ring.style.setProperty("--glint-x", `${(50 + px * 34).toFixed(1)}%`);
      ring.style.setProperty("--glint-y", `${(50 + py * 34).toFixed(1)}%`);
      ring.style.setProperty("--glint-o", `${(0.16 + Math.min(1, Math.hypot(px, py)) * 0.24).toFixed(3)}`);
    } else {
      svg.style.transform = `perspective(520px) rotateY(${(px * 8.0).toFixed(2)}deg) rotateX(${(-py * 6.0).toFixed(2)}deg)`;
    }

    const layers = studioMotion.cachedLayers;
    const rig = svg.getAttribute("data-av-rig");
    const isNeckHat = svg.getAttribute("data-av-neck-hat") === "1";

    // Reverse parallax background (scaled 1.10x around center so edges never expose white)
    setLayerTransform(
      layers,
      "bg",
      `translate(120, 120) scale(1.10) translate(${(-px * 6.5).toFixed(2)}, ${(-py * 5.2).toFixed(2)}) translate(-120, -120)`
    );

    if (rig === "png") {
      const lean = px * 5.8 + py * 0.6;
      const nod = py * 3.8 - breath * 1.2 - pop * 5.5;
      const sx = 1 - breath * 0.007 - pop * 0.02;
      const sy = 1 + breath * 0.011 + pop * 0.036;

      setLayerTransform(
        layers,
        "back-acc",
        `translate(${(px * 2.8).toFixed(2)}, ${(nod + 0.6).toFixed(2)}) translate(120, 175) rotate(${(lean * 0.68).toFixed(2)}) scale(${sx.toFixed(4)}, ${sy.toFixed(4)}) translate(-120, -175)`
      );
      setLayerTransform(
        layers,
        "character",
        `translate(${(px * 4.5).toFixed(2)}, ${nod.toFixed(2)}) translate(120, 216) rotate(${lean.toFixed(2)}) skewX(${(-px * 1.8).toFixed(2)}) scale(${sx.toFixed(4)}, ${sy.toFixed(4)}) translate(-120, -216)`
      );
      setLayerTransform(layers, "expr", `translate(${(px * 3.0).toFixed(2)}, ${(py * 2.4).toFixed(2)})`);
      setLayerTransform(
        layers,
        "outfit",
        `translate(${(px * 5.0).toFixed(2)}, ${(nod + py * 0.5).toFixed(2)}) translate(120, 216) rotate(${lean.toFixed(2)}) skewX(${(-px * 1.6).toFixed(2)}) scale(${sx.toFixed(4)}, ${sy.toFixed(4)}) translate(-120, -216)`
      );
      setLayerTransform(
        layers,
        "glasses",
        `translate(${(px * 6.8).toFixed(2)}, ${(nod + py * 4.8).toFixed(2)}) translate(120, 216) rotate(${(lean * 1.06).toFixed(2)}) translate(-120, -216)`
      );
      setLayerTransform(
        layers,
        "hat",
        isNeckHat
          ? `translate(${(px * 5.2).toFixed(2)}, ${(nod + py * 1.6).toFixed(2)}) translate(120, 216) rotate(${(lean * 1.02).toFixed(2)}) scale(${sx.toFixed(4)}, ${sy.toFixed(4)}) translate(-120, -216)`
          : `translate(${(px * 6.5).toFixed(2)}, ${(nod + py * 3.4 - pop * 2.2).toFixed(2)}) translate(120, 216) rotate(${(lean * 1.12 + studioMotion.velX * 0.45).toFixed(2)}) translate(-120, -216)`
      );

      // Animated eye gaze inside clipped PNG irises/catchlights + natural eyelid blink
      const pupils = layers["pupil-move"];
      if (pupils) {
        for (let i = 0; i < pupils.length; i += 1) {
          const el = pupils[i];
          const mx = Number(el.getAttribute("data-eye-max-x")) || 2.8;
          const my = Number(el.getAttribute("data-eye-max-y")) || 2.4;
          el.setAttribute("transform", `translate(${(px * mx).toFixed(2)}, ${(py * my).toFixed(2)})`);
        }
      }
      const hlList = layers["eye-hl"];
      if (hlList) {
        for (let i = 0; i < hlList.length; i += 1) {
          const el = hlList[i];
          const mx = Number(el.getAttribute("data-eye-max-x")) || 2.6;
          const my = Number(el.getAttribute("data-eye-max-y")) || 2.2;
          el.setAttribute("transform", `translate(${(px * mx).toFixed(2)}, ${(py * my).toFixed(2)})`);
        }
      }
      const lids = layers["eyelid"];
      if (lids) {
        for (let i = 0; i < lids.length; i += 1) {
          const el = lids[i];
          const ly = Number(el.getAttribute("data-lid-y")) || 90;
          el.setAttribute("transform", `translate(0, ${ly}) scale(1, ${blinkAmt.toFixed(3)}) translate(0, ${-ly})`);
        }
      }
    } else if (rig === "vector") {
      const bodyLean = px * 3.8;
      const bsx = 1 - breath * 0.008 - pop * 0.025;
      const bsy = 1 + breath * 0.013 + pop * 0.04;
      const tailWag = Math.sin(t * 2.8) * 5.2 - px * 10.5 - studioMotion.velX * 1.1;

      setLayerTransform(
        layers,
        "shadow",
        `translate(${(px * 2.2).toFixed(2)}, 0) translate(120, 224) scale(${(1 - breath * 0.015).toFixed(4)}, 1) translate(-120, -224)`
      );
      setLayerTransform(
        layers,
        "back-acc",
        `translate(${(px * 2.2).toFixed(2)}, ${(-breath * 0.9 - pop * 3.5).toFixed(2)}) translate(120, 170) rotate(${(px * 3.6).toFixed(2)}) translate(-120, -170)`
      );
      setLayerTransform(layers, "tail", `translate(152, 188) rotate(${tailWag.toFixed(2)}) translate(-152, -188)`);
      setLayerTransform(
        layers,
        "body-group",
        `translate(${(px * 3.0).toFixed(2)}, ${(py * 1.6 - breath * 1.1 - pop * 4.5).toFixed(2)}) translate(120, 222) rotate(${bodyLean.toFixed(2)}) scale(${bsx.toFixed(4)}, ${bsy.toFixed(4)}) translate(-120, -222)`
      );

      // Synchronized left & right shoulder-pivoted arms following look yaw/pitch + breathing
      const rotL = px * 15.0 - py * 9.0 + breath * 2.8 + pop * 16.0;
      const rotR = px * 15.0 + py * 9.0 - breath * 2.8 - pop * 16.0;
      setLayerTransform(
        layers,
        "arm-left",
        `translate(${(px * 1.4).toFixed(2)}, ${(-py * 1.2 - pop * 2.0).toFixed(2)}) translate(82, 152) rotate(${rotL.toFixed(2)}) translate(-82, -152)`
      );
      setLayerTransform(
        layers,
        "arm-right",
        `translate(${(px * 1.4).toFixed(2)}, ${(py * 1.2 - pop * 2.0).toFixed(2)}) translate(158, 152) rotate(${rotR.toFixed(2)}) translate(-158, -152)`
      );

      // Neck-pivoted head + 2.5D depth parallax across ears, forehead markings, eyes & snout/cheeks
      const headRot = px * 7.6 + py * 0.8;
      setLayerTransform(
        layers,
        "head-group",
        `translate(${(px * 5.2).toFixed(2)}, ${(py * 3.6 - breath * 1.3 - pop * 6.0).toFixed(2)}) translate(120, 146) rotate(${headRot.toFixed(2)}) translate(-120, -146)`
      );
      setLayerTransform(
        layers,
        "ears",
        `translate(${(-px * 2.4).toFixed(2)}, ${(-py * 1.6).toFixed(2)}) translate(120, 110) rotate(${(-px * 2.2 + studioMotion.velX * 0.35).toFixed(2)}) translate(-120, -110)`
      );
      setLayerTransform(layers, "markings", `translate(${(px * 1.8).toFixed(2)}, ${(py * 1.4).toFixed(2)})`);
      setLayerTransform(layers, "eyes", `translate(${(px * 4.8).toFixed(2)}, ${(py * 3.6).toFixed(2)})`);
      setLayerTransform(layers, "face-features", `translate(${(px * 5.8).toFixed(2)}, ${(py * 4.2).toFixed(2)})`);
      setLayerTransform(layers, "outfit-front", `translate(${(-px * 1.4).toFixed(2)}, ${(py * 0.6).toFixed(2)})`);
      setLayerTransform(layers, "glasses", `translate(${(px * 6.4).toFixed(2)}, ${(py * 4.6).toFixed(2)})`);
      setLayerTransform(
        layers,
        "hat",
        isNeckHat
          ? `translate(${(-px * 1.8).toFixed(2)}, ${(py * 0.8).toFixed(2)})`
          : `translate(${(px * 3.8).toFixed(2)}, ${(py * 2.6 - pop * 1.8).toFixed(2)}) translate(120, 62) rotate(${(px * 2.5 + studioMotion.velX * 0.5).toFixed(2)}) translate(-120, -62)`
      );

      const hlList = layers["eye-hl"];
      if (hlList) {
        for (let i = 0; i < hlList.length; i += 1) {
          const el = hlList[i];
          const mx = Number(el.getAttribute("data-eye-max-x")) || 3.0;
          const my = Number(el.getAttribute("data-eye-max-y")) || 2.5;
          el.setAttribute("transform", `translate(${(px * mx).toFixed(2)}, ${(py * my).toFixed(2)})`);
        }
      }
      const blinks = layers["eye-blink"];
      if (blinks) {
        const syBlink = 1 - blinkAmt * 0.86;
        for (let i = 0; i < blinks.length; i += 1) {
          blinks[i].setAttribute("transform", `translate(0, 110) scale(1, ${syBlink.toFixed(3)}) translate(0, -110)`);
        }
      }
    }

    studioMotion.rafId = window.requestAnimationFrame(stepStudioMotion);
  }

  function scheduleStudioMotion() {
    ensureMotionListeners();
    if (!studioMotion.rafId && typeof window !== "undefined") {
      studioMotion.lastTime = 0;
      studioMotion.rafId = window.requestAnimationFrame(stepStudioMotion);
    }
  }

  window.TruongNhaAvatar = {
    getConfig,
    getSpeciesConfig,
    getDefaultSpeciesName,
    getDisplayName,
    setConfig,
    switchSpecies,
    renderAvatarHtml,
    renderMiniAvatarHtml,
    renderMascotHtml,
    renderAvatarSvg,
    startEditing,
    renderStudioPage,
    handleClick,
    handleInput,
    handleKeydown
  };
})();
