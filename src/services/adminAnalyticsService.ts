import axiosInstance from './axiosInstance';
import { getAccessToken } from '../utils/authStorage';

export interface AnalyticsDistributionItem {
  key: string;
  label: string;
  value: number;
}

export interface AnalyticsRevenuePoint {
  key: string;
  label: string;
  fullLabel: string;
  revenue: number;
  transactions: number;
}

export interface AdminAnalyticsOverviewResponse {
  startDate: string;
  endDate: string;
  groupBy: 'daily' | 'weekly' | 'monthly' | 'yearly';

  totalUsersAllTime: number;
  totalActiveAccountsAllTime: number;
  newUsersInRange: number;
  activeUsersInRange: number;
  activityRate: number;
  onlineUsersNow: number;
  totalLoginsInRange: number;
  totalOnlineSecondsInRange: number;
  averageSessionSeconds: number;

  totalRevenue: number;
  totalTransactions: number;
  completedTransactions: number;
  processingTransactions: number;
  failedTransactions: number;
  transactionSuccessRate: number;
  averageTransactionValue: number;

  totalRoadmapsInRange: number;
  completedRoadmapsInRange: number;
  inProgressRoadmapsInRange: number;
  roadmapCompletionRate: number;
  averageRoadmapProgress: number;

  newCoursesInRange: number;
  newJobsInRange: number;
  totalTicketsInRange: number;
  openTicketsInRange: number;
  resolvedTicketsInRange: number;
  ticketResolutionRate: number;

  pendingJobsQueue: number;
  pendingCoursesQueue: number;
  pendingTicketsQueue: number;

  userRoleDistribution: AnalyticsDistributionItem[];
  transactionStatusDistribution: AnalyticsDistributionItem[];
  ticketStatusDistribution: AnalyticsDistributionItem[];
  revenueSeries: AnalyticsRevenuePoint[];
}

export interface AccountPresenceItem {
  userId: number;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  primaryRole: string;
  online: boolean;
  currentPath: string | null;
  currentLoginAt: string | null;
  lastHeartbeatAt: string | null;
  lastLogoutAt: string | null;
  currentSessionSeconds: number;
  totalOnlineSecondsInRange: number;
  loginCountInRange: number;
}

export interface SessionLogItem {
  sessionId: number;
  userId: number;
  fullName: string;
  email: string;
  primaryRole: string;
  online: boolean;
  loginAt: string | null;
  lastHeartbeatAt: string | null;
  logoutAt: string | null;
  durationSeconds: number;
  endedReason: string;
  currentPath: string | null;
}

export interface AdminPresenceResponse {
  serverTime: string;
  view: 'accounts' | 'sessions';
  onlineNowCount: number;
  onlineByRole: Record<string, number>;
  activeUsersInRangeCount: number;
  totalLoginsInRange: number;
  totalOnlineSecondsInRange: number;
  averageSessionSeconds: number;
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  accounts: AccountPresenceItem[];
  sessions: SessionLogItem[];
}

const adminAnalyticsService = {
  async getOverview(params: {
    startDate: string;
    endDate: string;
    groupBy: 'daily' | 'weekly' | 'monthly' | 'yearly';
  }): Promise<AdminAnalyticsOverviewResponse> {
    const response = await axiosInstance.get<AdminAnalyticsOverviewResponse>(
      '/api/admin/analytics/overview',
      { params }
    );
    return response.data;
  },

  async getPresence(params: {
    startDate: string;
    endDate: string;
    view: 'accounts' | 'sessions';
    onlineOnly?: boolean;
    role?: string;
    search?: string;
    page?: number;
    size?: number;
  }): Promise<AdminPresenceResponse> {
    const response = await axiosInstance.get<AdminPresenceResponse>(
      '/api/admin/analytics/presence',
      { params }
    );
    return response.data;
  },

  async sendPresenceHeartbeat(currentPath: string): Promise<void> {
    await axiosInstance.post('/api/presence/heartbeat', { currentPath });
  },

  sendPresenceOfflineBeacon(): void {
    const token = getAccessToken();
    const base = axiosInstance.defaults.baseURL || '/api';
    if (!token) return;
    try {
      fetch(`${base.replace(/\/+$/, '')}/presence/offline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: '{}',
        keepalive: true,
      }).catch(() => {
        // Ignore network errors on unload
      });
    } catch {
      // Ignore
    }
  },
};

export default adminAnalyticsService;
