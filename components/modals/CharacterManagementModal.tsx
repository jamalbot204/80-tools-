
import React, { useState, useEffect, memo, useCallback } from 'react';
import { useCharacterStore } from '../../store/useCharacterStore.ts';
import { useSettingsUI } from '../../store/ui/useSettingsUI.ts';
import { useActiveChatStore } from '../../store/useActiveChatStore.ts';
import { AICharacter } from '../../types.ts';
import { CloseIcon, PencilIcon, TrashIcon, InfoIcon, UsersIcon } from '../common/Icons.tsx';
import { useTranslation } from '../../hooks/useTranslation.ts';

const CharacterManagementModal: React.FC = memo(() => {
  const { currentChatSession } = useActiveChatStore();
  const { addCharacter, editCharacter, deleteCharacter } = useCharacterStore();
  const { isCharacterManagementModalOpen, closeCharacterManagementModal, openCharacterContextualInfoModal } = useSettingsUI();
  const { t } = useTranslation();

  const [editingCharacter, setEditingCharacter] = useState<AICharacter | null>(null);
  const [newCharName, setNewCharName] = useState('');
  const [newCharInstruction, setNewCharInstruction] = useState('');
  const [areButtonsDisabled, setAreButtonsDisabled] = useState(true);

  const characters = currentChatSession?.aiCharacters || [];
  const inputClasses = "bg-input-bg border border-border text-text-primary rounded-input focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-text-secondary/50";

  useEffect(() => {
    if (isCharacterManagementModalOpen) {
      setAreButtonsDisabled(true);
      const timerId = setTimeout(() => {
          setAreButtonsDisabled(false);
      }, 500);

      setEditingCharacter(null);
      setNewCharName('');
      setNewCharInstruction('');
      return () => clearTimeout(timerId);
    }
  }, [isCharacterManagementModalOpen]);

  const handleSave = useCallback(() => {
    if (editingCharacter) {
      editCharacter(editingCharacter.id, newCharName, newCharInstruction);
    } else {
      addCharacter(newCharName, newCharInstruction);
    }
    setNewCharName('');
    setNewCharInstruction('');
    setEditingCharacter(null);
  }, [editingCharacter, newCharName, newCharInstruction, editCharacter, addCharacter]);
  
  const startEdit = useCallback((char: AICharacter) => {
    setEditingCharacter(char);
    setNewCharName(char.name);
    setNewCharInstruction(char.systemInstruction);
  }, []);

  if (!isCharacterManagementModalOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center p-4 backdrop-blur-md" onClick={closeCharacterManagementModal}>
      <div className="bg-surface border border-border text-text-primary p-6 rounded-3xl shadow-aurora-lg w-full sm:max-w-lg max-h-[90vh] flex flex-col animate-modal-open" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6 flex-shrink-0">
          <h2 className="text-xl font-bold flex items-center tracking-tight">
            <UsersIcon className="w-6 h-6 mr-3 text-fuchsia-400" />
            {t.manageCharacters}
          </h2>
          <button onClick={closeCharacterManagementModal} disabled={areButtonsDisabled} className="p-2 text-text-secondary rounded-full transition-all hover:text-text-primary hover:bg-surface-active disabled:opacity-60" aria-label={t.close}><CloseIcon /></button>
        </div>

        <fieldset disabled={areButtonsDisabled} className="mb-6 space-y-3 overflow-y-auto pr-2 flex-grow min-h-0 custom-scrollbar">
            {characters.length === 0 && (
                <div className="p-8 text-center border-2 border-dashed border-border rounded-xl">
                    <p className="text-text-secondary italic">{t.noCharacters}</p>
                </div>
            )}
            {characters.map(char => (
                <div key={char.id} className="relative p-3 rounded-r-xl rounded-l-md border border-border border-l-4 border-l-fuchsia-500 bg-gradient-to-r from-fuchsia-500/5 to-transparent flex justify-between items-center group transition-all hover:bg-surface-hover">
                    <div className="min-w-0 pr-2">
                        <p className="font-bold text-fuchsia-400">{char.name}</p>
                        <p className="text-xs text-text-secondary truncate" title={char.systemInstruction}>{char.systemInstruction}</p>
                    </div>
                    <div className="flex space-x-1 flex-shrink-0">
                        <button onClick={() => openCharacterContextualInfoModal(char)} className="p-1.5 text-text-secondary hover:text-sky-400 bg-surface-active rounded-lg transition-all" title={t.contextualInfoFor}><InfoIcon className="w-4 h-4"/></button>
                        <button onClick={() => startEdit(char)} className="p-1.5 text-text-secondary hover:text-blue-400 bg-surface-active rounded-lg transition-all" title={t.edit}><PencilIcon className="w-4 h-4"/></button>
                        <button onClick={() => deleteCharacter(char.id)} className="p-1.5 text-text-secondary hover:text-red-400 bg-surface-active rounded-lg transition-all" title={t.delete}><TrashIcon className="w-4 h-4"/></button>
                    </div>
                </div>
            ))}
        </fieldset>
        
        <fieldset disabled={areButtonsDisabled} className="border-t border-border pt-4 flex-shrink-0">
          <h3 className="text-md font-bold text-text-primary mb-3 flex items-center">
             <PencilIcon className="w-4 h-4 mr-2 text-fuchsia-400" />
             {editingCharacter ? t.editCharacter : t.addNewCharacter}
          </h3>
          
          <div className="space-y-3">
            <div>
                <input 
                    type="text" 
                    placeholder={t.characterName}
                    value={newCharName}
                    onChange={(e) => setNewCharName(e.target.value)}
                    className={`w-full p-2.5 ${inputClasses} border-fuchsia-500/30 focus:border-fuchsia-500`}
                    aria-label={t.characterName}
                />
            </div>
            <div>
                <textarea 
                    placeholder={t.characterInstruction}
                    value={newCharInstruction}
                    onChange={(e) => setNewCharInstruction(e.target.value)}
                    rows={3}
                    className={`w-full p-2.5 ${inputClasses} hide-scrollbar resize-none border-fuchsia-500/30 focus:border-fuchsia-500`}
                    aria-label={t.characterInstruction}
                />
            </div>
          </div>

          <div className="flex justify-end space-x-2 mt-4">
            {editingCharacter && <button onClick={() => { setEditingCharacter(null); setNewCharName(''); setNewCharInstruction('');}} className="px-4 py-2 text-sm font-bold text-text-secondary bg-surface-hover rounded-xl transition-shadow hover:bg-surface-active">{t.cancelEdit}</button>}
            <button 
                onClick={handleSave} 
                disabled={!newCharName.trim() || !newCharInstruction.trim()}
                className="px-4 py-2 text-sm font-bold bg-primary text-text-onAccent rounded-xl disabled:opacity-50 transition-shadow hover:shadow-primary-glow"
            >
                {editingCharacter ? t.saveChanges : t.addCharacter}
            </button>
          </div>
        </fieldset>

        <div className="mt-6 flex justify-end flex-shrink-0 border-t border-border pt-4">
          <button onClick={closeCharacterManagementModal} disabled={areButtonsDisabled} className="px-5 py-2 text-sm font-bold bg-surface-hover text-text-secondary rounded-xl transition-shadow hover:bg-surface-active disabled:opacity-60">{t.close}</button>
        </div>
      </div>
    </div>
  );
});

export default CharacterManagementModal;
