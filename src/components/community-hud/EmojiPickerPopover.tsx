import React, { useEffect, useRef, useState } from 'react';
import { Smile } from 'lucide-react';

interface EmojiCategory {
  id: string;
  label: string;
  icon: string;
  emojis: string[];
}

const EMOJI_CATEGORIES: EmojiCategory[] = [
  {
    id: 'smileys',
    label: 'Cảm xúc',
    icon: '😀',
    emojis: [
      '😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂',
      '🙂', '😉', '😊', '😇', '🥰', '😍', '🤩', '😘',
      '😋', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🥳',
      '😏', '😔', '😢', '😭', '😤', '😡', '🤯', '😱',
      '🤔', '🤭', '🤫', '🤥', '😴', '🤤', '🤒', '🫡',
    ],
  },
  {
    id: 'gestures',
    label: 'Cử chỉ',
    icon: '👍',
    emojis: [
      '👍', '👎', '👏', '🙌', '🤝', '🙏', '💪', '✌️',
      '🤞', '🤟', '🤘', '👌', '🤌', '👈', '👉', '👆',
      '👇', '☝️', '✋', '👋', '🫶', '✍️', '👀', '🧠',
    ],
  },
  {
    id: 'hearts',
    label: 'Trái tim',
    icon: '❤️',
    emojis: [
      '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍',
      '🩷', '🩵', '💖', '💝', '💘', '🔥', '✨', '⭐',
      '🌟', '💫', '🎉', '🎊', '🏆', '🥇', '🎯', '🚀',
    ],
  },
  {
    id: 'work',
    label: 'Học tập & Tech',
    icon: '💻',
    emojis: [
      '💻', '🖥️', '⌨️', '📱', '⚡', '🤖', '📚', '📖',
      '📝', '📌', '📍', '💡', '🔍', '📊', '📈', '🎓',
      '🧑‍💻', '👩‍💻', '☕', '🍵', '🎧', '🎮', '🛠️', '⚙️',
    ],
  },
];

interface EmojiPickerPopoverProps {
  onSelect: (emoji: string) => void;
  align?: 'left' | 'right';
  direction?: 'up' | 'down';
  buttonClassName?: string;
  title?: string;
}

const EmojiPickerPopover: React.FC<EmojiPickerPopoverProps> = ({
  onSelect,
  align = 'right',
  direction = 'up',
  buttonClassName = 'fb-emoji-trigger-btn',
  title = 'Chèn emoji',
}) => {
  const [open, setOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState(EMOJI_CATEGORIES[0].id);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const currentCat =
    EMOJI_CATEGORIES.find((c) => c.id === activeCategory) || EMOJI_CATEGORIES[0];

  return (
    <div className="fb-emoji-wrapper" ref={wrapperRef}>
      <button
        type="button"
        className={buttonClassName}
        onClick={() => setOpen((prev) => !prev)}
        title={title}
        aria-label={title}
      >
        <Smile size={17} />
      </button>

      {open && (
        <div
          className={`fb-emoji-popover fb-emoji-popover--${align} fb-emoji-popover--${direction}`}
          role="dialog"
          aria-label="Chọn biểu tượng cảm xúc"
        >
          <div className="fb-emoji-tabs">
            {EMOJI_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`fb-emoji-tab ${activeCategory === cat.id ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
                title={cat.label}
              >
                {cat.icon}
              </button>
            ))}
          </div>
          <div className="fb-emoji-cat-label">{currentCat.label}</div>
          <div className="fb-emoji-grid">
            {currentCat.emojis.map((emoji) => (
              <button
                key={emoji}
                type="button"
                className="fb-emoji-item"
                onClick={() => {
                  onSelect(emoji);
                }}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default EmojiPickerPopover;
