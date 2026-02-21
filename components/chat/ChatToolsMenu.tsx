
import React, { memo, useCallback, useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useActiveChatStore } from '../../store/useActiveChatStore.ts';
import { useDataStore } from '../../store/useDataStore.ts';
import { useSettingsUI } from '../../store/ui/useSettingsUI.ts';
import { WrenchScrewdriverIcon, CogIcon, BrainIcon } from '../common/Icons.tsx';
import { GeminiSettings } from '../../types.ts';

const ChatToolsMenu: React.FC = memo(() => {
    const { currentChatSession, updateCurrentChatSession } = useActiveChatStore();
    const { updateSettings } = useDataStore();
    const { openActiveMemoryModal, openShadowSetupModal, openStrategySetupModal, openReasoningSetupModal, openMemorySourceModal } = useSettingsUI();
    const [isOpen, setIsOpen] = useState(false);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);

    // Toggle setting helper
    const toggleSetting = useCallback(async (key: keyof GeminiSettings) => {
        if (!currentChatSession) return;
        
        const currentVal = currentChatSession.settings[key];
        const newVal = !currentVal;
        
        const newSettings = { ...currentChatSession.settings, [key]: newVal };
        
        // Optimistic update for UI responsiveness
        await updateCurrentChatSession(s => s ? ({ ...s, settings: newSettings }) : null);
        
        // Persist to DB
        await updateSettings(currentChatSession.id, newSettings);
    }, [currentChatSession, updateCurrentChatSession, updateSettings]);

    // Close menu on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                menuRef.current && 
                !menuRef.current.contains(event.target as Node) && 
                buttonRef.current && 
                !buttonRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    const isAgentActive = currentChatSession?.settings.enableReasoningWorkflow ?? false;
    const isMemoryActive = currentChatSession?.settings.enableLongTermMemory ?? false;
    const isShadowActive = currentChatSession?.settings.enableShadowMode ?? false;
    const isActiveMemoryEnabled = currentChatSession?.settings.isMemoryBoxEnabled ?? false; 
    const isStrategyActive = currentChatSession?.settings.isStrategyToolEnabled ?? false; // Strategy Check

    // Positioning logic for portal
    const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({ opacity: 0 });

    useEffect(() => {
        if (isOpen && buttonRef.current && menuRef.current) {
            const buttonRect = buttonRef.current.getBoundingClientRect();
            // Position above the button
            const bottom = window.innerHeight - buttonRect.top + 8; // 8px spacing
            
            let style: React.CSSProperties = {
                position: 'fixed',
                bottom: bottom,
                opacity: 1,
                zIndex: 50,
            };

            // Heuristic: If button is on the right half of the screen, anchor menu to the right.
            if (buttonRect.left > window.innerWidth / 2) {
                style.right = window.innerWidth - buttonRect.right;
                style.left = 'auto';
            } else {
                style.left = buttonRect.left;
                style.right = 'auto';
            }
            
            setMenuStyle(style);
        }
    }, [isOpen]);

    if (!currentChatSession) return null;

    return (
        <>
            <button
                ref={buttonRef}
                onClick={() => setIsOpen(!isOpen)}
                className={`p-2 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 ${isOpen ? 'text-primary bg-primary/10' : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'}`}
                title="Tools"
                disabled={!currentChatSession}
            >
                <WrenchScrewdriverIcon className="w-5 h-5" />
            </button>

            {isOpen && createPortal(
                <div 
                    ref={menuRef}
                    className="bg-surface border border-border rounded-xl shadow-aurora-lg p-2 min-w-[170px] flex flex-col gap-1 backdrop-blur-xl animate-modal-open"
                    style={menuStyle}
                >
                    {/* Strategy Protocol */}
                    <div className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold transition-all w-full group ${isStrategyActive ? 'bg-amber-500/20 text-amber-300' : 'text-text-secondary hover:bg-surface-hover hover:text-text-primary'}`}>
                        <button onClick={() => toggleSetting('isStrategyToolEnabled')} className="flex-grow text-left flex items-center">
                            <span>Protocol</span>
                        </button>
                        <div className="flex items-center">
                            <button 
                                onClick={(e) => { e.stopPropagation(); openStrategySetupModal(); setIsOpen(false); }} 
                                className={`p-1.5 ml-2 rounded-md hover:bg-white/10 transition-colors ${isStrategyActive ? 'text-amber-300' : 'text-text-secondary'}`}
                                title="Configure Strategic Protocol"
                            >
                                <CogIcon className="w-4 h-4" />
                            </button>
                            <button onClick={() => toggleSetting('isStrategyToolEnabled')} className="ml-2">
                                <div className={`w-2.5 h-2.5 rounded-full transition-all ${isStrategyActive ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]' : 'bg-gray-600'}`}></div>
                            </button>
                        </div>
                    </div>

                    {/* Active Memory Box / User Profile */}
                    <div className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold transition-all w-full group ${isActiveMemoryEnabled ? 'bg-cyan-500/20 text-cyan-300' : 'text-text-secondary hover:bg-surface-hover hover:text-text-primary'}`}>
                        <button onClick={() => toggleSetting('isMemoryBoxEnabled')} className="flex-grow text-left flex items-center">
                            <span>User Profile</span>
                        </button>
                        <div className="flex items-center">
                            <button 
                                onClick={(e) => { e.stopPropagation(); openActiveMemoryModal(); setIsOpen(false); }} 
                                className={`p-1.5 ml-2 rounded-md hover:bg-white/10 transition-colors ${isActiveMemoryEnabled ? 'text-cyan-300' : 'text-text-secondary'}`}
                                title="Configure User Profile"
                            >
                                <CogIcon className="w-4 h-4" />
                            </button>
                            <button onClick={() => toggleSetting('isMemoryBoxEnabled')} className="ml-2">
                                <div className={`w-2.5 h-2.5 rounded-full transition-all ${isActiveMemoryEnabled ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]' : 'bg-gray-600'}`}></div>
                            </button>
                        </div>
                    </div>

                    {/* Agent (Reasoning) */}
                    <div className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold transition-all w-full group ${isAgentActive ? 'bg-fuchsia-500/20 text-fuchsia-300' : 'text-text-secondary hover:bg-surface-hover hover:text-text-primary'}`}>
                        <button onClick={() => toggleSetting('enableReasoningWorkflow')} className="flex-grow text-left flex items-center">
                            <span>Agent</span>
                        </button>
                        <div className="flex items-center">
                            <button 
                                onClick={(e) => { e.stopPropagation(); openReasoningSetupModal(); setIsOpen(false); }} 
                                className={`p-1.5 ml-2 rounded-md hover:bg-white/10 transition-colors ${isAgentActive ? 'text-fuchsia-300' : 'text-text-secondary'}`}
                                title="Configure Agent Reasoning"
                            >
                                <CogIcon className="w-4 h-4" />
                            </button>
                            <button onClick={() => toggleSetting('enableReasoningWorkflow')} className="ml-2">
                                <div className={`w-2.5 h-2.5 rounded-full transition-all ${isAgentActive ? 'bg-fuchsia-400 shadow-[0_0_8px_rgba(232,121,249,0.8)]' : 'bg-gray-600'}`}></div>
                            </button>
                        </div>
                    </div>
                    
                    {/* Mem (RAG) */}
                    <div className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold transition-all w-full group ${isMemoryActive ? 'bg-indigo-500/20 text-indigo-300' : 'text-text-secondary hover:bg-surface-hover hover:text-text-primary'}`}>
                        <button onClick={() => toggleSetting('enableLongTermMemory')} className="flex-grow text-left flex items-center">
                            <span>Mem (RAG)</span>
                        </button>
                        <div className="flex items-center">
                            <button 
                                onClick={(e) => { e.stopPropagation(); openMemorySourceModal(); setIsOpen(false); }} 
                                className={`p-1.5 ml-2 rounded-md hover:bg-white/10 transition-colors ${isMemoryActive ? 'text-indigo-300' : 'text-text-secondary'}`}
                                title="Configure Long Term Memory"
                            >
                                <CogIcon className="w-4 h-4" />
                            </button>
                            <button onClick={() => toggleSetting('enableLongTermMemory')} className="ml-2">
                                <div className={`w-2.5 h-2.5 rounded-full transition-all ${isMemoryActive ? 'bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.8)]' : 'bg-gray-600'}`}></div>
                            </button>
                        </div>
                    </div>

                    {/* Shadow Mode */}
                    <div className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold transition-all w-full group ${isShadowActive ? 'bg-emerald-500/20 text-emerald-300' : 'text-text-secondary hover:bg-surface-hover hover:text-text-primary'}`}>
                        <button onClick={() => toggleSetting('enableShadowMode')} className="flex-grow text-left flex items-center">
                            <span>Shadow</span>
                        </button>
                        <div className="flex items-center">
                            <button
                                onClick={(e) => { e.stopPropagation(); openShadowSetupModal(); setIsOpen(false); }}
                                className={`p-1.5 ml-2 rounded-md hover:bg-white/10 transition-colors ${isShadowActive ? 'text-emerald-300' : 'text-text-secondary'}`}
                                title="Configure Shadow Mode"
                            >
                                <CogIcon className="w-4 h-4" />
                            </button>
                            <button onClick={() => toggleSetting('enableShadowMode')} className="ml-2">
                                <div className={`w-2.5 h-2.5 rounded-full transition-all ${isShadowActive ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'bg-gray-600'}`}></div>
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </>
    );
});

export default ChatToolsMenu;
