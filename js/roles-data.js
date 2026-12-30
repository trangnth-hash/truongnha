/* ==========================================================================
   TRƯỜNG NHÀ UI — DỮ LIỆU ĐA VAI TRÒ (ĐỒNG BỘ STAGING.SAOKHUE.IO)
   Học sinh · Giáo viên · Tác giả · Quản trị nội dung
   ========================================================================== */

(function () {
  "use strict";

  const ORIGIN_BASE = "https://staging-truongnha.saokhue.io";

  window.TRUONGNHA_ROLES_DATA = {
    originBase: ORIGIN_BASE,

    /* ======================================================================
       1. VAI TRÒ HỌC SINH
       ====================================================================== */
    student: {
      profile: {
        name: "[TEST] CN Học sinh 1",
        greeting: "Chào sinh 1!",
        email: "manhdv+cn-hs1@saokhue.io",
        gradeLabel: "LỚP 1",
        dateLabel: "THỨ BA, 8/12",
        avatarText: "1",
        companionName: "Cáo Cam",
        companionQuote: "Em đang làm dở bài Toán. Mình làm tiếp nhé!",
        todayMinutes: 25,
        streak: 1,
        stars: 75,
        badges: 2,
        longestStreak: 3
      },

      librarySummary: {
        learnedCount: 2,
        totalLessons: 41,
        avgScore: "10,0",
        completedLessonTitles: {
          "Các số 0, 1, 2, 3, 4, 5": { score: "10,0", quiz: "10,0/10 cao nhất · 1 lần làm", interactive: "7,7/10 cao nhất · 2 lần làm", slide: "Đã xem hết" },
          "Các số 6, 7, 8, 9, 10": { score: "10,0", quiz: "10,0/10 cao nhất · 1 lần làm", interactive: "Chưa làm", slide: "Đã xem hết" }
        }
      },

      todayTasks: [
        {
          id: "t-1",
          order: 1,
          tag: "HỌC TIẾP",
          subject: "Toán",
          subjId: "toan",
          title: "Ôn tập các số đến 100 – Toán 2",
          progressText: "",
          progressPct: 0,
          primary: true,
          url: `${ORIGIN_BASE}/?lop=2&mon=toan`
        },
        {
          id: "t-2",
          order: 2,
          tag: "HỌC TIẾP",
          subject: "Toán",
          subjId: "toan",
          title: "Bài tập: Bài 4: Ôn tập bảng nhân 2; 5, bảng chia 2; 5",
          progressText: "5/12 câu",
          progressPct: 42,
          primary: false,
          url: `${ORIGIN_BASE}/?lop=3&mon=toan`
        },
        {
          id: "t-3",
          order: 3,
          tag: "HỌC TIẾP",
          subject: "Tiếng Anh",
          subjId: "ta",
          title: "Unit 1 Lesson 1: Pasta, pizza, popcorn",
          progressText: "",
          progressPct: 0,
          primary: false,
          url: `${ORIGIN_BASE}/?lop=2&mon=tieng-anh`
        },
        {
          id: "t-4",
          order: 4,
          tag: "HỌC TIẾP",
          subject: "Đạo đức",
          subjId: "dd",
          title: "Quan tâm, chăm sóc cha mẹ cùng bạn Na",
          progressText: "",
          progressPct: 0,
          primary: false,
          url: `${ORIGIN_BASE}/?lop=1&mon=dao-duc`
        }
      ],

      quickSubjects: [
        { id: "dd", artKey: "dd", label: "Đạo đức", count: "6 học liệu", color: "#EA580C", softBg: "#FFF1EB", grade: 1, featured: true },
        { id: "toan", artKey: "toan", label: "Toán", count: "89 học liệu", color: "#2563EB", softBg: "#EFF6FF", grade: 2 },
        { id: "tv", artKey: "tv", label: "Tiếng Việt", count: "45 học liệu", color: "#E11D48", softBg: "#FFF1F5", grade: 2 },
        { id: "ta", artKey: "ta", label: "Tiếng Anh", count: "58 học liệu", color: "#0891B2", softBg: "#ECFEFF", grade: 2 }
      ],

      recentPracticed: [
        { title: "Ôn tập các số đến 100 – Toán 2", meta: "Toán 2 · 6 giờ trước", score: "10,0/10", status: "Đã hoàn thành", res: "toan2-so100" },
        { title: "Các số 0, 1, 2, 3, 4, 5", meta: "Toán 1 · 7 giờ trước", score: "10,0/10", status: "Đã hoàn thành", res: "toan1-b1" },
        { title: "Các số 6, 7, 8, 9, 10", meta: "Toán 1 · 7 giờ trước", score: "10,0/10", status: "Đã hoàn thành", res: "toan1-b2" },
        { title: "Mái ấm gia đình – Em làm việc nhà", meta: "Đạo đức 1 · 6 ngày trước", score: "9,5/10", status: "Đã hoàn thành", res: "dd1-giadinh" },
        { title: "Yêu thương bạn bè cùng bạn Na", meta: "Đạo đức 1 · 6 ngày trước", score: "10,0/10", status: "Đã hoàn thành", res: "dd1-banbe" },
        { title: "Hát: Con chim chích chòe", meta: "Âm nhạc 2 · 6 ngày trước", score: "9,0/10", status: "Đã hoàn thành", res: "an2-chichchoe" },
        { title: "Đọc nhạc: Mi – Son – La", meta: "Âm nhạc 2 · 6 ngày trước", score: "9,2/10", status: "Đã hoàn thành", res: "an2-docnhac" }
      ],

      exploreMore: [
        { title: "Bài tập: Siêu anh chị của em nhỏ", meta: "Đạo đức 1 · Bộ bài tập", subject: "dd" },
        { title: "Quan tâm, chăm sóc cha mẹ cùng bạn Na", meta: "Đạo đức 1 · Slide ôn tập", subject: "dd" },
        { title: "Bài tập: Phép trừ (qua 10) trong phạm vi 20", meta: "Toán 2 · Bộ bài tập", subject: "toan" },
        { title: "Unit 2 Lesson 3: My family", meta: "Tiếng Anh 2 · Slide ôn tập", subject: "ta" },
        { title: "Bài tập: Luyện tập chung – Hình học phẳng", meta: "Toán 2 · Bộ bài tập", subject: "toan" },
        { title: "Bảo vệ cây xanh quanh trường em", meta: "Tự nhiên và Xã hội 1 · Slide ôn tập", subject: "tnxh" }
      ],

      sampleAssignments: [
        {
          id: "hs-a1",
          title: "Thử thách: Đường đua biểu thức",
          subject: "Toán · Lớp 3",
          due: "Hạn 19/12/2026",
          mode: "Làm trên máy",
          progress: "5/10 câu",
          status: "Đang làm",
          tone: "warn"
        },
        {
          id: "hs-a2",
          title: "Bài tập: Starter: B. The alphabet",
          subject: "Tiếng Anh · Lớp 3",
          due: "Không có hạn",
          mode: "Làm trên máy",
          progress: "11/11 câu",
          status: "Đã hoàn thành",
          tone: "ok"
        },
        {
          id: "hs-a3",
          title: "Bài tập: Ôn tập đọc hiểu Chủ điểm Gia đình",
          subject: "Tiếng Việt · Lớp 2",
          due: "Hạn 22/12/2026",
          mode: "Làm trên máy",
          progress: "0/12 câu",
          status: "Chưa làm",
          tone: "idle"
        }
      ],

      results: {
        heroSpeech: "Em đã thử 80 câu mới và tự làm đúng 74 câu. Mình đi tiếp nhé!",
        heroSub: "60 ngày qua, 9/10 – 8/12. Đang làm dở 7 lượt.",
        stats: [
          { value: "18", label: "lượt hoàn thành", tone: "blue" },
          { value: "4", label: "ngày có học", tone: "indigo" },
          { value: "74", label: "câu tự làm đúng", tone: "green" },
          { value: "75", label: "sao đã nhận", tone: "amber" },
          { value: "1", label: "ngày học liên tục", tone: "orange" }
        ],
        weeks: [
          { label: "5/10", count: 0, dots: [0, 0, 0, 0, 0, 0, 0] },
          { label: "12/10", count: 0, dots: [0, 0, 0, 0, 0, 0, 0] },
          { label: "19/10", count: 0, dots: [0, 0, 0, 0, 0, 0, 0] },
          { label: "26/10", count: 0, dots: [0, 0, 0, 0, 0, 0, 0] },
          { label: "2/11", count: 0, dots: [0, 0, 0, 0, 0, 0, 0] },
          { label: "9/11", count: 0, dots: [0, 0, 0, 0, 0, 0, 0] },
          { label: "16/11", count: 0, dots: [0, 0, 0, 0, 0, 0, 0] },
          { label: "23/11", count: 0, dots: [0, 0, 0, 0, 0, 0, 0] },
          { label: "30/11", count: 100, dots: [1, 1, 1, 0, 1, 0, 0] },
          { label: "Tuần này", count: 23, dots: [1, 1, 0, 0, 0, 0, 0], current: true }
        ],
        weekCaption: "Tuần này: 1 ngày có học, 23 câu đã trả lời, 3 lượt hoàn thành. Số trong vòng tròn là câu đã trả lời trong tuần; mỗi chấm nhỏ là một ngày, chấm đậm là ngày có học.",
        goalSubjects: [
          {
            id: "dd",
            name: "Đạo đức",
            badge: "Mục tiêu 3/6",
            done: 3,
            total: 6,
            pct: 50,
            hasTarget: true,
            good: [
              { title: "Thể hiện tình cảm với ông bà, cha mẹ", detail: "8/8 câu · Hoàn thành", bai: "Bài 1: Mái ấm gia đình" },
              { title: "Nhận biết việc làm phụ giúp gia đình", detail: "6/6 câu · Hoàn thành", bai: "Bài 2: Em làm việc nhà" },
              { title: "Lễ phép chào hỏi người thân trong nhà", detail: "6/6 câu · Hoàn thành", bai: "Bài 3: Yêu thương bạn bè" }
            ],
            needPractice: [],
            notGood: [],
            untried: [
              { title: "Biết quan tâm, sẻ chia với em nhỏ", detail: "Chưa thử · 1 bài tập", bai: "Siêu anh chị của em nhỏ" },
              { title: "Giữ gìn đồ dùng chung ở lớp", detail: "Chưa thử · 1 slide", bai: "Bài 5: Giữ gìn sách vở" },
              { title: "Nói lời cảm ơn, xin lỗi đúng lúc", detail: "Chưa thử · 1 bài tập", bai: "Bài 6: Lời nói hay" }
            ]
          },
          {
            id: "an2",
            name: "Âm nhạc lớp 2",
            badge: "Làm tốt 3/5",
            done: 3,
            total: 5,
            pct: 60,
            hasTarget: false,
            good: [
              { title: "Hát đúng giai điệu bài Con chim chích chòe", detail: "9/10 câu", bai: "Chủ đề 1" },
              { title: "Nhận biết nốt Mi – Son – La", detail: "6/6 câu", bai: "Chủ đề 2" },
              { title: "Vỗ tay theo nhịp 2/4", detail: "5/5 câu", bai: "Chủ đề 3" }
            ],
            needPractice: [],
            notGood: [],
            untried: [
              { title: "Phân biệt âm thanh cao – thấp", detail: "Chưa thử", bai: "Chủ đề 4" },
              { title: "Chơi nhạc cụ gõ thanh phách", detail: "Chưa thử", bai: "Chủ đề 5" }
            ]
          },
          {
            id: "toan2",
            name: "Toán lớp 2",
            badge: "Làm tốt 5/5",
            done: 5,
            total: 5,
            pct: 100,
            hasTarget: false,
            good: [
              { title: "Đọc, viết, so sánh các số đến 100", detail: "12/12 câu", bai: "Bài 1: Ôn tập các số đến 100" },
              { title: "Xác định số liền trước, số liền sau", detail: "8/8 câu", bai: "Bài 2: Tia số" },
              { title: "Tính nhẩm phép cộng qua 10", detail: "10/10 câu", bai: "Bài 7: Phép cộng (qua 10)" },
              { title: "Tính nhẩm phép trừ qua 10", detail: "9/10 câu", bai: "Bài 11: Phép trừ (qua 10)" },
              { title: "Giải bài toán thêm bớt một bước", detail: "10/10 câu", bai: "Bài 14: Luyện tập chung" }
            ],
            needPractice: [],
            notGood: [],
            untried: []
          },
          {
            id: "toan1",
            name: "Toán",
            badge: "Làm tốt 4/134",
            done: 4,
            total: 134,
            pct: 3,
            hasTarget: false,
            good: [
              { title: "Đếm và nhận biết các số 0–5", detail: "13/13 câu", bai: "Bài 1: Các số 0, 1, 2, 3, 4, 5" },
              { title: "Đếm và nhận biết các số 6–10", detail: "10/10 câu", bai: "Bài 2: Các số 6, 7, 8, 9, 10" },
              { title: "So sánh nhiều hơn, ít hơn, bằng nhau", detail: "8/8 câu", bai: "Bài 3: Nhiều hơn, ít hơn" },
              { title: "Nhận dạng hình vuông, hình tròn, tam giác", detail: "6/6 câu", bai: "Bài 6: Thực hành lắp ghép" }
            ],
            needPractice: [
              { title: "Gộp và tách số trong phạm vi 10", detail: "6/10 câu · Cần luyện thêm", bai: "Bài 5: Mấy và mấy" }
            ],
            notGood: [],
            untried: [
              { title: "Phép cộng trong phạm vi 10", detail: "Chưa thử", bai: "Bài 10" },
              { title: "Phép trừ trong phạm vi 10", detail: "Chưa thử", bai: "Bài 12" }
            ]
          },
          { id: "toan3", name: "Toán lớp 3", badge: "Làm tốt 1/2", done: 1, total: 2, pct: 50, hasTarget: false, good: [{ title: "Ôn tập bảng nhân 2 và bảng nhân 5", detail: "5/12 câu (đang làm)", bai: "Bài 4" }], needPractice: [], notGood: [], untried: [{ title: "Bảng chia 2 và bảng chia 5", detail: "Chưa thử", bai: "Bài 4" }] },
          { id: "an1", name: "Âm nhạc", badge: "Làm tốt 0/6", done: 0, total: 6, pct: 0, hasTarget: false, good: [], needPractice: [], notGood: [], untried: [{ title: "Âm thanh quanh em", detail: "Chưa thử", bai: "Chủ đề 1" }] },
          { id: "ta1", name: "Tiếng Anh", badge: "Làm tốt 0/102", done: 0, total: 102, pct: 0, hasTarget: false, good: [], needPractice: [], notGood: [], untried: [{ title: "Hello – Chào hỏi bạn mới", detail: "Chưa thử", bai: "Unit 1" }] },
          { id: "tnxh1", name: "Tự nhiên và Xã hội", badge: "Làm tốt 0/6", done: 0, total: 6, pct: 0, hasTarget: false, good: [], needPractice: [], notGood: [], untried: [{ title: "Gia đình của em", detail: "Chưa thử", bai: "Bài 1" }] },
          { id: "tv1", name: "Tiếng Việt", badge: "Làm tốt 0/54", done: 0, total: 54, pct: 0, hasTarget: false, good: [], needPractice: [], notGood: [], untried: [{ title: "Âm a – Âm b", detail: "Chưa thử", bai: "Bài 1" }] }
        ],
        nextSteps: [
          { order: 1, title: "Tách số 8 thành hai nhóm gồm mấy và mấy?", hint: "Đếm tổng số chấm tròn rồi chia thành phần bên trái và phần còn lại.", meta: "Toán 1 · Luyện lại câu từng sai" },
          { order: 2, title: "5 × 7 = ? (Ôn bảng nhân 5)", hint: "Cộng liên tiếp 5 bảy lần hoặc nhớ mốc 5 × 6 = 30.", meta: "Toán 3 · Câu đang làm dở" }
        ],
        howIPerform: {
          total: 80,
          independent: 74,
          withHint: 2,
          wrongFirst: 4
        },
        subjectBreakdown: [
          { name: "Toán", count: 49, pct: 61, color: "#128CFF" },
          { name: "Đạo đức", count: 20, pct: 25, color: "#F59E0B" },
          { name: "Âm nhạc", count: 11, pct: 14, color: "#10B981" }
        ],
        parentNote: {
          text: "Con làm tốt lắm, cố gắng lên nhé",
          author: "[TEST] CN Phụ huynh 1 · 8/12"
        },
        skills: [
          { name: "Đếm và đọc viết số tự nhiên đến 10", status: "Đã vững", dots: 4, total: 5, subject: "toan", pct: 92, level: 1, right: 12, n: 13, independent: 12, libTarget: "1:toan" },
          { name: "So sánh hai số trong phạm vi 100", status: "Đang luyện", dots: 3, total: 5, subject: "toan", pct: 68, level: 2, right: 8, n: 12, independent: 6, libTarget: "2:toan" },
          { title: "Nhận biết hành vi quan tâm ông bà, cha mẹ", name: "Quan tâm ông bà, cha mẹ", status: "Đã vững", dots: 4, total: 5, subject: "dd", pct: 100, level: 1, right: 8, n: 8, independent: 8, libTarget: "1:dd" },
          { name: "Phân biệt nốt nhạc Mi – Son – La", status: "Đang tìm hiểu", dots: 2, total: 5, subject: "an", pct: 60, level: 2, right: 6, n: 10, independent: 5, libTarget: "2:an" },
          { name: "Bảng nhân 2 và bảng nhân 5", status: "Đang tìm hiểu", dots: 2, total: 5, subject: "toan", pct: 42, level: 3, right: 5, n: 12, independent: 4, libTarget: "3:toan" },
          { name: "Tách – gộp số trong phạm vi 10", status: "Đang tìm hiểu", dots: 2, total: 5, subject: "toan", pct: 40, level: 2, right: 4, n: 10, independent: 3, libTarget: "1:toan" }
        ],
        moreSkillsCount: 43
      },

      achievements: {
        nextBadge: {
          companion: "Cáo Cam",
          title: "Trăm sao",
          starsNeeded: 25,
          current: 75,
          target: 100
        },
        leaderboardBooks: ["Toán Lớp 1", "Toán Lớp 2", "Đạo đức Lớp 1"],
        leaderboardScopes: ["Cả sách", "Chương 01", "Chương 02"],
        leaderboardByBook: {
          "Toán Lớp 1": [
            { rank: 1, avatar: "1", species: "panda", name: "Minh T.", group: "Lớp khác", stars: 46, isMe: false },
            { rank: 2, avatar: "1", species: "fox", name: "[TEST] CN Học sinh 1", group: "Em", stars: 35, isMe: true },
            { rank: 3, avatar: "H", species: "corgi", name: "Hà M.", group: "Lớp khác", stars: 24, isMe: false }
          ],
          "Toán Lớp 2": [
            { rank: 1, avatar: "M", species: "bunny", name: "Minh A.", group: "Lớp khác", stars: 52, isMe: false },
            { rank: 2, avatar: "1", species: "fox", name: "[TEST] CN Học sinh 1", group: "Em", stars: 28, isMe: true },
            { rank: 3, avatar: "K", species: "capybara", name: "Khánh H.", group: "Lớp khác", stars: 19, isMe: false }
          ],
          "Đạo đức Lớp 1": [
            { rank: 1, avatar: "1", species: "fox", name: "[TEST] CN Học sinh 1", group: "Em", stars: 12, isMe: true },
            { rank: 2, avatar: "L", species: "owl", name: "Linh P.", group: "Lớp khác", stars: 9, isMe: false },
            { rank: 3, avatar: "A", species: "cat", name: "An N.", group: "Lớp khác", stars: 6, isMe: false }
          ]
        },
        starBadges: [
          { icon: "10 ★", name: "Khởi động", tier: "Đồng", unlocked: true, asset: "star-1-khoi-dong.png" },
          { icon: "100 ★", name: "Trăm sao", tier: "Bạc", unlocked: false, asset: "star-2-tram-sao.png" },
          { icon: "500 ★", name: "Năm trăm sao", tier: "Vàng", unlocked: false, asset: "star-3-nam-tram-sao.png" },
          { icon: "1.000 ★", name: "Nghìn sao", tier: "Bạch kim", unlocked: false, asset: "star-4-nghin-sao.png" },
          { icon: "2.000 ★", name: "Siêu sao", tier: "Kim cương", unlocked: false, asset: "star-5-sieu-sao.png" }
        ],
        streakBadges: [
          { icon: "3 ngày", name: "Ba ngày liền", tier: "Đồng", unlocked: true, asset: "streak-1-ba-ngay.png" },
          { icon: "7 ngày", name: "Một tuần chăm chỉ", tier: "Bạc", unlocked: false, asset: "streak-2-mot-tuan.png" },
          { icon: "14 ngày", name: "Hai tuần vững vàng", tier: "Vàng", unlocked: false, asset: "streak-3-hai-tuan.png" },
          { icon: "30 ngày", name: "Một tháng bền bỉ", tier: "Bạch kim", unlocked: false, asset: "streak-4-mot-thang.png" },
          { icon: "100 ngày", name: "Trăm ngày kiên trì", tier: "Kim cương", unlocked: false, asset: "streak-5-tram-ngay.png" }
        ],
        companions: [
          { id: "cao-cam", name: "Cáo Cam", species: "fox", bg: "forest", color: "#FED7AA", unlockedCount: 2, active: true },
          { id: "su-tu", name: "Sư Tử", species: "lion", bg: "sunshine", color: "#FDE68A", unlockedCount: 0 },
          { id: "gau-truc", name: "Gấu Trúc", species: "panda", bg: "peach", color: "#FCE7F3", unlockedCount: 0 },
          { id: "ech-xanh", name: "Ếch Xanh", species: "frog", bg: "mountain", color: "#D1FAE5", unlockedCount: 0 },
          { id: "heo-hong", name: "Heo Hồng", species: "pig", bg: "peach", color: "#FCE7F3", unlockedCount: 0 },
          { id: "tho-trang", name: "Thỏ Vàng", species: "bunny", bg: "sunshine", color: "#FEF08A", unlockedCount: 0 },
          { id: "meo-mun", name: "Mèo Bông", species: "cat", bg: "bamboo", color: "#F1F5F9", unlockedCount: 0 },
          { id: "khung-long", name: "Khủng Long", species: "dino", bg: "garden", color: "#BBF7D0", unlockedCount: 0 },
          { id: "poodle-xu", name: "Poodle Xù", species: "poodle", bg: "winter", color: "#E0F2FE", unlockedCount: 0 },
          { id: "capybara", name: "Capybara", species: "capybara", bg: "desert", color: "#FFEDD5", unlockedCount: 0 },
          { id: "cho-corgi", name: "Chó Corgi", species: "corgi", bg: "sunshine", color: "#FED7AA", unlockedCount: 0 },
          { id: "cu-thong-thai", name: "Cú Thông Thái", species: "owl", bg: "space", color: "#DDD6FE", unlockedCount: 0 }
        ]
      }
    },

    /* ======================================================================
       2. VAI TRÒ GIÁO VIÊN
       ====================================================================== */
    teacher: {
      profile: {
        name: "[TEST] CN Giáo viên 1",
        greeting: "Chào viên 1! Hôm nay thầy cô muốn chuẩn bị gì?",
        email: "manhdv+cn-gv1@saokhue.io",
        eyebrow: "KHÔNG GIAN GIẢNG DẠY · THỨ BA, 8/12",
        avatarText: "1",
        subjectCount: 9,
        classCount: 4,
        studentCount: 7
      },

      subjects: [
        { id: "toan", artKey: "toan", name: "Toán", meta: "Khối 2 · 89 học liệu", available: true, color: "#2563EB", bg: "#EFF6FF" },
        { id: "tv", artKey: "tv", name: "Tiếng Việt", meta: "Khối 2 · 45 học liệu", available: true, color: "#E11D48", bg: "#FFF1F5" },
        { id: "tnxh", artKey: "tnxh", name: "Tự nhiên và Xã hội", meta: "Khối 2 · 12 học liệu", available: true, color: "#16A34A", bg: "#ECFDF5" },
        { id: "dd", artKey: "dd", name: "Đạo đức", meta: "Khối 2 · 13 học liệu", available: true, color: "#EA580C", bg: "#FFF7ED" },
        { id: "an", artKey: "an", name: "Âm nhạc", meta: "Khối 2 · 9 học liệu", available: true, color: "#9333EA", bg: "#FAF5FF" },
        { id: "mt", artKey: "an", name: "Mĩ thuật", meta: "Khối 2 · Chưa có học liệu trong gói của bạn", available: false, color: "#DB2777", bg: "#FDF2F8" },
        { id: "gdtc", artKey: "tnxh", name: "Giáo dục thể chất", meta: "Khối 2 · Chưa có học liệu trong gói của bạn", available: false, color: "#0284C7", bg: "#F0F9FF" },
        { id: "ta", artKey: "ta", name: "Tiếng Anh", meta: "Khối 2 · 58 học liệu", available: true, color: "#7C3AED", bg: "#F5F3FF" },
        { id: "hdtn", artKey: "dd", name: "Hoạt động trải nghiệm", meta: "Khối 2 · Chưa có học liệu trong gói của bạn", available: false, color: "#15803D", bg: "#F0FDF4" }
      ],

      classes: [
        {
          id: "3g",
          shortBadge: "3G",
          name: "Lớp 3G",
          grade: 3,
          gradeLabel: "KHỐI 3",
          code: "6JC7GY",
          createdAt: "1/12/2026",
          totalStudents: 4,
          activeWeek: 2,
          activeAssignments: 12,
          hasPracticeCount: 2,
          statusFooter: "Không có việc cần làm",
          settings: {
            dataConfirmed: true,
            trackTabLeave: true,
            leaderboard: true
          },
          studentChips: ["T1", "T", "S1", "S1"],
          studentsList: [
            { id: "s1", name: "Test 1", avatar: "T1", loginCode: "6JC7GY1", parentCode: "RXFR36E2", pin: "••••••", lastSeen: "Hôm nay, 09:42", inactiveWeek: false, locked: false },
            { id: "s2", name: "Test2", avatar: "T", loginCode: "6JC7GY2", parentCode: "KP8M24N1", pin: "••••••", lastSeen: "Hôm nay, 10:25", inactiveWeek: false, locked: false },
            { id: "s3", name: "Học sinh mẫu 1", avatar: "S1", loginCode: "6JC7GY3", parentCode: "WM4Q71B9", pin: "••••••", lastSeen: "6 ngày trước", inactiveWeek: true, locked: false },
            { id: "s4", name: "Test 3", avatar: "S1", loginCode: "6JC7GY4", parentCode: "8X7BFU1P", pin: "••••••", lastSeen: "Chưa mở app", inactiveWeek: true, locked: false }
          ],
          assignmentsList: [
            { id: "a1", title: "Thử thách: Đường đua biểu thức", subject: "Toán 3", mode: "Làm trên máy", due: "Không có hạn", done: 1, doing: 1, todo: 2, closed: false },
            { id: "a2", title: "Bài tập: Starter: B. The alphabet", subject: "Tiếng Anh 3", mode: "Làm trên máy", due: "Hạn 19/12/2026", done: 2, doing: 1, todo: 1, closed: false },
            { id: "a3", title: "Bài tập: Phép trừ (qua 10) trong phạm vi 20", subject: "Toán 2", mode: "Làm trên máy", due: "Không có hạn", done: 2, doing: 0, todo: 2, closed: false },
            { id: "a4", title: "Bài giảng: Phép nhân trong phạm vi 1 000", subject: "Toán 3", mode: "Tổ chức tại lớp", due: "Không có hạn", done: 3, doing: 1, todo: 0, closed: false },
            { id: "a5", title: "Bài tập: Luyện tập chung – Hình học", subject: "Toán 3", mode: "Làm trên máy", due: "Hạn 25/12/2026", done: 1, doing: 0, todo: 3, closed: false },
            { id: "a6", title: "Thử thách: Bậc thầy phép chia", subject: "Toán 3", mode: "Làm trên máy", due: "Đã đóng", done: 2, doing: 0, todo: 2, closed: true }
          ],
          matrixCols: ["Đường đua\nbiểu thức", "Starter:\nThe alphabet", "Phép trừ\nqua 10", "Phép nhân\nphạm vi 1000", "Hình học\nphẳng", "Bậc thầy\nphép chia"],
          matrixRows: [
            { student: "Test 1", scores: [{ text: "100%", tone: "ok" }, { text: "91%", tone: "ok" }, { text: "83%", tone: "ok" }, { text: "100%", tone: "ok" }, { text: "Chưa làm", tone: "idle" }, { text: "90%", tone: "ok" }] },
            { student: "Test2", scores: [{ text: "Đang làm", tone: "doing" }, { text: "100%", tone: "ok" }, { text: "92%", tone: "ok" }, { text: "100%", tone: "ok" }, { text: "80%", tone: "ok" }, { text: "85%", tone: "ok" }] },
            { student: "Học sinh mẫu 1", scores: [{ text: "Chưa làm", tone: "idle" }, { text: "58%", tone: "warn" }, { text: "Chưa làm", tone: "idle" }, { text: "75%", tone: "warn" }, { text: "Chưa làm", tone: "idle" }, { text: "Chưa làm", tone: "idle" }] },
            { student: "Test 3", scores: [{ text: "Chưa làm", tone: "idle" }, { text: "Chưa làm", tone: "idle" }, { text: "Chưa làm", tone: "idle" }, { text: "Đang làm", tone: "doing" }, { text: "Chưa làm", tone: "idle" }, { text: "Chưa làm", tone: "idle" }] }
          ],
          assistantLogs: [
            { student: "Test 1", deck: "Bài tập: Starter: B. The alphabet", time: "4 ngày trước", question: "Chữ G và J đọc khác nhau chỗ nào ạ?", answer: "Chữ G đọc là /dʒiː/ (gi), còn chữ J đọc là /dʒeɪ/ (giây). Em nghe lại mẫu phát âm ở thẻ 4 nhé!" },
            { student: "Test2", deck: "Thử thách: Đường đua biểu thức", time: "2 ngày trước", question: "Trong biểu thức có cả cộng và nhân thì tính cái nào trước?", answer: "Khi biểu thức không có dấu ngoặc, mình luôn thực hiện phép nhân, chia trước rồi mới cộng, trừ từ trái sang phải." },
            { student: "Test2", deck: "Bài tập: Phép trừ (qua 10) trong phạm vi 20", time: "6 ngày trước", question: "14 - 8 tính nhẩm nhanh như thế nào ạ?", answer: "Em tách 8 = 4 + 4 rồi lấy 14 - 4 = 10, sau đó 10 - 4 = 6 nhé!" }
          ],
          skills: [
            { name: "Tính giá trị biểu thức có phép nhân, chia", pct: 38 },
            { name: "Nhận diện bảng chữ cái tiếng Anh", pct: 64 },
            { name: "Trừ nhẩm qua 10 trong phạm vi 20", pct: 48 }
          ]
        },
        {
          id: "test",
          shortBadge: "TEST",
          name: "Lớp TEST",
          grade: 1,
          gradeLabel: "KHỐI 1",
          code: "TST101",
          createdAt: "28/11/2026",
          totalStudents: 3,
          activeWeek: 1,
          activeAssignments: 4,
          hasPracticeCount: 1,
          statusFooter: "Không có việc cần làm",
          settings: { dataConfirmed: true, trackTabLeave: false, leaderboard: true },
          studentChips: ["A", "B", "C"],
          studentsList: [
            { id: "t1", name: "An Nhiên", avatar: "A", loginCode: "TST1011", parentCode: "P1101AA", pin: "••••••", lastSeen: "Hôm qua", inactiveWeek: false, locked: false },
            { id: "t2", name: "Bảo Long", avatar: "B", loginCode: "TST1012", parentCode: "P1102BB", pin: "••••••", lastSeen: "5 ngày trước", inactiveWeek: true, locked: false },
            { id: "t3", name: "Chi Mai", avatar: "C", loginCode: "TST1013", parentCode: "P1103CC", pin: "••••••", lastSeen: "Chưa mở app", inactiveWeek: true, locked: false }
          ],
          assignmentsList: [
            { id: "ta1", title: "Các số 0, 1, 2, 3, 4, 5", subject: "Toán 1", mode: "Làm trên máy", due: "Không có hạn", done: 1, doing: 1, todo: 1, closed: false }
          ],
          matrixCols: ["Các số 0–5", "Các số 6–10"],
          matrixRows: [
            { student: "An Nhiên", scores: [{ text: "100%", tone: "ok" }, { text: "90%", tone: "ok" }] },
            { student: "Bảo Long", scores: [{ text: "Đang làm", tone: "doing" }, { text: "Chưa làm", tone: "idle" }] },
            { student: "Chi Mai", scores: [{ text: "Chưa làm", tone: "idle" }, { text: "Chưa làm", tone: "idle" }] }
          ],
          assistantLogs: [],
          skills: [{ name: "Đếm số từ 0 đến 10", pct: 55 }]
        },
        {
          id: "4g",
          shortBadge: "4G",
          name: "Lớp 4G",
          grade: 4,
          gradeLabel: "KHỐI 4",
          code: "4G9K2P",
          createdAt: "2/12/2026",
          totalStudents: 0,
          activeWeek: 0,
          activeAssignments: 0,
          hasPracticeCount: 0,
          statusFooter: "Không có việc cần làm",
          settings: { dataConfirmed: true, trackTabLeave: true, leaderboard: true },
          studentChips: [],
          studentsList: [],
          assignmentsList: [],
          matrixCols: [],
          matrixRows: [],
          assistantLogs: [],
          skills: []
        },
        {
          id: "5d",
          shortBadge: "5D",
          name: "Lớp 5D",
          grade: 5,
          gradeLabel: "KHỐI 5",
          code: "5D7M4Q",
          createdAt: "3/12/2026",
          totalStudents: 0,
          activeWeek: 0,
          activeAssignments: 0,
          hasPracticeCount: 0,
          statusFooter: "Không có việc cần làm",
          settings: { dataConfirmed: true, trackTabLeave: true, leaderboard: true },
          studentChips: [],
          studentsList: [],
          assignmentsList: [],
          matrixCols: [],
          matrixRows: [],
          assistantLogs: [],
          skills: []
        }
      ],

      recentMaterials: [
        { title: "Bài 4: Ôn tập bảng nhân 2; 5, bảng chia 2; 5", meta: "Toán 3 · Bộ bài tập", kind: "quiz" },
        { title: "Phép cộng (qua 10) trong phạm vi 20", meta: "Toán 2 · Slide ôn tập", kind: "slide" },
        { title: "Unit 1 Lesson 1: Pasta, pizza, popcorn", meta: "Tiếng Anh 2 · Slide ôn tập", kind: "slide" },
        { title: "Mở rộng vốn từ Gia đình – Từ chỉ hoạt động", meta: "Tiếng Việt 2 · Bộ bài tập", kind: "quiz" },
        { title: "Các mùa trong năm và trang phục phù hợp", meta: "Tự nhiên và Xã hội 2 · Slide ôn tập", kind: "slide" },
        { title: "Em giữ lời hứa cùng bạn bè", meta: "Đạo đức 2 · Bộ bài tập", kind: "quiz" }
      ],

      inbox: {
        sentCount: 14,
        openFeedbackCount: 9,
        practiceCount: 18,
        sentThreads: [
          {
            id: "fb-1",
            title: "Bài 15: Giờ, phút, xem đồng hồ",
            subject: "Toán 2",
            statusBadge: "Đã xuất bản",
            open: true,
            slideRef: "Slide 10",
            severity: "Nhẹ",
            tags: "Lỗi hiển thị, âm thanh · Mới",
            quote: "Kim phút ở Slide 10 hơi lệch nhẹ so với vạch số 6 khi phóng to toàn màn hình.",
            reporter: "[TEST] CN Giáo viên 1",
            time: "2 ngày trước",
            replies: [
              { from: "Ban biên tập Toán 2", text: "Đã ghi nhận góp ý ở Slide 10, sẽ chỉnh lại tọa độ kim đồng hồ ở bản 3." }
            ]
          },
          {
            id: "fb-2",
            title: "Unit 3 Lesson 2: At the seaside",
            subject: "Tiếng Anh 2",
            statusBadge: "Đã xuất bản",
            open: true,
            slideRef: "Slide 4",
            severity: "Trung bình",
            tags: "Âm thanh · Đang xử lý",
            quote: "Nút nghe từ 'sand' chưa tự phát âm khi bấm trực tiếp vào tranh minh họa.",
            reporter: "[TEST] CN Giáo viên 1",
            time: "4 ngày trước",
            replies: []
          },
          {
            id: "fb-3",
            title: "Tả ngắn về con vật em yêu thích",
            subject: "Tiếng Việt 2",
            statusBadge: "Đã xuất bản",
            open: false,
            slideRef: "Câu 5",
            severity: "Nhẹ",
            tags: "Chính tả · Đã xử lý",
            quote: "Đã sửa dấu câu ở gợi ý 2.",
            reporter: "[TEST] CN Giáo viên 1",
            time: "1 tuần trước",
            replies: [{ from: "Tác giả Tiếng Việt", text: "Cảm ơn thầy cô, bên em đã cập nhật bản mới nhất." }]
          }
        ],
        practiceThreads: [
          {
            id: "pr-1",
            group: "TIẾNG VIỆT 5 · 2",
            title: "Đọc hiểu: Mùa thảo quả",
            pct: 40,
            correct: "4/10 câu đúng lần gần nhất (40%)",
            best: "40% tốt nhất",
            attempts: "1 lần luyện",
            when: "11 phút trước lần gần nhất",
            summary: "Bài luyện thử nghiệm trước khi giao cho lớp."
          },
          {
            id: "pr-2",
            group: "TOÁN 5 · 1",
            title: "Số thập phân và phép chia",
            pct: 9,
            correct: "1/11 câu đúng lần gần nhất (9%)",
            best: "9% tốt nhất",
            attempts: "1 lần luyện",
            when: "1 giờ trước lần gần nhất",
            summary: "Đang kiểm tra bộ câu hỏi vận dụng cao."
          },
          {
            id: "pr-3",
            group: "TOÁN 3 · 3",
            title: "Thử thách: Đường đua biểu thức",
            pct: 80,
            correct: "8/10 câu đúng lần gần nhất (80%)",
            best: "90% tốt nhất",
            attempts: "3 lần luyện",
            when: "Hôm qua lần gần nhất",
            summary: "Học sinh hay nhầm thứ tự nhân trước cộng sau."
          }
        ]
      }
    },

    /* ======================================================================
       3. VAI TRÒ TÁC GIẢ
       ====================================================================== */
    author: {
      profile: {
        name: "[TEST] CN Tác giả 1",
        eyebrow: "KHÔNG GIAN SÁNG TẠO",
        heading: "Biên soạn trong phạm vi được giao",
        email: "manhdv+cn-tg1@saokhue.io",
        avatarText: "1",
        assignedScopes: 1,
        draftingCount: 1
      },
      assignedScope: {
        subjectId: "toan",
        subjectName: "Toán",
        grade: 3,
        gradeLabel: "Khối 3 · 155 học liệu",
        totalMaterials: 155
      },
      recentMaterials: [
        { title: "Thử thách: Đường đua biểu thức", meta: "Toán 3 · Bộ bài tập", kind: "quiz" },
        { title: "Thử thách: Bậc thầy phép chia", meta: "Toán 3 · Bộ bài tập", kind: "quiz" },
        { title: "Bài tập: Thêm một hàng, nhân thêm một lượt", meta: "Toán 3 · Bộ bài tập", kind: "quiz" },
        { title: "Sổ muối thêm một hàng", meta: "Toán 3 · Slide ôn tập", kind: "slide" },
        { title: "Bài tập: Tiền vào, tiền ra", meta: "Toán 3 · Bộ bài tập", kind: "quiz" },
        { title: "Bài tập: Luyện tập chung", meta: "Toán 3 · Bộ bài tập", kind: "quiz" }
      ],
      studioItems: [
        {
          id: "xs-1",
          title: "Slide: Bài 2: Ôn tập phép cộng, phép trừ trong phạm vi 1 000",
          group: "Toán 3",
          kind: "slide",
          kindLabel: "Slide giảng dạy",
          format: "Tệp HTML",
          formatDesc: "Tệp HTML tương tác",
          version: "Bản 1",
          code: "3·TOÁN·B2·S",
          status: "draft",
          statusLabel: "Bản nháp",
          updated: "sửa 4 ngày trước",
          author: "[TEST] CN Tác giả 1",
          breadcrumb: "Toán 3 › Chương 1. Ôn tập và bổ sung › Bài 2: Ôn tập phép cộng, phép trừ trong phạm vi 1 000",
          previewDesc: "14 slide tương tác minh họa đặt tính rồi tính có nhớ qua hàng chục và hàng trăm, kèm trò chơi khởi động."
        }
      ],
      slideTemplates: [
        { name: "Khung 14 slide chuẩn SGK Toán", desc: "Khởi động → Khám phá → Ví dụ mẫu → Thực hành → Vận dụng → Củng cố" },
        { name: "Khung bài tập tương tác 10 câu", desc: "4 câu Biết · 4 câu Hiểu · 2 câu Vận dụng, kèm gợi ý 2 tầng" },
        { name: "Khung slide kể chuyện / tình huống", desc: "Dẫn chuyện nhân vật đồng hành + tương tác kéo thả trực quan" }
      ]
    },

    /* ======================================================================
       4. VAI TRÒ QUẢN TRỊ NỘI DUNG
       ====================================================================== */
    admin: {
      profile: {
        name: "[TEST] CN Quản trị nội dung 1",
        eyebrow: "KHÔNG GIAN QUẢN LÝ NỘI DUNG",
        heading: "Quản lý nội dung được phân công",
        email: "manhdv+cn-qtnd1@saokhue.io",
        avatarText: "1",
        assignedScopes: 1
      },
      moderationCounts: {
        pending: 0,
        editing: 0,
        finalReview: 0,
        published: 155,
        hasFeedback: 0,
        blocked: 0
      },
      moderationItems: [
        {
          id: "dh-1",
          stage: "published",
          stageLabel: "Đã xuất bản",
          title: "Thử thách: Đường đua biểu thức",
          group: "Toán 3",
          kind: "quiz",
          kindLabel: "Bộ bài tập nâng cao",
          countLabel: "10 câu",
          version: "Bản 4",
          author: "manhdv",
          updated: "7 ngày trước",
          source: "Soạn trong thư viện",
          code: "3·TOÁN·B72·N",
          breadcrumb: "Toán 3 › Chương 14. Nhân, chia trong phạm vi 100 000 › Bài 72: Luyện tập chung",
          autoCheck: {
            summary: "Kiểm chứng Toán · bản đã lưu 4 · 0 đạt · 0 lỗi · 10 chưa kiểm chứng",
            details: "10/10 câu đã kiểm tra cú pháp LaTeX, độ dài đáp án nhiễu và đơn vị đo lường; chưa chạy bộ kiểm thử biến ngẫu nhiên cho 10 câu nâng cao.",
            warningsCount: 1,
            warningText: "Câu 8 có hai phương án nhiễu gần nhau (245 và 254) — phù hợp kiểm tra lỗi đảo chữ số, nên giữ nguyên nếu đúng ý đồ sư phạm."
          },
          previewTitle: "Câu 1 mẫu: Tính giá trị biểu thức 125 + 35 × 4",
          previewDesc: "Đáp án đúng: 265 · Kèm 2 tầng gợi ý tách phép nhân trước phép cộng."
        },
        {
          id: "dh-2",
          stage: "published",
          stageLabel: "Đã xuất bản",
          title: "Thử thách: Bậc thầy phép chia",
          group: "Toán 3",
          kind: "quiz",
          kindLabel: "Bộ bài tập nâng cao",
          countLabel: "12 câu",
          version: "Bản 3",
          author: "manhdv",
          updated: "7 ngày trước",
          source: "Soạn trong thư viện",
          code: "3·TOÁN·B68·N",
          breadcrumb: "Toán 3 › Chương 14 › Bài 68: Chia số có năm chữ số cho số có một chữ số",
          autoCheck: {
            summary: "Kiểm chứng Toán · bản đã lưu 3 · 12 đạt · 0 lỗi · 0 chưa kiểm chứng",
            details: "Tất cả 12 phép chia đều khớp số dư và phép thử ngược.",
            warningsCount: 0,
            warningText: ""
          },
          previewTitle: "Câu 1 mẫu: Phép chia hết và chia có dư",
          previewDesc: "Đáp án đúng + gợi ý ước lượng thương từng lượt chia."
        },
        {
          id: "dh-3",
          stage: "published",
          stageLabel: "Đã xuất bản",
          title: "Bài tập: Thêm một hàng, nhân thêm một lượt",
          group: "Toán 3",
          kind: "quiz",
          kindLabel: "Bộ bài tập",
          countLabel: "10 câu",
          version: "Bản 2",
          author: "manhdv",
          updated: "8 ngày trước",
          source: "Soạn trong thư viện",
          code: "3·TOÁN·B66·B",
          breadcrumb: "Toán 3 › Chương 14 › Bài 66: Nhân số có năm chữ số với số có một chữ số",
          autoCheck: {
            summary: "Kiểm chứng Toán · bản đã lưu 2 · 10 đạt · 0 lỗi",
            details: "Đầy đủ lời giải và giải thích từng bước nhớ.",
            warningsCount: 0,
            warningText: ""
          },
          previewTitle: "Câu 1 mẫu: Đặt tính rồi tính 12 304 × 3",
          previewDesc: "Học sinh tự điền kết quả theo từng hàng hoặc chọn đáp án."
        },
        {
          id: "dh-4",
          stage: "published",
          stageLabel: "Đã xuất bản",
          title: "Sổ muối thêm một hàng",
          group: "Toán 3",
          kind: "slide",
          kindLabel: "Slide ôn tập",
          countLabel: "16 slide",
          version: "Bản 2",
          author: "manhdv",
          updated: "9 ngày trước",
          source: "Tệp HTML tương tác",
          code: "3·TOÁN·B66·S",
          breadcrumb: "Toán 3 › Chương 14 › Bài 66: Nhân số có năm chữ số với số có một chữ số",
          autoCheck: {
            summary: "Kiểm tra HTML & hiển thị · 16 slide đạt",
            details: "Responsive tốt trên 390px và 1440px, không lỗi phông chữ.",
            warningsCount: 0,
            warningText: ""
          },
          previewTitle: "Slide tương tác: Mô phỏng nhân theo hàng",
          previewDesc: "16 slide trực quan hóa hàng chục nghìn kèm âm thanh hướng dẫn."
        },
        {
          id: "dh-5",
          stage: "published",
          stageLabel: "Đã xuất bản",
          title: "Bài tập: Tiền vào, tiền ra",
          group: "Toán 3",
          kind: "quiz",
          kindLabel: "Bộ bài tập",
          countLabel: "10 câu",
          version: "Bản 3",
          author: "manhdv",
          updated: "10 ngày trước",
          source: "Soạn trong thư viện",
          code: "3·TOÁN·B64·B",
          breadcrumb: "Toán 3 › Chương 13 › Bài 64: Tiền Việt Nam",
          autoCheck: {
            summary: "Kiểm chứng Toán · bản đã lưu 3 · 10 đạt · 0 lỗi",
            details: "Hình ảnh tiền Việt Nam sắc nét, mệnh giá khớp SGK.",
            warningsCount: 0,
            warningText: ""
          },
          previewTitle: "Câu 1 mẫu: Đổi tiền và tính tiền thối lại khi đi nhà sách",
          previewDesc: "Tình huống thực tế với các mệnh giá 10.000đ, 20.000đ, 50.000đ."
        },
        {
          id: "dh-6",
          stage: "published",
          stageLabel: "Đã xuất bản",
          title: "Bài tập: Luyện tập chung – Chu vi và diện tích",
          group: "Toán 3",
          kind: "quiz",
          kindLabel: "Bộ bài tập",
          countLabel: "12 câu",
          version: "Bản 2",
          author: "manhdv",
          updated: "12 ngày trước",
          source: "Soạn trong thư viện",
          code: "3·TOÁN·B59·B",
          breadcrumb: "Toán 3 › Chương 11 › Bài 59: Luyện tập chung",
          autoCheck: {
            summary: "Kiểm chứng Toán · bản đã lưu 2 · 12 đạt · 0 lỗi",
            details: "Đơn vị cm, cm² được chuẩn hóa rõ ràng.",
            warningsCount: 0,
            warningText: ""
          },
          previewTitle: "Câu 1 mẫu: So sánh chu vi hình vuông và hình chữ nhật",
          previewDesc: "12 câu hỏi có hình minh họa lưới ô vuông trực quan."
        }
      ],

      bookCatalog: {
        bookSet: "Kết nối tri thức",
        grade: "Lớp 3",
        subject: "Toán 3",
        totalLessons: 81,
        materialsCount: 0,
        rows: [
          { tap: "Tập 1", topic: "Chủ đề 1. Ôn tập và bổ sung", num: "Bài 1", title: "Ôn tập các số đến 1 000", count: 2 },
          { tap: "Tập 1", topic: "Chủ đề 1. Ôn tập và bổ sung", num: "Bài 2", title: "Ôn tập phép cộng, phép trừ trong phạm vi 1 000", count: 2 },
          { tap: "Tập 1", topic: "Chủ đề 1. Ôn tập và bổ sung", num: "Bài 3", title: "Tìm thành phần trong phép cộng, phép trừ", count: 2 },
          { tap: "Tập 1", topic: "Chủ đề 1. Ôn tập và bổ sung", num: "Bài 4", title: "Ôn tập bảng nhân 2; 5, bảng chia 2; 5", count: 3 },
          { tap: "Tập 1", topic: "Chủ đề 2. Bảng nhân, bảng chia", num: "Bài 9", title: "Bảng nhân 6, bảng chia 6", count: 2 },
          { tap: "Tập 1", topic: "Chủ đề 3. Làm quen với hình phẳng", num: "Bài 18", title: "Góc, góc vuông, góc không vuông", count: 2 },
          { tap: "Tập 2", topic: "Chủ đề 8. Các số đến 10 000", num: "Bài 45", title: "Các số có bốn chữ số. Số 10 000", count: 2 },
          { tap: "Tập 2", topic: "Chủ đề 11. Chu vi, diện tích một số hình", num: "Bài 52", title: "Diện tích hình chữ nhật, diện tích hình vuông", count: 3 },
          { tap: "Tập 2", topic: "Chủ đề 13. Tiền Việt Nam", num: "Bài 64", title: "Tiền Việt Nam", count: 2 },
          { tap: "Tập 2", topic: "Chủ đề 14. Nhân, chia phạm vi 100 000", num: "Bài 72", title: "Luyện tập chung", count: 3 }
        ]
      }
    },

    /* ======================================================================
       5. KHO CÂU HỎI DÙNG CHUNG CHO TÁC GIẢ & QUẢN TRỊ NỘI DUNG
       ====================================================================== */
    questionBank: {
      totalCatalogCount: 18465,
      items: [
        {
          id: "c1",
          book: "Kết nối tri thức",
          grade: 3,
          subject: "toan",
          subjectName: "Toán",
          lesson: "Bài 18: Góc vuông, góc không vuông",
          level: "Biết",
          type: "Chọn đáp án",
          yccd: "YCCĐ 3.HH.10",
          source: "Theo SGK",
          mine: true,
          updatedOrder: 1,
          prompt: "Trong hình tứ giác ABCD bên dưới, có bao nhiêu góc vuông?",
          options: [
            { text: "1 góc vuông", wrongReason: "Chọn nhầm vì chỉ đếm góc ở đỉnh A mà bỏ qua đỉnh D." },
            { text: "2 góc vuông", correct: true },
            { text: "3 góc vuông", wrongReason: "Chọn nhầm vì tưởng góc tù ở đỉnh B là góc vuông." },
            { text: "4 góc vuông", wrongReason: "Chọn nhầm vì nhầm sang hình chữ nhật." }
          ],
          hint1: "Đặt đỉnh góc vuông của ê-ke trùng vào từng đỉnh A, B, C, D của hình.",
          hint2: "Kiểm tra hai cạnh góc vuông ở đỉnh A và đỉnh D xem có trùng khít hai cạnh ê-ke không.",
          explanation: "Dùng ê-ke kiểm tra bốn đỉnh ta thấy góc đỉnh A và góc đỉnh D là góc vuông; hai đỉnh còn lại không vuông. Vậy có 2 góc vuông.",
          teacherNote: "Cho học sinh xoay ê-ke khi đỉnh nằm ngược hướng để tránh ngộ nhận trực giác.",
          deckTitle: "Bài tập: Góc vuông, góc không vuông",
          deckStatus: "Đã xuất bản"
        },
        {
          id: "c2",
          book: "Kết nối tri thức",
          grade: 3,
          subject: "toan",
          subjectName: "Toán",
          lesson: "Bài 72: Luyện tập chung",
          level: "Hiểu",
          type: "Chọn đáp án",
          yccd: "YCCĐ 3.SO.18",
          source: "Theo SGK",
          mine: true,
          updatedOrder: 2,
          prompt: "Giá trị của biểu thức 125 + 35 × 4 là bao nhiêu?",
          options: [
            { text: "640", wrongReason: "Chọn nhầm vì cộng 125 + 35 trước rồi mới nhân với 4." },
            { text: "265", correct: true },
            { text: "164", wrongReason: "Chọn nhầm vì chỉ cộng 125 + 35 + 4." },
            { text: "245", wrongReason: "Chọn nhầm vì tính sai tích 35 × 4 = 120." }
          ],
          hint1: "Nhớ quy tắc thứ tự thực hiện phép tính khi biểu thức không có dấu ngoặc.",
          hint2: "Tính 35 × 4 trước được 140, rồi cộng với 125.",
          explanation: "Ta có 35 × 4 = 140; sau đó 125 + 140 = 265.",
          teacherNote: "Nhấn mạnh bẫy tính từ trái sang phải khi chưa có dấu ngoặc.",
          deckTitle: "Thử thách: Đường đua biểu thức",
          deckStatus: "Đã xuất bản"
        },
        {
          id: "c3",
          book: "Kết nối tri thức",
          grade: 3,
          subject: "toan",
          subjectName: "Toán",
          lesson: "Bài 68: Chia số có năm chữ số cho số có một chữ số",
          level: "Vận dụng",
          type: "Điền chỗ trống",
          yccd: "YCCĐ 3.SO.21",
          source: "Theo SGK",
          mine: true,
          updatedOrder: 3,
          prompt: "Một kho có 12 480 kg gạo được chia đều vào 6 xe tải. Hỏi mỗi xe chở bao nhiêu ki-lô-gam gạo?",
          options: [
            { text: "2 080 kg", correct: true },
            { text: "280 kg", wrongReason: "Chọn nhầm vì quên viết chữ số 0 ở hàng trăm khi 4 chia 6 được 0." }
          ],
          hint1: "Thực hiện phép chia 12 480 : 6 từ trái sang phải.",
          hint2: "Khi hạ 4 không chia được cho 6, nhớ viết 0 ở thương rồi mới hạ 8.",
          explanation: "12 480 : 6 = 2 080 (kg). Vậy mỗi xe chở 2 080 kg gạo.",
          teacherNote: "Lỗi kinh điển ở học sinh lớp 3 là bỏ sót chữ số 0 ở giữa thương.",
          deckTitle: "Thử thách: Bậc thầy phép chia",
          deckStatus: "Đã xuất bản"
        },
        {
          id: "c4",
          book: "Kết nối tri thức",
          grade: 3,
          subject: "toan",
          subjectName: "Toán",
          lesson: "Bài 2: Ôn tập phép cộng, phép trừ trong phạm vi 1 000",
          level: "Biết",
          type: "Đúng/Sai",
          yccd: "YCCĐ 3.SO.02",
          source: "Theo SGK",
          mine: true,
          updatedOrder: 4,
          prompt: "Kết quả của phép tính 548 + 275 là 813. Đúng hay Sai?",
          options: [
            { text: "Đúng", wrongReason: "Chọn nhầm vì quên nhớ 1 sang hàng chục (4 + 7 + 1 = 12)." },
            { text: "Sai (kết quả đúng là 823)", correct: true }
          ],
          hint1: "Đặt tính thẳng cột rồi cộng từ hàng đơn vị: 8 + 5 = 13, viết 3 nhớ 1.",
          hint2: "Hàng chục là 4 + 7 + 1 = 12, viết 2 nhớ 1.",
          explanation: "548 + 275 = 823 nên khẳng định 813 là Sai.",
          teacherNote: "Thuộc bộ slide nháp Bài 2 đang biên soạn.",
          deckTitle: "Slide: Bài 2: Ôn tập phép cộng, phép trừ trong phạm vi 1 000",
          deckStatus: "Bản nháp"
        },
        {
          id: "c5",
          book: "Kết nối tri thức",
          grade: 2,
          subject: "toan",
          subjectName: "Toán",
          lesson: "Bài 11: Phép trừ (qua 10) trong phạm vi 20",
          level: "Hiểu",
          type: "Chọn nhiều đáp án",
          yccd: "YCCĐ 2.SO.07",
          source: "Theo SGK",
          mine: false,
          updatedOrder: 5,
          prompt: "Chọn các phép tính có kết quả bằng 6:",
          options: [
            { text: "14 − 8", correct: true },
            { text: "15 − 9", correct: true },
            { text: "13 − 6", wrongReason: "13 − 6 = 7, không phải 6." },
            { text: "11 − 5", correct: true }
          ],
          hint1: "Tính nhẩm từng phép trừ bằng cách tách số để về 10.",
          hint2: "14 − 4 − 4 = 6; 15 − 5 − 4 = 6; 11 − 1 − 4 = 6.",
          explanation: "Ba phép tính 14 − 8, 15 − 9 và 11 − 5 đều cho kết quả bằng 6.",
          teacherNote: "Phù hợp kiểm tra nhanh kỹ năng tách số qua 10.",
          deckTitle: "Bài tập: Phép trừ (qua 10) trong phạm vi 20",
          deckStatus: "Đã xuất bản"
        },
        {
          id: "c6",
          book: "Cambridge",
          grade: 3,
          subject: "ta",
          subjectName: "Tiếng Anh",
          lesson: "Starter: B. The alphabet",
          level: "Biết",
          type: "Sắp xếp",
          yccd: "YCCĐ 3.EN.01",
          source: "Theo SGK",
          mine: false,
          updatedOrder: 6,
          prompt: "Sắp xếp các chữ cái theo đúng thứ tự bảng chữ cái tiếng Anh: M, J, K, L.",
          options: [
            { text: "J → K → L → M", correct: true },
            { text: "K → J → L → M", wrongReason: "Đặt nhầm J đứng sau K." }
          ],
          hint1: "Nhẩm bài hát ABC từ chữ H, I trở đi.",
          hint2: "Sau chữ I là J rồi mới tới K, L, M.",
          explanation: "Thứ tự chuẩn trong bảng chữ cái tiếng Anh là J, K, L, M.",
          teacherNote: "Kết hợp bấm nút Nghe để học sinh phân biệt âm J /dʒeɪ/ và G /dʒiː/.",
          deckTitle: "Bài tập: Starter: B. The alphabet",
          deckStatus: "Đã xuất bản"
        },
        {
          id: "c7",
          book: "Kết nối tri thức",
          grade: 2,
          subject: "tv",
          subjectName: "Tiếng Việt",
          lesson: "Bài 6: Từ chỉ hoạt động",
          level: "Hiểu",
          type: "Nối cặp",
          yccd: "YCCĐ 2.TV.11",
          source: "Theo SGK",
          mine: false,
          updatedOrder: 7,
          prompt: "Tìm từ chỉ hoạt động phù hợp điền vào câu: 'Buổi tối, em ...... sách cùng bố.'",
          options: [
            { text: "đọc", correct: true },
            { text: "quyển", wrongReason: "'quyển' là danh từ chỉ đơn vị, không phải từ chỉ hoạt động." },
            { text: "chăm chỉ", wrongReason: "'chăm chỉ' là từ chỉ đặc điểm/tính chất." }
          ],
          hint1: "Từ chỉ hoạt động trả lời cho câu hỏi 'Làm gì?'.",
          hint2: "Gắn từng từ vào trước chữ 'sách' để xem từ nào diễn tả hành động của em.",
          explanation: "'Đọc' là từ chỉ hoạt động phù hợp nhất để điền thành 'đọc sách cùng bố'.",
          teacherNote: "Giúp học sinh phân biệt từ chỉ hoạt động và từ chỉ đặc điểm.",
          deckTitle: "Bài tập: Mở rộng vốn từ – Từ chỉ hoạt động",
          deckStatus: "Đã xuất bản"
        },
        {
          id: "c8",
          book: "stem",
          grade: 3,
          subject: "toan",
          subjectName: "Toán",
          lesson: "Bài 52: Diện tích hình chữ nhật",
          level: "Vận dụng",
          type: "Trả lời ngắn",
          yccd: "YCCĐ 3.HH.16",
          source: "STEM mở rộng",
          mine: true,
          updatedOrder: 8,
          prompt: "Một mảnh vườn hình chữ nhật có chiều dài 12 m, chiều rộng bằng một nửa chiều dài. Diện tích mảnh vườn đó là bao nhiêu mét vuông?",
          options: [
            { text: "72 m²", correct: true },
            { text: "36 m²", wrongReason: "Chọn nhầm chu vi (12 + 6) × 2 = 36." }
          ],
          hint1: "Bước 1: Tìm chiều rộng bằng cách lấy 12 : 2.",
          hint2: "Bước 2: Lấy chiều dài nhân chiều rộng (cùng đơn vị mét).",
          explanation: "Chiều rộng là 12 : 2 = 6 (m). Diện tích mảnh vườn là 12 × 6 = 72 (m²).",
          teacherNote: "Cẩn thận nhầm giữa công thức tính chu vi và tính diện tích.",
          deckTitle: "Dự án STEM: Thiết kế vườn trường",
          deckStatus: "Đã xuất bản"
        }
      ]
    }
  };
})();
