
import React, { useState, useEffect, useCallback, memo, useRef } from 'react';
import { useEditorUI } from '../../store/ui/useEditorUI.ts';
import { ChatMessageRole, Attachment } from '../../types.ts';
// Add PlusIcon to the import list from Icons.tsx
import { CloseIcon, SparklesIcon, UserIcon, SaveDiskIcon, XCircleIcon, SubmitPlayIcon, ContinueArrowIcon, PaperClipIcon, DocumentIcon, PlusIcon } from '../common/Icons.tsx';
import useAutoResizeTextarea from '../../hooks/useAutoResizeTextarea.ts';
import { useGeminiApiStore } from '../../store/useGeminiApiStore.ts'; 
import { useFileHandler } from '../../hooks/useFileHandler.ts';
import { useTranslation } from '../../hooks/useTranslation.ts';
import AttachmentZone from '../chat/input/AttachmentZone.tsx';

export enum EditMessagePanelAction {
  CANCEL = 'cancel',
  SAVE_LOCALLY = 'save_locally',
  SAVE_AND_SUBMIT = 'save_and_submit',
  CONTINUE_PREFIX = 'continue_prefix',
}

export interface EditMessagePanelDetails {
  sessionId: string;
  messageId: string;
  originalContent: string;
  role: ChatMessageRole;
  attachments?: Attachment[];
}

const EditMessagePanel: React.FC = memo(() => {
  const { handleEditPanelSubmit, handleCancelGeneration } = useGeminiApiStore.getState();
  const isLoading = useGeminiApiStore(s => s.isLoading);
  const { isEditPanelOpen, editingMessageDetail, closeEditPanel } = useEditorUI();
  const { t } = useTranslation();

  const [editedContent, setEditedContent] = useState('');
  // Use hook for NEW attachments
  const { 
      files: newAttachments, 
      handleFileSelection, 
      handlePaste,
      removeFile: removeNewAttachment, 
      resetFiles,
      isAnyFileStillProcessing
  } = useFileHandler();

  // Local state for KEPT attachments (from original message)
  const [keptAttachments, setKeptAttachments] = useState<Attachment[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  
  const textareaRef = useAutoResizeTextarea<HTMLTextAreaElement>(editedContent, 300);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [areButtonsDisabled, setAreButtonsDisabled] = useState(true);

  const isUserMessage = editingMessageDetail?.role === ChatMessageRole.USER;
  const inputClasses = "bg-input-bg border border-border text-text-primary rounded-input focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-text-secondary/50";

  useEffect(() => {
    if (isEditPanelOpen) {
      setAreButtonsDisabled(true); 
      const timerId = setTimeout(() => {
        setAreButtonsDisabled(false);
      }, 500); 

      if (editingMessageDetail) {
        setEditedContent(editingMessageDetail.originalContent);
        resetFiles(); // Clear any previous new files
        setKeptAttachments(editingMessageDetail.attachments || []);
      }
      return () => clearTimeout(timerId); 
    }
  }, [isEditPanelOpen, editingMessageDetail, resetFiles]);

  useEffect(() => {
    if (isEditPanelOpen && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isEditPanelOpen, textareaRef]);

  const handleAction = useCallback((action: EditMessagePanelAction) => {
    if (!editingMessageDetail) return;
    closeEditPanel();
    handleEditPanelSubmit(action, editedContent, editingMessageDetail as any, newAttachments, keptAttachments);
  }, [editingMessageDetail, handleEditPanelSubmit, editedContent, newAttachments, keptAttachments, closeEditPanel]);
  
  const handleCancelClick = useCallback(() => {
    if (editingMessageDetail && isLoading && editingMessageDetail.role === ChatMessageRole.MODEL) {
      handleCancelGeneration();
    }
    closeEditPanel();
  }, [isLoading, editingMessageDetail, handleCancelGeneration, closeEditPanel]);

  const removeKeptAttachment = useCallback((id: string) => {
      setKeptAttachments(prev => prev.filter(a => a.id !== id));
  }, []);

  // Drag & Drop Handlers
  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (!isUserMessage) return;
      if (!isDragging) setIsDragging(true);
  }, [isDragging, isUserMessage]);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.currentTarget.contains(e.relatedTarget as Node)) return;
      setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      if (!isUserMessage) return;
      
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
          handleFileSelection(e.dataTransfer.files);
      }
  }, [handleFileSelection, isUserMessage]);

  const onPasteHandler = useCallback((e: React.ClipboardEvent<HTMLTextAreaElement>) => {
      if (isUserMessage) handlePaste(e);
  }, [handlePaste, isUserMessage]);

  if (!isEditPanelOpen || !editingMessageDetail) return null;
  
  const panelTitle = editingMessageDetail.role === ChatMessageRole.USER ? t.editUserMessage : t.editAiResponse;
  const IconComponent = editingMessageDetail.role === ChatMessageRole.USER ? UserIcon : SparklesIcon;

  const baseButtonClass = "px-4 py-2.5 text-sm font-bold rounded-xl transition-all flex items-center justify-center space-x-2 disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black transform active:scale-95";
  const cancelButtonClass = `${baseButtonClass} text-text-secondary bg-surface-hover hover:bg-surface-active border border-border focus:ring-gray-500`;
  const saveLocallyButtonClass = `${baseButtonClass} text-white bg-blue-600/80 hover:bg-blue-500 hover:shadow-[0_0_12px_2px_rgba(59,130,246,0.4)] focus:ring-blue-500`;
  const continuePrefixButtonClass = `${baseButtonClass} text-white bg-teal-600/80 hover:bg-teal-500 hover:shadow-[0_0_12px_2px_rgba(13,148,136,0.4)] focus:ring-teal-500`;
  const saveSubmitButtonClass = `${baseButtonClass} text-white bg-green-600/80 hover:bg-green-500 hover:shadow-primary-glow focus:ring-green-500`;

  return (
    <div className="fixed inset-0 bg-black/70 z-40 flex justify-center items-center p-4 backdrop-blur-md transition-opacity duration-300" role="dialog" aria-modal="true" aria-labelledby="edit-message-panel-title" onClick={handleCancelClick}>
      <div 
        className={`bg-surface border border-border p-5 sm:p-8 rounded-3xl shadow-aurora-lg w-full sm:max-w-2xl max-h-[90vh] flex flex-col relative overflow-hidden animate-modal-open ${isDragging ? 'ring-2 ring-primary bg-primary/5' : ''}`}
        onClick={(e) => e.stopPropagation()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {isDragging && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm pointer-events-none transition-opacity">
                <div className="text-white font-bold text-xl flex items-center animate-bounce">
                    <DocumentIcon className="w-10 h-10 mr-4 text-primary" />
                    <span>Drop files to attach</span>
                </div>
            </div>
        )}

        <div className="flex justify-between items-center mb-6 flex-shrink-0">
          <div className="flex items-center">
            <IconComponent className="w-6 h-6 mr-3 text-text-secondary opacity-80" />
            <h2 id="edit-message-panel-title" className="text-xl font-bold text-text-primary tracking-tight">{panelTitle}</h2>
          </div>
          <button onClick={handleCancelClick} disabled={areButtonsDisabled} className="text-text-secondary p-2 rounded-full disabled:opacity-60 transition-all hover:text-text-primary hover:bg-surface-active" aria-label={t.close}>
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>
        
        <div className="flex-grow min-h-0 flex flex-col gap-4">
            <textarea 
                ref={textareaRef} 
                value={editedContent} 
                onChange={(e) => setEditedContent(e.target.value)} 
                onPaste={onPasteHandler} 
                className={`w-full flex-grow p-4 ${inputClasses} resize-none custom-scrollbar text-sm sm:text-base leading-relaxed h-[300px] sm:h-auto`} 
                placeholder={t.enterMessageContent} 
                disabled={isLoading && editingMessageDetail.role === ChatMessageRole.MODEL} 
                aria-label="Message content editor" 
            />
            
            {/* Render Kept Attachments (Using reused AttachmentZone) */}
            {keptAttachments.length > 0 && (
                <div className="pt-2 border-t border-border">
                    <p className="text-[10px] font-bold text-text-secondary uppercase tracking-widest mb-2 opacity-60">Existing Attachments</p>
                    <AttachmentZone files={keptAttachments} onRemove={removeKeptAttachment} />
                </div>
            )}

            {isUserMessage && (
            <div className="pt-2 border-t border-border">
                <div className="flex justify-between items-center mb-3">
                    <p className="text-[10px] font-bold text-text-secondary uppercase tracking-widest opacity-60">{t.addNewAttachments}</p>
                    <input type="file" multiple ref={fileInputRef} onChange={(e) => handleFileSelection(e.target.files)} className="hidden" />
                    <button onClick={() => fileInputRef.current?.click()} disabled={areButtonsDisabled || isAnyFileStillProcessing} className="flex items-center px-3 py-1.5 text-xs font-bold text-blue-300 bg-blue-500/10 rounded-lg transition-all hover:bg-blue-500/20 border border-blue-500/20 disabled:opacity-50">
                        <PlusIcon className="w-4 h-4 mr-1.5" /> {t.addFiles}
                    </button>
                </div>
                
                {/* Render New Attachments using the unified component */}
                <AttachmentZone files={newAttachments} onRemove={removeNewAttachment} />
            </div>
            )}
        </div>

        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 flex-shrink-0">
          <button onClick={handleCancelClick} className={cancelButtonClass} disabled={areButtonsDisabled} aria-label={t.cancel}><XCircleIcon className="w-4 h-4 mr-1.5" /> {t.cancel}</button>
          <button onClick={() => handleAction(EditMessagePanelAction.SAVE_LOCALLY)} className={saveLocallyButtonClass} disabled={areButtonsDisabled || isLoading || isAnyFileStillProcessing || (editedContent.trim() === editingMessageDetail.originalContent.trim() && newAttachments.length === 0 && keptAttachments.length === (editingMessageDetail.attachments?.length || 0))} aria-label={t.saveLocally}><SaveDiskIcon className="w-4 h-4 mr-1.5"/>{t.saveLocally}</button>
          <button onClick={() => handleAction(EditMessagePanelAction.CONTINUE_PREFIX)} className={continuePrefixButtonClass} disabled={areButtonsDisabled || isLoading || isAnyFileStillProcessing || editedContent.trim() === ''} aria-label={t.continuePrefix}>
            {isLoading && editingMessageDetail.role === ChatMessageRole.MODEL ? (<div className="animate-spin h-4 w-4 mr-1.5 border-2 border-white/20 border-t-white rounded-full"></div>) : <ContinueArrowIcon className="w-4 h-4 mr-1.5"/>}
            {isLoading && editingMessageDetail.role === ChatMessageRole.MODEL ? t.continuing : t.continuePrefix}
          </button>
          <button onClick={() => handleAction(EditMessagePanelAction.SAVE_AND_SUBMIT)} className={saveSubmitButtonClass} disabled={areButtonsDisabled || isLoading || isAnyFileStillProcessing || editedContent.trim() === ''} aria-label={t.saveAndSubmit}><SubmitPlayIcon className="w-4 h-4 mr-1.5"/>{t.saveAndSubmit}</button>
        </div>
      </div>
    </div>
  );
});

export default EditMessagePanel;
