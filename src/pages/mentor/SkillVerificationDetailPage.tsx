import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import {
  ArrowLeft,
  ShieldCheck,
  Github,
  Globe,
  FileText,
  Award,
  Briefcase,
  Calendar,
  Clock,
  CheckCircle2,
  User,
  ExternalLink,
  Image as ImageIcon,
  AlertCircle,
  LucideIcon,
  Map,
  MessageSquare,
  BookOpen,
  X,
  ZoomIn,
  Paperclip,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  getPublicMentorVerifiedSkillDetails,
  MentorVerificationResponse,
  EvidenceResponse,
  EvidenceType,
} from "../../services/mentorVerificationService";
import {
  getPublicStudentVerifiedSkillDetails,
  StudentVerificationResponse,
} from "../../services/studentSkillVerificationService";
import {
  portfolioService,
  JourneyVerificationDetailResponse
} from "../../services/portfolioService";
import "./SkillVerificationDetailPage.css";

const EVIDENCE_META: Record<EvidenceType, { label: string; icon: LucideIcon }> =
  {
    CERTIFICATE: { label: "Chứng chỉ", icon: Award },
    GITHUB: { label: "GitHub Repository", icon: Github },
    CV: { label: "CV / Resume", icon: FileText },
    PORTFOLIO_LINK: { label: "Portfolio / Website", icon: Globe },
    WORK_EXPERIENCE: { label: "Kinh nghiệm làm việc", icon: Briefcase },
  };

const isImageUrl = (url?: string) =>
  Boolean(url && (/\.(jpeg|jpg|gif|png|webp|svg)($|\?)/i.test(url) || url.includes("cloudinary.com")));

const isPdfUrl = (url?: string) =>
  Boolean(url && /\.pdf($|\?)/i.test(url));

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("vi-VN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("vi-VN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

// ── Markdown Link Renderer ───────────────────────────────────────────────────
const MarkdownLinkRender = (props: any) => {
  return (
    <a href={props.href} target="_blank" rel="noopener noreferrer">
      {props.children}
    </a>
  );
};

// ── Evidence card (Admin) ────────────────────────────────────────────────────

const EvidenceCard: React.FC<{
  evidence: EvidenceResponse;
  index: number;
  onZoomImage?: (src: string, title: string) => void;
}> = ({ evidence, index, onZoomImage }) => {
  const [imgError, setImgError] = useState(false);
  const meta = EVIDENCE_META[evidence.evidenceType] ?? {
    label: evidence.evidenceType,
    icon: FileText,
  };
  const Icon = meta.icon;
  const previewImageSrc =
    evidence.evidenceType === "CERTIFICATE"
      ? evidence.certificateImageUrl
      : evidence.evidenceUrl && isImageUrl(evidence.evidenceUrl)
        ? evidence.evidenceUrl
        : undefined;

  return (
    <div className="svd-evidence-card">
      <div className="svd-evidence-card__header">
        <div className="svd-evidence-card__type-badge">
          <Icon size={14} />
          <span>{meta.label}</span>
        </div>
        <span className="svd-evidence-card__index">Tệp #{index + 1}</span>
      </div>

      {/* Clickable image preview */}
      {previewImageSrc && !imgError && (
        <div
          className="svd-evidence-card__image-wrapper svd-evidence-card__image-wrapper--zoomable"
          onClick={() =>
            onZoomImage?.(
              previewImageSrc,
              evidence.certificateTitle || meta.label,
            )
          }
          title="Nhấn để phóng to"
        >
          <img
            src={previewImageSrc}
            alt={evidence.certificateTitle ?? meta.label}
            className="svd-evidence-card__image"
            onError={() => setImgError(true)}
          />
          <span className="svd-evidence-zoom-pill">
            <ZoomIn size={13} /> Phóng to
          </span>
        </div>
      )}
      {previewImageSrc && imgError && (
        <div className="svd-evidence-card__image-placeholder">
          <ImageIcon size={28} />
          <span>Không tải được ảnh xem trước</span>
        </div>
      )}
      {evidence.evidenceUrl && isPdfUrl(evidence.evidenceUrl) && (
        <iframe
          src={evidence.evidenceUrl}
          className="svd-evidence-card__pdf"
          title={`${meta.label} preview`}
        />
      )}

      <div className="svd-evidence-card__body">
        {evidence.certificateTitle && (
          <p className="svd-evidence-card__cert-title">
            {evidence.certificateTitle}
          </p>
        )}
        {evidence.issuingOrganization && (
          <p className="svd-evidence-card__org">
            <Award size={12} />
            {evidence.issuingOrganization}
          </p>
        )}
        {evidence.description && (
          <p className="svd-evidence-card__description">
            {evidence.description}
          </p>
        )}
        {evidence.evidenceUrl && (
          <div className="svd-evidence-card__url-block">
            <a
              href={evidence.evidenceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="svd-evidence-card__link"
            >
              <ExternalLink size={13} />
              Mở tệp / minh chứng gốc
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

// ── Official Framed Skill Certificate + Attached Files Vault ──────────────────

const AdminVerificationBlock: React.FC<{
  verification: MentorVerificationResponse;
  ownerName: string;
  ownerAvatar?: string;
  isStudentContext: boolean;
}> = ({ verification, ownerName, ownerAvatar, isStudentContext }) => {
  const [zoomedImage, setZoomedImage] = useState<{ src: string; title: string } | null>(
    null,
  );
  const credentialCode = `SV-VER-${String(verification.id).padStart(5, "0")}`;

  return (
    <div className="svd-cert-experience">
      {/* 1. Official Framed Certificate Diploma */}
      <motion.section
        className="svd-diploma"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <div className="svd-diploma__inner-frame">
          <span className="svd-diploma__corner tl" aria-hidden="true" />
          <span className="svd-diploma__corner tr" aria-hidden="true" />
          <span className="svd-diploma__corner bl" aria-hidden="true" />
          <span className="svd-diploma__corner br" aria-hidden="true" />

          <div className="svd-diploma__top-crest">
            <span className="svd-diploma__issuer-pill">
              <ShieldCheck size={15} />
              <span>SKILLVERSE • CHỨNG NHẬN NĂNG LỰC CHUYÊN MÔN</span>
            </span>
            <span className="svd-diploma__code">Mã xác thực: {credentialCode}</span>
          </div>

          <p className="svd-diploma__kicker">CHỨNG NHẬN NÀY ĐƯỢC TRAO CHO</p>

          <div className="svd-diploma__recipient">
            {ownerAvatar ? (
              <img
                src={ownerAvatar}
                alt={ownerName}
                className="svd-diploma__avatar"
              />
            ) : (
              <div className="svd-diploma__avatar svd-diploma__avatar--fallback">
                <User size={26} />
              </div>
            )}
            <div className="svd-diploma__recipient-text">
              <h2 className="svd-diploma__name">{ownerName}</h2>
              <span className="svd-diploma__role">
                {isStudentContext ? "Học viên SkillVerse" : "Mentor chính thức • SkillVerse"}
              </span>
            </div>
          </div>

          <p className="svd-diploma__statement">
            Đã hoàn tất quy trình thẩm định hồ sơ năng lực và được công nhận đạt chuẩn chuyên môn ở kỹ năng
          </p>

          <div className="svd-diploma__skill-banner">
            <Award size={22} />
            <span>{verification.skillName}</span>
          </div>

          {verification.reviewNote && (
            <p className="svd-diploma__review-quote">
              “{verification.reviewNote}”
            </p>
          )}

          <div className="svd-diploma__footer">
            <div className="svd-diploma__sign-col">
              <span className="svd-diploma__meta-label">Ngày xác thực</span>
              <strong>
                {verification.reviewedAt
                  ? formatDate(verification.reviewedAt)
                  : formatDate(verification.requestedAt)}
              </strong>
              <small>Nộp hồ sơ: {formatDate(verification.requestedAt)}</small>
            </div>

            <div className="svd-diploma__seal" aria-label="Con dấu xác thực SkillVerse">
              <div className="svd-diploma__seal-ring">
                <ShieldCheck size={28} />
                <span>VERIFIED</span>
              </div>
            </div>

            <div className="svd-diploma__sign-col svd-diploma__sign-col--right">
              <span className="svd-diploma__meta-label">Đơn vị thẩm định</span>
              <strong>{verification.reviewedByName || "Hội đồng SkillVerse"}</strong>
              <small className="svd-diploma__verified-ok">
                <CheckCircle2 size={12} /> Đã kiểm duyệt chính thức
              </small>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 2. Attached Files, Links & Submitted Evidence Vault */}
      <motion.section
        className="svd-evidence-vault"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.1 }}
      >
        <div className="svd-vault-header">
          <div>
            <span className="svd-vault-kicker">
              <Paperclip size={13} /> HỒ SƠ MINH CHỨNG ĐÍNH KÈM
            </span>
            <h3>
              Tệp &amp; bằng chứng đã nộp ({verification.evidences?.length ?? 0})
            </h3>
          </div>

          {(verification.githubUrl || verification.portfolioUrl) && (
            <div className="svd-vault-quick-links">
              {verification.githubUrl && (
                <a
                  href={verification.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="svd-vault-link-pill"
                >
                  <Github size={14} />
                  <span>GitHub</span>
                  <ExternalLink size={12} />
                </a>
              )}
              {verification.portfolioUrl && (
                <a
                  href={verification.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="svd-vault-link-pill"
                >
                  <Globe size={14} />
                  <span>Portfolio</span>
                  <ExternalLink size={12} />
                </a>
              )}
            </div>
          )}
        </div>

        {verification.additionalNotes && (
          <div className="svd-skill-block__notes" style={{ marginBottom: "1.25rem" }}>
            <p className="svd-skill-block__notes-label">
              <FileText size={13} />
              Mô tả kinh nghiệm đi kèm
            </p>
            <div className="svd-evidence-markdown">
              <ReactMarkdown components={{ a: MarkdownLinkRender }}>
                {verification.additionalNotes}
              </ReactMarkdown>
            </div>
          </div>
        )}

        {verification.evidences && verification.evidences.length > 0 ? (
          <div className="svd-skill-block__evidence-grid">
            {verification.evidences.map((ev, idx) => (
              <EvidenceCard
                key={ev.id}
                evidence={ev}
                index={idx}
                onZoomImage={(src, title) => setZoomedImage({ src, title })}
              />
            ))}
          </div>
        ) : (
          <p className="svd-skill-block__no-evidence">
            Không có tệp minh chứng đính kèm.
          </p>
        )}
      </motion.section>

      {/* Lightbox for inspecting submitted certificate/file images */}
      {zoomedImage && (
        <div
          className="svd-lightbox-backdrop"
          onClick={() => setZoomedImage(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="svd-lightbox-box"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="svd-lightbox-top">
              <strong>{zoomedImage.title}</strong>
              <button
                type="button"
                className="svd-lightbox-close"
                onClick={() => setZoomedImage(null)}
              >
                <X size={18} />
              </button>
            </div>
            <img
              src={zoomedImage.src}
              alt={zoomedImage.title}
              className="svd-lightbox-img"
            />
          </div>
        </div>
      )}
    </div>
  );
};

// ── Journey Verification Block ─────────────────────────────────────────────────

const JourneyVerificationBlock: React.FC<{
  data: JourneyVerificationDetailResponse;
}> = ({ data }) => {
  return (
    <div className="svd-journey-view">
      {data.mentorId ? (
        <div className="svd-journey-header">
          <div className="svd-journey-header-info">
            {data.mentorAvatarUrl ? (
              <img src={data.mentorAvatarUrl} alt={data.mentorName} className="svd-journey-mentor-avatar" />
            ) : (
              <div className="svd-page__mentor-avatar-placeholder" style={{ width: 48, height: 48 }}>
                <User size={24} />
              </div>
            )}
            <div className="svd-journey-mentor-details">
              <small>Mentor Đồng hành</small>
              <strong>{data.mentorName}</strong>
              {(data.mentorProfileSlug || data.mentorId) && (
                <a
                  href={data.mentorProfileSlug
                    ? `/mentors/${data.mentorProfileSlug}`
                    : `/mentors/${data.mentorId}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="svd-mentor-portfolio-btn"
                >
                  <ExternalLink size={13} />
                  Xem thương hiệu Mentor
                </a>
              )}
            </div>
          </div>
          <div className="svd-journey-verified-stamp">
            <CheckCircle2 size={18} />
            Đã duyệt bởi Mentor
          </div>
        </div>
      ) : (
        <div className="svd-journey-header" style={{ borderLeftColor: '#94a3b8' }}>
          <div className="svd-journey-header-info">
            <div className="svd-page__mentor-avatar-placeholder" style={{ width: 48, height: 48, background: 'rgba(148, 163, 184, 0.1)', color: '#94a3b8', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%' }}>
              <BookOpen size={24} />
            </div>
            <div className="svd-journey-mentor-details">
              <small>Phương thức học tập</small>
              <strong style={{ color: '#94a3b8' }}>Roadmap tự học</strong>
              <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Học viên tự hoàn thành lộ trình</span>
            </div>
          </div>
          <div className="svd-journey-verified-stamp" style={{ background: 'rgba(148, 163, 184, 0.1)', color: '#94a3b8', boxShadow: 'none' }}>
            <Clock size={18} />
            Tự học (Chưa xác thực)
          </div>
        </div>
      )}

      {/* Nodes Timeline */}
      {data.nodes && data.nodes.length > 0 && (
        <div className="svd-timeline">
          {data.nodes.map((node, index) => (
            <div key={node.nodeId || index} className="svd-timeline-item">
              <div className="svd-timeline-marker">
                <CheckCircle2 size={12} />
              </div>
              <div className="svd-timeline-content">
                <div className="svd-timeline-header">
                  <h3 className="svd-timeline-title">{node.nodeTitle}</h3>
                  <div className="svd-timeline-date">
                    <Clock size={12} />
                    {formatDate(node.verifiedAt || node.submittedAt)}
                  </div>
                </div>

                <div className="svd-evidence-markdown">
                  {node.submissionText && (
                    <ReactMarkdown components={{ a: MarkdownLinkRender }}>
                      {node.submissionText}
                    </ReactMarkdown>
                  )}
                  {node.evidenceUrl && (
                     <div style={{marginTop: '10px'}}>
                        <a href={node.evidenceUrl} target="_blank" rel="noopener noreferrer" className="svd-skill-block__link-chip svd-skill-block__link-chip--portfolio" style={{display: 'inline-flex'}}>
                          <ExternalLink size={14} /> Xem tệp đính kèm
                        </a>
                     </div>
                  )}
                </div>

                {node.mentorFeedback && (
                  <div className="svd-mentor-feedback">
                    <MessageSquare size={16} className="svd-mentor-feedback-icon" />
                    <div className="svd-mentor-feedback-content">
                      <h4>Nhận xét của Mentor</h4>
                      <p>{node.mentorFeedback}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Final Assessment */}
      {data.finalAssessment && (
        <div className="svd-final-assessment">
          <h3>
            <Award size={20} />
            Bài thi cuối khóa (Final Assessment)
          </h3>
          <div className="svd-evidence-markdown">
            {data.finalAssessment.submissionText && (
              <ReactMarkdown components={{ a: MarkdownLinkRender }}>
                {data.finalAssessment.submissionText}
              </ReactMarkdown>
            )}
            {data.finalAssessment.evidenceUrl && (
              <div style={{marginTop: '10px'}}>
                <a href={data.finalAssessment.evidenceUrl} target="_blank" rel="noopener noreferrer" className="svd-skill-block__link-chip svd-skill-block__link-chip--portfolio" style={{display: 'inline-flex'}}>
                  <ExternalLink size={14} /> Xem tệp đính kèm
                </a>
              </div>
            )}
          </div>
          {data.finalAssessment.feedback && (
            <div className="svd-mentor-feedback" style={{ marginTop: '1rem' }}>
              <MessageSquare size={16} className="svd-mentor-feedback-icon" />
              <div className="svd-mentor-feedback-content">
                <h4>Tổng kết từ Mentor</h4>
                <p>{data.finalAssessment.feedback}</p>
              </div>
            </div>
          )}
          {data.gateCompletionNote && (
            <div className="svd-skill-block__review-note" style={{ marginTop: '1rem', borderRadius: '8px' }}>
              <p className="svd-skill-block__review-note-label">
                <CheckCircle2 size={13} />
                Đánh giá Gate cuối
              </p>
              <p className="svd-skill-block__review-note-text">
                {data.gateCompletionNote}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};


// ── Main page ─────────────────────────────────────────────────────────────────

const SkillVerificationDetailPage: React.FC = () => {
  const { mentorId, userId, skillName } = useParams<{
    mentorId?: string;
    userId?: string;
    skillName: string;
  }>();
  const navigate = useNavigate();

  // Detect context: student or mentor
  // Mentor context is when `mentorId` is present in the route.
  const isStudentContext = !!userId && !mentorId;
  const targetId = mentorId || userId;

  const decodedSkill = skillName ? decodeURIComponent(skillName) : null;

  const [adminVerifications, setAdminVerifications] = useState<MentorVerificationResponse[]>([]);
  const [journeyVerification, setJourneyVerification] = useState<JourneyVerificationDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'journey' | 'admin'>(isStudentContext ? 'journey' : 'admin');

  const [ownerProfile, setOwnerProfile] = useState<{ name: string; avatar?: string } | null>(null);

  useEffect(() => {
    if (!targetId || !decodedSkill) return;

    const load = async () => {
      try {
        setLoading(true);

        // 1. Fetch Admin Verifications (independently, don't let failure block journey)
        let adminData: MentorVerificationResponse[] = [];
        try {
          if (isStudentContext) {
            const studentData = await getPublicStudentVerifiedSkillDetails(Number(targetId));
            adminData = (studentData || []).map((s: StudentVerificationResponse) => ({
              id: s.id,
              mentorId: s.userId,
              mentorName: s.userName,
              mentorEmail: s.userEmail,
              mentorAvatarUrl: s.userAvatarUrl,
              skillName: s.skillName,
              status: s.status,
              githubUrl: s.githubUrl,
              portfolioUrl: s.portfolioUrl,
              additionalNotes: s.additionalNotes,
              reviewNote: s.reviewNote,
              reviewedById: s.reviewedById,
              reviewedByName: s.reviewedByName,
              requestedAt: s.requestedAt,
              reviewedAt: s.reviewedAt,
              evidences: s.evidences,
            }));
          } else {
            adminData = await getPublicMentorVerifiedSkillDetails(Number(targetId));
          }
        } catch (e) {
          console.warn("Admin verification data not available:", e);
        }

        const filteredAdmin = adminData.filter(
          (v) => v.skillName.toLowerCase() === decodedSkill.toLowerCase()
        );
        setAdminVerifications(filteredAdmin);

        // 2. Fetch Journey Verification (Only for Student context)
        let journeyFound = false;
        if (isStudentContext) {
          try {
            // Try portfolio verified-skill-details first (has journeyId)
            const allVerifiedSkills = await portfolioService.getPublicVerifiedSkillDetails(Number(targetId));
            console.log("All verified skills from portfolio:", allVerifiedSkills);

            const matchedSkill = (allVerifiedSkills || []).find(
              (s) => s.skillName.toLowerCase() === decodedSkill.toLowerCase() && s.journeyId
            );
            console.log("Matched skill with journeyId:", matchedSkill);

            if (matchedSkill && matchedSkill.journeyId) {
              const jDetails = await portfolioService.getPublicJourneyVerificationDetails(matchedSkill.journeyId);
              console.log("Journey verification details:", jDetails);
              setJourneyVerification(jDetails);
              journeyFound = true;
            }
          } catch (e) {
            console.error("Failed to load journey details:", e);
          }
        }

        // 3. Fetch owner profile info
        try {
          const profile = await portfolioService.getPublicProfile(Number(targetId));
          if (profile && profile.fullName) {
            setOwnerProfile({
              name: profile.fullName,
              avatar: profile.basicAvatarUrl || profile.portfolioAvatarUrl,
            });
          } else {
             // Fallback: If admin verifications have user info, use that
            if (filteredAdmin.length > 0) {
              setOwnerProfile({
                name: filteredAdmin[0].mentorName,
                avatar: filteredAdmin[0].mentorAvatarUrl,
              });
            } else if (isStudentContext && journeyVerification) {
               // We don't have the student name in journeyVerification directly (it has mentor name)
               // but we can at least keep "Học viên" or what we found earlier.
            }
          }
        } catch (e) {
          console.warn("Public profile not found, using fallbacks");
          // Fallback: If admin verifications have user info, use that
          if (filteredAdmin.length > 0) {
            setOwnerProfile({
              name: filteredAdmin[0].mentorName,
              avatar: filteredAdmin[0].mentorAvatarUrl,
            });
          }
        }

        // Set default tab based on what's available and context
        if (isStudentContext) {
          if (journeyFound) {
            setActiveTab('journey');
          } else if (filteredAdmin.length > 0) {
            setActiveTab('admin');
          }
        } else {
          setActiveTab('admin');
        }

      } catch {
        setError("Không thể tải thông tin xác thực. Vui lòng thử lại sau.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [targetId, decodedSkill, isStudentContext]);

  // Determine Owner Info
  const ownerName = ownerProfile?.name || (isStudentContext ? "Học viên" : "Mentor");
  const ownerAvatar = ownerProfile?.avatar;

  const hasData = journeyVerification !== null || adminVerifications.length > 0;

  return (
    <div className="svd-page">
      {/* ── Page header ── */}
      <div className="svd-page__hero">
        <div className="svd-page__hero-inner">
          <button
            className="svd-page__back-btn"
            onClick={() => navigate(-1)}
            aria-label="Quay lại"
          >
            <ArrowLeft size={18} />
            Quay lại
          </button>

          <div className="svd-page__mentor-identity">
            {ownerAvatar ? (
              <img
                src={ownerAvatar}
                alt={ownerName}
                className="svd-page__mentor-avatar"
              />
            ) : (
              <div className="svd-page__mentor-avatar-placeholder">
                <User size={28} />
              </div>
            )}
            <div>
              <p className="svd-page__mentor-label">
                Hồ sơ xác thực kỹ năng của {isStudentContext ? "học viên" : "mentor"}
              </p>
              <h1 className="svd-page__mentor-name">{ownerName}</h1>
            </div>
          </div>

          {decodedSkill && (
            <div className="svd-page__skill-focus">
              <ShieldCheck size={16} />
              <span>
                Kỹ năng:&nbsp;<strong>{decodedSkill}</strong>
              </span>
            </div>
          )}

          <p className="svd-page__hero-sub">
            {isStudentContext 
              ? (journeyVerification && !journeyVerification.mentorId 
                  ? "Chi tiết quá trình học tập tự học và các bài nộp/bằng chứng của học viên."
                  : "Chi tiết quá trình học tập và bằng chứng năng lực đã được xác thực.")
              : "Tất cả bằng chứng dưới đây đã được ban quản trị xem xét và xác thực chuyên môn."}
          </p>
        </div>
      </div>

      {/* ── Tabs ── */}
      {!loading && !error && hasData && isStudentContext && (
        <div className="svd-tabs">
           {journeyVerification && (
             <button 
                className={`svd-tab-btn ${activeTab === 'journey' ? 'active' : ''}`}
                onClick={() => setActiveTab('journey')}
             >
                <Map size={16}/> {journeyVerification.mentorId ? "Hành trình xác thực (Journey)" : "Lộ trình tự học (Journey)"}
             </button>
           )}
           {adminVerifications.length > 0 && (
             <button 
                className={`svd-tab-btn ${activeTab === 'admin' ? 'active' : ''}`}
                onClick={() => setActiveTab('admin')}
             >
                <ShieldCheck size={16}/> Đánh giá bởi Admin
             </button>
           )}
        </div>
      )}

      {/* ── Content ── */}
      <div className="svd-page__content">
        {loading && (
          <div className="svd-page__loading">
            <div className="svd-page__spinner" />
            <p>Đang tải thông tin xác thực…</p>
          </div>
        )}

        {!loading && error && (
          <div className="svd-page__error">
            <AlertCircle size={20} />
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && !hasData && (
          <div className="svd-page__empty">
            <ShieldCheck size={40} />
            <p>Không tìm thấy thông tin xác thực cho kỹ năng này.</p>
          </div>
        )}

        {!loading && !error && hasData && (
          <>
            {activeTab === 'journey' && journeyVerification && (
               <JourneyVerificationBlock data={journeyVerification} />
            )}

            {activeTab === 'admin' && adminVerifications.length > 0 && (
               <div className="svd-page__verifications">
                 {adminVerifications.map((v) => (
                   <AdminVerificationBlock
                     key={v.id}
                     verification={v}
                     ownerName={ownerName}
                     ownerAvatar={ownerAvatar}
                     isStudentContext={isStudentContext}
                   />
                 ))}
               </div>
            )}
          </>
        )}

        {/* Verified timestamp footer */}
        {!loading && activeTab === 'admin' && adminVerifications.length > 0 && adminVerifications[0].reviewedAt && (
            <div className="svd-page__footer-note">
              <CheckCircle2 size={14} />
              <span>
                Thông tin này được xác thực lần cuối vào{" "}
                <strong>{formatDate(adminVerifications[0].reviewedAt)}</strong> bởi
                đội ngũ Admin.
              </span>
            </div>
        )}
        {!loading && activeTab === 'journey' && journeyVerification && journeyVerification.completedAt && (
          journeyVerification.mentorId ? (
            <div className="svd-page__footer-note" style={{ background: 'rgba(168, 85, 247, 0.07)', borderColor: 'rgba(168, 85, 247, 0.25)', color: '#d8b4fe' }}>
              <CheckCircle2 size={14} />
              <span>
                Hành trình này được hoàn thành và xác thực vào{" "}
                <strong>{formatDate(journeyVerification.completedAt)}</strong> bởi
                Mentor {journeyVerification.mentorName}.
              </span>
            </div>
          ) : (
            <div className="svd-page__footer-note" style={{ background: 'rgba(148, 163, 184, 0.07)', borderColor: 'rgba(148, 163, 184, 0.25)', color: '#cbd5e1' }}>
              <CheckCircle2 size={14} />
              <span>
                Hành trình tự học này đã được học viên hoàn thành vào{" "}
                <strong>{formatDate(journeyVerification.completedAt)}</strong>.
              </span>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default SkillVerificationDetailPage;
