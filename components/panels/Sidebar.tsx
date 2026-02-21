
import React, { useRef, useEffect, memo, useCallback } from 'react';
import { useSettingsUI } from '../../store/ui/useSettingsUI.ts';
import { useConfirmationUI } from '../../store/ui/useConfirmationUI.ts';
import { useGlobalUiStore } from '../../store/useGlobalUiStore.ts';
import { useChatListStore } from '../../store/useChatListStore.ts';
import { useChatTitleStore } from '../../store/useChatTitleStore.ts';
import { useActiveChatStore } from '../../store/useActiveChatStore.ts';
import { useCharacterStore } from '../../store/useCharacterStore.ts';
import { useDataStore } from '../../store/useDataStore.ts';
import { useImportStore } from '../../store/useImportStore.ts';
import { APP_TITLE, APP_VERSION } from '../../constants.ts';
import { PlusIcon, TrashIcon, CogIcon, ExportIcon, ImportIcon, UsersIcon, IconDirectionLtr, IconDirectionRtl, PencilIcon, CheckIcon, XCircleIcon, DocumentDuplicateIcon, SunIcon, MoonIcon, LanguageIcon, ClipboardDocumentCheckIcon, SparklesIcon, ArrowPathIcon, TelegramIcon, DocumentIcon } from '../common/Icons.tsx';
import { useTranslation } from '../../hooks/useTranslation.ts';
import { useHistorySelectionStore } from '../../store/useHistorySelectionStore.ts';

const Sidebar: React.FC = memo(() => {
  const { editingTitleInfo, startEditingTitle, setEditingTitleValue, cancelEditingTitle, saveChatTitle } = useChatTitleStore();
  const { currentChatId, currentChatSession, selectChat } = useActiveChatStore();
  const { chatHistory, createNewChat, deleteChat, duplicateChat } = useChatListStore();
  const { handleEmbedSelectedChats, handleResetEmbedFlags } = useDataStore();
  const { handleImportAll } = useImportStore();
  
  const { openSettingsPanel, openExportConfigurationModal, openTelegramImportModal, openTextExportModal } = useSettingsUI();
  const { requestDeleteChatConfirmation, requestDeleteHistoryConfirmation } = useConfirmationUI();
  
  const { layoutDirection, toggleLayoutDirection, theme, toggleTheme, toggleLanguage, isSidebarOpen } = useGlobalUiStore();
  const { toggleCharacterMode } = useCharacterStore();
  const { isHistorySelectionModeActive, toggleHistorySelectionMode, selectedChatIds, toggleChatSelection, selectAllChats, deselectAllChats } = useHistorySelectionStore();
  const { t } = useTranslation();
  
  const editInputRef = useRef<HTMLInputElement>(null);

  const showAdvancedDataTools = currentChatSession?.settings.showAdvancedDataTools ?? false;

  useEffect(() => {
    if (editingTitleInfo.id && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingTitleInfo.id]);
  
  const handleInputKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) saveChatTitle();
    else if (e.key === 'Escape') cancelEditingTitle();
  }, [saveChatTitle, cancelEditingTitle]);

  const handleSelectAll = useCallback(() => {
    selectAllChats(chatHistory.map(s => s.id));
  }, [chatHistory, selectAllChats]);

  const handleDeleteSelected = useCallback(() => {
    if (selectedChatIds.length > 0) {
      requestDeleteHistoryConfirmation(selectedChatIds.length);
    }
  }, [selectedChatIds, requestDeleteHistoryConfirmation]);

  const handleEmbedSelected = useCallback(() => {
    if (selectedChatIds.length > 0) {
      handleEmbedSelectedChats(selectedChatIds);
    }
  }, [selectedChatIds, handleEmbedSelectedChats]);

  const handleResetEmbedsSelected = useCallback(() => {
    if (selectedChatIds.length > 0) {
        handleResetEmbedFlags(selectedChatIds);
    }
  }, [selectedChatIds, handleResetEmbedFlags]);

  return (
    <div className="w-72 bg-surface border-r border-border flex flex-col h-full text-text-primary shadow-aurora-lg z-30">
      <div className="p-4 flex-shrink-0">
        <div className="p-3 rounded-2xl bg-surface-hover border border-border backdrop-blur-xl flex justify-between items-center shadow-aurora-sm">
            <h1 className="text-lg font-bold text-text-primary flex items-baseline tracking-tight">
            {APP_TITLE}
            <span className="text-[10px] font-bold text-cyan-400 ml-1.5 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20 shadow-primary-glow">v{APP_VERSION}</span>
            </h1>
            <div className="flex items-center gap-1">
            <button
                onClick={toggleTheme}
                title={t.switchTheme}
                className="p-1.5 text-text-secondary hover:text-text-primary rounded-lg transition-all hover:bg-surface-active"
            >
                {theme === 'dark' ? <SunIcon className="w-4 h-4" /> : <MoonIcon className="w-4 h-4" />}
            </button>
            <button
                onClick={toggleLanguage}
                title={t.switchLanguage}
                className="p-1.5 text-text-secondary hover:text-text-primary rounded-lg transition-all hover:bg-surface-active"
            >
                <LanguageIcon className="w-4 h-4" />
            </button>
            <button
                onClick={toggleLayoutDirection}
                title={t.switchLayout}
                className="p-1.5 text-text-secondary hover:text-text-primary rounded-lg transition-all hover:bg-surface-active"
            >
                {layoutDirection === 'rtl' ? <IconDirectionLtr className="w-4 h-4" /> : <IconDirectionRtl className="w-4 h-4" />}
            </button>
            </div>
        </div>
      </div>

      <div className="px-4 space-y-3 flex-shrink-0">
        {isHistorySelectionModeActive ? (
           <div className="grid grid-cols-2 gap-2">
              <button onClick={handleSelectAll} className="flex items-center justify-center px-3 py-2 text-xs font-bold text-text-secondary bg-surface-hover rounded-xl border border-border hover:bg-surface-active transition-all">{t.selectAll}</button>
              <button onClick={deselectAllChats} className="flex items-center justify-center px-3 py-2 text-xs font-bold text-text-secondary bg-surface-hover rounded-xl border border-border hover:bg-surface-active transition-all">{t.deselectAll}</button>
              <button onClick={handleDeleteSelected} disabled={selectedChatIds.length === 0} className="col-span-2 flex items-center justify-center px-3 py-2.5 text-xs font-bold text-white bg-danger/80 rounded-xl shadow-lg hover:bg-danger transition-all disabled:opacity-50 disabled:cursor-not-allowed">{t.deleteSelected} ({selectedChatIds.length})</button>
              
              <div className="col-span-2 flex gap-2">
                  <button onClick={handleEmbedSelected} disabled={selectedChatIds.length === 0} className="flex-grow flex items-center justify-center px-3 py-2 text-xs font-bold text-white bg-purple-600/80 rounded-xl shadow-lg hover:bg-purple-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"><SparklesIcon className="w-3.5 h-3.5 ltr:mr-1.5 rtl:ml-1.5" />{t.embedSelected}</button>
                  <button onClick={handleResetEmbedsSelected} disabled={selectedChatIds.length === 0} title={t.resetEmbeddings} className="p-2 text-white bg-amber-600/80 rounded-xl shadow-lg hover:bg-amber-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"><ArrowPathIcon className="w-4 h-4" /></button>
              </div>

              <button onClick={toggleHistorySelectionMode} className="col-span-2 flex items-center justify-center px-3 py-2 text-xs font-bold text-text-secondary bg-surface-hover rounded-xl border border-border hover:bg-surface-active transition-all">{t.cancelSelection}</button>
           </div>
        ) : (
          <>
            <div className="flex space-x-2">
                <button
                onClick={createNewChat}
                className="flex-1 flex items-center justify-center px-4 py-3 text-sm font-bold text-white bg-primary rounded-xl shadow-primary-glow hover:bg-primary-hover hover:scale-[1.02] transition-all"
                >
                <PlusIcon className="w-5 h-5 mr-2 rtl:ml-2 rtl:mr-0" /> 
                {t.newChat}
                </button>
                <button
                    onClick={toggleCharacterMode}
                    disabled={!currentChatId}
                    title={currentChatSession?.isCharacterModeActive ? "Disable Character Mode" : "Enable Character Mode"}
                    className={`p-3 text-sm font-medium rounded-xl transition-all duration-200 border
                                ${currentChatSession?.isCharacterModeActive 
                                    ? 'bg-secondary text-white border-secondary shadow-aurora-md' 
                                    : 'bg-surface-hover text-text-secondary border-border hover:bg-surface-active hover:text-text-primary'}
                                ${!currentChatId ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                    <UsersIcon className="w-5 h-5" />
                </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
                <button onClick={openExportConfigurationModal} title={t.export} className="flex items-center justify-center px-3 py-2 text-xs font-bold text-text-secondary bg-surface-hover rounded-xl border border-border hover:bg-surface-active hover:text-text-primary transition-all"><ExportIcon className="w-3.5 h-3.5 mr-1.5 ltr:mr-1.5 rtl:ml-1.5 rtl:mr-0" />{t.export}</button>
                <button onClick={handleImportAll} title={t.import} className="flex items-center justify-center px-3 py-2 text-xs font-bold text-text-secondary bg-surface-hover rounded-xl border border-border hover:bg-surface-active hover:text-text-primary transition-all"><ImportIcon className="w-3.5 h-3.5 mr-1.5 ltr:mr-1.5 rtl:ml-1.5 rtl:mr-0" />{t.import}</button>
                {showAdvancedDataTools && (
                    <>
                        <button onClick={openTextExportModal} title={t.exportTxtBatch} className="col-span-2 flex items-center justify-center px-3 py-2 text-xs font-bold text-amber-300 bg-amber-500/10 rounded-xl border border-amber-500/20 hover:bg-amber-500/20 transition-all"><DocumentIcon className="w-3.5 h-3.5 mr-1.5 ltr:mr-1.5 rtl:ml-1.5 rtl:mr-0" /> {t.exportTxtBatch}</button>
                        <button onClick={openTelegramImportModal} title="Telegram Import" className="col-span-2 flex items-center justify-center px-3 py-2 text-xs font-bold text-blue-300 bg-blue-500/10 rounded-xl border border-blue-500/20 hover:bg-blue-500/20 transition-all"><TelegramIcon className="w-3.5 h-3.5 ltr:mr-1.5 rtl:ml-1.5" /> Telegram Import</button>
                    </>
                )}
            </div>
          </>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1 custom-scrollbar">
        <div className="flex items-center justify-between mb-3 mt-4">
            <h2 className="text-[10px] font-bold text-text-secondary uppercase tracking-widest opacity-60 pl-1">{t.history}</h2>
            <button 
                onClick={toggleHistorySelectionMode}
                className={`p-1 rounded-md transition-colors ${isHistorySelectionModeActive ? 'text-primary bg-primary/10' : 'text-text-secondary hover:text-text-primary hover:bg-surface-active'}`}
                title={t.select}
            >
                <ClipboardDocumentCheckIcon className="w-3.5 h-3.5" />
            </button>
        </div>
        
        {chatHistory.length === 0 && (
          <p className="text-sm text-text-secondary italic text-center py-6">{t.noChats}</p>
        )}
        
        {chatHistory.map(session => {
            const isActive = currentChatId === session.id;
            const isEditing = editingTitleInfo.id === session.id;
            const isCharMode = session.isCharacterModeActive;
            const isSelected = selectedChatIds.includes(session.id);

            let borderClass = 'border-transparent';
            let bgClass = 'hover:bg-surface-hover/50 hover:border-border';
            let textClass = 'text-text-secondary';
            
            if (isActive) {
                if (isCharMode) {
                    borderClass = 'border-l-secondary';
                    bgClass = 'bg-secondary/10 shadow-aurora-sm';
                    textClass = 'text-text-primary font-bold';
                } else {
                    borderClass = 'border-l-primary';
                    bgClass = 'bg-primary/10 shadow-aurora-sm';
                    textClass = 'text-text-primary font-bold';
                }
            } else if (isSelected) {
                bgClass = 'bg-blue-500/10';
                borderClass = 'border-l-blue-500/40';
            }

            return (
            <div
                key={session.id}
                onClick={() => { if (!isEditing) selectChat(session.id); }}
                className={`relative flex items-center justify-between p-3 mb-1.5 rounded-r-2xl rounded-l-sm border-l-4 group transition-all duration-200 cursor-pointer ${borderClass} ${bgClass}`}
            >
                <div className="flex items-center overflow-hidden flex-grow">
                    {isHistorySelectionModeActive && (
                        <input 
                            type="checkbox" 
                            checked={isSelected}
                            onChange={() => toggleChatSelection(session.id)}
                            onClick={(e) => e.stopPropagation()}
                            className="mr-3 rtl:ml-3 h-4 w-4 text-primary bg-input-bg border-border rounded focus:ring-primary cursor-pointer flex-shrink-0"
                        />
                    )}
                    {isCharMode && <UsersIcon className={`w-4 h-4 mr-2 rtl:ml-2 rtl:mr-0 flex-shrink-0 ${isActive ? 'text-secondary' : 'text-text-secondary opacity-60'}`}/>}
                    {isEditing ? (
                        <input
                            ref={editInputRef}
                            type="text"
                            value={editingTitleInfo.value}
                            onChange={(e) => setEditingTitleValue(e.target.value)}
                            onKeyDown={handleInputKeyDown}
                            onBlur={() => setTimeout(cancelEditingTitle, 100)}
                            className="text-sm bg-input-bg text-text-primary rounded-lg px-2 py-1 w-full focus:outline-none ring-1 ring-primary border-none shadow-inner"
                            aria-label="Edit chat title"
                        />
                    ) : (
                        <span className={`truncate text-sm ${textClass}`} title={session.title}>{session.title}</span>
                    )}
                </div>
                {!isHistorySelectionModeActive && (
                    <div className="flex items-center gap-0.5 ml-2 rtl:mr-2 rtl:ml-0 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    {isEditing ? (
                        <>
                        <button onClick={(e) => { e.stopPropagation(); saveChatTitle(); }} className="p-1.5 text-green-400 hover:bg-green-500/20 rounded-lg transition-all" title={t.save}><CheckIcon className="w-3.5 h-3.5" /></button>
                        <button onClick={(e) => { e.stopPropagation(); cancelEditingTitle(); }} className="p-1.5 text-text-secondary hover:bg-surface-active rounded-lg transition-all" title={t.cancel}><XCircleIcon className="w-3.5 h-3.5" /></button>
                        </>
                    ) : (
                        <>
                        <button onClick={(e) => { e.stopPropagation(); startEditingTitle(session.id, session.title); }} className="p-1.5 text-text-secondary hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-all" title={t.edit}><PencilIcon className="w-3.5 h-3.5" /></button>
                        <button onClick={(e) => { e.stopPropagation(); duplicateChat(session.id); }} className="p-1.5 text-text-secondary hover:text-green-400 hover:bg-green-500/10 rounded-lg transition-all" title="Duplicate"><DocumentDuplicateIcon className="w-3.5 h-3.5" /></button>
                        <button onClick={(e) => { e.stopPropagation(); requestDeleteChatConfirmation({ sessionId: session.id, sessionTitle: session.title }); }} className="p-1.5 text-text-secondary hover:text-danger hover:bg-danger/10 rounded-lg transition-all" title={t.delete}><TrashIcon className="w-3.5 h-3.5" /></button>
                        </>
                    )}
                    </div>
                )}
            </div>
            );
        })}
      </div>

      <div className="p-4 pt-2 border-t border-border bg-surface-hover/20">
        <button
          onClick={openSettingsPanel}
          className="w-full flex items-center justify-center px-4 py-3.5 text-sm font-bold text-text-secondary bg-surface-hover rounded-2xl border border-border hover:bg-surface-active hover:text-text-primary transition-all shadow-aurora-sm active:scale-95"
        >
          <CogIcon className="w-5 h-5 mr-2 rtl:ml-2 rtl:mr-0 opacity-70" />
          {t.settings}
        </button>
      </div>
    </div>
  );
});

export default Sidebar;
