
import React, { useEffect, useState, ReactNode, memo } from 'react';
import { CloseIcon } from './Icons.tsx';
import { useTranslation } from '../../hooks/useTranslation.ts';

interface BaseModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: ReactNode;
    headerIcon?: ReactNode;
    children: ReactNode;
    footer?: ReactNode;
    maxWidth?: string;
    disableBackdropClick?: boolean;
}

const BaseModal: React.FC<BaseModalProps> = memo(({
    isOpen,
    onClose,
    title,
    headerIcon,
    children,
    footer,
    maxWidth = "sm:max-w-xl",
    disableBackdropClick = false
}) => {
    const { t } = useTranslation();
    const [isTransitioning, setIsTransitioning] = useState(true);

    useEffect(() => {
        if (isOpen) {
            setIsTransitioning(true);
            const timer = setTimeout(() => setIsTransitioning(false), 300);
            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 bg-black/70 z-50 flex justify-center items-center p-4 backdrop-blur-md transition-opacity duration-300"
            role="dialog"
            aria-modal="true"
            onClick={disableBackdropClick ? undefined : onClose}
        >
            <div 
                className={`bg-surface border border-border text-text-primary p-6 sm:p-8 rounded-3xl shadow-aurora-lg w-full ${maxWidth} max-h-[90vh] flex flex-col relative overflow-hidden animate-modal-open`}
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex justify-between items-center mb-6 flex-shrink-0">
                    <h2 className="text-xl font-bold text-text-primary flex items-center tracking-tight">
                        {headerIcon && <span className="mr-3 flex items-center opacity-80">{headerIcon}</span>}
                        {title}
                    </h2>
                    <button
                        onClick={onClose}
                        disabled={isTransitioning}
                        className="text-text-secondary p-2 rounded-full hover:text-text-primary hover:bg-surface-active transition-all disabled:opacity-50"
                        aria-label={t.close}
                    >
                        <CloseIcon className="w-6 h-6" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-grow min-h-0 overflow-y-auto custom-scrollbar pr-2 mb-2">
                    <fieldset disabled={isTransitioning} className="contents">
                        <div className="text-sm sm:text-base leading-relaxed text-text-secondary">
                            {children}
                        </div>
                    </fieldset>
                </div>

                {/* Footer */}
                {footer && (
                    <div className="flex justify-end items-center pt-6 border-t border-border mt-4 flex-shrink-0 gap-3">
                        {React.Children.map(footer, child => {
                            if (React.isValidElement(child)) {
                                return React.cloneElement(child as React.ReactElement<any>, { 
                                    className: `px-5 py-2.5 rounded-xl font-bold transition-all active:scale-95 ${(child.props as any).className || ''}`,
                                    disabled: isTransitioning || (child.props as any).disabled 
                                });
                            }
                            return child;
                        })}
                    </div>
                )}
            </div>
        </div>
    );
});

export default BaseModal;
