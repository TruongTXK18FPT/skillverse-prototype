import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Clock,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  XCircle,
} from 'lucide-react';
import MeowlKuruLoader from '../../components/kuru-loader/MeowlKuruLoader';
import OtpSixBoxes from '../../components/admin/OtpSixBoxes';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../hooks/useToast';
import Toast from '../../components/shared/Toast';
import axiosInstance from '../../services/axiosInstance';
import {
  clearAdminGateSession,
  hasValidAdminGateSession,
  setAdminGateSession,
} from '../../utils/adminGateStorage';
import portalBg from '../../assets/background/admin-security-portal.png';
import './admin-security-page.css';

interface SecurityStatus {
  gateVerified: boolean;
  gateExpiresAt: number | null;
  totpEnabled: boolean;
  serverTimeEpochMs: number;
  locked: boolean;
  retryAfterSeconds: number;
  maxAttempts: number;
  attemptsRemaining: number;
}

interface TotpSetupPayload {
  otpauthUri: string;
  manualKey: string;
  issuer: string;
  account: string;
}

type UnlockMode = 'security-key' | 'authenticator';

const ADMIN_ROLES = [
  'ADMIN',
  'USER_ADMIN',
  'CONTENT_ADMIN',
  'COMMUNITY_ADMIN',
  'FINANCE_ADMIN',
  'PREMIUM_ADMIN',
  'AI_ADMIN',
  'SUPPORT_ADMIN',
  'SYSTEM_ADMIN',
];

const formatManualKey = (key?: string | null): string =>
  key ? key.replace(/(.{4})/g, '$1 ').trim() : '';

const AdminSecurityPage = () => {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const { toast, isVisible, hideToast, showError, showSuccess } = useToast();

  const [statusLoading, setStatusLoading] = useState(true);
  const [status, setStatus] = useState<SecurityStatus | null>(null);
  const [clockSkewSec, setClockSkewSec] = useState<number>(0);

  const [unlockMode, setUnlockMode] = useState<UnlockMode>('security-key');
  const [keyInput, setKeyInput] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [countdownSec, setCountdownSec] = useState(0);

  // Inline 2FA setup state
  const [showTotpSetup, setShowTotpSetup] = useState(false);
  const [setupKeyInput, setSetupKeyInput] = useState('');
  const [totpSetupLoading, setTotpSetupLoading] = useState(false);
  const [totpSetupData, setTotpSetupData] = useState<TotpSetupPayload | null>(null);
  const [totpConfirmCode, setTotpConfirmCode] = useState('');
  const [totpConfirmLoading, setTotpConfirmLoading] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);

  const fetchSecurityStatus = useCallback(async () => {
    try {
      setStatusLoading(true);
      const { data } = await axiosInstance.get<SecurityStatus>('/admin/security/status');
      setStatus(data);

      if (typeof data.serverTimeEpochMs === 'number') {
        setClockSkewSec(Math.round((data.serverTimeEpochMs - Date.now()) / 1000));
      }

      setCountdownSec(data.locked && data.retryAfterSeconds > 0 ? data.retryAfterSeconds : 0);

      if (data.gateVerified && hasValidAdminGateSession()) {
        navigate('/admin', { replace: true });
      }
    } catch {
      // Non-fatal
    } finally {
      setStatusLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      navigate('/login', { replace: true });
      return;
    }
    const isAdmin = user.roles?.some((r) => ADMIN_ROLES.includes(r.toUpperCase()));
    if (!isAdmin) {
      navigate('/unauthorized', { replace: true });
      return;
    }
    fetchSecurityStatus();
  }, [user, loading, navigate, fetchSecurityStatus]);

  useEffect(() => {
    if (countdownSec <= 0) return;
    const id = setInterval(() => {
      setCountdownSec((prev) => {
        if (prev <= 1) {
          fetchSecurityStatus();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [countdownSec, fetchSecurityStatus]);

  const handleVerifyError = async (err: unknown) => {
    const response = (
      err as { response?: { status?: number; data?: { message?: string; retryAfterSeconds?: number } } }
    ).response;

    if (response?.status === 429) {
      setCountdownSec(response.data?.retryAfterSeconds ?? 900);
      showError('Tài khoản tạm khóa', response.data?.message || 'Thử sai quá nhiều lần.');
      await fetchSecurityStatus();
    } else if (response?.status === 503) {
      showError('Lỗi máy chủ', 'Khóa bảo mật Admin chưa được thiết lập.');
    } else {
      showError('Lỗi kết nối', 'Không thể xác thực lúc này.');
    }
  };

  const submitSecurityKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || countdownSec > 0 || !keyInput.trim()) return;

    setSubmitting(true);
    try {
      const { data } = await axiosInstance.post('/admin/security/verify-key', {
        securityKey: keyInput.trim(),
      });

      if (data?.verified === true && data?.gateToken && data?.expiresAt) {
        setAdminGateSession(data.gateToken, data.expiresAt);
        showSuccess('Mở khóa thành công', 'Chào mừng trở lại khu vực Admin.');
        navigate('/admin', { replace: true });
        return;
      }

      const remain = typeof data?.attemptsRemaining === 'number' ? ` (Còn ${data.attemptsRemaining} lần)` : '';
      showError('Sai mã bảo mật', (data?.message || 'Mã bảo mật không chính xác.') + remain);
      await fetchSecurityStatus();
    } catch (err: unknown) {
      await handleVerifyError(err);
    } finally {
      setSubmitting(false);
    }
  };

  const submitTotpCode = async (codeOverride?: string) => {
    const code = (codeOverride ?? totpCode).replace(/\D/g, '');
    if (submitting || countdownSec > 0 || code.length !== 6) return;

    setSubmitting(true);
    try {
      const { data } = await axiosInstance.post('/admin/security/verify-totp', { totpCode: code });

      if (data?.verified === true && data?.gateToken && data?.expiresAt) {
        setAdminGateSession(data.gateToken, data.expiresAt);
        showSuccess('Mở khóa thành công', 'Xác thực Authenticator hoàn tất.');
        navigate('/admin', { replace: true });
        return;
      }

      setTotpCode('');
      const remain = typeof data?.attemptsRemaining === 'number' ? ` (Còn ${data.attemptsRemaining} lần)` : '';
      showError('Mã không hợp lệ', (data?.message || 'Mã 6 số không chính xác.') + remain);
      await fetchSecurityStatus();
    } catch (err: unknown) {
      setTotpCode('');
      await handleVerifyError(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartTotpSetup = async () => {
    const effectiveKey = (setupKeyInput || keyInput).trim();
    if (!effectiveKey) {
      showError('Thiếu Security Key', 'Nhập Security Key để khởi tạo Authenticator.');
      return;
    }
    setTotpSetupLoading(true);
    try {
      const { data } = await axiosInstance.post<
        TotpSetupPayload & { verified?: boolean; message?: string; attemptsRemaining?: number }
      >('/admin/security/totp/setup', { securityKey: effectiveKey });

      if (!data?.manualKey) {
        const remain = typeof data?.attemptsRemaining === 'number' ? ` (Còn ${data.attemptsRemaining} lần)` : '';
        showError('Sai Security Key', (data?.message || 'Mã Security Key không chính xác.') + remain);
        await fetchSecurityStatus();
        return;
      }

      setTotpSetupData(data);
      setShowTotpSetup(true);
      setTotpConfirmCode('');
    } catch (err: unknown) {
      await handleVerifyError(err);
    } finally {
      setTotpSetupLoading(false);
    }
  };

  const handleConfirmTotp = async (codeOverride?: string) => {
    const code = (codeOverride ?? totpConfirmCode).replace(/\D/g, '');
    if (totpConfirmLoading || code.length !== 6) return;

    setTotpConfirmLoading(true);
    try {
      const { data } = await axiosInstance.post('/admin/security/totp/confirm', { totpCode: code });
      if (data?.verified === true && data?.gateToken && data?.expiresAt) {
        setAdminGateSession(data.gateToken, data.expiresAt);
        showSuccess('Đã bật Authenticator', 'Mở khóa khu vực Admin thành công.');
        navigate('/admin', { replace: true });
      } else {
        setTotpConfirmCode('');
        showError('Mã không khớp', data?.message || 'Mã 6 số không chính xác.');
      }
    } catch {
      showError('Lỗi xác nhận', 'Không thể kích hoạt Authenticator.');
    } finally {
      setTotpConfirmLoading(false);
    }
  };

  const handleCopyManualKey = async () => {
    if (!totpSetupData?.manualKey) return;
    try {
      await navigator.clipboard.writeText(totpSetupData.manualKey);
      setCopiedSecret(true);
      setTimeout(() => setCopiedSecret(false), 2000);
    } catch {
      // Ignore
    }
  };

  const handleLogout = async () => {
    clearAdminGateSession();
    await logout();
    navigate('/login', { replace: true });
  };

  if (loading || (statusLoading && !status)) {
    return (
      <div className="asv-loader-screen">
        <MeowlKuruLoader size="medium" text="Đang tải cổng bảo mật..." />
      </div>
    );
  }

  const maxAttempts = status?.maxAttempts ?? 3;
  const attemptsRemaining = status?.attemptsRemaining ?? maxAttempts;
  const failedCount = Math.max(0, maxAttempts - attemptsRemaining);
  const isLocked = countdownSec > 0;
  const primaryRole = user?.roles?.find((r) => ADMIN_ROLES.includes(r.toUpperCase())) || 'ADMIN';
  const hasClockDrift = Math.abs(clockSkewSec) > 30;

  return (
    <div
      className="asv-page"
      style={{ backgroundImage: `url(${portalBg})` }}
    >
      <div className="asv-backdrop" aria-hidden="true">
        <div className="asv-vignette" />
      </div>

      {/* Top-right floating navigation so top-left background logo remains unobstructed */}
      <div className="asv-floating-nav">
        <button type="button" className="asv-ghost-btn" onClick={() => navigate('/')}>
          <ArrowLeft size={16} />
          <span>Trang chủ</span>
        </button>
        <button type="button" className="asv-ghost-btn asv-ghost-btn--danger" onClick={handleLogout}>
          <LogOut size={16} />
          <span>Đăng xuất</span>
        </button>
      </div>

      <div className="asv-shell asv-shell--centered">
        {/* Commanding Frosted Glass Vault Card */}
        <section className="asv-card asv-card--primary">
          <div className="asv-vault-hero">
            <div className="asv-brand-icon">
              <ShieldCheck size={28} />
            </div>
            <div className="asv-vault-hero-text">
              <span className="asv-brand-kicker">SKILLVERSE SECURITY PORTAL</span>
              <h1 className="asv-brand-title">Cổng Xác Thực Quản Trị Viên</h1>
            </div>
            <span className={`asv-status-dot ${isLocked ? 'is-locked' : 'is-ready'}`}>
              {isLocked ? 'Tạm khóa' : 'Sẵn sàng'}
            </span>
          </div>

          <div className="asv-operator-bar">
            <div className="asv-operator-info">
              <div className="asv-avatar">{(user?.email?.[0] || 'A').toUpperCase()}</div>
              <div>
                <div className="asv-operator-email">{user?.email}</div>
                <div className="asv-operator-meta">
                  <span className="asv-role-badge">{primaryRole}</span>
                  <span className={`asv-mfa-badge ${status?.totpEnabled ? 'is-active' : ''}`}>
                    <Smartphone size={12} />
                    {status?.totpEnabled ? 'Authenticator: Đã bật' : 'Authenticator: Chưa bật'}
                  </span>
                </div>
              </div>
            </div>
            <div className="asv-security-pills">
              <div className="asv-pill">
                <Shield size={13} />
                <span>Backend Step-Up</span>
              </div>
              <div className="asv-pill">
                <Clock size={13} />
                <span>15 phút</span>
              </div>
            </div>
          </div>

          {hasClockDrift && (
            <div className="asv-warning-banner" role="status">
              <AlertTriangle size={17} />
              <div>
                <strong>Lệch giờ máy chủ ({Math.abs(clockSkewSec)}s)</strong>
                <p>Đồng bộ lại đồng hồ thiết bị nếu mã 6 số không khớp.</p>
              </div>
            </div>
          )}

          {isLocked && (
            <div className="asv-lock-banner" role="alert">
              <ShieldAlert size={19} />
              <div>
                <strong>Tạm khóa do sai {maxAttempts} lần</strong>
                <p>
                  Thử lại sau{' '}
                  <span className="asv-countdown">
                    {String(Math.floor(countdownSec / 60)).padStart(2, '0')}:
                    {String(countdownSec % 60).padStart(2, '0')}
                  </span>
                </p>
              </div>
            </div>
          )}

          {/* 2-Mode Switcher */}
          <div className="asv-mode-tabs" role="tablist" aria-label="Chế độ mở khóa">
            <button
              type="button"
              role="tab"
              aria-selected={unlockMode === 'security-key'}
              className={`asv-mode-tab ${unlockMode === 'security-key' ? 'is-active' : ''}`}
              onClick={() => {
                setUnlockMode('security-key');
                setShowTotpSetup(false);
              }}
            >
              <KeyRound size={15} />
              <span>Security Key</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={unlockMode === 'authenticator'}
              className={`asv-mode-tab ${unlockMode === 'authenticator' ? 'is-active' : ''}`}
              onClick={() => setUnlockMode('authenticator')}
            >
              <Smartphone size={15} />
              <span>Authenticator</span>
              {status?.totpEnabled && <span className="asv-tab-dot" />}
            </button>
          </div>

          {/* MODE 1: Security Key */}
          {unlockMode === 'security-key' && (
            <form className="asv-form" onSubmit={submitSecurityKey}>
              <div className="asv-field">
                <label className="asv-label" htmlFor="admin-security-key">
                  <Lock size={14} />
                  <span>Admin Security Key</span>
                </label>
                <div className={`asv-input-wrap ${isLocked ? 'is-disabled' : ''}`}>
                  <KeyRound size={17} className="asv-input-icon" />
                  <input
                    id="admin-security-key"
                    type={showCode ? 'text' : 'password'}
                    value={keyInput}
                    onChange={(e) => setKeyInput(e.target.value)}
                    placeholder="Nhập Security Key..."
                    className="asv-input"
                    disabled={isLocked || submitting}
                    autoComplete="off"
                    autoFocus
                  />
                  <button
                    type="button"
                    className="asv-icon-btn"
                    onClick={() => setShowCode((s) => !s)}
                    aria-label={showCode ? 'Ẩn' : 'Hiện'}
                  >
                    {showCode ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <div className="asv-attempts-row">
                <span className="asv-attempts-label">
                  Còn <strong>{attemptsRemaining}/{maxAttempts}</strong> lần thử
                </span>
                <div className="asv-attempt-dots" aria-hidden="true">
                  {Array.from({ length: maxAttempts }).map((_, idx) => (
                    <span key={idx} className={`asv-attempt-dot ${idx < failedCount ? 'is-used' : ''}`} />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="asv-primary-btn"
                disabled={submitting || isLocked || !keyInput.trim()}
              >
                <ShieldCheck size={18} />
                <span>{submitting ? 'Đang xác thực...' : 'Mở khóa Admin'}</span>
              </button>
            </form>
          )}

          {/* MODE 2: Authenticator 6-Box OTP */}
          {unlockMode === 'authenticator' && (
            <div className="asv-form">
              {status?.totpEnabled ? (
                <form
                  className="asv-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitTotpCode();
                  }}
                >
                  <OtpSixBoxes
                    value={totpCode}
                    onChange={setTotpCode}
                    disabled={isLocked || submitting}
                    autoFocus
                    showTimer
                    onComplete={(code) => submitTotpCode(code)}
                  />

                  <div className="asv-attempts-row">
                    <span className="asv-attempts-label">
                      Còn <strong>{attemptsRemaining}/{maxAttempts}</strong> lần thử
                    </span>
                    <div className="asv-attempt-dots" aria-hidden="true">
                      {Array.from({ length: maxAttempts }).map((_, idx) => (
                        <span key={idx} className={`asv-attempt-dot ${idx < failedCount ? 'is-used' : ''}`} />
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="asv-primary-btn"
                    disabled={submitting || isLocked || totpCode.length !== 6}
                  >
                    <ShieldCheck size={18} />
                    <span>{submitting ? 'Đang xác thực...' : 'Xác nhận 6 số'}</span>
                  </button>
                </form>
              ) : (
                <div className="asv-totp-empty-box">
                  {!showTotpSetup ? (
                    <div className="asv-inline-setup">
                      <span className="asv-label">
                        <Smartphone size={14} />
                        <span>Kích hoạt Google Authenticator</span>
                      </span>
                      <div className="asv-input-wrap">
                        <KeyRound size={16} className="asv-input-icon" />
                        <input
                          type="password"
                          value={setupKeyInput || keyInput}
                          onChange={(e) => setSetupKeyInput(e.target.value)}
                          placeholder="Nhập Security Key để tạo mã..."
                          className="asv-input"
                          disabled={isLocked || totpSetupLoading}
                        />
                      </div>
                      <button
                        type="button"
                        className="asv-secondary-btn"
                        onClick={handleStartTotpSetup}
                        disabled={totpSetupLoading || isLocked || !(setupKeyInput || keyInput).trim()}
                      >
                        <Smartphone size={16} />
                        <span>{totpSetupLoading ? 'Đang tạo...' : 'Tạo khóa Authenticator'}</span>
                      </button>
                    </div>
                  ) : (
                    totpSetupData && (
                      <div className="asv-totp-drawer">
                        <div className="asv-totp-drawer-head">
                          <h4>1. Thêm khóa vào Authenticator (Time-based)</h4>
                          <button
                            type="button"
                            className="asv-icon-btn"
                            onClick={() => setShowTotpSetup(false)}
                            aria-label="Đóng"
                          >
                            <XCircle size={17} />
                          </button>
                        </div>

                        <div className="asv-secret-box">
                          <code>{formatManualKey(totpSetupData.manualKey)}</code>
                          <button type="button" className="asv-copy-btn" onClick={handleCopyManualKey}>
                            {copiedSecret ? <Check size={14} /> : <Copy size={14} />}
                            <span>{copiedSecret ? 'Đã chép' : 'Chép'}</span>
                          </button>
                        </div>

                        <div className="asv-otp-header" style={{ margin: '14px 0 6px' }}>
                          <span className="asv-label">2. Nhập 6 số để kích hoạt</span>
                        </div>

                        <OtpSixBoxes
                          value={totpConfirmCode}
                          onChange={setTotpConfirmCode}
                          disabled={totpConfirmLoading}
                          showTimer
                          onComplete={(code) => handleConfirmTotp(code)}
                        />

                        <button
                          type="button"
                          className="asv-primary-btn"
                          style={{ marginTop: 14 }}
                          onClick={() => handleConfirmTotp()}
                          disabled={totpConfirmLoading || totpConfirmCode.length !== 6}
                        >
                          <ShieldCheck size={18} />
                          <span>{totpConfirmLoading ? 'Đang kích hoạt...' : 'Kích hoạt & Mở khóa'}</span>
                        </button>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {toast && (
        <Toast
          type={toast.type}
          title={toast.title}
          message={toast.message}
          isVisible={isVisible}
          onClose={hideToast}
          autoCloseDelay={toast.autoCloseDelay}
          showCountdown={toast.showCountdown}
          countdownText={toast.countdownText}
          actionButton={toast.actionButton}
        />
      )}
    </div>
  );
};

export default AdminSecurityPage;
