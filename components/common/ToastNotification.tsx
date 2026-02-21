
import React, { useEffect, memo } from 'react';
import { useToastStore } from '../../store/useToastStore.ts';
import { CheckCircleIcon, XCircleIcon, CloseIcon as CloseButtonIcon } from './Icons.tsx';

const ToastNotification: React.FC = memo(() => {
  const { toastInfo, hideToast } = useToastStore();

  useEffect(() => {
    if (toastInfo) {
      const timer = setTimeout(() => {
        hideToast();
      }, toastInfo.duration || 2000);
      return () => clearTimeout(timer);
    }
  }, [toastInfo, hideToast]);

  if (!toastInfo) {
    return null;
  }
  
  const { message, type } = toastInfo;
  
  // Use slightly tailored semantic colors for toast to ensure visibility
  // Success: Green, Error: Red. These are standard and usually override theme logic slightly for alert visibility.
  const bgColor = type === 'success' 
      ? 'bg-green-600/95 dark:bg-green-700/90 border-green-500/50' 
      : 'bg-red-600/95 dark:bg-red-700/90 border-red-500/50';
      
  const IconComponent = type === 'success' ? CheckCircleIcon : XCircleIcon;

  return (
    <div 
      className={`fixed top-5 left-1/2 transform -translate-x-1/2 z-[100] px-4 py-3 rounded-lg shadow-2xl flex items-center space-x-3 text-white ${bgColor} border backdrop-blur-md transition-all duration-300 ease-in-out`}
      role="alert"
      aria-live="assertive"
    >
      <IconComponent className="w-5 h-5 flex-shrink-0" />
      <span className="flex-grow text-sm font-medium">{message}</span>
      <button
        onClick={hideToast}
        className="p-1 -mr-1 rounded-full transition-colors hover:bg-black/10 focus:outline-none focus:ring-2 focus:ring-white/50"
        aria-label="Close notification"
      >
        <CloseButtonIcon className="w-4 h-4" />
      </button>
    </div>
  );
});

export default ToastNotification;
