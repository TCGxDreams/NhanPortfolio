/**
 * Bilingual EN ⇄ VI.
 *
 * English is never duplicated here: it is captured from the DOM on boot, so the
 * markup stays the single source of truth for the default language and the two
 * can't drift apart. This table holds Vietnamese only.
 *
 * State lives in memory and in the URL (?lang=vi) via history.replaceState —
 * §8 forbids localStorage/sessionStorage.
 */

const VI = {
  'skip': 'Tới nội dung chính',
  'ch': 'Chương',
  'hud.frame': 'Khung 00', 'hud.loc': 'TP. Hồ Chí Minh', 'hud.reel': 'Hồ sơ trong bảy chương',
  'p.role': 'Nhà nghiên cứu AI',
  'p.tag': 'Cấu trúc ở mọi thang bậc — phân tử, vũ trụ, và giờ là hàng không vũ trụ.',
  'p.contact': 'Liên hệ', 'p.papers': 'Công bố',
  'mf.kick': 'Câu hỏi phía sau mọi bài báo',
  'mf.q': 'Khi một mô hình báo cáo một con số ấn tượng, <em>điều gì thực sự tạo ra nó?</em>',
  'mf.by': 'Mỗi bài báo đi kèm một kết quả cạnh tranh và một cuộc kiểm chứng xem kết quả ấy đến từ đâu.',
  'in.eye': 'Hồ sơ', 'in.h': 'Giới thiệu', 'in.stamp': 'Sẵn sàng hợp tác nghiên cứu',
  'in.f1': 'Sinh viên · <b>Học viện Hàng không Việt Nam</b>',
  'in.f2': 'Cựu học sinh · <b>PTNK</b>, chuyên Sinh',
  'in.f3': '<b>3</b> bài báo · <b>4</b> giải thưởng · <b>4</b> dự án',
  'in.f4': 'TP. Hồ Chí Minh, Việt Nam',
  'f.cr': 'Biên kịch, đạo diễn &amp; nghiên cứu bởi',
  'tc.open': 'Mở đầu',


  'nav.research': 'Nghiên cứu', 'nav.awards': 'Giải thưởng', 'nav.projects': 'Dự án',
  'nav.skills': 'Kỹ năng', 'nav.career': 'Sự nghiệp', 'nav.education': 'Học vấn',
  'nav.contact': 'Liên hệ',
  'hero.lede': 'Nhà nghiên cứu AI làm việc với <b>cấu trúc ở mọi thang bậc</b> — từ <b>vị trí gắn kết protein–ligand</b> đến <b>cấu trúc quy mô lớn của vũ trụ</b> — theo hướng nhẹ và ưu tiên diễn giải. Nay mang lăng kính đó vào <b>hàng không vũ trụ</b>.',

  's1.title': 'Nghiên cứu &amp; <em>Công bố</em>',
  's1.lead': 'Ba công trình độc lập, 2025–2026. Một xây dựng mô hình nhẹ cho khám phá thuốc; hai bài còn lại truy vấn xem một mạng nơ-ron thực sự đã học được gì về một hệ vật lý.',
  's2.title': 'Vinh danh &amp; <em>Giải thưởng</em>',
  's2.lead': 'Được ghi nhận ở cấp quốc gia và quốc tế.',
  's3.title': 'Dự án <em>tiêu biểu</em>',
  's3.lead': 'Đã hoàn thiện và mã nguồn mở — từ bộ công cụ tin sinh học đến quy trình dựng video bằng AI.',
  's4.title': 'Bộ <em>công cụ</em>',
  's5.title': 'Kinh nghiệm &amp; <em>Lãnh đạo</em>',
  's6.title': 'Học vấn &amp; <em>Chứng chỉ</em>',

  'r.adv': 'Hướng dẫn: Nguyễn Trần Bảo Linh (PTNK)',
  'r.badge': 'Công trình chính',
  'r.title': 'GGNN 2025 — Mạng nơ-ron đồ thị hình học nhẹ cho dự đoán vị trí gắn kết protein–ligand',
  'r.independent': 'Nghiên cứu độc lập',
  'r.when': 'Tháng 12/2025',
  'r.abs': 'Các mô hình dự đoán vị trí gắn kết tốt nhất hiện nay dựa vào embedding từ protein language model hoặc voxel hoá 3D, khiến chúng khó chạy nếu không có GPU. GGNN 2025 đạt độ chính xác tương đương chỉ với <b>276.097 tham số huấn luyện</b> — nhỏ hơn khoảng <b>36 lần</b> — nhờ kết hợp attention GATv2 với mã hoá cạnh hình học, và xử lý trực tiếp tỉ lệ dương 3,25% bằng một hàm mất mát tổ hợp.',
  'r.i1t': 'Kiến trúc',
  'r.i1b': 'Các lớp attention GATv2 với mã hoá cạnh hình học, để quan hệ không gian giữa các residue được biểu diễn tường minh thay vì học lại từ đầu.',
  'r.i2t': 'Bài toán mất cân bằng lớp',
  'r.i2b': 'Residue gắn kết chỉ chiếm 3,25% dữ liệu. Hàm mất mát tổ hợp, L = 0,3·L<sub>BCE</sub> + 0,7·L<sub>Dice</sub>, dồn trọng số về phía lớp dương hiếm.',
  'r.i3t': 'Đánh giá',
  'r.i3b': 'Chín bộ chuẩn, gồm chuyển giao chéo tập dữ liệu sang COACH420 (AUC 0,852) và các vị trí gắn kết ẩn (AUC 0,855) mà mô hình chưa từng thấy khi huấn luyện.',
  'r.i4t': 'Vì sao kích thước quan trọng',
  'r.i4b': 'Suy luận mất 0,15 giây mỗi protein trên CPU, đưa sàng lọc ảo quy mô hệ gen vào tầm với của những phòng lab không có ngân sách GPU.',
  'r.tabcap': 'Kết quả công bố — GGNN 2025',
  'r.t1': 'Số tham số huấn luyện',
  'r.t2': 'AUC-ROC — tập kiểm tra tổng hợp (218.593 residue)',
  'r.t3': 'AUC-ROC — scPDB druggable / Binding MOAD',
  'r.t4': 'F1 / Hệ số tương quan Matthews',
  'r.t5': 'Thành công cấp túi — Top-1 / Top-10',
  'r.t6': 'Thời gian suy luận CPU mỗi protein',
  'r.code': 'Mã nguồn &amp; mô hình đã huấn luyện',
  'r.ident': 'Định danh',
  'r.dg': 'Từ đồ thị phân tử đến vị trí gắn kết được dự đoán — quy trình mà mô hình GNN nhẹ này thực hiện.',
  'r.stack': 'Công nghệ',
  'r.moreh': 'Diễn giải mô hình học máy trong vật lý',
  'pa1.when': 'Tháng 7/2026',
  'pa1.t': 'Ước lượng tham số vũ trụ học từ trường mật độ bằng CNN, và diễn giải thông tin phi Gauss',
  'pa1.d': 'Một CNN hồi quy mật độ vật chất Ω<sub>m</sub> và biên độ thăng giáng σ<sub>8</sub> trực tiếp từ bản đồ mật độ 2D. Đóng góp nằm ở phương pháp: kỹ thuật ngẫu nhiên hoá pha Fourier, áp dụng <b>trong phân phối</b>, tách thông tin phi Gauss thật khỏi sai số do dịch chuyển miền.',
  'pa1.f1': '<b>Đóng góp phi Gauss thuần:</b> 20,17% (Ω<sub>m</sub>) và 6,18% (σ<sub>8</sub>) của R², so với mô hình đối chứng đã Gauss hoá.',
  'pa1.f2': '<b>Hiệu chỉnh quan trọng:</b> đánh giá chéo ngây thơ thổi phồng con số đó lên hơn 95%, với R² sụp xuống −10,09 do dịch chuyển miền.',
  'pa1.f3': '<b>Saliency:</b> mạng chú ý vào các cụm dày đặc để suy ra σ<sub>8</sub>, và chuyển sang vùng trống khi cấu trúc pha bị phá huỷ.',
  'pa1.f4': '<b>Dữ liệu:</b> CAMELS Multifield Dataset — 15.000 bản đồ N-body kích thước 256×256.',
  'pa2.when': 'Tháng 7/2026',
  'pa2.t': 'Phân tích chuyển pha của mô hình Ising 2D bằng CNN và diễn giải học máy',
  'pa2.d': 'Một CNN với global average pooling phân loại cấu hình spin thành trật tự hay hỗn loạn — huấn luyện trên lưới 32×32 và kiểm tra trực tiếp trên 64×64 không huấn luyện lại, để xem điều đã học có thực sự chuyển giao được không.',
  'pa2.f1': '<b>Độ chính xác tăng theo kích thước:</b> 96,35% ± 0,11% ở L=32, lên 97,45% ± 0,24% ở L=64 mà không huấn luyện lại.',
  'pa2.f2': '<b>Nhiệt độ tới hạn:</b> ước lượng 2,2949 ± 0,0019 và 2,2455 ± 0,0035 kẹp lấy giá trị chính xác 2,2692 của Onsager trong sai số 1%.',
  'pa2.f3': '<b>Không chỉ là từ hoá:</b> Spearman ρ giảm từ −0,95 xuống −0,88 trong khi khoảng cách so với hồi quy logistic nới rộng (97,45% so với 93,90%) — bằng chứng CNN dựa vào tương quan không gian cục bộ.',
  'pa2.f4': '<b>Saliency:</b> sự chú ý tập trung vào ranh giới các vùng spin thăng giáng gần điểm chuyển pha.',
  'r.upcoming': 'Sắp trình bày',
  'r.u1': 'Hội nghị Khoa học Trẻ — Trường Đại học Khoa học Tự nhiên, ĐHQG-HCM',
  'r.u1s': 'Dự kiến 2026',
  'r.u2': 'Hội nghị Nghiên cứu Sinh viên châu Á – Thái Bình Dương',
  'r.u2s': 'Đang phản biện',

  'a1.t': 'Huy chương Bạc — Vô địch AI Quốc gia Việt Nam',
  'a1.d': 'Giải vô địch AI cấp quốc gia do Đại học Quốc gia tổ chức. Thể hiện năng lực giải quyết bài toán học máy và triển khai AI.',
  'a2.t': 'Huy chương Đồng — Cuộc thi Phân tích Dữ liệu D4E83',
  'a2.d': 'Cuộc thi phân tích dữ liệu cấp thành phố tại TP. Hồ Chí Minh.',
  'a3.t': 'Giải Nhất — World Robot Olympiad, Vô địch Quốc gia Việt Nam',
  'a3.d': 'Thiết kế hệ thống robot tự hành dùng thị giác máy tính và điều khiển thuật toán; dẫn dắt đội giành ngôi vô địch quốc gia.',
  'a4.t': 'Giải Core Values — FIRST LEGO League Quốc tế',
  'a4.d': 'Được ghi nhận vì tinh thần đồng đội và sự sáng tạo xuất sắc trong robotics.',

  'p.demo': 'Xem thử ↗', 'p.code': 'Mã nguồn ↗',
  'p1.t': 'BioGenesis — Bộ công cụ tin sinh học',
  'p1.o': 'Độc lập · Zenodo DOI 10.5281/zenodo.18061054',
  'p1.a': 'Bộ công cụ chạy trên trình duyệt để phân tích DNA, RNA và protein, có trực quan hoá phân tử bằng 3Dmol.js và dự đoán vị trí gắn kết bằng AI — phiên bản ứng dụng của nghiên cứu GGNN.',
  'p1.b': 'Vanilla JavaScript + Vite; phần phân tích lõi chạy hoàn toàn phía client, không cần backend.',
  'p2.t': 'Những Con Đường Vô Hình — Nền tảng Lịch sử Việt Nam',
  'p2.o': 'Dự án độc lập · 2024 – nay',
  'p2.a': 'Trang kể chuyện tương tác về di sản giao thông Việt Nam — từ địa đạo Củ Chi và đường Trường Sơn đến metro và cao tốc hôm nay.',
  'p2.b': 'Xây dựng bằng React 19 và TypeScript; tường thuật theo nhịp cuộn, tự điều khiển.',
  'p3.t': 'Manim AI Studio — Chuyển văn bản thành video Toán học',
  'p3.o': 'CLB AI The Noders, PTNK · 2024 – nay',
  'p3.a': 'Quy trình tự động biến một chủ đề thành bài giảng hoàn chỉnh: Gemini viết kịch bản, Manim dựng hoạt hình kiểu 3Blue1Brown, một agent QA tự sửa lỗi mã, rồi TTS + FFmpeg thêm lời thuyết minh.',
  'p3.b': 'Lồng tiếng song ngữ (Anh / Việt); xây dựng để giảm chi phí tạo học liệu dễ tiếp cận.',
  'p4.t': 'flowist. — Ứng dụng PWA lập kế hoạch tuần',
  'p4.o': 'Độc lập · 2025',
  'p4.a': 'Ứng dụng lập kế hoạch tuần tối giản: lịch tương tác, ghi chú hằng ngày, và biểu đồ nhiệt hoạt động 52 tuần kèm phân tích hoàn thành.',
  'p4.b': 'Progressive Web App cài đặt được, tương thích điện thoại, máy tính bảng và desktop.',

  's4.cap': 'Python là nền tảng; chuỗi học trên đồ thị chính là cầu nối từ cụm AI sang cụm tin sinh học. Danh sách đầy đủ ở bên dưới.',
  'k1': 'AI &amp; Học máy', 'k2': 'Tin sinh học',
  'k3': 'Khoa học dữ liệu', 'k4': 'Lập trình &amp; Công cụ',

  'c.exp': 'Kinh nghiệm chuyên môn', 'c.lead': 'Lãnh đạo &amp; Cộng đồng',

  'e1.w': 'T8/2024 – T12/2024', 'e2.w': 'T8/2019 – T6/2024', 'e3.w': '2024 – nay',
  'e4.w': '2024 – 2025', 'e5.w': 'T5/2022 – T5/2024', 'e6.w': '2024',
  'e9.w': '2026 – nay',
  'e9.t': 'Học viện Hàng không Việt Nam',
  'e9.o': 'TP. Hồ Chí Minh · sắp đổi tên thành Học viện Hàng không Vũ trụ Việt Nam',
  'e9.b1': 'Bắt đầu chương trình đại học từ năm 2026.',
  'e9.b2': 'Học viện đang chuyển hướng sang hàng không vũ trụ — thang bậc tiếp theo tự nhiên cho một hướng AI đọc cấu trúc từ phân tử đến vũ trụ.',
  'e7.w': 'T8/2023 – T6/2026', 'e8.w': 'T8/2019 – T5/2023',

  'e1.t': 'Thực tập sinh Phân tích &amp; Kỹ thuật Dữ liệu',
  'e2.t': 'Thành viên đội lập trình',
  'e3.t': 'Đồng sáng lập — The Noders',
  'e4.t': 'Đồng sáng lập — Kinh Thương Huấn Nghiệp Hội',
  'e5.t': 'Giảng viên lập trình Robotics',
  'e6.t': 'Truyền thông khoa học — PiiSE',
  'e7.t': 'Trường Phổ thông Năng khiếu, ĐHQG-HCM (PTNK)',
  'e8.t': 'Trường THCS Colette',

  'e3.o': 'CLB AI đầu tiên tại PTNK',
  'e4.o': 'Tổ chức học sinh, PTNK',
  'e5.o': 'THPT Chuyên Lê Hồng Phong',
  'e6.o': 'Sáng kiến Công bố Khoa học PTNK',
  'e7.o': 'Chuyên ngành: Sinh học (Lớp Chuyên Sinh) · TP. Hồ Chí Minh',
  'e8.o': 'TP. Hồ Chí Minh',

  'e1.b1': '<b>Phân tích dữ liệu —</b> Thực hiện EDA trên tập dữ liệu giáo dục quy mô lớn bằng Python và phương pháp thống kê.',
  'e1.b2': '<b>Kỹ thuật dữ liệu —</b> Xây dựng pipeline ETL cho xử lý dữ liệu và hạ tầng phân tích.',
  'e1.b3': '<b>Ứng dụng học máy —</b> Phân tích dự báo kết quả học tập của học sinh.',
  'e2.b1': 'Lập trình viên chính của <b>dự án UNISWAP (2022)</b> — ứng dụng web full-stack.',
  'e2.b2': 'Thành viên nòng cốt các cuộc thi robotics <b>WRO và FLL</b> (2021–2023).',
  'e3.b1': 'Thành lập CLB AI do học sinh dẫn dắt đầu tiên tại một trong những trường phổ thông hàng đầu Việt Nam.',
  'e3.b2': 'Thiết kế và tổ chức các cuộc thi AI theo mô hình giải quốc gia và quốc tế.',
  'e3.b3': 'Xây dựng cộng đồng cởi mở, nối lý thuyết với thực hành AI.',
  'e4.b1': 'Sáng lập tổ chức học sinh thúc đẩy tinh thần khởi nghiệp và hiểu biết kinh doanh.',
  'e5.b1': 'Thiết kế chương trình dạy robotics và lập trình AI cho học sinh phổ thông.',
  'e6.b1': 'Phản biện kỹ thuật cho các công bố nghiên cứu của học sinh.',
  'e7.b1': '<b>Trọng tâm Sinh học:</b> Di truyền phân tử, Di truyền cổ điển &amp; quần thể, Sinh thái học.',
  'e7.b2': '<b>Tự học về AI:</b> Giải tích, Đại số tuyến tính &amp; Khoa học máy tính.',
  'e7.b3': '<b>Tốt nghiệp tháng 6/2026, loại Xuất sắc — GPA 9,3+/10,0.</b>',
  'e8.b1': '<b>Điểm trung bình 9.0+/10.0</b> — tốt nghiệp loại Xuất sắc.',
  'e8.b2': 'Giải Học sinh Giỏi cấp Quận môn Tin học và Sinh học.',

  'edu.h': 'Học vấn', 'cert.h': 'Chứng chỉ AI &amp; kỹ thuật', 'lang.h': 'Ngôn ngữ',
  'l1': 'Tiếng Việt', 'l2': 'Tiếng Anh', 'l3': 'Tiếng Đức', 'l4': 'Tiếng Pháp',
  'l1v': 'Bản ngữ', 'l2v': 'Thành thạo', 'l3v': 'Cơ bản', 'l4v': 'Cơ bản',

  'cf.name': 'Tên', 'cf.email': 'Email', 'cf.msg': 'Nội dung',
  'cf.send': 'Gửi tin nhắn', 'cf.or': 'hoặc liên hệ trực tiếp',
  'cta.h': 'Cùng kiến tạo <em>tương lai của AI</em> cho khoa học',
  'cta.p': 'Sẵn sàng hợp tác nghiên cứu, nhận cố vấn và đón nhận cơ hội trong lĩnh vực tin sinh học &amp; AI.',

  'f.role': 'Nhà nghiên cứu AI · Tin sinh học · Vũ trụ học · Hàng không vũ trụ',
  'f.copy': '© 2026 — Thành phố Hồ Chí Minh'
};

const META = {
  en: { title: 'Nguyễn Vũ Trọng Nhân — AI Researcher, Bioinformatics & Drug Discovery',
        toggle: 'VI', label: 'Chuyển sang tiếng Việt' },
  vi: { title: 'Nguyễn Vũ Trọng Nhân — Nhà nghiên cứu AI, Tin sinh học & Khám phá thuốc',
        toggle: 'EN', label: 'Switch to English' }
};

export function initI18n(){
  const nodes = [...document.querySelectorAll('[data-i18n]')];
  const EN = new Map(nodes.map(n => [n.dataset.i18n, n.innerHTML]));
  const pills = [...document.querySelectorAll('.langpill [data-lang]')];
  let lang = new URLSearchParams(location.search).get('lang') === 'vi' ? 'vi' : 'en';

  function apply(next){
    lang = next;
    for(const n of nodes){
      const k = n.dataset.i18n;
      const v = next === 'vi' ? VI[k] : EN.get(k);
      if(v != null) n.innerHTML = v;
    }
    document.documentElement.lang = next;
    document.title = META[next].title;
    pills.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === next)));
    const url = new URL(location.href);
    next === 'vi' ? url.searchParams.set('lang', 'vi') : url.searchParams.delete('lang');
    history.replaceState(null, '', url);
    /* text was just replaced wholesale; anything that decorated it (the
       manifesto's per-word spans) re-runs on this */
    document.dispatchEvent(new CustomEvent('i18n:change', { detail: { lang: next } }));
  }

  apply(lang);
  pills.forEach(b => b.addEventListener('click', () => { if(b.dataset.lang !== lang) apply(b.dataset.lang) }));

  /* Report anything the table forgot, so gaps surface during development
     instead of silently rendering English inside a Vietnamese page. */
  const missing = nodes.map(n => n.dataset.i18n).filter(k => !(k in VI));
  if(missing.length) console.warn('[i18n] no Vietnamese for:', [...new Set(missing)]);
}
