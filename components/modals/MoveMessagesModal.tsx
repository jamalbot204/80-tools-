
import React, { useState, useMemo, useCallback, memo, useEffect } from 'react';
import { useSettingsUI } from '../../store/ui/useSettingsUI.ts';
import { useChatListStore } from '../../store/useChatListStore.ts';
import { useActiveChatStore } from '../../store/useActiveChatStore.ts';
import { useSelectionStore } from '../../store/useSelectionStore.ts';
import { useInteractionStore } from '../../store/useInteractionStore.ts';
import { ArrowRightStartOnRectangleIcon, CloseIcon, UsersIcon } from '../common/Icons.tsx';
import BaseModal from '../common/BaseModal.tsx';
import { useTranslation } from '../../hooks/useTranslation.ts';

const MoveMessagesModal: React.FC = memo(() => {
    const { isMoveMessagesModalOpen, closeMoveMessagesModal } = useSettingsUI();
    const { chatHistory } = useChatListStore();
    const { currentChatId } = useActiveChatStore();
    const { selectedMessageIds } = useSelectionStore();
    const { handleMoveMessagesToChat } = useInteractionStore();
    const { t } = useTranslation();

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
    const [isMoving, setIsMoving] = useState(false);

    const inputClasses = "bg-input-bg border border-border text-text-primary rounded-input focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-text-secondary/50";

    useEffect(() => {
        if (isMoveMessagesModalOpen) {
            setSearchTerm('');
            setSelectedTargetId(null);
            setIsMoving(false);
        }
    }, [isMoveMessagesModalOpen]);

    const eligibleChats = useMemo(() => {
        return chatHistory.filter(chat => chat.id !== currentChatId);
    }, [chatHistory, currentChatId]);

    const filteredChats = useMemo(() => {
        if (!searchTerm.trim()) return eligibleChats;
        const lowerTerm = searchTerm.toLowerCase();
        return eligibleChats.filter(chat => chat.title.toLowerCase().includes(lowerTerm));
    }, [eligibleChats, searchTerm]);

    const handleConfirm = useCallback(async () => {
        if (!selectedTargetId) return;
        setIsMoving(true);
        await handleMoveMessagesToChat(selectedTargetId, selectedMessageIds);
        setIsMoving(false);
        closeMoveMessagesModal();
    }, [selectedTargetId, selectedMessageIds, handleMoveMessagesToChat, closeMoveMessagesModal]);

    const footerButtons = (
        <>
            <button 
                onClick={closeMoveMessagesModal} 
                disabled={isMoving}
                className="px-5 py-2.5 text-sm font-bold text-text-secondary bg-surface-hover rounded-xl hover:bg-surface-active disabled:opacity-60 transition-colors"
            >
                {t.cancel}
            </button>
            <button 
                onClick={handleConfirm}
                disabled={!selectedTargetId || isMoving}
                className="px-6 py-2.5 text-sm font-bold text-white bg-blue-600/80 rounded-xl hover:bg-blue-500 hover:shadow-lg disabled:opacity-50 flex items-center transition-all shadow-blue-900/20"
            >
                {isMoving ? (
                    <span className="animate-pulse">Copying...</span>
                ) : (
                    <>
                        <ArrowRightStartOnRectangleIcon className="w-4 h-4 mr-1.5" />
                        Copy to Chat
                    </>
                )}
            </button>
        </>
    );

    return (
        <BaseModal
            isOpen={isMoveMessagesModalOpen}
            onClose={closeMoveMessagesModal}
            title="Copy Messages To..."
            headerIcon={<ArrowRightStartOnRectangleIcon className="w-5 h-5 text-blue-400" />}
            footer={footerButtons}
            maxWidth="sm:max-w-lg"
        >
            <div className="space-y-4">
                <p className="text-sm text-text-secondary leading-relaxed">
                    Select a destination chat to copy the <strong>{selectedMessageIds.length}</strong> selected message(s) to. 
                    They will appear at the end of the target chat history.
                </p>

                <input
                    type="text"
                    placeholder="Search chats..."
                    className={`w-full p-2.5 ${inputClasses} text-sm border-blue-500/30 focus:border-blue-500`}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    autoFocus
                />

                <div className="max-h-60 overflow-y-auto border border-border rounded-xl bg-black/20 p-1 custom-scrollbar">
                    {filteredChats.length === 0 ? (
                        <p className="text-center text-text-secondary py-6 italic text-sm">No other chats found.</p>
                    ) : (
                        <div className="space-y-1">
                            {filteredChats.map(chat => {
                                const isSelected = selectedTargetId === chat.id;
                                return (
                                    <div 
                                        key={chat.id}
                                        onClick={() => setSelectedTargetId(chat.id)}
                                        className={`flex items-center p-2.5 rounded-lg cursor-pointer transition-all border ${isSelected ? 'bg-blue-600/20 border-blue-500/50 shadow-md' : 'hover:bg-surface-hover border-transparent'}`}
                                    >
                                        <div className="flex-grow min-w-0">
                                            <div className="flex items-center">
                                                <p className={`text-sm truncate font-bold ${isSelected ? 'text-blue-300' : 'text-text-primary'}`}>
                                                    {chat.title}
                                                </p>
                                                {chat.isCharacterModeActive && <UsersIcon className="w-3.5 h-3.5 ml-2 text-fuchsia-400 flex-shrink-0" />}
                                            </div>
                                            <p className="text-[10px] text-text-secondary truncate mt-0.5 opacity-60">
                                                Last updated: {new Date(chat.lastUpdatedAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </BaseModal>
    );
});

export default MoveMessagesModal;
