import React, { useEffect, useRef, useState } from 'react';
import './OtpSixBoxes.css';

interface OtpSixBoxesProps {
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
  autoFocus?: boolean;
  showTimer?: boolean;
  onComplete?: (code: string) => void;
}

const getSecondsRemainingInTotpWindow = (): number => {
  const sec = Math.floor(Date.now() / 1000) % 30;
  return 30 - sec;
};

/**
 * 6 distinct vault-tile OTP inputs with pop animation, active glow, paste support,
 * and a live 30-second TOTP countdown ring.
 */
const OtpSixBoxes: React.FC<OtpSixBoxesProps> = ({
  value,
  onChange,
  disabled = false,
  autoFocus = false,
  showTimer = true,
  onComplete,
}) => {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [secondsLeft, setSecondsLeft] = useState<number>(getSecondsRemainingInTotpWindow);

  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '');

  useEffect(() => {
    if (!showTimer) return;
    const tick = () => setSecondsLeft(getSecondsRemainingInTotpWindow());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [showTimer]);

  const updateAt = (index: number, char: string) => {
    const clean = char.replace(/\D/g, '');
    if (!clean) {
      const next = digits.slice();
      next[index] = '';
      onChange(next.join(''));
      return;
    }

    if (clean.length > 1) {
      const merged = clean.slice(0, 6);
      onChange(merged);
      const focusIdx = Math.min(5, merged.length - 1);
      inputRefs.current[focusIdx]?.focus();
      if (merged.length === 6 && onComplete) {
        onComplete(merged);
      }
      return;
    }

    const next = digits.slice();
    next[index] = clean;
    const joined = next.join('');
    onChange(joined);

    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    } else if (joined.length === 6 && onComplete) {
      onComplete(joined);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (digits[index]) {
        const next = digits.slice();
        next[index] = '';
        onChange(next.join(''));
      } else if (index > 0) {
        inputRefs.current[index - 1]?.focus();
        const next = digits.slice();
        next[index - 1] = '';
        onChange(next.join(''));
      }
      e.preventDefault();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    onChange(pasted);
    const focusIdx = Math.min(5, pasted.length - 1);
    inputRefs.current[focusIdx]?.focus();
    if (pasted.length === 6 && onComplete) {
      onComplete(pasted);
    }
  };

  const isExpiring = secondsLeft <= 5;
  const ringCircumference = 2 * Math.PI * 10;
  const ringOffset = ringCircumference * (1 - secondsLeft / 30);

  return (
    <div className="otp6-wrapper">
      <div className="otp6-grid" role="group" aria-label="Mã Authenticator 6 chữ số">
        {digits.map((digit, index) => (
          <React.Fragment key={index}>
            <div
              className={`otp6-cell ${activeIndex === index ? 'is-focused' : ''} ${digit ? 'is-filled' : ''}`}
            >
              <input
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                value={digit}
                disabled={disabled}
                autoFocus={autoFocus && index === 0}
                autoComplete={index === 0 ? 'one-time-code' : 'off'}
                aria-label={`Chữ số thứ ${index + 1}`}
                className="otp6-input"
                onChange={(e) => updateAt(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                onFocus={(e) => {
                  setActiveIndex(index);
                  e.currentTarget.select();
                }}
                onBlur={() => setActiveIndex(-1)}
              />
              <span className="otp6-glow-bar" aria-hidden="true" />
            </div>
            {index === 2 && <span className="otp6-divider" aria-hidden="true" />}
          </React.Fragment>
        ))}
      </div>

      {showTimer && (
        <div className={`otp6-timer ${isExpiring ? 'is-expiring' : ''}`}>
          <svg className="otp6-ring" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <circle className="otp6-ring-bg" cx="12" cy="12" r="10" />
            <circle
              className="otp6-ring-fg"
              cx="12"
              cy="12"
              r="10"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
            />
          </svg>
          <span className="otp6-timer-text">
            Mã đổi sau <strong>{secondsLeft}s</strong>
          </span>
          <div className="otp6-timer-track" aria-hidden="true">
            <div
              className="otp6-timer-fill"
              style={{ width: `${(secondsLeft / 30) * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default OtpSixBoxes;
