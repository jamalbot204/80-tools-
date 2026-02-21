
import React, { useState, useEffect, memo, useCallback } from 'react';
import { useCharacterStore } from '../../store/useCharacterStore.ts';
import { useSettingsUI } from '../../store/ui/useSettingsUI.ts';
import { CloseIcon, InfoIcon } from '../common/Icons.tsx';
import useAutoResizeTextarea from '../../hooks/useAutoResizeTextarea.ts';
import { useTranslation } from '../../hooks/useTranslation.ts';

const CharacterContextualInfoModal: React.FC = memo(() => {
  const { saveContextualInfo } = useCharacterStore();
  const { isContextualInfoModalOpen, editingCharacterForContextualInfo, closeCharacterContextualInfoModal } = useSettingsUI();
  const { t } = useTranslation();
  
  const [infoText, setInfoText] = useState('');
  const [areButtonsDisabled, setAreButtonsDisabled] = useState(true);
  const textareaRef = useAutoResizeTextarea<HTMLTextAreaElement>(infoText, 250);

  useEffect(() => {
    if (isContextualInfoModalOpen) {
        setAreButtonsDisabled(true);
        const timerId = setTimeout(() => {
            setAreButtonsDisabled(false);
        }, 500);

        if (editingCharacterForContextualInfo) {
            setInfoText(editingCharacterForContextualInfo.contextualInfo || '');
        }
        return () => clearTimeout(timerId);
    }
  }, [isContextualInfoModalOpen, editingCharacterForContextualInfo]);

  useEffect(() => {
    if (isContextualInfoModalOpen && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isContextualInfoModalOpen, textareaRef]);

  const handleSave = useCallback(() => {
    if (!editingCharacterForContextualInfo) return;
    saveContextualInfo(editingCharacterForContextualInfo.id, infoText);
    closeCharacterContextualInfoModal();
  }, [editingCharacterForContextualInfo, saveContextualInfo, infoText, closeCharacterContextualInfoModal]);
  
  const handleTextChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInfoText(e.target.value);
  }, []);

  if (!isContextualInfoModalOpen || !editingCharacterForContextualInfo) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center p-4 backdrop-blur-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="contextual-info-modal-title"
        onClick={closeCharacterContextualInfoModal}
    >
      <div className="bg-surface border border-border text-text-primary p-6 rounded-3xl shadow-aurora-lg w-full sm:max-w-lg max-h-[90vh] flex flex-col animate-modal-open" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6 flex-shrink-0">
          <h2 id="contextual-info-modal-title" className="text-xl font-bold flex items-center tracking-tight">
            <InfoIcon className="w-5 h-5 mr-3 text-pink-400" />
            {t.contextualInfoFor} <span className="text-pink-300 ml-2">{editingCharacterForContextualInfo.name}</span>
          </h2>
          <button onClick={closeCharacterContextualInfoModal} disabled={areButtonsDisabled} className="p-2 text-text-secondary rounded-full transition-all hover:text-text-primary hover:bg-surface-active disabled:opacity-60" aria-label={t.close}><CloseIcon /></button>
        </div>
        
        {/* Editor Card - Pink */}
        <div className="relative p-4 rounded-r-xl rounded-l-md border border-border border-l-4 border-l-pink-500 bg-gradient-to-r from-pink-500/5 to-transparent flex-grow flex flex-col min-h-0 mb-4">
            <p className="text-xs text-text-secondary mb-3">
                {t.contextualInfoDesc}
            </p>
            <textarea
                ref={textareaRef}
                placeholder={t.contextualPromptPlaceholder}
                value={infoText}
                onChange={handleTextChange}
                className="w-full p-2.5 bg-input-bg border border-pink-500/20 text-text-primary rounded-input text-sm focus:border-pink-500 focus:ring-1 focus:ring-pink-500 outline-none transition-all resize-none flex-grow"
                style={{ minHeight: '150px' }}
                aria-label={`Contextual information for ${editingCharacterForContextualInfo.name}`}
            />
        </div>

        <div className="flex justify-end space-x-3 flex-shrink-0">
          <button onClick={closeCharacterContextualInfoModal} disabled={areButtonsDisabled} className="px-5 py-2.5 text-sm font-bold text-text-secondary bg-surface-hover rounded-xl transition-shadow hover:bg-surface-active disabled:opacity-60">{t.cancel}</button>
          <button onClick={handleSave} disabled={areButtonsDisabled} className="px-6 py-2.5 text-sm font-bold bg-primary text-text-onAccent rounded-xl transition-shadow hover:shadow-primary-glow disabled:opacity-60">
            {t.saveInfo}
          </button>
        </div>
      </div>
    </div>
  );
});

export default CharacterContextualInfoModal;
