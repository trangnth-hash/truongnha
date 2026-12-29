/**
 * Theo Dòng Lịch Sử — Question & Event Data Layer
 *
 * Nguồn dữ liệu chính thức từ CONTENT.md:
 * - 28 thẻ sự kiện lịch sử (H01–H28), khớp trực tiếp ảnh H01.png–H28.png.
 * - 12 câu hỏi (Q01–Q12): 6 câu 4 thẻ + 6 câu 5 thẻ = 54 lượt thẻ.
 * - Tách hoàn toàn dữ liệu khỏi giao diện; dùng chung cho mode Cá nhân và Đội chơi.
 */
(() => {
  'use strict';

  const IS_SAMPLE_DATASET = false;
  const MISSING_DESCRIPTION_TEXT = 'Thông tin đang được cập nhật.';
  const DEFAULT_PROMPT = 'Hãy kéo các thẻ sự kiện vào đúng mốc thời gian!';

  const EVENTS_BY_ID = {
    H01: {
      id: 'H01',
      title: 'Thành lập nước Văn Lang',
      name: 'Thành lập nước Văn Lang',
      timeLabel: 'Khoảng thế kỉ VII TCN',
      yearLabel: 'Khoảng thế kỉ VII TCN',
      description:
        'Khoảng thế kỉ VII TCN, nhà nước Văn Lang hình thành ở vùng Bắc Bộ và Bắc Trung Bộ. Hùng Vương đứng đầu nhà nước. Sự ra đời của Văn Lang đánh dấu thời kì dựng nước đầu tiên của người Việt cổ.',
      image: 'assets_opt/img/H01.png',
    },
    H02: {
      id: 'H02',
      title: 'Thục Phán lãnh đạo chống quân Tần',
      name: 'Thục Phán lãnh đạo chống quân Tần',
      timeLabel: 'Cuối thế kỉ III TCN',
      yearLabel: 'Cuối thế kỉ III TCN',
      description:
        'Cuối thế kỉ III TCN, quân Tần tiến xuống phía nam. Người Âu Việt và Lạc Việt đoàn kết chống xâm lược, cử Thục Phán lãnh đạo. Cuộc đấu tranh này gắn với quá trình hình thành nước Âu Lạc sau đó.',
      image: 'assets_opt/img/H02.png',
    },
    H03: {
      id: 'H03',
      title: 'Thành lập nước Âu Lạc',
      name: 'Thành lập nước Âu Lạc',
      timeLabel: 'Khoảng năm 208 TCN',
      yearLabel: 'Khoảng năm 208 TCN',
      description:
        'Khoảng năm 208 TCN, Thục Phán lên ngôi, lấy hiệu An Dương Vương và lập nước Âu Lạc. Kinh đô đặt tại Cổ Loa. So với Văn Lang, Âu Lạc có lãnh thổ mở rộng, quyền lực của vua lớn hơn và lực lượng quân sự mạnh hơn.',
      image: 'assets_opt/img/H03.png',
    },
    H04: {
      id: 'H04',
      title: 'Triệu Đà chiếm Âu Lạc',
      name: 'Triệu Đà chiếm Âu Lạc',
      timeLabel: 'Năm 179 TCN',
      yearLabel: 'Năm 179 TCN',
      description:
        'Năm 179 TCN, Triệu Đà chiếm Âu Lạc. Nước ta bước vào thời kì chịu sự thống trị của các triều đại phong kiến phương Bắc. Chính quyền đô hộ từng bước áp đặt bộ máy cai trị cùng các chính sách bóc lột và đồng hóa.',
      image: 'assets_opt/img/H04.png',
    },
    H05: {
      id: 'H05',
      title: 'Vương quốc Phù Nam ra đời',
      name: 'Vương quốc Phù Nam ra đời',
      timeLabel: 'Khoảng thế kỉ I',
      yearLabel: 'Khoảng thế kỉ I',
      description:
        'Vương quốc Phù Nam hình thành vào khoảng thế kỉ I, với địa bàn chủ yếu ở khu vực Nam Bộ ngày nay. Sự ra đời của quốc gia này gắn với nền văn hóa Óc Eo. Cư dân sinh sống trong môi trường nhiều sông ngòi, kênh rạch.',
      image: 'assets_opt/img/H05.png',
    },
    H06: {
      id: 'H06',
      title: 'Khởi nghĩa Hai Bà Trưng',
      name: 'Khởi nghĩa Hai Bà Trưng',
      timeLabel: 'Năm 40',
      yearLabel: 'Năm 40',
      description:
        'Năm 40, Trưng Trắc và Trưng Nhị dựng cờ khởi nghĩa tại Hát Môn, chống chính quyền đô hộ nhà Hán. Nghĩa quân giành thắng lợi. Trưng Trắc được suy tôn làm vua và đóng đô ở Mê Linh, khôi phục quyền tự chủ trong một thời gian.',
      image: 'assets_opt/img/H06.png',
    },
    H07: {
      id: 'H07',
      title: 'Mã Viện dẫn quân sang đàn áp',
      name: 'Mã Viện dẫn quân sang đàn áp',
      timeLabel: 'Năm 42',
      yearLabel: 'Năm 42',
      description:
        'Năm 42, nhà Hán cử Mã Viện chỉ huy đại quân sang đàn áp cuộc khởi nghĩa Hai Bà Trưng. Trưng Trắc, Trưng Nhị cùng nghĩa quân tiếp tục chiến đấu. Cần phân biệt mốc quân Hán tiến sang này với mốc cuộc khởi nghĩa bị đàn áp sau đó.',
      image: 'assets_opt/img/H07.png',
    },
    H08: {
      id: 'H08',
      title: 'Khởi nghĩa Hai Bà Trưng bị đàn áp',
      name: 'Khởi nghĩa Hai Bà Trưng bị đàn áp',
      timeLabel: 'Năm 43',
      yearLabel: 'Năm 43',
      description:
        'Năm 43, cuộc khởi nghĩa Hai Bà Trưng bị quân Hán đàn áp. Dù không giữ được chính quyền lâu dài, cuộc đấu tranh đã thể hiện ý chí chống đô hộ của người Việt. Nhân dân lập đền thờ để tưởng nhớ công lao của Hai Bà.',
      image: 'assets_opt/img/H08.png',
    },
    H09: {
      id: 'H09',
      title: 'Khu Liên lập nước Lâm Ấp',
      name: 'Khu Liên lập nước Lâm Ấp',
      timeLabel: 'Năm 192',
      yearLabel: 'Năm 192',
      description:
        'Năm 192, Khu Liên lãnh đạo người dân Tượng Lâm nổi dậy, lật đổ ách cai trị ngoại bang và lập nước Lâm Ấp. Đây là tên gọi ban đầu của Vương quốc Chăm-pa. Sự kiện mở đầu quá trình phát triển của quốc gia này trong những thế kỉ tiếp theo.',
      image: 'assets_opt/img/H09.png',
    },
    H10: {
      id: 'H10',
      title: 'Khởi nghĩa Bà Triệu',
      name: 'Khởi nghĩa Bà Triệu',
      timeLabel: 'Năm 248',
      yearLabel: 'Năm 248',
      description:
        'Năm 248, Bà Triệu lãnh đạo cuộc khởi nghĩa chống chính quyền đô hộ nhà Ngô, xuất phát từ vùng núi Nưa. Nghĩa quân tiến công nhiều nơi, làm chính quyền đô hộ chấn động. Cuộc đấu tranh góp phần tiếp nối tinh thần giành độc lập của người Việt.',
      image: 'assets_opt/img/H10.png',
    },
    H11: {
      id: 'H11',
      title: 'Phù Nam phát triển hùng mạnh',
      name: 'Phù Nam phát triển hùng mạnh',
      timeLabel: 'Thế kỉ III–V',
      yearLabel: 'Thế kỉ III–V',
      description:
        'Trong các thế kỉ III đến V, Phù Nam phát triển thành một quốc gia hùng mạnh ở Đông Nam Á. Hoạt động giao thương giữ vai trò nổi bật. Óc Eo và Ăng-co Bo-rây là những trung tâm chính trị, kinh tế quan trọng của vương quốc.',
      image: 'assets_opt/img/H11.png',
    },
    H12: {
      id: 'H12',
      title: 'Người Chăm sáng tạo chữ viết riêng',
      name: 'Người Chăm sáng tạo chữ viết riêng',
      timeLabel: 'Từ thế kỉ IV',
      yearLabel: 'Từ thế kỉ IV',
      description:
        'Từ thế kỉ IV, người Chăm cải biên chữ viết của người Ấn Độ để tạo ra hệ thống chữ Chăm cổ. Đây là một thành tựu văn hóa quan trọng. Quá trình này cho thấy sự tiếp nhận và sáng tạo văn hóa của cư dân Chăm-pa.',
      image: 'assets_opt/img/H12.png',
    },
    H13: {
      id: 'H13',
      title: 'Phù Nam dần suy yếu',
      name: 'Phù Nam dần suy yếu',
      timeLabel: 'Đầu thế kỉ VI',
      yearLabel: 'Đầu thế kỉ VI',
      description:
        'Đầu thế kỉ VI, Phù Nam bước vào thời kì suy yếu. Đây là một giai đoạn chuyển biến, không phải thời điểm vương quốc bị xâm chiếm ngay lập tức. Cần phân biệt với sự kiện người Chân Lạp xâm chiếm Phù Nam vào đầu thế kỉ VII.',
      image: 'assets_opt/img/H13.png',
    },
    H14: {
      id: 'H14',
      title: 'Khởi nghĩa Lý Bí',
      name: 'Khởi nghĩa Lý Bí',
      timeLabel: 'Đầu năm 542',
      yearLabel: 'Đầu năm 542',
      description:
        'Đầu năm 542, Lý Bí lãnh đạo nhân dân nổi dậy chống chính quyền đô hộ nhà Lương. Cuộc khởi nghĩa giành thắng lợi và làm chủ Giao Châu. Thắng lợi này tạo cơ sở cho việc thành lập nước Vạn Xuân sau đó.',
      image: 'assets_opt/img/H14.png',
    },
    H15: {
      id: 'H15',
      title: 'Lý Bí lập nước Vạn Xuân',
      name: 'Lý Bí lập nước Vạn Xuân',
      timeLabel: 'Đầu năm 544',
      yearLabel: 'Đầu năm 544',
      description:
        'Đầu năm 544, Lý Bí xưng là Lý Nam Đế và thành lập nước Vạn Xuân. Ông xây dựng triều đình, đặt kinh đô ở vùng cửa sông Tô Lịch. Sự kiện thể hiện bước phát triển của cuộc đấu tranh giành quyền tự chủ.',
      image: 'assets_opt/img/H15.png',
    },
    H16: {
      id: 'H16',
      title: 'Quân Lương xâm lược Vạn Xuân',
      name: 'Quân Lương xâm lược Vạn Xuân',
      timeLabel: 'Năm 545',
      yearLabel: 'Năm 545',
      description:
        'Năm 545, quân Lương tiến sang xâm lược nước Vạn Xuân. Cuộc đấu tranh chuyển sang bảo vệ chính quyền vừa giành được. Về sau, Triệu Quang Phục tiếp tục lãnh đạo kháng chiến và xây dựng căn cứ tại đầm Dạ Trạch.',
      image: 'assets_opt/img/H16.png',
    },
    H17: {
      id: 'H17',
      title: 'Nhà Tùy xâm lược, Vạn Xuân chấm dứt',
      name: 'Nhà Tùy xâm lược, Vạn Xuân chấm dứt',
      timeLabel: 'Năm 602',
      yearLabel: 'Năm 602',
      description:
        'Năm 602, nhà Tùy đưa quân sang xâm lược, nước Vạn Xuân chấm dứt. Mốc này khác với cuộc xâm lược của nhà Lương trước đó. Các cuộc đấu tranh thời Vạn Xuân vẫn để lại kinh nghiệm và cổ vũ ý chí giành độc lập.',
      image: 'assets_opt/img/H17.png',
    },
    H18: {
      id: 'H18',
      title: 'Chân Lạp xâm chiếm Phù Nam',
      name: 'Chân Lạp xâm chiếm Phù Nam',
      timeLabel: 'Đầu thế kỉ VII',
      yearLabel: 'Đầu thế kỉ VII',
      description:
        'Sau giai đoạn suy yếu, Phù Nam bị người Chân Lạp xâm chiếm vào đầu thế kỉ VII. Đây là mốc kết thúc quá trình phát triển của vương quốc được trình bày trong bài học. Những di sản của cư dân Phù Nam vẫn có giá trị lịch sử, văn hóa.',
      image: 'assets_opt/img/H18.png',
    },
    H19: {
      id: 'H19',
      title: 'Khởi nghĩa Mai Thúc Loan bùng nổ',
      name: 'Khởi nghĩa Mai Thúc Loan bùng nổ',
      timeLabel: 'Năm 713',
      yearLabel: 'Năm 713',
      description:
        'Năm 713, Mai Thúc Loan phát động khởi nghĩa chống ách đô hộ nhà Đường. Nghĩa quân nhanh chóng làm chủ Hoan Châu rồi mở rộng hoạt động. Cuộc đấu tranh thu hút đông đảo nhân dân và giành được chính quyền trong một thời gian.',
      image: 'assets_opt/img/H19.png',
    },
    H20: {
      id: 'H20',
      title: 'Khởi nghĩa Mai Thúc Loan bị đàn áp',
      name: 'Khởi nghĩa Mai Thúc Loan bị đàn áp',
      timeLabel: 'Năm 722',
      yearLabel: 'Năm 722',
      description:
        'Năm 722, nhà Đường đưa đại quân sang đàn áp cuộc khởi nghĩa Mai Thúc Loan. Cuộc khởi nghĩa bị dập tắt sau một thời gian giành quyền tự chủ. Vì vậy, không dùng mốc này làm năm khởi đầu của cuộc khởi nghĩa.',
      image: 'assets_opt/img/H20.png',
    },
    H21: {
      id: 'H21',
      title: 'Chăm-pa chuyển kinh đô đến Vi-ra-pu-ra',
      name: 'Chăm-pa chuyển kinh đô đến Vi-ra-pu-ra',
      timeLabel: 'Thế kỉ VIII',
      yearLabel: 'Thế kỉ VIII',
      description:
        'Trong thế kỉ VIII, kinh đô Chăm-pa chuyển về phía nam, mang tên Vi-ra-pu-ra. Trước đó, kinh đô là Sin-ha-pu-ra ở vùng sông Thu Bồn. Sự thay đổi kinh đô phản ánh các giai đoạn phát triển gắn với những vùng đất khác nhau của vương quốc.',
      image: 'assets_opt/img/H21.png',
    },
    H22: {
      id: 'H22',
      title: 'Khởi nghĩa Phùng Hưng',
      name: 'Khởi nghĩa Phùng Hưng',
      timeLabel: 'Cuối thế kỉ VIII',
      yearLabel: 'Cuối thế kỉ VIII',
      description:
        'Cuối thế kỉ VIII, Phùng Hưng lãnh đạo nhân dân khởi nghĩa chống chính quyền đô hộ nhà Đường. Nghĩa quân làm chủ Đường Lâm rồi chiếm thành Tống Bình. Cuộc đấu tranh tiếp nối nỗ lực giành quyền tự chủ của người Việt.',
      image: 'assets_opt/img/H22.png',
    },
    H23: {
      id: 'H23',
      title: 'Chăm-pa chuyển kinh đô đến In-đra-pu-ra',
      name: 'Chăm-pa chuyển kinh đô đến In-đra-pu-ra',
      timeLabel: 'Thế kỉ IX',
      yearLabel: 'Thế kỉ IX',
      description:
        'Trong thế kỉ IX, người Chăm chuyển kinh đô về Đồng Dương, với tên gọi In-đra-pu-ra. Đây là giai đoạn tiếp sau thời kì kinh đô ở Vi-ra-pu-ra. Khi ôn tập, cần phân biệt hai lần chuyển kinh đô theo thế kỉ tương ứng.',
      image: 'assets_opt/img/H23.png',
    },
    H24: {
      id: 'H24',
      title: 'Khúc Thừa Dụ giành quyền tự chủ',
      name: 'Khúc Thừa Dụ giành quyền tự chủ',
      timeLabel: 'Giữa năm 905',
      yearLabel: 'Giữa năm 905',
      description:
        'Giữa năm 905, Khúc Thừa Dụ đánh chiếm thành Đại La, lật đổ chính quyền đô hộ và tự xưng là Tiết độ sứ. Ông xây dựng chính quyền tự chủ của người Việt. Sự kiện mở đầu bước chuyển quan trọng trong cuộc đấu tranh đầu thế kỉ X.',
      image: 'assets_opt/img/H24.png',
    },
    H25: {
      id: 'H25',
      title: 'Khúc Hạo lên thay cha, tiến hành cải cách',
      name: 'Khúc Hạo lên thay cha, tiến hành cải cách',
      timeLabel: 'Năm 907',
      yearLabel: 'Năm 907',
      description:
        'Năm 907, Khúc Hạo lên thay cha nắm quyền Tiết độ sứ. Ông tiến hành cải cách nhằm quản lí thống nhất và giảm gánh nặng cho dân. Những việc làm đó góp phần củng cố chính quyền tự chủ do họ Khúc xây dựng.',
      image: 'assets_opt/img/H25.png',
    },
    H26: {
      id: 'H26',
      title: 'Quân Nam Hán đánh chiếm nước ta',
      name: 'Quân Nam Hán đánh chiếm nước ta',
      timeLabel: 'Mùa thu năm 930',
      yearLabel: 'Mùa thu năm 930',
      description:
        'Mùa thu năm 930, quân Nam Hán tiến đánh và lập lại quyền cai trị ở nước ta. Nền tự chủ do họ Khúc gây dựng đứng trước thử thách. Sau đó, Dương Đình Nghệ tập hợp lực lượng để đánh đuổi quân Nam Hán.',
      image: 'assets_opt/img/H26.png',
    },
    H27: {
      id: 'H27',
      title: 'Dương Đình Nghệ đánh thắng quân Nam Hán',
      name: 'Dương Đình Nghệ đánh thắng quân Nam Hán',
      timeLabel: 'Năm 931',
      yearLabel: 'Năm 931',
      description:
        'Năm 931, Dương Đình Nghệ đưa quân từ Thanh Hóa ra Bắc, đánh đuổi quân Nam Hán. Cuộc kháng chiến giành thắng lợi. Ông tự xưng là Tiết độ sứ, tiếp tục xây dựng và củng cố nền tự chủ của đất nước.',
      image: 'assets_opt/img/H27.png',
    },
    H28: {
      id: 'H28',
      title: 'Ngô Quyền chiến thắng Bạch Đằng',
      name: 'Ngô Quyền chiến thắng Bạch Đằng',
      timeLabel: 'Năm 938',
      yearLabel: 'Năm 938',
      description:
        'Năm 938, Ngô Quyền lãnh đạo quân dân đánh bại quân Nam Hán trên sông Bạch Đằng. Ông kết hợp trận địa cọc với sự lên xuống của thủy triều. Chiến thắng chấm dứt thời kì Bắc thuộc và mở ra thời kì độc lập, tự chủ lâu dài.',
      image: 'assets_opt/img/H28.png',
    },
  };

  /**
   * 12 câu hỏi chính thức (6 câu 4 thẻ + 6 câu 5 thẻ = 54 lượt thẻ).
   * Lưu ý: CONTENT.md chưa phân loại độ khó riêng cho từng câu (`difficulty: null`).
   */
  const QUESTION_BANK = [
    {
      id: 'Q01',
      title: 'Từ Văn Lang đến những quốc gia cổ',
      difficulty: null,
      maxScore: 100,
      eventIds: ['H01', 'H03', 'H04', 'H05'],
      slots: [
        { timeLabel: 'Khoảng thế kỉ VII TCN', correctEventId: 'H01' },
        { timeLabel: 'Khoảng năm 208 TCN', correctEventId: 'H03' },
        { timeLabel: 'Năm 179 TCN', correctEventId: 'H04' },
        { timeLabel: 'Khoảng thế kỉ I', correctEventId: 'H05' },
      ],
    },
    {
      id: 'Q02',
      title: 'Những cuộc khởi nghĩa tiêu biểu',
      difficulty: null,
      maxScore: 100,
      eventIds: ['H06', 'H10', 'H14', 'H19', 'H22'],
      slots: [
        { timeLabel: 'Năm 40', correctEventId: 'H06' },
        { timeLabel: 'Năm 248', correctEventId: 'H10' },
        { timeLabel: 'Đầu năm 542', correctEventId: 'H14' },
        { timeLabel: 'Năm 713', correctEventId: 'H19' },
        { timeLabel: 'Cuối thế kỉ VIII', correctEventId: 'H22' },
      ],
    },
    {
      id: 'Q03',
      title: 'Lý Bí và nước Vạn Xuân',
      difficulty: null,
      maxScore: 100,
      eventIds: ['H14', 'H15', 'H16', 'H17'],
      slots: [
        { timeLabel: 'Đầu năm 542', correctEventId: 'H14' },
        { timeLabel: 'Đầu năm 544', correctEventId: 'H15' },
        { timeLabel: 'Năm 545', correctEventId: 'H16' },
        { timeLabel: 'Năm 602', correctEventId: 'H17' },
      ],
    },
    {
      id: 'Q04',
      title: 'Hành trình giành độc lập đầu thế kỉ X',
      difficulty: null,
      maxScore: 100,
      eventIds: ['H24', 'H25', 'H26', 'H27', 'H28'],
      slots: [
        { timeLabel: 'Giữa năm 905', correctEventId: 'H24' },
        { timeLabel: 'Năm 907', correctEventId: 'H25' },
        { timeLabel: 'Mùa thu năm 930', correctEventId: 'H26' },
        { timeLabel: 'Năm 931', correctEventId: 'H27' },
        { timeLabel: 'Năm 938', correctEventId: 'H28' },
      ],
    },
    {
      id: 'Q05',
      title: 'Những dấu mốc Chăm-pa',
      difficulty: null,
      maxScore: 100,
      eventIds: ['H09', 'H12', 'H21', 'H23'],
      slots: [
        { timeLabel: 'Năm 192', correctEventId: 'H09' },
        { timeLabel: 'Từ thế kỉ IV', correctEventId: 'H12' },
        { timeLabel: 'Thế kỉ VIII', correctEventId: 'H21' },
        { timeLabel: 'Thế kỉ IX', correctEventId: 'H23' },
      ],
    },
    {
      id: 'Q06',
      title: 'Hình thành và phát triển Phù Nam',
      difficulty: null,
      maxScore: 100,
      eventIds: ['H05', 'H11', 'H13', 'H18'],
      slots: [
        { timeLabel: 'Khoảng thế kỉ I', correctEventId: 'H05' },
        { timeLabel: 'Thế kỉ III–V', correctEventId: 'H11' },
        { timeLabel: 'Đầu thế kỉ VI', correctEventId: 'H13' },
        { timeLabel: 'Đầu thế kỉ VII', correctEventId: 'H18' },
      ],
    },
    {
      id: 'Q07',
      title: 'Những cuộc đấu tranh đầu Công nguyên',
      difficulty: null,
      maxScore: 100,
      eventIds: ['H06', 'H07', 'H08', 'H10'],
      slots: [
        { timeLabel: 'Năm 40', correctEventId: 'H06' },
        { timeLabel: 'Năm 42', correctEventId: 'H07' },
        { timeLabel: 'Năm 43', correctEventId: 'H08' },
        { timeLabel: 'Năm 248', correctEventId: 'H10' },
      ],
    },
    {
      id: 'Q08',
      title: 'Từ Mai Thúc Loan đến Khúc Thừa Dụ',
      difficulty: null,
      maxScore: 100,
      eventIds: ['H19', 'H20', 'H22', 'H24'],
      slots: [
        { timeLabel: 'Năm 713', correctEventId: 'H19' },
        { timeLabel: 'Năm 722', correctEventId: 'H20' },
        { timeLabel: 'Cuối thế kỉ VIII', correctEventId: 'H22' },
        { timeLabel: 'Giữa năm 905', correctEventId: 'H24' },
      ],
    },
    {
      id: 'Q09',
      title: 'Tiếp nối tinh thần chống ngoại xâm',
      difficulty: null,
      maxScore: 100,
      eventIds: ['H02', 'H09', 'H10', 'H14', 'H19'],
      slots: [
        { timeLabel: 'Cuối thế kỉ III TCN', correctEventId: 'H02' },
        { timeLabel: 'Năm 192', correctEventId: 'H09' },
        { timeLabel: 'Năm 248', correctEventId: 'H10' },
        { timeLabel: 'Đầu năm 542', correctEventId: 'H14' },
        { timeLabel: 'Năm 713', correctEventId: 'H19' },
      ],
    },
    {
      id: 'Q10',
      title: 'Dựng nước và xây dựng quyền tự chủ',
      difficulty: null,
      maxScore: 100,
      eventIds: ['H03', 'H09', 'H15', 'H24', 'H25'],
      slots: [
        { timeLabel: 'Khoảng năm 208 TCN', correctEventId: 'H03' },
        { timeLabel: 'Năm 192', correctEventId: 'H09' },
        { timeLabel: 'Đầu năm 544', correctEventId: 'H15' },
        { timeLabel: 'Giữa năm 905', correctEventId: 'H24' },
        { timeLabel: 'Năm 907', correctEventId: 'H25' },
      ],
    },
    {
      id: 'Q11',
      title: 'Từ Vạn Xuân đến chiến thắng Bạch Đằng',
      difficulty: null,
      maxScore: 100,
      eventIds: ['H15', 'H17', 'H22', 'H27', 'H28'],
      slots: [
        { timeLabel: 'Đầu năm 544', correctEventId: 'H15' },
        { timeLabel: 'Năm 602', correctEventId: 'H17' },
        { timeLabel: 'Cuối thế kỉ VIII', correctEventId: 'H22' },
        { timeLabel: 'Năm 931', correctEventId: 'H27' },
        { timeLabel: 'Năm 938', correctEventId: 'H28' },
      ],
    },
    {
      id: 'Q12',
      title: 'Tổng ôn hành trình lịch sử',
      difficulty: null,
      maxScore: 100,
      eventIds: ['H01', 'H06', 'H15', 'H24', 'H28'],
      slots: [
        { timeLabel: 'Khoảng thế kỉ VII TCN', correctEventId: 'H01' },
        { timeLabel: 'Năm 40', correctEventId: 'H06' },
        { timeLabel: 'Đầu năm 544', correctEventId: 'H15' },
        { timeLabel: 'Giữa năm 905', correctEventId: 'H24' },
        { timeLabel: 'Năm 938', correctEventId: 'H28' },
      ],
    },
  ];

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function normalizeEventDetail(raw, fallbackEventId = '') {
    if (!raw) return null;
    const id = String(raw.id || fallbackEventId || '').trim();
    const title = String(raw.title || raw.name || 'Sự kiện lịch sử').trim();
    const rawTime = String(raw.timeLabel || raw.yearLabel || '').trim();
    const descRaw = typeof raw.description === 'string' ? raw.description.trim() : '';
    return {
      id,
      title,
      name: String(raw.name || title).trim(),
      timeLabel: rawTime,
      yearLabel: rawTime,
      image: typeof raw.image === 'string' ? raw.image.trim() : '',
      description: descRaw || MISSING_DESCRIPTION_TEXT,
    };
  }

  /**
   * Tra cứu chi tiết sự kiện theo đúng mã thẻ (`H01`–`H28`), không theo vị trí ô.
   */
  function getEventById(eventId, fallbackEvent = null) {
    if (eventId && EVENTS_BY_ID[eventId]) {
      return normalizeEventDetail(EVENTS_BY_ID[eventId], eventId);
    }

    if (fallbackEvent) {
      return normalizeEventDetail(fallbackEvent, eventId);
    }

    return {
      id: String(eventId || ''),
      title: 'Sự kiện lịch sử',
      name: 'Sự kiện lịch sử',
      timeLabel: '',
      yearLabel: '',
      image: '',
      description: MISSING_DESCRIPTION_TEXT,
    };
  }

  function getQuestionById(questionId) {
    return QUESTION_BANK.find((q) => q.id === questionId) || null;
  }

  /**
   * Chuẩn hóa một câu hỏi:
   * - Giữ nguyên thứ tự các ô đáp án đúng theo CONTENT.md (không tự sắp xếp lại).
   * - Chỉ xáo trộn thẻ trong khay sao cho thứ tự ban đầu không trùng khít đáp án đúng.
   */
  function prepareQuestionInstance(rawQuestion, instanceIndex = 0) {
    const slots = rawQuestion.slots.map((slot, idx) => ({
      slotIndex: idx,
      timeLabel: slot.timeLabel,
      correctEventId: slot.correctEventId,
      expectedEventId: slot.correctEventId,
    }));

    const correctEvents = slots.map((slot) => getEventById(slot.correctEventId));
    const traySource = rawQuestion.eventIds.map((id) => getEventById(id));

    let shuffledCards = shuffleArray(traySource);
    let safety = 0;
    while (
      slots.length > 1 &&
      shuffledCards.every((ev, idx) => ev.id === slots[idx].correctEventId) &&
      safety < 12
    ) {
      shuffledCards = shuffleArray(traySource);
      safety += 1;
    }
    if (slots.length > 1 && shuffledCards.every((ev, idx) => ev.id === slots[idx].correctEventId)) {
      [shuffledCards[0], shuffledCards[1]] = [shuffledCards[1], shuffledCards[0]];
    }

    return {
      instanceId: `${rawQuestion.id}__${instanceIndex}`,
      id: rawQuestion.id,
      title: rawQuestion.title,
      difficulty: rawQuestion.difficulty ?? null,
      maxScore: rawQuestion.maxScore || 100,
      eventIds: rawQuestion.eventIds.slice(),
      slots,
      milestones: slots,
      correctEvents,
      initialCards: shuffledCards,
      prompt: rawQuestion.prompt || DEFAULT_PROMPT,
    };
  }

  /**
   * Mode Cá nhân: lấy đúng `count` câu (2 / 4 / 6) không lặp `question.id`.
   * Phân hóa độ khó theo số thẻ & độ gần nhau của mốc thời gian:
   * - easy: ưu tiên câu 4 thẻ có mốc cách xa nhau (100% 4 thẻ với count <= 6)
   * - hard: ưu tiên câu 5 thẻ có mốc thời gian sát nhau (100% 5 thẻ với count <= 6)
   * - normal: cân bằng 50/50 giữa câu 4 thẻ và 5 thẻ
   */
  const EASY_WIDE_FOUR_IDS = ['Q01', 'Q05', 'Q06', 'Q08'];
  const HARD_TIGHT_FIVE_IDS = ['Q04', 'Q10', 'Q11'];

  function buildIndividualQuestions({ count, difficulty = 'normal' }) {
    const targetCount = Math.min(QUESTION_BANK.length, Math.max(1, Number(count) || 4));
    const normDiff = difficulty === 'easy' || difficulty === 'hard' ? difficulty : 'normal';

    const byId = new Map(QUESTION_BANK.map((q) => [q.id, q]));
    const allFour = QUESTION_BANK.filter((q) => q.eventIds.length === 4);
    const allFive = QUESTION_BANK.filter((q) => q.eventIds.length === 5);

    const chosen = [];
    const usedIds = new Set();
    const pushUnique = (q) => {
      if (!q || usedIds.has(q.id) || chosen.length >= targetCount) return false;
      chosen.push(q);
      usedIds.add(q.id);
      return true;
    };

    if (normDiff === 'easy') {
      const priorityEasy = shuffleArray(EASY_WIDE_FOUR_IDS.map((id) => byId.get(id)).filter(Boolean));
      const restFour = shuffleArray(allFour.filter((q) => !EASY_WIDE_FOUR_IDS.includes(q.id)));
      priorityEasy.forEach(pushUnique);
      restFour.forEach(pushUnique);
      shuffleArray(allFive).forEach(pushUnique);
    } else if (normDiff === 'hard') {
      const priorityHard = shuffleArray(HARD_TIGHT_FIVE_IDS.map((id) => byId.get(id)).filter(Boolean));
      const restFive = shuffleArray(allFive.filter((q) => !HARD_TIGHT_FIVE_IDS.includes(q.id)));
      priorityHard.forEach(pushUnique);
      restFive.forEach(pushUnique);
      shuffleArray(allFour).forEach(pushUnique);
    } else {
      const fourPool = shuffleArray(allFour);
      const fivePool = shuffleArray(allFive);
      const wantFour = Math.min(fourPool.length, Math.floor(targetCount / 2));
      const wantFive = Math.min(fivePool.length, targetCount - wantFour);
      for (let i = 0; i < wantFour; i += 1) pushUnique(fourPool[i]);
      for (let i = 0; i < wantFive; i += 1) pushUnique(fivePool[i]);
      shuffleArray(QUESTION_BANK).forEach(pushUnique);
    }

    return shuffleArray(chosen).map((q, i) => prepareQuestionInstance(q, i));
  }

  /**
   * Mode Đội: tổng số câu = số đội × số lượt mỗi đội (tối đa 12), không lặp `question.id`.
   * Xen kẽ lượt 5 thẻ và 4 thẻ để hai dạng xuất hiện đều nhau theo từng vòng.
   */
  function buildTeamQuestions({ teamCount, turnsPerTeam }) {
    const totalTurns = Math.min(
      QUESTION_BANK.length,
      Math.max(1, (Number(teamCount) || 2) * (Number(turnsPerTeam) || 1))
    );
    const shuffledFive = shuffleArray(QUESTION_BANK.filter((q) => q.eventIds.length === 5));
    const shuffledFour = shuffleArray(QUESTION_BANK.filter((q) => q.eventIds.length === 4));
    const fallbackAll = shuffleArray(QUESTION_BANK);

    const chosen = [];
    const usedIds = new Set();

    for (let round = 0; round < turnsPerTeam && chosen.length < totalTurns; round += 1) {
      const preferFive = round % 2 === 0;
      const primaryPool = preferFive ? shuffledFive : shuffledFour;

      for (let t = 0; t < teamCount && chosen.length < totalTurns; t += 1) {
        const picked =
          primaryPool.find((q) => !usedIds.has(q.id)) ||
          fallbackAll.find((q) => !usedIds.has(q.id));
        if (!picked) break;
        usedIds.add(picked.id);
        chosen.push(picked);
      }
    }

    return chosen.map((q, i) => prepareQuestionInstance(q, i));
  }

  window.QuestionService = {
    IS_SAMPLE_DATASET,
    MISSING_DESCRIPTION_TEXT,
    EVENTS_BY_ID,
    EVENTS_CATALOG: EVENTS_BY_ID,
    QUESTION_BANK,
    buildIndividualQuestions,
    buildTeamQuestions,
    prepareQuestionInstance,
    getEventById,
    getQuestionById,
  };
})();
