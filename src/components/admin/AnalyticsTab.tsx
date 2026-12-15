import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  LineChart,
  Map as MapIcon,
  Radio,
  RefreshCw,
  Search,
  Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import MeowlKuruLoader from '../kuru-loader/MeowlKuruLoader';
import adminAnalyticsService, {
  AdminAnalyticsOverviewResponse,
  AdminPresenceResponse,
} from '../../services/adminAnalyticsService';
import './AnalyticsTab.css';

type DatePreset = 'today' | '7days' | '30days' | '90days' | 'thisMonth' | 'custom';
type RevenueGroupBy = 'daily' | 'weekly' | 'monthly' | 'yearly';
type RevenueChartType = 'bar' | 'area';
type PresenceViewTab = 'accounts' | 'sessions';
type BreakdownTab = 'queue' | 'roles' | 'transactions' | 'tickets';

const PRESET_OPTIONS: { key: Exclude<DatePreset, 'custom'>; label: string }[] = [
  { key: 'today', label: 'Hôm nay' },
  { key: '7days', label: '7 ngày' },
  { key: '30days', label: '30 ngày' },
  { key: '90days', label: '90 ngày' },
  { key: 'thisMonth', label: 'Tháng này' },
];

const ROLE_TABS: { key: string; label: string }[] = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'USER', label: 'Học viên' },
  { key: 'MENTOR', label: 'Mentor' },
  { key: 'RECRUITER', label: 'Tuyển dụng' },
  { key: 'ADMIN', label: 'Admin' },
];

const ROLE_LABELS: Record<string, string> = {
  USER: 'Học viên',
  MENTOR: 'Mentor',
  RECRUITER: 'Tuyển dụng',
  ADMIN: 'Admin',
};

const ENDED_REASON_LABELS: Record<string, string> = {
  ACTIVE: 'Đang hoạt động',
  LOGOUT: 'Đăng xuất',
  OFFLINE: 'Đóng tab',
  TIMEOUT: 'Hết phiên',
  NEW_LOGIN: 'Đăng nhập mới',
};

const PAGE_SIZE_OPTIONS = [10, 15, 25, 50];

const numberFmt = new Intl.NumberFormat('vi-VN');
const currencyFmt = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
});
const dateTimeFmt = new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  day: '2-digit',
  month: '2-digit',
});

const formatNumber = (v: number) => numberFmt.format(v || 0);
const formatCurrency = (v: number) => currencyFmt.format(Number.isFinite(v) ? v : 0);
const formatPercent = (v: number) => `${(Number.isFinite(v) ? v : 0).toFixed(1)}%`;

const formatDurationExact = (totalSeconds: number): string => {
  const safe = Math.max(0, Math.floor(totalSeconds || 0));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hrs > 0) {
    return `${hrs}g ${pad(mins)}p ${pad(secs)}s`;
  }
  if (mins > 0) {
    return `${mins}p ${pad(secs)}s`;
  }
  return `${secs}s`;
};

const formatDateTime = (iso?: string | null): string => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return dateTimeFmt.format(d);
};

const toInputDate = (date: Date): string => {
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
};

const getPresetRange = (preset: Exclude<DatePreset, 'custom'>) => {
  const now = new Date();
  const start = new Date(now);
  if (preset === '7days') start.setDate(start.getDate() - 6);
  if (preset === '30days') start.setDate(start.getDate() - 29);
  if (preset === '90days') start.setDate(start.getDate() - 89);
  if (preset === 'thisMonth') start.setDate(1);
  return {
    startDate: toInputDate(start),
    endDate: toInputDate(now),
  };
};

const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const AnalyticsTab: React.FC = () => {
  const navigate = useNavigate();

  const initialRange = useMemo(() => getPresetRange('30days'), []);
  const [datePreset, setDatePreset] = useState<DatePreset>('30days');
  const [startDate, setStartDate] = useState(initialRange.startDate);
  const [endDate, setEndDate] = useState(initialRange.endDate);
  const [groupBy, setGroupBy] = useState<RevenueGroupBy>('daily');
  const [chartType, setChartType] = useState<RevenueChartType>('bar');

  const [overview, setOverview] = useState<AdminAnalyticsOverviewResponse | null>(null);
  const [presence, setPresence] = useState<AdminPresenceResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [presenceLoading, setPresenceLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Server-side paginated presence filters
  const [presenceTab, setPresenceTab] = useState<PresenceViewTab>('accounts');
  const [onlineOnly, setOnlineOnly] = useState(false);
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(15);
  const [tickOffsetSeconds, setTickOffsetSeconds] = useState(0);

  // Breakdown panel tab
  const [breakdownTab, setBreakdownTab] = useState<BreakdownTab>('queue');

  const safeStartDate = startDate <= endDate ? startDate : endDate;
  const safeEndDate = endDate >= startDate ? endDate : startDate;

  const isFirstLoadRef = useRef(true);

  // Debounce search input (300ms) so typing never hammers the database
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(0);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Reset to page 0 when date range changes
  useEffect(() => {
    setPage(0);
  }, [safeStartDate, safeEndDate]);

  // Load overview (only when date range or revenue groupBy changes)
  const loadOverview = useCallback(
    async (silent = false) => {
      if (isFirstLoadRef.current && !silent) {
        setLoading(true);
      } else if (!silent) {
        setRefreshing(true);
      }
      setError(null);

      try {
        const res = await adminAnalyticsService.getOverview({
          startDate: safeStartDate,
          endDate: safeEndDate,
          groupBy,
        });
        setOverview(res);
      } catch (err) {
        console.error('Failed to load overview analytics:', err);
        setError('Không thể tải dữ liệu thống kê. Vui lòng thử lại.');
      } finally {
        isFirstLoadRef.current = false;
        setLoading(false);
        setRefreshing(false);
      }
    },
    [safeStartDate, safeEndDate, groupBy]
  );

  // Load paginated presence (only fetches 1 page of `pageSize` rows from PostgreSQL)
  const loadPresence = useCallback(
    async (silent = false) => {
      if (!silent) {
        setPresenceLoading(true);
      }
      try {
        const res = await adminAnalyticsService.getPresence({
          startDate: safeStartDate,
          endDate: safeEndDate,
          view: presenceTab,
          onlineOnly,
          role: roleFilter,
          search: debouncedSearch || undefined,
          page,
          size: pageSize,
        });
        setPresence(res);
        setTickOffsetSeconds(0);
      } catch (err) {
        console.error('Failed to load presence data:', err);
      } finally {
        if (!silent) {
          setPresenceLoading(false);
        }
      }
    },
    [safeStartDate, safeEndDate, presenceTab, onlineOnly, roleFilter, debouncedSearch, page, pageSize]
  );

  useEffect(() => {
    loadOverview(false);
  }, [loadOverview]);

  useEffect(() => {
    loadPresence(false);
  }, [loadPresence]);

  // Silent presence poll every 15s (only fetches the current 15-row page!)
  useEffect(() => {
    const pollId = window.setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      loadPresence(true);
    }, 15_000);
    return () => window.clearInterval(pollId);
  }, [loadPresence]);

  // Smooth 1-second live counter for online rows currently on screen
  useEffect(() => {
    const tickId = window.setInterval(() => {
      setTickOffsetSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(tickId);
  }, []);

  const handleManualRefresh = () => {
    loadOverview(false);
    loadPresence(false);
  };

  const handlePresetClick = (preset: Exclude<DatePreset, 'custom'>) => {
    setDatePreset(preset);
    const range = getPresetRange(preset);
    setStartDate(range.startDate);
    setEndDate(range.endDate);
  };

  const handleStartChange = (value: string) => {
    setDatePreset('custom');
    setStartDate(value);
  };

  const handleEndChange = (value: string) => {
    setDatePreset('custom');
    setEndDate(value);
  };

  const handlePresenceTabChange = (nextTab: PresenceViewTab) => {
    setPresenceTab(nextTab);
    setPage(0);
  };

  const handleRoleChange = (nextRole: string) => {
    setRoleFilter(nextRole);
    setPage(0);
  };

  const handleOnlineOnlyChange = (checked: boolean) => {
    setOnlineOnly(checked);
    setPage(0);
  };

  const handlePageSizeChange = (nextSize: number) => {
    setPageSize(nextSize);
    setPage(0);
  };

  const totalPendingQueue =
    (overview?.pendingJobsQueue ?? 0) +
    (overview?.pendingCoursesQueue ?? 0) +
    (overview?.pendingTicketsQueue ?? 0);

  const liveOnlineCount = presence?.onlineNowCount ?? overview?.onlineUsersNow ?? 0;
  const totalElements = presence?.totalElements ?? 0;
  const totalPages = presence?.totalPages ?? 0;
  const accounts = presence?.accounts ?? [];
  const sessions = presence?.sessions ?? [];
  const showingFrom = totalElements > 0 ? page * pageSize + 1 : 0;
  const showingTo = Math.min(totalElements, (page + 1) * pageSize);

  if (loading && !overview) {
    return (
      <div className="sv-analytics sv-analytics--loading">
        <div className="sv-analytics__loader">
          <MeowlKuruLoader size="medium" text="" />
          <span>Đang đồng bộ thống kê...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="sv-analytics">
      {/* Compact Blue-Tech Header & Time Filter */}
      <header className="sv-analytics__topbar">
        <div className="sv-analytics__title-group">
          <h1>Thống kê hệ thống</h1>
          <span className="sv-analytics__live-pill">
            <span className="sv-analytics__live-dot" />
            {formatNumber(liveOnlineCount)} đang online
          </span>
        </div>

        <div className="sv-analytics__filter-bar">
          <div className="sv-analytics__presets" role="group" aria-label="Khoảng thời gian">
            {PRESET_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                className={datePreset === opt.key ? 'is-active' : ''}
                onClick={() => handlePresetClick(opt.key)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="sv-analytics__date-range">
            <input
              type="date"
              aria-label="Từ ngày"
              value={safeStartDate}
              onChange={(e) => handleStartChange(e.target.value)}
            />
            <span className="sv-analytics__date-sep">→</span>
            <input
              type="date"
              aria-label="Đến ngày"
              value={safeEndDate}
              onChange={(e) => handleEndChange(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="sv-analytics__refresh-btn"
            onClick={handleManualRefresh}
            disabled={refreshing}
            title="Làm mới dữ liệu"
          >
            <RefreshCw size={15} className={refreshing ? 'is-spinning' : ''} />
            <span>Làm mới</span>
          </button>
        </div>
      </header>

      {error ? <div className="sv-analytics__error">{error}</div> : null}

      {/* 6 Focused KPI Cards */}
      <section className="sv-analytics__kpi-grid">
        <article className="sv-analytics__kpi-card">
          <div className="sv-analytics__kpi-head">
            <span>Đang trực tuyến</span>
            <Radio size={16} className="is-online" />
          </div>
          <strong className="sv-analytics__kpi-value">{formatNumber(liveOnlineCount)}</strong>
          <span className="sv-analytics__kpi-sub">
            {formatNumber(presence?.totalLoginsInRange ?? overview?.totalLoginsInRange ?? 0)} lượt đăng nhập • TB{' '}
            {formatDurationExact(presence?.averageSessionSeconds ?? overview?.averageSessionSeconds ?? 0)}
          </span>
        </article>

        <article className="sv-analytics__kpi-card">
          <div className="sv-analytics__kpi-head">
            <span>Doanh thu</span>
            <CreditCard size={16} />
          </div>
          <strong className="sv-analytics__kpi-value">{formatCurrency(overview?.totalRevenue ?? 0)}</strong>
          <span className="sv-analytics__kpi-sub">
            {formatNumber(overview?.completedTransactions ?? 0)} giao dịch ({formatPercent(overview?.transactionSuccessRate ?? 0)})
          </span>
        </article>

        <article className="sv-analytics__kpi-card">
          <div className="sv-analytics__kpi-head">
            <span>Người dùng mới</span>
            <Users size={16} />
          </div>
          <strong className="sv-analytics__kpi-value">{formatNumber(overview?.newUsersInRange ?? 0)}</strong>
          <span className="sv-analytics__kpi-sub">
            Tổng hệ thống: {formatNumber(overview?.totalUsersAllTime ?? 0)}
          </span>
        </article>

        <article className="sv-analytics__kpi-card">
          <div className="sv-analytics__kpi-head">
            <span>Tỷ lệ hoạt động</span>
            <Activity size={16} />
          </div>
          <strong className="sv-analytics__kpi-value">{formatPercent(overview?.activityRate ?? 0)}</strong>
          <span className="sv-analytics__kpi-sub">
            {formatNumber(overview?.activeUsersInRange ?? 0)} / {formatNumber(overview?.totalActiveAccountsAllTime ?? 0)} tài khoản hoạt động
          </span>
        </article>

        <article className="sv-analytics__kpi-card">
          <div className="sv-analytics__kpi-head">
            <span>Hoàn thành roadmap</span>
            <MapIcon size={16} />
          </div>
          <strong className="sv-analytics__kpi-value">{formatPercent(overview?.roadmapCompletionRate ?? 0)}</strong>
          <span className="sv-analytics__kpi-sub">
            {formatNumber(overview?.completedRoadmapsInRange ?? 0)} / {formatNumber(overview?.totalRoadmapsInRange ?? 0)} • Tiến độ TB{' '}
            {formatPercent(overview?.averageRoadmapProgress ?? 0)}
          </span>
        </article>

        <article className="sv-analytics__kpi-card">
          <div className="sv-analytics__kpi-head">
            <span>Hàng đợi cần duyệt</span>
            <CheckCircle2 size={16} className={totalPendingQueue > 0 ? 'is-warning' : ''} />
          </div>
          <strong className="sv-analytics__kpi-value">{formatNumber(totalPendingQueue)}</strong>
          <span className="sv-analytics__kpi-sub">
            {overview?.pendingJobsQueue ?? 0} job • {overview?.pendingCoursesQueue ?? 0} khóa học • {overview?.pendingTicketsQueue ?? 0} ticket
          </span>
        </article>
      </section>

      {/* Server-Side Paginated Live Online & Session Tracking Panel */}
      <section className="sv-analytics__card sv-analytics__presence-card">
        <div className="sv-analytics__card-header">
          <div className="sv-analytics__card-title">
            <h2>Trực tuyến & Thời gian đăng nhập</h2>
            <div className="sv-analytics__presence-summary">
              <span>
                <Clock size={14} /> Tổng online:{' '}
                <strong>{formatDurationExact(presence?.totalOnlineSecondsInRange ?? 0)}</strong>
              </span>
              <span>
                Hoạt động: <strong>{formatNumber(presence?.activeUsersInRangeCount ?? 0)}</strong>
              </span>
            </div>
          </div>

          <div className="sv-analytics__presence-controls">
            <div className="sv-analytics__segmented">
              <button
                type="button"
                className={presenceTab === 'accounts' ? 'is-active' : ''}
                onClick={() => handlePresenceTabChange('accounts')}
              >
                Tài khoản
              </button>
              <button
                type="button"
                className={presenceTab === 'sessions' ? 'is-active' : ''}
                onClick={() => handlePresenceTabChange('sessions')}
              >
                Lịch sử phiên
              </button>
            </div>

            <label className="sv-analytics__toggle-check">
              <input
                type="checkbox"
                checked={onlineOnly}
                onChange={(e) => handleOnlineOnlyChange(e.target.checked)}
              />
              <span>Chỉ đang online</span>
            </label>

            <div className="sv-analytics__search">
              <Search size={14} />
              <input
                type="text"
                placeholder="Tìm tên hoặc email..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Role Filter Strip with Live Online Counts */}
        <div className="sv-analytics__role-strip" role="tablist" aria-label="Phân quyền vai trò">
          {ROLE_TABS.map((tab) => {
            const roleOnline =
              tab.key === 'ALL'
                ? liveOnlineCount
                : presence?.onlineByRole?.[tab.key] ?? 0;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={roleFilter === tab.key}
                className={`sv-analytics__role-pill ${roleFilter === tab.key ? 'is-active' : ''}`}
                onClick={() => handleRoleChange(tab.key)}
              >
                <span>{tab.label}</span>
                <em className={roleOnline > 0 ? 'has-online' : ''}>{formatNumber(roleOnline)}</em>
              </button>
            );
          })}
        </div>

        <div className={`sv-analytics__table-wrap ${presenceLoading ? 'is-dimmed' : ''}`}>
          {presenceTab === 'accounts' ? (
            accounts.length > 0 ? (
              <table className="sv-analytics__table">
                <thead>
                  <tr>
                    <th>Tài khoản</th>
                    <th>Vai trò</th>
                    <th>Trạng thái</th>
                    <th>Đăng nhập lúc</th>
                    <th>Online phiên này</th>
                    <th>Tổng online (kỳ lọc)</th>
                    <th>Lượt đăng nhập</th>
                    <th>Trang hiện tại</th>
                  </tr>
                </thead>
                <tbody>
                  {accounts.map((acc) => {
                    const liveCurrentSec = acc.online
                      ? acc.currentSessionSeconds + tickOffsetSeconds
                      : acc.currentSessionSeconds;
                    const liveTotalSec = acc.online
                      ? acc.totalOnlineSecondsInRange + tickOffsetSeconds
                      : acc.totalOnlineSecondsInRange;

                    return (
                      <tr key={acc.userId}>
                        <td>
                          <div className="sv-analytics__user-cell">
                            {acc.avatarUrl ? (
                              <img src={acc.avatarUrl} alt="" className="sv-analytics__avatar" loading="lazy" />
                            ) : (
                              <span className="sv-analytics__avatar sv-analytics__avatar--fallback">
                                {getInitials(acc.fullName)}
                              </span>
                            )}
                            <div className="sv-analytics__user-meta">
                              <strong>{acc.fullName}</strong>
                              <span>{acc.email}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="sv-analytics__role-tag">
                            {ROLE_LABELS[acc.primaryRole] ?? acc.primaryRole}
                          </span>
                        </td>
                        <td>
                          <span className={`sv-analytics__status-pill ${acc.online ? 'is-online' : 'is-offline'}`}>
                            <i />
                            {acc.online ? 'Online' : 'Offline'}
                          </span>
                        </td>
                        <td className="is-mono">{formatDateTime(acc.currentLoginAt)}</td>
                        <td className={`is-mono ${acc.online ? 'is-accent' : ''}`}>
                          {formatDurationExact(liveCurrentSec)}
                        </td>
                        <td className="is-mono">{formatDurationExact(liveTotalSec)}</td>
                        <td className="is-mono">{formatNumber(acc.loginCountInRange)}</td>
                        <td className="sv-analytics__path-cell" title={acc.currentPath || ''}>
                          {acc.currentPath || '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div className="sv-analytics__empty">
                {onlineOnly
                  ? 'Hiện chưa có tài khoản nào phù hợp đang online.'
                  : 'Chưa có dữ liệu phiên đăng nhập trong khoảng thời gian này.'}
              </div>
            )
          ) : sessions.length > 0 ? (
            <table className="sv-analytics__table">
              <thead>
                <tr>
                  <th>Tài khoản</th>
                  <th>Vai trò</th>
                  <th>Đăng nhập</th>
                  <th>Kết thúc / Cuối cùng</th>
                  <th>Thời gian online</th>
                  <th>Trạng thái</th>
                  <th>Trang cuối</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((sess) => {
                  const liveSec = sess.online ? sess.durationSeconds + tickOffsetSeconds : sess.durationSeconds;
                  return (
                    <tr key={sess.sessionId}>
                      <td>
                        <div className="sv-analytics__user-meta">
                          <strong>{sess.fullName}</strong>
                          <span>{sess.email}</span>
                        </div>
                      </td>
                      <td>
                        <span className="sv-analytics__role-tag">
                          {ROLE_LABELS[sess.primaryRole] ?? sess.primaryRole}
                        </span>
                      </td>
                      <td className="is-mono">{formatDateTime(sess.loginAt)}</td>
                      <td className="is-mono">
                        {sess.online ? 'Đang hoạt động' : formatDateTime(sess.logoutAt ?? sess.lastHeartbeatAt)}
                      </td>
                      <td className={`is-mono ${sess.online ? 'is-accent' : ''}`}>
                        {formatDurationExact(liveSec)}
                      </td>
                      <td>
                        <span className={`sv-analytics__status-pill ${sess.online ? 'is-online' : 'is-offline'}`}>
                          <i />
                          {ENDED_REASON_LABELS[sess.endedReason] ?? sess.endedReason}
                        </span>
                      </td>
                      <td className="sv-analytics__path-cell" title={sess.currentPath || ''}>
                        {sess.currentPath || '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="sv-analytics__empty">Chưa có lịch sử phiên trong khoảng thời gian này.</div>
          )}
        </div>

        {/* Server-Side Pagination Footer */}
        <div className="sv-analytics__pagination">
          <div className="sv-analytics__page-info">
            {totalElements > 0
              ? `Hiển thị ${formatNumber(showingFrom)}–${formatNumber(showingTo)} / ${formatNumber(totalElements)} ${
                  presenceTab === 'accounts' ? 'tài khoản' : 'phiên'
                }`
              : '0 kết quả'}
          </div>

          <div className="sv-analytics__page-controls">
            <label className="sv-analytics__page-size">
              <span>Hiển thị</span>
              <select
                value={pageSize}
                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                aria-label="Số dòng mỗi trang"
              >
                {PAGE_SIZE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <div className="sv-analytics__page-buttons">
              <button
                type="button"
                disabled={page <= 0 || presenceLoading}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                aria-label="Trang trước"
              >
                <ChevronLeft size={15} />
              </button>
              <span className="sv-analytics__page-num">
                Trang {totalPages > 0 ? page + 1 : 0} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page + 1 >= totalPages || presenceLoading}
                onClick={() => setPage((p) => p + 1)}
                aria-label="Trang sau"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Analytics Board */}
      <section className="sv-analytics__main-grid">
        {/* Revenue Chart */}
        <article className="sv-analytics__card">
          <div className="sv-analytics__card-header">
            <div className="sv-analytics__card-title">
              <h2>Doanh thu theo thời gian</h2>
              <span className="sv-analytics__muted">
                TB/giao dịch: {formatCurrency(overview?.averageTransactionValue ?? 0)}
              </span>
            </div>

            <div className="sv-analytics__chart-controls">
              <div className="sv-analytics__segmented">
                {(
                  [
                    ['daily', 'Ngày'],
                    ['weekly', 'Tuần'],
                    ['monthly', 'Tháng'],
                    ['yearly', 'Năm'],
                  ] as [RevenueGroupBy, string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    className={groupBy === key ? 'is-active' : ''}
                    onClick={() => setGroupBy(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="sv-analytics__segmented">
                <button
                  type="button"
                  className={chartType === 'bar' ? 'is-active' : ''}
                  onClick={() => setChartType('bar')}
                  title="Biểu đồ cột"
                >
                  <BarChart3 size={14} />
                </button>
                <button
                  type="button"
                  className={chartType === 'area' ? 'is-active' : ''}
                  onClick={() => setChartType('area')}
                  title="Biểu đồ đường"
                >
                  <LineChart size={14} />
                </button>
              </div>
            </div>
          </div>

          <div className="sv-analytics__chart-box">
            {(overview?.revenueSeries?.length ?? 0) > 0 ? (
              <ResponsiveContainer width="100%" height={270}>
                {chartType === 'bar' ? (
                  <BarChart data={overview!.revenueSeries} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke="rgba(56, 189, 248, 0.12)" vertical={false} />
                    <XAxis dataKey="label" stroke="#7dd3fc" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis
                      stroke="#7dd3fc"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => (v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : `${Math.round(v / 1000)}K`)}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(56, 189, 248, 0.08)' }}
                      content={({ active, payload }) =>
                        active && payload?.length ? (
                          <div className="sv-analytics__tooltip">
                            <strong>{payload[0].payload.fullLabel}</strong>
                            <span>{formatCurrency(payload[0].payload.revenue)}</span>
                            <small>{formatNumber(payload[0].payload.transactions)} giao dịch</small>
                          </div>
                        ) : null
                      }
                    />
                    <Bar dataKey="revenue" fill="#38bdf8" radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false} />
                  </BarChart>
                ) : (
                  <AreaChart data={overview!.revenueSeries} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke="rgba(56, 189, 248, 0.12)" vertical={false} />
                    <XAxis dataKey="label" stroke="#7dd3fc" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis
                      stroke="#7dd3fc"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => (v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : `${Math.round(v / 1000)}K`)}
                    />
                    <Tooltip
                      content={({ active, payload }) =>
                        active && payload?.length ? (
                          <div className="sv-analytics__tooltip">
                            <strong>{payload[0].payload.fullLabel}</strong>
                            <span>{formatCurrency(payload[0].payload.revenue)}</span>
                            <small>{formatNumber(payload[0].payload.transactions)} giao dịch</small>
                          </div>
                        ) : null
                      }
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#38bdf8"
                      strokeWidth={2}
                      fill="rgba(56, 189, 248, 0.16)"
                      isAnimationActive={false}
                    />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            ) : (
              <div className="sv-analytics__empty">Không có giao dịch hoàn tất trong khoảng thời gian đã chọn.</div>
            )}
          </div>
        </article>

        {/* Compact Tabbed Operational Breakdown */}
        <article className="sv-analytics__card">
          <div className="sv-analytics__card-header">
            <h2>Chi tiết vận hành</h2>
            <div className="sv-analytics__segmented">
              <button
                type="button"
                className={breakdownTab === 'queue' ? 'is-active' : ''}
                onClick={() => setBreakdownTab('queue')}
              >
                Cần duyệt
              </button>
              <button
                type="button"
                className={breakdownTab === 'roles' ? 'is-active' : ''}
                onClick={() => setBreakdownTab('roles')}
              >
                Vai trò
              </button>
              <button
                type="button"
                className={breakdownTab === 'transactions' ? 'is-active' : ''}
                onClick={() => setBreakdownTab('transactions')}
              >
                Giao dịch
              </button>
              <button
                type="button"
                className={breakdownTab === 'tickets' ? 'is-active' : ''}
                onClick={() => setBreakdownTab('tickets')}
              >
                Ticket
              </button>
            </div>
          </div>

          {breakdownTab === 'queue' && (
            <div className="sv-analytics__queue-list">
              <button
                type="button"
                className="sv-analytics__queue-item"
                onClick={() => navigate('/admin?tab=jobs&subTab=approve')}
              >
                <div>
                  <span>Tin tuyển dụng chờ duyệt</span>
                  <small>Phát sinh trong kỳ: {formatNumber(overview?.newJobsInRange ?? 0)}</small>
                </div>
                <div className="sv-analytics__queue-right">
                  <strong>{formatNumber(overview?.pendingJobsQueue ?? 0)}</strong>
                  <ArrowRight size={15} />
                </div>
              </button>

              <button
                type="button"
                className="sv-analytics__queue-item"
                onClick={() => navigate('/admin?tab=courses&status=PENDING')}
              >
                <div>
                  <span>Khóa học chờ duyệt</span>
                  <small>Phát sinh trong kỳ: {formatNumber(overview?.newCoursesInRange ?? 0)}</small>
                </div>
                <div className="sv-analytics__queue-right">
                  <strong>{formatNumber(overview?.pendingCoursesQueue ?? 0)}</strong>
                  <ArrowRight size={15} />
                </div>
              </button>

              <button
                type="button"
                className="sv-analytics__queue-item"
                onClick={() => navigate('/admin?tab=support&status=PENDING')}
              >
                <div>
                  <span>Support ticket chưa xử lý</span>
                  <small>Tỷ lệ giải quyết kỳ này: {formatPercent(overview?.ticketResolutionRate ?? 0)}</small>
                </div>
                <div className="sv-analytics__queue-right">
                  <strong>{formatNumber(overview?.pendingTicketsQueue ?? 0)}</strong>
                  <ArrowRight size={15} />
                </div>
              </button>
            </div>
          )}

          {breakdownTab === 'roles' && (
            <div className="sv-analytics__bars">
              {(overview?.userRoleDistribution ?? []).map((item) => {
                const total = Math.max(overview?.newUsersInRange ?? 0, 1);
                const pct = Math.min(100, (item.value / total) * 100);
                return (
                  <div className="sv-analytics__bar-row" key={item.key}>
                    <div className="sv-analytics__bar-meta">
                      <span>{item.label}</span>
                      <strong>
                        {formatNumber(item.value)} <small>({formatPercent(pct)})</small>
                      </strong>
                    </div>
                    <div className="sv-analytics__bar-track">
                      <div className="sv-analytics__bar-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {breakdownTab === 'transactions' && (
            <div className="sv-analytics__bars">
              {(overview?.transactionStatusDistribution ?? []).map((item) => {
                const total = Math.max(overview?.totalTransactions ?? 0, 1);
                const pct = Math.min(100, (item.value / total) * 100);
                const toneClass =
                  item.key === 'COMPLETED'
                    ? 'is-success'
                    : item.key === 'PROCESSING'
                      ? 'is-warning'
                      : 'is-danger';
                return (
                  <div className="sv-analytics__bar-row" key={item.key}>
                    <div className="sv-analytics__bar-meta">
                      <span>{item.label}</span>
                      <strong>
                        {formatNumber(item.value)} <small>({formatPercent(pct)})</small>
                      </strong>
                    </div>
                    <div className="sv-analytics__bar-track">
                      <div className={`sv-analytics__bar-fill ${toneClass}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {breakdownTab === 'tickets' && (
            <div className="sv-analytics__bars">
              {(overview?.ticketStatusDistribution ?? []).map((item) => {
                const total = Math.max(overview?.totalTicketsInRange ?? 0, 1);
                const pct = Math.min(100, (item.value / total) * 100);
                const toneClass =
                  item.key === 'RESOLVED' ? 'is-success' : item.key === 'PENDING' ? 'is-warning' : '';
                return (
                  <div className="sv-analytics__bar-row" key={item.key}>
                    <div className="sv-analytics__bar-meta">
                      <span>{item.label}</span>
                      <strong>
                        {formatNumber(item.value)} <small>({formatPercent(pct)})</small>
                      </strong>
                    </div>
                    <div className="sv-analytics__bar-track">
                      <div className={`sv-analytics__bar-fill ${toneClass}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </article>
      </section>
    </div>
  );
};

export default AnalyticsTab;
