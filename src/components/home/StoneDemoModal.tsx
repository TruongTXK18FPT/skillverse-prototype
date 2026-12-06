import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import {
  X,
  Send,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  ArrowRight,
  Play,
  ShieldCheck,
  FileText,
  Copy,
  Check,
  Cpu,
  UserCheck,
  Star,
  Zap,
  Award,
  Layers,
  Maximize2,
  Minimize2,
  TrendingUp,
  Briefcase,
  BookOpen,
} from "lucide-react";
import CertificateTemplate from "../certificate/CertificateTemplate";
import "./StoneDemoModal.css";

export type StoneDemoId =
  | "career-advisor"
  | "ai-roadmap"
  | "interactive-learning"
  | "instant-feedback"
  | "verified-certificate"
  | "smart-portfolio";

export interface StoneDemoConfig {
  id: StoneDemoId;
  stepNumber: string;
  phaseLabel: string;
  title: string;
  stoneName: string;
  stoneImage: string;
  glowColor: string;
  ctaText: string;
  ctaRoute: string;
}

interface StoneDemoModalProps {
  stone: StoneDemoConfig | null;
  onClose: () => void;
  onSelectStone?: (id: StoneDemoId) => void;
  allStones?: StoneDemoConfig[];
}

/* =========================================================
   1. DEMO: CỐ VẤN NGHỀ NGHIỆP AI (MEOWL_BG_CLEAR AUTO PROMPT -> THINKING -> RESULT)
   ========================================================= */
const CAREER_SCENARIOS = [
  {
    label: "UI/UX & Sản phẩm Số",
    prompt:
      "Mình thích sáng tạo giao diện và phân tích hành vi người dùng, muốn trở thành UI/UX Designer trong 5 tháng từ con số 0 thì lộ trình học thế nào?",
    thinking: [
      "Phân tích hồ sơ mục tiêu: Phù hợp nhóm nghề Thiết kế Sản phẩm (Product & UX Design) nhờ tư duy thẩm mỹ và thấu cảm người dùng.",
      "Đối chiếu khung năng lực tuyển dụng 2026: Doanh nghiệp ưu tiên ứng viên thành thạo Figma, Design System, UX Research và có tối thiểu 2 Case Study thực tế.",
      "Thiết kế lộ trình 3 chặng (20 tuần) kết hợp thực hành giao diện thực chiến và Mentor sửa bài 1:1.",
    ],
    roleTitle: "Junior UI/UX & Product Designer",
    matchScore: "95% Phù hợp",
    salaryRange: "13 – 20 triệu VNĐ/tháng",
    stages: [
      {
        time: "Tháng 1 – 2",
        name: "Chặng 1: Tư Duy Thiết Kế & Thành Thạo Figma",
        items: [
          "Nguyên lý bố cục, màu sắc & Typography",
          "Wireframe, Auto Layout & Component Figma",
          "Bài tập thực tế: Thiết kế lại trang đặt lịch",
        ],
      },
      {
        time: "Tháng 3 – 4",
        name: "Chặng 2: UX Research & Design System Chuẩn Doanh Nghiệp",
        items: [
          "Phỏng vấn người dùng & vẽ User Journey Map",
          "Xây dựng Prototype tương tác mượt mà",
          "Kiểm thử khả năng sử dụng (Usability Testing)",
        ],
      },
      {
        time: "Tháng 5",
        name: "Chặng 3: Case Study Thực Chiến & Portfolio",
        items: [
          "Hoàn thiện 2 Case Study App & Web trọn vẹn",
          "Mentor chuyên gia nhận xét & tối ưu hồ sơ",
          "Xuất CV chuẩn ATS & luyện phỏng vấn 1:1",
        ],
      },
    ],
  },
  {
    label: "Digital Marketing & AI",
    prompt:
      "Mình là sinh viên năm 3 ngành Kinh tế, muốn làm Digital Marketing Specialist kết hợp công cụ AI trong 4 tháng thì cần học những gì?",
    thinking: [
      "Phân tích lợi thế: Nền tảng kinh tế giúp nắm bắt nhanh chân dung khách hàng, phễu chuyển đổi và chỉ số ROI.",
      "Xác định bộ kỹ năng thiết yếu: Content Strategy, Performance Ads, SEO cơ bản, Đo lường GA4 & Ứng dụng AI tối ưu nội dung.",
      "Tổng hợp lộ trình 16 tuần gắn liền chiến dịch thực tế để có số liệu thật đưa vào Portfolio.",
    ],
    roleTitle: "Digital Marketing & Growth Specialist",
    matchScore: "93% Phù hợp",
    salaryRange: "12 – 19 triệu VNĐ/tháng",
    stages: [
      {
        time: "Tháng 1",
        name: "Chặng 1: Nền Tảng Marketing Số & Chân Dung Khách Hàng",
        items: [
          "Xây dựng Customer Persona & Hành trình mua hàng",
          "Kỹ thuật viết nội dung đa kênh & ứng dụng AI",
          "Lập kế hoạch truyền thông tổng thể 30 ngày",
        ],
      },
      {
        time: "Tháng 2 – 3",
        name: "Chặng 2: Chạy Chiến Dịch & Tối Ưu Chuyển Đổi",
        items: [
          "Thiết lập & tối ưu Facebook / TikTok / Google Ads",
          "Tối ưu SEO On-page & Landing Page chuyển đổi",
          "Đọc hiểu chỉ số CTR, CPA, ROAS trên Dashboard",
        ],
      },
      {
        time: "Tháng 4",
        name: "Chặng 3: Dự Án Thực Chiến & Đóng Gói Hồ Sơ",
        items: [
          "Triển khai 1 chiến dịch thực tế có báo cáo KPI",
          "Review kế hoạch 1:1 cùng Marketing Manager",
          "Tạo Portfolio chiến dịch & 1-Click xuất CV",
        ],
      },
    ],
  },
  {
    label: "Frontend React (6 tháng)",
    prompt:
      "Mình là sinh viên năm 2 CNTT biết cơ bản HTML/CSS/JS, muốn trở thành Frontend React Developer thực chiến trong 6 tháng thì lộ trình cụ thể thế nào?",
    thinking: [
      "Phân tích nền tảng đầu vào: Đã nắm HTML5, CSS3, JavaScript cơ bản (tiết kiệm ~4 tuần nhập môn).",
      "Đối chiếu dữ liệu tuyển dụng 2026: 84% vị trí Junior Frontend yêu cầu TypeScript, React Hooks, quản lý State & tích hợp API.",
      "Tổng hợp lộ trình 3 chặng (24 tuần) theo mô hình Học – Luyện – Làm của SkillVerse.",
    ],
    roleTitle: "Junior Frontend React Developer",
    matchScore: "94% Phù hợp",
    salaryRange: "12 – 18 triệu VNĐ/tháng",
    stages: [
      {
        time: "Tháng 1 – 2",
        name: "Chặng 1: Modern JS (ES6+) & TypeScript Vững Chắc",
        items: [
          "Async/Await, Closure, DOM nâng cao",
          "TypeScript Types & Generics thực dụng",
          "Mini-project: Dashboard quản lý cá nhân",
        ],
      },
      {
        time: "Tháng 3 – 4",
        name: "Chặng 2: React Ecosystem & Giao Diện Chuẩn UX",
        items: [
          "React 19 Hooks, Router, State Management",
          "Responsive UI & tối ưu hiệu năng hiển thị",
          "Kết nối RESTful API & Authentication",
        ],
      },
      {
        time: "Tháng 5 – 6",
        name: "Chặng 3: Dự Án Thực Chiến & Sẵn Sàng Ứng Tuyển",
        items: [
          "Capstone Web App hoàn chỉnh có triển khai thực",
          "Review 1:1 cùng Mentor xác thực",
          "Tối ưu Portfolio & Mock Interview",
        ],
      },
    ],
  },
];

const CareerAdvisorDemo: React.FC = () => {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [typedText, setTypedText] = useState("");
  const [phase, setPhase] = useState<"typing" | "sending" | "thinking" | "done">("typing");
  const [visibleThoughts, setVisibleThoughts] = useState(0);
  const [runKey, setRunKey] = useState(0);

  const scenario = CAREER_SCENARIOS[scenarioIdx];

  useEffect(() => {
    setTypedText("");
    setPhase("typing");
    setVisibleThoughts(0);

    let charIdx = 0;
    const fullPrompt = scenario.prompt;
    const timers: number[] = [];

    const typeInterval = window.setInterval(() => {
      charIdx += 4;
      if (charIdx >= fullPrompt.length) {
        setTypedText(fullPrompt);
        window.clearInterval(typeInterval);
        setPhase("sending");

        const t1 = window.setTimeout(() => {
          setPhase("thinking");
          scenario.thinking.forEach((_, idx) => {
            const tStep = window.setTimeout(() => {
              setVisibleThoughts(idx + 1);
            }, (idx + 1) * 420);
            timers.push(tStep);
          });

          const tDone = window.setTimeout(() => {
            setPhase("done");
          }, scenario.thinking.length * 420 + 480);
          timers.push(tDone);
        }, 380);
        timers.push(t1);
      } else {
        setTypedText(fullPrompt.slice(0, charIdx));
      }
    }, 22);

    return () => {
      window.clearInterval(typeInterval);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [scenarioIdx, runKey, scenario.prompt, scenario.thinking]);

  return (
    <div className="sv-demo-body">
      <div className="sv-demo-toolbar">
        <div className="sv-demo-tabs">
          {CAREER_SCENARIOS.map((item, idx) => (
            <button
              key={item.label}
              type="button"
              className={`sv-demo-tab ${scenarioIdx === idx ? "active" : ""}`}
              onClick={() => setScenarioIdx(idx)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="sv-demo-replay-btn"
          onClick={() => setRunKey((k) => k + 1)}
        >
          <RotateCcw size={14} />
          <span>Chạy lại</span>
        </button>
      </div>

      <div className="sv-career-advisor-stage">
        {/* Left: Interactive Chat, Thinking & Roadmap Result */}
        <div className="sv-career-chat-box">
          <div className="sv-meowl-advisor-bar">
            <div className="sv-meowl-advisor-meta">
              <div className="sv-meowl-name-row">
                <strong>Meowl AI Career Specialist</strong>
                <span className="sv-meowl-tag">TƯ VẤN AI 24/7</span>
              </div>
              <p>
                {phase === "typing" && "Đang nhận câu hỏi từ người học..."}
                {phase === "sending" && "Đã nhận! Đang kích hoạt bộ suy luận nghề nghiệp..."}
                {phase === "thinking" && "Meowl đang phân tích năng lực & thiết kế lộ trình..."}
                {phase === "done" && "Đã hoàn tất phân tích lộ trình cá nhân hóa!"}
              </p>
            </div>
          </div>

          {phase !== "typing" && (
            <div className="sv-user-prompt-bubble">
              <span className="sv-bubble-sender">Bạn vừa hỏi:</span>
              <p>{scenario.prompt}</p>
            </div>
          )}

          {(phase === "thinking" || phase === "done") && (
            <div className={`sv-thinking-panel ${phase === "done" ? "completed" : ""}`}>
              <div className="sv-thinking-header">
                <Cpu size={15} className={phase === "thinking" ? "sv-spin" : ""} />
                <span>
                  {phase === "thinking"
                    ? "Quá trình suy luận & phân tích chuyên sâu (AI Thinking)..."
                    : `Đã suy luận qua ${scenario.thinking.length} bước dữ liệu nghề nghiệp`}
                </span>
              </div>
              <ul className="sv-thinking-steps">
                {scenario.thinking.slice(0, visibleThoughts).map((step, i) => (
                  <li key={i}>
                    <CheckCircle2 size={14} />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {phase === "done" && (
            <div className="sv-career-result-card">
              <div className="sv-career-result-top">
                <div>
                  <span className="sv-result-eyebrow">ĐỀ XUẤT LỘ TRÌNH NGHỀ NGHIỆP</span>
                  <h4>{scenario.roleTitle}</h4>
                </div>
                <div className="sv-career-badges">
                  <span className="sv-badge-match">{scenario.matchScore}</span>
                  <span className="sv-badge-salary">{scenario.salaryRange}</span>
                </div>
              </div>

              <div className="sv-career-stages-grid">
                {scenario.stages.map((st, idx) => (
                  <div key={idx} className="sv-career-stage-item">
                    <span className="sv-stage-time">{st.time}</span>
                    <h5>{st.name}</h5>
                    <ul>
                      {st.items.map((point, pIdx) => (
                        <li key={pIdx}>{point}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className={`sv-prompt-input-bar ${phase === "sending" ? "enter-flash" : ""}`}>
            <div className="sv-prompt-text">
              {phase === "typing" ? (
                <>
                  {typedText}
                  <span className="sv-typing-cursor">|</span>
                </>
              ) : (
                <span className="sv-prompt-placeholder">
                  Đã tự động Enter gửi câu hỏi cho Meowl AI ✓
                </span>
              )}
            </div>
            <div className={`sv-enter-key-btn ${phase === "sending" ? "pressed" : ""}`}>
              <span>Enter</span>
              <Send size={14} />
            </div>
          </div>
        </div>

        {/* Right: Standing Meowl AI Assistant always answering */}
        <aside className="sv-meowl-right-stand" aria-label="Trợ lý AI Meowl đang trả lời">
          <div className="sv-meowl-speech-bubble">
            <span className="sv-speech-dot" />
            <span>
              {phase === "typing" && "Mình đang lắng nghe câu hỏi của bạn..."}
              {phase === "sending" && "Nhận câu hỏi rồi! Để mình phân tích ngay nhé."}
              {phase === "thinking" && "Đang đối chiếu dữ liệu ngành & lập lộ trình..."}
              {phase === "done" && "Đây là lộ trình 3 chặng tối ưu nhất dành cho bạn!"}
            </span>
          </div>

          <div className="sv-meowl-stand-figure">
            <div className="sv-meowl-stand-aura" aria-hidden="true" />
            <img
              src="/images/meowl_bg_clear.png"
              alt="Mascot AI Meowl đứng tư vấn nghề nghiệp"
              className={`sv-meowl-stand-img ${phase === "thinking" ? "thinking" : ""}`}
            />
            <div className="sv-meowl-stand-pedestal" aria-hidden="true" />
          </div>

          <div className="sv-meowl-stand-badge">
            <span className="sv-meowl-online-dot inline" />
            <strong>MEOWL AI • ĐANG TRẢ LỜI</strong>
          </div>
        </aside>
      </div>
    </div>
  );
};

/* =========================================================
   2. DEMO: LỘ TRÌNH HỌC BẰNG AI & MENTOR XÁC THỰC (ĐA NGÀNH)
   ========================================================= */
const QUIZ_QUESTIONS = [
  {
    q: "Câu 1/2: Lĩnh vực nghề nghiệp bạn muốn xây dựng lộ trình là gì?",
    options: [
      { id: "ux", label: "Thiết kế UI/UX & Sản phẩm Số (Product Design)" },
      { id: "mkt", label: "Digital Marketing & Tăng trưởng Kinh doanh" },
      { id: "tech", label: "Phân tích Dữ liệu & Công nghệ Phần mềm" },
    ],
  },
  {
    q: "Câu 2/2: Kinh nghiệm thực tế hiện tại của bạn đang ở mức nào?",
    options: [
      { id: "lv1", label: "Mới bắt đầu – Cần lộ trình bài bản từ gốc" },
      { id: "lv2", label: "Đã nắm cơ bản – Cần rút gọn & làm dự án thật" },
      { id: "lv3", label: "Đã có sản phẩm mẫu – Muốn nâng cấp chuẩn doanh nghiệp" },
    ],
  },
];

const VERIFIED_MENTORS = {
  ux: [
    {
      name: "Lê Minh Thư",
      role: "Senior Product Designer • 6 năm KN",
      skills: ["UX Research", "Design System", "Figma Pro"],
      rating: "5.0",
      sessions: "150+ buổi mentoring",
    },
    {
      name: "Phạm Gia Huy",
      role: "Lead UI/UX Architect • 7 năm KN",
      skills: ["Mobile App UX", "Usability Test", "Portfolio Review"],
      rating: "4.9",
      sessions: "110+ buổi mentoring",
    },
  ],
  mkt: [
    {
      name: "Nguyễn Thảo Vy",
      role: "Growth Marketing Manager • 7 năm KN",
      skills: ["Performance Ads", "Content Strategy", "GA4 Analytics"],
      rating: "4.9",
      sessions: "135+ buổi mentoring",
    },
    {
      name: "Trần Quốc Khánh",
      role: "Head of Digital Brand • 8 năm KN",
      skills: ["Brand Positioning", "SEO & Funnel", "AI Marketing"],
      rating: "5.0",
      sessions: "98+ buổi mentoring",
    },
  ],
  tech: [
    {
      name: "Võ Thanh Trúc",
      role: "Lead Data & Product Analyst • 6 năm KN",
      skills: ["SQL", "Power BI", "Business Intelligence"],
      rating: "5.0",
      sessions: "125+ buổi mentoring",
    },
    {
      name: "Trần Minh Khoa",
      role: "Senior Software Engineer • 6 năm KN",
      skills: ["React & TypeScript", "System Design", "Career Coaching"],
      rating: "4.9",
      sessions: "140+ buổi mentoring",
    },
  ],
};

const AiRoadmapMentorDemo: React.FC = () => {
  const [step, setStep] = useState<"quiz" | "generating" | "result">("quiz");
  const [track, setTrack] = useState<"ux" | "mkt" | "tech">("ux");
  const [level, setLevel] = useState<string>("lv2");
  const [selectedMentor, setSelectedMentor] = useState<string | null>(null);

  const handleGenerate = (chosenTrack = track, chosenLevel = level) => {
    setTrack(chosenTrack);
    setLevel(chosenLevel);
    setSelectedMentor(null);
    setStep("generating");
    window.setTimeout(() => {
      setStep("result");
    }, 900);
  };

  const trackNames = {
    ux: "Lộ trình AI: UI/UX & Thiết Kế Sản Phẩm Số Thực Chiến",
    mkt: "Lộ trình AI: Digital Marketing & Tăng Trưởng Đa Kênh",
    tech: "Lộ trình AI: Phân Tích Dữ Liệu & Phát Triển Sản Phẩm Công Nghệ",
  };

  const mentors = VERIFIED_MENTORS[track];

  return (
    <div className="sv-demo-body">
      <div className="sv-demo-toolbar">
        <div className="sv-roadmap-progress-pills">
          <span className={`sv-step-chip ${step === "quiz" ? "active" : "done"}`}>
            1. Trắc nghiệm đầu vào
          </span>
          <span
            className={`sv-step-chip ${step === "generating" ? "active" : step === "result" ? "done" : ""}`}
          >
            2. Khởi tạo Lộ trình AI
          </span>
          <span className={`sv-step-chip ${step === "result" ? "active" : ""}`}>
            3. Ghép Mentor xác thực
          </span>
        </div>
        {step === "result" ? (
          <button
            type="button"
            className="sv-demo-replay-btn"
            onClick={() => setStep("quiz")}
          >
            <RotateCcw size={14} />
            <span>Làm lại bài test</span>
          </button>
        ) : (
          <button
            type="button"
            className="sv-demo-replay-btn highlight"
            onClick={() => handleGenerate("ux", "lv2")}
          >
            <Zap size={14} />
            <span>Tự động điền &amp; Tạo ngay</span>
          </button>
        )}
      </div>

      {step === "quiz" && (
        <div className="sv-quiz-panel">
          <div className="sv-quiz-group">
            <h4>{QUIZ_QUESTIONS[0].q}</h4>
            <div className="sv-quiz-options">
              {QUIZ_QUESTIONS[0].options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`sv-quiz-opt ${track === opt.id ? "selected" : ""}`}
                  onClick={() => setTrack(opt.id as "ux" | "mkt" | "tech")}
                >
                  <CheckCircle2 size={16} />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="sv-quiz-group">
            <h4>{QUIZ_QUESTIONS[1].q}</h4>
            <div className="sv-quiz-options">
              {QUIZ_QUESTIONS[1].options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`sv-quiz-opt ${level === opt.id ? "selected" : ""}`}
                  onClick={() => setLevel(opt.id)}
                >
                  <CheckCircle2 size={16} />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="sv-primary-action-btn"
            onClick={() => handleGenerate()}
          >
            <Sparkles size={18} />
            <span>Phân tích kết quả &amp; Tạo ngay Lộ trình AI</span>
          </button>
        </div>
      )}

      {step === "generating" && (
        <div className="sv-generating-state">
          <div className="sv-radar-spinner" />
          <h4>AI đang chấm điểm năng lực đầu vào &amp; tối ưu hóa các chặng học...</h4>
          <p>Đang lọc danh sách Mentor chuyên gia đã xác thực phù hợp nhất với bạn</p>
        </div>
      )}

      {step === "result" && (
        <div className="sv-roadmap-mentor-result">
          <div className="sv-generated-roadmap-box">
            <div className="sv-gen-header">
              <div>
                <span className="sv-result-eyebrow">LỘ TRÌNH CÁ NHÂN HÓA ĐÃ SẴN SÀNG</span>
                <h4>{trackNames[track]}</h4>
              </div>
              <span className="sv-calibrated-badge">
                {level === "lv1"
                  ? "Chế độ: Từ gốc (16 tuần)"
                  : level === "lv2"
                    ? "Đã miễn giảm 25% bài cơ bản"
                    : "Chế độ: Tăng tốc dự án thực tế"}
              </span>
            </div>

            <div className="sv-roadmap-nodes-track">
              <div className="sv-r-node completed">
                <span className="sv-r-dot">✓</span>
                <strong>Chặng 1: Đánh giá đầu vào</strong>
                <small>{level === "lv1" ? "Mở khóa bài nhập môn" : "Đạt chuẩn miễn giảm"}</small>
              </div>
              <div className="sv-r-node active">
                <span className="sv-r-dot">02</span>
                <strong>Chặng 2: Kỹ năng cốt lõi</strong>
                <small>12 bài Micro-learning thực tế</small>
              </div>
              <div className="sv-r-node">
                <span className="sv-r-dot">03</span>
                <strong>Chặng 3: Dự án thực chiến</strong>
                <small>Review trực tiếp cùng Mentor</small>
              </div>
              <div className="sv-r-node">
                <span className="sv-r-dot">04</span>
                <strong>Chặng 4: Chứng chỉ &amp; CV</strong>
                <small>Sẵn sàng ứng tuyển</small>
              </div>
            </div>
          </div>

          <div className="sv-verified-mentors-box">
            <div className="sv-mentor-header-row">
              <h5>
                <UserCheck size={17} /> Mentor Được Xác Thực Đề Xuất Đồng Hành
              </h5>
              <span>Hồ sơ &amp; chứng chỉ chuyên môn đã kiểm duyệt</span>
            </div>

            <div className="sv-mentors-grid">
              {mentors.map((m) => {
                const isChosen = selectedMentor === m.name;
                return (
                  <div
                    key={m.name}
                    className={`sv-mentor-card ${isChosen ? "chosen" : ""}`}
                  >
                    <div className="sv-mentor-top">
                      <div>
                        <strong>{m.name}</strong>
                        <p>{m.role}</p>
                      </div>
                      <span className="sv-verified-shield">
                        <ShieldCheck size={13} /> Đã xác thực
                      </span>
                    </div>
                    <div className="sv-mentor-skills">
                      {m.skills.map((s) => (
                        <span key={s}>{s}</span>
                      ))}
                    </div>
                    <div className="sv-mentor-footer">
                      <span className="sv-mentor-rating">
                        <Star size={13} fill="#fbbf24" color="#fbbf24" /> {m.rating} ({m.sessions})
                      </span>
                      <button
                        type="button"
                        className={`sv-mentor-pick-btn ${isChosen ? "picked" : ""}`}
                        onClick={() => setSelectedMentor(m.name)}
                      >
                        {isChosen ? "✓ Đã chọn đồng hành" : "Đồng hành 1:1"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================
   3. DEMO: HỌC TẬP TƯƠNG TÁC (TÌNH HUỐNG THỰC CHIẾN ĐA NGÀNH - KHÔNG CHỈ CODE)
   ========================================================= */
const INTERACTIVE_CASES = [
  {
    id: "marketing",
    tab: "Chiến lược Marketing",
    moduleTag: "MICRO-LEARNING • 7 PHÚT THỰC HÀNH",
    title: "Tình huống: Tối ưu tỷ lệ đăng ký cho chiến dịch ra mắt sản phẩm mới",
    brief:
      "Landing Page của bạn có 5.000 lượt truy cập mỗi tuần nhưng tỷ lệ đăng ký chỉ đạt 1.4%. Dữ liệu cho thấy 70% khách hàng rời trang ngay ở màn hình đầu tiên. Bạn chọn giải pháp ưu tiên nào?",
    options: [
      {
        label: "Tăng gấp đôi ngân sách quảng cáo để kéo thêm 10.000 lượt truy cập",
        correct: false,
        kpiBefore: "1.4%",
        kpiAfter: "1.3%",
        feedback:
          "Chưa tối ưu: Kéo thêm traffic khi trang đích chưa thuyết phục sẽ làm tăng chi phí CPA mà không giải quyết điểm nghẽn.",
      },
      {
        label: "Làm rõ giá trị cốt lõi ngay đầu trang, rút gọn form còn 2 bước & bổ sung minh chứng thực tế",
        correct: true,
        kpiBefore: "1.4%",
        kpiAfter: "4.8% (+242%)",
        feedback:
          "Xuất sắc! Giải quyết đúng điểm nghẽn trải nghiệm đầu trang giúp tăng tỷ lệ chuyển đổi lên 4.8% và giảm 58% chi phí khách hàng.",
      },
      {
        label: "Thêm 5 popup giảm giá liên tục ngay khi khách vừa mở trang",
        correct: false,
        kpiBefore: "1.4%",
        kpiAfter: "0.9%",
        feedback:
          "Phản tác dụng: Quá nhiều popup che khuất nội dung khiến tỷ lệ thoát trang tăng vọt.",
      },
    ],
  },
  {
    id: "ux",
    tab: "Thiết kế UI/UX",
    moduleTag: "MICRO-LEARNING • CASE STUDY SẢN PHẨM",
    title: "Tình huống: Giảm tỷ lệ bỏ dở ở bước thanh toán trên ứng dụng di động",
    brief:
      "Người dùng thường thoát ứng dụng tại màn hình nhập thông tin thanh toán vì phải điền quá nhiều trường bắt buộc. Đâu là hướng cải thiện UX chuẩn xác nhất?",
    options: [
      {
        label: "Áp dụng thanh toán 1 chạm, chia tiến trình rõ ràng & hiển thị tổng chi phí minh bạch ngay đầu",
        correct: true,
        kpiBefore: "42% hoàn tất",
        kpiAfter: "79% hoàn tất",
        feedback:
          "Chính xác! Giảm tải nhận thức (Cognitive Load) và minh bạch chi phí giúp tỷ lệ hoàn tất giao dịch tăng gần gấp đôi.",
      },
      {
        label: "Thu nhỏ cỡ chữ lại để nhét toàn bộ 14 ô nhập liệu vào cùng 1 màn hình",
        correct: false,
        kpiBefore: "42% hoàn tất",
        kpiAfter: "31% hoàn tất",
        feedback:
          "Vi phạm nguyên tắc UX Mobile: Chữ quá nhỏ và mật độ dày gây mỏi mắt, tăng lỗi nhập liệu trên điện thoại.",
      },
      {
        label: "Đổi màu nút thanh toán sang màu xám nhạt cho đồng bộ nền",
        correct: false,
        kpiBefore: "42% hoàn tất",
        kpiAfter: "28% hoàn tất",
        feedback:
          "Sai nguyên lý tương phản (Contrast): Nút hành động chính (CTA) cần nổi bật rõ ràng để dẫn dắt mắt người dùng.",
      },
    ],
  },
];

const InteractiveLearningDemo: React.FC = () => {
  const [caseIdx, setCaseIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number>(1);
  const [hasChecked, setHasChecked] = useState<boolean>(false);

  const activeCase = INTERACTIVE_CASES[caseIdx];
  const currentChoice = activeCase.options[selectedOpt] || activeCase.options[0];

  return (
    <div className="sv-demo-body">
      <div className="sv-demo-toolbar">
        <div className="sv-demo-tabs">
          {INTERACTIVE_CASES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={`sv-demo-tab ${caseIdx === idx ? "active" : ""}`}
              onClick={() => {
                setCaseIdx(idx);
                setSelectedOpt(0);
                setHasChecked(false);
              }}
            >
              {item.tab}
            </button>
          ))}
        </div>
      </div>

      <div className="sv-lab-split">
        <div className="sv-lab-editor">
          <div className="sv-lab-header">
            <BookOpen size={16} />
            <span>{activeCase.moduleTag}</span>
          </div>
          <h4 className="sv-case-title">{activeCase.title}</h4>
          <p className="sv-case-brief">{activeCase.brief}</p>

          <div className="sv-snippet-choices">
            {activeCase.options.map((item, idx) => (
              <button
                key={idx}
                type="button"
                className={`sv-snippet-btn ${selectedOpt === idx ? "active" : ""}`}
                onClick={() => {
                  setSelectedOpt(idx);
                  setHasChecked(false);
                }}
              >
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            className="sv-primary-action-btn"
            onClick={() => setHasChecked(true)}
          >
            <Play size={16} />
            <span>Kiểm chứng phương án &amp; Xem kết quả thực tế</span>
          </button>
        </div>

        <div className="sv-lab-preview">
          <div className="sv-lab-header">
            <TrendingUp size={16} />
            <span>Mô phỏng tác động thực tế (Live Simulation)</span>
          </div>

          <div
            className={`sv-live-widget ${hasChecked && currentChoice.correct ? "success" : ""}`}
          >
            <span className="sv-widget-tag">CHỈ SỐ HIỆU QUẢ DỰ ÁN</span>
            <div className="sv-kpi-compare-row">
              <div className="sv-kpi-box">
                <small>Trước tối ưu</small>
                <strong>{currentChoice.kpiBefore}</strong>
              </div>
              <ArrowRight size={18} className="sv-kpi-arrow" />
              <div className="sv-kpi-box highlight">
                <small>Sau khi áp dụng</small>
                <strong>{hasChecked ? currentChoice.kpiAfter : "Đang chờ chọn..."}</strong>
              </div>
            </div>

            <div className="sv-progress-bar-track">
              <div
                className="sv-progress-bar-fill"
                style={{
                  width: !hasChecked
                    ? "35%"
                    : currentChoice.correct
                      ? "96%"
                      : "28%",
                }}
              />
            </div>

            {hasChecked && (
              <div className={`sv-test-alert ${currentChoice.correct ? "pass" : "fail"}`}>
                <p>{currentChoice.feedback}</p>
                {currentChoice.correct && (
                  <div className="sv-xp-reward-row">
                    <span>⚡ +150 XP Thực chiến</span>
                    <span>🔥 Chuỗi 7 ngày học liên tiếp</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   4. DEMO: PHẢN HỒI & CHẤM BÀI TỨC THÌ (ĐA NGÀNH - BÀI NỘP DỰ ÁN)
   ========================================================= */
const FEEDBACK_DELIVERABLES = [
  {
    id: "campaign",
    tab: "Kế hoạch Chiến dịch Marketing",
    title: "Bài nộp dự án: Đề xuất Chiến dịch Ra mắt Khóa học AI cho Sinh viên",
    beforeText:
      "• Mục tiêu: Quảng bá rộng rãi cho sinh viên toàn quốc biết đến sản phẩm.\n• Kênh triển khai: Đăng bài hàng ngày trên Facebook và TikTok.\n• Ngân sách: Chi 100% vào chạy quảng cáo tiếp cận (Reach).",
    afterText:
      "• Mục tiêu SMART: Đạt 2.500 lượt đăng ký trải nghiệm miễn phí trong 30 ngày (CPA ≤ 25.000đ).\n• Kênh triển khai: Kết hợp TikTok Short Video giải quyết nỗi đau hướng nghiệp + Cộng đồng sinh viên đại học.\n• Phân bổ ngân sách: 60% Conversion Ads, 25% Retargeting & 15% A/B Testing nội dung.",
    beforeComment:
      "AI & Mentor phát hiện: Mục tiêu đang thiếu con số đo lường (SMART) và dồn 100% ngân sách vào Reach dễ lãng phí chuyển đổi. Hãy thử áp dụng gợi ý tối ưu!",
    afterComment:
      "Tuyệt vời! Kế hoạch đã có KPI định lượng rõ ràng, phễu chuyển đổi mạch lạc và phân bổ ngân sách khoa học chuẩn doanh nghiệp.",
  },
  {
    id: "ux-proposal",
    tab: "Báo cáo Nghiên cứu UX",
    title: "Bài nộp dự án: Đánh giá Trải nghiệm Onboarding cho Ứng dụng Học tập",
    beforeText:
      "• Nhận xét: Giao diện hiện tại nhìn hơi rối mắt, người dùng mới vào không biết bấm gì.\n• Đề xuất: Đổi màu nút bấm cho đẹp hơn và thêm nhiều hình ảnh minh họa.",
    afterText:
      "• Phát hiện từ dữ liệu (n=40 người dùng): 62% người học bỏ qua bước chọn lộ trình do màn hình có quá nhiều lựa chọn cùng lúc.\n• Đề xuất UX: Thiết kế luồng Onboarding 3 bước có thanh tiến trình, gợi ý lộ trình theo bài test 60 giây & giảm 50% thao tác thừa.",
    beforeComment:
      "AI & Mentor phát hiện: Nhận xét còn mang tính cảm tính, chưa dựa trên số liệu hành vi người dùng và thiếu giải pháp cấu trúc luồng.",
    afterComment:
      "Đạt chuẩn Senior Reviewer! Báo cáo đã gắn liền dữ liệu định lượng với giải pháp tối ưu hành trình người dùng cụ thể.",
  },
];

const InstantFeedbackDemo: React.FC = () => {
  const [tabIdx, setTabIdx] = useState(0);
  const [optimized, setOptimized] = useState(false);

  const item = FEEDBACK_DELIVERABLES[tabIdx];

  const metrics = optimized
    ? [
        { label: "Tính thực tiễn & Số liệu đo lường", score: 96 },
        { label: "Tư duy giải quyết vấn đề", score: 97 },
        { label: "Cấu trúc trình bày chuyên nghiệp", score: 95 },
      ]
    : [
        { label: "Tính thực tiễn & Số liệu đo lường", score: 66 },
        { label: "Tư duy giải quyết vấn đề", score: 74 },
        { label: "Cấu trúc trình bày chuyên nghiệp", score: 82 },
      ];

  return (
    <div className="sv-demo-body">
      <div className="sv-demo-toolbar">
        <div className="sv-demo-tabs">
          {FEEDBACK_DELIVERABLES.map((d, idx) => (
            <button
              key={d.id}
              type="button"
              className={`sv-demo-tab ${tabIdx === idx ? "active" : ""}`}
              onClick={() => {
                setTabIdx(idx);
                setOptimized(false);
              }}
            >
              {d.tab}
            </button>
          ))}
        </div>
      </div>

      <div className="sv-feedback-grid">
        <div className="sv-feedback-code-box">
          <div className="sv-lab-header">
            <Briefcase size={16} />
            <span>{item.title}</span>
          </div>
          <div className={`sv-deliverable-sheet ${optimized ? "upgraded" : ""}`}>
            {(optimized ? item.afterText : item.beforeText)
              .split("\n")
              .map((line, i) => (
                <p key={i}>{line}</p>
              ))}
          </div>

          {!optimized ? (
            <button
              type="button"
              className="sv-primary-action-btn"
              onClick={() => setOptimized(true)}
            >
              <Sparkles size={17} />
              <span>Áp dụng gợi ý nâng cấp tức thì từ AI</span>
            </button>
          ) : (
            <button
              type="button"
              className="sv-demo-replay-btn"
              onClick={() => setOptimized(false)}
            >
              <RotateCcw size={14} />
              <span>Xem lại bản nộp ban đầu</span>
            </button>
          )}
        </div>

        <div className="sv-feedback-rubric-box">
          <div className="sv-score-banner">
            <div>
              <span>ĐIỂM ĐÁNH GIÁ TỨC THÌ</span>
              <h4>{optimized ? "96 / 100 (Hạng Xuất Sắc)" : "74 / 100 (Cần tối ưu thêm)"}</h4>
            </div>
            <span className={`sv-grade-pill ${optimized ? "high" : "mid"}`}>
              {optimized ? "PASSED A+" : "REVIEWING"}
            </span>
          </div>

          <div className="sv-rubric-bars">
            {metrics.map((m) => (
              <div key={m.label} className="sv-rubric-row">
                <div className="sv-rubric-label">
                  <span>{m.label}</span>
                  <strong>{m.score}/100</strong>
                </div>
                <div className="sv-progress-bar-track">
                  <div className="sv-progress-bar-fill" style={{ width: `${m.score}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="sv-ai-comment">
            <strong>Nhận xét từ AI &amp; Mentor:</strong>
            <p>{optimized ? item.afterComment : item.beforeComment}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   5. DEMO: CHỨNG CHỈ ĐƯỢC CÔNG NHẬN (SỬ DỤNG FORM CHỨNG CHỈ THỰC TẾ CỦA WEB)
   ========================================================= */
const CERT_COURSES = [
  {
    name: "Thiết kế Trải nghiệm UI/UX & Sản phẩm Số Thực Chiến",
    instructor: "Lê Minh Thư",
    serial: "SV-CERT-2026-UX8892",
  },
  {
    name: "Chiến lược Digital Marketing & Tăng trưởng Đa kênh với AI",
    instructor: "Nguyễn Thảo Vy",
    serial: "SV-CERT-2026-MK4510",
  },
  {
    name: "Phân tích Dữ liệu Doanh nghiệp & Trực quan hóa Power BI",
    instructor: "Võ Thanh Trúc",
    serial: "SV-CERT-2026-DA7321",
  },
];

const VerifiedCertificateDemo: React.FC = () => {
  const [recipientName, setRecipientName] = useState("Nguyễn Minh Anh");
  const [courseIdx, setCourseIdx] = useState(0);
  const [verified, setVerified] = useState(false);
  const [checking, setChecking] = useState(false);

  const selectedCourse = CERT_COURSES[courseIdx];

  const handleVerify = () => {
    setChecking(true);
    window.setTimeout(() => {
      setChecking(false);
      setVerified(true);
    }, 650);
  };

  return (
    <div className="sv-demo-body">
      {/* Live Certificate Personalizer & Verification Bar */}
      <div className="sv-cert-controls-bar">
        <div className="sv-cert-input-group">
          <label htmlFor="sv-demo-cert-name">Thử nhập tên của bạn lên chứng chỉ:</label>
          <input
            id="sv-demo-cert-name"
            type="text"
            value={recipientName}
            onChange={(e) => setRecipientName(e.target.value)}
            placeholder="Nhập họ tên học viên..."
            className="sv-cert-name-input"
          />
        </div>

        <div className="sv-demo-tabs">
          {CERT_COURSES.map((c, idx) => (
            <button
              key={c.serial}
              type="button"
              className={`sv-demo-tab ${courseIdx === idx ? "active" : ""}`}
              onClick={() => {
                setCourseIdx(idx);
                setVerified(false);
              }}
            >
              Khóa học #{idx + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Real Web CertificateTemplate Component */}
      <div className="sv-real-cert-embed-frame">
        <CertificateTemplate
          recipientName={recipientName.trim() || "Nguyễn Minh Anh"}
          courseName={selectedCourse.name}
          instructorName={selectedCourse.instructor}
          issuerName="SkillVerse Academy"
          date="06 tháng 12, 2026"
          certificateId={selectedCourse.serial}
        />
      </div>

      {/* Public Serial Verification Strip */}
      <div className="sv-cert-verify-strip">
        {!verified ? (
          <div className="sv-cert-verify-prompt">
            <div>
              <strong>Tra cứu xác thực công khai cho Nhà tuyển dụng</strong>
              <p>
                Mỗi chứng chỉ trên SkillVerse mang mã Serial duy nhất{" "}
                <code>{selectedCourse.serial}</code> liên kết trực tiếp với dự án
                thực tế đã hoàn thành.
              </p>
            </div>
            <button
              type="button"
              className="sv-primary-action-btn"
              onClick={handleVerify}
              disabled={checking}
            >
              <ShieldCheck size={18} />
              <span>
                {checking
                  ? "Đang kiểm tra chữ ký số..."
                  : `Xác thực mã ${selectedCourse.serial}`}
              </span>
            </button>
          </div>
        ) : (
          <div className="sv-cert-verified-box">
            <div className="sv-verified-title">
              <CheckCircle2 size={18} />
              <strong>
                CHỨNG CHỈ HỢP LỆ – XÁC THỰC BỞI HỆ THỐNG SKILLVERSE ({selectedCourse.serial})
              </strong>
            </div>
            <ul>
              <li>
                ✓ Học viên <strong>{recipientName.trim() || "Nguyễn Minh Anh"}</strong>{" "}
                đã hoàn thành 100% bài học &amp; dự án cuối khóa
              </li>
              <li>✓ Đã được Mentor {selectedCourse.instructor} đánh giá đạt chuẩn đầu ra</li>
              <li>
                ✓ Link xác thực công khai:{" "}
                <code>skillverse.vn/certificate/verify/{selectedCourse.serial}</code>
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

/* =========================================================
   6. DEMO: HỒ SƠ THÔNG MINH CÓ SLUG & 1-CLICK TẠO NGAY CV (ĐA NGÀNH)
   ========================================================= */
const PORTFOLIO_PROFILES = [
  {
    id: "ux",
    tab: "UI/UX Designer",
    defaultSlug: "minh-anh-product-ux",
    name: "Nguyễn Minh Anh",
    role: "UI/UX & Product Designer • Đã xác thực 6 kỹ năng",
    skills: ["✓ Figma Pro", "✓ UX Research", "✓ Design System", "✓ Prototyping"],
    proj1: "Case Study: Tái thiết kế Ứng dụng Học tập Đa nền tảng",
    proj1Meta: "Mentor chấm: 96/100 • Tăng 64% tỷ lệ hoàn thành bài học",
    cert: "Chứng chỉ: SV-CERT-2026-UX8892",
    cvSkills: "Figma, Design System, Wireframing, Usability Testing, User Journey Mapping, Prototyping",
    cvBullets: [
      "Tái thiết kế trải nghiệm Onboarding ứng dụng EdTech, giúp tăng 64% tỷ lệ người dùng hoàn thành thiết lập lộ trình.",
      "Đạt điểm đánh giá dự án 96/100 từ Senior Product Designer trên hệ thống kiểm định SkillVerse.",
    ],
  },
  {
    id: "mkt",
    tab: "Digital Marketing",
    defaultSlug: "gia-bao-growth-mkt",
    name: "Trần Gia Bảo",
    role: "Digital Marketing Specialist • Đã xác thực 5 kỹ năng",
    skills: ["✓ Performance Ads", "✓ Content AI", "✓ SEO Funnel", "✓ GA4 Analytics"],
    proj1: "Chiến dịch: Ra mắt nền tảng hướng nghiệp cho 2.500 sinh viên",
    proj1Meta: "Mentor chấm: 95/100 • Giảm 42% chi phí chuyển đổi CPA",
    cert: "Chứng chỉ: SV-CERT-2026-MK4510",
    cvSkills: "Digital Strategy, TikTok & Meta Ads, SEO Content, Conversion Optimization, Google Analytics 4",
    cvBullets: [
      "Xây dựng kế hoạch tăng trưởng đa kênh đạt 2.500 lượt đăng ký mới trong 30 ngày với mức CPA tối ưu hơn 42%.",
      "Thành thạo ứng dụng công cụ AI phân tích dữ liệu chiến dịch và tối ưu nội dung chuyển đổi.",
    ],
  },
];

const SmartPortfolioCvDemo: React.FC = () => {
  const [profileIdx, setProfileIdx] = useState(0);
  const profile = PORTFOLIO_PROFILES[profileIdx];
  const [slug, setSlug] = useState(profile.defaultSlug);
  const [copied, setCopied] = useState(false);
  const [cvState, setCvState] = useState<"idle" | "compiling" | "ready">("idle");

  const handleSelectProfile = (idx: number) => {
    setProfileIdx(idx);
    setSlug(PORTFOLIO_PROFILES[idx].defaultSlug);
    setCvState("idle");
  };

  const handleCopySlug = () => {
    const url = `https://skillverse.vn/portfolio/${slug}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleGenerateCv = () => {
    setCvState("compiling");
    window.setTimeout(() => {
      setCvState("ready");
    }, 850);
  };

  return (
    <div className="sv-demo-body">
      <div className="sv-demo-toolbar">
        <div className="sv-demo-tabs">
          {PORTFOLIO_PROFILES.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              className={`sv-demo-tab ${profileIdx === idx ? "active" : ""}`}
              onClick={() => handleSelectProfile(idx)}
            >
              Hồ sơ mẫu: {p.tab}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Portfolio Slug Bar */}
      <div className="sv-slug-browser-bar">
        <div className="sv-browser-dots">
          <span />
          <span />
          <span />
        </div>
        <div className="sv-slug-url-box">
          <span className="sv-slug-prefix">https://skillverse.vn/portfolio/</span>
          <input
            type="text"
            value={slug}
            onChange={(e) =>
              setSlug(
                e.target.value
                  .toLowerCase()
                  .replace(/[^a-z0-9-]/g, "-")
                  .slice(0, 30) || "ung-vien-ai",
              )
            }
            aria-label="Tùy chỉnh định danh slug portfolio"
            className="sv-slug-input"
          />
        </div>
        <button
          type="button"
          className="sv-copy-slug-btn"
          onClick={handleCopySlug}
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          <span>{copied ? "Đã chép link!" : "Copy Slug"}</span>
        </button>
      </div>

      <div className="sv-portfolio-cv-split">
        <div className="sv-portfolio-card-demo">
          <div className="sv-pf-header">
            <div className="sv-pf-avatar">
              {profile.name
                .split(" ")
                .slice(-2)
                .map((w) => w[0])
                .join("")}
            </div>
            <div>
              <h4>{profile.name}</h4>
              <p>{profile.role}</p>
            </div>
          </div>

          <div className="sv-pf-tags">
            {profile.skills.map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>

          <div className="sv-pf-projects">
            <div className="sv-pf-proj-item">
              <Layers size={15} />
              <div>
                <strong>{profile.proj1}</strong>
                <small>{profile.proj1Meta}</small>
              </div>
            </div>
            <div className="sv-pf-proj-item">
              <Award size={15} />
              <div>
                <strong>{profile.cert}</strong>
                <small>Xác thực tự động trong Skill Wallet</small>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="sv-primary-action-btn sv-oneclick-cv-btn"
            onClick={handleGenerateCv}
            disabled={cvState === "compiling"}
          >
            <FileText size={18} />
            <span>
              {cvState === "compiling"
                ? "AI đang tổng hợp dữ liệu thành CV..."
                : cvState === "ready"
                  ? "⚡ Tạo lại CV chuẩn ATS (1-Click)"
                  : "⚡ 1-Click Tạo Ngay CV Từ Portfolio"}
            </span>
          </button>
        </div>

        <div className="sv-cv-preview-pane">
          {cvState === "idle" && (
            <div className="sv-cv-placeholder">
              <FileText size={36} />
              <h5>Chuyển đổi Portfolio thành CV chỉ với 1 Click</h5>
              <p>
                Bấm nút <strong>“1-Click Tạo Ngay CV”</strong> bên trái để xem AI
                tự động trích xuất kỹ năng, dự án và chứng chỉ thành bản CV chuẩn
                ATS gửi nhà tuyển dụng!
              </p>
            </div>
          )}

          {cvState === "compiling" && (
            <div className="sv-generating-state compact">
              <div className="sv-radar-spinner" />
              <h4>AI Data Compiler đang dàn trang CV chuẩn ATS...</h4>
              <p>Đang đồng bộ đường dẫn skillverse.vn/portfolio/{slug}</p>
            </div>
          )}

          {cvState === "ready" && (
            <div className="sv-ats-cv-sheet">
              <div className="sv-cv-sheet-top">
                <div>
                  <h4>{profile.name.toUpperCase()}</h4>
                  <p>{profile.tab.toUpperCase()}</p>
                </div>
                <span className="sv-ats-score-badge">ATS Score: 96/100</span>
              </div>
              <div className="sv-cv-slug-line">
                Portfolio xác thực: <strong>skillverse.vn/portfolio/{slug}</strong>
              </div>
              <div className="sv-cv-section">
                <strong>KỸ NĂNG ĐÃ KIỂM CHỨNG</strong>
                <p>{profile.cvSkills}</p>
              </div>
              <div className="sv-cv-section">
                <strong>DỰ ÁN THỰC TẾ NỔI BẬT</strong>
                <ul>
                  {profile.cvBullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
              <div className="sv-cv-ready-footer">
                <CheckCircle2 size={15} />
                <span>Sẵn sàng xuất PDF sắc nét hoặc ứng tuyển ngay trên Micro-job Market!</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const StoneDemoModal: React.FC<StoneDemoModalProps> = ({
  stone,
  onClose,
  onSelectStone,
  allStones = [],
}) => {
  const [isWide, setIsWide] = useState(false);

  useEffect(() => {
    if (!stone) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [stone, onClose]);

  if (!stone) return null;

  const renderDemoContent = () => {
    switch (stone.id) {
      case "career-advisor":
        return <CareerAdvisorDemo />;
      case "ai-roadmap":
        return <AiRoadmapMentorDemo />;
      case "interactive-learning":
        return <InteractiveLearningDemo />;
      case "instant-feedback":
        return <InstantFeedbackDemo />;
      case "verified-certificate":
        return <VerifiedCertificateDemo />;
      case "smart-portfolio":
        return <SmartPortfolioCvDemo />;
      default:
        return null;
    }
  };

  return createPortal(
    <div
      className="sv-stone-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sv-stone-modal-title"
    >
      <div
        className={`sv-stone-modal-dialog ${isWide ? "is-wide" : ""}`}
        onClick={(e) => e.stopPropagation()}
        style={
          {
            "--modal-stone-color": stone.glowColor,
          } as React.CSSProperties
        }
      >
        {/* Modal Header */}
        <div className="sv-stone-modal-header">
          <div className="sv-stone-modal-brand">
            <img
              src={stone.stoneImage}
              alt={stone.stoneName}
              className="sv-stone-modal-gem"
            />
            <div>
              <div className="sv-stone-modal-step-row">
                <span className="sv-modal-step-pill">{stone.stepNumber}</span>
                <span className="sv-modal-phase-pill">{stone.phaseLabel}</span>
              </div>
              <h3 id="sv-stone-modal-title">{stone.title}</h3>
            </div>
          </div>

          <div className="sv-modal-header-controls">
            <button
              type="button"
              className="sv-modal-expand-btn"
              onClick={() => setIsWide((w) => !w)}
              title={isWide ? "Thu gọn chiều ngang" : "Mở rộng bảng theo chiều ngang"}
              aria-label={isWide ? "Thu gọn chiều ngang" : "Mở rộng bảng theo chiều ngang"}
            >
              {isWide ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              <span>{isWide ? "Thu gọn" : "Mở rộng ngang"}</span>
            </button>
            <button
              type="button"
              className="sv-stone-modal-close"
              onClick={onClose}
              aria-label="Đóng cửa sổ trải nghiệm"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Closed-Loop Quick Switcher inside Modal */}
        {allStones.length > 0 && onSelectStone && (
          <div className="sv-modal-journey-Minimapper">
            {allStones.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`sv-minimapper-item ${item.id === stone.id ? "active" : ""}`}
                onClick={() => onSelectStone(item.id)}
              >
                <span className="sv-mini-num">
                  {item.stepNumber.replace("BƯỚC ", "")}
                </span>
                <span className="sv-mini-text">{item.title}</span>
              </button>
            ))}
          </div>
        )}

        {/* Interactive Demo Content */}
        <div className="sv-stone-modal-scroll">{renderDemoContent()}</div>

        {/* Modal Footer CTA */}
        <div className="sv-stone-modal-footer">
          <p className="sv-modal-footer-note">
            Trải nghiệm nhanh ngay trên trang chủ — khám phá đầy đủ tính năng
            thực tế trên hệ thống SkillVerse!
          </p>
          <div className="sv-modal-footer-actions">
            <button
              type="button"
              className="sv-modal-secondary-btn"
              onClick={onClose}
            >
              Đóng
            </button>
            <Link
              to={stone.ctaRoute}
              className="sv-modal-cta-link"
              onClick={onClose}
            >
              <span>{stone.ctaText}</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default StoneDemoModal;
