/**
 * TruongNha-UI — Thư viện 29 chữ hoa tiếng Việt chuẩn Tiểu học (QĐ 31/2002/QĐ-BGD&ĐT)
 * Hệ toạ độ chuẩn: 1 ô li = 100 đơn vị
 *   - Đường kẻ ngang 6 (đỉnh chữ cỡ vừa 5 li): y = 0
 *   - Đường kẻ ngang 1 (đường kẻ đậm đáy):      y = 500
 *   - Đường kẻ ngang dưới -3 (đáy G, Y):         y = 800
 *   - Trục tâm ngang chuẩn:                      x = 250
 *
 * Chữ E, Ê dùng nguyên đường bao TrueType chuẩn trích từ bài giảng 60ae68ccdff7466d.html.
 * Có thể nâng cấp trọn bộ 29 chữ sang font HP001 (.ttf) bất cứ lúc nào bằng tools/extract_hp001.py.
 */
(function (global) {
  "use strict";

  const LI = 100;
  const ORDER = [
    "A", "Ă", "Â", "B", "C", "D", "Đ", "E", "Ê",
    "G", "H", "I", "K", "L", "M", "N", "O", "Ô",
    "Ơ", "P", "Q", "R", "S", "T", "U", "Ư", "V", "X", "Y"
  ];

  const GROUPS = {
    1: "Nhóm 1: A, Ă, Â, M, N",
    2: "Nhóm 2: C, E, Ê, G, O, Ô, Ơ, Q",
    3: "Nhóm 3: L, S, T",
    4: "Nhóm 4: B, D, Đ, H, I, K, P, R, V",
    5: "Nhóm 5: U, Ư, Y",
    6: "Nhóm 6: X"
  };

  const STROKE_W = 28;

  const LETTERS = {
    A: {
      char: "A", group: 1, heightLi: 5, descenderLi: 0, widthLi: 5.5,
      strokes: [
        "M 105 445 C 88 498, 138 508, 165 448 L 285 20 C 292 -2, 304 -2, 306 18",
        "M 297 10 C 318 175, 355 375, 378 468 C 386 502, 425 504, 448 446 C 456 426, 462 405, 465 390",
        "M 135 322 C 185 292, 275 338, 360 288 C 378 278, 392 270, 405 268"
      ],
      strokeDescs: [
        "Nét 1: Gần giống nét móc ngược trái nhưng hơi lượn sang phải ở phía trên.",
        "Nét 2: Nét móc ngược phải từ đỉnh kéo xuống chân chữ, hất lên.",
        "Nét 3: Nét lượn ngang thân chữ."
      ],
      startPt: [105, 445], endPt: [405, 268],
      guidePoints: [[105, 445], [297, 10], [135, 322]]
    },
    "Ă": {
      char: "Ă", group: 1, heightLi: 5, descenderLi: 0, widthLi: 5.5, topExtraLi: 1.5,
      strokes: [
        "M 105 445 C 88 498, 138 508, 165 448 L 285 20 C 292 -2, 304 -2, 306 18",
        "M 297 10 C 318 175, 355 375, 378 468 C 386 502, 425 504, 448 446 C 456 426, 462 405, 465 390",
        "M 135 322 C 185 292, 275 338, 360 288 C 378 278, 392 270, 405 268",
        "M 245 -96 C 248 -28, 344 -28, 350 -96"
      ],
      strokeDescs: [
        "Nét 1–3: Viết giống chữ hoa A.",
        "Nét 4: Nét cong dưới (dấu á) nhỏ phía trên đỉnh chữ."
      ],
      startPt: [105, 445], endPt: [350, -96],
      guidePoints: [[105, 445], [297, 10], [135, 322], [245, -96]]
    },
    "Â": {
      char: "Â", group: 1, heightLi: 5, descenderLi: 0, widthLi: 5.5, topExtraLi: 1.5,
      strokes: [
        "M 105 445 C 88 498, 138 508, 165 448 L 285 20 C 292 -2, 304 -2, 306 18",
        "M 297 10 C 318 175, 355 375, 378 468 C 386 502, 425 504, 448 446 C 456 426, 462 405, 465 390",
        "M 135 322 C 185 292, 275 338, 360 288 C 378 278, 392 270, 405 268",
        "M 242 -34 L 298 -102 L 354 -34"
      ],
      strokeDescs: [
        "Nét 1–3: Viết giống chữ hoa A.",
        "Nét 4: Nét thẳng xiên ngắn trái nối nét thẳng xiên ngắn phải tạo dấu mũ."
      ],
      startPt: [105, 445], endPt: [354, -34],
      guidePoints: [[105, 445], [297, 10], [135, 322], [242, -34]]
    },
    B: {
      char: "B", group: 4, heightLi: 5, descenderLi: 0, widthLi: 4.5,
      strokes: [
        "M 225 4 C 218 42, 160 398, 146 446 C 134 494, 88 502, 68 468 C 52 440, 74 398, 128 398 C 166 398, 186 436, 178 470",
        "M 96 118 C 60 56, 148 -4, 268 4 C 358 10, 402 68, 384 146 C 368 206, 300 242, 228 242 C 212 242, 206 232, 218 222 C 232 210, 262 210, 290 218 C 368 238, 424 304, 412 388 C 402 464, 328 502, 240 498 C 176 495, 136 472, 122 442"
      ],
      strokeDescs: [
        "Nét 1: Nét móc ngược trái từ trên xuống, lượn vòng nhỏ dưới chân.",
        "Nét 2: Nét cong trên kết hợp nét cong phải có thắt nhỏ ở giữa thân."
      ],
      startPt: [225, 4], endPt: [122, 442],
      guidePoints: [[225, 4], [96, 118]]
    },
    C: {
      char: "C", group: 2, heightLi: 5, descenderLi: 0, widthLi: 4.5,
      strokes: [
        "M 378 136 C 392 84, 362 4, 276 4 C 180 4, 102 128, 92 276 C 82 414, 152 500, 264 498 C 334 496, 388 456, 402 406 C 412 368, 382 342, 344 352 C 304 362, 278 408, 300 448"
      ],
      strokeDescs: [
        "Nét 1: Nét cong dưới nối nét cong trái vòng lớn xuống đáy rồi lượn lên trong."
      ],
      startPt: [378, 136], endPt: [300, 448],
      guidePoints: [[378, 136]]
    },
    D: {
      char: "D", group: 4, heightLi: 5, descenderLi: 0, widthLi: 5,
      strokes: [
        "M 185 8 C 172 110, 144 352, 126 432 C 118 468, 96 498, 72 488 C 48 478, 48 442, 74 424 C 102 404, 148 424, 178 454 C 212 486, 250 498, 298 494 C 388 484, 448 392, 456 266 C 464 128, 394 12, 268 4 C 186 -2, 104 38, 78 110 C 62 152, 78 192, 118 196"
      ],
      strokeDescs: [
        "Nét 1: Nét lượn hai đầu dọc xuống, thắt vòng nhỏ ở góc trái đáy rồi lượn cong phải vòng lên ôm đỉnh chữ."
      ],
      startPt: [185, 8], endPt: [118, 196],
      guidePoints: [[185, 8]]
    },
    "Đ": {
      char: "Đ", group: 4, heightLi: 5, descenderLi: 0, widthLi: 5,
      strokes: [
        "M 185 8 C 172 110, 144 352, 126 432 C 118 468, 96 498, 72 488 C 48 478, 48 442, 74 424 C 102 404, 148 424, 178 454 C 212 486, 250 498, 298 494 C 388 484, 448 392, 456 266 C 464 128, 394 12, 268 4 C 186 -2, 104 38, 78 110 C 62 152, 78 192, 118 196",
        "M 76 254 C 118 242, 198 258, 252 246"
      ],
      strokeDescs: [
        "Nét 1: Viết giống chữ hoa D.",
        "Nét 2: Nét thẳng ngang ngắn cắt ngang giữa thân chữ."
      ],
      startPt: [185, 8], endPt: [252, 246],
      guidePoints: [[185, 8], [76, 254]]
    },
    E: {
      char: "E", group: 2, heightLi: 5, descenderLi: 0, widthLi: 4,
      fillPath: "M341.2 298.1Q375.6 298.6 397.8 324.6Q424.0 356.5 417.2 398.1Q413.1 422.8 400.3 443.9Q387.9 463.1 369.2 476.4Q331.8 503.2 284.3 499.0Q232.8 494.7 199.7 459.0Q165.6 422.4 165.6 367.2Q165.6 306.5 202.5 267.2Q214.6 254.2 230.4 244.2Q217.5 227.9 212.4 206.2Q176.0 210.7 149.3 203.1Q122.6 195.4 104.4 179.2Q76.0 153.6 77.6 116.9Q79.2 77.9 111.4 48.7Q142.2 21.4 189.7 9.6Q237.1 -2.2 274.6 0.7L273.6 15.3Q236.7 12.9 195.1 23.3Q148.3 35.4 121.4 59.7Q93.8 84.2 92.2 117.5Q91.0 147.1 114.3 168.2Q130.1 182.5 153.6 188.8Q177.2 194.9 210.0 191.9Q207.5 169.4 213.9 144.2Q226.9 90.0 267.9 47.1Q310.7 2.4 357.1 0.7Q370.8 0.4 378.5 5.1Q386.1 9.7 389.6 14.9Q399.3 29.3 394.7 49.6Q390.0 69.9 384.3 82.8Q362.4 130.8 308.5 167.9Q267.5 196.1 226.9 204.2Q233.5 225.3 243.5 236.7Q262.4 226.2 281.1 222.8Q305.8 218.9 315.6 232.1Q323.3 241.0 319.9 253.6Q316.0 266.0 300.0 271.8Q280.8 277.9 261.4 269.7Q249.6 263.1 240.8 254.9Q225.0 264.6 213.1 277.2Q180.1 312.6 180.1 367.2Q180.4 416.8 210.7 449.0Q239.9 480.6 285.7 484.4Q327.2 488.3 360.4 464.9Q395.7 439.9 402.6 395.7Q408.5 360.4 386.4 334.0Q369.2 313.3 341.0 312.4Q311.1 312.1 292.2 336.0Q272.6 363.6 281.8 392.8L267.8 397.1Q256.1 361.0 280.6 326.9Q303.9 297.4 341.2 298.1ZM228.2 147.6Q222.8 170.4 224.7 189.9Q262.1 182.1 300.0 155.8Q350.6 121.1 370.8 76.7Q387.6 38.6 377.5 22.8Q371.8 15.0 357.5 15.6Q318.2 16.8 279.4 56.4Q240.6 96.1 228.2 147.6ZM284.4 237.1Q268.9 240.3 254.6 247.6Q261.1 252.9 268.5 256.5Q282.1 262.1 294.9 258.1Q303.6 254.9 306.4 248.6Q307.5 244.9 304.4 241.8Q297.8 234.7 284.4 237.1Z",
      strokes: [
        "M 272 78 C 280 124, 342 132, 366 96 C 392 52, 356 2, 286 2 C 206 2, 148 64, 146 142 C 144 204, 188 246, 242 246 C 268 246, 270 220, 246 218 C 218 216, 170 248, 128 300 C 86 356, 86 436, 140 476 C 194 514, 286 502, 342 446 C 386 402, 392 346, 372 308"
      ],
      strokeDescs: [
        "Nét 1: Nét cong dưới nối 2 nét cong trái, có vòng xoắn nhỏ ở giữa thân chữ (đường kẻ 3)."
      ],
      startPt: [272, 78], endPt: [372, 308],
      guidePoints: [[272, 78]]
    },
    "Ê": {
      char: "Ê", group: 2, heightLi: 5, descenderLi: 0, widthLi: 4, topExtraLi: 1.5,
      fillPath: "M341.3 298.1Q375.6 298.6 397.8 324.6Q424.0 356.5 417.2 398.1Q413.1 422.8 400.3 443.9Q387.9 463.1 369.2 476.4Q331.8 503.2 284.3 499.0Q232.8 494.7 199.7 459.0Q165.6 422.4 165.6 367.2Q165.6 306.5 202.5 267.2Q214.6 254.2 230.4 244.2Q217.5 227.9 212.4 206.2Q207.5 207.1 202.6 207.1Q176.0 210.7 149.3 203.1Q122.6 195.4 104.4 179.2Q76.0 153.6 77.6 116.9Q79.2 77.9 111.4 48.7Q142.2 21.4 189.7 9.6Q237.1 -2.2 274.6 0.7L273.6 15.3Q236.7 12.9 195.1 23.3Q148.3 35.4 121.4 59.7Q93.8 84.2 92.2 117.5Q91.0 147.1 114.3 168.2Q130.1 182.5 153.9 189.2Q177.6 195.8 201.0 192.8H201.5H201.9Q210.0 191.9 210.0 191.9Q207.5 169.4 213.9 144.2Q226.9 90.0 267.9 47.1Q310.7 2.4 357.1 0.7Q370.8 0.4 378.5 5.1Q386.1 9.7 389.6 14.9Q399.3 29.3 394.7 49.6Q390.0 69.9 384.3 82.8Q362.4 130.8 308.5 167.9Q267.5 196.1 226.9 204.2Q227.5 205.8 227.8 207.4Q228.2 209.0 228.9 210.4Q233.8 225.7 243.5 236.7Q262.1 227.4 281.1 223.1Q302.6 217.8 315.6 232.1Q324.6 242.5 319.9 253.6Q315.0 266.2 300.0 271.8Q279.2 279.6 261.4 269.7Q249.6 263.1 240.8 254.9Q225.0 264.6 213.1 277.2Q180.1 312.6 180.1 367.2Q180.4 416.8 210.7 449.0Q239.9 480.6 285.7 484.4Q327.2 488.3 360.4 464.9Q395.7 439.9 402.6 395.7Q408.5 360.4 386.4 334.0Q369.2 313.3 341.0 312.4Q311.1 312.1 293.5 336.0Q272.6 363.6 281.8 392.8L267.8 397.1Q256.1 361.0 281.8 326.9Q303.9 297.4 341.3 298.1ZM228.2 147.6Q222.8 170.4 224.7 189.9Q262.1 182.1 300.0 155.8Q350.6 121.1 370.8 76.7Q387.6 38.6 377.5 22.8Q371.8 15.0 357.5 15.6Q318.2 16.8 279.4 56.4Q240.6 96.1 228.2 147.6ZM284.4 237.4Q269.9 240.8 254.6 247.6Q261.1 252.9 268.5 256.5Q280.6 263.3 294.9 258.1Q303.6 254.9 306.4 248.6Q307.5 244.9 304.4 241.8Q297.6 234.2 284.4 237.4ZM346.8 -79.9Q319.7 -59.0 282.1 -35.4L274.3 -47.8Q311.7 -69.4 346.8 -99.7Q382.1 -69.4 419.4 -47.8L411.7 -35.4Q374.0 -59.0 346.8 -79.9Z",
      strokes: [
        "M 272 78 C 280 124, 342 132, 366 96 C 392 52, 356 2, 286 2 C 206 2, 148 64, 146 142 C 144 204, 188 246, 242 246 C 268 246, 270 220, 246 218 C 218 216, 170 248, 128 300 C 86 356, 86 436, 140 476 C 194 514, 286 502, 342 446 C 386 402, 392 346, 372 308",
        "M 278 -36 L 346 -102 L 414 -36"
      ],
      strokeDescs: [
        "Nét 1: Viết giống chữ hoa E.",
        "Nét 2–3: Viết dấu mũ nhọn phía trên đầu chữ."
      ],
      startPt: [272, 78], endPt: [414, -36],
      guidePoints: [[272, 78], [278, -36]]
    },
    G: {
      char: "G", group: 2, heightLi: 8, descenderLi: 3, widthLi: 4.5,
      strokes: [
        "M 378 136 C 392 84, 362 4, 276 4 C 180 4, 102 128, 92 276 C 82 414, 152 498, 260 496 C 330 494, 366 446, 378 398",
        "M 392 288 C 350 288, 304 288, 274 294",
        "M 374 288 C 350 424, 314 646, 286 734 C 266 798, 206 814, 178 784 C 148 750, 170 676, 240 606 C 314 532, 394 468, 444 422"
      ],
      strokeDescs: [
        "Nét 1: Nét cong dưới nối nét cong trái giống đầu chữ C.",
        "Nét 2: Nét khuyết dưới kéo xuống đường kẻ -3 rồi hất lên qua đường kẻ 1."
      ],
      startPt: [378, 136], endPt: [444, 422],
      guidePoints: [[378, 136], [374, 288]]
    },
    H: {
      char: "H", group: 4, heightLi: 5, descenderLi: 0, widthLi: 5.5,
      strokes: [
        "M 76 112 C 42 54, 118 -2, 186 8 C 218 14, 224 44, 212 96 L 138 434 C 126 488, 78 502, 56 468 C 42 446, 62 414, 96 410",
        "M 314 10 C 378 2, 434 26, 432 76 C 430 130, 386 158, 354 150",
        "M 328 16 C 306 118, 268 312, 248 418 C 238 476, 272 504, 326 498 C 374 492, 412 454, 428 408",
        "M 118 264 C 186 244, 286 266, 358 242"
      ],
      strokeDescs: [
        "Nét 1: Nét cong trái nối nét lượn dọc xuống móc trái.",
        "Nét 2: Nét khuyết trên kết hợp nét móc ngược phải.",
        "Nét 3: Nét lượn ngang ngắn nối giữa hai thân."
      ],
      startPt: [76, 112], endPt: [358, 242],
      guidePoints: [[76, 112], [328, 16], [118, 264]]
    },
    I: {
      char: "I", group: 4, heightLi: 5, descenderLi: 0, widthLi: 3.5,
      strokes: [
        "M 140 120 C 120 62, 178 4, 276 4 C 330 4, 356 26, 344 74 L 266 426 C 254 484, 198 508, 152 490 C 118 476, 112 436, 136 412 C 154 394, 186 402, 194 426"
      ],
      strokeDescs: [
        "Nét 1: Nét cong trái ngắn nối nét lượn ngang đỉnh.",
        "Nét 2: Nét móc ngược trái xuống đường kẻ 1 rồi cuộn vào trong."
      ],
      startPt: [140, 120], endPt: [194, 426],
      guidePoints: [[140, 120]]
    },
    K: {
      char: "K", group: 4, heightLi: 5, descenderLi: 0, widthLi: 5,
      strokes: [
        "M 96 122 C 74 62, 134 4, 224 4 C 268 4, 286 24, 276 68 L 200 426 C 188 486, 132 508, 92 486 C 64 470, 62 434, 86 414 C 104 398, 134 406, 142 428",
        "M 412 18 C 350 4, 290 50, 262 128 C 244 176, 214 234, 200 248 C 218 238, 250 236, 264 252 C 288 278, 304 374, 326 456 C 338 500, 386 508, 424 468 C 442 448, 452 424, 456 404"
      ],
      strokeDescs: [
        "Nét 1: Viết nét cong trái và nét móc ngược trái giống chữ hoa I.",
        "Nét 2: Nét cong phải xuống thắt nhỏ giữa thân rồi lượn thành nét móc ngược phải."
      ],
      startPt: [96, 122], endPt: [456, 404],
      guidePoints: [[96, 122], [412, 18]]
    },
    L: {
      char: "L", group: 3, heightLi: 5, descenderLi: 0, widthLi: 4.5,
      strokes: [
        "M 318 82 C 336 28, 292 0, 228 4 C 160 10, 120 74, 134 150 C 148 228, 146 340, 118 432 C 106 472, 74 498, 52 484 C 30 470, 36 426, 70 416 C 104 406, 152 442, 204 474 C 266 512, 344 502, 412 454 C 428 442, 442 428, 448 416"
      ],
      strokeDescs: [
        "Nét 1: Nét cong dưới nối nét lượn dọc xuống thắt vòng nhỏ góc trái đáy, lượn ngang đáy."
      ],
      startPt: [318, 82], endPt: [448, 416],
      guidePoints: [[318, 82]]
    },
    M: {
      char: "M", group: 1, heightLi: 5, descenderLi: 0, widthLi: 6.2,
      strokes: [
        "M 56 442 C 42 496, 92 508, 122 446 L 208 26 C 214 2, 224 2, 224 24",
        "M 222 14 L 244 484 C 246 498, 256 498, 266 482",
        "M 260 486 L 386 18 C 392 2, 404 4, 404 26",
        "M 402 18 L 404 446 C 404 494, 444 506, 474 452 C 482 436, 488 418, 492 400"
      ],
      strokeDescs: [
        "Nét 1: Nét móc ngược trái.",
        "Nét 2: Nét thẳng xiên xuống phải.",
        "Nét 3: Nét thẳng xiên lên đỉnh phải.",
        "Nét 4: Nét móc ngược phải hất lên."
      ],
      startPt: [56, 442], endPt: [492, 400],
      guidePoints: [[56, 442], [222, 14], [260, 486], [402, 18]]
    },
    N: {
      char: "N", group: 1, heightLi: 5, descenderLi: 0, widthLi: 5.5,
      strokes: [
        "M 76 444 C 58 498, 112 508, 142 444 L 222 24 C 228 2, 240 2, 240 24",
        "M 234 14 C 268 172, 304 342, 336 484 C 340 498, 350 498, 356 482",
        "M 352 486 C 378 332, 406 164, 422 68 C 430 14, 466 -2, 488 18 C 504 34, 494 74, 468 82"
      ],
      strokeDescs: [
        "Nét 1: Nét móc ngược trái.",
        "Nét 2: Nét thẳng xiên xuống phải.",
        "Nét 3: Nét móc xuôi phải cuộn nhẹ trên đỉnh."
      ],
      startPt: [76, 444], endPt: [468, 82],
      guidePoints: [[76, 444], [234, 14], [352, 486]]
    },
    O: {
      char: "O", group: 2, heightLi: 5, descenderLi: 0, widthLi: 4.5,
      strokes: [
        "M 318 14 C 216 -12, 108 106, 94 268 C 80 416, 152 500, 250 498 C 352 496, 428 386, 440 236 C 452 94, 386 6, 294 6 C 232 6, 198 48, 206 94 C 214 134, 256 154, 298 134"
      ],
      strokeDescs: [
        "Nét 1: Nét cong kín hơi nghiêng phải, cuối nét lượn nhẹ vào trong bụng chữ."
      ],
      startPt: [318, 14], endPt: [298, 134],
      guidePoints: [[318, 14]]
    },
    "Ô": {
      char: "Ô", group: 2, heightLi: 5, descenderLi: 0, widthLi: 4.5, topExtraLi: 1.5,
      strokes: [
        "M 318 14 C 216 -12, 108 106, 94 268 C 80 416, 152 500, 250 498 C 352 496, 428 386, 440 236 C 452 94, 386 6, 294 6 C 232 6, 198 48, 206 94 C 214 134, 256 154, 298 134",
        "M 244 -32 L 302 -102 L 358 -32"
      ],
      strokeDescs: [
        "Nét 1: Viết nét cong kín giống chữ hoa O.",
        "Nét 2–3: Viết dấu mũ nhọn phía trên đầu chữ."
      ],
      startPt: [318, 14], endPt: [358, -32],
      guidePoints: [[318, 14], [244, -32]]
    },
    "Ơ": {
      char: "Ơ", group: 2, heightLi: 5, descenderLi: 0, widthLi: 4.8,
      strokes: [
        "M 304 14 C 202 -12, 94 106, 80 268 C 66 416, 138 500, 236 498 C 338 496, 414 386, 426 236 C 438 94, 372 6, 280 6 C 218 6, 184 48, 192 94 C 200 134, 242 154, 284 134",
        "M 418 142 C 456 130, 482 88, 466 44 C 456 18, 434 14, 422 36"
      ],
      strokeDescs: [
        "Nét 1: Viết nét cong kín giống chữ hoa O.",
        "Nét 2: Nét râu (móc) nhỏ bên phải phía trên."
      ],
      startPt: [304, 14], endPt: [422, 36],
      guidePoints: [[304, 14], [418, 142]]
    },
    P: {
      char: "P", group: 4, heightLi: 5, descenderLi: 0, widthLi: 4.5,
      strokes: [
        "M 232 6 C 222 66, 166 394, 152 446 C 140 494, 92 502, 72 468 C 56 440, 78 398, 132 398 C 168 398, 192 436, 184 470",
        "M 92 126 C 60 56, 148 -6, 280 4 C 382 12, 432 82, 418 168 C 406 244, 336 286, 260 282 C 212 280, 184 252, 192 222"
      ],
      strokeDescs: [
        "Nét 1: Nét móc ngược trái từ trên xuống, lượn vòng nhỏ dưới chân.",
        "Nét 2: Nét cong trên vòng sang phải rồi lượn vào giữa thân."
      ],
      startPt: [232, 6], endPt: [192, 222],
      guidePoints: [[232, 6], [92, 126]]
    },
    Q: {
      char: "Q", group: 2, heightLi: 5, descenderLi: 0, widthLi: 5,
      strokes: [
        "M 312 14 C 210 -12, 102 106, 88 268 C 74 416, 146 500, 244 498 C 346 496, 422 386, 434 236 C 446 94, 380 6, 288 6 C 226 6, 192 48, 200 94 C 208 134, 250 154, 292 134",
        "M 196 446 C 242 404, 306 426, 358 470 C 392 498, 434 498, 466 456"
      ],
      strokeDescs: [
        "Nét 1: Viết nét cong kín giống chữ hoa O.",
        "Nét 2: Nét lượn ngang ngắn phía dưới bụng chữ."
      ],
      startPt: [312, 14], endPt: [466, 456],
      guidePoints: [[312, 14], [196, 446]]
    },
    R: {
      char: "R", group: 4, heightLi: 5, descenderLi: 0, widthLi: 4.8,
      strokes: [
        "M 218 6 C 208 66, 152 394, 138 446 C 126 494, 78 502, 58 468 C 42 440, 64 398, 118 398 C 154 398, 178 436, 170 470",
        "M 84 126 C 52 56, 140 -6, 272 4 C 372 12, 416 80, 400 158 C 386 220, 326 254, 254 248 C 234 246, 224 236, 236 226 C 254 212, 286 218, 302 248 C 322 284, 338 380, 358 456 C 370 500, 414 508, 448 466 C 460 450, 468 430, 472 412"
      ],
      strokeDescs: [
        "Nét 1: Nét móc ngược trái giống chữ P.",
        "Nét 2: Nét cong trên thắt nhỏ giữa thân rồi kéo thành nét móc ngược phải."
      ],
      startPt: [218, 6], endPt: [472, 412],
      guidePoints: [[218, 6], [84, 126]]
    },
    S: {
      char: "S", group: 3, heightLi: 5, descenderLi: 0, widthLi: 4.5,
      strokes: [
        "M 88 434 C 72 468, 96 498, 144 498 C 228 498, 316 426, 306 324 C 296 244, 236 206, 200 162 C 166 122, 166 64, 208 26 C 246 -6, 316 -4, 344 38 C 362 66, 354 106, 324 122 C 292 138, 256 122, 252 94",
        "M 304 16 C 328 4, 360 12, 376 34 C 396 62, 386 112, 350 144 L 182 326"
      ],
      strokeDescs: [
        "Nét 1: Nét cong dưới nối nét lượn dọc, cuộn tròn ở góc dưới bên trái trên đường kẻ 1."
      ],
      startPt: [252, 94], endPt: [88, 434],
      guidePoints: [[252, 94]]
    },
    T: {
      char: "T", group: 3, heightLi: 5, descenderLi: 0, widthLi: 4.8,
      strokes: [
        "M 92 118 C 66 72, 108 18, 168 18 C 226 18, 280 54, 344 48 C 398 44, 436 16, 444 -4",
        "M 278 44 C 254 126, 224 274, 206 374 C 194 446, 152 498, 104 496 C 68 494, 52 458, 72 430 C 92 404, 134 408, 154 434"
      ],
      strokeDescs: [
        "Nét 1: Nét cong trái ngắn nối nét lượn ngang trên đầu chữ.",
        "Nét 2: Nét cong trái kéo xuống đáy đường kẻ 1 rồi cuộn vào trong."
      ],
      startPt: [92, 118], endPt: [154, 434],
      guidePoints: [[92, 118], [278, 44]]
    },
    U: {
      char: "U", group: 5, heightLi: 5, descenderLi: 0, widthLi: 5.5,
      strokes: [
        "M 64 118 C 46 66, 86 4, 146 6 C 186 8, 206 38, 196 92 L 154 338 C 138 432, 180 500, 250 496 C 314 492, 368 424, 386 322 L 434 10",
        "M 436 10 L 382 426 C 374 484, 408 508, 452 466 C 468 450, 480 426, 486 404"
      ],
      strokeDescs: [
        "Nét 1: Nét móc hai đầu kéo xuống đường kẻ 1, vòng lên đường kẻ 6.",
        "Nét 2: Nét móc ngược phải kéo thẳng xuống chân rồi hất lên."
      ],
      startPt: [64, 118], endPt: [486, 404],
      guidePoints: [[64, 118], [436, 10]]
    },
    "Ư": {
      char: "Ư", group: 5, heightLi: 5, descenderLi: 0, widthLi: 5.8,
      strokes: [
        "M 56 118 C 38 66, 78 4, 138 6 C 178 8, 198 38, 188 92 L 146 338 C 130 432, 172 500, 242 496 C 306 492, 360 424, 378 322 L 426 10",
        "M 428 10 L 374 426 C 366 484, 400 508, 444 466 C 460 450, 472 426, 478 404",
        "M 434 114 C 472 106, 496 72, 486 32 C 478 6, 454 6, 444 28"
      ],
      strokeDescs: [
        "Nét 1–2: Viết giống chữ hoa U.",
        "Nét 3: Nét râu nhỏ bên phải phía trên."
      ],
      startPt: [56, 118], endPt: [444, 28],
      guidePoints: [[56, 118], [428, 10], [434, 114]]
    },
    V: {
      char: "V", group: 4, heightLi: 5, descenderLi: 0, widthLi: 5.2,
      strokes: [
        "M 62 118 C 44 64, 90 4, 154 6 C 194 8, 210 38, 200 94 L 166 462 C 164 494, 184 504, 208 480",
        "M 200 486 C 254 398, 336 226, 378 96 C 392 48, 424 4, 458 14 C 484 22, 486 60, 464 82 C 442 104, 412 100, 398 80"
      ],
      strokeDescs: [
        "Nét 1: Nét cong trái nối nét móc ngược trái xuống đường kẻ 1.",
        "Nét 2: Nét thẳng xiên lên phải, cuối nét lượn móc nhỏ trên đường kẻ 6."
      ],
      startPt: [62, 118], endPt: [398, 80],
      guidePoints: [[62, 118], [200, 486]]
    },
    X: {
      char: "X", group: 6, heightLi: 5, descenderLi: 0, widthLi: 5,
      strokes: [
        "M 62 96 C 58 32, 114 -4, 168 10 C 228 24, 256 128, 254 252 C 252 384, 294 496, 370 496 C 424 496, 456 452, 450 398",
        "M 432 96 C 436 32, 380 -4, 326 10 C 266 24, 240 128, 242 252 C 244 384, 200 496, 126 496 C 72 496, 42 452, 48 398"
      ],
      strokeDescs: [
        "Nét 1: Nét móc hai đầu trái nối nét thẳng xiên xuống phải.",
        "Nét 2: Nét móc hai đầu phải nối ngược lại tạo thân chữ X cân đối."
      ],
      startPt: [62, 96], endPt: [48, 398],
      guidePoints: [[62, 96], [432, 96]]
    },
    Y: {
      char: "Y", group: 5, heightLi: 8, descenderLi: 3, widthLi: 5.5,
      strokes: [
        "M 62 118 C 44 66, 84 4, 144 6 C 184 8, 204 38, 194 92 L 154 334 C 138 428, 180 496, 250 492 C 314 488, 368 420, 386 318 L 434 10",
        "M 434 10 C 402 204, 336 592, 298 724 C 276 798, 214 814, 184 782 C 154 748, 178 672, 248 602 C 322 528, 404 462, 456 416"
      ],
      strokeDescs: [
        "Nét 1: Viết giống nét móc hai đầu của chữ U ở phía trên.",
        "Nét 2: Nét khuyết dưới kéo dài xuống đường kẻ -3 rồi hất lên qua đường kẻ 1."
      ],
      startPt: [62, 118], endPt: [456, 416],
      guidePoints: [[62, 118], [434, 10]]
    }
  };

  function get(ch) {
    return LETTERS[ch] || null;
  }

  function renderSvg(ch, opts) {
    opts = opts || {};
    const def = LETTERS[ch];
    if (!def) return "";
    const sizeMode = opts.size === "small" ? "small" : "medium";
    const mode = opts.mode || "solid";
    const showGrid = opts.grid !== false;
    const color = opts.color || "#3B2A8C";
    const bg = opts.bg || "#FFFFFF";
    const radius = opts.radius != null ? opts.radius : 18;
    const gridColor = opts.gridColor || "#C9B8E8";
    const gridBold = opts.gridBold || "#9C7FD1";
    const variant = opts.variant || "normal";

    const topPad = def.topExtraLi ? 160 : 100;
    const botRows = def.descenderLi ? 3 : 0;
    const botPad = def.descenderLi ? 40 : 60;
    const gridCols = Math.max(5, Math.ceil(def.widthLi || 5));
    const gridW = gridCols * LI;
    const sidePad = 50;
    const vbW = gridW + sidePad * 2;
    const vbH = topPad + (5 + botRows) * LI + botPad;
    const baseY = topPad + 5 * LI;
    const xShift = (gridW - 500) / 2 + sidePad;
    const yShift = topPad;

    const svgW = opts.width || vbW;
    const svgH = opts.height || vbH;
    const aria = opts.ariaLabel || ("Chữ hoa " + def.char + (sizeMode === "small" ? " cỡ nhỏ" : " cỡ vừa"));

    const parts = [];
    parts.push(
      '<svg xmlns="http://www.w3.org/2000/svg" aria-label="' + escAttr(aria) +
      '" viewBox="0 0 ' + vbW + ' ' + vbH + '" width="' + svgW + '" height="' + svgH +
      '" style="flex:none;display:block;border-radius:' + radius + 'px">'
    );
    parts.push('<rect width="' + vbW + '" height="' + vbH + '" rx="' + radius + '" fill="' + bg + '"/>');

    if (showGrid) {
      const totalRows = Math.floor(topPad / LI) + 5 + botRows;
      const startRow = -Math.floor(topPad / LI);
      for (let r = startRow; r <= 5 + botRows; r++) {
        const gy = yShift + r * LI;
        const isBold = (r === 0 || r === 5);
        parts.push(
          '<line x1="' + sidePad + '" y1="' + gy + '" x2="' + (sidePad + gridW) +
          '" y2="' + gy + '" stroke="' + (isBold ? gridBold : gridColor) +
          '" stroke-width="' + (isBold ? 9 : 4.5) + '"/>'
        );
      }
      for (let c = 0; c <= gridCols; c++) {
        const gx = sidePad + c * LI;
        parts.push(
          '<line x1="' + gx + '" y1="' + (yShift + startRow * LI) + '" x2="' + gx +
          '" y2="' + (yShift + (5 + botRows) * LI) + '" stroke="' + gridColor + '" stroke-width="4.5"/>'
        );
      }
    }

    // Transform group for letter (size + pedagogy variants)
    const cx = xShift + 250;
    let tf = "";
    if (sizeMode === "small") {
      // Cỡ nhỏ: cao 2,5 li (0.5x), bám sát đường kẻ 1 (baseY)
      tf = "translate(" + cx + " " + baseY + ") scale(0.5 0.5) translate(-250 -500)";
    } else if (variant === "short") {
      tf = "translate(" + cx + " " + baseY + ") scale(1 0.72) translate(-250 -500)";
    } else {
      tf = "translate(" + xShift + " " + yShift + ")";
    }

    parts.push('<g transform="' + tf + '">');
    const strokeOpacity = mode === "trace" ? ' opacity="0.45"' : '';
    const dashAttr = mode === "trace" ? ' stroke-dasharray="18 16"' : '';
    const strokeCol = mode === "trace" ? "#8E7CC3" : color;

    if (def.fillPath && mode !== "trace") {
      parts.push('<path d="' + def.fillPath + '" fill="' + color + '" fill-rule="evenodd"/>');
    } else {
      for (let i = 0; i < def.strokes.length; i++) {
        parts.push(
          '<path d="' + def.strokes[i] + '" fill="none" stroke="' + strokeCol +
          '" stroke-width="' + STROKE_W + '" stroke-linecap="round" stroke-linejoin="round"' +
          strokeOpacity + dashAttr + '/>'
        );
      }
    }

    if (variant === "bigloop") {
      parts.push('<circle cx="195" cy="245" r="46" fill="none" stroke="' + strokeCol + '" stroke-width="24"/>');
    }

    if (mode === "guide") {
      const pts = def.guidePoints || [];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        parts.push(
          '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="22" fill="#E11D48" stroke="#FFFFFF" stroke-width="5"/>' +
          '<text x="' + p[0] + '" y="' + (p[1] + 8) + '" text-anchor="middle" font-family="system-ui,sans-serif" font-size="24" font-weight="800" fill="#FFFFFF">' + (i + 1) + '</text>'
        );
      }
      if (def.endPt) {
        parts.push('<circle cx="' + def.endPt[0] + '" cy="' + def.endPt[1] + '" r="16" fill="#059669" stroke="#FFFFFF" stroke-width="5"/>');
      }
    }

    parts.push('</g></svg>');
    return parts.join("");
  }

  function escAttr(s) {
    return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  }

  function mount(el, ch, opts) {
    if (!el) return;
    el.innerHTML = renderSvg(ch, opts);
  }

  global.VN_CHU_HOA = {
    VERSION: "1.0.0",
    SOURCE: "QD31/2002 (E, Ê TrueType từ bài giảng 60ae68ccdff7466d; 27 chữ Bezier chuẩn ô li)",
    ORDER: ORDER,
    GROUPS: GROUPS,
    LETTERS: LETTERS,
    get: get,
    renderSvg: renderSvg,
    mount: mount
  };
})(window);
