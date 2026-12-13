import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import {
  ShieldCheck,
  FileText,
  Database,
  Target,
  ScanFace,
  Cpu,
  Share2,
  Server,
  UserCheck,
  Cookie,
  Scale,
  Receipt,
  ShieldAlert,
  Wrench,
  Building2,
  Mail,
  Phone,
  MapPin,
  Globe,
  HelpCircle,
  Calendar,
  ChevronRight,
  List,
  ArrowUp,
  CheckCircle2,
  XCircle,
  Clock,
  Lock,
  Layers,
  AlertTriangle,
} from 'lucide-react';
import '../../styles/Privacy&Policy.css';
import { useSeoMeta } from '../../hooks/useSeoMeta';

interface NavItem {
  id: string;
  num: string;
  title: string;
  part: 'I' | 'II';
}

const POLICY_NAV: NavItem[] = [
  // Phần I: Chính sách Bảo mật
  { id: 'p1-dieu-1', num: '01', title: 'Phạm vi & Sự đồng ý', part: 'I' },
  { id: 'p1-dieu-2', num: '02', title: 'Phân loại dữ liệu thu thập', part: 'I' },
  { id: 'p1-dieu-3', num: '03', title: 'Mục đích xử lý dữ liệu', part: 'I' },
  { id: 'p1-dieu-4', num: '04', title: 'Quy trình eKYC không lưu ảnh', part: 'I' },
  { id: 'p1-dieu-5', num: '05', title: 'Bảo mật hệ thống AI nội bộ', part: 'I' },
  { id: 'p1-dieu-6', num: '06', title: 'Chia sẻ với bên thứ ba', part: 'I' },
  { id: 'p1-dieu-7', num: '07', title: 'Hạ tầng & Thời gian lưu trữ', part: 'I' },
  { id: 'p1-dieu-8', num: '08', title: 'Quyền chủ thể (NĐ 13/2023)', part: 'I' },
  { id: 'p1-dieu-9', num: '09', title: 'Chính sách Cookie', part: 'I' },
  // Phần II: Chính sách Vận hành chung
  { id: 'p2-muc-1', num: 'M1', title: 'Ký quỹ Escrow & Tranh chấp', part: 'II' },
  { id: 'p2-muc-2', num: 'M2', title: 'Hủy lịch, Hoàn tiền & Rút tiền', part: 'II' },
  { id: 'p2-muc-3', num: 'M3', title: 'Kiểm duyệt & Cộng đồng', part: 'II' },
  { id: 'p2-muc-4', num: 'M4', title: 'Bảo trì & Bảo lưu quyền lợi', part: 'II' },
  { id: 'p2-muc-5', num: 'M5', title: 'Liên hệ pháp lý & Dữ liệu', part: 'II' },
];

const QUICK_HIGHLIGHTS = [
  {
    icon: ScanFace,
    label: 'Zero Image Retention',
    value: '0 giây lưu ảnh CCCD',
    desc: 'Ảnh CCCD chỉ bóc tách OCR trong RAM và hủy tức thì.',
  },
  {
    icon: Cpu,
    label: 'Local AI & RAG',
    value: 'Máy chủ GPU độc lập',
    desc: 'Dữ liệu học tập & CV không gửi ra dịch vụ AI công cộng.',
  },
  {
    icon: ShieldCheck,
    label: 'PayOS Escrow',
    value: 'Bảo vệ giao dịch 100%',
    desc: 'Tạm giữ ký quỹ an toàn cho Mentorship 1-1 & Micro-jobs.',
  },
  {
    icon: Clock,
    label: 'Nghị định 13/2023',
    value: 'Phản hồi trong 72 giờ',
    desc: 'Cam kết xử lý quyền truy cập, chỉnh sửa hoặc xóa dữ liệu.',
  },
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
    transition: { staggerChildren: 0.05, delayChildren: 0.02 },
  },
};

const heroItem = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.26, ease: 'easeOut' as const },
  },
};

const PrivacyPolicy: React.FC = () => {
  useSeoMeta({
    title: 'Chính sách Bảo mật Dữ liệu & Vận hành | SkillVerse',
    description: 'Chính sách bảo mật dữ liệu cá nhân theo Nghị định 13/2023/NĐ-CP và cam kết Zero Image Retention cho xác minh eKYC trên SkillVerse.',
    canonical: '/privacy-policy',
  });
  const [activeId, setActiveId] = useState<string>('p1-dieu-1');
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);
  const [mobileTocOpen, setMobileTocOpen] = useState<boolean>(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 480);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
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
      { rootMargin: '-18% 0px -65% 0px', threshold: 0.05 }
    );

    POLICY_NAV.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveId(id);
      setMobileTocOpen(false);
    }
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const partINav = POLICY_NAV.filter((item) => item.part === 'I');
  const partIINav = POLICY_NAV.filter((item) => item.part === 'II');

  return (
    <div className="pp-page">
      {/* Reading Progress Bar */}
      <motion.div className="pp-progress-bar" style={{ scaleX }} />

      {/* Skillverse Galaxy / Holographic Ambient Background */}
      <div className="pp-bg-effects" aria-hidden="true">
        <div className="pp-grid-overlay" />
        <div className="pp-glow-orb pp-orb-1" />
        <div className="pp-glow-orb pp-orb-2" />
      </div>

      {/* HERO SECTION */}
      <header className="pp-hero">
        <motion.div
          className="pp-hero-inner"
          variants={heroStagger}
          initial="hidden"
          animate="visible"
        >
          <motion.div className="pp-hero-badge" variants={heroItem}>
            <ShieldCheck size={15} />
            <span>CHÍNH SÁCH CHÍNH THỨC • SKILLVERSE</span>
          </motion.div>

          <motion.div className="pp-hero-emblem" variants={heroItem}>
            <div className="pp-emblem-ring" />
            <Lock className="pp-emblem-icon" size={36} strokeWidth={1.7} />
          </motion.div>

          <motion.h1 className="pp-hero-title" variants={heroItem}>
            CHÍNH SÁCH BẢO MẬT &amp;
            <span className="pp-title-gradient">VẬN HÀNH CHUNG SKILLVERSE</span>
          </motion.h1>

          <motion.p className="pp-hero-subtitle" variants={heroItem}>
            Minh bạch quy trình bảo vệ dữ liệu cá nhân theo Nghị định 13/2023/NĐ-CP, xác minh eKYC
            không lưu ảnh CCCD, cơ chế bảo vệ Ký quỹ PayOS Escrow và quy tắc vận hành toàn hệ sinh
            thái.
          </motion.p>

          <motion.div className="pp-hero-meta" variants={heroItem}>
            <div className="pp-meta-item">
              <Calendar size={16} />
              <span>
                <strong>Cập nhật lần cuối:</strong> Tháng 12 năm 2026
              </span>
            </div>
            <div className="pp-meta-divider" />
            <div className="pp-meta-item">
              <Globe size={16} />
              <span>
                <strong>Áp dụng cho:</strong> Website (
                <a
                  href="https://skillverse.vn"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pp-inline-link"
                >
                  https://skillverse.vn
                </a>
                ) &amp; Ứng dụng di động Skillverse (&ldquo;Nền tảng&rdquo;)
              </span>
            </div>
          </motion.div>

          {/* Quick Jump Tabs between Part I & Part II */}
          <motion.div className="pp-hero-actions" variants={heroItem}>
            <button
              type="button"
              className="pp-btn-primary"
              onClick={() => scrollToSection('phan-1')}
            >
              <Lock size={15} />
              <span>Phần I: Bảo mật dữ liệu</span>
            </button>
            <button
              type="button"
              className="pp-btn-secondary"
              onClick={() => scrollToSection('phan-2')}
            >
              <Layers size={15} />
              <span>Phần II: Chính sách vận hành</span>
            </button>
            <Link to="/terms-of-service" className="pp-btn-ghost">
              <Scale size={15} />
              <span>Điều khoản Sử dụng</span>
            </Link>
          </motion.div>

          {/* Key Commitments Summary Cards (Easy-to-grasp overview) */}
          <motion.div className="pp-highlights-grid" variants={heroItem}>
            {QUICK_HIGHLIGHTS.map(({ icon: Icon, label, value, desc }) => (
              <div key={label} className="pp-highlight-card">
                <div className="pp-highlight-top">
                  <Icon size={18} className="pp-highlight-icon" />
                  <span className="pp-highlight-label">{label}</span>
                </div>
                <strong className="pp-highlight-value">{value}</strong>
                <p className="pp-highlight-desc">{desc}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </header>

      {/* Mobile Table of Contents */}
      <div className="pp-mobile-toc-bar">
        <button
          type="button"
          className="pp-mobile-toc-btn"
          onClick={() => setMobileTocOpen((prev) => !prev)}
          aria-expanded={mobileTocOpen}
        >
          <span className="pp-mobile-toc-label">
            <List size={16} />
            <span>Mục lục Chính sách (Phần I &amp; Phần II)</span>
          </span>
          <ChevronRight size={16} className={`pp-chevron ${mobileTocOpen ? 'open' : ''}`} />
        </button>

        {mobileTocOpen && (
          <nav className="pp-mobile-toc-list" aria-label="Mục lục Chính sách">
            <div className="pp-toc-group-label">PHẦN I: BẢO MẬT DỮ LIỆU</div>
            {partINav.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`pp-toc-link ${activeId === item.id ? 'active' : ''}`}
                onClick={() => scrollToSection(item.id)}
              >
                <span className="pp-toc-num">{item.num}</span>
                <span className="pp-toc-text">{item.title}</span>
              </button>
            ))}
            <div className="pp-toc-group-label">PHẦN II: VẬN HÀNH CHUNG</div>
            {partIINav.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`pp-toc-link ${activeId === item.id ? 'active' : ''}`}
                onClick={() => scrollToSection(item.id)}
              >
                <span className="pp-toc-num part2">{item.num}</span>
                <span className="pp-toc-text">{item.title}</span>
              </button>
            ))}
          </nav>
        )}
      </div>

      {/* MAIN TWO-COLUMN LAYOUT */}
      <div className="pp-layout">
        {/* Sticky Sidebar TOC */}
        <aside className="pp-sidebar" aria-label="Mục lục Chính sách Bảo mật và Vận hành">
          <div className="pp-toc-card">
            <div className="pp-toc-header">
              <FileText size={16} />
              <span>MỤC LỤC CHÍNH SÁCH</span>
            </div>

            <nav className="pp-toc-nav">
              <div className="pp-toc-group-label">PHẦN I • BẢO MẬT DỮ LIỆU</div>
              {partINav.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`pp-toc-link ${activeId === item.id ? 'active' : ''}`}
                  onClick={() => scrollToSection(item.id)}
                >
                  <span className="pp-toc-num">{item.num}</span>
                  <span className="pp-toc-text">{item.title}</span>
                </button>
              ))}

              <div className="pp-toc-group-label pp-toc-group-spacer">
                PHẦN II • VẬN HÀNH CHUNG
              </div>
              {partIINav.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`pp-toc-link ${activeId === item.id ? 'active' : ''}`}
                  onClick={() => scrollToSection(item.id)}
                >
                  <span className="pp-toc-num part2">{item.num}</span>
                  <span className="pp-toc-text">{item.title}</span>
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="pp-main">
          {/* ==============================================================
              PART I BANNER
             ============================================================== */}
          <motion.div
            id="phan-1"
            className="pp-part-banner"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <span className="pp-part-tag">PHẦN I</span>
            <h2>CHÍNH SÁCH BẢO MẬT DỮ LIỆU CÁ NHÂN (PRIVACY POLICY)</h2>
            <p>
              Tuân thủ Nghị định 13/2023/NĐ-CP về Bảo vệ dữ liệu cá nhân, cam kết nguyên tắc tối
              thiểu hóa dữ liệu và Zero Image Retention cho xác minh eKYC.
            </p>
          </motion.div>

          {/* ĐIỀU 1 */}
          <motion.section
            id="p1-dieu-1"
            className="pp-card"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="pp-card-header">
              <div className="pp-card-icon">
                <ShieldCheck size={20} />
              </div>
              <div>
                <span className="pp-card-label">ĐIỀU 1</span>
                <h3 className="pp-card-title">PHẠM VI ÁP DỤNG VÀ SỰ ĐỒNG Ý CỦA NGƯỜI DÙNG</h3>
              </div>
            </div>
            <div className="pp-card-body">
              <div className="pp-clause">
                <span className="pp-clause-num">1.1.</span>
                <p>
                  Chính sách này quy định cách Skillverse thu thập, xử lý, lưu trữ, chia sẻ và bảo
                  vệ dữ liệu cá nhân của Người dùng (bao gồm Học viên, Mentor, Doanh nghiệp/Nhà
                  tuyển dụng và Khách truy cập) khi sử dụng Nền tảng.
                </p>
              </div>
              <div className="pp-clause">
                <span className="pp-clause-num">1.2.</span>
                <p>
                  Bằng việc đánh dấu vào ô xác nhận đồng ý khi đăng ký tài khoản, thực hiện xác minh
                  danh tính (eKYC), thanh toán dịch vụ hoặc tiếp tục sử dụng Nền tảng, bạn xác nhận
                  đã đọc, hiểu và đồng ý một cách tự nguyện, rõ ràng cho phép Skillverse xử lý dữ
                  liệu cá nhân của bạn theo Chính sách này và quy định của{' '}
                  <strong>Nghị định 13/2023/NĐ-CP về Bảo vệ dữ liệu cá nhân</strong>.
                </p>
              </div>
            </div>
          </motion.section>

          {/* ĐIỀU 2 */}
          <motion.section
            id="p1-dieu-2"
            className="pp-card"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="pp-card-header">
              <div className="pp-card-icon">
                <Database size={20} />
              </div>
              <div>
                <span className="pp-card-label">ĐIỀU 2</span>
                <h3 className="pp-card-title">PHÂN LOẠI DỮ LIỆU CÁ NHÂN ĐƯỢC THU THẬP</h3>
              </div>
            </div>
            <div className="pp-card-body">
              <p className="pp-lead">
                Để tuân thủ nguyên tắc tối thiểu hóa dữ liệu, Skillverse phân tách rõ hai nhóm dữ
                liệu:
              </p>

              <div className="pp-two-col">
                <div className="pp-subcard">
                  <div className="pp-subcard-badge cyan">2.1. Dữ liệu cá nhân cơ bản</div>
                  <ul className="pp-list">
                    <li>
                      <strong>Thông tin định danh tài khoản:</strong> Họ tên, địa chỉ email, số điện
                      thoại, mật khẩu (mã hóa một chiều), ảnh đại diện, vai trò sử dụng (Học
                      viên/Mentor/Doanh nghiệp).
                    </li>
                    <li>
                      <strong>Dữ liệu học tập &amp; nghề nghiệp:</strong> Kết quả bài đánh giá năng
                      lực đầu vào, mục tiêu nghề nghiệp, lộ trình học tập (AI Roadmap), kế hoạch học
                      (Study Planner), tiến độ khóa học, bài nộp dự án, điểm số, chứng chỉ, thông
                      tin trên Digital Portfolio/CV và Skill Wallet.
                    </li>
                    <li>
                      <strong>Dữ liệu tương tác &amp; kỹ thuật:</strong> Lịch sử trò chuyện với trợ
                      lý Meowl AI, tin nhắn nội bộ (Real-time Chat), đánh giá (Reviews/Ratings), địa
                      chỉ IP, loại thiết bị, trình duyệt và cookie phiên đăng nhập.
                    </li>
                  </ul>
                </div>

                <div className="pp-subcard sensitive">
                  <div className="pp-subcard-badge amber">
                    2.2. Dữ liệu cá nhân nhạy cảm (eKYC &amp; Thanh toán)
                  </div>
                  <ul className="pp-list">
                    <li>
                      <strong>
                        Dữ liệu xác minh danh tính (eKYC — Nguyên tắc Không lưu ảnh CCCD):
                      </strong>{' '}
                      Đối với Mentor và đại diện Doanh nghiệp, hệ thống yêu cầu tải lên ảnh mặt
                      trước/mặt sau Căn cước công dân (CCCD) để xác thực danh tính.{' '}
                      <strong>
                        Skillverse cam kết không lưu trữ bất kỳ hình ảnh CCCD gốc nào trên máy chủ
                        hoặc cơ sở dữ liệu.
                      </strong>{' '}
                      Hình ảnh chỉ được truyền tạm thời trong bộ nhớ để AI bóc tách thành dữ liệu
                      văn bản/JSON (họ tên, số CCCD, ngày sinh, ngày cấp), sau đó ảnh tạm bị hủy
                      hoàn toàn ngay lập tức.
                    </li>
                    <li>
                      <strong>Dữ liệu tài chính &amp; giao dịch:</strong> Thông tin tài khoản ngân
                      hàng chính chủ (để đối chiếu và rút tiền), lịch sử thanh toán gói Premium và
                      nhật ký giao dịch ký quỹ (Escrow Audit Log). Skillverse{' '}
                      <strong>không lưu trữ số thẻ tín dụng, mã CVV hay mã OTP ngân hàng</strong>;
                      các thông tin này do cổng thanh toán PayOS trực tiếp xử lý.
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </motion.section>

          {/* ĐIỀU 3 */}
          <motion.section
            id="p1-dieu-3"
            className="pp-card"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="pp-card-header">
              <div className="pp-card-icon">
                <Target size={20} />
              </div>
              <div>
                <span className="pp-card-label">ĐIỀU 3</span>
                <h3 className="pp-card-title">MỤC ĐÍCH XỬ LÝ DỮ LIỆU</h3>
              </div>
            </div>
            <div className="pp-card-body">
              <p className="pp-lead">
                Skillverse chỉ xử lý dữ liệu cá nhân cho các mục đích hợp pháp sau:
              </p>
              <div className="pp-purpose-grid">
                <div className="pp-purpose-item">
                  <CheckCircle2 size={17} className="pp-check-icon" />
                  <div>
                    <strong>Cung cấp và cá nhân hóa dịch vụ</strong>
                    <p>
                      Xây dựng lộ trình học tập chuẩn SFIA 9, lập kế hoạch học tập, chấm điểm tự
                      động và tạo CV/Portfolio thông minh thông qua hệ thống AI.
                    </p>
                  </div>
                </div>
                <div className="pp-purpose-item">
                  <CheckCircle2 size={17} className="pp-check-icon" />
                  <div>
                    <strong>Xác minh danh tính và phòng chống gian lận</strong>
                    <p>
                      Xác thực uy tín của Mentor và Doanh nghiệp nhằm bảo vệ Học viên khỏi giả mạo
                      chuyên gia hoặc lừa đảo tuyển dụng.
                    </p>
                  </div>
                </div>
                <div className="pp-purpose-item">
                  <CheckCircle2 size={17} className="pp-check-icon" />
                  <div>
                    <strong>Vận hành thanh toán và bảo vệ Ký quỹ (PayOS Escrow)</strong>
                    <p>
                      Xử lý đăng ký gói Premium, giữ tiền trung gian cho phiên cố vấn 1-1/micro-jobs,
                      phân xử tranh chấp và chi trả thu nhập (80% doanh thu cho Mentor).
                    </p>
                  </div>
                </div>
                <div className="pp-purpose-item">
                  <CheckCircle2 size={17} className="pp-check-icon" />
                  <div>
                    <strong>Kết nối việc làm</strong>
                    <p>
                      Hiển thị hồ sơ Skill Wallet và Digital Portfolio tới Doanh nghiệp khi Học viên
                      chủ động ứng tuyển hoặc bật chế độ chia sẻ công khai.
                    </p>
                  </div>
                </div>
                <div className="pp-purpose-item pp-span-2">
                  <CheckCircle2 size={17} className="pp-check-icon" />
                  <div>
                    <strong>Tuân thủ pháp luật &amp; Kiểm toán</strong>
                    <p>
                      Lưu giữ nhật ký giao dịch bất biến nhằm phòng chống rửa tiền, gian lận tài
                      chính và cung cấp thông tin khi có yêu cầu hợp pháp bằng văn bản từ cơ quan
                      nhà nước có thẩm quyền.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>

          {/* ĐIỀU 4 */}
          <motion.section
            id="p1-dieu-4"
            className="pp-card"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="pp-card-header">
              <div className="pp-card-icon emerald">
                <ScanFace size={20} />
              </div>
              <div>
                <span className="pp-card-label">ĐIỀU 4</span>
                <h3 className="pp-card-title">
                  QUY TRÌNH XÁC MINH eKYC KHÔNG LƯU ẢNH VÀ DUYỆT THỦ CÔNG CỦA ADMIN
                </h3>
              </div>
            </div>
            <div className="pp-card-body">
              <p className="pp-lead">
                Để đảm bảo đồng thời tính bảo mật tuyệt đối (<strong>Zero Image Retention</strong>)
                và tính chính xác của hồ sơ định danh (<code>identityVerified = true</code>), quy
                trình xác minh được thực hiện theo <strong>3 bước nghiêm ngặt</strong>:
              </p>

              <div className="pp-steps-stack">
                <div className="pp-step-card">
                  <div className="pp-step-num">BƯỚC 1</div>
                  <div className="pp-step-content">
                    <h4>Bóc tách dữ liệu bằng AI (Không lưu đĩa)</h4>
                    <p>
                      Người dùng tải lên ảnh mặt trước/mặt sau CCCD. Hệ thống Backend truyền trực
                      tiếp dữ liệu ảnh trong bộ nhớ tạm (<code>in-memory</code>) qua kết nối mã hóa
                      SSL/TLS tới API của <strong>FPT.AI</strong> để nhận diện ký tự quang học
                      (OCR/AI) và trích xuất dữ liệu dạng JSON (họ tên, số CCCD, ngày sinh, độ tin
                      cậy OCR). Ngay sau khi nhận kết quả JSON, hình ảnh CCCD tạm thời bị xóa sạch
                      hoàn toàn (<strong>0 giây lưu trữ dài hạn</strong>).
                    </p>
                  </div>
                </div>

                <div className="pp-step-card">
                  <div className="pp-step-num">BƯỚC 2</div>
                  <div className="pp-step-content">
                    <h4>Hàng đợi duyệt thủ công của Admin (Manual Review Queue)</h4>
                    <p>
                      Đối với các hồ sơ cần kiểm duyệt (hoặc khi độ tin cậy OCR chưa đạt ngưỡng tự
                      động), yêu cầu xác minh sẽ chuyển vào hàng đợi <code>Pending</code> trên Admin
                      Portal. Quản trị viên được phân quyền sẽ thực hiện duyệt thủ công{' '}
                      <strong>chỉ dựa trên dữ liệu văn bản/JSON đã trích xuất</strong>, bao gồm các
                      tiêu chí đối chiếu:
                    </p>
                    <ul className="pp-list">
                      <li>
                        Đối chiếu họ tên trích xuất từ AI trùng khớp với tên tài khoản đăng ký và
                        tên chủ tài khoản ngân hàng rút tiền (đối với Mentor).
                      </li>
                      <li>
                        Kiểm tra tính hợp lệ của định dạng số CCCD, độ tin cậy bóc tách từ FPT.AI và
                        lịch sử trùng lặp số định danh trên hệ thống (chống tạo nhiều tài khoản).
                      </li>
                      <li>
                        Đối chiếu thông tin pháp nhân/email tên miền doanh nghiệp (đối với tài khoản
                        Business).
                      </li>
                    </ul>
                    <div className="pp-callout-emerald">
                      <ShieldCheck size={16} />
                      <span>
                        Quản trị viên <strong>không có quyền truy cập, xem lại hoặc tải xuống</strong>{' '}
                        hình ảnh CCCD gốc vì ảnh không tồn tại trên hệ thống.
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pp-step-card">
                  <div className="pp-step-num">BƯỚC 3</div>
                  <div className="pp-step-content">
                    <h4>Phê duyệt hoặc Yêu cầu xác minh lại</h4>
                    <ul className="pp-list">
                      <li>
                        <strong>Nếu thông tin khớp và hợp lệ:</strong> Admin phê duyệt thủ công để
                        kích hoạt trạng thái <code>identityVerified = true</code>.
                      </li>
                      <li>
                        <strong>Nếu dữ liệu trích xuất bị mờ, thiếu trường hoặc không khớp hồ sơ:</strong>{' '}
                        Admin từ chối kèm lý do cụ thể để Người dùng chụp lại rõ nét và thực hiện
                        bóc tách lại.
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>

          {/* ĐIỀU 5 */}
          <motion.section
            id="p1-dieu-5"
            className="pp-card"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="pp-card-header">
              <div className="pp-card-icon">
                <Cpu size={20} />
              </div>
              <div>
                <span className="pp-card-label">ĐIỀU 5</span>
                <h3 className="pp-card-title">
                  BẢO MẬT DỮ LIỆU TRONG HỆ THỐNG AI NỘI BỘ (LOCAL AI &amp; RAG)
                </h3>
              </div>
            </div>
            <div className="pp-card-body">
              <div className="pp-clause">
                <span className="pp-clause-num">5.1.</span>
                <p>
                  <strong>Hạ tầng AI độc lập:</strong> Toàn bộ hệ thống AI của Skillverse (bao gồm
                  mô hình ngôn ngữ lớn <code>qwen3.5:27b</code> và mô hình nhúng vector{' '}
                  <code>bge-m3</code> phục vụ RAG) được triển khai trên{' '}
                  <strong>máy chủ GPU độc lập của Skillverse</strong>, giao tiếp qua lớp trung gian
                  AI Gateway nội bộ. Dữ liệu trò chuyện, bài làm, mã nguồn và CV của Người dùng{' '}
                  <strong>không bị gửi ra các dịch vụ AI công cộng bên ngoài</strong>.
                </p>
              </div>
              <div className="pp-clause pp-callout-info">
                <span className="pp-clause-num">5.2.</span>
                <p>
                  <strong>Trách nhiệm của Người dùng:</strong> Dữ liệu tương tác với Meowl AI chỉ
                  phục vụ ngữ cảnh học tập của chính bạn. Bạn không nên cung cấp mật khẩu, mã OTP
                  ngân hàng hoặc bí mật kinh doanh của bên thứ ba vào khung chat AI.
                </p>
              </div>
            </div>
          </motion.section>

          {/* ĐIỀU 6 */}
          <motion.section
            id="p1-dieu-6"
            className="pp-card"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="pp-card-header">
              <div className="pp-card-icon">
                <Share2 size={20} />
              </div>
              <div>
                <span className="pp-card-label">ĐIỀU 6</span>
                <h3 className="pp-card-title">CHIA SẺ DỮ LIỆU VỚI BÊN THỨ BA</h3>
              </div>
            </div>
            <div className="pp-card-body">
              <div className="pp-callout-emerald">
                <ShieldCheck size={17} />
                <span>
                  <strong>
                    Skillverse không bán, cho thuê hoặc trao đổi dữ liệu cá nhân của Người dùng cho
                    mục đích quảng cáo.
                  </strong>{' '}
                  Dữ liệu chỉ được chia sẻ có kiểm soát với các bên sau:
                </span>
              </div>

              <div className="pp-two-col">
                <div className="pp-mini-card">
                  <h4>Đối tác bóc tách eKYC (FPT.AI)</h4>
                  <p>
                    Chỉ nhận luồng ảnh CCCD truyền tạm qua kết nối mã hóa để trả về dữ liệu văn bản
                    JSON phục vụ xác minh danh tính.
                  </p>
                </div>
                <div className="pp-mini-card">
                  <h4>Đối tác cổng thanh toán (PayOS)</h4>
                  <p>
                    Nhận thông tin đơn hàng và giao dịch cần thiết để xử lý thanh toán gói dịch vụ
                    và vận hành ký quỹ Escrow.
                  </p>
                </div>
                <div className="pp-mini-card">
                  <h4>Doanh nghiệp / Nhà tuyển dụng &amp; Mentor</h4>
                  <p>
                    Chỉ tiếp cận thông tin hồ sơ, Skill Wallet, CV hoặc bài tập khi bạn chủ động ứng
                    tuyển, đặt lịch cố vấn hoặc bật liên kết công khai.
                  </p>
                </div>
                <div className="pp-mini-card">
                  <h4>Cơ quan nhà nước có thẩm quyền</h4>
                  <p>Khi có yêu cầu hợp pháp theo quy định của pháp luật Việt Nam.</p>
                </div>
              </div>
            </div>
          </motion.section>

          {/* ĐIỀU 7 */}
          <motion.section
            id="p1-dieu-7"
            className="pp-card"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="pp-card-header">
              <div className="pp-card-icon">
                <Server size={20} />
              </div>
              <div>
                <span className="pp-card-label">ĐIỀU 7</span>
                <h3 className="pp-card-title">
                  HẠ TẦNG LƯU TRỮ, BẢO VỆ DỮ LIỆU VÀ THỜI GIAN LƯU TRỮ
                </h3>
              </div>
            </div>
            <div className="pp-card-body">
              <div className="pp-clause">
                <span className="pp-clause-num">7.1.</span>
                <p>
                  <strong>Hạ tầng kỹ thuật:</strong> Dữ liệu được lưu trữ trên hệ thống máy chủ đặt
                  tại Việt Nam (<strong>Vietnix VPS</strong>), triển khai theo kiến trúc Docker
                  container tách biệt (Frontend, Backend, Database, Caching) và mã hóa đường truyền
                  toàn bộ bằng chứng chỉ <strong>SSL/TLS (HTTPS)</strong>.
                </p>
              </div>
              <div className="pp-clause">
                <span className="pp-clause-num">7.2.</span>
                <p>
                  <strong>Phân quyền truy cập nội bộ:</strong> Áp dụng cơ chế kiểm soát truy cập
                  theo vai trò (<strong>RBAC</strong>) trên Admin Portal; chỉ nhân sự được ủy quyền
                  mới có quyền truy cập dữ liệu văn bản eKYC hoặc nhật ký tranh chấp để xử lý nghiệp
                  vụ.
                </p>
              </div>
              <div className="pp-clause">
                <span className="pp-clause-num">7.3.</span>
                <div className="pp-clause-stack">
                  <p>
                    <strong>Thời gian lưu trữ:</strong>
                  </p>
                  <div className="pp-retention-grid">
                    <div className="pp-retention-card">
                      <span className="pp-retention-badge emerald">0 giây lưu dài hạn</span>
                      <h4>Hình ảnh CCCD</h4>
                      <p>Xóa tức thì ngay sau khi AI hoàn tất trích xuất.</p>
                    </div>
                    <div className="pp-retention-card">
                      <span className="pp-retention-badge cyan">Trong suốt thời gian hoạt động</span>
                      <h4>Tài khoản, học tập &amp; eKYC JSON</h4>
                      <p>Lưu trữ trong suốt thời gian tài khoản còn hoạt động.</p>
                    </div>
                    <div className="pp-retention-card">
                      <span className="pp-retention-badge amber">05 – 10 năm</span>
                      <h4>Giao dịch tài chính &amp; Audit Logs</h4>
                      <p>
                        Theo quy định của Luật Kế toán và pháp luật về giao dịch điện tử, ngay cả
                        khi tài khoản bị xóa.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>

          {/* ĐIỀU 8 */}
          <motion.section
            id="p1-dieu-8"
            className="pp-card"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="pp-card-header">
              <div className="pp-card-icon">
                <UserCheck size={20} />
              </div>
              <div>
                <span className="pp-card-label">ĐIỀU 8</span>
                <h3 className="pp-card-title">
                  QUYỀN CỦA CHỦ THỂ DỮ LIỆU (THEO NGHỊ ĐỊNH 13/2023/NĐ-CP)
                </h3>
              </div>
            </div>
            <div className="pp-card-body">
              <p className="pp-lead">
                Người dùng có đầy đủ các quyền sau đối với dữ liệu cá nhân của mình:
              </p>
              <ul className="pp-list">
                <li>
                  <strong>Quyền được biết, truy cập và chỉnh sửa:</strong> Xem, cập nhật thông tin
                  hồ sơ và tùy chỉnh chế độ công khai/riêng tư của Portfolio trực tiếp trên tài
                  khoản.
                </li>
                <li>
                  <strong>Quyền rút lại sự đồng ý và yêu cầu xóa dữ liệu:</strong> Gửi yêu cầu xóa
                  tài khoản hoặc rút lại sự đồng ý xử lý dữ liệu qua email{' '}
                  <a href="mailto:tranxuantin1234@gmail.com" className="pp-inline-link">
                    tranxuantin1234@gmail.com
                  </a>
                  . <em>(Lưu ý: Việc rút lại sự đồng ý hoặc xóa dữ liệu sẽ làm chấm dứt quyền truy
                  cập dịch vụ/gói Premium còn hạn và không ảnh hưởng đến tính hợp pháp của các giao
                  dịch đã hoàn tất trước đó).</em>
                </li>
                <li>
                  <strong>Thời hạn phản hồi:</strong> Skillverse tiếp nhận và xử lý yêu cầu liên
                  quan đến dữ liệu cá nhân trong vòng <strong>72 giờ làm việc</strong> sau khi xác
                  minh đúng chủ tài khoản.
                </li>
              </ul>
            </div>
          </motion.section>

          {/* ĐIỀU 9 */}
          <motion.section
            id="p1-dieu-9"
            className="pp-card"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="pp-card-header">
              <div className="pp-card-icon">
                <Cookie size={20} />
              </div>
              <div>
                <span className="pp-card-label">ĐIỀU 9</span>
                <h3 className="pp-card-title">CHÍNH SÁCH COOKIE</h3>
              </div>
            </div>
            <div className="pp-card-body">
              <p>
                Nền tảng sử dụng <strong>Cookie</strong> và <strong>Local Storage</strong> để duy
                trì phiên đăng nhập, ghi nhớ tùy chọn giao diện và bảo vệ chống tấn công giả mạo.
                Bạn có thể tắt Cookie trên trình duyệt, nhưng một số tính năng cốt lõi (như đăng
                nhập hoặc thanh toán) sẽ không thể hoạt động bình thường.
              </p>
            </div>
          </motion.section>

          {/* ==============================================================
              PART II BANNER
             ============================================================== */}
          <motion.div
            id="phan-2"
            className="pp-part-banner part2"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <span className="pp-part-tag part2">PHẦN II</span>
            <h2>BỘ CHÍNH SÁCH VẬN HÀNH CHUNG (GENERAL POLICIES)</h2>
            <p>
              Bộ chính sách này là một phần không thể tách rời của{' '}
              <Link to="/terms-of-service" className="pp-inline-link">
                Điều khoản Sử dụng
              </Link>
              , quy định chi tiết quy tắc vận hành nhằm bảo vệ quyền lợi các bên và phòng ngừa rủi
              ro tranh chấp.
            </p>
          </motion.div>

          {/* MỤC 1 (PHẦN II) */}
          <motion.section
            id="p2-muc-1"
            className="pp-card"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="pp-card-header">
              <div className="pp-card-icon indigo">
                <Scale size={20} />
              </div>
              <div>
                <span className="pp-card-label part2">MỤC 1 • PHẦN II</span>
                <h3 className="pp-card-title">
                  CHÍNH SÁCH KÝ QUỸ (PAYOS ESCROW) VÀ PHÂN XỬ TRANH CHẤP
                </h3>
              </div>
            </div>
            <div className="pp-card-body">
              <div className="pp-subblock">
                <h4>1.1. Cơ chế khóa và giải ngân Ký quỹ</h4>
                <div className="pp-two-col">
                  <div className="pp-mini-card">
                    <h5>Cố vấn 1-1 (Mentorship)</h5>
                    <p>
                      Khoản thanh toán của Học viên được khóa trong Escrow ngay khi đặt lịch. Tiền
                      được giải ngân vào Ví nội bộ của Mentor sau khi buổi học kết thúc thành công
                      và qua <strong>24 giờ</strong> không có khiếu nại từ Học viên.
                    </p>
                  </div>
                  <div className="pp-mini-card">
                    <h5>Dự án ngắn hạn / Freelance (Micro-jobs)</h5>
                    <p>
                      Doanh nghiệp bắt buộc ký quỹ <strong>100% giá trị công việc</strong> trước khi
                      Ứng viên bắt đầu thực hiện. Tiền được giải ngân cho Ứng viên khi Doanh nghiệp
                      xác nhận nghiệm thu sản phẩm bàn giao hoặc tự động giải ngân sau{' '}
                      <strong>72 giờ</strong> kể từ lúc nộp bài nếu Doanh nghiệp không phản hồi /
                      không mở khiếu nại.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pp-subblock">
                <h4>1.2. Quy trình Phân xử Tranh chấp</h4>
                <ul className="pp-list">
                  <li>
                    Bên khiếu nại gửi yêu cầu qua tính năng <strong>Reports/Violations</strong> hoặc{' '}
                    <strong>Support Tickets</strong> trong vòng <strong>24 giờ</strong> (Mentorship)
                    hoặc <strong>72 giờ</strong> (Micro-jobs) kèm bằng chứng.
                  </li>
                  <li>Hệ thống tạm đóng băng khoản tiền Escrow.</li>
                  <li>
                    Quản trị viên Skillverse đóng vai trò trọng tài trung lập, kiểm tra bằng chứng
                    lưu trữ trên hệ thống (lịch sử chat nội bộ, thời gian tham gia phòng video, file
                    bàn giao, mô tả công việc gốc) và đưa ra phán quyết cuối cùng trong vòng{' '}
                    <strong>03 – 07 ngày làm việc</strong> (Hoàn tiền 100%, Giải ngân 100%, hoặc
                    Chia tỷ lệ).
                  </li>
                </ul>
                <div className="pp-callout-warning">
                  <AlertTriangle size={16} />
                  <span>
                    <strong>Miễn trừ rủi ro:</strong> Skillverse không chịu trách nhiệm và từ chối
                    phân xử đối với các thỏa thuận hoặc chuyển khoản tự phát diễn ra bên ngoài Nền
                    tảng.
                  </span>
                </div>
              </div>
            </div>
          </motion.section>

          {/* MỤC 2 (PHẦN II) */}
          <motion.section
            id="p2-muc-2"
            className="pp-card"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="pp-card-header">
              <div className="pp-card-icon indigo">
                <Receipt size={20} />
              </div>
              <div>
                <span className="pp-card-label part2">MỤC 2 • PHẦN II</span>
                <h3 className="pp-card-title">CHÍNH SÁCH HỦY LỊCH, HOÀN TIỀN VÀ RÚT TIỀN</h3>
              </div>
            </div>
            <div className="pp-card-body">
              <div className="pp-subblock">
                <h4>2.1. Chính sách Hoàn tiền (Refund Policy)</h4>
                <div className="pp-table-wrap">
                  <table className="pp-table">
                    <thead>
                      <tr>
                        <th>Loại dịch vụ</th>
                        <th>Điều kiện được hoàn tiền</th>
                        <th>Điều kiện KHÔNG hoàn tiền</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>
                          <strong>Gói Premium</strong>
                          <span className="pp-table-sub">
                            Student Package 29k, Skill+ 79k, Mentor Pro 249k
                          </span>
                        </td>
                        <td>
                          Lỗi hệ thống trừ tiền trùng lặp; hoặc lỗi kỹ thuật nghiêm trọng từ
                          Skillverse khiến gói không thể kích hoạt/sử dụng quá{' '}
                          <strong>72 giờ liên tục</strong>.
                        </td>
                        <td>
                          Đã kích hoạt thành công và đã phát sinh sử dụng quyền lợi (tạo AI Roadmap,
                          dùng lượt Expert Chat, xuất Auto-CV) hoặc người dùng tự ý ngừng sử dụng
                          giữa chu kỳ.
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <strong>Đặt lịch Mentor 1-1</strong>
                        </td>
                        <td>
                          <ul className="pp-table-list">
                            <li>Mentor hủy lịch hoặc vắng mặt (hoàn 100%).</li>
                            <li>
                              Học viên hủy lịch trước tối thiểu <strong>12 giờ</strong> so với giờ
                              hẹn (hoàn 100% vào Ví nội bộ).
                            </li>
                          </ul>
                        </td>
                        <td>
                          Học viên hủy lịch sát giờ (<strong>dưới 12 giờ</strong>) hoặc vắng mặt
                          không báo trước — khoản phí được chuyển cho Mentor để bù đắp thời gian giữ
                          lịch.
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <strong>Dự án Micro-jobs (Escrow)</strong>
                        </td>
                        <td>
                          Ứng viên không bàn giao sản phẩm đúng hạn hoặc hủy nhận việc (hoàn 100%
                          tiền ký quỹ cho Doanh nghiệp).
                        </td>
                        <td>
                          Doanh nghiệp đơn phương hủy dự án sau khi Ứng viên đã hoàn thành đúng mô
                          tả công việc ban đầu.
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="pp-callout-info">
                  <Clock size={16} />
                  <span>
                    <strong>Thời gian hoàn tiền:</strong> Về Ví nội bộ: <strong>Tức thì đến 24 giờ</strong>;
                    hoàn về tài khoản ngân hàng gốc: <strong>03 – 07 ngày làm việc</strong> tùy ngân
                    hàng.
                  </span>
                </div>
              </div>

              <div className="pp-subblock">
                <h4>2.2. Chia sẻ Doanh thu và Rút tiền</h4>
                <div className="pp-revenue-banner">
                  <div className="pp-rev-metric">
                    <span className="pp-rev-value">80%</span>
                    <span className="pp-rev-label">Mentor nhận doanh thu</span>
                  </div>
                  <div className="pp-rev-sep" />
                  <div className="pp-rev-metric">
                    <span className="pp-rev-value muted">20%</span>
                    <span className="pp-rev-label">Phí vận hành Skillverse</span>
                  </div>
                </div>
                <ul className="pp-list">
                  <li>
                    <strong>Tỷ lệ chia sẻ:</strong> Mentor nhận <strong>80%</strong> doanh thu từ
                    hoạt động giảng dạy/cố vấn hợp lệ; Skillverse thu <strong>20%</strong> phí vận
                    hành nền tảng.
                  </li>
                  <li>
                    <strong>Điều kiện rút tiền:</strong> Tài khoản phải hoàn tất xác minh danh tính (
                    <code>identityVerified = true</code>) và tên chủ tài khoản ngân hàng phải trùng
                    khớp <strong>100%</strong> với họ tên đã được AI bóc tách và Admin duyệt thủ
                    công. Mọi lệnh rút tiền đều được bộ phận Tài chính/Admin kiểm duyệt trước khi
                    giải ngân.
                  </li>
                </ul>
              </div>
            </div>
          </motion.section>

          {/* MỤC 3 (PHẦN II) */}
          <motion.section
            id="p2-muc-3"
            className="pp-card"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="pp-card-header">
              <div className="pp-card-icon danger">
                <ShieldAlert size={20} />
              </div>
              <div>
                <span className="pp-card-label part2">MỤC 3 • PHẦN II</span>
                <h3 className="pp-card-title">
                  CHÍNH SÁCH KIỂM DUYỆT NỘI DUNG VÀ TIÊU CHUẨN CỘNG ĐỒNG
                </h3>
              </div>
            </div>
            <div className="pp-card-body">
              <div className="pp-clause">
                <span className="pp-clause-num">3.1.</span>
                <p>
                  <strong>Cơ chế tiền kiểm (Manual Moderation):</strong> Mọi hồ sơ Doanh nghiệp mới,
                  Khóa học mới (Course Mod), Tin tuyển dụng/Micro-job (Job Mod) và yêu cầu xác minh
                  danh tính (Identity Verify) đều đi qua hàng đợi kiểm duyệt của Admin trước khi
                  hiển thị công khai.
                </p>
              </div>

              <div className="pp-prohibited-box">
                <h4>3.2. Quy tắc &ldquo;Không khoan nhượng&rdquo; (Zero-Tolerance)</h4>
                <p className="pp-prohibited-lead">
                  Tài khoản sẽ bị khóa vĩnh viễn mà không cần báo trước nếu vi phạm:
                </p>
                <ul className="pp-prohibited-list">
                  <li>
                    <XCircle size={17} className="pp-x-icon" />
                    <span>
                      Đăng tin tuyển dụng lừa đảo, yêu cầu ứng viên nộp phí đặt cọc bất hợp pháp
                      hoặc đa cấp biến tướng.
                    </span>
                  </li>
                  <li>
                    <XCircle size={17} className="pp-x-icon" />
                    <span>
                      Gian lận thi cử, thuê người làm hộ dự án nhằm lấy chứng chỉ Skill Wallet.
                    </span>
                  </li>
                  <li>
                    <XCircle size={17} className="pp-x-icon" />
                    <span>
                      Tấn công kỹ thuật, gửi prompt độc hại (Prompt Injection) vào hệ thống AI, hoặc
                      dùng bot thu thập dữ liệu trái phép (Scraping).
                    </span>
                  </li>
                  <li>
                    <XCircle size={17} className="pp-x-icon" />
                    <span>
                      Quấy rối, xúc phạm danh dự nhân phẩm trong phòng học 1-1, tin nhắn nội bộ hoặc
                      cộng đồng.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </motion.section>

          {/* MỤC 4 (PHẦN II) */}
          <motion.section
            id="p2-muc-4"
            className="pp-card"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="pp-card-header">
              <div className="pp-card-icon emerald">
                <Wrench size={20} />
              </div>
              <div>
                <span className="pp-card-label part2">MỤC 4 • PHẦN II</span>
                <h3 className="pp-card-title">
                  CHÍNH SÁCH BẢO TRÌ HỆ THỐNG VÀ BẢO LƯU QUYỀN LỢI
                </h3>
              </div>
            </div>
            <div className="pp-card-body">
              <p className="pp-lead">
                Khi Skillverse tạm đóng hệ thống để bảo trì hoặc nâng cấp quy mô lớn (có thông báo
                trước qua Website/Email/Fanpage):
              </p>
              <div className="pp-two-col">
                <div className="pp-guarantee-card">
                  <CheckCircle2 size={20} className="pp-check-icon" />
                  <div>
                    <strong>Bảo toàn dữ liệu &amp; số dư 100%</strong>
                    <p>
                      Toàn bộ dữ liệu tài khoản, tiến độ học tập, Skill Wallet, Coin Wallet và số dư
                      Ví tiền thật được sao lưu và bảo toàn nguyên vẹn 100%.
                    </p>
                  </div>
                </div>
                <div className="pp-guarantee-card">
                  <CheckCircle2 size={20} className="pp-check-icon" />
                  <div>
                    <strong>Tự động cộng bù gói Premium</strong>
                    <p>
                      Thời hạn sử dụng của các gói Premium còn hiệu lực sẽ được tự động cộng bù
                      tương ứng với số ngày hệ thống tạm ngừng hoạt động.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>

          {/* MỤC 5 (PHẦN II) */}
          <motion.section
            id="p2-muc-5"
            className="pp-card pp-card-contact"
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.01 }}
          >
            <div className="pp-card-header">
              <div className="pp-card-icon">
                <Building2 size={20} />
              </div>
              <div>
                <span className="pp-card-label part2">MỤC 5 • PHẦN II</span>
                <h3 className="pp-card-title">THÔNG TIN LIÊN HỆ PHÁP LÝ VÀ BẢO VỆ DỮ LIỆU</h3>
              </div>
            </div>
            <div className="pp-card-body">
              <p className="pp-lead">
                Mọi yêu cầu liên quan đến quyền riêng tư dữ liệu cá nhân, xác minh eKYC, khiếu nại
                giao dịch Escrow hoặc báo cáo vi phạm, vui lòng liên hệ:
              </p>

              <div className="pp-contact-grid">
                <div className="pp-contact-card">
                  <Building2 size={18} className="pp-contact-icon" />
                  <div>
                    <span className="pp-contact-label">Đơn vị vận hành</span>
                    <strong>Skillverse</strong>
                  </div>
                </div>

                <div className="pp-contact-card pp-contact-wide">
                  <MapPin size={18} className="pp-contact-icon" />
                  <div>
                    <span className="pp-contact-label">Địa chỉ</span>
                    <strong>
                      Lô E2a-7, Đường D1, Phường Long Thạnh Mỹ, Thành phố Thủ Đức, Thành phố Hồ Chí
                      Minh, Việt Nam
                    </strong>
                  </div>
                </div>

                <a href="mailto:tranxuantin1234@gmail.com" className="pp-contact-card pp-clickable">
                  <Mail size={18} className="pp-contact-icon" />
                  <div>
                    <span className="pp-contact-label">Email Hỗ trợ &amp; Bảo vệ dữ liệu</span>
                    <strong>tranxuantin1234@gmail.com</strong>
                  </div>
                </a>

                <a href="mailto:skillverse.contact@gmail.com" className="pp-contact-card pp-clickable">
                  <Mail size={18} className="pp-contact-icon" />
                  <div>
                    <span className="pp-contact-label">Email Hợp tác &amp; Pháp lý</span>
                    <strong>skillverse.contact@gmail.com</strong>
                  </div>
                </a>

                <a href="tel:0931430662" className="pp-contact-card pp-clickable">
                  <Phone size={18} className="pp-contact-icon" />
                  <div>
                    <span className="pp-contact-label">Hotline</span>
                    <strong>0931 430 662</strong>
                  </div>
                </a>

                <Link to="/help-center" className="pp-contact-card pp-clickable">
                  <HelpCircle size={18} className="pp-contact-icon" />
                  <div>
                    <span className="pp-contact-label">Trung tâm trợ giúp</span>
                    <strong>https://skillverse.vn/help-center</strong>
                  </div>
                </Link>
              </div>
            </div>
          </motion.section>

          {/* Footer */}
          <footer className="pp-doc-footer">
            <div className="pp-doc-seal">
              <ShieldCheck size={16} />
              <span>Hiệu lực áp dụng từ Tháng 12 năm 2026</span>
            </div>
            <p>© {new Date().getFullYear()} Skillverse. Bảo lưu mọi quyền sở hữu trí tuệ.</p>
          </footer>
        </main>
      </div>

      {/* Floating Scroll-to-Top */}
      {showScrollTop && (
        <motion.button
          type="button"
          className="pp-scroll-top"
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

export default PrivacyPolicy;
