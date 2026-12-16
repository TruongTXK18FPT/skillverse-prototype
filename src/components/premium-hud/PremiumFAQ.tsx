import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  GraduationCap,
  Wallet,
  Map,
  MessageSquare,
  Users,
  FileUser,
  Briefcase,
  Coins,
  ShieldCheck,
  Receipt,
  HelpCircle,
  CheckCircle2,
} from "lucide-react";
import "./PremiumFAQ.css";

type FaqCategory = "all" | "billing" | "ai" | "career";

interface FAQItem {
  id: string;
  category: Exclude<FaqCategory, "all">;
  question: string;
  summary: string;
  icon: React.ReactNode;
  details: string[];
  highlight?: {
    label: string;
    value: string;
  }[];
  note?: string;
}

const CATEGORIES: { id: FaqCategory; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "billing", label: "Gói & Thanh toán" },
  { id: "ai", label: "AI & Lộ trình" },
  { id: "career", label: "Hồ sơ & Việc làm" },
];

const FAQ_ITEMS: FAQItem[] = [
  {
    id: "student-pack",
    category: "billing",
    question: "Gói Sinh Viên (Student Pack) có điều kiện gì và xác thực ra sao?",
    summary: "Dành riêng cho sinh viên với mức giá ưu đãi sau khi hoàn tất xác thực.",
    icon: <GraduationCap size={18} />,
    details: [
      "Bạn cần xác thực tư cách sinh viên (email .edu / thẻ sinh viên) tại mục Xác thực sinh viên trước khi thanh toán gói.",
      "Sau khi được duyệt, tài khoản mở khóa ngay 50 lượt Expert Chat, tối đa 3 AI Roadmap, Study Plan AI, Portfolio tự động và khung hồ sơ Crown Silver.",
      "Nếu bạn chưa xác thực, nút 'Xác thực sinh viên' ngay trên thẻ gói sẽ đưa bạn đến trang gửi hồ sơ chỉ mất vài phút.",
    ],
    highlight: [
      { label: "Đối tượng", value: "Sinh viên đã xác thực" },
      { label: "Quyền lợi AI", value: "50 Expert Chat • 3 Roadmap" },
      { label: "Khung hồ sơ", value: "Crown Silver" },
    ],
  },
  {
    id: "wallet-upgrade-72h",
    category: "billing",
    question: "Thanh toán qua Ví SkillVerse và chính sách nâng cấp giảm trừ 72 giờ hoạt động thế nào?",
    summary: "Thanh toán trực tiếp từ số dư Ví; nâng lên gói cao hơn trong 72h đầu được giảm trừ tự động.",
    icon: <Wallet size={18} />,
    details: [
      "Mọi gói Premium đều thanh toán nhanh qua số dư tiền mặt trong Ví SkillVerse (bạn có thể nạp ví trước rồi kích hoạt ngay không cần chờ duyệt).",
      "Trong vòng 72 giờ kể từ thời điểm mua gói hiện tại, nếu bạn nâng cấp lên hạng cao hơn, hệ thống sẽ tự động khấu trừ phần chi phí từ gói đang dùng — bạn chỉ cần trả phần chênh lệch.",
      "Bạn có thể chủ động bật/tắt Tự động gia hạn ngay trên thẻ gói đang sử dụng; hệ thống sẽ kiểm tra số dư ví trước kỳ gia hạn tiếp theo.",
      "Mỗi tài khoản hỗ trợ hủy gói theo chính sách giới hạn 1 lần/tháng (kèm kiểm tra điều kiện hoàn tiền tự động trước khi xác nhận).",
    ],
    highlight: [
      { label: "Cửa sổ giảm trừ", value: "72 giờ từ lúc mua" },
      { label: "Phương thức", value: "Ví SkillVerse (tức thì)" },
      { label: "Giới hạn hủy", value: "Tối đa 1 lần / tháng" },
    ],
  },
  {
    id: "roadmap-vs-studyplan",
    category: "ai",
    question: "AI Roadmap Builder và Study Plan bằng AI khác nhau thế nào?",
    summary: "Roadmap định hướng tổng thể các kỹ năng theo chặng; Study Plan chia nhỏ thành lịch học hằng ngày.",
    icon: <Map size={18} />,
    details: [
      "AI Roadmap Builder phân tích mục tiêu nghề nghiệp, năng lực hiện tại (qua bài đánh giá đầu vào) và thời gian rảnh để dựng lộ trình theo từng chặng/node kỹ năng, gắn sẵn khóa học và bài kiểm tra.",
      "Study Plan bằng AI chuyển hóa các chặng học đó thành lịch trình cụ thể theo ngày/tuần trên Task Board & Calendar, giúp bạn duy trì nhịp học đều đặn và tránh dồn việc.",
      "Gói Sinh Viên hỗ trợ tối đa 3 Roadmap, Kỹ Năng+ hỗ trợ 10 Roadmap và Cố Vấn Pro mở khóa không giới hạn Roadmap.",
    ],
    highlight: [
      { label: "AI Roadmap", value: "Bản đồ kỹ năng theo chặng" },
      { label: "Study Plan AI", value: "Lịch học ngày/tuần & Task" },
    ],
  },
  {
    id: "career-chat-vs-expert-chat",
    category: "ai",
    question: "Career Chat (AI Career Advisor), Expert Chat và Meowl AI khác gì nhau?",
    summary: "Ba công cụ AI hỗ trợ từng nhu cầu riêng: học tập hằng ngày, định hướng sự nghiệp và hỏi đáp chuyên môn sâu.",
    icon: <MessageSquare size={18} />,
    details: [
      "Meowl AI (AI Assistant): Trợ lý đồng hành tích hợp sẵn trên các trang học tập, giải thích khái niệm nhanh, hướng dẫn thao tác và gợi ý bước tiếp theo.",
      "Expert Chat: Chế độ hỏi đáp chuyên sâu theo từng lĩnh vực (Code, System Design, QA, Data, Product...) với hạn mức theo gói (50 / 100 lượt hoặc không giới hạn).",
      "Career Chat (AI Career Advisor — đặc quyền Cố Vấn Pro): Cố vấn nghề nghiệp không giới hạn, phân tích khoảng trống kỹ năng, lộ trình chuyển ngành, chuẩn bị phỏng vấn và định vị mức lương.",
    ],
    highlight: [
      { label: "Sinh Viên", value: "50 lượt Expert Chat" },
      { label: "Kỹ Năng+", value: "100 lượt Expert Chat" },
      { label: "Cố Vấn Pro", value: "Career Chat không giới hạn" },
    ],
  },
  {
    id: "mentor-booking",
    category: "career",
    question: "Gói Premium có bao gồm phí đặt lịch Mentor 1:1 không?",
    summary: "Phí đặt lịch cố vấn 1:1 với Mentor được tính riêng theo từng chuyên gia.",
    icon: <Users size={18} />,
    details: [
      "Các phiên cố vấn 1:1 (Mentorship) và đồng hành theo lộ trình (Roadmap Mentoring) được thanh toán riêng theo mức phí công khai của từng Mentor đã xác thực.",
      "Tuy nhiên, gói Premium giúp bạn chuẩn bị sẵn lộ trình AI, hồ sơ Portfolio và danh sách kỹ năng trọng tâm trước buổi hẹn — giúp tối ưu thời gian và chi phí khi làm việc cùng Mentor.",
    ],
    note: "Mẹo: Bạn có thể nhắn tin trao đổi trước (Pre-chat) với các Mentor có bật hỗ trợ để chọn đúng chuyên gia phù hợp.",
  },
  {
    id: "portfolio-cv",
    category: "career",
    question: "Portfolio AI tự động & xuất CV 1-Click chuẩn ATS hoạt động ra sao?",
    summary: "Tự động đồng bộ kỹ năng, chứng chỉ xác thực từ lộ trình và xuất CV chuẩn ATS chỉ với 1 lần nhấn.",
    icon: <FileUser size={18} />,
    details: [
      "Mỗi chặng kỹ năng, dự án thực chiến hoặc chứng chỉ hoàn thành trên SkillVerse sẽ được đồng bộ trực tiếp vào hồ sơ Portfolio công khai có đường dẫn (Slug) cá nhân.",
      "Công cụ Portfolio AI tự động gợi ý cách diễn đạt thành tích, tối ưu từ khóa nghề nghiệp theo chuẩn hệ thống lọc hồ sơ (ATS) của doanh nghiệp.",
      "Bạn có thể chia sẻ link Portfolio trực tiếp cho nhà tuyển dụng hoặc xuất bản CV PDF gọn đẹp chỉ với 1 click.",
    ],
  },
  {
    id: "jobs-ranking",
    category: "career",
    question: "Xếp hạng hiển thị ứng viên & Gợi ý việc làm / Micro-job từ AI mang lại lợi thế gì?",
    summary: "Đẩy hồ sơ lên vị trí ưu tiên trước nhà tuyển dụng và tự động khớp việc làm phù hợp năng lực.",
    icon: <Briefcase size={18} />,
    details: [
      "Hệ thống Job Lab kết nối cả việc làm toàn thời gian (Full-time) lẫn dự án ngắn hạn thực chiến (Micro-job) để bạn tích lũy kinh nghiệm và thu nhập.",
      "Với gói Cố Vấn Pro, AI tự động đối chiếu kỹ năng đã xác thực trong Roadmap & Portfolio để đề xuất các cơ hội có tỷ lệ khớp cao nhất.",
      "Tính năng Xếp hạng hiển thị ứng viên giúp hồ sơ của bạn nổi bật hơn trong kết quả tìm kiếm của doanh nghiệp tuyển dụng trên nền tảng.",
    ],
  },
  {
    id: "coin-crown",
    category: "career",
    question: "Coin Reward x2 và Crown Profile (Silver / Gold / Diamond) dùng để làm gì?",
    summary: "Nhân đôi tốc độ tích lũy Coin thưởng và nhận khung huy hiệu nổi bật theo hạng gói.",
    icon: <Coins size={18} />,
    details: [
      "Khi hoàn thành bài học, cột mốc lộ trình hoặc nhiệm vụ trên SkillVerse, bạn nhận được Coin thưởng để đổi skin Meowl độc quyền tại Meowl Shop và các vật phẩm hệ sinh thái.",
      "Thành viên Cố Vấn Pro được hưởng tốc độ tích lũy Coin Reward x2 cho các hoạt động học tập.",
      "Crown Profile (Silver cho Sinh Viên, Gold cho Kỹ Năng+, Diamond Luxury cho Cố Vấn Pro) hiển thị khung avatar đặc trưng tại Hồ sơ công khai, Cộng đồng và trang Tuyển dụng.",
    ],
  },
  {
    id: "cancel-data-safety",
    category: "billing",
    question: "Nếu hủy gói hoặc hết hạn Premium, dữ liệu Roadmap và Portfolio có bị mất không?",
    summary: "Toàn bộ dữ liệu học tập, Roadmap, chứng chỉ và Portfolio của bạn vẫn được giữ nguyên.",
    icon: <ShieldCheck size={18} />,
    details: [
      "Khi tắt tự động gia hạn hoặc hủy gói, tài khoản vẫn giữ nguyên toàn bộ quyền lợi Premium cho đến hết chu kỳ đã thanh toán (trừ trường hợp hủy hoàn tiền ngay).",
      "Sau khi quay về gói Miễn phí, mọi Roadmap đã tạo, tiến độ khóa học, chứng chỉ xác thực và Portfolio đều được bảo toàn — chỉ hạn mức tạo mới và tính năng AI chuyên sâu quay về mức tiêu chuẩn.",
    ],
  },
  {
    id: "invoice",
    category: "billing",
    question: "Tôi có thể xem và tải hóa đơn sau khi nâng cấp gói không?",
    summary: "Có — hóa đơn điện tử được tạo tự động ngay sau khi thanh toán thành công.",
    icon: <Receipt size={18} />,
    details: [
      "Ngay trên thẻ gói đang sử dụng ở phía trên, bạn chỉ cần bấm nút 'Hóa đơn' để xem đầy đủ thông tin giao dịch, mã đơn hàng, thời hạn gói và tải về lưu trữ.",
      "Lịch sử trừ tiền và nạp ví cũng được lưu đầy đủ trong trang Quản lý Ví SkillVerse.",
    ],
  },
];

const PremiumFAQ: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<FaqCategory>("all");
  const [openItem, setOpenItem] = useState<string | null>("student-pack");

  const filteredItems = useMemo(() => {
    if (activeCategory === "all") return FAQ_ITEMS;
    return FAQ_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const toggleItem = (id: string) => {
    setOpenItem((prev) => (prev === id ? null : id));
  };

  return (
    <section className="pfaq-section" aria-labelledby="pfaq-heading">
      <div className="pfaq-inner">
        <div className="pfaq-header">
          <div className="pfaq-badge">
            <HelpCircle size={14} aria-hidden="true" />
            <span>Giải đáp chi tiết</span>
          </div>
          <h2 id="pfaq-heading" className="pfaq-title">
            Câu hỏi thường gặp
          </h2>
          <p className="pfaq-subtitle">
            Mọi thông tin về quyền lợi gói Premium, công cụ AI, thanh toán Ví
            SkillVerse và chính sách nâng cấp.
          </p>

          <div
            className="pfaq-tabs"
            role="tablist"
            aria-label="Lọc câu hỏi theo chủ đề"
          >
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`pfaq-tab ${isActive ? "pfaq-tab--active" : ""}`}
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setOpenItem(null);
                  }}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pfaq-list">
          {filteredItems.map((item) => {
            const isOpen = openItem === item.id;
            return (
              <div
                key={item.id}
                className={`pfaq-item ${isOpen ? "pfaq-item--open" : ""}`}
              >
                <button
                  type="button"
                  className="pfaq-trigger"
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={isOpen}
                >
                  <div className="pfaq-trigger-left">
                    <span className="pfaq-icon" aria-hidden="true">
                      {item.icon}
                    </span>
                    <div className="pfaq-question-wrap">
                      <span className="pfaq-question">{item.question}</span>
                      <span className="pfaq-summary">{item.summary}</span>
                    </div>
                  </div>
                  <ChevronDown
                    size={18}
                    className={`pfaq-chevron ${isOpen ? "pfaq-chevron--open" : ""}`}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: "easeOut" }}
                      style={{ overflow: "hidden" }}
                    >
                      <div className="pfaq-answer-inner">
                        {item.highlight && item.highlight.length > 0 && (
                          <div className="pfaq-highlight-row">
                            {item.highlight.map((hl, i) => (
                              <div key={i} className="pfaq-highlight-chip">
                                <span className="pfaq-highlight-label">
                                  {hl.label}
                                </span>
                                <strong className="pfaq-highlight-value">
                                  {hl.value}
                                </strong>
                              </div>
                            ))}
                          </div>
                        )}

                        <ul className="pfaq-detail-list">
                          {item.details.map((line, i) => (
                            <li key={i} className="pfaq-detail-item">
                              <CheckCircle2
                                size={15}
                                className="pfaq-detail-icon"
                                aria-hidden="true"
                              />
                              <span>{line}</span>
                            </li>
                          ))}
                        </ul>

                        {item.note && (
                          <p className="pfaq-note">{item.note}</p>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PremiumFAQ;
