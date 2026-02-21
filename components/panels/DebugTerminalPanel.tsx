
import React, { useState, memo, useEffect } from 'react';
import { useSettingsUI } from '../../store/ui/useSettingsUI.ts';
import { useActiveChatStore } from '../../store/useActiveChatStore.ts';
import { ApiRequestLog } from '../../types.ts';
import { CloseIcon, TrashIcon, BugAntIcon, ChevronDownIcon, ChevronRightIcon, WrenchScrewdriverIcon } from '../common/Icons.tsx';
import { getModelDisplayName } from '../../services/llm/config.ts';
import { useInteractionStore } from '../../store/useInteractionStore.ts';
import { useTranslation } from '../../hooks/useTranslation.ts';

interface LogEntryProps {
  log: ApiRequestLog;
}

const LogEntryComponent: React.FC<LogEntryProps> = ({ log }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const modelName = getModelDisplayName(typeof log.payload.model === 'string' ? log.payload.model : undefined);
  const { t } = useTranslation();

  const isMemoryManager = log.characterName?.includes('Memory Manager');
  const isShadowMode = log.characterName?.includes('Shadow Mode');
  const isToolTrace = log.requestType === 'tool.trace';

  let borderColor = "border-border";
  let textColor = "text-text-secondary";
  let badgeColor = "";
  
  if (isMemoryManager) {
      borderColor = "border-cyan-900/50";
      textColor = "text-cyan-300";
      badgeColor = "bg-cyan-600/50 text-cyan-100";
  } else if (isShadowMode) {
      borderColor = "border-emerald-900/50";
      textColor = "text-emerald-300";
      badgeColor = "bg-emerald-600/50 text-emerald-100";
  } else if (isToolTrace) {
      borderColor = "border-amber-900/50";
      textColor = "text-amber-300";
      badgeColor = "bg-amber-600/50 text-amber-100";
  } else {
      if (log.requestType === 'chat.create') badgeColor = 'bg-blue-600/50 text-blue-200';
      else if (log.requestType === 'chat.sendMessage') badgeColor = 'bg-green-600/50 text-green-200';
      else if (log.requestType === 'files.uploadFile') badgeColor = 'bg-yellow-600/50 text-yellow-200';
      else if (log.requestType === 'files.getFile') badgeColor = 'bg-indigo-600/50 text-indigo-200';
      else badgeColor = 'bg-purple-600/50 text-purple-200';
  }

  const containerBg = isMemoryManager ? "bg-cyan-950/10 hover:bg-cyan-950/20" : 
                      isShadowMode ? "bg-emerald-950/10 hover:bg-emerald-950/20" : 
                      isToolTrace ? "bg-amber-950/10 hover:bg-amber-950/20" :
                      "hover:bg-surface-hover";

  const IconToUse = isToolTrace ? WrenchScrewdriverIcon : (isExpanded ? ChevronDownIcon : ChevronRightIcon);

  return (
    <div className={`border-b ${borderColor} ${containerBg} transition-colors`}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-3 focus:outline-none"
        aria-expanded={isExpanded}
        aria-controls={`log-payload-${log.id}`}
      >
        <div className="flex items-center space-x-2 text-left overflow-hidden">
          <IconToUse className={`w-3.5 h-3.5 flex-shrink-0 ${textColor} ${isToolTrace && isExpanded ? 'rotate-180 transition-transform' : ''}`} />
          <span className={`text-[10px] flex-shrink-0 ${textColor} font-mono`}>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', fractionalSecondDigits: 3 } as any)}</span>
          <span className={`px-2 py-0.5 text-[10px] rounded-full font-bold flex-shrink-0 uppercase tracking-tighter ${badgeColor}`}>
            {log.requestType}
          </span>
          {log.characterName && <span className={`text-[10px] flex-shrink-0 font-bold ${isMemoryManager ? 'text-cyan-400' : (isShadowMode ? 'text-emerald-400' : (isToolTrace ? 'text-amber-400' : 'text-purple-300'))}`}>
            ({log.characterName})
          </span>}
          {log.apiSessionId && !isMemoryManager && !isToolTrace && (
            <span className="text-[10px] text-text-secondary opacity-50 truncate" title={log.apiSessionId}>
              ID: {log.apiSessionId.substring(0,8)}...
            </span>
          )}
        </div>
        {!isToolTrace && <span className="text-[10px] text-text-secondary opacity-60 flex-shrink-0 ml-2 font-medium">{t.model}: {modelName}</span>}
      </button>
      {isExpanded && (
        <div id={`log-payload-${log.id}`} className="p-3 bg-black/40 border-t border-border/20">
           {log.apiSessionId && !isToolTrace && (
            <p className="text-[10px] text-cyan-500 mb-2 font-bold uppercase tracking-widest opacity-80">
              <span className="mr-2">{t.fullApiSessionId}</span> <span className="font-mono break-all">{log.apiSessionId}</span>
            </p>
          )}
          <pre className={`text-[11px] whitespace-pre-wrap break-all bg-black/30 p-3 rounded-xl max-h-96 overflow-auto custom-scrollbar leading-relaxed ${isMemoryManager ? 'text-cyan-100 border border-cyan-900/30' : (isToolTrace ? 'text-amber-100 border border-amber-900/30' : 'text-text-primary/90')}`}>
            <code>{JSON.stringify(log.payload, null, 2).replace(/\\n/g, '\n')}</code>
          </pre>
        </div>
      )}
    </div>
  );
};

const LogEntry = memo(LogEntryComponent);

const DebugTerminalPanel: React.FC = memo(() => {
  const { currentChatSession } = useActiveChatStore();
  const { clearApiLogs } = useInteractionStore();
  const { isDebugTerminalOpen, closeDebugTerminal } = useSettingsUI();
  const { t } = useTranslation();
  const [areButtonsDisabled, setAreButtonsDisabled] = useState(true);

  useEffect(() => {
    if (isDebugTerminalOpen) {
      setAreButtonsDisabled(true);
      const timerId = setTimeout(() => {
        setAreButtonsDisabled(false);
      }, 500);
      return () => clearTimeout(timerId);
    }
  }, [isDebugTerminalOpen]);

  if (!isDebugTerminalOpen || !currentChatSession) return null;

  const logs = currentChatSession.apiRequestLogs || [];

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex justify-center items-center p-4 backdrop-blur-md transition-opacity duration-300" onClick={closeDebugTerminal}>
      <div className="bg-surface border border-border text-text-primary p-0 rounded-3xl shadow-aurora-lg w-full sm:max-w-2xl max-h-[90vh] flex flex-col relative overflow-hidden animate-modal-open" onClick={(e) => e.stopPropagation()}>
        <header className="flex items-center justify-between p-5 border-b border-border sticky top-0 bg-surface-hover/80 backdrop-blur-xl z-10">
          <div className="flex items-center">
            <BugAntIcon className="w-6 h-6 mr-3 text-orange-400" />
            <h2 className="text-xl font-bold tracking-tight text-text-primary">{t.apiRequestLog}</h2>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => clearApiLogs()}
              title={t.clearLogs}
              disabled={areButtonsDisabled || logs.length === 0}
              className="p-2 text-text-secondary bg-surface-active rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:text-red-400 hover:bg-red-500/10"
            >
              <TrashIcon className="w-5 h-5" />
            </button>
            <button 
                onClick={closeDebugTerminal} 
                disabled={areButtonsDisabled}
                className="p-2 text-text-secondary hover:text-text-primary rounded-full transition-all hover:bg-surface-active disabled:opacity-60"
                aria-label={t.close}
            >
              <CloseIcon className="w-6 h-6" />
            </button>
          </div>
        </header>
        <div className="px-5 pt-3 pb-2 bg-surface-hover/30">
            <p className="text-[10px] font-bold text-text-secondary uppercase tracking-widest opacity-60">{t.showingLogsFor} <span className="text-text-primary">{currentChatSession.title}</span></p>
        </div>

        <div className={`flex-1 min-h-0 overflow-y-auto border-t border-border ${areButtonsDisabled ? 'pointer-events-none opacity-60' : ''} custom-scrollbar`}>
          {logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 opacity-30">
                <BugAntIcon className="w-12 h-12 mb-4" />
                <p className="text-sm italic">{t.noLogsYet}</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {logs.slice().reverse().map(log => ( 
                <LogEntry key={log.id} log={log} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

export default DebugTerminalPanel;
