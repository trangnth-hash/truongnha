/**
 * Theo Dòng Lịch Sử — Preview Engine so sánh Nhạc nền Cũ (A) vs Nhạc nền Mới Trầm Ấm (B)
 * Hỗ trợ phát trực tiếp (AudioContext) và xuất/phân tích offline (OfflineAudioContext)
 * với cùng đồ thị tổng hợp âm thanh, giữ nguyên js/audio.js gốc để đối chiếu.
 */
(() => {
  'use strict';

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

  // Giữ nguyên nhịp độ 88 BPM (không làm chậm tốc độ phát)
  const BGM_STEP_SEC = 60 / 88 / 2;
  const CLASSIC_TOTAL_STEPS = 128; // ~43.64s
  const WARM_TOTAL_STEPS = 256;    // ~87.27s (2 vòng biến tấu liền mạch)

  // Hiệu chỉnh gain để Bản A (Cũ) và Bản B (Mới) cân bằng âm lượng cảm nhận (dBA) khi A/B test
  const WARM_GAIN_TRIM = 0.89;

  // Deterministic PRNG (Mulberry32) để mọi lần render/nghe thử sạch click và nhất quán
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

  function createNoiseBuffer(c, seed = 101) {
    const rand = createPrng(seed);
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
        lp = lp * damp + raw * (1 - damp);
        out[i] = lp * wetGain;
      }
    }
    return impulse;
  }

  // ==================== BẢN A: NHẠC CŨ (NGUYÊN BẢN TỪ js/audio.js) ====================
  const CLASSIC_TRANH = [
    { f: N.D5, dur: 2, roll: [N.D4, N.A4, N.D5] }, 0, N.B4, N.A4, { f: N.G4, dur: 2, vib: true }, 0, N.E4, N.G4,
    { f: N.A4, dur: 3, grace: N.G4, vib: true }, 0, 0, N.B4, { f: N.G4, dur: 2, vib: true }, 0, N.E4, 0,
    { f: N.D4, dur: 2 }, 0, N.E4, N.G4, { f: N.A4, dur: 2, vib: true }, 0, N.B4, N.D5,
    { f: N.A4, dur: 2, vib: true }, 0, N.G4, N.E4, { f: N.D4, dur: 4, roll: [N.D3, N.A3, N.D4] }, 0, 0, 0,

    { f: N.A4, dur: 2, roll: [N.A3, N.E4, N.A4], vib: true }, 0, N.B4, N.D5, { f: N.E5, dur: 2, grace: N.D5 }, 0, N.D5, N.B4,
    { f: N.D5, dur: 2 }, 0, N.E5, { f: N.G5, dur: 2, vib: true }, 0, N.E5, N.D5, N.B4,
    { f: N.A4, dur: 2, vib: true }, 0, N.D5, N.B4, { f: N.G4, dur: 2, vib: true }, 0, N.E4, N.G4,
    { f: N.A4, dur: 4, grace: N.G4, vib: true }, 0, 0, 0, N.G4, 0, N.E4, 0,

    N.D4, N.A4, N.D5, N.A4, N.G4, N.B4, N.D5, N.B4,
    N.G3, N.D4, N.G4, N.B4, N.A3, N.E4, N.A4, 0,
    N.E4, N.G4, N.B4, N.G4, N.A3, N.E4, N.A4, N.B4,
    N.G3, N.D4, N.G4, N.A4, { f: N.G4, dur: 3, vib: true }, 0, 0, 0,

    { f: N.A4, dur: 2, roll: [N.D4, N.A4] }, 0, N.B4, N.D5, { f: N.E5, dur: 2, grace: N.D5 }, 0, N.D5, N.B4,
    { f: N.A4, dur: 2, vib: true }, 0, N.G4, N.E4, { f: N.G4, dur: 2, vib: true }, 0, N.A4, N.B4,
    { f: N.D5, dur: 2 }, 0, N.B4, N.A4, { f: N.G4, dur: 2, vib: true }, 0, N.E4, N.G4,
    { f: N.D4, dur: 5, roll: [N.D3, N.A3, N.D4] }, 0, 0, 0, 0, N.A3, 0, 0,
  ];

  const CLASSIC_SAO = [
    0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, { f: N.A4, dur: 4, grace: N.G4 }, 0, 0, 0,

    0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0,
    { f: N.E5, dur: 4, grace: N.D5 }, 0, 0, 0, { f: N.D5, dur: 3 }, 0, 0, 0,

    { f: N.D5, dur: 5, grace: N.B4 }, 0, 0, 0, 0, { f: N.E5, dur: 2 }, 0, N.D5,
    { f: N.B4, dur: 4, grace: N.A4 }, 0, 0, 0, { f: N.A4, dur: 4 }, 0, 0, 0,
    { f: N.G4, dur: 3, grace: N.E4 }, 0, 0, N.A4, { f: N.B4, dur: 3 }, 0, 0, N.A4,
    { f: N.G4, dur: 6, grace: N.A4 }, 0, 0, 0, 0, 0, 0, 0,

    { f: N.A4, dur: 4 }, 0, 0, 0, { f: N.B4, dur: 2 }, 0, { f: N.D5, dur: 2 }, 0,
    { f: N.A4, dur: 4 }, 0, 0, 0, { f: N.G4, dur: 4 }, 0, 0, 0,
    { f: N.A4, dur: 2 }, 0, { f: N.G4, dur: 2 }, 0, { f: N.E4, dur: 4 }, 0, 0, 0,
    { f: N.D4, dur: 6 }, 0, 0, 0, 0, 0, 0, 0,
  ];

  const CLASSIC_BASS = [
    N.D2, 0, 0, 0, N.A2, 0, 0, 0,
    N.A2, 0, 0, 0, N.G2, 0, N.E2, 0,
    N.D2, 0, 0, 0, N.A2, 0, 0, 0,
    N.A2, 0, N.G2, 0, N.D2, 0, N.A2, 0,

    N.A2, 0, 0, N.A2, N.E2, 0, 0, 0,
    N.G2, 0, 0, N.G2, N.B2, 0, N.G2, 0,
    N.A2, 0, 0, 0, N.G2, 0, N.E2, 0,
    N.A2, 0, N.E2, 0, N.A2, 0, N.G2, 0,

    N.D2, 0, 0, 0, N.G2, 0, 0, 0,
    N.G2, 0, 0, 0, N.A2, 0, 0, 0,
    N.E2, 0, 0, 0, N.A2, 0, 0, 0,
    N.G2, 0, 0, 0, N.G2, 0, N.A2, 0,

    N.D2, 0, 0, N.A2, N.E2, 0, 0, 0,
    N.A2, 0, 0, 0, N.G2, 0, 0, 0,
    N.D3, 0, N.B2, 0, N.G2, 0, N.A2, 0,
    N.D2, 0, 0, 0, N.D3, 0, 0, 0,
  ];

  const CLASSIC_PERC = [
    'T', 0, 0, 0, 0, 0, 'p', 0,
    0, 0, 0, 0, 'T', 0, 0, 0,
    'T', 0, 0, 0, 0, 0, 'p', 0,
    0, 0, 'p', 0, 'T', 0, 0, 0,

    'B', 0, 0, 'p', 'T', 0, 'p', 0,
    'T', 0, 0, 'p', 'T', 0, 'p', 0,
    'B', 0, 0, 'p', 'T', 0, 'p', 0,
    'T', 0, 'p', 0, 'T', 0, 0, 0,

    'T', 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 'p', 0, 0, 0,
    'T', 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 'T', 0, 0, 0,

    'B', 0, 0, 'p', 0, 0, 'p', 0,
    'T', 0, 0, 0, 'T', 0, 'p', 0,
    'T', 0, 0, 'p', 'T', 0, 'p', 0,
    'B', 0, 0, 0, 0, 0, 0, 0,
  ];

  // ==================== BẢN B: NHẠC MỚI TRẦM ẤM, QUÃNG TRUNG (256 BƯỚC = 2 CHU KỲ BIẾN TẤU) ====================
  // 1. Dây gảy mềm (Pluck quãng trung D3–B4, không đánh gắt trên D5/G5)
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

  // 2. Sáo Trúc quãng trung (tập trung D4–B4, thoáng chạm D5 1–2 bước nhẹ, tuyệt đối không kéo dài E5/G5)
  const WARM_FLUTE = [
    // A1 (0..31): điểm nhẹ ở cuối câu để đỡ giai điệu
    0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, { f: N.A4, dur: 3, grace: N.G4 }, 0, 0, 0,
    0, 0, 0, 0, { f: N.D4, dur: 4, grace: N.E4 }, 0, 0, 0,

    // A2 (32..63): sáo trung hát câu đáp ấm áp
    { f: N.A4, dur: 3, grace: N.G4 }, 0, 0, N.B4, { f: N.G4, dur: 3 }, 0, 0, 0,
    0, 0, 0, 0, { f: N.B4, dur: 3, grace: N.A4 }, 0, 0, 0,
    { f: N.A4, dur: 3 }, 0, 0, N.G4, { f: N.E4, dur: 3 }, 0, 0, 0,
    { f: N.A4, dur: 4, grace: N.G4 }, 0, 0, 0, { f: N.G4, dur: 3 }, 0, 0, 0,

    // B1 (64..95): Sáo trung chủ đạo (ngân vừa đủ, quãng trung dày dặn)
    { f: N.D4, dur: 5, grace: N.B3 }, 0, 0, 0, 0, { f: N.E4, dur: 2 }, 0, N.G4,
    { f: N.A4, dur: 4, grace: N.G4 }, 0, 0, 0, { f: N.E4, dur: 4 }, 0, 0, 0,
    { f: N.G4, dur: 3, grace: N.E4 }, 0, 0, N.A4, { f: N.B4, dur: 3 }, 0, 0, N.A4,
    { f: N.G4, dur: 6, grace: N.A4 }, 0, 0, 0, 0, 0, 0, 0,

    // B2 (96..127): Sáo kết ấm và dẫn sang chu kỳ 2
    { f: N.A4, dur: 4, grace: N.G4 }, 0, 0, 0, { f: N.B4, dur: 2 }, 0, { f: N.D5, dur: 2 }, 0,
    { f: N.A4, dur: 4 }, 0, 0, 0, { f: N.G4, dur: 4 }, 0, 0, 0,
    { f: N.A4, dur: 2 }, 0, { f: N.G4, dur: 2 }, 0, { f: N.E4, dur: 4 }, 0, 0, 0,
    { f: N.D4, dur: 5 }, 0, 0, 0, 0, 0, 0, 0,

    // A1' (128..159): Chu kỳ 2 Sáo dẫn giai điệu chính quãng trung
    { f: N.D4, dur: 4, grace: N.B3 }, 0, 0, 0, { f: N.E4, dur: 3, grace: N.D4 }, 0, 0, N.G4,
    { f: N.A4, dur: 4, grace: N.G4 }, 0, 0, 0, { f: N.B4, dur: 3 }, 0, N.A4, 0,
    { f: N.G4, dur: 4, grace: N.E4 }, 0, 0, 0, { f: N.E4, dur: 3 }, 0, N.D4, 0,
    { f: N.G4, dur: 4 }, 0, 0, 0, { f: N.E4, dur: 3 }, 0, 0, 0,

    // A2' (160..191): Câu trả lời dịu dàng
    { f: N.A4, dur: 4, grace: N.G4 }, 0, 0, 0, { f: N.G4, dur: 3 }, 0, N.E4, 0,
    { f: N.D4, dur: 4, grace: N.E4 }, 0, 0, 0, { f: N.G4, dur: 4 }, 0, 0, 0,
    { f: N.E4, dur: 3 }, 0, 0, N.G4, { f: N.A4, dur: 3 }, 0, 0, N.B4,
    { f: N.A4, dur: 5, grace: N.G4 }, 0, 0, 0, 0, 0, 0, 0,

    // B1' (192..223): Sáo hát trầm lắng, hơi ấm
    { f: N.A4, dur: 4, grace: N.G4 }, 0, 0, 0, { f: N.B4, dur: 3 }, 0, N.A4, 0,
    { f: N.G4, dur: 4, grace: N.E4 }, 0, 0, 0, { f: N.E4, dur: 4 }, 0, 0, 0,
    { f: N.G4, dur: 3 }, 0, 0, N.A4, { f: N.B4, dur: 3, grace: N.A4 }, 0, N.A4, 0,
    { f: N.G4, dur: 5, grace: N.E4 }, 0, 0, 0, 0, 0, 0, 0,

    // B2' (224..255): Hòa cùng dây kết thúc vòng 2 êm ái
    { f: N.A4, dur: 3, grace: N.G4 }, 0, 0, N.B4, { f: N.A4, dur: 3 }, 0, N.G4, 0,
    { f: N.E4, dur: 4, grace: N.D4 }, 0, 0, 0, { f: N.G4, dur: 4 }, 0, 0, 0,
    { f: N.A4, dur: 2 }, 0, N.G4, 0, { f: N.E4, dur: 4 }, 0, 0, 0,
    { f: N.D4, dur: 6, grace: N.E4 }, 0, 0, 0, 0, 0, 0, 0,
  ];

  // 3. Nền dây ấm (Warm Pad — các hợp âm rỗng ngũ cung D-A, G-D, E-B, A-E quãng trung trầm)
  const WARM_PADS = (() => {
    const arr = Array(WARM_TOTAL_STEPS).fill(null);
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

  // 4. Bè Bass mềm nâng đỡ giai điệu (tập trung G2–D3, nốt trầm ấm không ù)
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

  // ==================== BỘ TỔNG HỢP ÂM THANH DÙNG CHUNG LIVE & OFFLINE ====================
  function createAudioGraph(c) {
    const masterGain = c.createGain();
    masterGain.gain.setValueAtTime(0.8, 0);
    masterGain.connect(c.destination);

    // SFX bus (to rõ hơn nhạc nền)
    const sfxBus = c.createGain();
    sfxBus.gain.setValueAtTime(1.0, 0);
    sfxBus.connect(masterGain);

    // Classic BGM bus (giống hệt js/audio.js)
    const classicBus = c.createGain();
    classicBus.gain.setValueAtTime(0.32, 0);
    classicBus.connect(masterGain);

    const classicDry = c.createGain();
    classicDry.gain.setValueAtTime(0.8, 0);
    classicDry.connect(classicBus);

    let classicRev = null;
    try {
      classicRev = c.createConvolver();
      classicRev.buffer = createHallImpulse(c, { duration: 1.15, damp: 0.72, wetGain: 0.85, seed: 202 });
      const classicWet = c.createGain();
      classicWet.gain.setValueAtTime(0.26, 0);
      classicRev.connect(classicWet);
      classicWet.connect(classicBus);
    } catch (_) {
      classicRev = null;
    }

    // Warm BGM bus + Warm Master EQ/Filter Chain
    const warmBus = c.createGain();
    warmBus.gain.setValueAtTime(0.30, 0);
    warmBus.connect(masterGain);

    const warmTrim = c.createGain();
    warmTrim.gain.setValueAtTime(WARM_GAIN_TRIM, 0);
    warmTrim.connect(warmBus);

    const warmHpf = c.createBiquadFilter();
    warmHpf.type = 'highpass';
    warmHpf.frequency.setValueAtTime(55, 0);
    warmHpf.Q.setValueAtTime(0.7, 0);

    const warmBodyEq = c.createBiquadFilter();
    warmBodyEq.type = 'peaking';
    warmBodyEq.frequency.setValueAtTime(250, 0);
    warmBodyEq.Q.setValueAtTime(0.8, 0);
    warmBodyEq.gain.setValueAtTime(1.6, 0);

    const warmTameEq = c.createBiquadFilter();
    warmTameEq.type = 'peaking';
    warmTameEq.frequency.setValueAtTime(3200, 0);
    warmTameEq.Q.setValueAtTime(0.85, 0);
    warmTameEq.gain.setValueAtTime(-3.5, 0);

    const warmMasterLpf = c.createBiquadFilter();
    warmMasterLpf.type = 'lowpass';
    warmMasterLpf.frequency.setValueAtTime(3400, 0);
    warmMasterLpf.Q.setValueAtTime(0.65, 0);

    warmHpf.connect(warmBodyEq);
    warmBodyEq.connect(warmTameEq);
    warmTameEq.connect(warmMasterLpf);
    warmMasterLpf.connect(warmTrim);

    const warmDry = c.createGain();
    warmDry.gain.setValueAtTime(0.80, 0);
    warmDry.connect(warmHpf);

    let warmRev = null;
    try {
      warmRev = c.createConvolver();
      warmRev.buffer = createHallImpulse(c, { duration: 1.35, damp: 0.84, wetGain: 0.78, seed: 404 });
      const warmWet = c.createGain();
      warmWet.gain.setValueAtTime(0.24, 0);
      warmRev.connect(warmWet);
      warmWet.connect(warmHpf);
    } catch (_) {
      warmRev = null;
    }

    const noiseBuffer = createNoiseBuffer(c, 303);

    function connectClassic(node) {
      node.connect(classicDry);
      if (classicRev) node.connect(classicRev);
    }

    function connectWarm(node, sendReverb = true) {
      node.connect(warmDry);
      if (sendReverb && warmRev) node.connect(warmRev);
    }

    // --- Classic instruments (y hệt js/audio.js) ---
    function playClassicDanTranh(freq, atTime, { duration = 0.85, gainPeak = 0.12, graceFreq = 0, vibrato = false, toSfx = false } = {}) {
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
      if (toSfx) g.connect(sfxBus);
      else connectClassic(g);

      osc1.start(atTime);
      osc2.start(atTime);
      osc1.stop(atTime + duration + 0.03);
      osc2.stop(atTime + duration + 0.03);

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
      if (toSfx) nGain.connect(sfxBus);
      else nGain.connect(classicDry);
      nSrc.start(atTime);
      nSrc.stop(atTime + 0.028);
    }

    function playClassicSao(freq, atTime, { duration = 1.2, gainPeak = 0.09, graceFreq = 0 } = {}) {
      const osc1 = c.createOscillator();
      const osc2 = c.createOscillator();
      const lp = c.createBiquadFilter();
      const g = c.createGain();

      osc1.type = 'sine';
      osc2.type = 'triangle';
      const startF = graceFreq > 0 ? graceFreq : freq;
      osc1.frequency.setValueAtTime(startF, atTime);
      osc2.frequency.setValueAtTime(startF * 2, atTime);
      if (graceFreq > 0 && graceFreq !== freq) {
        osc1.frequency.exponentialRampToValueAtTime(freq, atTime + 0.09);
        osc2.frequency.exponentialRampToValueAtTime(freq * 2, atTime + 0.09);
      }

      const lfo = c.createOscillator();
      const lfoGain = c.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(5.1, atTime);
      lfoGain.gain.setValueAtTime(0.001, atTime);
      lfoGain.gain.linearRampToValueAtTime(freq * 0.009, atTime + Math.min(0.28, duration * 0.35));
      lfo.connect(lfoGain);
      lfoGain.connect(osc1.frequency);

      const harmGain = c.createGain();
      harmGain.gain.setValueAtTime(0.16, atTime);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(freq * 3.4, atTime);

      const attack = Math.min(0.11, duration * 0.22);
      const release = Math.min(0.22, duration * 0.3);
      g.gain.setValueAtTime(0.0001, atTime);
      g.gain.linearRampToValueAtTime(gainPeak, atTime + attack);
      g.gain.setValueAtTime(gainPeak * 0.9, Math.max(atTime + attack + 0.01, atTime + duration - release));
      g.gain.exponentialRampToValueAtTime(0.0001, atTime + duration);

      osc1.connect(lp);
      osc2.connect(harmGain);
      harmGain.connect(lp);
      lp.connect(g);
      connectClassic(g);

      osc1.start(atTime);
      osc2.start(atTime);
      lfo.start(atTime);
      osc1.stop(atTime + duration + 0.04);
      osc2.stop(atTime + duration + 0.04);
      lfo.stop(atTime + duration + 0.04);

      const breath = c.createBufferSource();
      breath.buffer = noiseBuffer;
      breath.loop = true;
      const bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(freq * 2.1, atTime);
      bp.Q.setValueAtTime(3.2, atTime);
      const bg = c.createGain();
      bg.gain.setValueAtTime(0.0001, atTime);
      bg.gain.linearRampToValueAtTime(gainPeak * 0.14, atTime + attack);
      bg.gain.exponentialRampToValueAtTime(0.0001, atTime + duration);
      breath.connect(bp);
      bp.connect(bg);
      connectClassic(bg);
      breath.start(atTime);
      breath.stop(atTime + duration + 0.03);
    }

    function playClassicBass(freq, atTime, duration = 0.72) {
      const osc = c.createOscillator();
      const sub = c.createOscillator();
      const lp = c.createBiquadFilter();
      const g = c.createGain();

      osc.type = 'triangle';
      sub.type = 'sine';
      osc.frequency.setValueAtTime(freq * 2, atTime);
      sub.frequency.setValueAtTime(freq, atTime);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(620, atTime);
      lp.frequency.exponentialRampToValueAtTime(240, atTime + 0.28);

      g.gain.setValueAtTime(0.0001, atTime);
      g.gain.linearRampToValueAtTime(0.125, atTime + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, atTime + duration);

      osc.connect(lp);
      sub.connect(lp);
      lp.connect(g);
      g.connect(classicDry);

      osc.start(atTime);
      sub.start(atTime);
      osc.stop(atTime + duration + 0.03);
      sub.stop(atTime + duration + 0.03);
    }

    function playClassicDrum(atTime) {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(92, atTime);
      osc.frequency.exponentialRampToValueAtTime(46, atTime + 0.24);
      g.gain.setValueAtTime(0.0001, atTime);
      g.gain.linearRampToValueAtTime(0.14, atTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, atTime + 0.34);
      osc.connect(g);
      connectClassic(g);
      osc.start(atTime);
      osc.stop(atTime + 0.36);
    }

    function playClassicPhach(atTime) {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(980, atTime);
      osc.frequency.exponentialRampToValueAtTime(640, atTime + 0.035);
      g.gain.setValueAtTime(0.0001, atTime);
      g.gain.linearRampToValueAtTime(0.042, atTime + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, atTime + 0.05);
      osc.connect(g);
      connectClassic(g);
      osc.start(atTime);
      osc.stop(atTime + 0.06);
    }

    function scheduleClassicStep(stepIdx, atTime) {
      const idx = stepIdx % CLASSIC_TOTAL_STEPS;
      const tranh = CLASSIC_TRANH[idx];
      if (tranh) {
        if (typeof tranh === 'number') {
          playClassicDanTranh(tranh, atTime, {
            duration: BGM_STEP_SEC * 1.85,
            gainPeak: idx >= 64 && idx < 96 ? 0.068 : 0.11,
          });
        } else if (Array.isArray(tranh.roll)) {
          tranh.roll.forEach((rf, rIdx) => {
            playClassicDanTranh(rf, atTime + rIdx * 0.038, {
              duration: BGM_STEP_SEC * (tranh.dur || 2) * 1.15,
              gainPeak: rIdx === tranh.roll.length - 1 ? 0.118 : 0.065,
              vibrato: Boolean(tranh.vib) && rIdx === tranh.roll.length - 1,
            });
          });
        } else {
          playClassicDanTranh(tranh.f, atTime, {
            duration: BGM_STEP_SEC * (tranh.dur || 2) * 1.15,
            gainPeak: 0.118,
            graceFreq: tranh.grace || 0,
            vibrato: Boolean(tranh.vib),
          });
        }
      }
      const sao = CLASSIC_SAO[idx];
      if (sao) {
        const f = typeof sao === 'number' ? sao : sao.f;
        const durSteps = typeof sao === 'number' ? 2 : sao.dur || 3;
        const grace = typeof sao === 'object' && sao.grace ? sao.grace : 0;
        playClassicSao(f, atTime, {
          duration: BGM_STEP_SEC * durSteps * 0.98,
          gainPeak: 0.09,
          graceFreq: grace,
        });
      }
      const bass = CLASSIC_BASS[idx];
      if (bass > 0) {
        playClassicBass(bass, atTime, BGM_STEP_SEC * 2.4);
      }
      const perc = CLASSIC_PERC[idx];
      if (perc === 'T') playClassicDrum(atTime);
      else if (perc === 'p') playClassicPhach(atTime);
      else if (perc === 'B') {
        playClassicDrum(atTime);
        playClassicPhach(atTime + 0.012);
      }
    }

    // --- Warm instruments (KHÔNG dùng sawtooth/square trực tiếp, giữ quãng trung rõ ràng & ấm) ---
    function playWarmPluck(freq, atTime, { duration = 1.0, gainPeak = 0.095, graceFreq = 0, vibrato = false } = {}) {
      const tri = c.createOscillator();
      const sin = c.createOscillator();
      const over = c.createOscillator(); // bồi âm 2x dạng sine thuần rất nhẹ giúp dây gảy rõ nét, không chói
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
      connectWarm(g, true);

      tri.start(atTime);
      sin.start(atTime);
      over.start(atTime);
      tri.stop(atTime + duration + 0.04);
      sin.stop(atTime + duration + 0.04);
      over.stop(atTime + duration + 0.04);
    }

    function playWarmFlute(freq, atTime, { duration = 1.25, gainPeak = 0.095, graceFreq = 0 } = {}) {
      const sin = c.createOscillator();
      const tri = c.createOscillator();
      const harm2 = c.createOscillator();
      sin.type = 'sine';
      tri.type = 'triangle'; // cùng quãng âm làm dày thân tiếng sáo
      harm2.type = 'sine';   // bồi âm quãng 8 nhẹ giúp giai điệu sáo rõ trên loa laptop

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
      connectWarm(g, true);

      sin.start(atTime);
      tri.start(atTime);
      harm2.start(atTime);
      lfo.start(atTime);
      sin.stop(atTime + duration + 0.04);
      tri.stop(atTime + duration + 0.04);
      harm2.stop(atTime + duration + 0.04);
      lfo.stop(atTime + duration + 0.04);

      // Hơi thở tre rất nhẹ, ấm (không xì cao)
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
      connectWarm(bg, true);
      breath.start(atTime);
      breath.stop(atTime + duration + 0.03);
    }

    function playWarmPad(notes, atTime, totalDur, gainScale = 1.0, extraOverlap = 0.55) {
      const dur = totalDur + extraOverlap; // gối nhẹ sang hợp âm sau để nền luôn liền mạch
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
      connectWarm(g, true);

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
      const sub = c.createOscillator();
      const body = c.createOscillator();
      sub.type = 'sine';
      body.type = 'triangle';
      sub.frequency.setValueAtTime(freq, atTime);
      // Nếu nốt dưới 95 Hz (D2/E2), thêm nhẹ bồi âm 2x lọc ở 320 Hz để loa laptop nghe rõ độ ấm
      body.frequency.setValueAtTime(freq < 95 ? freq * 2 : freq, atTime);

      const bodyGain = c.createGain();
      bodyGain.gain.setValueAtTime(freq < 95 ? 0.34 : 0.4, atTime);

      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.setValueAtTime(0.65, atTime);
      lp.frequency.setValueAtTime(330, atTime);
      lp.frequency.exponentialRampToValueAtTime(185, atTime + 0.45);

      const g = c.createGain();
      const peak = gainPeak;
      g.gain.setValueAtTime(0.0001, atTime);
      g.gain.linearRampToValueAtTime(peak, atTime + 0.028);
      g.gain.exponentialRampToValueAtTime(peak * 0.56, atTime + duration * 0.38);
      g.gain.exponentialRampToValueAtTime(0.0001, atTime + duration);

      sub.connect(lp);
      body.connect(bodyGain);
      bodyGain.connect(lp);
      lp.connect(g);
      connectWarm(g, false);

      sub.start(atTime);
      body.start(atTime);
      sub.stop(atTime + duration + 0.04);
      body.stop(atTime + duration + 0.04);
    }

    function playWarmDrum(atTime, gainPeak = 0.105) {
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
      connectWarm(g, true);
      osc.start(atTime);
      osc.stop(atTime + 0.38);
    }

    function playWarmWood(atTime) {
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
      connectWarm(g, true);
      sin.start(atTime);
      tri.start(atTime);
      sin.stop(atTime + 0.08);
      tri.stop(atTime + 0.08);
    }

    function scheduleWarmStep(stepIdx, atTime) {
      const idx = stepIdx % WARM_TOTAL_STEPS;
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

    // --- SFX helpers (dùng đúng phong cách game gốc, phát qua sfxBus) ---
    function playSfxTone({ freq, endFreq = null, type = 'sine', gainPeak = 0.16, duration = 0.12, delay = 0 }, atBase = c.currentTime) {
      const t0 = atBase + delay;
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
      g.connect(sfxBus);
      osc.start(t0);
      osc.stop(t0 + duration + 0.02);
    }

    function playSfxCorrect(atBase = c.currentTime) {
      [N.D5, N.E5, N.G5, N.A5].forEach((f, idx) => {
        playClassicDanTranh(f, atBase + idx * 0.068, { duration: 0.36, gainPeak: 0.14, toSfx: true });
      });
      playSfxTone({ freq: N.A5, type: 'sine', gainPeak: 0.13, duration: 0.14, delay: 0.06 }, atBase);
      playSfxTone({ freq: N.D6, type: 'sine', gainPeak: 0.15, duration: 0.26, delay: 0.15 }, atBase);
    }

    function playSfxWrong(atBase = c.currentTime) {
      playSfxTone({ freq: N.E3 * 2, endFreq: N.D3 * 2, type: 'triangle', gainPeak: 0.15, duration: 0.16, delay: 0 }, atBase);
      playSfxTone({ freq: N.D3 * 1.5, endFreq: N.D3, type: 'triangle', gainPeak: 0.14, duration: 0.22, delay: 0.12 }, atBase);
    }

    return {
      masterGain,
      sfxBus,
      classicBus,
      warmBus,
      warmTrim,
      scheduleClassicStep,
      scheduleWarmStep,
      playClassicDanTranh,
      playSfxTone,
      playSfxCorrect,
      playSfxWrong,
      playWarmDrum,
      scheduleResultsCue: (cueType, startAt) => {
        const S = BGM_STEP_SEC;
        if (cueType === 'results_early') {
          playWarmPad([N.D3, N.A3], startAt, S * 7.2, 1.0, 0);
          playWarmPad([N.G3, N.D4], startAt + S * 5.8, S * 6.0, 1.0, 0);
          playWarmPad([N.D3, N.A3], startAt + S * 10.5, S * 6.5, 1.0, 0);

          playWarmBass(N.D3, startAt, S * 4.2, 0.07);
          playWarmBass(N.G2, startAt + S * 4.0, S * 4.2, 0.07);
          playWarmBass(N.A2, startAt + S * 8.0, S * 3.5, 0.07);
          playWarmBass(N.D3, startAt + S * 11.0, S * 5.5, 0.07);

          [
            { step: 0, f: N.A3, d: 2.2 },
            { step: 2, f: N.G3, d: 2.2 },
            { step: 4, f: N.E3, d: 2.2 },
            { step: 6, f: N.G3, d: 2.2 },
            { step: 8, f: N.A3, d: 2.4 },
            { step: 10, f: N.G3, d: 2.0 },
          ].forEach((n) => playWarmPluck(n.f, startAt + n.step * S, { duration: n.d * S, gainPeak: 0.082 }));

          [N.D3, N.A3, N.D4].forEach((rf, i) => {
            playWarmPluck(rf, startAt + 11 * S + i * 0.052, {
              duration: 5.5 * S,
              gainPeak: i === 2 ? 0.088 : 0.058,
              vibrato: i === 2,
            });
          });

          playWarmFlute(N.A4, startAt + 2 * S, { duration: 2.8 * S, gainPeak: 0.079, graceFreq: N.G4 });
          playWarmFlute(N.G4, startAt + 5 * S, { duration: 2.8 * S, gainPeak: 0.079 });
          playWarmFlute(N.E4, startAt + 8 * S, { duration: 2.6 * S, gainPeak: 0.076 });
          playWarmFlute(N.D4, startAt + 11 * S, { duration: 5.2 * S, gainPeak: 0.079, graceFreq: N.E4 });
          return S * 17.2;
        }

        if (cueType === 'results_team') {
          playWarmPad([N.D3, N.A3], startAt, S * 6.5, 1.05, 0);
          playWarmPad([N.G3, N.D4], startAt + S * 5.0, S * 6.0, 1.05, 0);
          playWarmPad([N.E3, N.B3], startAt + S * 9.5, S * 5.5, 1.05, 0);
          playWarmPad([N.D3, N.A3, N.D4], startAt + S * 13.5, S * 6.8, 1.05, 0);

          playWarmBass(N.D3, startAt, S * 3.8, 0.074);
          playWarmBass(N.G2, startAt + S * 4.0, S * 3.8, 0.074);
          playWarmBass(N.A2, startAt + S * 8.0, S * 3.2, 0.074);
          playWarmBass(N.G2, startAt + S * 11.0, S * 3.0, 0.074);
          playWarmBass(N.D3, startAt + S * 14.0, S * 6.0, 0.076);

          playWarmDrum(startAt, 0.09);
          playWarmDrum(startAt + 4 * S, 0.075);
          playWarmDrum(startAt + 8 * S, 0.08);
          playWarmDrum(startAt + 14 * S, 0.095);

          [
            { t: 0.0, f: N.D3, d: 2.2 },
            { t: 0.24, f: N.G3, d: 2.2 },
            { t: 0.48, f: N.A3, d: 2.2 },
            { t: 0.72, f: N.B3, d: 2.2 },
          ].forEach((n) => playWarmPluck(n.f, startAt + n.t, { duration: n.d * S, gainPeak: 0.082 }));

          [
            { step: 3, f: N.D4, d: 2.5 },
            { step: 5, f: N.E4, d: 2.2 },
            { step: 7, f: N.G4, d: 2.5 },
            { step: 9, f: N.A4, d: 2.6, vib: true },
            { step: 11, f: N.G4, d: 2.2 },
            { step: 12.5, f: N.E4, d: 2.0 },
          ].forEach((n) => playWarmPluck(n.f, startAt + n.step * S, { duration: n.d * S, gainPeak: 0.084, vibrato: Boolean(n.vib) }));

          [N.D3, N.A3, N.D4].forEach((rf, i) => {
            playWarmPluck(rf, startAt + 14 * S + i * 0.048, {
              duration: 6.2 * S,
              gainPeak: i === 2 ? 0.092 : 0.06,
              vibrato: i === 2,
            });
          });

          playWarmFlute(N.D4, startAt + 3 * S, { duration: 2.4 * S, gainPeak: 0.085, graceFreq: N.B3 });
          playWarmFlute(N.G4, startAt + 5.5 * S, { duration: 2.5 * S, gainPeak: 0.088 });
          playWarmFlute(N.B4, startAt + 8 * S, { duration: 3.0 * S, gainPeak: 0.088, graceFreq: N.A4 });
          playWarmFlute(N.A4, startAt + 11 * S, { duration: 2.6 * S, gainPeak: 0.085 });
          playWarmFlute(N.D4, startAt + 14 * S, { duration: 5.8 * S, gainPeak: 0.09, graceFreq: N.E4 });
          return S * 20.6;
        }

        // results_individual
        playWarmPad([N.D3, N.A3], startAt, S * 6.5, 1.0, 0);
        playWarmPad([N.G3, N.D4], startAt + S * 5.0, S * 5.8, 1.0, 0);
        playWarmPad([N.D3, N.A3, N.D4], startAt + S * 10.5, S * 7.8, 1.0, 0);

        playWarmBass(N.D3, startAt, S * 4.0, 0.07);
        playWarmBass(N.G2, startAt + S * 4.0, S * 4.0, 0.07);
        playWarmBass(N.A2, startAt + S * 8.0, S * 3.8, 0.07);
        playWarmBass(N.D3, startAt + S * 12.5, S * 6.0, 0.072);

        playWarmDrum(startAt, 0.085);
        playWarmDrum(startAt + 6 * S, 0.07);
        playWarmDrum(startAt + 12.5 * S, 0.09);

        [
          { t: 0.0, f: N.D3, d: 2.0 },
          { t: 0.14, f: N.A3, d: 2.0 },
          { t: 0.28, f: N.D4, d: 2.4 },
        ].forEach((n) => playWarmPluck(n.f, startAt + n.t, { duration: n.d * S, gainPeak: 0.082 }));

        [
          { step: 2, f: N.E4, d: 2.2 },
          { step: 3.5, f: N.G4, d: 2.5 },
          { step: 5.5, f: N.A4, d: 2.8, vib: true },
          { step: 8, f: N.G4, d: 2.4 },
          { step: 10, f: N.E4, d: 2.4 },
        ].forEach((n) => playWarmPluck(n.f, startAt + n.step * S, { duration: n.d * S, gainPeak: 0.084, vibrato: Boolean(n.vib) }));

        [N.D3, N.A3, N.D4].forEach((rf, i) => {
          playWarmPluck(rf, startAt + 12.5 * S + i * 0.05, {
            duration: 6.0 * S,
            gainPeak: i === 2 ? 0.09 : 0.058,
            vibrato: i === 2,
          });
        });

        playWarmFlute(N.A4, startAt + 2 * S, { duration: 3.2 * S, gainPeak: 0.085, graceFreq: N.G4 });
        playWarmFlute(N.B4, startAt + 5.5 * S, { duration: 2.6 * S, gainPeak: 0.085, graceFreq: N.A4 });
        playWarmFlute(N.G4, startAt + 8.5 * S, { duration: 3.2 * S, gainPeak: 0.084 });
        playWarmFlute(N.D4, startAt + 12.5 * S, { duration: 5.8 * S, gainPeak: 0.088, graceFreq: N.E4 });
        return S * 19.2;
      },
    };
  }

  // ==================== BỘ ĐIỀU KHIỂN REALTIME + OFFLINE EXPORT ====================
  const WarmBgmPreview = (() => {
    let ctx = null;
    let g = null;
    let activeVariant = 'warm'; // 'classic' | 'warm'
    let masterVol = 0.8;
    let isPlaying = false;
    let muted = false;
    let timer = null;
    let stepIdx = 0;
    let nextTime = 0;
    let duckTimer = null;
    let screenTimer = null;
    let transitionDucked = false;
    let loopCount = 0;
    let playStartMs = 0;
    let accumulatedMs = 0;
    let onStatus = null;

    function ensureLive() {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
        g = createAudioGraph(ctx);
        g.masterGain.gain.setValueAtTime(muted ? 0 : masterVol, ctx.currentTime);
        g.classicBus.gain.setValueAtTime(activeVariant === 'classic' ? 0.32 : 0.0001, ctx.currentTime);
        g.warmBus.gain.setValueAtTime(activeVariant === 'warm' ? 0.30 : 0.0001, ctx.currentTime);
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    function targetGainFor(variant) {
      return variant === 'classic' ? 0.32 : 0.30;
    }

    function totalStepsFor(variant = activeVariant) {
      return variant === 'classic' ? CLASSIC_TOTAL_STEPS : WARM_TOTAL_STEPS;
    }

    function sectionNameFor(variant, idx) {
      if (variant === 'classic') {
        if (idx < 32) return 'Đoạn A1 (0..31)';
        if (idx < 64) return 'Đoạn A2 (32..63)';
        if (idx < 96) return 'Đoạn B1 (64..95)';
        return 'Đoạn B2 (96..127)';
      }
      if (idx < 32) return 'Chu kỳ 1 — A1 (0..31)';
      if (idx < 64) return 'Chu kỳ 1 — A2 (32..63)';
      if (idx < 96) return 'Chu kỳ 1 — B1 (64..95)';
      if (idx < 128) return 'Chu kỳ 1 — B2 (96..127)';
      if (idx < 160) return 'Chu kỳ 2 — A1\' (128..159)';
      if (idx < 192) return 'Chu kỳ 2 — A2\' (160..191)';
      if (idx < 224) return 'Chu kỳ 2 — B1\' (192..223)';
      return 'Chu kỳ 2 — B2\' (224..255)';
    }

    function notify() {
      if (typeof onStatus !== 'function') return;
      const elapsedMs = isPlaying ? accumulatedMs + (Date.now() - playStartMs) : accumulatedMs;
      onStatus({
        variant: activeVariant,
        isPlaying,
        muted,
        stepIdx,
        totalSteps: totalStepsFor(),
        loopCount,
        elapsedMs,
        section: sectionNameFor(activeVariant, stepIdx),
      });
    }

    function tick() {
      if (!isPlaying || !ctx || muted) return;
      const horizon = ctx.currentTime + 0.28;
      if (nextTime < ctx.currentTime) {
        nextTime = ctx.currentTime + 0.04;
      }
      const total = totalStepsFor(activeVariant);
      while (nextTime < horizon) {
        if (activeVariant === 'classic') {
          g.scheduleClassicStep(stepIdx, nextTime);
        } else {
          g.scheduleWarmStep(stepIdx, nextTime);
        }
        nextTime += BGM_STEP_SEC;
        stepIdx += 1;
        if (stepIdx >= total) {
          stepIdx = 0;
          loopCount += 1;
        }
      }
      notify();
    }

    function start(variant = activeVariant) {
      activeVariant = variant === 'classic' ? 'classic' : 'warm';
      const c = ensureLive();
      if (!c) return false;
      const now = c.currentTime;
      g.classicBus.gain.cancelScheduledValues(now);
      g.warmBus.gain.cancelScheduledValues(now);
      g.classicBus.gain.setTargetAtTime(activeVariant === 'classic' ? 0.32 : 0.0001, now, 0.05);
      g.warmBus.gain.setTargetAtTime(activeVariant === 'warm' ? 0.30 : 0.0001, now, 0.05);

      if (!muted) {
        g.masterGain.gain.cancelScheduledValues(now);
        g.masterGain.gain.setValueAtTime(Math.max(0.0001, g.masterGain.gain.value), now);
        g.masterGain.gain.linearRampToValueAtTime(masterVol, now + 0.24);
      }

      if (!isPlaying) {
        isPlaying = true;
        playStartMs = Date.now();
        stepIdx = stepIdx % totalStepsFor(activeVariant);
        nextTime = now + 0.05;
        timer = window.setInterval(tick, 85);
      }
      notify();
      return true;
    }

    function stop() {
      if (isPlaying) {
        accumulatedMs += Date.now() - playStartMs;
      }
      isPlaying = false;
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
      if (ctx && g) {
        const now = ctx.currentTime;
        g.classicBus.gain.cancelScheduledValues(now);
        g.warmBus.gain.cancelScheduledValues(now);
        g.classicBus.gain.setTargetAtTime(0.0001, now, 0.05);
        g.warmBus.gain.setTargetAtTime(0.0001, now, 0.05);
      }
      notify();
    }

    function switchVariant(nextVariant, { resetPhase = false } = {}) {
      const target = nextVariant === 'classic' ? 'classic' : 'warm';
      const prev = activeVariant;
      activeVariant = target;
      if (resetPhase) {
        stepIdx = 0;
        loopCount = 0;
      } else {
        // Giữ cùng vị trí ô nhịp (bước % 128) để so sánh A/B tức thời trên cùng câu nhạc
        stepIdx = stepIdx % totalStepsFor(target);
      }
      if (ctx && g && prev !== target) {
        const now = ctx.currentTime;
        g.classicBus.gain.cancelScheduledValues(now);
        g.warmBus.gain.cancelScheduledValues(now);
        g.classicBus.gain.setTargetAtTime(target === 'classic' ? 0.32 : 0.0001, now, 0.055);
        g.warmBus.gain.setTargetAtTime(target === 'warm' ? 0.30 : 0.0001, now, 0.055);
      }
      if (!isPlaying) {
        start(target);
      } else {
        notify();
      }
    }

    function jumpToLoopSeam(secondsBefore = 5) {
      const total = totalStepsFor(activeVariant);
      const backSteps = Math.max(4, Math.round(secondsBefore / BGM_STEP_SEC));
      stepIdx = Math.max(0, total - backSteps);
      if (ctx && isPlaying) {
        nextTime = ctx.currentTime + 0.06;
      }
      notify();
    }

    function jumpToStep(step) {
      const total = totalStepsFor(activeVariant);
      stepIdx = ((step % total) + total) % total;
      if (ctx && isPlaying) {
        nextTime = ctx.currentTime + 0.06;
      }
      notify();
    }

    function setMasterVolume(val) {
      masterVol = Math.max(0.05, Math.min(1, Number(val) || 0.8));
      if (ctx && g && !muted) {
        const now = ctx.currentTime;
        g.masterGain.gain.cancelScheduledValues(now);
        g.masterGain.gain.setTargetAtTime(masterVol, now, 0.04);
      }
      notify();
    }

    function setMuted(nextMuted) {
      muted = Boolean(nextMuted);
      const c = ensureLive();
      if (c && g) {
        const now = c.currentTime;
        g.masterGain.gain.cancelScheduledValues(now);
        if (muted) {
          // Fade tắt êm 180ms tránh click/pop
          g.masterGain.gain.setTargetAtTime(0.0001, now, 0.055);
          if (timer) {
            window.clearInterval(timer);
            timer = null;
          }
          if (isPlaying) {
            accumulatedMs += Date.now() - playStartMs;
            isPlaying = false;
          }
        } else {
          g.masterGain.gain.setTargetAtTime(masterVol, now, 0.085);
        }
      }
      notify();
      return muted;
    }

    function duck(ms = 900) {
      if (!ctx || !g || muted) return;
      const now = ctx.currentTime;
      const bus = activeVariant === 'classic' ? g.classicBus : g.warmBus;
      bus.gain.cancelScheduledValues(now);
      bus.gain.setTargetAtTime(0.09, now, 0.04);
      if (duckTimer) window.clearTimeout(duckTimer);
      duckTimer = window.setTimeout(() => {
        if (!ctx || !g || muted || transitionDucked) return;
        const b = activeVariant === 'classic' ? g.classicBus : g.warmBus;
        b.gain.setTargetAtTime(targetGainFor(activeVariant), ctx.currentTime, 0.18);
      }, ms);
    }

    function triggerScreenTransition() {
      const c = ensureLive();
      if (!c || !g || muted || !isPlaying) return;
      const now = c.currentTime;
      const bus = activeVariant === 'classic' ? g.classicBus : g.warmBus;
      transitionDucked = true;
      bus.gain.cancelScheduledValues(now);
      bus.gain.setTargetAtTime(0.11, now, 0.06);
      g.playSfxTone({ freq: N.E4, endFreq: N.A4, type: 'sine', gainPeak: 0.1, duration: 0.09 });
      if (screenTimer) window.clearTimeout(screenTimer);
      screenTimer = window.setTimeout(() => {
        transitionDucked = false;
        if (!ctx || !g || muted || !isPlaying) return;
        const b = activeVariant === 'classic' ? g.classicBus : g.warmBus;
        b.gain.setTargetAtTime(targetGainFor(activeVariant), ctx.currentTime, 0.14);
      }, 220);
    }

    function triggerSfx(name) {
      const c = ensureLive();
      if (!c || !g || muted) return;
      const now = c.currentTime;
      switch (name) {
        case 'click':
          g.playSfxTone({ freq: 587.33, endFreq: 440, type: 'triangle', gainPeak: 0.13, duration: 0.06 });
          break;
        case 'select':
          g.playClassicDanTranh(N.A4, now, { duration: 0.18, gainPeak: 0.11, toSfx: true });
          break;
        case 'pickup':
          g.playSfxTone({ freq: N.D4, endFreq: N.G4, type: 'sine', gainPeak: 0.11, duration: 0.075 });
          break;
        case 'drop':
          g.playSfxTone({ freq: N.G4, endFreq: N.D4, type: 'triangle', gainPeak: 0.14, duration: 0.085 });
          break;
        case 'correct':
          duck(1000);
          g.playSfxCorrect(now);
          break;
        case 'wrong':
          duck(700);
          g.playSfxWrong(now);
          break;
        case 'reveal':
          duck(650);
          [N.D4, N.E4, N.G4, N.A4].forEach((f, idx) => {
            g.playClassicDanTranh(f, now + idx * 0.06, { duration: 0.28, gainPeak: 0.095, toSfx: true });
          });
          break;
        case 'timeout':
          duck(1200);
          g.playWarmDrum(now);
          g.playSfxTone({ freq: N.A4, endFreq: N.G4, type: 'triangle', gainPeak: 0.15, duration: 0.2, delay: 0 });
          g.playSfxTone({ freq: N.E4, endFreq: N.D4, type: 'triangle', gainPeak: 0.16, duration: 0.32, delay: 0.17 });
          break;
        case 'finish':
          duck(1700);
          g.playWarmDrum(now);
          [N.D4, N.G4, N.A4, N.B4, N.D5, N.A5].forEach((f, idx) => {
            g.playClassicDanTranh(f, now + idx * 0.075, {
              duration: 0.55,
              gainPeak: 0.135,
              vibrato: idx === 5,
              toSfx: true,
            });
          });
          break;
        default:
          break;
      }
    }

    function encodeWavInt16Base64(audioBuffer) {
      const numCh = audioBuffer.numberOfChannels;
      const sampleRate = audioBuffer.sampleRate;
      const frames = audioBuffer.length;
      const dataSize = frames * numCh * 2;
      const buf = new ArrayBuffer(44 + dataSize);
      const view = new DataView(buf);

      const writeStr = (off, s) => {
        for (let i = 0; i < s.length; i += 1) view.setUint8(off + i, s.charCodeAt(i));
      };
      writeStr(0, 'RIFF');
      view.setUint32(4, 36 + dataSize, true);
      writeStr(8, 'WAVE');
      writeStr(12, 'fmt ');
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, numCh, true);
      view.setUint32(24, sampleRate, true);
      view.setUint32(28, sampleRate * numCh * 2, true);
      view.setUint16(32, numCh * 2, true);
      view.setUint16(34, 16, true);
      writeStr(36, 'data');
      view.setUint32(40, dataSize, true);

      const channels = [];
      for (let c = 0; c < numCh; c += 1) channels.push(audioBuffer.getChannelData(c));
      let offset = 44;
      for (let i = 0; i < frames; i += 1) {
        for (let c = 0; c < numCh; c += 1) {
          const s = Math.max(-1, Math.min(1, channels[c][i]));
          view.setInt16(offset, s < 0 ? Math.round(s * 32768) : Math.round(s * 32767), true);
          offset += 2;
        }
      }

      const bytes = new Uint8Array(buf);
      const chunk = 0x8000;
      const parts = [];
      for (let i = 0; i < bytes.length; i += chunk) {
        parts.push(String.fromCharCode.apply(null, bytes.subarray(i, i + chunk)));
      }
      return btoa(parts.join(''));
    }

    async function renderOffline(variant, { durationSec = null, startStep = 0, sampleRate = 44100 } = {}) {
      const OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      const isClassic = variant === 'classic';
      const isSfx = variant === 'sfx';
      const isResultCue = variant === 'results_individual' || variant === 'results_team' || variant === 'results_early';
      const resultDurMap = {
        results_individual: 6.95,
        results_team: 7.45,
        results_early: 6.3,
      };
      const defaultDur = isClassic
        ? CLASSIC_TOTAL_STEPS * BGM_STEP_SEC
        : isSfx
          ? 4.2
          : isResultCue
            ? resultDurMap[variant]
            : (WARM_TOTAL_STEPS + 18) * BGM_STEP_SEC;
      const dur = durationSec || defaultDur;
      const totalFrames = Math.ceil(dur * sampleRate);
      const off = new OfflineCtx(2, totalFrames, sampleRate);
      const graph = createAudioGraph(off);
      graph.masterGain.gain.setValueAtTime(0.8, 0);

      if (isSfx) {
        graph.classicBus.gain.setValueAtTime(0, 0);
        graph.warmBus.gain.setValueAtTime(0, 0);
        graph.playSfxTone({ freq: 587.33, endFreq: 440, type: 'triangle', gainPeak: 0.13, duration: 0.06 }, 0.1);
        graph.playSfxTone({ freq: N.G4, endFreq: N.D4, type: 'triangle', gainPeak: 0.14, duration: 0.085 }, 0.65);
        graph.playSfxCorrect(1.2);
        graph.playSfxWrong(2.6);
      } else if (isResultCue) {
        graph.classicBus.gain.setValueAtTime(0, 0);
        graph.warmBus.gain.setValueAtTime(0.30, 0);
        graph.warmTrim.gain.setValueAtTime(0.96, 0);
        graph.scheduleResultsCue(variant, 0.06);
      } else {
        graph.classicBus.gain.setValueAtTime(isClassic ? 0.32 : 0, 0);
        graph.warmBus.gain.setValueAtTime(isClassic ? 0 : 0.30, 0);
        const totalSteps = Math.ceil((dur - 0.1) / BGM_STEP_SEC);
        for (let s = 0; s < totalSteps; s += 1) {
          const t = 0.05 + s * BGM_STEP_SEC;
          if (t + 0.02 >= dur) break;
          if (isClassic) {
            graph.scheduleClassicStep(startStep + s, t);
          } else {
            graph.scheduleWarmStep(startStep + s, t);
          }
        }
      }

      const rendered = await off.startRendering();
      const ch0 = rendered.getChannelData(0);
      const ch1 = rendered.getChannelData(1);
      let peak = 0;
      let sumSq = 0;
      let sum = 0;
      for (let i = 0; i < ch0.length; i += 1) {
        const l = ch0[i];
        const r = ch1[i];
        peak = Math.max(peak, Math.abs(l), Math.abs(r));
        sumSq += 0.5 * (l * l + r * r);
        sum += 0.5 * (l + r);
      }
      const rms = Math.sqrt(sumSq / ch0.length);
      return {
        variant,
        sampleRate,
        durationSec: rendered.duration,
        peak,
        rmsDb: rms > 0 ? 20 * Math.log10(rms) : -120,
        dcOffset: sum / ch0.length,
        wavBase64: encodeWavInt16Base64(rendered),
      };
    }

    let resultsTimer = null;

    function playResultsCuePreview(cueType = 'results_individual') {
      const c = ensureLive();
      if (!c || muted) return false;
      if (resultsTimer) {
        window.clearTimeout(resultsTimer);
        resultsTimer = null;
      }
      // Fade out nhạc nền trước khi phát nhạc kết quả
      if (isPlaying) {
        stop();
      }
      const now = c.currentTime;
      g.classicBus.gain.cancelScheduledValues(now);
      g.classicBus.gain.setTargetAtTime(0.0001, now, 0.04);
      g.warmBus.gain.cancelScheduledValues(now);
      g.warmBus.gain.setValueAtTime(0.0001, now);
      g.masterGain.gain.cancelScheduledValues(now);
      g.masterGain.gain.setValueAtTime(masterVol, now);

      resultsTimer = window.setTimeout(() => {
        resultsTimer = null;
        if (muted || !ctx) return;
        const t = ctx.currentTime;
        g.warmTrim.gain.cancelScheduledValues(t);
        g.warmTrim.gain.setValueAtTime(0.96, t);
        g.warmBus.gain.cancelScheduledValues(t);
        g.warmBus.gain.setValueAtTime(0.0001, t);
        g.warmBus.gain.linearRampToValueAtTime(0.30, t + 0.08);
        g.scheduleResultsCue(cueType, t + 0.03);
      }, 180);
      return true;
    }

    function returnFromResultsToBgm() {
      if (resultsTimer) {
        window.clearTimeout(resultsTimer);
        resultsTimer = null;
      }
      if (!ctx || muted) return;
      const now = ctx.currentTime;
      g.warmBus.gain.cancelScheduledValues(now);
      g.warmBus.gain.setTargetAtTime(0.0001, now, 0.05);
      g.warmTrim.gain.setValueAtTime(WARM_GAIN_TRIM, now + 0.2);
      window.setTimeout(() => {
        if (!muted) start(activeVariant);
      }, 220);
    }

    return {
      start,
      stop,
      switchVariant,
      jumpToLoopSeam,
      jumpToStep,
      setMasterVolume,
      setMuted,
      duck,
      triggerScreenTransition,
      triggerSfx,
      playResultsCuePreview,
      returnFromResultsToBgm,
      renderOffline,
      setOnStatus: (fn) => {
        onStatus = fn;
      },
      getConfig: () => ({
        bpm: 88,
        stepSec: BGM_STEP_SEC,
        classicSteps: CLASSIC_TOTAL_STEPS,
        warmSteps: WARM_TOTAL_STEPS,
        classicLoopSec: CLASSIC_TOTAL_STEPS * BGM_STEP_SEC,
        warmLoopSec: WARM_TOTAL_STEPS * BGM_STEP_SEC,
        warmGainTrim: WARM_GAIN_TRIM,
      }),
      getStatus: () => ({
        variant: activeVariant,
        isPlaying,
        muted,
        stepIdx,
        totalSteps: totalStepsFor(),
        loopCount,
        section: sectionNameFor(activeVariant, stepIdx),
      }),
    };
  })();

  window.WarmBgmPreview = WarmBgmPreview;
})();
