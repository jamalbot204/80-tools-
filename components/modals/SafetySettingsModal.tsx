import React, { useState, useEffect, memo, useCallback } from 'react';
import { SafetySetting, HarmCategory, HarmBlockThreshold } from '../../types.ts';
import { DEFAULT_SAFETY_SETTINGS, HARM_CATEGORY_LABELS } from '../../constants.ts';
import { CloseIcon, ShieldCheckIcon } from '../common/Icons.tsx';
import { useTranslation } from '../../hooks/useTranslation.ts';

interface SafetySettingsModalProps {
  isOpen: boolean;
  currentSafetySettings: SafetySetting[];
  onClose: () => void;
  onApply: (newSafetySettings: SafetySetting[]) => void;
}

const sliderLevels: (HarmBlockThreshold | 'OFF')[] = [
  'OFF',
  HarmBlockThreshold.BLOCK_NONE,
  HarmBlockThreshold.BLOCK_ONLY_HIGH,
  HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
];

const allCategories = Object.values(HarmCategory).filter(cat => cat !== HarmCategory.HARM_CATEGORY_UNSPECIFIED);

const SafetySettingsModal: React.FC<SafetySettingsModalProps> = memo(({ isOpen, currentSafetySettings, onClose, onApply }) => {
  const { t } = useTranslation();
  const [localSettingsMap, setLocalSettingsMap] = useState<Record<HarmCategory, HarmBlockThreshold | 'OFF'>>({} as any);
  const [areButtonsDisabled, setAreButtonsDisabled] = useState(true);

  // Translation mappings
  const sliderLabels: Record<string, string> = {
    'OFF': t.off,
    [HarmBlockThreshold.BLOCK_NONE]: t.blockNone,
    [HarmBlockThreshold.BLOCK_ONLY_HIGH]: t.blockFew,
    [HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE]: t.blockSome,
    [HarmBlockThreshold.BLOCK_LOW_AND_ABOVE]: t.blockMost,
  };

  useEffect(() => {
    if (isOpen) {
      setAreButtonsDisabled(true);
      const timerId = setTimeout(() => {
        setAreButtonsDisabled(false);
      }, 500);

      const initialMap: Record<HarmCategory, HarmBlockThreshold | 'OFF'> = {} as any;
      allCategories.forEach(category => {
        const existingSetting = currentSafetySettings.find(s => s.category === category);
        initialMap[category] = existingSetting ? existingSetting.threshold : 'OFF';
      });
      setLocalSettingsMap(initialMap);

      return () => clearTimeout(timerId);
    }
  }, [isOpen, currentSafetySettings]);

  const handleSliderChange = useCallback((category: HarmCategory, value: number) => {
    const newThreshold = sliderLevels[value];
    setLocalSettingsMap(prev => ({ ...prev, [category]: newThreshold }));
  }, []);

  const handleResetDefaults = useCallback(() => {
    const defaultMap = Object.fromEntries(
      DEFAULT_SAFETY_SETTINGS.map(s => [s.category, s.threshold])
    ) as Record<HarmCategory, HarmBlockThreshold>;
    setLocalSettingsMap(defaultMap);
  }, []);

  const handleSubmit = useCallback(() => {
    const newSafetySettings: SafetySetting[] = Object.entries(localSettingsMap)
      .filter(([, threshold]) => threshold !== 'OFF')
      .map(([category, threshold]) => ({
        category: category as HarmCategory,
        threshold: threshold as HarmBlockThreshold,
      }));
    onApply(newSafetySettings);
    onClose();
  }, [onApply, localSettingsMap, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex justify-center items-center p-4 backdrop-blur-md transition-opacity duration-300" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="safety-modal-title">
      <div className="bg-surface border border-border p-0 rounded-3xl shadow-aurora-lg w-full sm:max-w-md max-h-[90vh] flex flex-col text-text-primary relative overflow-hidden animate-modal-open" onClick={(e) => e.stopPropagation()}>
        
        {/* Header */}
        <div className="p-5 flex justify-between items-center bg-surface-hover/50 border-b border-border">
            <h2 id="safety-modal-title" className="text-xl font-bold text-text-primary flex items-center tracking-tight">
                <ShieldCheckIcon className="w-5 h-5 mr-3 text-red-500" />
                {t.runSafetySettings}
            </h2>
            <button
                onClick={onClose}
                disabled={areButtonsDisabled}
                className="text-text-secondary p-2 rounded-full hover:bg-surface-active hover:text-text-primary transition-colors disabled:opacity-60"
                aria-label={t.close}
            >
                <CloseIcon className="w-6 h-6" />
            </button>
        </div>

        {/* Content */}
        <div className="flex-grow overflow-y-auto p-6 space-y-6 custom-scrollbar">
            <p className="text-sm text-text-secondary leading-relaxed">
                {t.safetySettingsDesc}
            </p>

            <div className="space-y-4">
                {allCategories.map(category => {
                    const currentThreshold = localSettingsMap[category] || 'OFF';
                    const sliderValue = sliderLevels.indexOf(currentThreshold);
                    return (
                    <div key={category} className="relative p-4 rounded-r-xl rounded-l-md border border-border border-l-4 border-l-red-500 bg-gradient-to-r from-red-500/5 to-transparent flex flex-col gap-3 group transition-all hover:bg-black/20">
                        <div className="flex justify-between items-center">
                            <label htmlFor={`safety-slider-${category}`} className="text-sm font-bold text-text-primary group-hover:text-red-400 transition-colors">
                                {HARM_CATEGORY_LABELS[category]}
                            </label>
                            <span className="text-[10px] font-bold text-red-300 bg-red-500/10 px-2 py-1 rounded border border-red-500/20 uppercase tracking-widest">
                                {sliderLabels[currentThreshold]}
                            </span>
                        </div>
                        <input
                            type="range"
                            id={`safety-slider-${category}`}
                            min="0"
                            max={sliderLevels.length - 1}
                            step="1"
                            value={sliderValue}
                            onChange={(e) => handleSliderChange(category, parseInt(e.target.value, 10))}
                            disabled={areButtonsDisabled}
                            className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-red-500 hover:accent-red-400 transition-all"
                        />
                    </div>
                    );
                })}
            </div>
            
            <div className="bg-red-950/10 p-3 rounded-lg border border-red-500/20">
                <p className="text-[10px] text-red-400/80 italic text-center">
                    {t.safetyTerms}
                </p>
            </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border bg-surface-hover/50 flex flex-col sm:flex-row justify-between items-center gap-4">
            <button
                onClick={handleResetDefaults}
                type="button"
                disabled={areButtonsDisabled}
                className="px-4 py-2 text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors disabled:opacity-60"
            >
                {t.resetDefaults}
            </button>
            <div className="flex gap-3 w-full sm:w-auto">
                <button
                    onClick={onClose}
                    type="button"
                    disabled={areButtonsDisabled}
                    className="flex-1 sm:flex-none px-6 py-2.5 text-sm font-bold text-text-secondary bg-surface-hover rounded-xl hover:bg-surface-active transition-all disabled:opacity-60 border border-border"
                >
                    {t.cancel}
                </button>
                <button
                    onClick={handleSubmit}
                    type="button"
                    disabled={areButtonsDisabled}
                    className="flex-1 sm:flex-none px-8 py-2.5 text-sm font-bold text-white bg-red-600 rounded-xl hover:shadow-[0_0_15px_rgba(239,68,68,0.4)] transition-all disabled:opacity-60"
                >
                    {t.apply}
                </button>
            </div>
        </div>
      </div>
    </div>
  );
});

export default SafetySettingsModal;