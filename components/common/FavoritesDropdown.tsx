
import React, { memo, useMemo, useRef, useEffect, useState, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChatMessage } from '../../types.ts';
import { StarIcon, XCircleIcon } from './Icons.tsx';

interface FavoritesDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  onJumpToMessage: (messageId: string) => void;
  onRemoveFavorite: (messageId: string) => void;
  triggerRef: React.RefObject<HTMLElement>;
}

const FavoritesDropdown: React.FC<FavoritesDropdownProps> = memo(({
  isOpen,
  onClose,
  messages,
  onJumpToMessage,
  onRemoveFavorite,
  triggerRef,
}) => {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({});

  const favoritedMessages = useMemo(() => {
    return messages.filter(msg => msg.isFavorited);
  }, [messages]);

  useLayoutEffect(() => {
    if (isOpen && triggerRef.current) {
        const triggerRect = triggerRef.current.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        const menuWidth = 288;
        const margin = 8;

        let top = triggerRect.bottom + margin;
        let left: number | string = 'auto';

        const center = (triggerRect.left + triggerRect.right) / 2;
        
        if (center > viewportWidth / 2) {
            const potentialLeft = triggerRect.right - menuWidth;
            left = Math.max(10, potentialLeft);
        } else {
            const potentialLeft = triggerRect.left;
            left = Math.min(potentialLeft, viewportWidth - menuWidth - 10);
        }

        setStyle({
            position: 'fixed',
            top: top,
            left: left,
            zIndex: 50,
        });
    }
  }, [isOpen, triggerRef, favoritedMessages.length]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
          dropdownRef.current && 
          !dropdownRef.current.contains(event.target as Node) &&
          triggerRef.current && 
          !triggerRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('resize', onClose);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('resize', onClose);
    };
  }, [isOpen, onClose, triggerRef]);

  if (!isOpen) {
    return null;
  }

  return createPortal(
    <div
      ref={dropdownRef}
      style={style}
      className="w-72 bg-surface border border-border rounded-xl shadow-aurora-lg p-3 flex flex-col max-h-96 backdrop-blur-xl animate-modal-open"
      role="menu"
      aria-orientation="vertical"
    >
      <div className="flex items-center mb-3 px-1 pb-2 border-b border-border">
        <StarIcon filled className="w-4 h-4 mr-2 text-yellow-400" />
        <h3 className="text-sm font-bold text-text-primary tracking-tight">Favorite Messages</h3>
      </div>
      <div className="flex-grow overflow-y-auto pr-1 -mr-1 space-y-1 custom-scrollbar">
        {favoritedMessages.length === 0 ? (
          <p className="text-xs text-text-secondary italic text-center py-6 opacity-60">No favorite messages yet.</p>
        ) : (
          favoritedMessages.map(message => (
            <div
              key={message.id}
              className="group flex items-center justify-between rounded-lg transition-colors hover:bg-surface-hover p-2 border border-transparent hover:border-border/40"
              role="menuitem"
            >
              <button
                onClick={() => onJumpToMessage(message.id)}
                className="flex-grow text-left text-xs text-text-primary focus:outline-none"
                title={message.content}
              >
                <div className="line-clamp-2 leading-relaxed">
                  <span className="font-bold text-primary mr-1">{message.role === 'user' ? 'You:' : (message.characterName || 'AI')}:</span>
                  <span className="opacity-80">{message.content.substring(0, 120) || '[Attachment]'}</span>
                </div>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveFavorite(message.id);
                }}
                className="p-1 text-text-secondary hover:text-red-400 rounded-lg opacity-0 group-hover:opacity-100 transition-all focus:opacity-100 flex-shrink-0 ml-2 bg-surface-active"
                title="Remove from favorites"
                aria-label="Remove from favorites"
              >
                <XCircleIcon className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>,
    document.body
  );
});

export default FavoritesDropdown;
