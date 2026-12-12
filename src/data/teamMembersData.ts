import tranXuanTruongPortrait from "../assets/member/tran-xuan-truong.png";
import tranXuanTruongNoBg from "../assets/member/tran-xuan-truong-no-bg.png";
import nguyenHoangPhungPortrait from "../assets/member/nguyen-hoang-phung.png";
import nguyenHoangPhungNoBg from "../assets/member/nguyen-hoang-phung-no-bg.png";
import nguyenNgocMinhKhoaPortrait from "../assets/member/nguyen-ngoc-minh-khoa.png";
import nguyenNgocMinhKhoaNoBg from "../assets/member/nguyen-ngoc-minh-khoa-no-bg.png";
import phamKhanhLinhPortrait from "../assets/member/pham-khanh-linh.png";
import phamKhanhLinhNoBg from "../assets/member/pham-khanh-linh-no-bg.png";

import skillverseLogo from "../assets/brand/skillverse.png";
import fptUniversityLogo from "../assets/member/logo/fpt-university.webp";
import fptSoftwareLogo from "../assets/member/logo/fpt-software.png";
import gaiaLogo from "../assets/member/logo/gaia.png";
import huflitLogo from "../assets/member/logo/huflit.png";
import tdtuLogo from "../assets/member/logo/tdtu.png";

export interface AffiliationLogo {
  name: string;
  src: string;
  darkBg?: boolean;
}

export interface TeamExperienceItem {
  period: string;
  role: string;
  organization: string;
  location?: string;
  orgLogo?: string;
  orgLogoDarkBg?: boolean;
  highlights: string[];
  tags?: string[];
}

export interface TeamMemberProfile {
  slug: string;
  name: string;
  initials: string;
  tier: "founder" | "core";
  badge: string;
  roleTitle: string;
  shortRole: string;
  education: string;
  educationLogo?: string;
  affiliationLogos?: AffiliationLogo[];
  location: string;
  statement: string;
  cardSummary: string;
  hasFullPortfolio: boolean;
  accentColor: string;
  portraitImage?: string;
  cutoutImage?: string;
  metrics: {
    value: string;
    label: string;
  }[];
  storyTitle: string;
  storyParagraphs: string[];
  experiences: TeamExperienceItem[];
  techGroups: {
    category: string;
    items: string[];
  }[];
  achievements: string[];
  links: {
    portfolio?: string;
    github?: string;
    linkedin?: string;
    email?: string;
  };
}

export const TEAM_MEMBERS: TeamMemberProfile[] = [
  {
    slug: "tran-xuan-truong",
    name: "Trần Xuân Trường",
    initials: "XT",
    tier: "founder",
    badge: "FOUNDER • PROJECT & ENGINEERING LEAD",
    roleTitle: "Founder & Trưởng nhóm phát triển phần mềm",
    shortRole: "Founder • Quản lý dự án & Kỹ sư Phần mềm",
    education: "Cử nhân Kỹ thuật Phần mềm – Trường Đại học FPT TP.HCM",
    educationLogo: fptUniversityLogo,
    affiliationLogos: [
      { name: "SkillVerse", src: skillverseLogo, darkBg: true },
      { name: "FPT Software", src: fptSoftwareLogo },
      { name: "GAIA Education", src: gaiaLogo },
      { name: "FPT University", src: fptUniversityLogo },
    ],
    location: "TP. Hồ Chí Minh, Việt Nam",
    statement:
      "Kiến tạo các sản phẩm web mở rộng linh hoạt từ ý tưởng đến vận hành thực tế, đưa AI vào giáo dục theo hướng thực chiến.",
    cardSummary:
      "Quản lý toàn bộ dự án, lên kế hoạch sản phẩm và dẫn dắt phát triển phần mềm SkillVerse. Từng là Frontend Developer 6 tháng tại FPT Software & Giáo viên AI, Công dân số tại GAIA Education.",
    hasFullPortfolio: true,
    accentColor: "#00e5ff",
    portraitImage: tranXuanTruongPortrait,
    cutoutImage: tranXuanTruongNoBg,
    metrics: [
      { value: "Founder", label: "Dự án SkillVerse" },
      { value: "6 Tháng", label: "Frontend Dev • FPT Software" },
      { value: "GAIA Edu", label: "Giáo viên AI & Công dân số" },
      { value: "20K+ Visits", label: "Sản phẩm vận hành thực tế" },
    ],
    storyTitle:
      "Từ Kỹ Sư Sản Phẩm Đến Người Sáng Lập Hệ Sinh Thái AI SkillVerse",
    storyParagraphs: [
      "Tốt nghiệp Cử nhân Kỹ thuật Phần mềm (Khóa K18) tại Trường Đại học FPT TP.HCM, Trần Xuân Trường đảm nhiệm vai trò Founder, quản lý toàn bộ dự án, hoạch định chiến lược sản phẩm và trực tiếp dẫn dắt đội ngũ phát triển phần mềm của SkillVerse (skillverse.vn). Từ nền tảng ý tưởng khởi nghiệp trên giảng đường, anh đã xây dựng và vận hành hệ sinh thái AI EdTech hoàn chỉnh — từng bước chinh phục học bổng dự án khởi nghiệp trị giá xấp xỉ 50 triệu đồng tại Trường Đại học FPT để đầu tư nghiên cứu và phát triển sản phẩm.",
      "Trước và song song với hành trình xây dựng SkillVerse, anh tích lũy 6 tháng kinh nghiệm thực chiến ở vị trí Frontend Developer tại FPT Software — nơi anh trực tiếp phát triển ứng dụng doanh nghiệp bằng Vue.js, xây dựng hệ thống UI Component chuẩn hóa, tích hợp REST API và làm việc theo quy trình Agile/Scrum chuyên nghiệp. Bên cạnh đó, vai trò Giáo viên AI & Công dân số tại GAIA Education giúp anh trực tiếp đứng lớp, thấu hiểu sâu sắc cách người trẻ tiếp cận công nghệ và rào cản tự học ngoài thực tế.",
      "Kết hợp tư duy Product Engineering (React.js, TypeScript, Next.js, Java Spring Boot, kiến trúc giao diện Sci-Fi Mothership UI/UX) với bài toán giáo dục thực tiễn, Xuân Trường định hình SkillVerse theo mô hình chu trình 6 bước khép kín — giúp sinh viên và người trẻ định hướng nghề nghiệp cùng trợ lý AI Meowl, học theo lộ trình cá nhân hóa với Mentor xác thực, tích lũy chứng chỉ số và xuất Portfolio – CV 1-Click.",
      "Dưới sự điều phối đồng bộ về công nghệ, sản phẩm và chiến lược gọi vốn của anh, SkillVerse đã đạt mốc 100+ Active Users, 20.000+ lượt truy cập thực tế, đồng thời xuất sắc giành Giải Ươm Tạo 100 triệu đồng từ Sở KH&CN TP.HCM (SIHUB Innovation Quest 2025), Top 25 FIP Youth Startup 2025 và Top 11/600+ đội thi toàn quốc tại TechYouth Builder Challenge 2025.",
    ],
    experiences: [
      {
        period: "2025 – Hiện tại",
        role: "Founder • Quản Lý Dự Án & Trưởng Nhóm Phát Triển Phần Mềm",
        organization: "SkillVerse (skillverse.vn)",
        location: "TP. HCM",
        orgLogo: skillverseLogo,
        orgLogoDarkBg: true,
        highlights: [
          "Quản lý toàn bộ dự án, lập kế hoạch sản phẩm từ MVP đến vận hành thực tế (100+ Active Users, 20K+ lượt truy cập).",
          "Thiết kế kiến trúc giao diện Sci-Fi Mothership UI/UX và tích hợp các tính năng AI định hướng – lộ trình học.",
          "Đại diện Pitching đạt Giải Ươm Tạo SIHUB 100M, Top 25 FIP & Top 11/600+ TechYouth Builder Challenge 2025.",
          "Điều phối đồng bộ tiến độ giữa đội ngũ kỹ thuật, sản phẩm và định hướng thương mại hóa.",
        ],
        tags: ["Product Lead", "React & TypeScript", "Java Spring Boot", "AI Integration"],
      },
      {
        period: "Giảng dạy",
        role: "Giáo Viên AI & Công Dân Số",
        organization: "GAIA Education",
        location: "TP. HCM",
        orgLogo: gaiaLogo,
        highlights: [
          "Giảng dạy kỹ năng ứng dụng Trí tuệ nhân tạo (AI) thực tiễn và tư duy Công dân số cho thế hệ trẻ.",
          "Xây dựng bài giảng tương tác cao, rèn luyện kỹ năng tự học và sử dụng AI an toàn, sáng tạo.",
        ],
        tags: ["AI Education", "Digital Citizenship", "Mentoring"],
      },
      {
        period: "01/2025 – 07/2025 (6 tháng)",
        role: "Frontend Developer",
        organization: "FPT Software",
        location: "TP. HCM",
        orgLogo: fptSoftwareLogo,
        highlights: [
          "Phát triển & bảo trì giao diện ứng dụng doanh nghiệp bằng Vue.js và quản lý state hiện đại.",
          "Xây dựng hệ thống UI Component tái sử dụng linh hoạt, tối ưu Responsive và tích hợp REST API.",
          "Phối hợp chặt chẽ cùng Senior Engineers & QA trong quy trình Agile/Scrum chuẩn công nghiệp.",
        ],
        tags: ["Vue.js", "JavaScript", "REST API", "Agile/Scrum", "Git"],
      },
    ],
    techGroups: [
      {
        category: "Frontend & UI Architecture",
        items: ["React.js", "TypeScript", "Next.js", "Vue.js", "Tailwind CSS", "Responsive UI"],
      },
      {
        category: "Backend & System",
        items: ["Java Spring Boot", "RESTful API", "PostgreSQL", "System Architecture"],
      },
      {
        category: "AI & Leadership",
        items: ["AI Integration", "Product Planning", "Project Management", "Agile/Scrum", "Pitching"],
      },
    ],
    achievements: [
      "Học bổng dự án khởi nghiệp tại Trường Đại học FPT trị giá xấp xỉ 50 triệu đồng",
      "Giải Ươm Tạo 100 triệu đồng – Innovation Quest 2025 (Sở KH&CN TP.HCM & SIHUB)",
      "Top 25 Dự án Khởi nghiệp Xuất sắc – FIP Youth Startup 2025 (FPT University)",
      "Top 11 Toàn quốc / 600+ đội thi – TechYouth Builder Challenge 2025",
      "Được cổng thông tin Trường Đại học FPT vinh danh dự án AI tiêu biểu",
    ],
    links: {
      portfolio: "https://truongtx.vercel.app/",
      github: "https://github.com/TruongTXK18FPT",
      linkedin: "https://www.linkedin.com/in/tran-xuan-truong-ab00b7317/",
      email: "tranxuantin1234@gmail.com",
    },
  },
  {
    slug: "nguyen-hoang-phung",
    name: "Nguyễn Hoàng Phụng",
    initials: "HP",
    tier: "founder",
    badge: "CO-FOUNDER • FULL-STACK & BACKEND ARCHITECT",
    roleTitle: "Co-Founder & Kỹ sư phần mềm (Full-Stack)",
    shortRole: "Co-Founder • Kiến trúc Backend & Hạ tầng Production",
    education: "Cử nhân Kỹ thuật Phần mềm – Trường Đại học FPT TP.HCM",
    educationLogo: fptUniversityLogo,
    affiliationLogos: [
      { name: "SkillVerse", src: skillverseLogo, darkBg: true },
      { name: "FPT University", src: fptUniversityLogo },
    ],
    location: "TP. Hồ Chí Minh, Việt Nam",
    statement:
      "Đồng sáng lập SkillVerse và chịu trách nhiệm xây dựng nền tảng kỹ thuật vững chắc, giúp sinh viên có công cụ tối ưu để học tập, định hướng nghề nghiệp và hoàn thiện portfolio.",
    cardSummary:
      "Tập trung phát triển Backend và kiến trúc web: thiết kế CSDL, luồng API & bảo mật Spring Boot, hạ tầng đám mây (Docker, Kafka, Cloudflare, Railway) và CI/CD production.",
    hasFullPortfolio: true,
    accentColor: "#38bdf8",
    portraitImage: nguyenHoangPhungPortrait,
    cutoutImage: nguyenHoangPhungNoBg,
    metrics: [
      { value: "Co-Founder", label: "Dự án SkillVerse" },
      { value: "Spring Boot", label: "Core API & Security" },
      { value: "Kafka & Docker", label: "Kiến trúc hệ thống" },
      { value: "CI/CD Cloud", label: "Railway & Cloudflare" },
    ],
    storyTitle:
      "Người Kiến Thiết Nền Móng Kỹ Thuật & Hạ Tầng Production Của SkillVerse",
    storyParagraphs: [
      "Kỹ sư phần mềm tập trung vào phát triển backend và xây dựng kiến trúc web, tốt nghiệp Cử nhân Kỹ thuật Phần mềm tại Trường Đại học FPT.",
      "Đồng sáng lập SkillVerse (skillverse.vn) và trực tiếp phụ trách nền tảng kỹ thuật cốt lõi — từ kiến trúc cơ sở dữ liệu PostgreSQL, API nghiệp vụ & bảo mật Spring Boot đến triển khai hạ tầng Docker, Apache Kafka, Railway, Cloudflare và quy trình CI/CD tự động.",
    ],
    experiences: [
      {
        period: "2025 – Hiện tại",
        role: "Co-Founder & Kỹ Sư Phần Mềm (Full-Stack)",
        organization: "SkillVerse (skillverse.vn)",
        location: "TP. HCM",
        orgLogo: skillverseLogo,
        orgLogoDarkBg: true,
        highlights: [
          "Thiết kế kiến trúc tổng thể hệ thống và xây dựng mô hình cơ sở dữ liệu PostgreSQL.",
          "Phát triển các luồng API nghiệp vụ, phân quyền và cơ chế bảo mật tài khoản bằng Spring Boot.",
          "Cấu hình tên miền, thiết lập hạ tầng đám mây (Railway, Cloudflare, Docker, Kafka) & duy trì CI/CD production.",
          "Đồng bộ API với giao diện web (React.js) và ứng dụng di động đảm bảo trải nghiệm liền mạch.",
        ],
        tags: [
          "Java Spring Boot",
          "React.js",
          "PostgreSQL",
          "Docker",
          "Apache Kafka",
          "Railway",
          "Cloudflare",
        ],
      },
    ],
    techGroups: [
      {
        category: "Backend & Data Architecture",
        items: ["Java (Spring Boot)", "PostgreSQL", "Apache Kafka", "REST API", "Security & RBAC"],
      },
      {
        category: "Cloud, DevOps & Production",
        items: ["Docker", "Railway", "Cloudflare", "Domain & DNS", "CI/CD Automation"],
      },
      {
        category: "Frontend & Sync",
        items: ["React.js", "Web & Mobile API Synchronization"],
      },
    ],
    achievements: [
      "Đồng sáng lập & Kiến trúc sư kỹ thuật đưa nền tảng skillverse.vn vận hành ổn định trên production",
      "Giải Ươm Tạo 100 triệu đồng – Innovation Quest 2025 (Sở KH&CN TP.HCM & SIHUB)",
      "Top 25 Dự án Khởi nghiệp Xuất sắc – FIP Youth Startup 2025",
      "Top 11 Toàn quốc – TechYouth Builder Challenge 2025",
    ],
    links: {
      github: "https://github.com/9m0m",
    },
  },
  {
    slug: "nguyen-ngoc-minh-khoa",
    name: "Nguyễn Ngọc Minh Khoa",
    initials: "MK",
    tier: "core",
    badge: "THÀNH VIÊN MỚI • BA & PRODUCT LEAD",
    roleTitle: "Trưởng nhóm phân tích nghiệp vụ & phát triển sản phẩm",
    shortRole: "Thành viên mới • BA & Product Lead / Full-Stack Developer",
    education: "Cử nhân Trường Đại học Ngoại ngữ – Tin học TP.HCM (HUFLIT)",
    educationLogo: huflitLogo,
    affiliationLogos: [
      { name: "SkillVerse", src: skillverseLogo, darkBg: true },
      { name: "Đại học HUFLIT", src: huflitLogo },
    ],
    location: "TP. Hồ Chí Minh, Việt Nam",
    statement:
      "Gia nhập SkillVerse trong giai đoạn tăng tốc, kết hợp nền tảng lập trình Fullstack thực chiến (React, Next.js, Node.js, NestJS) với tư duy phân tích nghiệp vụ sắc bén để mở rộng sản phẩm và thương mại hóa bền vững.",
    cardSummary:
      "Thành viên mới đảm nhiệm Trưởng nhóm BA & Product tại SkillVerse (khảo sát khách hàng, SRS/User Flow, pitching, thương mại hóa). Có 1+ năm kinh nghiệm Fullstack qua 5+ dự án thực tế & từng là Trợ giảng Front-end.",
    hasFullPortfolio: true,
    accentColor: "#818cf8",
    portraitImage: nguyenNgocMinhKhoaPortrait,
    cutoutImage: nguyenNgocMinhKhoaNoBg,
    metrics: [
      { value: "New Member", label: "BA & Product Lead" },
      { value: "1+ Năm", label: "Kinh nghiệm Full-Stack" },
      { value: "5+ Dự Án", label: "Web & App thực chiến" },
      { value: "Trợ Giảng", label: "Hướng dẫn Front-end" },
    ],
    storyTitle:
      "Nhân Tố Mới Bổ Sung Tư Duy Sản Phẩm & Nền Tảng Full-Stack Cho SkillVerse",
    storyParagraphs: [
      "Tốt nghiệp Cử nhân Trường Đại học Ngoại ngữ – Tin học TP.HCM (HUFLIT), Nguyễn Ngọc Minh Khoa là thành viên mới gia nhập đội ngũ SkillVerse với vai trò Trưởng nhóm Phân tích Nghiệp vụ & Phát triển Sản phẩm (BA & Product), mang theo 1 năm kinh nghiệm lập trình Full-Stack (React, Next.js, Node.js, NestJS).",
      "Trước khi đồng hành cùng SkillVerse, anh đã tham gia triển khai hơn 5 dự án phần mềm thực tế — tiêu biểu là dự án phát triển website cho Trường Cao đẳng Văn Lang, ứng dụng quản lý công việc ToDoX (MERN Stack), website thương mại điện tử The Coffee Shop và từng đảm nhiệm vai trò Trợ giảng Front-end. Sự góp mặt của Minh Khoa giúp SkillVerse củng cố mạnh mẽ khâu khảo sát khách hàng, chuẩn hóa SRS/User Flow, đại diện thuyết trình (pitching) và thúc đẩy chiến lược thương mại hóa giai đoạn mới.",
    ],
    experiences: [
      {
        period: "2026 – Hiện tại",
        role: "Trưởng Nhóm Phân Tích Nghiệp Vụ & Phát Triển Sản Phẩm (BA & Product)",
        organization: "SkillVerse (skillverse.vn)",
        location: "TP. HCM",
        orgLogo: skillverseLogo,
        orgLogoDarkBg: true,
        highlights: [
          "Khảo sát nhu cầu khách hàng mục tiêu (sinh viên, mentor, doanh nghiệp) để tối ưu bài toán sản phẩm.",
          "Xây dựng tài liệu đặc tả nghiệp vụ (SRS) và sơ đồ luồng trải nghiệm người dùng (User Flow) xuyên suốt.",
          "Đại diện thuyết trình (Pitching) và hoạch định phương án thương mại hóa sản phẩm trong giai đoạn mở rộng.",
          "Phối hợp chặt chẽ cùng đội ngũ kỹ thuật để chuyển hóa yêu cầu nghiệp vụ thành tính năng hoàn thiện.",
        ],
        tags: ["Business Analysis", "SRS", "User Flow", "Pitching", "Go-To-Market"],
      },
      {
        period: "1+ Năm Thực Chiến",
        role: "Full-Stack Web Developer (5+ Dự Án Thực Tế)",
        organization: "Dự án Website Trường Cao đẳng Văn Lang & Sản Phẩm Web",
        location: "TP. HCM",
        highlights: [
          "Tham gia phát triển dự án lớn xây dựng website cho Trường Cao đẳng Văn Lang đáp ứng nhu cầu thực tế.",
          "Xây dựng ToDoX Web (MERN Stack: MongoDB, Express, React, Node.js, Tailwind CSS v4 & Shadcn UI).",
          "Phát triển website TMĐT The Coffee Shop & Web Sản phẩm Công nghệ với giỏ hàng, thanh toán, quản lý địa chỉ.",
          "Chú trọng viết mã sạch (Clean Code), giao diện Responsive mượt mà và tối ưu hiệu năng người dùng.",
        ],
        tags: ["React", "Next.js", "Node.js", "NestJS", "PostgreSQL", "Tailwind CSS"],
      },
      {
        period: "Giảng dạy & Hỗ trợ",
        role: "Trợ Giảng Front-end (Teaching Assistant)",
        organization: "Đào Tạo Lập Trình Web",
        location: "TP. HCM",
        orgLogo: huflitLogo,
        highlights: [
          "Hỗ trợ giảng viên hướng dẫn sinh viên thực hành HTML/CSS, JavaScript và xây dựng giao diện web hiện đại.",
          "Giải đáp thắc mắc kỹ thuật, review bài tập thực hành và rèn luyện kỹ năng làm việc nhóm hiệu quả.",
        ],
        tags: ["Frontend Mentoring", "Code Review", "HTML/CSS/JS", "Teamwork"],
      },
    ],
    techGroups: [
      {
        category: "Frontend & UI",
        items: ["React", "Next.js", "JavaScript", "HTML5 / CSS3", "Tailwind CSS v4", "Shadcn UI"],
      },
      {
        category: "Backend & Database",
        items: ["Node.js", "NestJS", "Express.js", "PostgreSQL", "MongoDB", "Java", "C"],
      },
      {
        category: "Nghiệp Vụ & Kỹ Năng Mềm",
        items: [
          "Business Analysis (SRS / User Flow)",
          "Pitching & Thương mại hóa",
          "Quản lý thời gian",
          "Hợp tác nhóm & Nhanh nhạy công nghệ",
        ],
      },
    ],
    achievements: [
      "Hoàn thành 5+ dự án lập trình Full-Stack thực tế, tiêu biểu là Website Trường Cao đẳng Văn Lang & ToDoX Web",
      "Trợ giảng Front-end đồng hành cùng giảng viên đào tạo kỹ năng lập trình web cho sinh viên",
      "Gia nhập đội ngũ SkillVerse đảm nhiệm Trưởng nhóm BA & Product thúc đẩy thương mại hóa sản phẩm",
    ],
    links: {
      portfolio: "https://github.com/nguyenngocminhkhoa-dev/nguyenngocminhkhoa-portfolio",
      github: "https://github.com/nguyenngocminhkhoa-dev",
      email: "nguyenngocminhkhoa.dev@gmail.com",
    },
  },
  {
    slug: "pham-khanh-linh",
    name: "Phạm Khánh Linh",
    initials: "KL",
    tier: "core",
    badge: "THÀNH VIÊN MỚI • BACKEND DEV & COMMUNICATIONS",
    roleTitle: "Kỹ sư Backend & Đại diện truyền thông",
    shortRole: "Thành viên mới • Kỹ sư Backend & Đại diện Truyền thông",
    education: "Cử nhân Khoa học Máy tính – Đại học Tôn Đức Thắng (TDTU)",
    educationLogo: tdtuLogo,
    affiliationLogos: [
      { name: "SkillVerse", src: skillverseLogo, darkBg: true },
      { name: "Đại học Tôn Đức Thắng (TDTU)", src: tdtuLogo },
    ],
    location: "TP. Hồ Chí Minh, Việt Nam",
    statement:
      "Nền tảng vững về Java, Spring Boot và kiểm thử API cùng tư duy sâu về luồng dữ liệu, bảo mật và hiệu năng — đồng hành phát triển Backend và lan tỏa truyền thông cho SkillVerse.",
    cardSummary:
      "Cử nhân Khoa học Máy tính (TDTU), có kinh nghiệm xây dựng Backend với Java Spring Boot, bảo mật OAuth2/JWT và kiểm thử API bằng Postman. Đảm nhiệm phát triển Backend, kiểm thử & đại diện truyền thông SkillVerse.",
    hasFullPortfolio: true,
    accentColor: "#22d3ee",
    portraitImage: phamKhanhLinhPortrait,
    cutoutImage: phamKhanhLinhNoBg,
    metrics: [
      { value: "CS • TDTU", label: "Khoa học Máy tính" },
      { value: "Spring Boot", label: "Backend, OAuth2 & ACID" },
      { value: "API Testing", label: "Postman & Bug Reporting" },
      { value: "+3.79% F1", label: "GA-AutoML vượt GridSearch" },
    ],
    storyTitle:
      "Nền Tảng Khoa Học Máy Tính Vững Chắc Kết Hợp Backend & Kiểm Thử Hệ Thống",
    storyParagraphs: [
      "Tốt nghiệp ngành Khoa học Máy tính tại Trường Đại học Tôn Đức Thắng (2021–2026), Phạm Khánh Linh có nền tảng vững về Java, tư duy logic sắc bén và hiểu sâu quy trình hệ thống, luồng dữ liệu, bảo mật cũng như hiệu năng. Gia nhập SkillVerse với vai trò Kỹ sư Backend & Đại diện Truyền thông, anh trực tiếp phát triển các module nghiệp vụ Backend, kiểm thử tính năng và đại diện kết nối đối tác, quảng bá sản phẩm.",
      "Anh có kinh nghiệm xây dựng hệ thống Backend bằng Spring Boot — tiêu biểu là dự án độc lập JPay Core Banking (RESTful API, Spring Security 6, OAuth2/JWT, ACID, Pessimistic Row Locking và kiểm thử API bằng Postman) cùng dự án GA-AutoML Pipeline ứng dụng Genetic Algorithm tối ưu dữ liệu bán dẫn SECOM vượt baseline GridSearch 3,79% (F1-macro TB 0,6188).",
    ],
    experiences: [
      {
        period: "2026 – Hiện tại",
        role: "Kỹ Sư Backend & Đại Diện Truyền Thông (Backend Dev & Communications)",
        organization: "SkillVerse (skillverse.vn)",
        location: "TP. HCM",
        orgLogo: skillverseLogo,
        orgLogoDarkBg: true,
        highlights: [
          "Phát triển các module nghiệp vụ Backend bằng Java Spring Boot, tối ưu luồng dữ liệu và hiệu năng.",
          "Kiểm thử API & tính năng bằng Postman và quản lý báo cáo lỗi (Bug Reporting).",
          "Đại diện nhóm tham gia sự kiện truyền thông, kết nối đối tác và quảng bá sản phẩm.",
        ],
        tags: [
          "Java Spring Boot",
          "API Testing (Postman)",
          "Bug Reporting",
          "Communications",
        ],
      },
      {
        period: "01/2026 – 03/2026",
        role: "Backend Developer (Độc Lập) – JPay Core Banking",
        organization: "Hệ Thống Ví Điện Tử Mô Phỏng Core Banking",
        location: "TP. HCM",
        highlights: [
          "Xây dựng RESTful API quản lý người dùng, xác thực và giao dịch nạp/rút/chuyển tiền.",
          "Bảo mật bằng Spring Security 6, OAuth2 và JWT; đảm bảo toàn vẹn dữ liệu với ACID & Pessimistic Row Locking.",
          "Kiểm thử API toàn diện bằng Postman (request/response, HTTP status và xử lý lỗi).",
        ],
        tags: [
          "Java",
          "Spring Boot",
          "Spring Security 6",
          "OAuth2 & JWT",
          "ACID",
          "MySQL",
          "Postman",
        ],
      },
      {
        period: "11/2025 – 01/2026",
        role: "ML Engineer (Nhóm 2 Người) – GA-AutoML Pipeline",
        organization: "Framework AutoML Cho Dữ Liệu Bán Dẫn SECOM",
        location: "Đại học Tôn Đức Thắng",
        orgLogo: tdtuLogo,
        highlights: [
          "Ứng dụng Genetic Algorithm tối ưu pipeline học máy cho dữ liệu SECOM, xử lý mất cân bằng 14:1 bằng SMOTE.",
          "Đánh giá bằng 5-fold Stratified Cross-Validation, vượt baseline GridSearch 3,79% (F1-macro TB 0,6188, cao nhất 0,6307).",
        ],
        tags: [
          "Python",
          "Genetic Algorithm",
          "AutoML",
          "SMOTE",
          "Stratified K-Fold",
        ],
      },
    ],
    techGroups: [
      {
        category: "Backend & Database",
        items: [
          "Java",
          "Spring Boot",
          "Spring Security 6",
          "Hibernate",
          "MySQL",
          "OAuth2 & JWT",
        ],
      },
      {
        category: "QA & DevOps",
        items: [
          "API Testing (Postman)",
          "Bug Reporting",
          "Docker",
          "Git / GitHub",
        ],
      },
      {
        category: "Python & AI",
        items: ["Python", "Genetic Algorithm (AutoML)", "SMOTE"],
      },
    ],
    achievements: [
      "Tốt nghiệp Cử nhân Khoa học Máy tính – Đại học Tôn Đức Thắng (2021–2026)",
      "Xây dựng độc lập JPay Core Banking với Spring Security 6, OAuth2/JWT, ACID & Pessimistic Row Locking",
      "GA-AutoML Pipeline vượt baseline GridSearch 3,79% (F1-macro TB 0,6188 • cao nhất 0,6307)",
      "Gia nhập đội ngũ SkillVerse phát triển Backend, kiểm thử API & đại diện truyền thông",
    ],
    links: {
      github: "https://github.com/Pham-khanh-linh-dev",
    },
  },
];

export const getTeamMemberBySlug = (
  slug: string | undefined,
): TeamMemberProfile | undefined => {
  if (!slug) return undefined;
  return TEAM_MEMBERS.find((member) => member.slug === slug);
};
