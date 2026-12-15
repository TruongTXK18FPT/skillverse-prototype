const GATE_TOKEN_KEY = "adminGateToken";
const GATE_EXPIRY_KEY = "adminGateExpiresAt";
const LEGACY_VERIFIED_KEY = "adminKeyVerified";
const LEGACY_EXPIRY_KEY = "adminKeyVerifiedExpiry";

export const setAdminGateSession = (token: string, expiresAtMs: number): void => {
  try {
    sessionStorage.setItem(GATE_TOKEN_KEY, token);
    sessionStorage.setItem(GATE_EXPIRY_KEY, String(expiresAtMs));
    // Clean up legacy boolean flags
    sessionStorage.removeItem(LEGACY_VERIFIED_KEY);
    sessionStorage.removeItem(LEGACY_EXPIRY_KEY);
  } catch {
    // Ignore storage errors (private mode, etc.)
  }
};

export const getAdminGateExpiry = (): number | null => {
  try {
    const raw = sessionStorage.getItem(GATE_EXPIRY_KEY);
    if (!raw) return null;
    const parsed = parseInt(raw, 10);
    return Number.isFinite(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

export const getAdminGateToken = (): string | null => {
  try {
    const token = sessionStorage.getItem(GATE_TOKEN_KEY);
    const expiry = getAdminGateExpiry();
    if (!token || !expiry || expiry <= Date.now()) {
      clearAdminGateSession();
      return null;
    }
    return token;
  } catch {
    return null;
  }
};

export const hasValidAdminGateSession = (): boolean => {
  return Boolean(getAdminGateToken());
};

export const clearAdminGateSession = (): void => {
  try {
    sessionStorage.removeItem(GATE_TOKEN_KEY);
    sessionStorage.removeItem(GATE_EXPIRY_KEY);
    sessionStorage.removeItem(LEGACY_VERIFIED_KEY);
    sessionStorage.removeItem(LEGACY_EXPIRY_KEY);
  } catch {
    // Ignore storage errors
  }
};
