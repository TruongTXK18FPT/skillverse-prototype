import React, { useEffect, useRef, useState } from 'react';
import {
  Clock,
  ThumbsUp,
  ThumbsDown,
  MessageCircle,
  Share2,
  Send,
  Tag,
  Check,
  Eye,
  Loader2,
} from 'lucide-react';
import communityService, { CommentResponse } from '../../services/communityService';
import { useAuth } from '../../context/AuthContext';
import { showAppSuccess } from '../../context/ToastContext';
import LoginRequiredModal from '../auth/LoginRequiredModal';
import { decodeHtml } from '../../utils/htmlDecoder';
import { sanitizeHtml, stripHtmlSafe } from '../../utils/sanitizeHtml';
import EmojiPickerPopover from './EmojiPickerPopover';
import PostMediaGallery, { extractPostMedia } from './PostMediaGallery';
import '../../pages/community/PostDetailPage.css';

export interface CommunityPost {
  id: number;
  title: string;
  content: string;
  author: string;
  authorAvatar?: string;
  category: string;
  tags: string[];
  likes: number;
  dislikes?: number;
  likedByCurrentUser?: boolean;
  dislikedByCurrentUser?: boolean;
  comments: number;
  viewCount?: number;
  shares: number;
  isBookmarked: boolean;
  timeAgo: string;
  readTime: string;
  image?: string;
}

interface TransmissionCardProps {
  post: CommunityPost;
  index?: number;
}

const formatNumber = (num: number): string => {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
};

const getInitials = (name?: string) => {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const normalizeReactionState = (post: CommunityPost) => ({
  isLiked: !!post.likedByCurrentUser,
  isDisliked: !!post.dislikedByCurrentUser,
  likeCount: typeof post.likes === 'number' ? post.likes : 0,
  dislikeCount: typeof post.dislikes === 'number' ? post.dislikes : 0,
});

const TransmissionCard: React.FC<TransmissionCardProps> = ({ post, index = 0 }) => {
  const { isAuthenticated, user } = useAuth();
  const commentInputRef = useRef<HTMLInputElement>(null);

  const [isLiked, setIsLiked] = useState(!!post.likedByCurrentUser);
  const [isDisliked, setIsDisliked] = useState(!!post.dislikedByCurrentUser);
  const [likeCount, setLikeCount] = useState(post.likes);
  const [dislikeCount, setDislikeCount] = useState(post.dislikes || 0);
  const [commentCount, setCommentCount] = useState(post.comments);

  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<CommentResponse[]>([]);
  const [commentsLoaded, setCommentsLoaded] = useState(false);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  const [avatarError, setAvatarError] = useState(false);
  const [commentAvatarErrors, setCommentAvatarErrors] = useState<Record<number, boolean>>({});
  const [sharedCopied, setSharedCopied] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    const reactionState = normalizeReactionState(post);
    setIsLiked(reactionState.isLiked);
    setIsDisliked(reactionState.isDisliked);
    setLikeCount(reactionState.likeCount);
    setDislikeCount(reactionState.dislikeCount);
    setCommentCount(post.comments);
    setAvatarError(false);
  }, [post]);

  const ensureAuth = () => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return false;
    }
    return true;
  };

  const loadComments = async () => {
    if (loadingComments) return;
    try {
      setLoadingComments(true);
      const res = await communityService.listComments(post.id, 0, 50);
      setComments(res.items);
      setCommentCount(res.items.length);
      setCommentsLoaded(true);
    } catch (err) {
      console.debug('load comments failed', err);
    } finally {
      setLoadingComments(false);
    }
  };

  const handleToggleComments = async (focusInput = false) => {
    const nextOpen = focusInput ? true : !showComments;
    setShowComments(nextOpen);
    if (nextOpen && !commentsLoaded) {
      await loadComments();
    }
    if (nextOpen && focusInput) {
      window.setTimeout(() => commentInputRef.current?.focus(), 60);
    }
  };

  const handleLike = async () => {
    if (!ensureAuth()) return;
    try {
      const updatedPost = await communityService.likePost(post.id);
      setIsLiked(!!updatedPost.likedByCurrentUser);
      setIsDisliked(!!updatedPost.dislikedByCurrentUser);
      setLikeCount(typeof updatedPost.likeCount === 'number' ? updatedPost.likeCount : 0);
      setDislikeCount(typeof updatedPost.dislikeCount === 'number' ? updatedPost.dislikeCount : 0);
    } catch (err) {
      console.debug('like failed', err);
    }
  };

  const handleDislike = async () => {
    if (!ensureAuth()) return;
    try {
      const updatedPost = await communityService.dislikePost(post.id);
      setIsLiked(!!updatedPost.likedByCurrentUser);
      setIsDisliked(!!updatedPost.dislikedByCurrentUser);
      setLikeCount(typeof updatedPost.likeCount === 'number' ? updatedPost.likeCount : 0);
      setDislikeCount(typeof updatedPost.dislikeCount === 'number' ? updatedPost.dislikeCount : 0);
    } catch (err) {
      console.debug('dislike failed', err);
    }
  };

  const handleAddComment = async () => {
    if (!ensureAuth() || !commentText.trim() || submittingComment) return;
    try {
      setSubmittingComment(true);
      const created = await communityService.addComment(post.id, { content: commentText.trim() });
      const enriched: CommentResponse = {
        ...created,
        userFullName: created.userFullName || user?.fullName || `User #${created.userId}`,
        userAvatar: created.userAvatar || user?.avatarMediaUrl || user?.avatarUrl,
      };
      setComments((prev) => [enriched, ...prev]);
      setCommentCount((prev) => prev + 1);
      setCommentsLoaded(true);
      setCommentText('');
    } catch (err) {
      console.debug('add comment failed', err);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleShare = async () => {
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
        // Fallback to clipboard if user cancels or share fails
      }
    }

    try {
      await navigator.clipboard.writeText(sharePayloadText);
      setSharedCopied(true);
      showAppSuccess('Đã sao chép bài viết', 'Liên kết và nội dung trích dẫn đã được sao chép.');
      window.setTimeout(() => setSharedCopied(false), 2200);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const decodedTitle = decodeHtml(post.title);
  const rawContentHtml = sanitizeHtml(decodeHtml(post.content || ''));
  const { cleanHtml, images } = React.useMemo(
    () => extractPostMedia(rawContentHtml, post.image),
    [rawContentHtml, post.image],
  );
  const currentUserAvatar = user?.avatarMediaUrl || user?.avatarUrl;

  return (
    <>
      <LoginRequiredModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        title="Đăng nhập để tương tác cộng đồng"
        message="Bạn cần đăng nhập để thích hoặc bình luận bài viết"
        feature="Cộng đồng"
      />

      <article
        className="fb-post-card"
        style={{ animationDelay: `${Math.min(index, 5) * 0.05}s` }}
      >
        {/* Author Header */}
        <div className="fb-post-header">
          <div className="fb-avatar-wrap">
            {post.authorAvatar && !avatarError ? (
              <img
                src={post.authorAvatar}
                alt={post.author}
                className="fb-avatar-img"
                onError={() => setAvatarError(true)}
              />
            ) : (
              <div className="fb-avatar-fallback">{getInitials(post.author)}</div>
            )}
          </div>
          <div className="fb-author-meta">
            <h4 className="fb-author-name">{post.author}</h4>
            <div className="fb-post-meta-row">
              <span className="fb-meta-item">
                <Clock size={12} />
                {post.timeAgo}
              </span>
              {typeof post.viewCount === 'number' && post.viewCount > 0 && (
                <>
                  <span>•</span>
                  <span className="fb-meta-item">
                    <Eye size={12} />
                    {formatNumber(post.viewCount)} lượt xem
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Full Post Content Directly on Feed */}
        <div className="fb-post-body">
          <h2 className="fb-post-title">{decodedTitle}</h2>

          {cleanHtml && (
            <div
              className="markdown-content"
              dangerouslySetInnerHTML={{ __html: cleanHtml }}
            />
          )}

          <PostMediaGallery images={images} altPrefix={decodedTitle} />

          {post.tags.length > 0 && (
            <div className="transmission-tags">
              {post.tags.map((tag, tagIndex) => (
                <span key={tagIndex} className="transmission-tag">
                  <Tag size={11} />
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Facebook-style Reaction & Comment Count Summary */}
        <div className="fb-stats-bar">
          <div className="fb-stats-left">
            <span className="fb-reaction-pill">
              <span className="fb-reaction-dot fb-reaction-dot--like">
                <ThumbsUp size={11} />
              </span>
              <span>{formatNumber(likeCount)}</span>
            </span>
            {dislikeCount > 0 && (
              <span className="fb-reaction-pill">
                <span className="fb-reaction-dot fb-reaction-dot--dislike">
                  <ThumbsDown size={11} />
                </span>
                <span>{formatNumber(dislikeCount)}</span>
              </span>
            )}
          </div>
          <button
            type="button"
            className="fb-stats-right-btn"
            onClick={() => handleToggleComments(false)}
          >
            {formatNumber(commentCount)} bình luận
          </button>
        </div>

        {/* Facebook-style Action Bar */}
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
            className={`fb-action-btn ${showComments ? 'fb-action-btn--active' : ''}`}
            onClick={() => handleToggleComments(true)}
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

        {/* Inline Facebook-style Comment Section */}
        {showComments && (
          <div className="fb-comments-section">
            <div className="fb-comment-composer">
              <div className="fb-avatar-wrap fb-avatar-wrap--sm">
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
              <div className="fb-comment-input-box">
                <input
                  ref={commentInputRef}
                  type="text"
                  className="fb-comment-input"
                  placeholder="Viết bình luận..."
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
                  {submittingComment ? <Loader2 size={15} className="spin" /> : <Send size={15} />}
                </button>
              </div>
            </div>

            {loadingComments ? (
              <div className="fb-comments-loading">
                <Loader2 size={16} className="spin" />
                <span>Đang tải bình luận...</span>
              </div>
            ) : comments.length === 0 ? (
              <div className="fb-comments-empty">
                Chưa có bình luận nào. Hãy là người đầu tiên bình luận!
              </div>
            ) : (
              <div className="fb-comment-list">
                {comments.map((c) => {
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
                })}
              </div>
            )}
          </div>
        )}
      </article>
    </>
  );
};

export default React.memo(TransmissionCard);
