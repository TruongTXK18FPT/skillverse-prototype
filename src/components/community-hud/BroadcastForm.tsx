import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Image as ImageIcon,
  Hash,
  Eye,
  Send,
  Save,
  X,
  Loader2,
  Globe,
  UploadCloud,
  Sparkles,
} from 'lucide-react';
import './community-styles.css';
import './broadcast-form-styles.css';
import '../../pages/community/PostDetailPage.css';
import communityService from '../../services/communityService';
import { useAuth } from '../../context/AuthContext';
import { uploadImage as uploadImageFile, validateImage } from '../../services/fileUploadService';
import { showAppError, showAppSuccess, showAppWarning } from '../../context/ToastContext';
import LoginRequiredModal from '../auth/LoginRequiredModal';
import EmojiPickerPopover from './EmojiPickerPopover';
import PostMediaGallery from './PostMediaGallery';
import { sanitizeHtml } from '../../utils/sanitizeHtml';

const MAX_IMAGES = 10;

const getInitials = (name?: string) => {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const plainTextToHtml = (text: string): string => {
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return escaped
    .split(/\n{2,}/)
    .map((para) => `<p>${para.replace(/\n/g, '<br />')}</p>`)
    .join('');
};

const BroadcastForm: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatusText, setUploadStatusText] = useState('');
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [isPreview, setIsPreview] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const contentTextareaRef = useRef<HTMLTextAreaElement>(null);

  const currentUserAvatar = user?.avatarMediaUrl || user?.avatarUrl;

  const insertEmojiAtCursor = (emoji: string) => {
    const textarea = contentTextareaRef.current;
    if (!textarea) {
      setContent((prev) => prev + emoji);
      return;
    }
    const start = textarea.selectionStart ?? content.length;
    const end = textarea.selectionEnd ?? content.length;
    const next = content.slice(0, start) + emoji + content.slice(end);
    setContent(next);
    requestAnimationFrame(() => {
      textarea.focus();
      const pos = start + emoji.length;
      textarea.setSelectionRange(pos, pos);
    });
  };

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
      e.preventDefault();
      const cleaned = tagInput.trim().replace(/^#+/, '').replace(/,+$/, '');
      if (cleaned && !tags.includes(cleaned) && tags.length < 8) {
        setTags((prev) => [...prev, cleaned]);
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const processFiles = async (fileList: FileList | File[]) => {
    if (!isAuthenticated || !user?.id) {
      setShowLoginModal(true);
      return;
    }

    const files = Array.from(fileList);
    if (files.length === 0) return;

    const remainingSlots = MAX_IMAGES - uploadedImages.length;
    if (remainingSlots <= 0) {
      showAppWarning('Đã đạt giới hạn ảnh', `Mỗi bài viết chỉ được tải lên tối đa ${MAX_IMAGES} ảnh.`);
      return;
    }

    let selectedFiles = files;
    if (files.length > remainingSlots) {
      showAppWarning(
        'Vượt quá giới hạn 10 ảnh',
        `Chỉ tải lên ${remainingSlots} ảnh đầu tiên để đảm bảo tối đa ${MAX_IMAGES} ảnh.`,
      );
      selectedFiles = files.slice(0, remainingSlots);
    }

    const validFiles: File[] = [];
    for (const f of selectedFiles) {
      const check = validateImage(f);
      if (!check.valid) {
        showAppWarning('Ảnh không hợp lệ', `${f.name}: ${check.error || 'Định dạng không hỗ trợ'}`);
      } else {
        validFiles.push(f);
      }
    }

    if (validFiles.length === 0) return;

    setIsUploading(true);
    const newlyUploaded: string[] = [];
    try {
      for (let i = 0; i < validFiles.length; i++) {
        const file = validFiles[i];
        setUploadStatusText(`Đang tải ảnh ${i + 1}/${validFiles.length}...`);
        const res = await uploadImageFile(file, user.id, (progress) => {
          setUploadStatusText(`Đang tải ảnh ${i + 1}/${validFiles.length} (${progress.percentage}%)`);
        });
        if (res?.url) {
          newlyUploaded.push(res.url);
        }
      }
      if (newlyUploaded.length > 0) {
        setUploadedImages((prev) => [...prev, ...newlyUploaded].slice(0, MAX_IMAGES));
      }
    } catch (err) {
      console.error('Upload images failed:', err);
      showAppError('Tải ảnh thất bại', 'Có lỗi khi tải ảnh lên. Vui lòng thử lại.');
    } finally {
      setIsUploading(false);
      setUploadStatusText('');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      await processFiles(e.target.files);
    }
    e.target.value = '';
  };

  const handleRemoveImage = (index: number) => {
    setUploadedImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const buildFinalHtmlContent = (): string => {
    const trimmed = content.trim();
    const textHtml = trimmed ? plainTextToHtml(trimmed) : '';
    const imagesHtml = uploadedImages
      .map(
        (url, idx) =>
          `<figure class="sv-post-gallery-img"><img src="${url}" alt="Ảnh bài viết ${idx + 1}" /></figure>`,
      )
      .join('');
    return `${textHtml}${imagesHtml}`;
  };

  const handleSubmit = async (status: 'draft' | 'published') => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }
    if (!title.trim()) {
      showAppWarning('Thiếu tiêu đề', 'Vui lòng nhập tiêu đề bài viết.');
      return;
    }
    if (status === 'published' && !content.trim() && uploadedImages.length === 0) {
      showAppWarning('Thiếu nội dung', 'Vui lòng nhập nội dung hoặc thêm ít nhất 1 hình ảnh.');
      return;
    }

    try {
      setIsSubmitting(true);
      const finalContent = buildFinalHtmlContent();
      await communityService.createPost({
        title: title.trim(),
        content: finalContent,
        status: status === 'published' ? 'PUBLISHED' : 'DRAFT',
        thumbnailUrl: uploadedImages[0] || undefined,
        category: 'discussion',
        tags,
      });
      showAppSuccess(
        status === 'published' ? 'Đã đăng bài viết!' : 'Đã lưu bản nháp',
        status === 'published'
          ? 'Bài viết của bạn đã xuất hiện trên Kênh Cộng Đồng.'
          : 'Bạn có thể chỉnh sửa và đăng sau trong mục Quản lý.',
      );
      navigate('/community');
    } catch (err) {
      console.error('Lỗi đăng bài:', err);
      showAppError('Không thể đăng bài', 'Vui lòng thử lại sau.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const previewHtml = content.trim() ? sanitizeHtml(plainTextToHtml(content.trim())) : '';

  return (
    <div className="broadcast-form-layout">
      <LoginRequiredModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        title="Đăng nhập để đăng bài"
        message="Bạn cần đăng nhập để tạo hoặc xuất bản bài viết cộng đồng"
        feature="Đăng bài cộng đồng"
      />

      <div className="fb-composer-shell">
        {/* Top Bar */}
        <div className="fb-composer-topbar">
          <button
            type="button"
            onClick={() => navigate('/community')}
            className="fb-composer-back-btn"
          >
            <ArrowLeft size={18} />
            <span>Quay lại Kênh Cộng Đồng</span>
          </button>

          <button
            type="button"
            onClick={() => setIsPreview((prev) => !prev)}
            className={`fb-composer-preview-toggle ${isPreview ? 'active' : ''}`}
          >
            <Eye size={17} />
            <span>{isPreview ? 'Quay lại chỉnh sửa' : 'Xem trước bài viết'}</span>
          </button>
        </div>

        {!isPreview ? (
          <div className="fb-composer-card">
            {/* Composer Header (Author Info like Facebook) */}
            <div className="fb-composer-header">
              <div className="fb-avatar-wrap">
                {currentUserAvatar ? (
                  <img
                    src={currentUserAvatar}
                    alt={user?.fullName || 'Bạn'}
                    className="fb-avatar-img"
                  />
                ) : (
                  <div className="fb-avatar-fallback">{getInitials(user?.fullName)}</div>
                )}
              </div>
              <div className="fb-composer-author">
                <h3>{user?.fullName || 'Thành viên SkillVerse'}</h3>
                <span className="fb-composer-audience">
                  <Globe size={12} />
                  <span>Công khai trên Kênh Cộng Đồng</span>
                </span>
              </div>
            </div>

            {/* Title Input */}
            <div className="fb-composer-section">
              <input
                type="text"
                className="fb-composer-title-input"
                placeholder="Tiêu đề bài viết của bạn..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={180}
              />
            </div>

            {/* Content Textarea + Emoji Picker */}
            <div className="fb-composer-section">
              <div className="fb-composer-editor-box">
                <textarea
                  ref={contentTextareaRef}
                  className="fb-composer-textarea"
                  placeholder={`${user?.fullName ? user.fullName + ' ơi, ' : ''}bạn đang nghĩ gì? Chia sẻ kiến thức, trải nghiệm hoặc câu hỏi của bạn...`}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={6}
                />
                <div className="fb-composer-editor-tools">
                  <span className="fb-composer-char-count">
                    {content.length.toLocaleString()} ký tự
                  </span>
                  <EmojiPickerPopover
                    onSelect={insertEmojiAtCursor}
                    align="right"
                    direction="up"
                    title="Thêm biểu tượng cảm xúc"
                  />
                </div>
              </div>
            </div>

            {/* Multi-Image Upload Zone (Max 10 images) */}
            <div className="fb-composer-section">
              <div className="fb-composer-upload-header">
                <div className="fb-composer-upload-title">
                  <ImageIcon size={16} />
                  <span>Hình ảnh đính kèm</span>
                </div>
                <span className="fb-composer-upload-counter">
                  {uploadedImages.length} / {MAX_IMAGES} ảnh
                </span>
              </div>

              <div
                className={`fb-composer-dropzone ${isDraggingFiles ? 'is-dragging' : ''} ${
                  uploadedImages.length >= MAX_IMAGES ? 'is-full' : ''
                }`}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (uploadedImages.length < MAX_IMAGES) setIsDraggingFiles(true);
                }}
                onDragLeave={() => setIsDraggingFiles(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingFiles(false);
                  if (e.dataTransfer.files?.length) {
                    void processFiles(e.dataTransfer.files);
                  }
                }}
                onClick={() => {
                  if (!isUploading && uploadedImages.length < MAX_IMAGES) {
                    fileInputRef.current?.click();
                  }
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                />
                {isUploading ? (
                  <div className="fb-composer-uploading">
                    <Loader2 size={22} className="spin" />
                    <span>{uploadStatusText || 'Đang tải ảnh lên...'}</span>
                  </div>
                ) : (
                  <div className="fb-composer-dropzone-inner">
                    <UploadCloud size={26} />
                    <p>
                      {uploadedImages.length >= MAX_IMAGES
                        ? 'Đã đạt tối đa 10 ảnh'
                        : 'Kéo thả hoặc bấm để chọn ảnh (tối đa 10 ảnh)'}
                    </p>
                    <span>Hỗ trợ chọn nhiều ảnh cùng lúc • JPG, PNG, WEBP</span>
                  </div>
                )}
              </div>

              {uploadedImages.length > 0 && (
                <div className="fb-composer-image-grid">
                  {uploadedImages.map((url, idx) => (
                    <div key={`${url}-${idx}`} className="fb-composer-image-item">
                      <img src={url} alt={`Ảnh ${idx + 1}`} />
                      {idx === 0 && <span className="fb-composer-cover-badge">Ảnh bìa</span>}
                      <button
                        type="button"
                        className="fb-composer-image-remove"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveImage(idx);
                        }}
                        title="Xóa ảnh này"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Tags Input */}
            <div className="fb-composer-section">
              <div className="fb-composer-tags-box">
                <Hash size={15} className="fb-composer-tags-icon" />
                <div className="fb-composer-tags-inner">
                  {tags.map((tag) => (
                    <span key={tag} className="fb-composer-tag-chip">
                      #{tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        aria-label={`Xóa thẻ ${tag}`}
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    className="fb-composer-tag-input"
                    placeholder={
                      tags.length === 0
                        ? 'Thêm thẻ chủ đề (vd: react, career) rồi nhấn Enter...'
                        : 'Thêm thẻ...'
                    }
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleAddTag}
                  />
                </div>
              </div>
            </div>

            {/* Footer Action Bar */}
            <div className="fb-composer-footer">
              <div className="fb-composer-tip">
                <Sparkles size={14} />
                <span>Bài viết có trên 2 ảnh sẽ hiển thị 2 ảnh nổi bật + nút xem toàn bộ album</span>
              </div>
              <div className="fb-composer-actions">
                <button
                  type="button"
                  className="fb-composer-btn fb-composer-btn--draft"
                  onClick={() => handleSubmit('draft')}
                  disabled={isSubmitting || isUploading || !title.trim()}
                >
                  <Save size={16} />
                  <span>Lưu nháp</span>
                </button>
                <button
                  type="button"
                  className="fb-composer-btn fb-composer-btn--publish"
                  onClick={() => handleSubmit('published')}
                  disabled={
                    isSubmitting ||
                    isUploading ||
                    !title.trim() ||
                    (!content.trim() && uploadedImages.length === 0)
                  }
                >
                  {isSubmitting ? <Loader2 size={16} className="spin" /> : <Send size={16} />}
                  <span>{isSubmitting ? 'Đang đăng...' : 'Đăng bài viết'}</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Live Facebook-style Preview */
          <article className="fb-post-card">
            <div className="fb-post-header">
              <div className="fb-avatar-wrap">
                {currentUserAvatar ? (
                  <img
                    src={currentUserAvatar}
                    alt={user?.fullName || 'Bạn'}
                    className="fb-avatar-img"
                  />
                ) : (
                  <div className="fb-avatar-fallback">{getInitials(user?.fullName)}</div>
                )}
              </div>
              <div className="fb-author-meta">
                <h4 className="fb-author-name">{user?.fullName || 'Thành viên SkillVerse'}</h4>
                <div className="fb-post-meta-row">
                  <span>Vừa xong • Chế độ xem trước</span>
                </div>
              </div>
            </div>

            <div className="fb-post-body">
              <h2 className="fb-post-title">{title.trim() || 'Bài viết chưa có tiêu đề'}</h2>
              {previewHtml ? (
                <div
                  className="markdown-content"
                  dangerouslySetInnerHTML={{ __html: previewHtml }}
                />
              ) : (
                <p style={{ color: '#64748b', fontStyle: 'italic' }}>
                  Nội dung bài viết sẽ hiển thị tại đây...
                </p>
              )}

              <PostMediaGallery images={uploadedImages} altPrefix={title || 'Xem trước'} />

              {tags.length > 0 && (
                <div className="transmission-tags">
                  {tags.map((tag) => (
                    <span key={tag} className="transmission-tag">
                      <Hash size={11} />
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </article>
        )}
      </div>
    </div>
  );
};

export default BroadcastForm;
