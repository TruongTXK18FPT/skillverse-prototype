import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import adminAnalyticsService from '../services/adminAnalyticsService';

const HEARTBEAT_INTERVAL_MS = 30_000;
const ROUTE_PING_MIN_GAP_MS = 10_000;

/**
 * Lightweight global presence heartbeat for authenticated users.
 * Reports active online time and current route accurately to the backend.
 */
export function usePresenceHeartbeat(): void {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  const pathRef = useRef<string>(location.pathname);
  const lastPingRef = useRef<number>(0);

  pathRef.current = location.pathname;

  // Periodic heartbeat while authenticated & tab is visible
  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      return;
    }

    const ping = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        return;
      }
      lastPingRef.current = Date.now();
      adminAnalyticsService.sendPresenceHeartbeat(pathRef.current).catch(() => {
        // Silent failure: never disrupt user navigation
      });
    };

    ping();

    const intervalId = window.setInterval(ping, HEARTBEAT_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        ping();
      }
    };

    const handlePageHide = () => {
      adminAnalyticsService.sendPresenceOfflineBeacon();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, [isAuthenticated, user?.id]);

  // Update current path on navigation (throttled)
  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      return;
    }
    const now = Date.now();
    if (now - lastPingRef.current >= ROUTE_PING_MIN_GAP_MS) {
      lastPingRef.current = now;
      adminAnalyticsService.sendPresenceHeartbeat(location.pathname).catch(() => {
        // Silent failure
      });
    }
  }, [isAuthenticated, user?.id, location.pathname]);
}
