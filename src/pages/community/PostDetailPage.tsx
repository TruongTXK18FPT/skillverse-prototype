import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ThumbsUp,
  ThumbsDown,
  ArrowLeft,
  MessageCircle,
  Share2,
  Send,
  Tag,
  Clock,
  Eye,
  Check,
} from 'lucide-react';
import MeowlKuruLoader from '../../components/kuru-loader/MeowlKuruLoader';
import communityService, { CommentResponse, PostSummary } from '../../services/communityService';
import userService from '../../services/userService';
import { useAuth } from '../../context/AuthContext';
import { showAppSuccess } from '../../context/ToastContext';
import LoginRequiredModal from '../../components/auth/LoginRequiredModal';
import { decodeHtml } from '../../utils/htmlDecoder';
import { sanitizeHtml, stripHtmlSafe } from '../../utils/sanitizeHtml';
import EmojiPickerPopover from '../../components/community-hud/EmojiPickerPopover';
import PostMediaGallery, { extractPostMedia } from '../../components/community-hud/PostMediaGallery';
import '../../components/community-hud/community-styles.css';
import './PostDetailPage.css';
import { useSeoMeta } from '../../hooks/useSeoMeta';

const normalizeReactionState = (
  post: Pick<PostSummary, 'likeCount' | 'dislikeCount' | 'likedByCurrentUser' | 'dislikedByCurrentUser'>,
) => ({
  likeCount: typeof post.likeCount === 'number' ? post.likeCount : 0,
  dislikeCount: typeof post.dislikeCount === 'number' ? post.dislikeCount : 0,
  isLiked: !!post.likedByCurrentUser,
  isDisliked: !!post.dislikedByCurrentUser,
});

const getInitials = (name?: string) => {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const PostDetailPage: React.FC = () => {
  const { id } = useParams();
  const postId = Number(id);
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading, user } = useAuth();
  const commentInputRef = useRef<HTMLInputElement>(null);

  const [post, setPost] = useState<PostSummary | null>(null);
  const [comments, setComments] = useState<CommentResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [dislikeCount, setDislikeCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [isDisliked, setIsDisliked] = useState(false);
  const [authorName, setAuthorName] = useState<string>('');
  const [authorAvatar, setAuthorAvatar] = useState<string>('');
  const [avatarError, setAvatarError] = useState(false);
  const [commentAvatarErrors, setCommentAvatarErrors] = useState<Record<number, boolean>>({});
  const [sharedCopied, setSharedCopied] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  useSeoMeta({
    title: post ? `${decodeHtml(post.title)} | Cộng đồng SkillVerse` : 'Bài viết cộng đồng | SkillVerse',
    description: post ? stripHtmlSafe(decodeHtml(post.content || '')).slice(0, 155) : undefined,
    canonical: post ? `/community/${post.id}` : '/community',
    ogType: 'article',
    ogImage: post?.thumbnailUrl || undefined,
    jsonLd: post
      ? {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: decodeHtml(post.title),
          ...(post.thumbnailUrl ? { image: post.thumbnailUrl } : {}),
          ...(post.createdAt ? { datePublished: post.createdAt } : {}),
          publisher: {
            '@type': 'Organization',
            name: 'SkillVerse',
            url: 'https://skillverse.vn',
          },
        }
      : null,
  });

  useEffect(() => {
    if (!postId || Number.isNaN(postId) || authLoading) {
      return;
    }

    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        setAvatarError(false);
        const p = await communityService.getPost(postId);
        const reactionState = normalizeReactionState(p);
        setPost(p);
        setLikeCount(reactionState.likeCount);
        setDislikeCount(reactionState.dislikeCount);
        setIsLiked(reactionState.isLiked);
        setIsDisliked(reactionState.isDisliked);

        let resolvedName = p.userFullName || (p.userId ? `User #${p.userId}` : 'Người đăng');
        let resolvedAvatar = p.userAvatar || '';
        if (p.userId && (!p.userAvatar || !p.userFullName)) {
          const prof = await userService.getUserProfile(p.userId).catch(() => null);
          if (prof?.fullName) resolvedName = prof.fullName;
          if (prof?.avatarMediaUrl) resolvedAvatar = prof.avatarMediaUrl;
        }
        setAuthorName(resolvedName);
        setAuthorAvatar(resolvedAvatar);

        const cs = await communityService.listComments(postId, 0, 50);
        setComments(cs.items);
      } catch {
        setError('Không thể tải bài viết');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [postId, authLoading, isAuthenticated]);

  const ensureAuth = () => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return false;
    }
    return true;
  };

  const handleLike = async () => {
    if (!ensureAuth()) return;
    try {
      const updatedPost = await communityService.likePost(postId);
      const reactionState = normalizeReactionState(updatedPost);
      setPost((prev) => (prev ? { ...prev, ...updatedPost } : updatedPost));
      setLikeCount(reactionState.likeCount);
      setDislikeCount(reactionState.dislikeCount);
      setIsLiked(reactionState.isLiked);
      setIsDisliked(reactionState.isDisliked);
    } catch (err) {
      console.error('Failed to like post', err);
    }
  };

  const handleDislike = async () => {
    if (!ensureAuth()) return;
    try {
      const updatedPost = await communityService.dislikePost(postId);
      const reactionState = normalizeReactionState(updatedPost);
      setPost((prev) => (prev ? { ...prev, ...updatedPost } : updatedPost));
      setLikeCount(reactionState.likeCount);
      setDislikeCount(reactionState.dislikeCount);
      setIsLiked(reactionState.isLiked);
      setIsDisliked(reactionState.isDisliked);
    } catch (err) {
      console.error('Failed to dislike post', err);
    }
  };

  const handleShare = async () => {
    if (!post) return;
    const decodedTitle = decodeHtml(post.title);
    const plainPreview = stripHtmlSafe(decodeHtml(post.content || '')).slice(0, 180);
    const shareUrl = `${window.location.origin}/community/${post.id}`;
    const sharePayloadText = `${decodedTitle}\n${plainPreview}${plainPreview.length >= 180 ? '...' : ''}\n${shareUrl}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: decodedTitle,
          text: plainPreview,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or share unsupported, fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(sharePayloadText);
      setSharedCopied(true);
      showAppSuccess('Đã sao chép bài viết', 'Liên kết và nội dung trích dẫn đã được sao chép.');
      window.setTimeout(() => setSharedCopied(false), 2200);
    } catch {
      // Fallback
    }
  };

  const handleAddComment = async () => {
    if (!ensureAuth() || !commentText.trim() || submittingComment) return;
    try {
      setSubmittingComment(true);
      const created = await communityService.addComment(postId, { content: commentText.trim() });
      const enriched: CommentResponse = {
        ...created,
        userFullName: created.userFullName || user?.fullName || `User #${created.userId}`,
        userAvatar: created.userAvatar || user?.avatarMediaUrl || user?.avatarUrl,
      };
      setComments((prev) => [enriched, ...prev]);
      setCommentText('');
    } catch (err) {
      console.error('Failed to add comment', err);
    } finally {
      setSubmittingComment(false);
    }
  };

  if (loading) {
    return (
      <div className="transmission-layout">
        <div className="transmission-container post-detail-shell">
          <div className="transmission-loading">
            <MeowlKuruLoader text="Đang tải dữ liệu..." />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="transmission-layout">
        <div className="transmission-container post-detail-shell">
          <div className="transmission-error">
            <p className="transmission-error-text">{error}</p>
            <button onClick={() => navigate('/community')} className="post-detail-back-btn" style={{ marginTop: '1rem' }}>
              <ArrowLeft size={18} />
              <span>Quay lại Cộng đồng</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="transmission-layout">
        <div className="transmission-container post-detail-shell">
          <div className="transmission-empty">
            <p>Không tìm thấy bài viết</p>
          </div>
        </div>
      </div>
    );
  }

  const decodedTitle = decodeHtml(post.title);
  const rawContentHtml = sanitizeHtml(decodeHtml(post.content || ''));
  const { cleanHtml, images } = extractPostMedia(rawContentHtml, post.thumbnailUrl);
  const currentUserAvatar = user?.avatarMediaUrl || user?.avatarUrl;

  return (
    <div className="transmission-layout">
      <LoginRequiredModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        title="Đăng nhập để tương tác cộng đồng"
        message="Bạn cần đăng nhập để thích hoặc bình luận bài viết"
        feature="Cộng đồng"
      />
      <div className="transmission-container post-detail-shell">
        <div className="post-detail-topbar">
          <button onClick={() => navigate('/community')} className="post-detail-back-btn">
            <ArrowLeft size={18} />
            <span>Quay lại Kênh Cộng Đồng</span>
          </button>
        </div>

        <article className="fb-post-card">
          {/* Author Header */}
          <div className="fb-post-header">
            <div className="fb-avatar-wrap">
              {authorAvatar && !avatarError ? (
                <img
                  src={authorAvatar}
                  alt={authorName}
                  className="fb-avatar-img"
                  onError={() => setAvatarError(true)}
                />
              ) : (
                <div className="fb-avatar-fallback">{getInitials(authorName)}</div>
              )}
            </div>
            <div className="fb-author-meta">
              <h4 className="fb-author-name">{authorName}</h4>
              <div className="fb-post-meta-row">
                <span className="fb-meta-item">
                  <Clock size={12} />
                  {post.createdAt ? new Date(post.createdAt).toLocaleString('vi-VN') : 'Vừa xong'}
                </span>
                <span>•</span>
                <span className="fb-meta-item">
                  <Eye size={12} />
                  {post.viewCount || 0} lượt xem
                </span>
              </div>
            </div>
          </div>

          {/* Title & Full Rich Content */}
          <div className="fb-post-body">
            <h1 className="fb-post-title fb-post-title--detail">{decodedTitle}</h1>

            {cleanHtml && (
              <div
                className="markdown-content"
                dangerouslySetInnerHTML={{ __html: cleanHtml }}
              />
            )}

            <PostMediaGallery images={images} altPrefix={decodedTitle} />

            {post.tags && post.tags.length > 0 && (
              <div className="transmission-tags">
                {post.tags.map((tag, idx) => (
                  <span key={idx} className="transmission-tag">
                    <Tag size={11} />
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Facebook-style Reaction Summary Bar */}
          <div className="fb-stats-bar">
            <div className="fb-stats-left">
              <span className="fb-reaction-pill">
                <span className="fb-reaction-dot fb-reaction-dot--like">
                  <ThumbsUp size={11} />
                </span>
                <span>{likeCount}</span>
              </span>
              {dislikeCount > 0 && (
                <span className="fb-reaction-pill">
                  <span className="fb-reaction-dot fb-reaction-dot--dislike">
                    <ThumbsDown size={11} />
                  </span>
                  <span>{dislikeCount}</span>
                </span>
              )}
            </div>
            <div className="fb-stats-right">
              <span>{comments.length} bình luận</span>
            </div>
          </div>

          {/* Facebook-style Action Buttons */}
          <div className="fb-action-bar">
            <button
              type="button"
              className={`fb-action-btn ${isLiked ? 'fb-action-btn--liked' : ''}`}
              onClick={handleLike}
            >
              <ThumbsUp size={17} />
              <span>Thích</span>
            </button>
            <button
              type="button"
              className={`fb-action-btn ${isDisliked ? 'fb-action-btn--disliked' : ''}`}
              onClick={handleDislike}
            >
              <ThumbsDown size={17} />
              <span>Không thích</span>
            </button>
            <button
              type="button"
              className="fb-action-btn"
              onClick={() => commentInputRef.current?.focus()}
            >
              <MessageCircle size={17} />
              <span>Bình luận</span>
            </button>
            <button
              type="button"
              className={`fb-action-btn ${sharedCopied ? 'fb-action-btn--shared' : ''}`}
              onClick={handleShare}
            >
              {sharedCopied ? <Check size={17} /> : <Share2 size={17} />}
              <span>{sharedCopied ? 'Đã sao chép' : 'Chia sẻ'}</span>
            </button>
          </div>

          {/* Facebook-style Comments Section */}
          <div className="fb-comments-section">
            <div className="fb-comment-composer">
              <div className="fb-avatar-wrap fb-avatar-wrap--sm">
                {currentUserAvatar ? (
                  <img src={currentUserAvatar} alt={user?.fullName || 'Bạn'} className="fb-avatar-img" />
                ) : (
                  <div className="fb-avatar-fallback">{getInitials(user?.fullName)}</div>
                )}
              </div>
              <div className="fb-comment-input-box">
                <input
                  ref={commentInputRef}
                  type="text"
                  className="fb-comment-input"
                  placeholder="Viết bình luận công khai..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleAddComment();
                    }
                  }}
                />
                <EmojiPickerPopover
                  onSelect={(emoji) => {
                    setCommentText((prev) => prev + emoji);
                    commentInputRef.current?.focus();
                  }}
                  align="right"
                  direction="up"
                />
                <button
                  type="button"
                  className="fb-comment-send-btn"
                  onClick={handleAddComment}
                  disabled={!commentText.trim() || submittingComment}
                  title="Gửi bình luận"
                >
                  <Send size={15} />
                </button>
              </div>
            </div>

            <div className="fb-comment-list">
              {comments.length === 0 ? (
                <div className="fb-comments-empty">
                  Chưa có bình luận nào. Hãy là người đầu tiên chia sẻ ý kiến!
                </div>
              ) : (
                comments.map((c) => {
                  const cName = c.userFullName || `User #${c.userId}`;
                  return (
                    <div key={c.id} className="fb-comment-item">
                      <div className="fb-avatar-wrap fb-avatar-wrap--sm">
                        {c.userAvatar && !commentAvatarErrors[c.id] ? (
                          <img
                            src={c.userAvatar}
                            alt={cName}
                            className="fb-avatar-img"
                            onError={() =>
                              setCommentAvatarErrors((prev) => ({ ...prev, [c.id]: true }))
                            }
                          />
                        ) : (
                          <div className="fb-avatar-fallback">{getInitials(cName)}</div>
                        )}
                      </div>
                      <div className="fb-comment-bubble-wrap">
                        <div className="fb-comment-bubble">
                          <span className="fb-comment-author">{cName}</span>
                          <p className="fb-comment-text">{decodeHtml(c.content)}</p>
                        </div>
                        <span className="fb-comment-time">
                          {new Date(c.createdAt).toLocaleString('vi-VN')}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};

export default PostDetailPage;
