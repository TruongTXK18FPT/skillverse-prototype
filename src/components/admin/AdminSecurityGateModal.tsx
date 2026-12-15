import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import { Lock, X, ShieldAlert, Key } from 'lucide-react';
import axiosInstance from '../../services/axiosInstance';
import './AdminSecurityGateModal.css';

interface AdminSecurityGateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  title?: string;
  description?: string;
  /**
   * Which server-side secret to verify against.
   * Secrets are NEVER shipped in the frontend bundle; verification happens on the backend.
   * - 'security-key' -> POST /admin/security/verify-key
   * - 'gift-secret'  -> POST /admin/security/verify-gift-secret
   */
  verifyMode?: 'security-key' | 'gift-secret';
}

const AdminSecurityGateModal: React.FC<AdminSecurityGateModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  title = "Xác thực bảo mật",
  description = "Vui lòng nhập mã bảo mật Admin để tiếp tục hành động này.",
  verifyMode = 'security-key'
}) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setLoading(true);

    try {
      const { data } = verifyMode === 'gift-secret'
        ? await axiosInstance.post('/admin/security/verify-gift-secret', { secret: password })
        : await axiosInstance.post('/admin/security/verify-key', { securityKey: password });

      if (data?.verified === true) {
        setPassword('');
        onSuccess();
      } else {
        const remainText = typeof data?.attemptsRemaining === 'number'
          ? ` (Còn ${data.attemptsRemaining} lần thử)`
          : '';
        setError((data?.message || 'Mã bảo mật không chính xác!') + remainText);
      }
    } catch (err: unknown) {
      const response = (err as { response?: { status?: number; data?: { message?: string } } }).response;
      if (response?.status === 429) {
        setError(response.data?.message || 'Thử sai quá nhiều lần. Vui lòng thử lại sau.');
      } else if (response?.status === 503) {
        setError('Khóa bảo mật chưa được cấu hình trên máy chủ.');
      } else {
        setError('Không thể xác thực lúc này. Vui lòng thử lại.');
      }
    } finally {
      setLoading(false);
    }
  };

  return ReactDOM.createPortal(
    <div className="admin-security-modal-overlay" onClick={onClose}>
      <div className="admin-security-modal" onClick={(e) => e.stopPropagation()}>
        <div className="admin-security-header">
          <h3>
            <ShieldAlert size={24} />
            {title}
          </h3>
          <button className="admin-close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className="admin-security-body">
          <p style={{ color: '#cbd5e1', marginBottom: '1.5rem', lineHeight: '1.5' }}>
            {description}
          </p>

          <form onSubmit={handleSubmit}>
            <div className="admin-security-form-group">
              <label>Mã bảo mật (Security Key)</label>
              <div className="admin-security-input-wrapper">
                <Lock className="admin-security-icon" size={18} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  placeholder="••••••••"
                  autoFocus
                />
              </div>
              {error && (
                <div className="admin-security-error">
                  <ShieldAlert size={14} />
                  {error}
                </div>
              )}
            </div>

            <div className="admin-security-footer">
              <button 
                type="button" 
                className="admin-security-btn cancel" 
                onClick={onClose}
              >
                Hủy bỏ
              </button>
              <button 
                type="submit" 
                className="admin-security-btn verify"
                disabled={loading || !password}
              >
                <Key size={18} />
                {loading ? 'Đang xác thực...' : 'Xác thực'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  , document.body);
};

export default AdminSecurityGateModal;
