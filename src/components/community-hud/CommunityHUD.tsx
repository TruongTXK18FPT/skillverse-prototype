import React, { useCallback, useEffect, useRef, useState } from 'react';
import CommsHeader from './CommsHeader';
import TransmissionCard, { CommunityPost } from './TransmissionCard';
import TelemetryWidget from './TelemetryWidget';
import VirtualizedFeedItem from './VirtualizedFeedItem';
import MeowlGuide from '../meowl/MeowlGuide';
import MeowlKuruLoader from '../kuru-loader/MeowlKuruLoader';
import { TrendingUp, Zap, Radio, Users, Loader2, CheckCircle2 } from 'lucide-react';
import './community-styles.css';
import communityService, { PostSummary } from '../../services/communityService';
import userService from '../../services/userService';
import { useAuth } from '../../context/AuthContext';
import { useSeoMeta } from '../../hooks/useSeoMeta';

const PAGE_SIZE = 6;
const SCROLL_LOAD_DELAY_MS = 420;

const getInitials = (name?: string) => {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const extractFirstImage = (html: string | undefined) => {
  if (!html) return null;
  const imgMatch = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (imgMatch && imgMatch[1]) return imgMatch[1];
  const mdMatch = html.match(/!\[[^\]]*\]\(([^)]+)\)/);
  if (mdMatch && mdMatch[1]) return mdMatch[1];
  return null;
};

const extractTags = (text: string | undefined) => {
  if (!text) return [] as string[];
  const matches = text.match(/#([A-Za-z0-9_]+)/g);
  if (!matches) return [];
  return Array.from(new Set(matches.map((m) => m.slice(1).toLowerCase())));
};

const CommunityHUD: React.FC = () => {
  useSeoMeta({
    title: 'Cộng đồng Học tập & Chia sẻ Nghề nghiệp | SkillVerse Community',
    description:
      'Trao đổi kiến thức công nghệ, kinh nghiệm phỏng vấn, review lộ trình và học hỏi cùng cộng đồng học viên và Mentor SkillVerse.',
    canonical: '/community',
  });

  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [waitingCooldown, setWaitingCooldown] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [topUserAvatarErrors, setTopUserAvatarErrors] = useState<Record<number, boolean>>({});

  const [trendingTopics, setTrendingTopics] = useState<
    { name: string; posts: number; trend: 'up' | 'down' }[]
  >([]);
  const [topUsers, setTopUsers] = useState<
    { userId: number; count: number; name?: string; avatar?: string }[]
  >([]);
  const [communityStats, setCommunityStats] = useState([
    { label: 'Thành viên', value: 0 },
    { label: 'Bài viết', value: 0 },
    { label: 'Tương tác', value: 0 },
  ]);

  const { loading: authLoading, isAuthenticated } = useAuth();

  const currentPageRef = useRef(0);
  const isFetchingRef = useRef(false);
  const cooldownTimerRef = useRef<number | null>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const profileCacheRef = useRef<Map<number, { fullName?: string; avatarUrl?: string }>>(
    new Map(),
  );
  const userPostCountsRef = useRef<Map<number, { count: number; name?: string; avatar?: string }>>(
    new Map(),
  );

  const transformAndEnrichPosts = useCallback(async (items: PostSummary[]) => {
    const missingIds = Array.from(
      new Set(
        items
          .map((p) => p.userId)
          .filter(
            (id): id is number =>
              typeof id === 'number' && !profileCacheRef.current.has(id),
          ),
      ),
    );

    if (missingIds.length > 0) {
      try {
        const profiles = await Promise.all(
          missingIds.map((id) => userService.getUserProfile(id).catch(() => null)),
        );
        missingIds.forEach((id, idx) => {
          const prof = profiles[idx];
          profileCacheRef.current.set(id, {
            fullName: prof?.fullName,
            avatarUrl: prof?.avatarMediaUrl,
          });
        });
      } catch {
        console.debug('resolve profile failed');
      }
    }

    const transformed: CommunityPost[] = items.map((post) => {
      const img = post.thumbnailUrl || extractFirstImage(post.content);
      const tags =
        post.tags && post.tags.length > 0 ? post.tags : extractTags(post.content);
      const cachedProf =
        typeof post.userId === 'number' ? profileCacheRef.current.get(post.userId) : undefined;
      const authorName =
        cachedProf?.fullName ||
        post.userFullName ||
        (post.userId ? `User #${post.userId}` : 'Ẩn danh');
      const authorAvatar = post.userAvatar || cachedProf?.avatarUrl || undefined;

      if (typeof post.userId === 'number') {
        const prev = userPostCountsRef.current.get(post.userId);
        userPostCountsRef.current.set(post.userId, {
          count: (prev?.count || 0) + 1,
          name: authorName,
          avatar: authorAvatar || prev?.avatar,
        });
      }

      return {
        id: Number(post.id),
        title: post.title || 'Bài viết chưa có tiêu đề',
        content: post.content || '',
        author: authorName,
        authorAvatar,
        category: post.category || 'discussion',
        tags,
        likes: typeof post.likeCount === 'number' ? post.likeCount : 0,
        dislikes: typeof post.dislikeCount === 'number' ? post.dislikeCount : 0,
        likedByCurrentUser: !!post.likedByCurrentUser,
        dislikedByCurrentUser: !!post.dislikedByCurrentUser,
        comments: typeof post.commentCount === 'number' ? post.commentCount : 0,
        viewCount: typeof post.viewCount === 'number' ? post.viewCount : 0,
        shares: 0,
        isBookmarked: false,
        timeAgo: post.createdAt
          ? new Date(post.createdAt).toLocaleString('vi-VN', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })
          : 'Vừa xong',
        readTime: 'Đọc 5 phút',
        image: img || undefined,
      };
    });

    const top = Array.from(userPostCountsRef.current.entries())
      .map(([userId, meta]) => ({
        userId,
        count: meta.count,
        name: meta.name || `User #${userId}`,
        avatar: meta.avatar,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    setTopUsers(top);

    return transformed;
  }, []);

  const loadSidebarTelemetry = useCallback(async (fallbackPostCount: number) => {
    try {
      const stats = await communityService.getStats();
      setCommunityStats([
        { label: 'Thành viên', value: Number(stats.totalUsers) || 0 },
        { label: 'Bài viết', value: Number(stats.totalPosts) || fallbackPostCount },
        { label: 'Tương tác', value: Number(stats.signal) || 0 },
      ]);
    } catch {
      console.debug('stats failed');
    }

    try {
      const res = await communityService.getTrends();
      const top = res.trends.slice(0, 5).map((t) => ({
        name: String(t.topic),
        posts: Number(t.count) || 0,
        trend: 'up' as const,
      }));
      setTrendingTopics(top);
    } catch {
      console.debug('trends failed');
    }
  }, []);

  const fetchInitialPosts = useCallback(async () => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;
    try {
      setLoading(true);
      setError(null);
      currentPageRef.current = 0;
      userPostCountsRef.current.clear();

      const { items, total } = await communityService.listPosts({
        page: 0,
        size: PAGE_SIZE,
        status: 'PUBLISHED',
      });

      const transformed = await transformAndEnrichPosts(items);
      setPosts(transformed);

      const totalCount = typeof total === 'number' ? total : transformed.length;
      setHasMore(transformed.length >= PAGE_SIZE && transformed.length < totalCount);

      void loadSidebarTelemetry(totalCount);
    } catch (err) {
      console.error('Lỗi tải bài viết:', err);
      setError('Không thể tải bài viết. Mất kết nối.');
    } finally {
      setLoading(false);
      isFetchingRef.current = false;
    }
  }, [transformAndEnrichPosts, loadSidebarTelemetry]);

  const fetchNextPage = useCallback(async () => {
    if (isFetchingRef.current || !hasMore) return;
    isFetchingRef.current = true;
    setLoadingMore(true);
    setWaitingCooldown(false);

    try {
      const nextPage = currentPageRef.current + 1;
      const { items, total } = await communityService.listPosts({
        page: nextPage,
        size: PAGE_SIZE,
        status: 'PUBLISHED',
      });

      if (items.length === 0) {
        setHasMore(false);
        return;
      }

      const transformed = await transformAndEnrichPosts(items);
      currentPageRef.current = nextPage;

      setPosts((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        const uniqueNew = transformed.filter((p) => !seen.has(p.id));
        const merged = [...prev, ...uniqueNew];
        const totalCount = typeof total === 'number' ? total : merged.length;
        setHasMore(
          uniqueNew.length > 0 &&
            items.length >= PAGE_SIZE &&
            merged.length < totalCount,
        );
        return merged;
      });
    } catch (err) {
      console.debug('load more posts failed', err);
    } finally {
      setLoadingMore(false);
      isFetchingRef.current = false;
    }
  }, [hasMore, transformAndEnrichPosts]);

  useEffect(() => {
    if (authLoading) return;
    void fetchInitialPosts();
  }, [authLoading, isAuthenticated, fetchInitialPosts]);

  // Throttled / debounced infinite scroll sentinel:
  // If user scrolls quickly to the bottom, waits SCROLL_LOAD_DELAY_MS before loading
  // the next batch so the page never stretches uncontrollably.
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || loading || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (entry.isIntersecting) {
          if (isFetchingRef.current || cooldownTimerRef.current !== null) return;
          setWaitingCooldown(true);
          cooldownTimerRef.current = window.setTimeout(() => {
            cooldownTimerRef.current = null;
            void fetchNextPage();
          }, SCROLL_LOAD_DELAY_MS);
        } else if (cooldownTimerRef.current !== null) {
          window.clearTimeout(cooldownTimerRef.current);
          cooldownTimerRef.current = null;
          setWaitingCooldown(false);
        }
      },
      { rootMargin: '180px 0px' },
    );

    observer.observe(sentinel);
    return () => {
      observer.disconnect();
      if (cooldownTimerRef.current !== null) {
        window.clearTimeout(cooldownTimerRef.current);
        cooldownTimerRef.current = null;
      }
    };
  }, [loading, hasMore, fetchNextPage, posts.length]);

  return (
    <div className="transmission-layout">
      <div className="transmission-container community-fb-container">
        {/* Keep Kênh Cộng Đồng Name Tag Header */}
        <CommsHeader />

        {/* Main 2-column Facebook-style Feed + Sticky Telemetry Sidebar */}
        <div className="transmission-grid community-fb-grid">
          <main className="fb-feed-column">
            {loading ? (
              <div className="transmission-loading">
                <MeowlKuruLoader size="medium" text="" />
                <p>Đang tải bài viết...</p>
              </div>
            ) : error ? (
              <div className="transmission-error">
                <Radio className="transmission-error-icon" size={48} />
                <h3 className="transmission-error-title">Mất kết nối</h3>
                <p className="transmission-error-text">{error}</p>
                <button className="retry-button" onClick={fetchInitialPosts}>
                  Kết nối lại
                </button>
              </div>
            ) : posts.length === 0 ? (
              <div className="transmission-empty">
                <Radio className="transmission-empty-icon" size={48} />
                <h3 className="transmission-empty-title">Chưa có bài viết</h3>
                <p className="transmission-empty-text">
                  Hãy là người đầu tiên chia sẻ kiến thức với cộng đồng!
                </p>
              </div>
            ) : (
              <>
                <div className="fb-feed-list">
                  {posts.map((post, index) => (
                    <VirtualizedFeedItem key={post.id} estimatedHeight={480}>
                      <TransmissionCard post={post} index={index} />
                    </VirtualizedFeedItem>
                  ))}
                </div>

                {/* Infinite Scroll Sentinel with Cooldown Indicator */}
                <div ref={sentinelRef} className="fb-feed-sentinel">
                  {loadingMore || waitingCooldown ? (
                    <div className="fb-feed-loading-more">
                      <Loader2 size={18} className="spin" />
                      <span>Đang tải thêm bài viết...</span>
                    </div>
                  ) : !hasMore ? (
                    <div className="fb-feed-end">
                      <CheckCircle2 size={16} />
                      <span>Bạn đã xem hết tất cả bài viết</span>
                    </div>
                  ) : null}
                </div>
              </>
            )}
          </main>

          {/* Right: Sticky Telemetry Sidebar */}
          <aside className="telemetry-sidebar community-fb-sidebar">
            <TelemetryWidget
              title="Xu hướng"
              icon={TrendingUp}
              type="trending"
              data={trendingTopics}
            />

            <div className="telemetry-widget">
              <div className="telemetry-widget-header">
                <Users className="telemetry-icon" size={18} />
                <h3 className="telemetry-widget-title">Người dùng nổi bật</h3>
              </div>
              <div className="fb-top-users-list">
                {topUsers.length === 0 ? (
                  <div className="fb-sidebar-empty">Chưa có dữ liệu</div>
                ) : (
                  topUsers.map((u, idx) => (
                    <div key={u.userId} className="fb-top-user-row">
                      <div className="fb-top-user-left">
                        <span
                          className={`fb-rank-badge ${idx < 3 ? 'fb-rank-badge--top' : ''}`}
                        >
                          {idx + 1}
                        </span>
                        <div className="fb-avatar-wrap fb-avatar-wrap--xs">
                          {u.avatar && !topUserAvatarErrors[u.userId] ? (
                            <img
                              src={u.avatar}
                              alt={u.name || `User #${u.userId}`}
                              className="fb-avatar-img"
                              onError={() =>
                                setTopUserAvatarErrors((prev) => ({
                                  ...prev,
                                  [u.userId]: true,
                                }))
                              }
                            />
                          ) : (
                            <div className="fb-avatar-fallback">
                              {getInitials(u.name)}
                            </div>
                          )}
                        </div>
                        <span className="fb-top-user-name">{u.name}</span>
                      </div>
                      <span className="fb-top-user-count">{u.count} bài</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <TelemetryWidget
              title="Thống kê hệ thống"
              icon={Zap}
              type="stats"
              data={communityStats}
            />
          </aside>
        </div>
      </div>

      <MeowlGuide currentPage="home" />
    </div>
  );
};

export default CommunityHUD;
