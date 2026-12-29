/**
 * Theo Dòng Lịch Sử — Nhạc nền Âm hưởng Lịch sử & Nhạc cụ Dân tộc Việt Nam
 * 100% Web Audio API tổng hợp âm sắc Đàn Tranh, Sáo Trúc, Đàn Nguyệt trầm,
 * Trống Chầu & Phách Tre trên hệ Ngũ cung Bắc (Hò - Xự - Xang - Xê - Cống: D - E - G - A - B).
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'tdls_sound_enabled_v1';

  const SoundFX = (() => {
    let ctx = null;
    let masterGain = null;
    let masterLimiter = null;
    let sfxGain = null;
    let bgmGain = null;
    let bgmDry = null;
    let bgmReverb = null;
    let bgmWet = null;
    let resultsMasterGain = null;
    let resultsCueGain = null;
    let resultsInput = null;
    let resultsDry = null;
    let resultsReverb = null;
    let resultsWet = null;
    let noiseBuffer = null;
    let muted = false;
    let unlocked = false;

    const RESULTS_GAIN_TRIM = 0.96;

    try {
      const saved = window.localStorage ? window.localStorage.getItem(STORAGE_KEY) : null;
      if (saved === '0') muted = true;
    } catch (_) {
      // Ignore storage restrictions
    }

    // Hệ Ngũ cung Bắc trên chủ âm D (Hò = D, Xự = E, Xang = G, Xê = A, Cống = B)
    const N = {
      D2: 73.42,
      E2: 82.41,
      G2: 98.0,
      A2: 110.0,
      B2: 123.47,
      D3: 146.83,
      E3: 164.81,
      G3: 196.0,
      A3: 220.0,
      B3: 246.94,
      D4: 293.66,
      E4: 329.63,
      G4: 392.0,
      A4: 440.0,
      B4: 493.88,
      D5: 587.33,
      E5: 659.25,
      G5: 783.99,
      A5: 880.0,
      D6: 1174.66,
    };

    // 88 BPM -> 1 bước móc đơn ~ 0.341s; 256 bước = 32 ô nhịp (~87.27 giây / 2 chu kỳ biến tấu liền mạch)
    const BGM_STEP_SEC = 60 / 88 / 2;
    const TOTAL_STEPS = 256;
    const WARM_GAIN_TRIM = 0.89;
    const BGM_NOMINAL_GAIN = 0.85 * WARM_GAIN_TRIM;
    const BGM_DUCK_GAIN = 0.20;
    const RESULTS_NOMINAL_GAIN = 0.80 * RESULTS_GAIN_TRIM;
    const SFX_NOMINAL_GAIN = 1.85;

    // 1. Dây gảy mềm quãng trung (D3–B4, không đánh gắt trên D5/G5)
    const WARM_PLUCK = [
      // --- Chu kỳ 1: A1 (0..31) Dây gảy dạo câu ấm áp ---
      { f: N.D4, dur: 2, roll: [N.D3, N.A3, N.D4] }, 0, N.B3, N.A3, { f: N.G3, dur: 2, vib: true }, 0, N.E3, N.G3,
      { f: N.A3, dur: 3, grace: N.G3, vib: true }, 0, 0, N.B3, { f: N.G3, dur: 2, vib: true }, 0, N.E3, 0,
      { f: N.D4, dur: 2 }, 0, N.E4, N.G4, { f: N.A4, dur: 2, vib: true }, 0, N.G4, N.E4,
      { f: N.D4, dur: 2, vib: true }, 0, N.B3, N.A3, { f: N.G3, dur: 3, roll: [N.G2, N.D3, N.G3] }, 0, N.A3, N.B3,

      // --- A2 (32..63) Nâng nhẹ khám phá thân thiện ---
      { f: N.A3, dur: 2, roll: [N.A2, N.E3, N.A3], vib: true }, 0, N.B3, N.D4, { f: N.E4, dur: 2, grace: N.D4 }, 0, N.D4, N.B3,
      { f: N.D4, dur: 2 }, 0, N.E4, { f: N.G4, dur: 2, vib: true }, 0, N.E4, N.D4, N.B3,
      { f: N.A3, dur: 2, vib: true }, 0, N.D4, N.B3, { f: N.G3, dur: 2, vib: true }, 0, N.E3, N.G3,
      { f: N.A3, dur: 3, grace: N.G3, vib: true }, 0, 0, N.B3, { f: N.A3, dur: 2 }, 0, N.G3, N.E3,

      // --- B1 (64..95) Rải hợp âm mềm đỡ sáo quãng trung ---
      N.D3, N.A3, N.D4, N.A3, N.G3, N.B3, N.D4, N.B3,
      N.G3, N.D4, N.G4, N.D4, N.A3, N.E4, N.A4, 0,
      N.E3, N.G3, N.B3, N.G3, N.A3, N.E4, N.A4, N.E4,
      N.G3, N.D4, N.G4, N.A4, { f: N.G4, dur: 3, vib: true }, 0, N.E4, N.D4,

      // --- B2 (96..127) Hòa tấu ấm áp kết về A3–D4, nối mượt sang Chu kỳ 2 ---
      { f: N.A3, dur: 2, roll: [N.D3, N.A3] }, 0, N.B3, N.D4, { f: N.E4, dur: 2, grace: N.D4 }, 0, N.D4, N.B3,
      { f: N.A3, dur: 2, vib: true }, 0, N.G3, N.E3, { f: N.G3, dur: 2, vib: true }, 0, N.A3, N.B3,
      { f: N.D4, dur: 2 }, 0, N.B3, N.A3, { f: N.G3, dur: 2, vib: true }, 0, N.E3, N.G3,
      { f: N.D4, dur: 4, roll: [N.D3, N.A3, N.D4] }, 0, 0, 0, 0, N.A3, N.B3, N.D4,

      // --- Chu kỳ 2: A1' (128..159) Đổi nét rải arpeggio êm hơn ---
      N.D3, N.A3, N.E4, N.D4, N.G3, N.D4, N.B3, N.G3,
      { f: N.A3, dur: 2, grace: N.G3 }, 0, N.B3, N.D4, N.G3, N.D4, N.E4, N.D4,
      { f: N.E4, dur: 2, vib: true }, 0, N.G4, N.E4, { f: N.D4, dur: 2, vib: true }, 0, N.B3, N.A3,
      { f: N.G3, dur: 3, roll: [N.G2, N.D3, N.G3] }, 0, 0, N.A3, { f: N.B3, dur: 2 }, 0, N.A3, N.G3,

      // --- A2' (160..191) Đối đáp dịu nhẹ cùng sáo trầm ---
      N.A3, N.E4, N.D4, N.B3, { f: N.G3, dur: 2, roll: [N.G2, N.D3, N.G3] }, 0, N.A3, N.B3,
      N.D4, N.A3, N.E4, N.D4, { f: N.B3, dur: 2, vib: true }, 0, N.A3, N.G3,
      N.E3, N.G3, N.A3, N.B3, { f: N.D4, dur: 2, vib: true }, 0, N.B3, N.A3,
      { f: N.A3, dur: 4, grace: N.G3 }, 0, 0, 0, N.G3, 0, N.E3, N.G3,

      // --- B1' (192..223) Rải quãng rộng ấm áp ---
      N.D3, N.A3, N.D4, N.E4, N.G3, N.D4, N.B3, N.G3,
      N.E3, N.B3, N.E4, N.B3, N.A3, N.E4, N.A3, 0,
      N.G3, N.D4, N.G4, N.D4, N.A3, N.E4, N.G4, N.E4,
      N.D3, N.A3, N.D4, N.E4, { f: N.D4, dur: 3, vib: true }, 0, N.B3, N.A3,

      // --- B2' (224..255) Lắng dịu và bắt nhịp vòng mới (255 -> 0 không ngắt) ---
      { f: N.A3, dur: 2, roll: [N.D3, N.A3] }, 0, N.B3, N.D4, { f: N.B3, dur: 2, grace: N.A3 }, 0, N.A3, N.G3,
      { f: N.G3, dur: 2, vib: true }, 0, N.E3, N.G3, { f: N.A3, dur: 2, vib: true }, 0, N.B3, N.D4,
      { f: N.B3, dur: 2 }, 0, N.A3, N.G3, { f: N.E3, dur: 2, vib: true }, 0, N.G3, N.A3,
      { f: N.D4, dur: 5, roll: [N.D3, N.A3, N.D4] }, 0, 0, 0, 0, N.A3, 0, N.B3,
    ];

    // 2. Sáo Trúc quãng trung (tập trung D4–B4, thoáng chạm D5 1–2 bước nhẹ, không kéo dài nốt cao)
    const WARM_FLUTE = [
      // A1 (0..31)
      0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, { f: N.A4, dur: 3, grace: N.G4 }, 0, 0, 0,
      0, 0, 0, 0, { f: N.D4, dur: 4, grace: N.E4 }, 0, 0, 0,

      // A2 (32..63)
      { f: N.A4, dur: 3, grace: N.G4 }, 0, 0, N.B4, { f: N.G4, dur: 3 }, 0, 0, 0,
      0, 0, 0, 0, { f: N.B4, dur: 3, grace: N.A4 }, 0, 0, 0,
      { f: N.A4, dur: 3 }, 0, 0, N.G4, { f: N.E4, dur: 3 }, 0, 0, 0,
      { f: N.A4, dur: 4, grace: N.G4 }, 0, 0, 0, { f: N.G4, dur: 3 }, 0, 0, 0,

      // B1 (64..95)
      { f: N.D4, dur: 5, grace: N.B3 }, 0, 0, 0, 0, { f: N.E4, dur: 2 }, 0, N.G4,
      { f: N.A4, dur: 4, grace: N.G4 }, 0, 0, 0, { f: N.E4, dur: 4 }, 0, 0, 0,
      { f: N.G4, dur: 3, grace: N.E4 }, 0, 0, N.A4, { f: N.B4, dur: 3 }, 0, 0, N.A4,
      { f: N.G4, dur: 6, grace: N.A4 }, 0, 0, 0, 0, 0, 0, 0,

      // B2 (96..127)
      { f: N.A4, dur: 4, grace: N.G4 }, 0, 0, 0, { f: N.B4, dur: 2 }, 0, { f: N.D5, dur: 2 }, 0,
      { f: N.A4, dur: 4 }, 0, 0, 0, { f: N.G4, dur: 4 }, 0, 0, 0,
      { f: N.A4, dur: 2 }, 0, { f: N.G4, dur: 2 }, 0, { f: N.E4, dur: 4 }, 0, 0, 0,
      { f: N.D4, dur: 5 }, 0, 0, 0, 0, 0, 0, 0,

      // A1' (128..159)
      { f: N.D4, dur: 4, grace: N.B3 }, 0, 0, 0, { f: N.E4, dur: 3, grace: N.D4 }, 0, 0, N.G4,
      { f: N.A4, dur: 4, grace: N.G4 }, 0, 0, 0, { f: N.B4, dur: 3 }, 0, N.A4, 0,
      { f: N.G4, dur: 4, grace: N.E4 }, 0, 0, 0, { f: N.E4, dur: 3 }, 0, N.D4, 0,
      { f: N.G4, dur: 4 }, 0, 0, 0, { f: N.E4, dur: 3 }, 0, 0, 0,

      // A2' (160..191)
      { f: N.A4, dur: 4, grace: N.G4 }, 0, 0, 0, { f: N.G4, dur: 3 }, 0, N.E4, 0,
      { f: N.D4, dur: 4, grace: N.E4 }, 0, 0, 0, { f: N.G4, dur: 4 }, 0, 0, 0,
      { f: N.E4, dur: 3 }, 0, 0, N.G4, { f: N.A4, dur: 3 }, 0, 0, N.B4,
      { f: N.A4, dur: 5, grace: N.G4 }, 0, 0, 0, 0, 0, 0, 0,

      // B1' (192..223)
      { f: N.A4, dur: 4, grace: N.G4 }, 0, 0, 0, { f: N.B4, dur: 3 }, 0, N.A4, 0,
      { f: N.G4, dur: 4, grace: N.E4 }, 0, 0, 0, { f: N.E4, dur: 4 }, 0, 0, 0,
      { f: N.G4, dur: 3 }, 0, 0, N.A4, { f: N.B4, dur: 3, grace: N.A4 }, 0, N.A4, 0,
      { f: N.G4, dur: 5, grace: N.E4 }, 0, 0, 0, 0, 0, 0, 0,

      // B2' (224..255)
      { f: N.A4, dur: 3, grace: N.G4 }, 0, 0, N.B4, { f: N.A4, dur: 3 }, 0, N.G4, 0,
      { f: N.E4, dur: 4, grace: N.D4 }, 0, 0, 0, { f: N.G4, dur: 4 }, 0, 0, 0,
      { f: N.A4, dur: 2 }, 0, N.G4, 0, { f: N.E4, dur: 4 }, 0, 0, 0,
      { f: N.D4, dur: 6, grace: N.E4 }, 0, 0, 0, 0, 0, 0, 0,
    ];

    // 3. Nền dây ấm (Warm Pad quãng trung trầm)
    const WARM_PADS = (() => {
      const arr = Array(TOTAL_STEPS).fill(null);
      const progA = [
        [N.D3, N.A3],
        [N.G3, N.D4],
        [N.A2, N.E3, N.A3],
        [N.G2, N.D3, N.A3],
        [N.A2, N.E3, N.B3],
        [N.G2, N.D3, N.G3],
        [N.E3, N.B3],
        [N.A2, N.E3, N.A3],
      ];
      const progB = [
        [N.D3, N.A3],
        [N.G3, N.D4],
        [N.G2, N.D3, N.B3],
        [N.A2, N.E3, N.A3],
        [N.E3, N.B3],
        [N.A2, N.E3, N.A3],
        [N.G2, N.D3, N.G3],
        [N.D3, N.A3],
      ];
      for (let i = 0; i < 8; i += 1) {
        arr[i * 8] = { notes: progA[i], steps: 8 };
        arr[64 + i * 8] = { notes: progB[i], steps: 8 };
        arr[128 + i * 8] = { notes: progA[i], steps: 8 };
        arr[192 + i * 8] = { notes: progB[i], steps: 8 };
      }
      return arr;
    })();

    // 4. Bè Bass mềm nâng đỡ giai điệu (G2–D3, nốt trầm ấm không ù)
    const WARM_BASS = [
      // A1
      N.D3, 0, 0, 0, N.A2, 0, 0, 0,
      N.A2, 0, 0, 0, N.G2, 0, N.E2, 0,
      N.D3, 0, 0, 0, N.A2, 0, 0, 0,
      N.G2, 0, 0, 0, N.G2, 0, N.A2, 0,

      // A2
      N.A2, 0, 0, N.A2, N.E2, 0, 0, 0,
      N.G2, 0, 0, N.G2, N.B2, 0, N.G2, 0,
      N.A2, 0, 0, 0, N.G2, 0, N.E2, 0,
      N.A2, 0, N.E2, 0, N.A2, 0, N.G2, 0,

      // B1
      N.D3, 0, 0, 0, N.G2, 0, 0, 0,
      N.G2, 0, 0, 0, N.A2, 0, 0, 0,
      N.E2, 0, 0, 0, N.A2, 0, 0, 0,
      N.G2, 0, 0, 0, N.G2, 0, N.A2, 0,

      // B2
      N.D3, 0, 0, N.A2, N.E2, 0, 0, 0,
      N.A2, 0, 0, 0, N.G2, 0, 0, 0,
      N.D3, 0, N.B2, 0, N.G2, 0, N.A2, 0,
      N.D3, 0, 0, 0, N.A2, 0, 0, 0,

      // A1'
      N.D3, 0, 0, 0, N.G2, 0, 0, 0,
      N.A2, 0, 0, 0, N.G2, 0, 0, 0,
      N.E2, 0, 0, 0, N.D3, 0, N.B2, 0,
      N.G2, 0, 0, 0, N.A2, 0, 0, 0,

      // A2'
      N.A2, 0, 0, 0, N.G2, 0, 0, 0,
      N.D3, 0, 0, 0, N.G2, 0, N.B2, 0,
      N.E2, 0, 0, 0, N.D3, 0, N.B2, 0,
      N.A2, 0, 0, 0, N.G2, 0, 0, 0,

      // B1'
      N.D3, 0, 0, 0, N.G2, 0, 0, 0,
      N.E2, 0, 0, 0, N.A2, 0, 0, 0,
      N.G2, 0, 0, 0, N.A2, 0, 0, 0,
      N.D3, 0, 0, 0, N.B2, 0, N.A2, 0,

      // B2'
      N.D3, 0, 0, 0, N.B2, 0, 0, 0,
      N.G2, 0, 0, 0, N.A2, 0, 0, 0,
      N.B2, 0, N.A2, 0, N.E2, 0, N.A2, 0,
      N.D3, 0, 0, 0, N.A2, 0, 0, 0,
    ];

    // 5. Trống nhẹ & gỗ ấm (tiết chế, không gắt)
    const WARM_PERC = [
      // A1
      'D', 0, 0, 0, 0, 0, 'w', 0,
      0, 0, 0, 0, 'D', 0, 0, 0,
      'D', 0, 0, 0, 0, 0, 'w', 0,
      0, 0, 'w', 0, 'D', 0, 0, 0,

      // A2
      'D', 0, 0, 'w', 0, 0, 'w', 0,
      'D', 0, 0, 0, 'D', 0, 'w', 0,
      'D', 0, 0, 'w', 0, 0, 'w', 0,
      'D', 0, 0, 0, 'w', 0, 0, 0,

      // B1
      'D', 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 'w', 0, 0, 0,
      'D', 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 'D', 0, 0, 0,

      // B2
      'D', 0, 0, 'w', 0, 0, 'w', 0,
      'D', 0, 0, 0, 'D', 0, 'w', 0,
      'D', 0, 0, 'w', 'D', 0, 'w', 0,
      'D', 0, 0, 0, 0, 0, 'w', 0,

      // A1'
      'D', 0, 0, 0, 0, 0, 'w', 0,
      0, 0, 0, 0, 'D', 0, 0, 0,
      'D', 0, 0, 0, 0, 0, 'w', 0,
      0, 0, 'w', 0, 'D', 0, 0, 0,

      // A2'
      'D', 0, 0, 'w', 0, 0, 0, 0,
      'D', 0, 0, 0, 'D', 0, 'w', 0,
      'D', 0, 0, 'w', 0, 0, 'w', 0,
      'D', 0, 0, 0, 0, 0, 'w', 0,

      // B1'
      'D', 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 'w', 0, 0, 0,
      'D', 0, 0, 0, 0, 0, 'w', 0,
      0, 0, 0, 0, 'D', 0, 0, 0,

      // B2'
      'D', 0, 0, 'w', 0, 0, 'w', 0,
      'D', 0, 0, 0, 'D', 0, 0, 0,
      'D', 0, 0, 'w', 0, 0, 'w', 0,
      'D', 0, 0, 0, 0, 0, 0, 0,
    ];

    let bgmTimer = null;
    let bgmStep = 0;
    let bgmNextTime = 0;
    let bgmRunning = false;
    let bgmDuckTimer = null;

    // Trạng thái điều phối nhạc nền & nhạc kết quả (không chồng nhạc, không phát lại ngoài ý muốn)
    let musicState = 'bgm'; // 'bgm' | 'results' | 'stopped'
    let resultsPlaying = false;
    let resultsPlayCount = 0;
    let lastResultsVariant = null;
    let lastResultsSessionKey = null;
    let resultsStartTimer = null;
    let resultsEndTimer = null;
    let resultsCleanupTimer = null;
    let transitionTimer = null;
    let transitionToken = 0;
    let overlapCount = 0;
    let activeResultsNodes = [];

    const cooldowns = Object.create(null);

    function createPrng(seed = 0x54444c53) {
      let a = seed >>> 0;
      return () => {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function canPlay(key, minGapMs = 55) {
      const now = performance.now();
      if (cooldowns[key] && now - cooldowns[key] < minGapMs) return false;
      cooldowns[key] = now;
      return true;
    }

    function createNoiseBuffer(c) {
      const rand = createPrng(303);
      const len = Math.floor(c.sampleRate * 0.45);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < len; i += 1) {
        const white = rand() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.22;
      }
      return buf;
    }

    function createHallImpulse(c, { duration = 1.15, damp = 0.72, wetGain = 0.85, seed = 202 } = {}) {
      const rand = createPrng(seed);
      const len = Math.floor(c.sampleRate * duration);
      const impulse = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch += 1) {
        const out = impulse.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < len; i += 1) {
          const t = i / len;
          const env = Math.pow(1 - t, 2.8);
          const fadeIn = Math.min(1, i / Math.max(1, c.sampleRate * 0.012));
          const raw = (rand() * 2 - 1) * env * fadeIn;
          // Warm wooden damping (filter high frequencies in tail)
          lp = lp * damp + raw * (1 - damp);
          out[i] = lp * wetGain;
        }
      }
      return impulse;
    }

    function ensureContext() {
      if (!unlocked) return null;
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();

        masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(muted ? 0 : 0.8, ctx.currentTime);
        try {
          masterLimiter = ctx.createDynamicsCompressor();
          masterLimiter.threshold.setValueAtTime(-2, ctx.currentTime);
          masterLimiter.knee.setValueAtTime(4, ctx.currentTime);
          masterLimiter.ratio.setValueAtTime(10, ctx.currentTime);
          masterLimiter.attack.setValueAtTime(0.003, ctx.currentTime);
          masterLimiter.release.setValueAtTime(0.1, ctx.currentTime);
          masterGain.connect(masterLimiter);
          masterLimiter.connect(ctx.destination);
        } catch (_) {
          masterLimiter = null;
          masterGain.connect(ctx.destination);
        }

        sfxGain = ctx.createGain();
        sfxGain.gain.setValueAtTime(SFX_NOMINAL_GAIN, ctx.currentTime);
        sfxGain.connect(masterGain);

        bgmGain = ctx.createGain();
        bgmGain.gain.setValueAtTime(BGM_NOMINAL_GAIN, ctx.currentTime);
        bgmGain.connect(masterGain);

        const bgmHpf = ctx.createBiquadFilter();
        bgmHpf.type = 'highpass';
        bgmHpf.frequency.setValueAtTime(55, ctx.currentTime);
        bgmHpf.Q.setValueAtTime(0.7, ctx.currentTime);

        const bgmBodyEq = ctx.createBiquadFilter();
        bgmBodyEq.type = 'peaking';
        bgmBodyEq.frequency.setValueAtTime(250, ctx.currentTime);
        bgmBodyEq.Q.setValueAtTime(0.8, ctx.currentTime);
        bgmBodyEq.gain.setValueAtTime(1.6, ctx.currentTime);

        const bgmTameEq = ctx.createBiquadFilter();
        bgmTameEq.type = 'peaking';
        bgmTameEq.frequency.setValueAtTime(3200, ctx.currentTime);
        bgmTameEq.Q.setValueAtTime(0.85, ctx.currentTime);
        bgmTameEq.gain.setValueAtTime(-3.5, ctx.currentTime);

        const bgmLpf = ctx.createBiquadFilter();
        bgmLpf.type = 'lowpass';
        bgmLpf.frequency.setValueAtTime(3400, ctx.currentTime);
        bgmLpf.Q.setValueAtTime(0.65, ctx.currentTime);

        bgmHpf.connect(bgmBodyEq);
        bgmBodyEq.connect(bgmTameEq);
        bgmTameEq.connect(bgmLpf);
        bgmLpf.connect(bgmGain);

        bgmDry = ctx.createGain();
        bgmDry.gain.setValueAtTime(0.80, ctx.currentTime);
        bgmDry.connect(bgmHpf);

        try {
          bgmReverb = ctx.createConvolver();
          bgmReverb.buffer = createHallImpulse(ctx, { duration: 1.35, damp: 0.84, wetGain: 0.78, seed: 404 });
          bgmWet = ctx.createGain();
          bgmWet.gain.setValueAtTime(0.24, ctx.currentTime);
          bgmReverb.connect(bgmWet);
          bgmWet.connect(bgmHpf);
        } catch (_) {
          bgmReverb = null;
          bgmWet = null;
        }

        // Warm Results Bus (âm sắc trung–trầm đồng bộ với bản chỉnh ấm, có cueGain riêng để fade sạch)
        resultsMasterGain = ctx.createGain();
        resultsMasterGain.gain.setValueAtTime(RESULTS_NOMINAL_GAIN, ctx.currentTime);
        resultsMasterGain.connect(masterGain);

        resultsCueGain = ctx.createGain();
        resultsCueGain.gain.setValueAtTime(1.0, ctx.currentTime);
        resultsCueGain.connect(resultsMasterGain);

        const resHpf = ctx.createBiquadFilter();
        resHpf.type = 'highpass';
        resHpf.frequency.setValueAtTime(55, ctx.currentTime);
        resHpf.Q.setValueAtTime(0.7, ctx.currentTime);

        const resBodyEq = ctx.createBiquadFilter();
        resBodyEq.type = 'peaking';
        resBodyEq.frequency.setValueAtTime(250, ctx.currentTime);
        resBodyEq.Q.setValueAtTime(0.8, ctx.currentTime);
        resBodyEq.gain.setValueAtTime(1.6, ctx.currentTime);

        const resTameEq = ctx.createBiquadFilter();
        resTameEq.type = 'peaking';
        resTameEq.frequency.setValueAtTime(3200, ctx.currentTime);
        resTameEq.Q.setValueAtTime(0.85, ctx.currentTime);
        resTameEq.gain.setValueAtTime(-3.5, ctx.currentTime);

        const resLpf = ctx.createBiquadFilter();
        resLpf.type = 'lowpass';
        resLpf.frequency.setValueAtTime(3200, ctx.currentTime);
        resLpf.Q.setValueAtTime(0.65, ctx.currentTime);

        resHpf.connect(resBodyEq);
        resBodyEq.connect(resTameEq);
        resTameEq.connect(resLpf);
        resLpf.connect(resultsCueGain);
        resultsInput = resHpf;

        resultsDry = ctx.createGain();
        resultsDry.gain.setValueAtTime(0.80, ctx.currentTime);
        resultsDry.connect(resultsInput);

        try {
          resultsReverb = ctx.createConvolver();
          resultsReverb.buffer = createHallImpulse(ctx, { duration: 1.35, damp: 0.84, wetGain: 0.78, seed: 404 });
          resultsWet = ctx.createGain();
          resultsWet.gain.setValueAtTime(0.25, ctx.currentTime);
          resultsReverb.connect(resultsWet);
          resultsWet.connect(resultsInput);
        } catch (_) {
          resultsReverb = null;
          resultsWet = null;
        }

        noiseBuffer = createNoiseBuffer(ctx);
      }
      if (ctx.state === 'suspended' && !muted && !document.hidden) {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    function connectToBgmSpace(node, sendReverb = true) {
      if (bgmDry) node.connect(bgmDry);
      if (sendReverb && bgmReverb) node.connect(bgmReverb);
    }

    function connectToResultsSpace(node, sendReverb = true) {
      if (resultsDry) node.connect(resultsDry);
      if (sendReverb && resultsReverb) node.connect(resultsReverb);
    }

    function unlock() {
      unlocked = true;
      ensureContext();
    }

    // --- Nhạc cụ 1: Đàn Tranh (gảy dây thanh thoát, có luyến & rung nhẹ) ---
    function playDanTranhNote(freq, atTime, { duration = 0.85, gainPeak = 0.12, graceFreq = 0, vibrato = false, toMaster = false } = {}) {
      const c = ensureContext();
      if (!c || muted) return;

      // Dây chính (sawtooth + triangle qua bộ lọc cộng hưởng thùng đàn giảm nhanh tạo tiếng gảy)
      const osc1 = c.createOscillator();
      const osc2 = c.createOscillator();
      const filter = c.createBiquadFilter();
      const g = c.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'triangle';

      const startF = graceFreq > 0 ? graceFreq : freq;
      osc1.frequency.setValueAtTime(startF, atTime);
      osc2.frequency.setValueAtTime(startF * 2, atTime);
      if (graceFreq > 0 && graceFreq !== freq) {
        osc1.frequency.exponentialRampToValueAtTime(freq, atTime + 0.055);
        osc2.frequency.exponentialRampToValueAtTime(freq * 2, atTime + 0.055);
      }

      // Rung dây truyền thống (nhấn nhẹ sau khi gảy 0.12s)
      if (vibrato && duration >= 0.45) {
        const lfo = c.createOscillator();
        const lfoGain = c.createGain();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(5.5, atTime);
        lfoGain.gain.setValueAtTime(0.001, atTime);
        lfoGain.gain.linearRampToValueAtTime(freq * 0.0085, atTime + 0.16);
        lfoGain.gain.exponentialRampToValueAtTime(0.001, atTime + duration);
        lfo.connect(lfoGain);
        lfoGain.connect(osc1.frequency);
        lfo.start(atTime);
        lfo.stop(atTime + duration + 0.03);
      }

      const osc2Gain = c.createGain();
      osc2Gain.gain.setValueAtTime(0.28, atTime);

      filter.type = 'lowpass';
      filter.Q.setValueAtTime(1.6, atTime);
      filter.frequency.setValueAtTime(Math.min(4800, freq * 6.5), atTime);
      filter.frequency.exponentialRampToValueAtTime(Math.max(650, freq * 1.85), atTime + 0.22);

      g.gain.setValueAtTime(0.0001, atTime);
      g.gain.linearRampToValueAtTime(gainPeak, atTime + 0.008);
      g.gain.exponentialRampToValueAtTime(gainPeak * 0.42, atTime + 0.16);
      g.gain.exponentialRampToValueAtTime(0.0001, atTime + duration);

      osc1.connect(filter);
      osc2.connect(osc2Gain);
      osc2Gain.connect(filter);
      filter.connect(g);

      if (toMaster) {
        g.connect(sfxGain || masterGain);
      } else {
        connectToBgmSpace(g);
      }

      osc1.start(atTime);
      osc2.start(atTime);
      osc1.stop(atTime + duration + 0.03);
      osc2.stop(atTime + duration + 0.03);

      // Tiếng móng gảy nhẹ đầu nốt (pluck transient)
      if (noiseBuffer) {
        const nSrc = c.createBufferSource();
        nSrc.buffer = noiseBuffer;
        const nBp = c.createBiquadFilter();
        nBp.type = 'bandpass';
        nBp.frequency.setValueAtTime(Math.min(3600, freq * 4.2), atTime);
        nBp.Q.setValueAtTime(2.4, atTime);
        const nGain = c.createGain();
        nGain.gain.setValueAtTime(gainPeak * 0.35, atTime);
        nGain.gain.exponentialRampToValueAtTime(0.0001, atTime + 0.022);
        nSrc.connect(nBp);
        nBp.connect(nGain);
        if (toMaster) {
          nGain.connect(sfxGain || masterGain);
        } else if (bgmDry) {
          nGain.connect(bgmDry);
        }
        nSrc.start(atTime);
        nSrc.stop(atTime + 0.028);
      }
    }

    // --- Nhạc cụ nền trầm ấm (KHÔNG dùng sawtooth/square trực tiếp, giữ quãng trung rõ ràng & ấm) ---
    function playWarmPluck(freq, atTime, { duration = 1.0, gainPeak = 0.095, graceFreq = 0, vibrato = false } = {}) {
      const c = ensureContext();
      if (!c || muted) return;

      const tri = c.createOscillator();
      const sin = c.createOscillator();
      const over = c.createOscillator();
      tri.type = 'triangle';
      sin.type = 'sine';
      over.type = 'sine';

      const startF = graceFreq > 0 ? graceFreq : freq;
      tri.frequency.setValueAtTime(startF, atTime);
      sin.frequency.setValueAtTime(startF, atTime);
      over.frequency.setValueAtTime(startF * 2, atTime);
      if (graceFreq > 0 && graceFreq !== freq) {
        tri.frequency.exponentialRampToValueAtTime(freq, atTime + 0.065);
        sin.frequency.exponentialRampToValueAtTime(freq, atTime + 0.065);
        over.frequency.exponentialRampToValueAtTime(freq * 2, atTime + 0.065);
      }

      if (vibrato && duration >= 0.45) {
        const lfo = c.createOscillator();
        const lfoGain = c.createGain();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(4.7, atTime);
        lfoGain.gain.setValueAtTime(0.001, atTime);
        lfoGain.gain.linearRampToValueAtTime(freq * 0.0055, atTime + 0.18);
        lfoGain.gain.exponentialRampToValueAtTime(0.001, atTime + duration);
        lfo.connect(lfoGain);
        lfoGain.connect(tri.frequency);
        lfoGain.connect(sin.frequency);
        lfo.start(atTime);
        lfo.stop(atTime + duration + 0.04);
      }

      const triGain = c.createGain();
      const sinGain = c.createGain();
      const overGain = c.createGain();
      triGain.gain.setValueAtTime(0.56, atTime);
      sinGain.gain.setValueAtTime(0.44, atTime);
      overGain.gain.setValueAtTime(0.24, atTime);

      const lp1 = c.createBiquadFilter();
      lp1.type = 'lowpass';
      lp1.Q.setValueAtTime(0.7, atTime);
      const cutStart = Math.min(2450, freq * 4.8);
      const cutEnd = Math.max(920, freq * 2.25);
      lp1.frequency.setValueAtTime(cutStart, atTime);
      lp1.frequency.exponentialRampToValueAtTime(cutEnd, atTime + 0.24);

      const g = c.createGain();
      const attack = 0.016;
      const tailHold = Math.max(atTime + attack + 0.02, atTime + duration * 0.25);
      g.gain.setValueAtTime(0.0001, atTime);
      g.gain.linearRampToValueAtTime(gainPeak, atTime + attack);
      g.gain.exponentialRampToValueAtTime(gainPeak * 0.48, tailHold);
      g.gain.exponentialRampToValueAtTime(0.0001, atTime + duration);

      tri.connect(triGain);
      sin.connect(sinGain);
      over.connect(overGain);
      triGain.connect(lp1);
      sinGain.connect(lp1);
      overGain.connect(lp1);
      lp1.connect(g);
      connectToBgmSpace(g, true);

      tri.start(atTime);
      sin.start(atTime);
      over.start(atTime);
      tri.stop(atTime + duration + 0.04);
      sin.stop(atTime + duration + 0.04);
      over.stop(atTime + duration + 0.04);
    }

    function playWarmFlute(freq, atTime, { duration = 1.25, gainPeak = 0.095, graceFreq = 0 } = {}) {
      const c = ensureContext();
      if (!c || muted) return;

      const sin = c.createOscillator();
      const tri = c.createOscillator();
      const harm2 = c.createOscillator();
      sin.type = 'sine';
      tri.type = 'triangle';
      harm2.type = 'sine';

      const startF = graceFreq > 0 ? graceFreq : freq;
      sin.frequency.setValueAtTime(startF, atTime);
      tri.frequency.setValueAtTime(startF, atTime);
      harm2.frequency.setValueAtTime(startF * 2, atTime);
      if (graceFreq > 0 && graceFreq !== freq) {
        sin.frequency.exponentialRampToValueAtTime(freq, atTime + 0.11);
        tri.frequency.exponentialRampToValueAtTime(freq, atTime + 0.11);
        harm2.frequency.exponentialRampToValueAtTime(freq * 2, atTime + 0.11);
      }

      const lfo = c.createOscillator();
      const lfoGain = c.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(4.6, atTime);
      lfoGain.gain.setValueAtTime(0.001, atTime);
      lfoGain.gain.linearRampToValueAtTime(freq * 0.0055, atTime + Math.min(0.32, duration * 0.38));
      lfo.connect(lfoGain);
      lfoGain.connect(sin.frequency);
      lfoGain.connect(tri.frequency);

      const triHarm = c.createGain();
      triHarm.gain.setValueAtTime(0.16, atTime);
      const harm2Gain = c.createGain();
      harm2Gain.gain.setValueAtTime(0.135, atTime);

      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.setValueAtTime(0.65, atTime);
      lp.frequency.setValueAtTime(Math.min(2500, freq * 3.8), atTime);

      const attack = Math.min(0.115, Math.max(0.075, duration * 0.24));
      const release = Math.min(0.28, duration * 0.34);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, atTime);
      g.gain.linearRampToValueAtTime(gainPeak, atTime + attack);
      g.gain.setValueAtTime(gainPeak * 0.92, Math.max(atTime + attack + 0.02, atTime + duration - release));
      g.gain.exponentialRampToValueAtTime(0.0001, atTime + duration);

      sin.connect(lp);
      tri.connect(triHarm);
      harm2.connect(harm2Gain);
      triHarm.connect(lp);
      harm2Gain.connect(lp);
      lp.connect(g);
      connectToBgmSpace(g, true);

      sin.start(atTime);
      tri.start(atTime);
      harm2.start(atTime);
      lfo.start(atTime);
      sin.stop(atTime + duration + 0.04);
      tri.stop(atTime + duration + 0.04);
      harm2.stop(atTime + duration + 0.04);
      lfo.stop(atTime + duration + 0.04);

      if (noiseBuffer) {
        const breath = c.createBufferSource();
        breath.buffer = noiseBuffer;
        breath.loop = true;
        const bp = c.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(Math.min(1650, freq * 1.9), atTime);
        bp.Q.setValueAtTime(2.6, atTime);
        const bg = c.createGain();
        bg.gain.setValueAtTime(0.0001, atTime);
        bg.gain.linearRampToValueAtTime(gainPeak * 0.06, atTime + attack);
        bg.gain.exponentialRampToValueAtTime(0.0001, atTime + duration);
        breath.connect(bp);
        bp.connect(bg);
        connectToBgmSpace(bg, true);
        breath.start(atTime);
        breath.stop(atTime + duration + 0.03);
      }
    }

    function playWarmPad(notes, atTime, totalDur, gainScale = 1.0, extraOverlap = 0.55) {
      const c = ensureContext();
      if (!c || muted) return;

      const dur = totalDur + extraOverlap;
      const hpf = c.createBiquadFilter();
      hpf.type = 'highpass';
      hpf.frequency.setValueAtTime(140, atTime);
      hpf.Q.setValueAtTime(0.7, atTime);

      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(640, atTime);
      lp.Q.setValueAtTime(0.65, atTime);

      const g = c.createGain();
      const peak = (0.038 * gainScale) / Math.sqrt(Math.max(1, notes.length));
      const attack = Math.min(0.62, dur * 0.25);
      const release = Math.min(0.95, dur * 0.36);
      g.gain.setValueAtTime(0.0001, atTime);
      g.gain.linearRampToValueAtTime(peak, atTime + attack);
      g.gain.setValueAtTime(peak * 0.94, Math.max(atTime + attack + 0.05, atTime + dur - release));
      g.gain.exponentialRampToValueAtTime(0.0001, atTime + dur);

      hpf.connect(lp);
      lp.connect(g);
      connectToBgmSpace(g, true);

      notes.forEach((f) => {
        const tri = c.createOscillator();
        const sin = c.createOscillator();
        tri.type = 'triangle';
        sin.type = 'sine';
        tri.frequency.setValueAtTime(f, atTime);
        sin.frequency.setValueAtTime(f, atTime);
        tri.detune.setValueAtTime(-3.5, atTime);
        sin.detune.setValueAtTime(3.5, atTime);

        const tg = c.createGain();
        tg.gain.setValueAtTime(0.42, atTime);
        tri.connect(tg);
        tg.connect(hpf);
        sin.connect(hpf);

        tri.start(atTime);
        sin.start(atTime);
        tri.stop(atTime + dur + 0.05);
        sin.stop(atTime + dur + 0.05);
      });
    }

    function playWarmBass(freq, atTime, duration = 1.05, gainPeak = 0.072) {
      const c = ensureContext();
      if (!c || muted) return;

      const sub = c.createOscillator();
      const body = c.createOscillator();
      sub.type = 'sine';
      body.type = 'triangle';
      sub.frequency.setValueAtTime(freq, atTime);
      body.frequency.setValueAtTime(freq < 95 ? freq * 2 : freq, atTime);

      const bodyGain = c.createGain();
      bodyGain.gain.setValueAtTime(freq < 95 ? 0.34 : 0.4, atTime);

      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.setValueAtTime(0.65, atTime);
      lp.frequency.setValueAtTime(330, atTime);
      lp.frequency.exponentialRampToValueAtTime(185, atTime + 0.45);

      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, atTime);
      g.gain.linearRampToValueAtTime(gainPeak, atTime + 0.028);
      g.gain.exponentialRampToValueAtTime(gainPeak * 0.56, atTime + duration * 0.38);
      g.gain.exponentialRampToValueAtTime(0.0001, atTime + duration);

      sub.connect(lp);
      body.connect(bodyGain);
      bodyGain.connect(lp);
      lp.connect(g);
      connectToBgmSpace(g, false);

      sub.start(atTime);
      body.start(atTime);
      sub.stop(atTime + duration + 0.04);
      body.stop(atTime + duration + 0.04);
    }

    function playWarmDrum(atTime, gainPeak = 0.105) {
      const c = ensureContext();
      if (!c || muted) return;

      const osc = c.createOscillator();
      const lp = c.createBiquadFilter();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(96, atTime);
      osc.frequency.exponentialRampToValueAtTime(62, atTime + 0.22);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(185, atTime);
      lp.Q.setValueAtTime(0.7, atTime);

      g.gain.setValueAtTime(0.0001, atTime);
      g.gain.linearRampToValueAtTime(gainPeak, atTime + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, atTime + 0.36);

      osc.connect(lp);
      lp.connect(g);
      connectToBgmSpace(g, true);
      osc.start(atTime);
      osc.stop(atTime + 0.38);
    }

    function playWarmWood(atTime) {
      const c = ensureContext();
      if (!c || muted) return;

      const sin = c.createOscillator();
      const tri = c.createOscillator();
      const lp = c.createBiquadFilter();
      const g = c.createGain();
      sin.type = 'sine';
      tri.type = 'triangle';
      sin.frequency.setValueAtTime(360, atTime);
      sin.frequency.exponentialRampToValueAtTime(255, atTime + 0.05);
      tri.frequency.setValueAtTime(360, atTime);
      tri.frequency.exponentialRampToValueAtTime(255, atTime + 0.05);

      const tg = c.createGain();
      tg.gain.setValueAtTime(0.35, atTime);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(580, atTime);
      lp.Q.setValueAtTime(0.7, atTime);

      g.gain.setValueAtTime(0.0001, atTime);
      g.gain.linearRampToValueAtTime(0.026, atTime + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, atTime + 0.068);

      sin.connect(lp);
      tri.connect(tg);
      tg.connect(lp);
      lp.connect(g);
      connectToBgmSpace(g, true);
      sin.start(atTime);
      tri.start(atTime);
      sin.stop(atTime + 0.08);
      tri.stop(atTime + 0.08);
    }

    // --- Hiệu ứng Trống trầm hào khí cho SFX hết giờ (nối thẳng ra masterGain) ---
    function playTrongTram(atTime) {
      const c = ensureContext();
      if (!c || muted) return;

      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(92, atTime);
      osc.frequency.exponentialRampToValueAtTime(46, atTime + 0.24);

      g.gain.setValueAtTime(0.0001, atTime);
      g.gain.linearRampToValueAtTime(0.14, atTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, atTime + 0.34);

      osc.connect(g);
      const dst = sfxGain || masterGain;
      if (dst) g.connect(dst);
      osc.start(atTime);
      osc.stop(atTime + 0.36);
    }

    function tone({
      freq,
      endFreq = null,
      type = 'sine',
      gainPeak = 0.16,
      duration = 0.12,
      delay = 0,
      targetGain = null,
    }) {
      const c = ensureContext();
      if (!c || muted) return;
      const t0 = c.currentTime + delay;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
      }
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(gainPeak, t0 + Math.min(0.015, duration * 0.25));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(g);
      g.connect(targetGain || sfxGain || masterGain);
      osc.start(t0);
      osc.stop(t0 + duration + 0.02);
    }

    function scheduleBgmStep(stepIdx, atTime) {
      if (!ctx || !bgmGain || muted) return;
      const idx = stepIdx % TOTAL_STEPS;
      const inFluteLeadSection = (idx >= 64 && idx < 112) || (idx >= 128 && idx < 240);

      // 1. Nền dây ấm (Warm Pad)
      const pad = WARM_PADS[idx];
      if (pad) {
        playWarmPad(pad.notes, atTime, BGM_STEP_SEC * pad.steps);
      }

      // 2. Dây gảy mềm quãng trung
      const pluck = WARM_PLUCK[idx];
      if (pluck) {
        const arpPeak = inFluteLeadSection ? 0.052 : 0.082;
        if (typeof pluck === 'number') {
          playWarmPluck(pluck, atTime, {
            duration: BGM_STEP_SEC * 2.1,
            gainPeak: arpPeak,
          });
        } else if (Array.isArray(pluck.roll)) {
          pluck.roll.forEach((rf, rIdx) => {
            playWarmPluck(rf, atTime + rIdx * 0.044, {
              duration: BGM_STEP_SEC * (pluck.dur || 2) * 1.28,
              gainPeak: rIdx === pluck.roll.length - 1 ? 0.086 : 0.048,
              vibrato: Boolean(pluck.vib) && rIdx === pluck.roll.length - 1,
            });
          });
        } else {
          playWarmPluck(pluck.f, atTime, {
            duration: BGM_STEP_SEC * (pluck.dur || 2) * 1.28,
            gainPeak: 0.086,
            graceFreq: pluck.grace || 0,
            vibrato: Boolean(pluck.vib),
          });
        }
      }

      // 3. Tiếng Sáo Trúc quãng trung ấm áp
      const flute = WARM_FLUTE[idx];
      if (flute) {
        const f = typeof flute === 'number' ? flute : flute.f;
        const durSteps = typeof flute === 'number' ? 2 : flute.dur || 3;
        const grace = typeof flute === 'object' && flute.grace ? flute.grace : 0;
        playWarmFlute(f, atTime, {
          duration: BGM_STEP_SEC * durSteps * 1.02,
          gainPeak: 0.088,
          graceFreq: grace,
        });
      }

      // 4. Bè Bass mềm
      const bass = WARM_BASS[idx];
      if (bass > 0) {
        playWarmBass(bass, atTime, BGM_STEP_SEC * 3.1);
      }

      // 5. Trống nhẹ & gỗ ấm
      const perc = WARM_PERC[idx];
      if (perc === 'D') playWarmDrum(atTime);
      else if (perc === 'w') playWarmWood(atTime);
    }

    function tickBgm() {
      if (!bgmRunning || !ctx || muted) return;
      const horizon = ctx.currentTime + 0.28;
      if (bgmNextTime < ctx.currentTime) {
        bgmNextTime = ctx.currentTime + 0.04;
      }
      while (bgmNextTime < horizon) {
        scheduleBgmStep(bgmStep, bgmNextTime);
        bgmNextTime += BGM_STEP_SEC;
        bgmStep = (bgmStep + 1) % TOTAL_STEPS;
      }
    }

    function clearResultsTimers() {
      if (resultsStartTimer) {
        window.clearTimeout(resultsStartTimer);
        resultsStartTimer = null;
      }
      if (resultsEndTimer) {
        window.clearTimeout(resultsEndTimer);
        resultsEndTimer = null;
      }
      if (resultsCleanupTimer) {
        window.clearTimeout(resultsCleanupTimer);
        resultsCleanupTimer = null;
      }
    }

    function stopResultsNodesImmediate(nodes) {
      nodes.forEach((node) => {
        try {
          if (typeof node.stop === 'function') node.stop(0);
        } catch (_) {
          // Ignore already stopped
        }
        try {
          if (typeof node.disconnect === 'function') node.disconnect();
        } catch (_) {
          // Ignore
        }
      });
    }

    function stopResultsMusic({ fadeMs = 200 } = {}) {
      clearResultsTimers();
      resultsPlaying = false;
      const nodesToStop = activeResultsNodes.slice();
      activeResultsNodes = [];

      if (ctx && resultsCueGain) {
        const now = ctx.currentTime;
        const fadeSec = Math.max(0.04, fadeMs / 1000);
        resultsCueGain.gain.cancelScheduledValues(now);
        resultsCueGain.gain.setValueAtTime(Math.max(0.0001, resultsCueGain.gain.value), now);
        resultsCueGain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
        if (nodesToStop.length > 0) {
          resultsCleanupTimer = window.setTimeout(() => {
            resultsCleanupTimer = null;
            stopResultsNodesImmediate(nodesToStop);
          }, fadeMs + 30);
        }
      } else {
        stopResultsNodesImmediate(nodesToStop);
      }
    }

    function startBgm({ fadeInMs = 260, force = false } = {}) {
      if (muted) return;
      if (!force && (musicState === 'results' || musicState === 'stopped')) return;
      musicState = 'bgm';
      const c = ensureContext();
      if (!c) return;
      if (resultsPlaying) {
        overlapCount += 1;
        stopResultsMusic({ fadeMs: 120 });
      }
      if (bgmGain) {
        const now = c.currentTime;
        const fadeSec = Math.max(0.05, fadeInMs / 1000);
        bgmGain.gain.cancelScheduledValues(now);
        const startVal = bgmRunning ? Math.max(0.0001, bgmGain.gain.value) : 0.0001;
        bgmGain.gain.setValueAtTime(startVal, now);
        bgmGain.gain.linearRampToValueAtTime(BGM_NOMINAL_GAIN, now + fadeSec);
      }
      if (bgmRunning) return;
      bgmRunning = true;
      bgmNextTime = c.currentTime + 0.06;
      bgmTimer = window.setInterval(tickBgm, 90);
    }

    function stopBgm({ fadeMs = 220 } = {}) {
      bgmRunning = false;
      if (bgmTimer) {
        window.clearInterval(bgmTimer);
        bgmTimer = null;
      }
      if (bgmDuckTimer) {
        window.clearTimeout(bgmDuckTimer);
        bgmDuckTimer = null;
      }
      if (ctx && bgmGain) {
        const now = ctx.currentTime;
        const fadeSec = Math.max(0.04, fadeMs / 1000);
        bgmGain.gain.cancelScheduledValues(now);
        bgmGain.gain.setValueAtTime(Math.max(0.0001, bgmGain.gain.value), now);
        bgmGain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
      }
    }

    function duckBgm(ms = 900) {
      if (!ctx || !bgmGain || !bgmRunning || musicState !== 'bgm') return;
      const now = ctx.currentTime;
      bgmGain.gain.cancelScheduledValues(now);
      bgmGain.gain.setTargetAtTime(BGM_DUCK_GAIN, now, 0.04);
      if (bgmDuckTimer) window.clearTimeout(bgmDuckTimer);
      bgmDuckTimer = window.setTimeout(() => {
        if (!ctx || !bgmGain || !bgmRunning || musicState !== 'bgm') return;
        bgmGain.gain.setTargetAtTime(BGM_NOMINAL_GAIN, ctx.currentTime, 0.18);
      }, ms);
    }

    // --- Nhạc cụ trầm ấm dành riêng cho Nhạc Màn Kết Quả (đồng bộ âm sắc ấm) ---
    function trackResultNode(node) {
      activeResultsNodes.push(node);
    }

    function playWarmResultPluck(c, freq, atTime, { duration = 0.95, gainPeak = 0.088, graceFreq = 0, vibrato = false } = {}) {
      const tri = c.createOscillator();
      const sin = c.createOscillator();
      const over = c.createOscillator();
      tri.type = 'triangle';
      sin.type = 'sine';
      over.type = 'sine';

      const startF = graceFreq > 0 ? graceFreq : freq;
      tri.frequency.setValueAtTime(startF, atTime);
      sin.frequency.setValueAtTime(startF, atTime);
      over.frequency.setValueAtTime(startF * 2, atTime);
      if (graceFreq > 0 && graceFreq !== freq) {
        tri.frequency.exponentialRampToValueAtTime(freq, atTime + 0.065);
        sin.frequency.exponentialRampToValueAtTime(freq, atTime + 0.065);
        over.frequency.exponentialRampToValueAtTime(freq * 2, atTime + 0.065);
      }

      if (vibrato && duration >= 0.45) {
        const lfo = c.createOscillator();
        const lfoGain = c.createGain();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(4.6, atTime);
        lfoGain.gain.setValueAtTime(0.001, atTime);
        lfoGain.gain.linearRampToValueAtTime(freq * 0.005, atTime + 0.18);
        lfoGain.gain.exponentialRampToValueAtTime(0.001, atTime + duration);
        lfo.connect(lfoGain);
        lfoGain.connect(tri.frequency);
        lfoGain.connect(sin.frequency);
        lfo.start(atTime);
        lfo.stop(atTime + duration + 0.04);
        trackResultNode(lfo);
      }

      const triGain = c.createGain();
      const sinGain = c.createGain();
      const overGain = c.createGain();
      triGain.gain.setValueAtTime(0.56, atTime);
      sinGain.gain.setValueAtTime(0.44, atTime);
      overGain.gain.setValueAtTime(0.22, atTime);

      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.setValueAtTime(0.7, atTime);
      lp.frequency.setValueAtTime(Math.min(2350, freq * 4.5), atTime);
      lp.frequency.exponentialRampToValueAtTime(Math.max(880, freq * 2.1), atTime + 0.24);

      const g = c.createGain();
      const attack = 0.018;
      g.gain.setValueAtTime(0.0001, atTime);
      g.gain.linearRampToValueAtTime(gainPeak, atTime + attack);
      g.gain.exponentialRampToValueAtTime(gainPeak * 0.48, Math.max(atTime + attack + 0.02, atTime + duration * 0.26));
      g.gain.exponentialRampToValueAtTime(0.0001, atTime + duration);

      tri.connect(triGain);
      sin.connect(sinGain);
      over.connect(overGain);
      triGain.connect(lp);
      sinGain.connect(lp);
      overGain.connect(lp);
      lp.connect(g);
      connectToResultsSpace(g, true);

      tri.start(atTime);
      sin.start(atTime);
      over.start(atTime);
      tri.stop(atTime + duration + 0.04);
      sin.stop(atTime + duration + 0.04);
      over.stop(atTime + duration + 0.04);
      trackResultNode(tri);
      trackResultNode(sin);
      trackResultNode(over);
    }

    function playWarmResultFlute(c, freq, atTime, { duration = 1.15, gainPeak = 0.09, graceFreq = 0 } = {}) {
      const sin = c.createOscillator();
      const tri = c.createOscillator();
      const harm2 = c.createOscillator();
      sin.type = 'sine';
      tri.type = 'triangle';
      harm2.type = 'sine';

      const startF = graceFreq > 0 ? graceFreq : freq;
      sin.frequency.setValueAtTime(startF, atTime);
      tri.frequency.setValueAtTime(startF, atTime);
      harm2.frequency.setValueAtTime(startF * 2, atTime);
      if (graceFreq > 0 && graceFreq !== freq) {
        sin.frequency.exponentialRampToValueAtTime(freq, atTime + 0.1);
        tri.frequency.exponentialRampToValueAtTime(freq, atTime + 0.1);
        harm2.frequency.exponentialRampToValueAtTime(freq * 2, atTime + 0.1);
      }

      const lfo = c.createOscillator();
      const lfoGain = c.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(4.6, atTime);
      lfoGain.gain.setValueAtTime(0.001, atTime);
      lfoGain.gain.linearRampToValueAtTime(freq * 0.0055, atTime + Math.min(0.3, duration * 0.36));
      lfo.connect(lfoGain);
      lfoGain.connect(sin.frequency);
      lfoGain.connect(tri.frequency);

      const triHarm = c.createGain();
      triHarm.gain.setValueAtTime(0.15, atTime);
      const harm2Gain = c.createGain();
      harm2Gain.gain.setValueAtTime(0.12, atTime);

      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.setValueAtTime(0.65, atTime);
      lp.frequency.setValueAtTime(Math.min(2400, freq * 3.6), atTime);

      const attack = Math.min(0.11, Math.max(0.075, duration * 0.24));
      const release = Math.min(0.32, duration * 0.35);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, atTime);
      g.gain.linearRampToValueAtTime(gainPeak, atTime + attack);
      g.gain.setValueAtTime(gainPeak * 0.92, Math.max(atTime + attack + 0.02, atTime + duration - release));
      g.gain.exponentialRampToValueAtTime(0.0001, atTime + duration);

      sin.connect(lp);
      tri.connect(triHarm);
      harm2.connect(harm2Gain);
      triHarm.connect(lp);
      harm2Gain.connect(lp);
      lp.connect(g);
      connectToResultsSpace(g, true);

      sin.start(atTime);
      tri.start(atTime);
      harm2.start(atTime);
      lfo.start(atTime);
      sin.stop(atTime + duration + 0.04);
      tri.stop(atTime + duration + 0.04);
      harm2.stop(atTime + duration + 0.04);
      lfo.stop(atTime + duration + 0.04);
      trackResultNode(sin);
      trackResultNode(tri);
      trackResultNode(harm2);
      trackResultNode(lfo);

      if (noiseBuffer) {
        const breath = c.createBufferSource();
        breath.buffer = noiseBuffer;
        breath.loop = true;
        const bp = c.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(Math.min(1600, freq * 1.85), atTime);
        bp.Q.setValueAtTime(2.6, atTime);
        const bg = c.createGain();
        bg.gain.setValueAtTime(0.0001, atTime);
        bg.gain.linearRampToValueAtTime(gainPeak * 0.055, atTime + attack);
        bg.gain.exponentialRampToValueAtTime(0.0001, atTime + duration);
        breath.connect(bp);
        bp.connect(bg);
        connectToResultsSpace(bg, true);
        breath.start(atTime);
        breath.stop(atTime + duration + 0.03);
        trackResultNode(breath);
      }
    }

    function playWarmResultPad(c, notes, atTime, dur, gainScale = 1.0) {
      const hpf = c.createBiquadFilter();
      hpf.type = 'highpass';
      hpf.frequency.setValueAtTime(140, atTime);
      hpf.Q.setValueAtTime(0.7, atTime);

      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(650, atTime);
      lp.Q.setValueAtTime(0.65, atTime);

      const g = c.createGain();
      const peak = (0.04 * gainScale) / Math.sqrt(Math.max(1, notes.length));
      const attack = Math.min(0.55, dur * 0.25);
      const release = Math.min(0.9, dur * 0.36);
      g.gain.setValueAtTime(0.0001, atTime);
      g.gain.linearRampToValueAtTime(peak, atTime + attack);
      g.gain.setValueAtTime(peak * 0.92, Math.max(atTime + attack + 0.04, atTime + dur - release));
      g.gain.exponentialRampToValueAtTime(0.0001, atTime + dur);

      hpf.connect(lp);
      lp.connect(g);
      connectToResultsSpace(g, true);

      notes.forEach((f) => {
        const tri = c.createOscillator();
        const sin = c.createOscillator();
        tri.type = 'triangle';
        sin.type = 'sine';
        tri.frequency.setValueAtTime(f, atTime);
        sin.frequency.setValueAtTime(f, atTime);
        tri.detune.setValueAtTime(-3.5, atTime);
        sin.detune.setValueAtTime(3.5, atTime);

        const tg = c.createGain();
        tg.gain.setValueAtTime(0.42, atTime);
        tri.connect(tg);
        tg.connect(hpf);
        sin.connect(hpf);

        tri.start(atTime);
        sin.start(atTime);
        tri.stop(atTime + dur + 0.05);
        sin.stop(atTime + dur + 0.05);
        trackResultNode(tri);
        trackResultNode(sin);
      });
    }

    function playWarmResultBass(c, freq, atTime, duration = 1.0, gainPeak = 0.074) {
      const sub = c.createOscillator();
      const body = c.createOscillator();
      sub.type = 'sine';
      body.type = 'triangle';
      sub.frequency.setValueAtTime(freq, atTime);
      body.frequency.setValueAtTime(freq < 95 ? freq * 2 : freq, atTime);

      const bodyGain = c.createGain();
      bodyGain.gain.setValueAtTime(freq < 95 ? 0.34 : 0.4, atTime);

      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.setValueAtTime(0.65, atTime);
      lp.frequency.setValueAtTime(330, atTime);
      lp.frequency.exponentialRampToValueAtTime(185, atTime + 0.42);

      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, atTime);
      g.gain.linearRampToValueAtTime(gainPeak, atTime + 0.026);
      g.gain.exponentialRampToValueAtTime(gainPeak * 0.56, atTime + duration * 0.38);
      g.gain.exponentialRampToValueAtTime(0.0001, atTime + duration);

      sub.connect(lp);
      body.connect(bodyGain);
      bodyGain.connect(lp);
      lp.connect(g);
      connectToResultsSpace(g, false);

      sub.start(atTime);
      body.start(atTime);
      sub.stop(atTime + duration + 0.04);
      body.stop(atTime + duration + 0.04);
      trackResultNode(sub);
      trackResultNode(body);
    }

    function playWarmResultDrum(c, atTime, gainPeak = 0.095) {
      const osc = c.createOscillator();
      const lp = c.createBiquadFilter();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(96, atTime);
      osc.frequency.exponentialRampToValueAtTime(62, atTime + 0.22);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(185, atTime);
      lp.Q.setValueAtTime(0.7, atTime);

      g.gain.setValueAtTime(0.0001, atTime);
      g.gain.linearRampToValueAtTime(gainPeak, atTime + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, atTime + 0.36);

      osc.connect(lp);
      lp.connect(g);
      connectToResultsSpace(g, true);
      osc.start(atTime);
      osc.stop(atTime + 0.38);
      trackResultNode(osc);
    }

    function scheduleResultsCue(c, variant, startAt) {
      const S = BGM_STEP_SEC; // ~0.3409s
      if (variant === 'early') {
        // Sắc thái nhẹ nhàng, động viên khi End Game sớm (~6.3s, D3–A4, không trống mạnh)
        playWarmResultPad(c, [N.D3, N.A3], startAt, S * 7.2, 0.95);
        playWarmResultPad(c, [N.G3, N.D4], startAt + S * 5.8, S * 6.0, 0.95);
        playWarmResultPad(c, [N.D3, N.A3], startAt + S * 10.5, S * 6.5, 0.95);

        playWarmResultBass(c, N.D3, startAt, S * 4.2, 0.066);
        playWarmResultBass(c, N.G2, startAt + S * 4.0, S * 4.2, 0.066);
        playWarmResultBass(c, N.A2, startAt + S * 8.0, S * 3.5, 0.066);
        playWarmResultBass(c, N.D3, startAt + S * 11.0, S * 5.5, 0.066);

        [
          { step: 0, f: N.A3, d: 2.2 },
          { step: 2, f: N.G3, d: 2.2 },
          { step: 4, f: N.E3, d: 2.2 },
          { step: 6, f: N.G3, d: 2.2 },
          { step: 8, f: N.A3, d: 2.4 },
          { step: 10, f: N.G3, d: 2.0 },
        ].forEach((n) => playWarmResultPluck(c, n.f, startAt + n.step * S, { duration: n.d * S, gainPeak: 0.078 }));

        [N.D3, N.A3, N.D4].forEach((rf, i) => {
          playWarmResultPluck(c, rf, startAt + 11 * S + i * 0.052, {
            duration: 5.5 * S,
            gainPeak: i === 2 ? 0.084 : 0.056,
            vibrato: i === 2,
          });
        });

        playWarmResultFlute(c, N.A4, startAt + 2 * S, { duration: 2.8 * S, gainPeak: 0.075, graceFreq: N.G4 });
        playWarmResultFlute(c, N.G4, startAt + 5 * S, { duration: 2.8 * S, gainPeak: 0.075 });
        playWarmResultFlute(c, N.E4, startAt + 8 * S, { duration: 2.6 * S, gainPeak: 0.072 });
        playWarmResultFlute(c, N.D4, startAt + 11 * S, { duration: 5.2 * S, gainPeak: 0.075, graceFreq: N.E4 });
        return S * 17.0; // ~5.8s
      }

      if (variant === 'team') {
        // Bảng xếp hạng Đội (~6.9s): rải mở đồng bộ với hàng xếp hạng + giai điệu sáo trung vui nhẹ kết về Hò
        playWarmResultPad(c, [N.D3, N.A3], startAt, S * 6.5, 1.0);
        playWarmResultPad(c, [N.G3, N.D4], startAt + S * 5.0, S * 6.0, 1.0);
        playWarmResultPad(c, [N.E3, N.B3], startAt + S * 9.5, S * 5.5, 1.0);
        playWarmResultPad(c, [N.D3, N.A3, N.D4], startAt + S * 13.5, S * 6.8, 1.0);

        playWarmResultBass(c, N.D3, startAt, S * 3.8, 0.074);
        playWarmResultBass(c, N.G2, startAt + S * 4.0, S * 3.8, 0.074);
        playWarmResultBass(c, N.A2, startAt + S * 8.0, S * 3.2, 0.074);
        playWarmResultBass(c, N.G2, startAt + S * 11.0, S * 3.0, 0.074);
        playWarmResultBass(c, N.D3, startAt + S * 14.0, S * 6.0, 0.076);

        playWarmResultDrum(c, startAt, 0.09);
        playWarmResultDrum(c, startAt + 4 * S, 0.075);
        playWarmResultDrum(c, startAt + 8 * S, 0.08);
        playWarmResultDrum(c, startAt + 14 * S, 0.095);

        // Intro 4 nốt rải ấm khớp với hiệu ứng từng hàng rank-row
        [
          { t: 0.0, f: N.D3, d: 2.2 },
          { t: 0.24, f: N.G3, d: 2.2 },
          { t: 0.48, f: N.A3, d: 2.2 },
          { t: 0.72, f: N.B3, d: 2.2 },
        ].forEach((n) => playWarmResultPluck(c, n.f, startAt + n.t, { duration: n.d * S, gainPeak: 0.082 }));

        [
          { step: 3, f: N.D4, d: 2.5 },
          { step: 5, f: N.E4, d: 2.2 },
          { step: 7, f: N.G4, d: 2.5 },
          { step: 9, f: N.A4, d: 2.6, vib: true },
          { step: 11, f: N.G4, d: 2.2 },
          { step: 12.5, f: N.E4, d: 2.0 },
        ].forEach((n) => playWarmResultPluck(c, n.f, startAt + n.step * S, { duration: n.d * S, gainPeak: 0.084, vibrato: Boolean(n.vib) }));

        [N.D3, N.A3, N.D4].forEach((rf, i) => {
          playWarmResultPluck(c, rf, startAt + 14 * S + i * 0.048, {
            duration: 6.2 * S,
            gainPeak: i === 2 ? 0.092 : 0.06,
            vibrato: i === 2,
          });
        });

        playWarmResultFlute(c, N.D4, startAt + 3 * S, { duration: 2.4 * S, gainPeak: 0.085, graceFreq: N.B3 });
        playWarmResultFlute(c, N.G4, startAt + 5.5 * S, { duration: 2.5 * S, gainPeak: 0.088 });
        playWarmResultFlute(c, N.B4, startAt + 8 * S, { duration: 3.0 * S, gainPeak: 0.088, graceFreq: N.A4 });
        playWarmResultFlute(c, N.A4, startAt + 11 * S, { duration: 2.6 * S, gainPeak: 0.085 });
        playWarmResultFlute(c, N.D4, startAt + 14 * S, { duration: 5.8 * S, gainPeak: 0.09, graceFreq: N.E4 });
        return S * 20.4; // ~6.95s
      }

      // Mặc định: Cá nhân hoàn thành (~6.5s) — đồng bộ ô tổng điểm bật lên
      playWarmResultPad(c, [N.D3, N.A3], startAt, S * 6.5, 0.95);
      playWarmResultPad(c, [N.G3, N.D4], startAt + S * 5.0, S * 5.8, 0.95);
      playWarmResultPad(c, [N.D3, N.A3, N.D4], startAt + S * 10.5, S * 7.8, 0.95);

      playWarmResultBass(c, N.D3, startAt, S * 4.0, 0.07);
      playWarmResultBass(c, N.G2, startAt + S * 4.0, S * 4.0, 0.07);
      playWarmResultBass(c, N.A2, startAt + S * 8.0, S * 3.8, 0.07);
      playWarmResultBass(c, N.D3, startAt + S * 12.5, S * 6.0, 0.072);

      playWarmResultDrum(c, startAt, 0.085);
      playWarmResultDrum(c, startAt + 6 * S, 0.07);
      playWarmResultDrum(c, startAt + 12.5 * S, 0.09);

      [
        { t: 0.0, f: N.D3, d: 2.0 },
        { t: 0.14, f: N.A3, d: 2.0 },
        { t: 0.28, f: N.D4, d: 2.4 },
      ].forEach((n) => playWarmResultPluck(c, n.f, startAt + n.t, { duration: n.d * S, gainPeak: 0.082 }));

      [
        { step: 2, f: N.E4, d: 2.2 },
        { step: 3.5, f: N.G4, d: 2.5 },
        { step: 5.5, f: N.A4, d: 2.8, vib: true },
        { step: 8, f: N.G4, d: 2.4 },
        { step: 10, f: N.E4, d: 2.4 },
      ].forEach((n) => playWarmResultPluck(c, n.f, startAt + n.step * S, { duration: n.d * S, gainPeak: 0.084, vibrato: Boolean(n.vib) }));

      [N.D3, N.A3, N.D4].forEach((rf, i) => {
        playWarmResultPluck(c, rf, startAt + 12.5 * S + i * 0.05, {
          duration: 6.0 * S,
          gainPeak: i === 2 ? 0.09 : 0.058,
          vibrato: i === 2,
        });
      });

      playWarmResultFlute(c, N.A4, startAt + 2 * S, { duration: 3.2 * S, gainPeak: 0.085, graceFreq: N.G4 });
      playWarmResultFlute(c, N.B4, startAt + 5.5 * S, { duration: 2.6 * S, gainPeak: 0.085, graceFreq: N.A4 });
      playWarmResultFlute(c, N.G4, startAt + 8.5 * S, { duration: 3.2 * S, gainPeak: 0.084 });
      playWarmResultFlute(c, N.D4, startAt + 12.5 * S, { duration: 5.8 * S, gainPeak: 0.088, graceFreq: N.E4 });
      return S * 19.0; // ~6.48s
    }

    function playResultsMusic({ mode = 'individual', endedEarly = false, sessionKey = null } = {}) {
      if (sessionKey !== null && sessionKey === lastResultsSessionKey) {
        return false;
      }
      lastResultsSessionKey = sessionKey;
      transitionToken += 1;
      if (transitionTimer) {
        window.clearTimeout(transitionTimer);
        transitionTimer = null;
      }

      const variant = endedEarly ? 'early' : mode === 'team' ? 'team' : 'individual';
      lastResultsVariant = variant;
      musicState = 'results';

      if (bgmRunning) {
        stopBgm({ fadeMs: 220 });
      }
      if (resultsPlaying) {
        stopResultsMusic({ fadeMs: 120 });
      } else {
        clearResultsTimers();
      }

      if (muted || !unlocked) {
        return false;
      }

      const c = ensureContext();
      if (!c) return false;

      const myToken = transitionToken;
      resultsStartTimer = window.setTimeout(() => {
        resultsStartTimer = null;
        if (muted || musicState !== 'results' || transitionToken !== myToken) return;
        const activeCtx = ensureContext();
        if (!activeCtx || !resultsCueGain) return;
        if (bgmRunning) {
          overlapCount += 1;
          stopBgm({ fadeMs: 120 });
        }

        const now = activeCtx.currentTime;
        resultsCueGain.gain.cancelScheduledValues(now);
        resultsCueGain.gain.setValueAtTime(0.0001, now);
        resultsCueGain.gain.linearRampToValueAtTime(1.0, now + 0.08);

        resultsPlaying = true;
        resultsPlayCount += 1;
        const cueDurSec = scheduleResultsCue(activeCtx, variant, now + 0.02);

        resultsEndTimer = window.setTimeout(() => {
          resultsEndTimer = null;
          resultsPlaying = false;
          activeResultsNodes = [];
        }, Math.ceil((cueDurSec + 0.25) * 1000));
      }, 150);

      return true;
    }

    function transitionToBgm({ fadeOutMs = 200, fadeInMs = 300 } = {}) {
      const prevState = musicState;
      musicState = 'bgm';
      lastResultsSessionKey = null;
      transitionToken += 1;
      const myToken = transitionToken;
      if (transitionTimer) {
        window.clearTimeout(transitionTimer);
        transitionTimer = null;
      }

      if (prevState === 'bgm' && bgmRunning && !resultsPlaying && !muted) {
        return;
      }

      const hadResults = resultsPlaying || Boolean(resultsStartTimer) || activeResultsNodes.length > 0;
      if (hadResults) {
        stopResultsMusic({ fadeMs: fadeOutMs });
      } else {
        clearResultsTimers();
      }

      if (muted || !unlocked) return;

      const waitMs = hadResults ? fadeOutMs + 25 : 20;
      transitionTimer = window.setTimeout(() => {
        transitionTimer = null;
        if (muted || musicState !== 'bgm' || transitionToken !== myToken) return;
        startBgm({ fadeInMs, force: true });
      }, waitMs);
    }

    function stopAllMusic({ fadeMs = 200 } = {}) {
      transitionToken += 1;
      if (transitionTimer) {
        window.clearTimeout(transitionTimer);
        transitionTimer = null;
      }
      musicState = 'stopped';
      stopBgm({ fadeMs });
      stopResultsMusic({ fadeMs });
    }

    // --- Hiệu ứng âm thanh tương tác đồng điệu trên hệ Ngũ cung Bắc (D) ---
    function click() {
      if (!canPlay('click', 60)) return;
      tone({ freq: 587.33, endFreq: 440, type: 'triangle', gainPeak: 0.13, duration: 0.06 });
    }

    function select() {
      if (!canPlay('select', 60)) return;
      playDanTranhNote(N.A4, ensureContext() ? ctx.currentTime : 0, {
        duration: 0.18,
        gainPeak: 0.11,
        toMaster: true,
      });
    }

    function pickup() {
      if (!canPlay('pickup', 55)) return;
      tone({ freq: N.D4, endFreq: N.G4, type: 'sine', gainPeak: 0.11, duration: 0.075 });
    }

    function drop() {
      if (!canPlay('drop', 55)) return;
      tone({ freq: N.G4, endFreq: N.D4, type: 'triangle', gainPeak: 0.14, duration: 0.085 });
    }

    function reveal() {
      if (!canPlay('reveal', 200)) return;
      const c = ensureContext();
      if (!c || muted) return;
      duckBgm(650);
      [N.D4, N.E4, N.G4, N.A4].forEach((f, idx) => {
        playDanTranhNote(f, c.currentTime + idx * 0.06, {
          duration: 0.28,
          gainPeak: 0.095,
          toMaster: true,
        });
      });
    }

    function correct() {
      if (!canPlay('correct', 250)) return;
      const c = ensureContext();
      if (!c || muted) return;
      duckBgm(1000);
      [N.D5, N.E5, N.G5, N.A5].forEach((f, idx) => {
        playDanTranhNote(f, c.currentTime + idx * 0.068, {
          duration: 0.36,
          gainPeak: 0.14,
          toMaster: true,
        });
      });
    }

    function wrong() {
      if (!canPlay('wrong', 250)) return;
      duckBgm(700);
      tone({ freq: N.E3 * 2, endFreq: N.D3 * 2, type: 'triangle', gainPeak: 0.15, duration: 0.16, delay: 0 });
      tone({ freq: N.D3 * 1.5, endFreq: N.D3, type: 'triangle', gainPeak: 0.14, duration: 0.22, delay: 0.12 });
    }

    function warnTick() {
      if (!canPlay('warnTick', 750)) return;
      tone({ freq: N.A5, endFreq: N.G5, type: 'sine', gainPeak: 0.095, duration: 0.065 });
    }

    function timeout() {
      if (!canPlay('timeout', 400)) return;
      const c = ensureContext();
      if (!c || muted) return;
      duckBgm(1200);
      playTrongTram(c.currentTime);
      tone({ freq: N.A4, endFreq: N.G4, type: 'triangle', gainPeak: 0.15, duration: 0.2, delay: 0 });
      tone({ freq: N.E4, endFreq: N.D4, type: 'triangle', gainPeak: 0.16, duration: 0.32, delay: 0.17 });
    }

    function scoreUp() {
      if (!canPlay('scoreUp', 200)) return;
      tone({ freq: N.A5, type: 'sine', gainPeak: 0.13, duration: 0.14, delay: 0.06 });
      tone({ freq: N.D6, type: 'sine', gainPeak: 0.15, duration: 0.26, delay: 0.15 });
    }

    function finish(opts) {
      return playResultsMusic(opts);
    }

    function isMuted() {
      return muted;
    }

    function setMuted(nextMuted) {
      muted = Boolean(nextMuted);
      transitionToken += 1;
      if (transitionTimer) {
        window.clearTimeout(transitionTimer);
        transitionTimer = null;
      }
      try {
        if (window.localStorage) {
          window.localStorage.setItem(STORAGE_KEY, muted ? '0' : '1');
        }
      } catch (_) {
        // Ignore
      }
      if (masterGain && ctx) {
        const now = ctx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
        masterGain.gain.linearRampToValueAtTime(muted ? 0.0001 : 0.8, now + 0.16);
      }
      if (muted) {
        stopBgm({ fadeMs: 160 });
        stopResultsMusic({ fadeMs: 160 });
      } else if (unlocked && musicState === 'bgm') {
        startBgm({ fadeInMs: 260, force: true });
      }
      return muted;
    }

    function toggleMute() {
      unlock();
      return setMuted(!muted);
    }

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          if (bgmTimer) {
            window.clearInterval(bgmTimer);
            bgmTimer = null;
          }
          if (ctx && ctx.state === 'running') {
            ctx.suspend().catch(() => {});
          }
        } else {
          // Không tự bật nhạc khi đang tắt tiếng, đang ở màn Kết quả hoặc đã dừng hẳn
          if (muted || !unlocked || musicState !== 'bgm') return;
          if (ctx && ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
          }
          if (bgmRunning && !bgmTimer && ctx) {
            bgmNextTime = ctx.currentTime + 0.06;
            bgmTimer = window.setInterval(tickBgm, 90);
          }
        }
      });
    }

    function getAudioState() {
      return {
        muted,
        unlocked,
        musicState,
        bgmProfile: 'warm',
        bgmNominalGain: BGM_NOMINAL_GAIN,
        resultsNominalGain: RESULTS_NOMINAL_GAIN,
        sfxNominalGain: SFX_NOMINAL_GAIN,
        bgmRunning,
        resultsPlaying,
        resultsPlayCount,
        lastResultsVariant,
        lastResultsSessionKey,
        activeResultsNodesCount: activeResultsNodes.length,
        overlapCount,
        ctxState: ctx ? ctx.state : 'uninitialized',
      };
    }

    return {
      unlock,
      startBgm,
      stopBgm,
      playResultsMusic,
      stopResultsMusic,
      transitionToBgm,
      stopAllMusic,
      click,
      select,
      pickup,
      drop,
      reveal,
      correct,
      wrong,
      warnTick,
      timeout,
      scoreUp,
      finish,
      isMuted,
      setMuted,
      toggleMute,
      getAudioState,
    };
  })();

  window.SoundFX = SoundFX;
})();
