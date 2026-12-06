import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Award,
  Newspaper,
  ExternalLink,
  X,
  CheckCircle2,
  Cpu,
  Calendar,
  Building2,
  Sparkles,
  ArrowUpRight,
  GraduationCap,
  Maximize2,
  Minimize2,
} from "lucide-react";

// Medals & Trophy
import awardLogo from "../../assets/award/award.png";
import gold1 from "../../assets/award/gold1.png";
import silver1 from "../../assets/award/silver1.png";
import bronze1 from "../../assets/award/bronze1.png";

// SIHUB Innovation Quest 2025 Evidence Photos
import sihubCert from "../../assets/award/sihub-cert.jpg";
import sihubNhanGiai from "../../assets/award/sihub-nhan-giai.jpg";
import sihubNhanGiai2 from "../../assets/award/sihub-nhan-giai2.jpg";
import sihubPitching from "../../assets/award/sihub-pitching.jpg";
import sihubTruyenThong from "../../assets/award/sihub-truyen-thong.jpg";
import sihubWise2025 from "../../assets/award/sihub-truyenthong-wisehcm2025.jpg";

// FIP Youth Startup 2025 Evidence Photos
import fipCert from "../../assets/award/fip-cert.jpg";
import fipPitching from "../../assets/award/fip-pitching.jpg";
import fipTruyenThong from "../../assets/award/fip-truyenthong.jpg";

// TechYouth Builder Challenge 2025 Evidence Photo
import techyouthImg from "../../assets/award/techyouth.png";
import SectionHeaderHUD from "./SectionHeaderHUD";

import "./AwardsPressSection.css";

interface GalleryPhoto {
  src: string;
  caption: string;
  tag: "Bằng khen / Chứng nhận" | "Lễ trao giải" | "Pitching" | "Truyền thông sự kiện";
  rotateCCW?: boolean;
}

interface PressArticleData {
  id: string;
  rankBadge: string;
  grantHighlight?: string;
  rarity: "gold" | "silver" | "bronze" | "fptu";
  medalImg?: string;
  organizer: string;
  date: string;
  cardHeadline: string;
  cardExcerpt: string;
  articleTitle: string;
  articleLead: string;
  sections: {
    heading: string;
    paragraphs?: string[];
    bullets?: string[];
  }[];
  closingQuote: string;
  sourceUrl: string;
  sourceLabel: string;
  coverPhoto: GalleryPhoto;
  gallery: GalleryPhoto[];
}

const AWARD_ARTICLES: PressArticleData[] = [
  {
    id: "sihub-innovation-quest-2025",
    rankBadge: "GIẢI ƯƠM TẠO",
    grantHighlight: "Sở Khoa học & Công nghệ TP.HCM • SIHUB",
    rarity: "gold",
    medalImg: gold1,
    organizer: "Sở KH&CN TP.HCM & Trung tâm Khởi nghiệp Sáng tạo TP.HCM (SIHUB)",
    date: "06/11/2025 • WISE HCMC+ 2025",
    cardHeadline:
      "[INNOVATION QUEST 2025] SkillVerse – Giải Ươm Tạo 100 Triệu Đồng Từ Sở Khoa Học & Công Nghệ TP.HCM",
    cardExcerpt:
      "Được Sở Khoa học & Công nghệ TP.HCM và SIHUB cấp chứng nhận (QĐ 213/QĐ-KNST) và tuyển chọn vào giai đoạn ươm tạo chính thức trị giá 100 triệu đồng nhờ mô hình AI “Học – Luyện – Làm” đột phá.",
    articleTitle:
      "[INNOVATION QUEST 2025] SKILLVERSE – NỀN TẢNG AI ĐỊNH HƯỚNG & PHÁT TRIỂN NGHỀ NGHIỆP CHO THẾ HỆ TRẺ",
    articleLead:
      "Trong khuôn khổ chương trình tuyển chọn Innovation Quest 2025, Skillverse đã trở thành một trong những dự án nổi bật và thu hút sự quan tâm lớn nhất từ sinh viên, giảng viên và cộng đồng khởi nghiệp. Dự án ghi dấu nhờ cách tiếp cận mới mẻ trong việc tối ưu hóa hành trình “học – luyện – làm” dành cho người trẻ, mở ra những giải pháp thiết thực để nâng cao kỹ năng và khả năng cạnh tranh của thế hệ lao động tương lai.",
    sections: [
      {
        heading: "Skillverse là gì?",
        paragraphs: [
          "Skillverse là một hệ sinh thái AI toàn diện hỗ trợ người trẻ trên toàn bộ hành trình phát triển nghề nghiệp — từ khám phá bản thân, định hướng ngành nghề, rèn luyện kỹ năng cho đến xây dựng portfolio và tiếp cận cơ hội việc làm thực tế. Nền tảng tập trung tạo ra một không gian học – luyện – làm liền mạch, nơi mọi bước tiến của người dùng đều được cá nhân hóa bằng công nghệ AI.",
        ],
      },
      {
        heading: "Khám phá bản thân & định hướng nghề nghiệp",
        paragraphs: [
          "Skillverse giúp người dùng bắt đầu bằng việc khám phá sở thích, năng lực và hơn 45 lựa chọn nghề nghiệp thuộc 12 lĩnh vực khác nhau. Dựa trên dữ liệu hành vi và mục tiêu cá nhân, hệ thống sẽ đề xuất một lộ trình học tập riêng biệt, phù hợp với từng người.",
        ],
      },
      {
        heading: "Tư vấn chuyên sâu cùng Career Counseling System",
        paragraphs: [
          "Career Counseling System – hệ thống tư vấn nghề nghiệp bằng AI, nơi người dùng tương tác với “AI Specialist” như đang làm việc trực tiếp với một cố vấn nghề nghiệp chuyên nghiệp.",
        ],
      },
      {
        heading: "Mothership – Trung tâm vận hành hành trình học tập",
        paragraphs: [
          "Trong suốt hành trình, người dùng được dẫn dắt bởi Mothership, bảng điều khiển trung tâm quản lý tiến trình học tập. AI theo dõi mục tiêu, đánh giá khả năng hoàn thành nhiệm vụ và đưa ra gợi ý phù hợp theo từng giai đoạn. Thiết kế mang phong cách sci-fi tạo cảm giác như đang điều khiển một hệ thống chiến lược trong không gian, tăng sự nhập vai và thúc đẩy động lực phát triển.",
          "Song hành với đó là Meowl, trợ lý học tập AI hoạt động 24/7, cung cấp câu trả lời, gợi ý và hỗ trợ khi người dùng gặp khó khăn. Không gian học tập của Skillverse được gamify hóa thông qua Galaxy Map, nơi mỗi kỹ năng, khóa học hay nhiệm vụ đều được thể hiện dưới dạng hành tinh hoặc điểm mốc, biến việc học thành một hành trình khám phá thực thụ.",
        ],
      },
      {
        heading:
          "🎯 Tháo Gỡ Những Rào Cản Lớn Nhất Trong Hành Trình Định Hướng Nghề Nghiệp Của Sinh Viên Việt Nam",
        bullets: [
          "Thiếu định hướng nghề nghiệp rõ ràng",
          "Thiếu kỹ năng thực tế và kinh nghiệm dự án",
          "Khó tiếp cận mentor, chuyên gia trong ngành",
          "Kiến thức phân mảnh – học nhiều nhưng không biết bắt đầu từ đâu",
          "Thiếu động lực khi học online",
          "Không có portfolio để chứng minh năng lực với doanh nghiệp",
        ],
      },
      {
        heading:
          "🏆 Chứng Nhận & Gói Ươm Tạo 100 Triệu Đồng Từ Sở KH&CN TP.HCM và SIHUB",
        paragraphs: [
          "Dự án đã được Sở Khoa học & Công nghệ TP.HCM và Trung tâm Khởi nghiệp sáng tạo Thành phố Hồ Chí Minh (SIHUB) chứng nhận, đồng thời tuyển chọn vào giai đoạn ươm tạo của chương trình Innovation Quest 2025 với gói hỗ trợ ươm tạo trị giá 100 triệu đồng. Đây là dấu mốc quan trọng khẳng định tính thực tiễn, khả năng ứng dụng cũng như tiềm năng phát triển của Skillverse.",
        ],
      },
    ],
    closingQuote:
      "Với triết lý “Học đúng – luyện thật – làm được”, Skillverse hướng đến trở thành nền tảng tiên phong trong việc ứng dụng AI vào đào tạo kỹ năng và định hướng nghề nghiệp cho thế hệ trẻ.",
    sourceUrl: "https://www.facebook.com/share/p/1CUAbmSyZC/",
    sourceLabel: "Xem bài báo gốc từ SIHUB / Innovation Quest",
    coverPhoto: {
      src: sihubNhanGiai2,
      caption:
        "Đại diện dự án SkillVerse nhận Chứng nhận tuyển chọn ươm tạo Innovation Quest 2025 trên sân khấu WISE HCMC+ 2025",
      tag: "Lễ trao giải",
    },
    gallery: [
      {
        src: sihubCert,
        caption:
          "Chứng nhận Quyết định số 213/QĐ-KNST do Sở Khoa học & Công nghệ TP.HCM và SIHUB cấp ngày 06/11/2025",
        tag: "Bằng khen / Chứng nhận",
      },
      {
        src: sihubNhanGiai2,
        caption:
          "Lễ trao chứng nhận dự án được tuyển chọn vào chương trình Innovation Quest 2025 tại sự kiện WISE HCMC+ 2025",
        tag: "Lễ trao giải",
      },
      {
        src: sihubPitching,
        caption:
          "Trưởng nhóm Trần Xuân Trường thuyết trình Market Test Ready MVP & Pitch Deck tại Vòng Tranh Đấu",
        tag: "Pitching",
      },
      {
        src: sihubNhanGiai,
        caption:
          "Toàn cảnh Lễ vinh danh các dự án đổi mới sáng tạo, khởi nghiệp sáng tạo tiêu biểu TP.HCM năm 2025",
        tag: "Lễ trao giải",
      },
      {
        src: sihubTruyenThong,
        caption:
          "Gian hàng triển lãm Q17 – SkillVerse/InnoVibe cùng Bằng chứng nhận tại Tuần lễ Đổi mới Sáng tạo WISE HCMC+ 2025",
        tag: "Truyền thông sự kiện",
      },
      {
        src: sihubWise2025,
        caption:
          "Khách tham quan và chuyên gia trải nghiệm trực tiếp hệ sinh thái AI SkillVerse tại gian hàng sự kiện",
        tag: "Truyền thông sự kiện",
      },
    ],
  },
  {
    id: "fip-top25-2025",
    rankBadge: "TOP 25 DỰ ÁN XUẤT SẮC",
    grantHighlight: "FIP Youth Startup 2025 • FPT University",
    rarity: "silver",
    medalImg: silver1,
    organizer: "FPT Innovation Path (FIP) & Khoa Quản trị Kinh doanh – Đại học FPT",
    date: "23/11/2025 • FPT University",
    cardHeadline:
      "[FIP YOUTH STARTUP 2025] SkillVerse (InnoVibe) Xuất Sắc Ghi Danh Top 25 Dự Án Khởi Nghiệp Sáng Tạo Toàn Quốc",
    cardExcerpt:
      "Vượt qua hàng chục đội thi khởi nghiệp từ các cơ sở FPT toàn quốc, đội ngũ InnoVibe với nền tảng SkillVerse chinh phục hội đồng giám khảo nhờ tính thực tiễn và khả năng nhân rộng trong cộng đồng sinh viên.",
    articleTitle:
      "[FIP YOUTH STARTUP 2025] SKILLVERSE GHI DẤU ẤN TRONG TOP 25 DỰ ÁN KHỞI NGHIỆP TRẺ TIÊU BIỂU",
    articleLead:
      "Tại đấu trường khởi nghiệp học thuật FIP Youth Startup 2025 (FPT Innovation Path), nhóm InnoVibe với sản phẩm SkillVerse – nền tảng học tập AI kết nối trực tiếp giáo dục và cơ hội việc làm – đã xuất sắc vượt qua hơn 65 dự án tranh tài để bước vào Top 25 chung cuộc.",
    sections: [
      {
        heading: "Chinh phục hội đồng chuyên môn bằng sản phẩm thực chạy (Live MVP)",
        paragraphs: [
          "Trong phiên bảo vệ Pitch Deck trực tiếp trước hội đồng giám khảo gồm các giảng viên khởi nghiệp và chuyên gia doanh nghiệp, SkillVerse đã trình diễn trọn vẹn luồng trải nghiệm người dùng thực tế trên tên miền skillverse.vn: từ định hướng lộ trình bằng AI đến xây dựng hồ sơ năng lực số.",
        ],
      },
      {
        heading: "Giải bài toán sát sườn của sinh viên Đại học",
        bullets: [
          "Cá nhân hóa lộ trình học kỹ năng dựa trên mục tiêu nghề nghiệp thay vì học dàn trải.",
          "Kết nối sinh viên với đội ngũ Mentor có kinh nghiệm thực chiến để rèn luyện qua dự án.",
          "Tự động hóa Portfolio & CV giúp sinh viên tự tin ứng tuyển thực tập và việc làm ngay từ giảng đường.",
        ],
      },
      {
        heading: "Lan tỏa mạnh mẽ tại các sự kiện triển lãm công nghệ sinh viên",
        paragraphs: [
          "Bên cạnh phần thi thuyết trình gọi vốn, gian hàng trưng bày của SkillVerse tại khuôn viên Đại học FPT đã thu hút đông đảo sinh viên quét mã QR trải nghiệm thử AI Roadmap và đóng góp phản hồi cải tiến sản phẩm.",
        ],
      },
    ],
    closingQuote:
      "Giải thưởng Top 25 FIP Youth Startup 2025 là bước đệm vững chắc khẳng định sức hút của SkillVerse ngay tại môi trường đại học năng động.",
    sourceUrl: "https://www.facebook.com/share/p/1Hv9ryfYHT/",
    sourceLabel: "Xem bài vinh danh gốc từ FIP 2025",
    coverPhoto: {
      src: fipPitching,
      caption:
        "Phần thuyết trình Pitch Deck dự án SkillVerse – Learn. Grow. Earn. trước hội đồng giám khảo FIP 2025",
      tag: "Pitching",
    },
    gallery: [
      {
        src: fipCert,
        caption:
          "Certificate of Recognition vinh danh InnoVibe (SkillVerse) đạt Top 25 tại cuộc thi FIP Youth Startup 2025 (23/11/2025)",
        tag: "Bằng khen / Chứng nhận",
        rotateCCW: true,
      },
      {
        src: fipPitching,
        caption:
          "Đại diện nhóm trình bày kiến trúc sản phẩm và mô hình kinh doanh SkillVerse tại hội trường",
        tag: "Pitching",
      },
      {
        src: fipTruyenThong,
        caption:
          "Bàn truyền thông & trải nghiệm trực tiếp nền tảng https://skillverse.vn tại khuôn viên Đại học FPT",
        tag: "Truyền thông sự kiện",
      },
    ],
  },
  {
    id: "techyouth-builder-2025",
    rankBadge: "TOP 11 TOÀN QUỐC",
    grantHighlight: "TechYouth Builder Challenge 2025 • 600+ Dự án",
    rarity: "bronze",
    medalImg: bronze1,
    organizer: "TechYouth Builder Challenge 2025 – Track 1 Top Submissions",
    date: "Năm 2025 • Cuộc thi AI & EdTech Toàn Quốc",
    cardHeadline:
      "[TECHYOUTH BUILDER CHALLENGE 2025] Vượt 600+ Đội Thi Toàn Quốc, SkillVerse Vào Top 11 Track 1 Top Submissions",
    cardExcerpt:
      "SkillVerse được hội đồng công nghệ đánh giá là một trong những giải pháp AI EdTech xuất sắc nhất giúp thu hẹp khoảng cách từ giảng đường đến thị trường lao động.",
    articleTitle:
      "[TECHYOUTH BUILDER CHALLENGE 2025] SKILLVERSE TỎA SÁNG TRONG TOP 11 DỰ ÁN CÔNG NGHỆ ĐỘT PHÁ TOÀN QUỐC",
    articleLead:
      "Vượt qua hơn 600 đội thi và sản phẩm công nghệ gửi về từ khắp cả nước, SkillVerse chính thức góp mặt trong bảng vàng Track 1 Top Submissions (Top 11) của chương trình TechYouth Builder Challenge 2025 – sân chơi tìm kiếm các nhà kiến tạo sản phẩm AI thực chiến dành cho thế hệ trẻ.",
    sections: [
      {
        heading: "Cầu nối thông minh từ Học tập đến Thu nhập thực tế (Learning to Earning)",
        paragraphs: [
          "Trên bảng vinh danh chính thức của TechYouth Builder Challenge, SkillVerse được giới thiệu nổi bật với định vị: Nền tảng ứng dụng AI giúp sinh viên xóa bỏ khoảng cách giữa việc học và đi làm thông qua lộ trình kỹ năng cá nhân hóa, khóa học Micro-learning gắn liền dự án thực tế và ví kỹ năng số Skill Wallet.",
        ],
      },
      {
        heading: "Điểm nhấn công nghệ thuyết phục ban giám khảo",
        bullets: [
          "Kiến trúc tích hợp đa tác tử AI: Tư vấn hướng nghiệp, sinh lộ trình động và chấm bài tự động.",
          "Giao diện người dùng trực quan cùng linh vật AI Meowl thân thiện, giữ chân người học bền bỉ.",
          "Kết nối liền mạch giữa rèn luyện kỹ năng, xác thực năng lực bởi Mentor và thị trường công việc ngắn hạn.",
        ],
      },
    ],
    closingQuote:
      "Thành tích Top 11/600+ tại TechYouth Builder Challenge 2025 là minh chứng rõ nét cho năng lực phát triển sản phẩm công nghệ chuẩn quốc tế của đội ngũ kỹ sư trẻ SkillVerse.",
    sourceUrl: "https://www.facebook.com/share/p/1A2CWUmnC5/",
    sourceLabel: "Xem bài công bố trên TechYouth Builder Challenge",
    coverPhoto: {
      src: techyouthImg,
      caption:
        "Bảng vinh danh chính thức Track 1 Top Submissions – TechYouth Builder Challenge 2025 gọi tên SkillVerse",
      tag: "Bằng khen / Chứng nhận",
    },
    gallery: [
      {
        src: techyouthImg,
        caption:
          "SkillVerse góp mặt trong danh sách Track 1 Top Submissions cùng các sản phẩm AI tiêu biểu toàn quốc",
        tag: "Bằng khen / Chứng nhận",
      },
    ],
  },
];

const FPTU_PRESS_ARTICLE: PressArticleData = {
  id: "fptu-official-news",
  rankBadge: "BÁO CHÍ ĐẠI HỌC FPT ĐƯA TIN",
  grantHighlight: "daihoc.fpt.edu.vn • Tin tức tiêu biểu",
  rarity: "fptu",
  organizer: "Cổng thông tin chính thức Trường Đại học FPT (FPT University)",
  date: "Chuyên mục Tin tức chung • Đại học FPT",
  cardHeadline:
    "Sinh viên FPTU ứng dụng AI cá nhân hóa hành trình học tập và phát triển kỹ năng cùng SkillVerse",
  cardExcerpt:
    "Bài viết chuyên sâu từ Trường Đại học FPT ghi nhận hành trình nhóm sinh viên K18 Kỹ thuật phần mềm xây dựng hệ sinh thái AI SkillVerse từ giảng đường khởi nghiệp đến Giải ươm tạo cấp Thành phố.",
  articleTitle:
    "SINH VIÊN FPTU ỨNG DỤNG AI CÁ NHÂN HÓA HÀNH TRÌNH HỌC TẬP VÀ PHÁT TRIỂN KỸ NĂNG",
  articleLead:
    "Xuất phát từ trăn trở nhiều bạn trẻ học trực tuyến nhưng dễ bỏ cuộc vì thiếu lộ trình rõ ràng và không biết học xong làm được gì, nhóm sinh viên chuyên ngành Kỹ thuật phần mềm khóa K18 Trường Đại học FPT cơ sở TP.HCM đã phát triển SkillVerse – hệ sinh thái ứng dụng trí tuệ nhân tạo cá nhân hóa toàn diện việc học và phát triển nghề nghiệp.",
  sections: [
    {
      heading: "Lời giải cho bài toán “học nhiều nhưng vẫn mông lung”",
      paragraphs: [
        "Thay vì cung cấp hàng loạt khóa học rời rạc như các nền tảng truyền thống, SkillVerse đóng vai trò như một người dẫn đường thông minh: đánh giá điểm xuất phát của từng cá nhân, vạch rõ cần học kỹ năng nào, học đến mức độ nào và áp dụng vào vị trí công việc cụ thể ra sao.",
      ],
    },
    {
      heading: "Đội ngũ sinh viên FPTU đứng sau kiến trúc công nghệ thực chiến",
      bullets: [
        "Trần Xuân Trường (Team Lead): Định hình ý tưởng tổng thể, thiết kế kiến trúc hệ thống và lõi AI.",
        "Trần Phạm Bách Cát: Thiết kế ngôn ngữ giao diện vũ trụ (Sci-Fi UI/UX) và trải nghiệm tương tác.",
        "Trần Quang Duy: Phát triển ứng dụng di động đa nền tảng đồng bộ trải nghiệm học tập.",
        "Nguyễn Hoàng Phụng: Xây dựng hệ thống bảo mật, AI Roadmap, Career Chat, AI chấm bài và quản lý khóa học/việc làm.",
      ],
    },
    {
      heading: "Từ đồ án khởi nghiệp đến Giải ươm tạo uy tín tại TP.HCM",
      paragraphs: [
        "Không dừng lại ở ý tưởng trên trang giấy, dự án đã hoàn thiện sản phẩm thực tế, liên tiếp chinh phục hội đồng chuyên môn tại Innovation Quest 2025 (SIHUB – Sở KH&CN TP.HCM), Top 25 FIP và TechYouth Builder Challenge, thể hiện tinh thần “Học thật – Làm thật” của sinh viên Đại học FPT.",
      ],
    },
  ],
  closingQuote:
    "Đọc toàn bộ bài phỏng vấn chính thức trên trang thông tin Trường Đại học FPT để khám phá câu chuyện hậu trường phát triển SkillVerse.",
  sourceUrl:
    "https://daihoc.fpt.edu.vn/tin-tuc-chung-2/sinh-vien-fptu-ung-dung-ai-ca-nhan-hoa-hanh-trinh-hoc-tap-va-phat-trien-ky-nang/",
  sourceLabel: "Đọc bài viết trên trang chủ Đại học FPT",
  coverPhoto: {
    src: fipTruyenThong,
    caption:
      "Đội ngũ phát triển giới thiệu nền tảng SkillVerse mang dấu ấn sáng tạo của sinh viên Trường Đại học FPT",
    tag: "Truyền thông sự kiện",
  },
  gallery: [
    {
      src: fipTruyenThong,
      caption:
        "Không gian trưng bày dự án SkillVerse tại Trường Đại học FPT cùng chứng nhận ươm tạo từ Sở KH&CN TP.HCM",
      tag: "Truyền thông sự kiện",
    },
    {
      src: sihubNhanGiai2,
      caption:
        "Nhóm tác giả nhận chứng nhận tuyển chọn ươm tạo tại sự kiện WISE HCMC+ 2025",
      tag: "Lễ trao giải",
    },
    {
      src: sihubPitching,
      caption:
        "Trình bày sản phẩm thực tế trước hội đồng giám khảo chuyên môn",
      tag: "Pitching",
    },
  ],
};

const ALL_PRESS_ITEMS: PressArticleData[] = [
  ...AWARD_ARTICLES,
  FPTU_PRESS_ARTICLE,
];

const AwardsPressSection: React.FC = () => {
  const [activeArticleId, setActiveArticleId] = useState<string | null>(null);
  const [activePhotoIdx, setActivePhotoIdx] = useState<number>(0);
  const [isPressWide, setIsPressWide] = useState<boolean>(false);

  const selectedArticle =
    ALL_PRESS_ITEMS.find((item) => item.id === activeArticleId) || null;

  useEffect(() => {
    setActivePhotoIdx(0);
  }, [activeArticleId]);

  useEffect(() => {
    if (!activeArticleId) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveArticleId(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleEsc);
    };
  }, [activeArticleId]);

  const currentPhoto =
    selectedArticle?.gallery[activePhotoIdx] || selectedArticle?.coverPhoto;

  return (
    <section
      className="awards-section sv-awards-press-section"
      id="thanh-tich-giai-thuong"
      aria-labelledby="awards-press-heading"
    >
      <div className="awards-stars-bg" aria-hidden="true" />

      <div className="section-container">
        {/* Section Header HUD - Crisp & Clean with award.png */}
        <SectionHeaderHUD
          id="awards-press-heading"
          indexLabel="03"
          eyebrow="GIẢI THƯỞNG & BÁO CHÍ CHÍNH THỐNG"
          titlePrefix="Thành Tích &"
          titleHighlight="Giải Thưởng"
          imageIconSrc={awardLogo}
          imageIconAlt="Biểu tượng Giải Thưởng SkillVerse"
          imageFrameless={true}
        />

        {/* 3 Main Award Press Cards on Landing */}
        <div className="sv-press-awards-grid">
          {AWARD_ARTICLES.map((item, idx) => (
            <article
              key={item.id}
              className={`sv-press-award-card rarity-${item.rarity} ${idx === 0 ? "is-featured" : ""}`}
              onClick={() => setActiveArticleId(item.id)}
              role="button"
              tabIndex={0}
              aria-label={`Đọc bài báo chi tiết: ${item.cardHeadline}`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActiveArticleId(item.id);
                }
              }}
            >
              {/* Editorial Cover Image */}
              <div className="sv-press-card-media">
                <img
                  src={item.coverPhoto.src}
                  alt={item.coverPhoto.caption}
                  className="sv-press-card-img"
                  loading="lazy"
                />
                <div className="sv-press-card-overlay" />

                <div className="sv-press-top-badges">
                  <span className="sv-press-rank-chip">
                    <Award size={13} />
                    {item.rankBadge}
                  </span>
                </div>

                {item.medalImg && (
                  <img
                    src={item.medalImg}
                    alt={item.rankBadge}
                    className="sv-press-floating-medal"
                    loading="lazy"
                  />
                )}
              </div>

              {/* Editorial Card Body */}
              <div className="sv-press-card-body">
                <div className="sv-press-meta-line">
                  <span>{item.grantHighlight}</span>
                </div>

                <h3 className="sv-press-card-title">{item.cardHeadline}</h3>
                <p className="sv-press-card-excerpt">{item.cardExcerpt}</p>

                {/* Thumbnail Strip Preview */}
                <div className="sv-press-mini-thumbs" aria-hidden="true">
                  {item.gallery.slice(0, 4).map((g, gIdx) => (
                    <div
                      key={gIdx}
                      className={`sv-mini-thumb-box ${g.rotateCCW ? "rotate-ccw" : ""}`}
                    >
                      <img src={g.src} alt="" loading="lazy" />
                    </div>
                  ))}
                </div>

                <div className="sv-press-card-footer">
                  <span className="sv-read-article-cta">
                    <Newspaper size={15} />
                    <span>Xem bài báo &amp; bằng khen chi tiết</span>
                  </span>
                  <ArrowUpRight size={18} className="sv-press-arrow" />
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Official FPT University Press Feature Banner */}
        <article
          className="sv-fptu-press-spotlight"
          onClick={() => setActiveArticleId(FPTU_PRESS_ARTICLE.id)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setActiveArticleId(FPTU_PRESS_ARTICLE.id);
            }
          }}
        >
          <div className="sv-fptu-press-thumb">
            <img
              src={FPTU_PRESS_ARTICLE.coverPhoto.src}
              alt={FPTU_PRESS_ARTICLE.cardHeadline}
              loading="lazy"
            />
            <span className="sv-fptu-tag">
              <GraduationCap size={14} /> TRƯỜNG ĐẠI HỌC FPT ĐƯA TIN
            </span>
          </div>

          <div className="sv-fptu-press-info">
            <div className="sv-fptu-source-row">
              <span>CHUYÊN MỤC TIN TỨC – DAIHOC.FPT.EDU.VN</span>
            </div>
            <h3>{FPTU_PRESS_ARTICLE.cardHeadline}</h3>
            <p>{FPTU_PRESS_ARTICLE.cardExcerpt}</p>
            <div className="sv-fptu-actions">
              <span className="sv-fptu-read-modal">
                <Newspaper size={15} /> Xem tóm tắt &amp; hình ảnh
              </span>
              <a
                href={FPTU_PRESS_ARTICLE.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="sv-fptu-direct-link"
                onClick={(e) => e.stopPropagation()}
              >
                <span>Mở bài gốc trên Đại học FPT</span>
                <ExternalLink size={14} />
              </a>
            </div>
          </div>
        </article>

        {/* System Diagnostics: Impact Analysis (Right behind Awards as requested) */}
        <div className="home-v2-hud-container sv-diagnostics-upgraded">
          <div className="home-v2-hud-box">
            <div className="home-v2-scanline" aria-hidden="true" />
            <div className="home-v2-hud-content">
              <div className="home-v2-hud-header">
                <Cpu size={24} />
                <h3 className="home-v2-hud-title">
                  System Diagnostics: Impact &amp; Credibility Analysis
                </h3>
              </div>
              <ul className="home-v2-hud-list">
                <li className="home-v2-hud-item">
                  Được Sở Khoa học &amp; Công nghệ TP.HCM và SIHUB chứng nhận,
                  cấp gói ươm tạo 100 triệu đồng tại chương trình Innovation
                  Quest 2025 (Quyết định 213/QĐ-KNST).
                </li>
                <li className="home-v2-hud-item">
                  Khẳng định năng lực công nghệ qua Top 11/600+ dự án TechYouth
                  Builder Challenge 2025 và Top 25 FIP Youth Startup 2025 toàn
                  quốc.
                </li>
                <li className="home-v2-hud-item">
                  Bảo chứng bởi mạng lưới chuyên gia, cố vấn khởi nghiệp từ
                  SIHUB, doanh nghiệp đối tác và giảng viên Trường Đại học FPT.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Press Article Reader Modal */}
      {selectedArticle &&
        createPortal(
          <div
            className="sv-press-modal-backdrop"
            onClick={() => setActiveArticleId(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sv-press-modal-title"
          >
            <div
              className={`sv-press-modal-container ${isPressWide ? "is-wide" : ""}`}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Top Modal Header + Switcher */}
              <div className="sv-press-modal-topbar">
                <div className="sv-press-modal-tabs">
                  {ALL_PRESS_ITEMS.map((art) => (
                    <button
                      key={art.id}
                      type="button"
                      className={`sv-press-tab-btn ${art.id === selectedArticle.id ? "active" : ""}`}
                      onClick={() => setActiveArticleId(art.id)}
                    >
                      {art.rankBadge}
                    </button>
                  ))}
                </div>
                <div className="sv-press-modal-controls">
                  <button
                    type="button"
                    className="sv-press-expand-btn"
                    onClick={() => setIsPressWide((w) => !w)}
                    title={isPressWide ? "Thu gọn chiều ngang" : "Mở rộng chiều ngang"}
                  >
                    {isPressWide ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                    <span>{isPressWide ? "Thu gọn" : "Mở rộng ngang"}</span>
                  </button>
                  <button
                    type="button"
                    className="sv-press-modal-close"
                    onClick={() => setActiveArticleId(null)}
                    aria-label="Đóng bài báo"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* Scrollable Editorial Article Content */}
              <div className="sv-press-modal-scroll">
                <div className="sv-press-article-meta">
                  <span className="sv-press-modal-badge">
                    <Sparkles size={13} /> {selectedArticle.rankBadge}
                  </span>
                  <span className="sv-press-meta-item">
                    <Building2 size={14} /> {selectedArticle.organizer}
                  </span>
                  <span className="sv-press-meta-item">
                    <Calendar size={14} /> {selectedArticle.date}
                  </span>
                </div>

                <h2 id="sv-press-modal-title" className="sv-press-article-h2">
                  {selectedArticle.articleTitle}
                </h2>

                {/* Evidence Gallery Viewer (Certificates, Pitching, Event Media) */}
                {currentPhoto && (
                  <div className="sv-press-gallery-stage">
                    <div
                      className={`sv-press-main-photo-frame ${currentPhoto.rotateCCW ? "is-rotated-cert" : ""}`}
                    >
                      <img
                        src={currentPhoto.src}
                        alt={currentPhoto.caption}
                        className="sv-press-main-photo"
                      />
                      <span className="sv-photo-category-tag">
                        {currentPhoto.tag}
                      </span>
                    </div>
                    <p className="sv-press-photo-caption">
                      {currentPhoto.caption}
                    </p>

                    {selectedArticle.gallery.length > 1 && (
                      <div className="sv-press-gallery-thumbs">
                        {selectedArticle.gallery.map((photo, pIdx) => (
                          <button
                            key={pIdx}
                            type="button"
                            className={`sv-gallery-thumb-btn ${activePhotoIdx === pIdx ? "active" : ""} ${photo.rotateCCW ? "rotate-ccw" : ""}`}
                            onClick={() => setActivePhotoIdx(pIdx)}
                          >
                            <img src={photo.src} alt={photo.caption} />
                            <span>{photo.tag}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Editorial Body */}
                <div className="sv-press-article-prose">
                  <p className="sv-press-lead-paragraph">
                    {selectedArticle.articleLead}
                  </p>

                  {selectedArticle.sections.map((sec, sIdx) => (
                    <div key={sIdx} className="sv-press-prose-section">
                      <h3>{sec.heading}</h3>
                      {sec.paragraphs?.map((p, pIdx) => (
                        <p key={pIdx}>{p}</p>
                      ))}
                      {sec.bullets && (
                        <ul className="sv-press-bullet-list">
                          {sec.bullets.map((b, bIdx) => (
                            <li key={bIdx}>
                              <CheckCircle2 size={16} />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}

                  <blockquote className="sv-press-closing-quote">
                    {selectedArticle.closingQuote}
                  </blockquote>
                </div>
              </div>

              {/* Modal Bottom Action Bar */}
              <div className="sv-press-modal-footer">
                <button
                  type="button"
                  className="sv-press-close-secondary"
                  onClick={() => setActiveArticleId(null)}
                >
                  Đóng cửa sổ
                </button>
                <a
                  href={selectedArticle.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sv-press-source-btn"
                >
                  <span>{selectedArticle.sourceLabel}</span>
                  <ExternalLink size={16} />
                </a>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
};

export default AwardsPressSection;
