import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import {
  Scale,
  BookOpen,
  UserCheck,
  Users,
  Cpu,
  Award,
  Briefcase,
  CreditCard,
  Coins,
  Copyright,
  ShieldAlert,
  Lock,
  AlertTriangle,
  Gavel,
  RefreshCw,
  Building2,
  Mail,
  Phone,
  MapPin,
  Globe,
  HelpCircle,
  CheckCircle2,
  XCircle,
  ArrowUp,
  Calendar,
  FileText,
  GraduationCap,
  Compass,
  Wallet,
  ShieldCheck,
  ChevronRight,
  List,
} from 'lucide-react';
import '../../styles/TermOfService.css';
import { useSeoMeta } from '../../hooks/useSeoMeta';

interface ArticleNavItem {
  id: string;
  num: string;
  shortTitle: string;
}

const ARTICLES_NAV: ArticleNavItem[] = [
  { id: 'dieu-1', num: '01', shortTitle: 'Giới thiệu chung & Chấp thuận' },
  { id: 'dieu-2', num: '02', shortTitle: 'Giải thích thuật ngữ' },
  { id: 'dieu-3', num: '03', shortTitle: 'Tài khoản & Xác minh (KYC)' },
  { id: 'dieu-4', num: '04', shortTitle: 'Quyền & Nghĩa vụ Người dùng' },
  { id: 'dieu-5', num: '05', shortTitle: 'Công cụ AI (Meowl AI & RAG)' },
  { id: 'dieu-6', num: '06', shortTitle: 'Khóa học, Chứng chỉ & Skill Wallet' },
  { id: 'dieu-7', num: '07', shortTitle: 'Việc làm, Micro-jobs & Escrow' },
  { id: 'dieu-8', num: '08', shortTitle: 'Gói dịch vụ, Thanh toán & Rút tiền' },
  { id: 'dieu-9', num: '09', shortTitle: 'Gamification, Coin & Meowl Shop' },
  { id: 'dieu-10', num: '10', shortTitle: 'Quyền sở hữu trí tuệ (IP)' },
  { id: 'dieu-11', num: '11', shortTitle: 'Hành vi bị nghiêm cấm' },
  { id: 'dieu-12', num: '12', shortTitle: 'Bảo mật & Dữ liệu cá nhân' },
  { id: 'dieu-13', num: '13', shortTitle: 'Miễn trừ & Giới hạn trách nhiệm' },
  { id: 'dieu-14', num: '14', shortTitle: 'Tạm ngưng & Tranh chấp' },
  { id: 'dieu-15', num: '15', shortTitle: 'Sửa đổi & Luật áp dụng' },
  { id: 'dieu-16', num: '16', shortTitle: 'Thông tin liên hệ & Hỗ trợ' },
];

const GLOSSARY_ITEMS = [
  {
    icon: GraduationCap,
    term: 'Học viên (Student / Learner)',
    desc: 'Cá nhân (sinh viên, người mới tốt nghiệp, người chuyển đổi nghề nghiệp hoặc người tự học) sử dụng Nền tảng để đánh giá năng lực, học tập theo lộ trình AI, đặt lịch Mentor, xây dựng Portfolio và ứng tuyển việc làm/micro-jobs.',
  },
  {
    icon: Compass,
    term: 'Cố vấn / Giảng viên (Mentor)',
    desc: 'Chuyên gia ngành hoặc giảng viên đã qua xác minh danh tính, thực hiện xây dựng khóa học, bài kiểm tra, hướng dẫn 1-1 và đánh giá kỹ năng cho Học viên.',
  },
  {
    icon: Building2,
    term: 'Doanh nghiệp / Nhà tuyển dụng (Business / Recruiter)',
    desc: 'Tổ chức, công ty khởi nghiệp (Startup), doanh nghiệp vừa và nhỏ (SMEs) hoặc đơn vị tuyển dụng đã qua xác minh, sử dụng Nền tảng để đăng tin tuyển dụng, tìm kiếm ứng viên và giao các dự án thực tế/micro-jobs.',
  },
  {
    icon: Cpu,
    term: 'Meowl AI & Hệ thống AI/RAG',
    desc: 'Trợ lý AI và hệ thống trí tuệ nhân tạo vận hành trên hạ tầng máy chủ độc lập của Skillverse, hỗ trợ tư vấn nghề nghiệp, tạo lộ trình học tập (AI Roadmap), lập kế hoạch học (AI Learning Plan), chấm điểm tự động và tạo CV/Portfolio dựa trên khung năng lực chuẩn (SFIA 9).',
  },
  {
    icon: Award,
    term: 'Skill Wallet (Ví Kỹ năng) & Digital Portfolio',
    desc: 'Hồ sơ năng lực số lưu trữ các kỹ năng đã được xác thực thông qua bài kiểm tra, dự án thực tế và đánh giá từ Mentor/AI, có thể chia sẻ qua liên kết công khai tới nhà tuyển dụng.',
  },
  {
    icon: ShieldCheck,
    term: 'PayOS Escrow (Cơ chế Ký quỹ)',
    desc: 'Cơ chế giữ tiền trung gian an toàn thông qua cổng thanh toán PayOS và Ví nội bộ của Skillverse nhằm bảo vệ quyền lợi tài chính giữa các bên trong giao dịch cố vấn 1-1 và công việc freelance/micro-jobs.',
  },
  {
    icon: Coins,
    term: 'Coin Wallet & Meowl Shop',
    desc: 'Hệ thống điểm thưởng/tiền ảo nội bộ (Coin) và cửa hàng vật phẩm số (như Skin tùy biến) thuộc cơ chế trò chơi hóa (Gamification) nhằm khuyến khích tiến độ học tập.',
  },
];

const MODEL_STEPS = [
  'Định hướng nghề nghiệp',
  'Học kỹ năng',
  'Thực hành dự án thực tế',
  'Xây dựng Hồ sơ / Skill Wallet',
  'Tạo thu nhập & Tuyển dụng',
];

const sectionReveal = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      ease: 'easeOut' as const,
    },
  },
};

const heroStagger = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.02,
    },
  },
};

const heroItem = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.26,
      ease: 'easeOut' as const,
    },
  },
};

const cardStagger = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.03,
    },
  },
};

const cardItem = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.22,
      ease: 'easeOut' as const,
    },
  },
};

const TermOfService: React.FC = () => {
  useSeoMeta({
    title: 'Điều khoản Sử dụng Dịch vụ | SkillVerse',
    description: 'Điều khoản sử dụng chính thức của hệ sinh thái học tập, cố vấn nghề nghiệp và tuyển dụng SkillVerse.',
    canonical: '/terms-of-service',
  });
  const [activeId, setActiveId] = useState<string>('dieu-1');
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);
  const [mobileTocOpen, setMobileTocOpen] = useState<boolean>(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 480);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-18% 0px -65% 0px',
        threshold: 0.05,
      }
    );

    ARTICLES_NAV.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const scrollToArticle = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveId(id);
      setMobileTocOpen(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="tos-page">
      {/* Reading Progress Bar */}
      <motion.div className="tos-progress-bar" style={{ scaleX }} />

      {/* Subtle Ambient Background */}
      <div className="tos-bg-layer" aria-hidden="true">
        <div className="tos-bg-grid" />
        <div className="tos-bg-radial tos-radial-top" />
        <div className="tos-bg-radial tos-radial-mid" />
      </div>

      {/* HERO SECTION */}
      <header className="tos-hero">
        <motion.div
          className="tos-hero-inner"
          variants={heroStagger}
          initial="hidden"
          animate="visible"
        >
          <motion.div className="tos-hero-badge" variants={heroItem}>
            <Scale size={15} />
            <span>VĂN BẢN PHÁP LÝ CHÍNH THỨC • SKILLVERSE</span>
          </motion.div>

          <motion.div className="tos-hero-emblem" variants={heroItem}>
            <div className="tos-emblem-ring" />
            <Scale className="tos-emblem-icon" size={38} strokeWidth={1.6} />
          </motion.div>

          <motion.h1 className="tos-hero-title" variants={heroItem}>
            ĐIỀU KHOẢN SỬ DỤNG DỊCH VỤ
            <span className="tos-hero-brand">SKILLVERSE</span>
          </motion.h1>

          <motion.p className="tos-hero-subtitle" variants={heroItem}>
            Quy định quyền lợi, nghĩa vụ và tiêu chuẩn vận hành minh bạch trên toàn bộ hệ sinh thái
            học tập, thực hành dự án và kết nối việc làm tích hợp Trí tuệ nhân tạo của Skillverse.
          </motion.p>

          <motion.div className="tos-hero-meta" variants={heroItem}>
            <div className="tos-meta-item">
              <Calendar size={16} />
              <span>
                <strong>Cập nhật lần cuối:</strong> Tháng 12 năm 2026
              </span>
            </div>
            <div className="tos-meta-divider" />
            <div className="tos-meta-item">
              <Globe size={16} />
              <span>
                <strong>Áp dụng cho:</strong> Nền tảng Web (
                <a
                  href="https://skillverse.vn"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tos-inline-link"
                >
                  https://skillverse.vn
                </a>
                ) &amp; Ứng dụng di động Skillverse (&ldquo;Nền tảng&rdquo;)
              </span>
            </div>
            <div className="tos-meta-divider" />
            <div className="tos-meta-item">
              <FileText size={16} />
              <span>
                <strong>Cấu trúc:</strong> 16 Điều khoản
              </span>
            </div>
          </motion.div>

          <motion.div className="tos-hero-actions" variants={heroItem}>
            <button
              type="button"
              className="tos-btn-primary"
              onClick={() => scrollToArticle('dieu-1')}
            >
              <span>Đọc điều khoản</span>
              <ChevronRight size={16} />
            </button>
            <Link to="/privacy-policy" className="tos-btn-secondary">
              <Lock size={15} />
              <span>Chính sách Bảo mật</span>
            </Link>
          </motion.div>
        </motion.div>
      </header>

      {/* Mobile Table of Contents Toggle */}
      <div className="tos-mobile-toc-bar">
        <button
          type="button"
          className="tos-mobile-toc-btn"
          onClick={() => setMobileTocOpen((prev) => !prev)}
          aria-expanded={mobileTocOpen}
        >
          <span className="tos-mobile-toc-label">
            <List size={16} />
            <span>Mục lục 16 Điều khoản</span>
          </span>
          <ChevronRight
            size={16}
            className={`tos-chevron ${mobileTocOpen ? 'open' : ''}`}
          />
        </button>

        {mobileTocOpen && (
          <nav className="tos-mobile-toc-list" aria-label="Mục lục Điều khoản">
            {ARTICLES_NAV.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`tos-toc-link ${activeId === item.id ? 'active' : ''}`}
                onClick={() => scrollToArticle(item.id)}
              >
                <span className="tos-toc-num">{item.num}</span>
                <span className="tos-toc-text">{item.shortTitle}</span>
              </button>
            ))}
          </nav>
        )}
      </div>

      {/* MAIN TWO-COLUMN LAYOUT */}
      <div className="tos-layout">
        {/* Sticky Sidebar TOC */}
        <aside className="tos-sidebar" aria-label="Mục lục Điều khoản Sử dụng">
          <div className="tos-toc-card">
            <div className="tos-toc-header">
              <FileText size={16} />
              <span>MỤC LỤC VĂN BẢN</span>
            </div>
            <nav className="tos-toc-nav">
              {ARTICLES_NAV.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`tos-toc-link ${activeId === item.id ? 'active' : ''}`}
                  onClick={() => scrollToArticle(item.id)}
                >
                  <span className="tos-toc-num">{item.num}</span>
                  <span className="tos-toc-text">{item.shortTitle}</span>
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Legal Articles Container */}
        <main className="tos-main">
          {/* ĐIỀU 1 */}
          <motion.section
            id="dieu-1"
            className="tos-article"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="tos-article-header">
              <div className="tos-article-icon">
                <Scale size={20} />
              </div>
              <div>
                <span className="tos-article-label">ĐIỀU 1</span>
                <h2 className="tos-article-title">
                  GIỚI THIỆU CHUNG VÀ CHẤP THUẬN ĐIỀU KHOẢN
                </h2>
              </div>
            </div>

            <div className="tos-article-body">
              <div className="tos-clause">
                <span className="tos-clause-num">1.1.</span>
                <div>
                  <p>
                    Skillverse là hệ sinh thái học tập, thực hành và kết nối việc làm tích hợp ứng
                    dụng Trí tuệ nhân tạo (AI), vận hành theo mô hình khép kín{' '}
                    <strong>Learn – Practice – Earn</strong>:
                  </p>
                  <div className="tos-flow-strip">
                    {MODEL_STEPS.map((step, idx) => (
                      <React.Fragment key={step}>
                        <span className="tos-flow-pill">{step}</span>
                        {idx < MODEL_STEPS.length - 1 && (
                          <ChevronRight size={14} className="tos-flow-arrow" />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>

              <div className="tos-clause">
                <span className="tos-clause-num">1.2.</span>
                <p>
                  Bằng việc truy cập, đăng ký tài khoản, mua gói dịch vụ, đăng tải nội dung hoặc sử
                  dụng bất kỳ tính năng nào trên Nền tảng, bạn (<strong>&ldquo;Người dùng&rdquo;</strong>)
                  xác nhận đã đọc, hiểu và đồng ý bị ràng buộc hoàn toàn bởi Điều khoản Sử dụng này
                  cùng{' '}
                  <Link to="/privacy-policy" className="tos-inline-link">
                    Chính sách Bảo mật (skillverse.vn/privacy-policy)
                  </Link>{' '}
                  và các quy định bổ sung khác do Skillverse ban hành.
                </p>
              </div>

              <div className="tos-clause tos-callout-subtle">
                <span className="tos-clause-num">1.3.</span>
                <p>
                  Nếu bạn không đồng ý với bất kỳ nội dung nào trong Điều khoản này, vui lòng ngừng
                  truy cập và không sử dụng Nền tảng.
                </p>
              </div>
            </div>
          </motion.section>

          {/* ĐIỀU 2 */}
          <motion.section
            id="dieu-2"
            className="tos-article"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="tos-article-header">
              <div className="tos-article-icon">
                <BookOpen size={20} />
              </div>
              <div>
                <span className="tos-article-label">ĐIỀU 2</span>
                <h2 className="tos-article-title">GIẢI THÍCH THUẬT NGỮ</h2>
              </div>
            </div>

            <div className="tos-article-body">
              <p className="tos-lead">
                Trong phạm vi Điều khoản này, các thuật ngữ dưới đây được hiểu như sau:
              </p>

              <motion.div
                className="tos-glossary-grid"
                variants={cardStagger}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.01 }}
              >
                {GLOSSARY_ITEMS.map(({ icon: Icon, term, desc }) => (
                  <motion.div key={term} className="tos-glossary-card" variants={cardItem}>
                    <div className="tos-glossary-head">
                      <Icon size={18} className="tos-glossary-icon" />
                      <h3>{term}</h3>
                    </div>
                    <p>{desc}</p>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </motion.section>

          {/* ĐIỀU 3 */}
          <motion.section
            id="dieu-3"
            className="tos-article"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="tos-article-header">
              <div className="tos-article-icon">
                <UserCheck size={20} />
              </div>
              <div>
                <span className="tos-article-label">ĐIỀU 3</span>
                <h2 className="tos-article-title">
                  TÀI KHOẢN, ĐĂNG KÝ VÀ XÁC MINH DANH TÍNH (KYC)
                </h2>
              </div>
            </div>

            <div className="tos-article-body">
              <div className="tos-clause">
                <span className="tos-clause-num">3.1.</span>
                <p>
                  <strong>Điều kiện đăng ký:</strong> Người dùng phải từ đủ 16 tuổi trở lên (hoặc có
                  sự đồng ý của người giám hộ hợp pháp theo quy định pháp luật Việt Nam đối với
                  người chưa đủ tuổi thành niên) và có đầy đủ năng lực hành vi dân sự khi tham gia
                  các giao dịch thanh toán, tuyển dụng hoặc nhận thu nhập.
                </p>
              </div>

              <div className="tos-clause">
                <span className="tos-clause-num">3.2.</span>
                <p>
                  <strong>Tính chính xác của thông tin:</strong> Người dùng cam kết cung cấp thông
                  tin đăng ký (họ tên, email, thông tin học vấn/doanh nghiệp) trung thực, chính xác
                  và cập nhật kịp thời khi có thay đổi. Mỗi cá nhân/tổ chức không được tạo nhiều tài
                  khoản nhằm trục lợi khuyến mãi, thao túng đánh giá hoặc lách giới hạn sử dụng.
                </p>
              </div>

              <div className="tos-clause">
                <span className="tos-clause-num">3.3.</span>
                <div className="tos-clause-stack">
                  <p>
                    <strong>Xác minh danh tính (KYC / Identity Verify):</strong>
                  </p>
                  <div className="tos-kyc-grid">
                    <div className="tos-kyc-card">
                      <h3>Đối với Mentor</h3>
                      <p>
                        Bắt buộc hoàn tất quy trình xác minh danh tính, bằng cấp/kinh nghiệm chuyên
                        môn và thông tin tài khoản ngân hàng trước khi xuất bản khóa học, mở lịch cố
                        vấn 1-1 hoặc yêu cầu rút tiền.
                      </p>
                    </div>
                    <div className="tos-kyc-card">
                      <h3>Đối với Doanh nghiệp</h3>
                      <p>
                        Bắt buộc hoàn tất xác minh hồ sơ pháp nhân/đại diện doanh nghiệp trước khi
                        đăng tin tuyển dụng hoặc truy cập dữ liệu ứng viên.
                      </p>
                    </div>
                  </div>
                  <p className="tos-note">
                    Quản trị viên Skillverse có quyền từ chối, yêu cầu bổ sung hồ sơ hoặc thu hồi
                    trạng thái xác minh nếu phát hiện dấu hiệu giả mạo.
                  </p>
                </div>
              </div>

              <div className="tos-clause">
                <span className="tos-clause-num">3.4.</span>
                <p>
                  <strong>Bảo mật tài khoản:</strong> Người dùng tự chịu trách nhiệm bảo mật mật
                  khẩu, mã xác thực và mọi hoạt động phát sinh dưới tài khoản của mình. Khi phát
                  hiện truy cập trái phép, Người dùng phải thông báo ngay cho Skillverse qua kênh hỗ
                  trợ chính thức.
                </p>
              </div>
            </div>
          </motion.section>

          {/* ĐIỀU 4 */}
          <motion.section
            id="dieu-4"
            className="tos-article"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="tos-article-header">
              <div className="tos-article-icon">
                <Users size={20} />
              </div>
              <div>
                <span className="tos-article-label">ĐIỀU 4</span>
                <h2 className="tos-article-title">
                  QUYỀN VÀ NGHĨA VỤ THEO TỪNG NHÓM NGƯỜI DÙNG
                </h2>
              </div>
            </div>

            <div className="tos-article-body tos-roles-stack">
              {/* 4.1 Học viên */}
              <div className="tos-role-panel">
                <div className="tos-role-head">
                  <GraduationCap size={19} />
                  <h3>4.1. Đối với Học viên (Student Portal)</h3>
                </div>
                <div className="tos-role-columns">
                  <div className="tos-role-box rights">
                    <h4>
                      <CheckCircle2 size={16} /> Quyền lợi
                    </h4>
                    <p>
                      Được làm bài kiểm tra đầu vào, tạo Lộ trình học tập (Career Roadmap) và Kế
                      hoạch học tập (AI Learning Plan), đăng ký khóa học, tương tác với Meowl AI,
                      đặt lịch cố vấn 1-1, xây dựng Digital Portfolio/Auto-CV, tích lũy Skill Wallet
                      và ứng tuyển các cơ hội việc làm/micro-jobs.
                    </p>
                  </div>
                  <div className="tos-role-box duties">
                    <h4>
                      <FileText size={16} /> Nghĩa vụ
                    </h4>
                    <ul className="tos-list">
                      <li>
                        Thực hiện trung thực các bài kiểm tra, bài tập lập trình và dự án thực tế;
                        không sao chép, gian lận hoặc nhờ người khác làm thay nhằm lấy chứng nhận kỹ
                        năng ảo.
                      </li>
                      <li>
                        Tôn trọng thời gian và lịch hẹn đã đặt với Mentor; tuân thủ quy định hủy/đổi
                        lịch của Nền tảng.
                      </li>
                      <li>
                        Tự chịu trách nhiệm kiểm tra tính chính xác của CV/Portfolio (kể cả phần do
                        AI hỗ trợ tạo) trước khi gửi cho Nhà tuyển dụng.
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* 4.2 Mentor */}
              <div className="tos-role-panel">
                <div className="tos-role-head">
                  <Compass size={19} />
                  <h3>4.2. Đối với Cố vấn / Giảng viên (Mentor Portal)</h3>
                </div>
                <div className="tos-role-columns">
                  <div className="tos-role-box rights">
                    <h4>
                      <CheckCircle2 size={16} /> Quyền lợi
                    </h4>
                    <p>
                      Được quản lý hồ sơ chuyên gia, xuất bản khóa học và bộ câu hỏi (Quiz), thiết
                      lập lịch rảnh (Availability), tổ chức các buổi cố vấn video 1-1, theo dõi
                      thống kê doanh thu và rút thu nhập về tài khoản theo chính sách chia sẻ doanh
                      thu của Skillverse.
                    </p>
                  </div>
                  <div className="tos-role-box duties">
                    <h4>
                      <FileText size={16} /> Nghĩa vụ
                    </h4>
                    <ul className="tos-list">
                      <li>
                        Đảm bảo nội dung khóa học, tài liệu giảng dạy và tư vấn chuyên môn có chất
                        lượng, chính xác và không vi phạm bản quyền của bên thứ ba.
                      </li>
                      <li>
                        Đánh giá công tâm, khách quan năng lực và dự án của Học viên khi xác thực
                        Skill Wallet.
                      </li>
                      <li>
                        Thực hiện đúng cam kết về thời gian và chất lượng trong các buổi cố vấn đã
                        nhận lịch.
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* 4.3 Doanh nghiệp */}
              <div className="tos-role-panel">
                <div className="tos-role-head">
                  <Building2 size={19} />
                  <h3>4.3. Đối với Doanh nghiệp / Nhà tuyển dụng (Business Portal)</h3>
                </div>
                <div className="tos-role-columns">
                  <div className="tos-role-box rights">
                    <h4>
                      <CheckCircle2 size={16} /> Quyền lợi
                    </h4>
                    <p>
                      Được đăng tin tuyển dụng, dự án thực tập/micro-jobs, xem xét hồ sơ ứng viên,
                      tra cứu Skill Wallet đã xác thực và quản lý trạng thái tuyển dụng.
                    </p>
                  </div>
                  <div className="tos-role-box duties">
                    <h4>
                      <FileText size={16} /> Nghĩa vụ
                    </h4>
                    <ul className="tos-list">
                      <li>
                        Đăng tải thông tin tuyển dụng và mô tả công việc (JD) minh bạch, hợp pháp;
                        không thu phí bất hợp pháp từ ứng viên hoặc đăng tin lừa đảo, đa cấp biến
                        tướng.
                      </li>
                      <li>
                        Bảo mật thông tin cá nhân và hồ sơ năng lực của ứng viên; chỉ sử dụng dữ
                        liệu ứng viên cho mục đích tuyển dụng/hợp tác công việc thực tế.
                      </li>
                      <li>
                        Thanh toán đầy đủ, đúng hạn giá trị công việc đối với các micro-jobs/dự án
                        freelance thông qua cơ chế Ký quỹ (Escrow) của Nền tảng.
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>

          {/* ĐIỀU 5 */}
          <motion.section
            id="dieu-5"
            className="tos-article"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="tos-article-header">
              <div className="tos-article-icon">
                <Cpu size={20} />
              </div>
              <div>
                <span className="tos-article-label">ĐIỀU 5</span>
                <h2 className="tos-article-title">
                  QUY ĐỊNH VỀ CÔNG CỤ TRÍ TUỆ NHÂN TẠO (MEOWL AI &amp; HỆ THỐNG AI/RAG)
                </h2>
              </div>
            </div>

            <div className="tos-article-body">
              <div className="tos-clause">
                <span className="tos-clause-num">5.1.</span>
                <p>
                  <strong>Phạm vi hỗ trợ của AI:</strong> Hệ thống AI nội bộ của Skillverse (bao gồm
                  Trợ lý Meowl AI, AI Career Advisor/Expert Chat, AI Roadmap Builder, công cụ chấm
                  điểm tự động và tạo CV/Portfolio tự động) sử dụng mô hình ngôn ngữ lớn và kỹ thuật
                  truy xuất dữ liệu (RAG) để cá nhân hóa trải nghiệm học tập và định hướng nghề
                  nghiệp.
                </p>
              </div>

              <div className="tos-clause tos-callout-info">
                <span className="tos-clause-num">5.2.</span>
                <p>
                  <strong>Tính chất tham khảo:</strong> Các gợi ý nghề nghiệp, lộ trình học tập,
                  phản hồi mã nguồn/dự án và nội dung CV do AI tạo ra chỉ mang tính chất hỗ trợ và
                  tham khảo. Skillverse không cam kết kết quả AI là chính xác tuyệt đối 100% và
                  không đảm bảo việc sử dụng công cụ AI sẽ chắc chắn mang lại việc làm hoặc mức thu
                  nhập cụ thể.
                </p>
              </div>

              <div className="tos-clause">
                <span className="tos-clause-num">5.3.</span>
                <p>
                  <strong>Giới hạn sử dụng:</strong> Người dùng không được lợi dụng công cụ AI để
                  tạo nội dung vi phạm pháp luật, tấn công kỹ thuật (prompt injection), khai thác dữ
                  liệu hệ thống (scraping) hoặc chia sẻ tài khoản vượt quá hạn mức
                  (requests/roadmaps) của gói dịch vụ đã đăng ký.
                </p>
              </div>
            </div>
          </motion.section>

          {/* ĐIỀU 6 */}
          <motion.section
            id="dieu-6"
            className="tos-article"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="tos-article-header">
              <div className="tos-article-icon">
                <Award size={20} />
              </div>
              <div>
                <span className="tos-article-label">ĐIỀU 6</span>
                <h2 className="tos-article-title">
                  KHÓA HỌC, THỰC HÀNH DỰ ÁN, CHỨNG CHỈ VÀ SKILL WALLET
                </h2>
              </div>
            </div>

            <div className="tos-article-body">
              <div className="tos-clause">
                <span className="tos-clause-num">6.1.</span>
                <p>
                  <strong>Kiểm duyệt nội dung:</strong> Mọi khóa học và bài kiểm tra do Mentor tạo
                  ra phải trải qua quy trình kiểm duyệt (Publish Workflow / Course Moderation) của
                  Quản trị viên Skillverse trước khi hiển thị công khai.
                </p>
              </div>

              <div className="tos-clause">
                <span className="tos-clause-num">6.2.</span>
                <p>
                  <strong>Giá trị của Chứng chỉ &amp; Skill Wallet:</strong> Chứng chỉ hoàn thành
                  khóa học và thẻ năng lực trên Skill Wallet phản ánh quá trình học tập, kết quả bài
                  kiểm tra và dự án thực tế được xác thực trên hệ thống Skillverse. Chứng chỉ của
                  Skillverse là chứng nhận kỹ năng nghề nghiệp thực chiến, không thay thế bằng cấp
                  thuộc hệ thống giáo dục quốc dân do cơ quan nhà nước cấp (trừ trường hợp có thỏa
                  thuận liên kết công bố riêng).
                </p>
              </div>

              <div className="tos-clause tos-callout-warning">
                <span className="tos-clause-num">6.3.</span>
                <p>
                  <strong>Thu hồi xác thực:</strong> Skillverse có toàn quyền hủy bỏ hoặc thu hồi
                  chứng chỉ và huy hiệu xác thực trên Skill Wallet nếu phát hiện Người dùng có hành
                  vi gian lận, đạo văn hoặc thông đồng làm sai lệch kết quả đánh giá.
                </p>
              </div>
            </div>
          </motion.section>

          {/* ĐIỀU 7 */}
          <motion.section
            id="dieu-7"
            className="tos-article"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="tos-article-header">
              <div className="tos-article-icon">
                <Briefcase size={20} />
              </div>
              <div>
                <span className="tos-article-label">ĐIỀU 7</span>
                <h2 className="tos-article-title">
                  KẾT NỐI VIỆC LÀM, MICRO-JOBS VÀ CƠ CHẾ KÝ QUỸ (PAYOS ESCROW)
                </h2>
              </div>
            </div>

            <div className="tos-article-body">
              <div className="tos-clause">
                <span className="tos-clause-num">7.1.</span>
                <p>
                  <strong>Vai trò trung gian:</strong> Skillverse đóng vai trò là nền tảng công nghệ
                  kết nối giữa Học viên (ứng viên/freelancer) và Doanh nghiệp (nhà tuyển dụng), cũng
                  như giữa Học viên và Mentor. Skillverse không phải là người sử dụng lao động của
                  Học viên hay Mentor và không chịu trách nhiệm trực tiếp về các quan hệ lao động
                  phát sinh ngoài phạm vi Nền tảng.
                </p>
              </div>

              <div className="tos-clause">
                <span className="tos-clause-num">7.2.</span>
                <div className="tos-clause-stack">
                  <p>
                    <strong>Cơ chế Bảo vệ Ký quỹ (PayOS Escrow):</strong>
                  </p>
                  <div className="tos-escrow-steps">
                    <div className="tos-escrow-card">
                      <span className="tos-step-badge">Bước 1 • Tạm giữ an toàn</span>
                      <p>
                        Đối với các giao dịch đặt lịch cố vấn 1-1 và các dự án freelance/micro-jobs
                        được thực hiện qua Nền tảng, khoản thanh toán của bên mua dịch vụ (Học viên
                        hoặc Doanh nghiệp) sẽ được tạm giữ an toàn trong hệ thống Ký quỹ (Escrow)
                        thông qua cổng thanh toán PayOS.
                      </p>
                    </div>
                    <div className="tos-escrow-card">
                      <span className="tos-step-badge">Bước 2 • Giải ngân minh bạch</span>
                      <p>
                        Tiền ký quỹ chỉ được giải ngân vào Ví nội bộ của Mentor hoặc Học viên thực
                        hiện dự án sau khi buổi cố vấn/hạng mục công việc hoàn tất theo thỏa thuận
                        và không có khiếu nại hợp lệ trong thời hạn quy định.
                      </p>
                    </div>
                    <div className="tos-escrow-card">
                      <span className="tos-step-badge">Bước 3 • Phân xử tranh chấp</span>
                      <p>
                        Trường hợp phát sinh tranh chấp về chất lượng hoặc tiến độ, Skillverse sẽ
                        tạm phong tỏa khoản ký quỹ và làm trung gian phân xử dựa trên bằng chứng lưu
                        trữ trên hệ thống (lịch sử chat, biên bản buổi học, sản phẩm bàn giao).
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="tos-clause tos-callout-warning">
                <span className="tos-clause-num">7.3.</span>
                <p>
                  <strong>Chống lách nền tảng (Anti-Circumvention):</strong> Người dùng không được
                  cố tình trao đổi thông tin nhằm giao dịch, thanh toán trực tiếp bên ngoài hệ thống
                  đối với các phiên cố vấn hoặc micro-jobs được kết nối từ Skillverse để trốn tránh
                  phí dịch vụ/hoa hồng. Mọi giao dịch tự phát bên ngoài Nền tảng sẽ không được bảo
                  vệ bởi cơ chế PayOS Escrow và có thể dẫn đến khóa tài khoản.
                </p>
              </div>
            </div>
          </motion.section>

          {/* ĐIỀU 8 */}
          <motion.section
            id="dieu-8"
            className="tos-article"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="tos-article-header">
              <div className="tos-article-icon">
                <CreditCard size={20} />
              </div>
              <div>
                <span className="tos-article-label">ĐIỀU 8</span>
                <h2 className="tos-article-title">
                  GÓI DỊCH VỤ, THANH TOÁN, CHIA SẺ DOANH THU VÀ RÚT TIỀN
                </h2>
              </div>
            </div>

            <div className="tos-article-body">
              <div className="tos-subblock">
                <h3>8.1. Các gói thành viên (Freemium &amp; Premium Subscription)</h3>
                <ul className="tos-list">
                  <li>
                    Skillverse cung cấp phiên bản miễn phí và các gói nâng cấp trả phí theo chu kỳ
                    (hiện có các cấp độ như <strong>Student Package</strong>,{' '}
                    <strong>Skill+</strong> và <strong>Mentor Pro</strong>, với mức giá tham khảo từ{' '}
                    <strong>29.000 VNĐ đến 249.000 VNĐ/tháng</strong>).
                  </li>
                  <li>
                    Quyền lợi chi tiết của từng gói (số lượt hỏi đáp AI/Expert Chat, số lượng AI
                    Roadmap được tạo, tính năng Portfolio AI, huy hiệu Crown Profile
                    Silver/Gold/Diamond luxury) được công bố công khai và cập nhật tại trang{' '}
                    <Link to="/premium" className="tos-inline-link">
                      skillverse.vn/premium
                    </Link>{' '}
                    tại thời điểm Người dùng thực hiện thanh toán.
                  </li>
                  <li>
                    Skillverse có quyền điều chỉnh mức giá hoặc cấu trúc quyền lợi gói cước và sẽ
                    thông báo trước cho Người dùng; sự thay đổi không ảnh hưởng đến chu kỳ gói mà
                    Người dùng đã thanh toán thành công trước đó.
                  </li>
                </ul>
              </div>

              <div className="tos-subblock">
                <h3>8.2. Phí dịch vụ Doanh nghiệp và Hoa hồng nền tảng</h3>
                <p>
                  Doanh nghiệp sử dụng Nền tảng có thể phải thanh toán phí đăng tin tuyển dụng, gói
                  đăng ký dành cho doanh nghiệp hoặc phí hoa hồng kết nối tuyển dụng/freelance theo
                  biểu phí hiện hành được thỏa thuận hoặc niêm yết trên Nền tảng.
                </p>
              </div>

              <div className="tos-subblock">
                <h3>8.3. Chia sẻ doanh thu và Rút tiền (Dành cho Mentor &amp; Freelancer)</h3>
                <div className="tos-revenue-banner">
                  <div className="tos-rev-metric">
                    <span className="tos-rev-value">80%</span>
                    <span className="tos-rev-label">Mentor hưởng doanh thu</span>
                  </div>
                  <div className="tos-rev-sep" />
                  <div className="tos-rev-metric">
                    <span className="tos-rev-value muted">20%</span>
                    <span className="tos-rev-label">Phí vận hành Skillverse</span>
                  </div>
                </div>
                <ul className="tos-list">
                  <li>
                    <strong>Tỷ lệ chia sẻ doanh thu:</strong> Đối với các hoạt động giảng dạy/cố
                    vấn hợp lệ trên Nền tảng, Mentor được hưởng <strong>80%</strong> doanh thu (sau
                    khi trừ các khoản thuế/phí cổng thanh toán theo quy định, nếu có); Skillverse
                    thu <strong>20%</strong> phí vận hành nền tảng.
                  </li>
                  <li>
                    <strong>Quy trình rút tiền:</strong> Số dư khả dụng trong Ví nội bộ có thể được
                    yêu cầu rút về tài khoản ngân hàng chính chủ đã xác minh KYC. Mọi lệnh rút tiền
                    sẽ được bộ phận Tài chính/Quản trị viên Skillverse kiểm tra và phê duyệt theo
                    lịch xử lý định kỳ.
                  </li>
                  <li>
                    <strong>Nghĩa vụ thuế:</strong> Mentor và Người dùng có thu nhập từ Nền tảng tự
                    chịu trách nhiệm kê khai và nộp các loại thuế thu nhập cá nhân (hoặc để
                    Skillverse khấu trừ tại nguồn theo quy định pháp luật thuế Việt Nam hiện hành).
                  </li>
                </ul>
              </div>

              <div className="tos-subblock">
                <h3>8.4. Chính sách hoàn tiền và Hủy gói</h3>
                <ul className="tos-list">
                  <li>
                    Các gói Subscription đã kích hoạt thành công và đã sử dụng quyền lợi (như lượt
                    chat AI, tạo Roadmap) về nguyên tắc không được hoàn tiền, trừ trường hợp phát
                    sinh lỗi kỹ thuật nghiêm trọng từ phía hệ thống Skillverse khiến Người dùng
                    không thể sử dụng dịch vụ trong thời gian dài hoặc bị trừ tiền trùng lặp.
                  </li>
                  <li>
                    Đối với lịch cố vấn 1-1 đã thanh toán qua Escrow, chính sách hoàn tiền sẽ áp
                    dụng nếu Mentor hủy lịch, không tham gia buổi học hoặc Học viên hủy lịch đúng
                    thời hạn báo trước theo quy định của hệ thống.
                  </li>
                </ul>
              </div>
            </div>
          </motion.section>

          {/* ĐIỀU 9 */}
          <motion.section
            id="dieu-9"
            className="tos-article"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="tos-article-header">
              <div className="tos-article-icon">
                <Coins size={20} />
              </div>
              <div>
                <span className="tos-article-label">ĐIỀU 9</span>
                <h2 className="tos-article-title">
                  CƠ CHẾ TRÒ CHƠI HÓA (GAMIFICATION), COIN WALLET VÀ MEOWL SHOP
                </h2>
              </div>
            </div>

            <div className="tos-article-body">
              <div className="tos-clause">
                <span className="tos-clause-num">9.1.</span>
                <p>
                  Người dùng có thể tích lũy điểm thưởng/Coin thông qua các hoạt động học tập, hoàn
                  thành lộ trình hoặc tương tác hợp lệ trên Nền tảng để đổi vật phẩm trang trí (như
                  Skin tùy biến) tại Meowl Shop.
                </p>
              </div>
              <div className="tos-clause">
                <span className="tos-clause-num">9.2.</span>
                <p>
                  Coin và các vật phẩm trong Meowl Shop chỉ có giá trị sử dụng nội bộ trong hệ sinh
                  thái Skillverse, <strong>không có giá trị quy đổi thành tiền mặt</strong>, không
                  được mua bán, chuyển nhượng giữa các tài khoản dưới mọi hình thức.
                </p>
              </div>
              <div className="tos-clause">
                <span className="tos-clause-num">9.3.</span>
                <p>
                  Skillverse có quyền điều chỉnh cơ chế tính điểm (Config Points), danh mục vật phẩm
                  hoặc thu hồi Coin nếu phát hiện lỗi hệ thống hoặc hành vi gian lận tích điểm.
                </p>
              </div>
            </div>
          </motion.section>

          {/* ĐIỀU 10 */}
          <motion.section
            id="dieu-10"
            className="tos-article"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="tos-article-header">
              <div className="tos-article-icon">
                <Copyright size={20} />
              </div>
              <div>
                <span className="tos-article-label">ĐIỀU 10</span>
                <h2 className="tos-article-title">QUYỀN SỞ HỮU TRÍ TUỆ (IP)</h2>
              </div>
            </div>

            <div className="tos-article-body">
              <div className="tos-two-col">
                <div className="tos-info-panel">
                  <h3>10.1. Tài sản của Skillverse</h3>
                  <p>
                    Toàn bộ mã nguồn (Web, Mobile, Backend, AI Gateway), giao diện thiết kế, logo,
                    thương hiệu Skillverse, linh vật Meowl, hệ thống phân loại nghề nghiệp (Career
                    Taxonomy), mẫu lộ trình (Roadmap Templates), ngân hàng câu hỏi gốc và cơ sở tri
                    thức do Skillverse xây dựng đều thuộc quyền sở hữu trí tuệ độc quyền của
                    Skillverse. Nghiêm cấm mọi hành vi sao chép, dịch ngược mã nguồn, phân phối lại
                    hoặc sử dụng cho mục đích thương mại khi chưa có văn bản chấp thuận.
                  </p>
                </div>

                <div className="tos-info-panel">
                  <h3>10.2. Nội dung do Người dùng tạo (User-Generated Content)</h3>
                  <ul className="tos-list">
                    <li>
                      <strong>Học viên:</strong> Giữ quyền sở hữu đối với mã nguồn dự án cá nhân,
                      bài làm, CV và nội dung tải lên Portfolio. Bằng việc sử dụng Nền tảng, Học
                      viên cấp cho Skillverse quyền lưu trữ, xử lý bằng AI (phục vụ chấm điểm, gợi ý
                      lộ trình, tạo CV) và hiển thị công khai hồ sơ nếu Học viên bật chế độ chia sẻ
                      cho nhà tuyển dụng.
                    </li>
                    <li>
                      <strong>Mentor:</strong> Giữ quyền sở hữu trí tuệ đối với nội dung khóa học và
                      bài giảng gốc do mình sáng tạo, đồng thời cấp cho Skillverse quyền không độc
                      quyền để lưu trữ, hiển thị, phân phối và quảng bá khóa học đó trên Nền tảng
                      trong thời gian hợp tác.
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </motion.section>

          {/* ĐIỀU 11 */}
          <motion.section
            id="dieu-11"
            className="tos-article"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="tos-article-header">
              <div className="tos-article-icon danger">
                <ShieldAlert size={20} />
              </div>
              <div>
                <span className="tos-article-label">ĐIỀU 11</span>
                <h2 className="tos-article-title">
                  HÀNH VI BỊ NGHIÊM CẤM VÀ KIỂM DUYỆT NỘI DUNG
                </h2>
              </div>
            </div>

            <div className="tos-article-body">
              <p className="tos-lead">
                Người dùng tuyệt đối không được thực hiện các hành vi sau trên Nền tảng:
              </p>

              <div className="tos-prohibited-box">
                <ul className="tos-prohibited-list">
                  <li>
                    <XCircle size={17} className="tos-x-icon" />
                    <span>
                      Đăng tải nội dung vi phạm pháp luật Việt Nam, thuần phong mỹ tục, kích động
                      thù địch, quấy rối, xúc phạm danh dự nhân phẩm người khác hoặc truyền bá thông
                      tin sai sự thật.
                    </span>
                  </li>
                  <li>
                    <XCircle size={17} className="tos-x-icon" />
                    <span>
                      Đăng tải khóa học sao chép trái phép, tin tuyển dụng giả mạo, lừa đảo tài chính
                      hoặc chứa mã độc/liên kết độc hại.
                    </span>
                  </li>
                  <li>
                    <XCircle size={17} className="tos-x-icon" />
                    <span>
                      Can thiệp, tấn công hệ thống máy chủ, khai thác lỗ hổng bảo mật, sử dụng
                      bot/công cụ tự động để thu thập dữ liệu (crawling/scraping) trái phép.
                    </span>
                  </li>
                  <li>
                    <XCircle size={17} className="tos-x-icon" />
                    <span>
                      Gian lận trong thanh toán, rửa tiền qua Ví nội bộ, hoặc thao túng hệ thống đánh
                      giá/xếp hạng (Reviews/Ratings).
                    </span>
                  </li>
                </ul>
              </div>

              <p className="tos-note">
                Quản trị viên Skillverse có quyền chủ động kiểm duyệt, gỡ bỏ nội dung vi phạm
                (Course Mod, Job Mod) và tiếp nhận báo cáo vi phạm (Reports/Violations) từ cộng đồng
                để xử lý kịp thời mà không cần báo trước.
              </p>
            </div>
          </motion.section>

          {/* ĐIỀU 12 */}
          <motion.section
            id="dieu-12"
            className="tos-article"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="tos-article-header">
              <div className="tos-article-icon">
                <Lock size={20} />
              </div>
              <div>
                <span className="tos-article-label">ĐIỀU 12</span>
                <h2 className="tos-article-title">BẢO MẬT THÔNG TIN VÀ DỮ LIỆU CÁ NHÂN</h2>
              </div>
            </div>

            <div className="tos-article-body">
              <div className="tos-clause">
                <span className="tos-clause-num">12.1.</span>
                <p>
                  Skillverse cam kết bảo vệ dữ liệu cá nhân của Người dùng tuân thủ theo quy định
                  của pháp luật Việt Nam (bao gồm{' '}
                  <strong>Nghị định 13/2023/NĐ-CP về Bảo vệ dữ liệu cá nhân</strong>) và{' '}
                  <Link to="/privacy-policy" className="tos-inline-link">
                    Chính sách Bảo mật công bố tại skillverse.vn/privacy-policy
                  </Link>
                  .
                </p>
              </div>
              <div className="tos-clause">
                <span className="tos-clause-num">12.2.</span>
                <p>
                  Hệ thống AI nội bộ của Skillverse được triển khai trên máy chủ độc lập nhằm tăng
                  cường kiểm soát an toàn dữ liệu và hạn chế rò rỉ dữ liệu người dùng ra các bên thứ
                  ba không kiểm soát.
                </p>
              </div>
            </div>
          </motion.section>

          {/* ĐIỀU 13 */}
          <motion.section
            id="dieu-13"
            className="tos-article"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="tos-article-header">
              <div className="tos-article-icon">
                <AlertTriangle size={20} />
              </div>
              <div>
                <span className="tos-article-label">ĐIỀU 13</span>
                <h2 className="tos-article-title">
                  MIỄN TRỪ TRÁCH NHIỆM VÀ GIỚI HẠN TRÁCH NHIỆM PHÁP LÝ
                </h2>
              </div>
            </div>

            <div className="tos-article-body">
              <div className="tos-clause">
                <span className="tos-clause-num">13.1.</span>
                <p>
                  Nền tảng được cung cấp trên cơ sở <strong>&ldquo;nguyên trạng&rdquo; (as-is)</strong>{' '}
                  và <strong>&ldquo;sẵn có&rdquo; (as-available)</strong>. Skillverse nỗ lực duy trì
                  hệ thống ổn định, nhưng không đảm bảo Nền tảng sẽ hoàn toàn không bao giờ bị gián
                  đoạn, bảo trì đột xuất hoặc gặp sự cố ngoài tầm kiểm soát (thiên tai, sự cố hạ
                  tầng mạng viễn thông, tấn công mạng diện rộng).
                </p>
              </div>
              <div className="tos-clause">
                <span className="tos-clause-num">13.2.</span>
                <p>
                  Skillverse không chịu trách nhiệm đối với các thiệt hại gián tiếp, tổn thất cơ hội
                  kinh doanh hoặc tranh chấp cá nhân phát sinh từ các giao dịch, thỏa thuận lao động
                  được thực hiện ngoài phạm vi kiểm soát của Nền tảng. Trong mọi trường hợp, tổng
                  mức trách nhiệm bồi thường tối đa của Skillverse (nếu có) không vượt quá tổng số
                  phí dịch vụ mà Người dùng đã thanh toán trực tiếp cho Skillverse trong vòng{' '}
                  <strong>03 (ba) tháng gần nhất</strong> trước thời điểm phát sinh sự kiện.
                </p>
              </div>
            </div>
          </motion.section>

          {/* ĐIỀU 14 */}
          <motion.section
            id="dieu-14"
            className="tos-article"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="tos-article-header">
              <div className="tos-article-icon">
                <Gavel size={20} />
              </div>
              <div>
                <span className="tos-article-label">ĐIỀU 14</span>
                <h2 className="tos-article-title">
                  TẠM NGƯNG, CHẤM DỨT TÀI KHOẢN VÀ GIẢI QUYẾT TRANH CHẤP
                </h2>
              </div>
            </div>

            <div className="tos-article-body">
              <div className="tos-clause">
                <span className="tos-clause-num">14.1.</span>
                <p>
                  <strong>Tạm ngưng / Chấm dứt:</strong> Skillverse có quyền cảnh cáo, tạm khóa hoặc
                  chấm dứt vĩnh viễn tài khoản của Người dùng nếu phát hiện hành vi vi phạm nghiêm
                  trọng Điều khoản này, có yêu cầu từ cơ quan nhà nước có thẩm quyền, hoặc nhằm bảo
                  vệ an toàn cho cộng đồng Người dùng.
                </p>
              </div>
              <div className="tos-clause">
                <span className="tos-clause-num">14.2.</span>
                <p>
                  <strong>Giải quyết tranh chấp:</strong> Mọi khiếu nại, tranh chấp phát sinh giữa
                  Người dùng với nhau hoặc giữa Người dùng với Skillverse sẽ được ưu tiên giải quyết
                  thông qua kênh <strong>Support Tickets</strong> trên hệ thống và thương lượng, hòa
                  giải trên tinh thần thiện chí trong thời hạn <strong>30 ngày</strong>. Trường hợp
                  không thể hòa giải, tranh chấp sẽ được đưa ra giải quyết tại{' '}
                  <strong>Tòa án nhân dân có thẩm quyền tại Thành phố Hồ Chí Minh, Việt Nam</strong>.
                </p>
              </div>
            </div>
          </motion.section>

          {/* ĐIỀU 15 */}
          <motion.section
            id="dieu-15"
            className="tos-article"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="tos-article-header">
              <div className="tos-article-icon">
                <RefreshCw size={20} />
              </div>
              <div>
                <span className="tos-article-label">ĐIỀU 15</span>
                <h2 className="tos-article-title">SỬA ĐỔI ĐIỀU KHOẢN VÀ LUẬT ÁP DỤNG</h2>
              </div>
            </div>

            <div className="tos-article-body">
              <div className="tos-clause">
                <span className="tos-clause-num">15.1.</span>
                <p>
                  Skillverse có quyền cập nhật, sửa đổi Điều khoản Sử dụng này theo sự phát triển
                  của sản phẩm hoặc thay đổi của pháp luật. Phiên bản cập nhật sẽ được đăng tải tại{' '}
                  <Link to="/terms-of-service" className="tos-inline-link">
                    skillverse.vn/terms-of-service
                  </Link>{' '}
                  và thông báo qua Email/Nền tảng. Việc Người dùng tiếp tục sử dụng Nền tảng sau
                  ngày Điều khoản mới có hiệu lực đồng nghĩa với việc chấp thuận các nội dung sửa
                  đổi.
                </p>
              </div>
              <div className="tos-clause">
                <span className="tos-clause-num">15.2.</span>
                <p>
                  Điều khoản Sử dụng này được điều chỉnh và giải thích theo{' '}
                  <strong>pháp luật nước Cộng hòa Xã hội Chủ nghĩa Việt Nam</strong>.
                </p>
              </div>
            </div>
          </motion.section>

          {/* ĐIỀU 16 */}
          <motion.section
            id="dieu-16"
            className="tos-article tos-article-contact"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="tos-article-header">
              <div className="tos-article-icon gold">
                <Building2 size={20} />
              </div>
              <div>
                <span className="tos-article-label">ĐIỀU 16</span>
                <h2 className="tos-article-title">THÔNG TIN LIÊN HỆ VÀ HỖ TRỢ</h2>
              </div>
            </div>

            <div className="tos-article-body">
              <p className="tos-lead">
                Mọi thắc mắc, khiếu nại hoặc yêu cầu hỗ trợ liên quan đến Điều khoản Sử dụng, vui
                lòng liên hệ với Skillverse qua các kênh chính thức sau:
              </p>

              <div className="tos-contact-grid">
                <div className="tos-contact-card">
                  <Building2 size={18} className="tos-contact-icon" />
                  <div>
                    <span className="tos-contact-label">Đơn vị vận hành</span>
                    <strong>Skillverse</strong>
                  </div>
                </div>

                <div className="tos-contact-card tos-contact-wide">
                  <MapPin size={18} className="tos-contact-icon" />
                  <div>
                    <span className="tos-contact-label">Địa chỉ</span>
                    <strong>
                      Lô E2a-7, Đường D1, Phường Long Thạnh Mỹ, Thành phố Thủ Đức, Thành phố Hồ Chí
                      Minh, Việt Nam
                    </strong>
                  </div>
                </div>

                <a href="mailto:tranxuantin1234@gmail.com" className="tos-contact-card tos-clickable">
                  <Mail size={18} className="tos-contact-icon" />
                  <div>
                    <span className="tos-contact-label">Hỗ trợ kỹ thuật &amp; tài khoản</span>
                    <strong>tranxuantin1234@gmail.com</strong>
                  </div>
                </a>

                <a
                  href="mailto:skillverse.contact@gmail.com"
                  className="tos-contact-card tos-clickable"
                >
                  <Mail size={18} className="tos-contact-icon" />
                  <div>
                    <span className="tos-contact-label">Liên hệ công việc, hợp tác &amp; cộng đồng</span>
                    <strong>skillverse.contact@gmail.com</strong>
                  </div>
                </a>

                <a href="tel:0931430662" className="tos-contact-card tos-clickable">
                  <Phone size={18} className="tos-contact-icon" />
                  <div>
                    <span className="tos-contact-label">Hotline</span>
                    <strong>0931 430 662</strong>
                  </div>
                </a>

                <a
                  href="https://skillverse.vn"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tos-contact-card tos-clickable"
                >
                  <Globe size={18} className="tos-contact-icon" />
                  <div>
                    <span className="tos-contact-label">Website chính thức</span>
                    <strong>https://skillverse.vn</strong>
                  </div>
                </a>

                <Link to="/help-center" className="tos-contact-card tos-clickable">
                  <HelpCircle size={18} className="tos-contact-icon" />
                  <div>
                    <span className="tos-contact-label">Trung tâm trợ giúp</span>
                    <strong>https://skillverse.vn/help-center</strong>
                  </div>
                </Link>
              </div>
            </div>
          </motion.section>

          {/* Formal Document Footer */}
          <footer className="tos-doc-footer">
            <div className="tos-doc-seal">
              <Wallet size={16} />
              <span>Hiệu lực áp dụng từ Tháng 12 năm 2026</span>
            </div>
            <p>© {new Date().getFullYear()} Skillverse. Bảo lưu mọi quyền sở hữu trí tuệ.</p>
          </footer>
        </main>
      </div>

      {/* Floating Scroll to Top Button */}
      {showScrollTop && (
        <motion.button
          type="button"
          className="tos-scroll-top"
          onClick={scrollToTop}
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.85 }}
          aria-label="Cuộn lên đầu trang"
          title="Lên đầu trang"
        >
          <ArrowUp size={18} />
        </motion.button>
      )}
    </div>
  );
};

export default TermOfService;
