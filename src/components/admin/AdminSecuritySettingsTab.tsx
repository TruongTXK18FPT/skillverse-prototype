import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  RefreshCw,
  ShieldCheck,
  ShieldOff,
  Smartphone,
  Terminal,
  XCircle,
} from 'lucide-react';
import axiosInstance from '../../services/axiosInstance';
import { clearAdminGateSession, setAdminGateSession } from '../../utils/adminGateStorage';
import OtpSixBoxes from './OtpSixBoxes';
import './AdminSecuritySettingsTab.css';

interface AuditEntry {
  id: number;
  action: string;
  success: boolean;
  reason?: string | null;
  ipAddress?: string | null;
  createdAt: string;
}

interface AuditPageResponse {
  items: AuditEntry[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

interface SecurityStatus {
  totpEnabled: boolean;
  lastVerifiedAt: string | null;
}

interface TotpSetupPayload {
  otpauthUri: string;
  manualKey: string;
  issuer: string;
  account: string;
}

const AUDIT_PAGE_SIZE = 8;

const getPasswordStrength = (pw: string): { label: string; score: number } => {
  if (!pw) return { label: '', score: 0 };
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { label: 'Yếu', score: 1 };
  if (score === 2) return { label: 'Trung bình', score: 2 };
  if (score === 3) return { label: 'Mạnh', score: 3 };
  return { label: 'Rất mạnh', score: 4 };
};

const formatManualKey = (key?: string | null) =>
  key ? key.replace(/(.{4})/g, '$1 ').trim() : '';

const formatActionLabel = (action: string): string => {
  switch (action) {
    case 'VERIFY_KEY':
      return 'Mở khóa Key';
    case 'VERIFY_VAULT_KEY':
      return 'Mở khóa Vault Tab';
    case 'VERIFY_TOTP':
      return 'Mở khóa 2FA';
    case 'SETUP_TOTP':
      return 'Tạo khóa 2FA';
    case 'CONFIRM_TOTP':
      return 'Bật 2FA';
    case 'DISABLE_TOTP':
      return 'Tắt 2FA';
    case 'CHANGE_ADMIN_PASSWORD':
      return 'Đổi mật khẩu';
    case 'CHANGE_SECURITY_KEY':
      return 'Đổi Security Key';
    case 'LOCK_GATE':
      return 'Khóa phiên';
    case 'VERIFY_GIFT_SECRET':
      return 'Gift Secret';
    default:
      return action;
  }
};

const AdminSecuritySettingsTab: React.FC = () => {
  const navigate = useNavigate();

  // Tab-level Security Key Lock (must enter Admin Security Key to open this tab)
  const [tabUnlocked, setTabUnlocked] = useState(false);
  const [unlockKey, setUnlockKey] = useState('');
  const [showUnlockKey, setShowUnlockKey] = useState(false);
  const [unlockLoading, setUnlockLoading] = useState(false);
  const [unlockError, setUnlockError] = useState('');

  // Settings & Status state
  const [status, setStatus] = useState<SecurityStatus | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Paginated Audit Logs state (loaded on demand — never polled)
  const [auditPage, setAuditPage] = useState<AuditPageResponse | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [loadingLogs, setLoadingLogs] = useState(false);

  // Change account password
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  // TOTP 2FA setup
  const [totpSetup, setTotpSetup] = useState<TotpSetupPayload | null>(null);
  const [totpConfirmCode, setTotpConfirmCode] = useState('');
  const [totpLoading, setTotpLoading] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);

  const loadStatus = useCallback(async () => {
    try {
      setLoadingStatus(true);
      const { data } = await axiosInstance.get<SecurityStatus>('/admin/security/status');
      setStatus(data);
    } catch {
      setBanner({ type: 'error', text: 'Không thể tải trạng thái bảo mật.' });
    } finally {
      setLoadingStatus(false);
    }
  }, []);

  const loadAuditLogs = useCallback(async (pageIdx: number) => {
    try {
      setLoadingLogs(true);
      const { data } = await axiosInstance.get<AuditPageResponse>('/admin/security/audit-logs', {
        params: { page: pageIdx, size: AUDIT_PAGE_SIZE },
      });
      setAuditPage(data);
      setCurrentPage(data.page);
    } catch {
      setBanner({ type: 'error', text: 'Không thể tải nhật ký bảo mật.' });
    } finally {
      setLoadingLogs(false);
    }
  }, []);

  useEffect(() => {
    if (!tabUnlocked) return;
    loadStatus();
    loadAuditLogs(0);
  }, [tabUnlocked, loadStatus, loadAuditLogs]);

  const handleUnlockTab = async (e: React.FormEvent) => {
    e.preventDefault();
    if (unlockLoading || !unlockKey.trim()) return;
    setUnlockError('');
    setUnlockLoading(true);
    try {
      const { data } = await axiosInstance.post('/admin/security/verify-vault-key', {
        vaultKey: unlockKey.trim(),
      });
      if (data?.verified === true) {
        setUnlockKey('');
        setTabUnlocked(true);
      } else {
        const remain = typeof data?.attemptsRemaining === 'number' ? ` (Còn ${data.attemptsRemaining} lần)` : '';
        setUnlockError((data?.message || 'Admin Vault Key không chính xác.') + remain);
      }
    } catch (err: unknown) {
      const response = (err as { response?: { status?: number; data?: { message?: string } } }).response;
      if (response?.status === 503) {
        setUnlockError('Chưa cấu hình ADMIN_VAULT_KEY trong .env trên máy chủ.');
      } else {
        setUnlockError(response?.data?.message || 'Không thể xác thực lúc này.');
      }
    } finally {
      setUnlockLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingPw || newPassword.length < 8 || newPassword !== confirmPassword) return;
    setSavingPw(true);
    try {
      const { data } = await axiosInstance.post('/admin/security/change-password', {
        newPassword,
        confirmPassword,
      });
      setNewPassword('');
      setConfirmPassword('');
      setBanner({ type: 'success', text: data?.message || 'Đã đổi mật khẩu Admin.' });
      await loadAuditLogs(0);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message;
      setBanner({ type: 'error', text: msg || 'Đổi mật khẩu thất bại.' });
    } finally {
      setSavingPw(false);
    }
  };

  const handleInitTotp = async () => {
    setTotpLoading(true);
    try {
      const { data } = await axiosInstance.post<TotpSetupPayload & { message?: string }>(
        '/admin/security/totp/setup',
        {}
      );
      if (!data?.manualKey) {
        setBanner({ type: 'error', text: data?.message || 'Không thể khởi tạo 2FA.' });
        return;
      }
      setTotpSetup(data);
      setTotpConfirmCode('');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message;
      setBanner({ type: 'error', text: msg || 'Lỗi khởi tạo 2FA.' });
    } finally {
      setTotpLoading(false);
    }
  };

  const handleConfirmTotp = async (codeOverride?: string) => {
    const code = (codeOverride ?? totpConfirmCode).replace(/\D/g, '');
    if (totpLoading || code.length !== 6) return;
    setTotpLoading(true);
    try {
      const { data } = await axiosInstance.post('/admin/security/totp/confirm', { totpCode: code });
      if (data?.verified === true) {
        if (data.gateToken && data.expiresAt) {
          setAdminGateSession(data.gateToken, data.expiresAt);
        }
        setTotpSetup(null);
        setTotpConfirmCode('');
        setBanner({ type: 'success', text: 'Đã kích hoạt Authenticator 6 số.' });
        await loadStatus();
        await loadAuditLogs(0);
      } else {
        setTotpConfirmCode('');
        setBanner({ type: 'error', text: data?.message || 'Mã 6 số không khớp.' });
      }
    } catch {
      setBanner({ type: 'error', text: 'Lỗi xác nhận 2FA.' });
    } finally {
      setTotpLoading(false);
    }
  };

  const handleDisableTotp = async () => {
    setTotpLoading(true);
    try {
      const { data } = await axiosInstance.post('/admin/security/totp/disable', {});
      if (data?.disabled) {
        setBanner({ type: 'success', text: 'Đã tắt Authenticator.' });
        await loadStatus();
        await loadAuditLogs(0);
      } else {
        setBanner({ type: 'error', text: data?.message || 'Không thể tắt 2FA.' });
      }
    } catch {
      setBanner({ type: 'error', text: 'Lỗi khi tắt 2FA.' });
    } finally {
      setTotpLoading(false);
    }
  };

  const handleLockSession = async () => {
    try {
      await axiosInstance.post('/admin/security/lock');
    } catch {
      // Ignore
    }
    clearAdminGateSession();
    navigate('/admin-security', { replace: true });
  };

  const handleCopySecret = async () => {
    if (!totpSetup?.manualKey) return;
    try {
      await navigator.clipboard.writeText(totpSetup.manualKey);
      setCopiedSecret(true);
      setTimeout(() => setCopiedSecret(false), 2000);
    } catch {
      // Ignore
    }
  };

  // Locked Tab Gate — requires Admin Security Key before showing sensitive settings
  if (!tabUnlocked) {
    return (
      <div className="ast-lock-screen">
        <div className="ast-lock-card">
          <div className="ast-lock-emblem">
            <Lock size={24} />
          </div>
          <h2>Bảo Mật Admin</h2>
          <p className="ast-lock-hint">Nhập Admin Vault Key để mở mục này</p>

          <form className="ast-form" onSubmit={handleUnlockTab}>
            <div className="ast-input-wrap">
              <KeyRound size={17} style={{ color: '#22d3ee', flexShrink: 0 }} />
              <input
                type={showUnlockKey ? 'text' : 'password'}
                value={unlockKey}
                onChange={(e) => {
                  setUnlockKey(e.target.value);
                  setUnlockError('');
                }}
                placeholder="Admin Vault Key..."
                autoFocus
                autoComplete="off"
              />
              <button type="button" className="ast-eye-btn" onClick={() => setShowUnlockKey((s) => !s)}>
                {showUnlockKey ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            {unlockError && (
              <div className="ast-inline-err">
                <XCircle size={15} />
                <span>{unlockError}</span>
              </div>
            )}

            <button
              type="submit"
              className="ast-btn ast-btn--primary"
              disabled={unlockLoading || !unlockKey.trim()}
            >
              <ShieldCheck size={17} />
              <span>{unlockLoading ? 'Đang xác thực...' : 'Mở khóa cài đặt'}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const pwStrength = getPasswordStrength(newPassword);

  return (
    <div className="ast-root">
      <div className="ast-header">
        <div className="ast-header-left">
          <div className="ast-header-icon">
            <ShieldCheck size={21} />
          </div>
          <div>
            <span className="ast-kicker">ADMIN VAULT</span>
            <h1 className="ast-title">Bảo Mật Tài Khoản Admin</h1>
          </div>
        </div>

        <div className="ast-header-actions">
          <button
            type="button"
            className="ast-btn ast-btn--ghost"
            onClick={() => {
              loadStatus();
              loadAuditLogs(currentPage);
            }}
            disabled={loadingStatus || loadingLogs}
          >
            <RefreshCw size={15} className={loadingStatus || loadingLogs ? 'ast-spin' : ''} />
            <span>Làm mới</span>
          </button>
          <button type="button" className="ast-btn ast-btn--danger" onClick={handleLockSession}>
            <Lock size={15} />
            <span>Khóa phiên</span>
          </button>
        </div>
      </div>

      {banner && (
        <div className={`ast-banner ast-banner--${banner.type}`} role="status">
          {banner.type === 'success' ? <CheckCircle2 size={17} /> : <XCircle size={17} />}
          <span>{banner.text}</span>
        </div>
      )}

      <div className="ast-grid">
        {/* Card 1: Change Account Password (Concise) */}
        <section className="ast-card">
          <div className="ast-card-head">
            <div className="ast-card-icon ast-card-icon--cyan">
              <Lock size={18} />
            </div>
            <div className="ast-title-row">
              <h2>Đổi Mật Khẩu</h2>
              <span className="ast-badge is-db">Database</span>
            </div>
          </div>

          <form className="ast-form" onSubmit={handleChangePassword}>
            <div className="ast-field">
              <label>Mật khẩu mới</label>
              <div className="ast-input-wrap">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Tối thiểu 8 ký tự"
                  autoComplete="new-password"
                />
                <button type="button" className="ast-eye-btn" onClick={() => setShowPw((s) => !s)}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {newPassword && (
                <div className="ast-strength">
                  <div className="ast-strength-bars">
                    {[1, 2, 3, 4].map((lvl) => (
                      <span
                        key={lvl}
                        className={`ast-strength-bar ${pwStrength.score >= lvl ? `lvl-${pwStrength.score}` : ''}`}
                      />
                    ))}
                  </div>
                  <span className="ast-strength-label">{pwStrength.label}</span>
                </div>
              )}
            </div>

            <div className="ast-field">
              <label>Xác nhận mật khẩu</label>
              <div className="ast-input-wrap">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Nhập lại mật khẩu"
                  autoComplete="new-password"
                />
              </div>
            </div>

            <button
              type="submit"
              className="ast-btn ast-btn--primary"
              disabled={savingPw || newPassword.length < 8 || newPassword !== confirmPassword}
            >
              <ShieldCheck size={16} />
              <span>{savingPw ? 'Đang lưu...' : 'Lưu mật khẩu'}</span>
            </button>
          </form>
        </section>

        {/* Card 2: Authenticator 6-Box TOTP */}
        <section className="ast-card">
          <div className="ast-card-head">
            <div className="ast-card-icon ast-card-icon--indigo">
              <Smartphone size={18} />
            </div>
            <div className="ast-title-row">
              <h2>Authenticator 6 Số</h2>
              <span className={`ast-badge ${status?.totpEnabled ? 'is-db' : 'is-env'}`}>
                {status?.totpEnabled ? 'Đang bật' : 'Chưa bật'}
              </span>
            </div>
          </div>

          {status?.totpEnabled ? (
            <div className="ast-totp-active-row">
              <div className="ast-totp-active-info">
                <CheckCircle2 size={17} />
                <span>Đã liên kết Google Authenticator / Authy.</span>
              </div>
              <button
                type="button"
                className="ast-btn ast-btn--danger"
                onClick={handleDisableTotp}
                disabled={totpLoading}
              >
                <ShieldOff size={15} />
                <span>{totpLoading ? 'Đang tắt...' : 'Tắt 2FA'}</span>
              </button>
            </div>
          ) : !totpSetup ? (
            <button
              type="button"
              className="ast-btn ast-btn--secondary"
              onClick={handleInitTotp}
              disabled={totpLoading}
            >
              <Smartphone size={16} />
              <span>{totpLoading ? 'Đang tạo...' : 'Thiết lập Authenticator'}</span>
            </button>
          ) : (
            <div className="ast-totp-setup-box">
              <div className="ast-secret-row">
                <code>{formatManualKey(totpSetup.manualKey)}</code>
                <button type="button" className="ast-copy-btn" onClick={handleCopySecret}>
                  {copiedSecret ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copiedSecret ? 'Đã chép' : 'Sao chép'}</span>
                </button>
              </div>

              <div style={{ marginTop: 18 }}>
                <OtpSixBoxes
                  value={totpConfirmCode}
                  onChange={setTotpConfirmCode}
                  disabled={totpLoading}
                  showTimer
                  onComplete={(code) => handleConfirmTotp(code)}
                />
              </div>

              <div className="ast-totp-setup-actions">
                <button
                  type="button"
                  className="ast-btn ast-btn--primary"
                  onClick={() => handleConfirmTotp()}
                  disabled={totpLoading || totpConfirmCode.length !== 6}
                >
                  <ShieldCheck size={16} />
                  <span>{totpLoading ? 'Đang bật...' : 'Kích hoạt'}</span>
                </button>
                <button type="button" className="ast-btn ast-btn--ghost" onClick={() => setTotpSetup(null)}>
                  Hủy
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Card 4: Paginated Server Audit Log (On-Demand, DB-Optimized) */}
        <section className="ast-card ast-card--wide">
          <div className="ast-audit-top">
            <div className="ast-card-head">
              <div className="ast-card-icon ast-card-icon--cyan">
                <Terminal size={18} />
              </div>
              <div className="ast-title-row">
                <h2>Nhật Ký Bảo Mật</h2>
                {auditPage && (
                  <span className="ast-badge is-env">{auditPage.totalElements} bản ghi</span>
                )}
              </div>
            </div>

            {auditPage && auditPage.totalPages > 1 && (
              <div className="ast-pagination">
                <button
                  type="button"
                  className="ast-page-btn"
                  disabled={!auditPage.hasPrevious || loadingLogs}
                  onClick={() => loadAuditLogs(currentPage - 1)}
                  aria-label="Trang trước"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="ast-page-info">
                  {auditPage.page + 1} / {auditPage.totalPages}
                </span>
                <button
                  type="button"
                  className="ast-page-btn"
                  disabled={!auditPage.hasNext || loadingLogs}
                  onClick={() => loadAuditLogs(currentPage + 1)}
                  aria-label="Trang sau"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>

          <div className="ast-audit-table">
            {loadingLogs && !auditPage ? (
              <div className="ast-audit-empty">Đang tải...</div>
            ) : auditPage && auditPage.items.length > 0 ? (
              auditPage.items.map((log) => (
                <div key={log.id} className="ast-audit-row">
                  <span className={`ast-audit-dot ${log.success ? 'is-ok' : 'is-fail'}`} />
                  <span className="ast-audit-action">{formatActionLabel(log.action)}</span>
                  <span className="ast-audit-reason">{log.reason || '—'}</span>
                  <span className="ast-audit-ip">{log.ipAddress || 'N/A'}</span>
                  <span className="ast-audit-time">
                    {new Date(log.createdAt).toLocaleString('vi-VN')}
                  </span>
                </div>
              ))
            ) : (
              <div className="ast-audit-empty">Chưa có nhật ký.</div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminSecuritySettingsTab;
