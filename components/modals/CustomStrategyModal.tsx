
import React, { useState, useCallback, memo } from 'react';
import { useSettingsUI } from '../../store/ui/useSettingsUI.ts';
import { useDataStore } from '../../store/useDataStore.ts';
import { useTranslation } from '../../hooks/useTranslation.ts';
import BaseModal from '../common/BaseModal.tsx';
import { PlusIcon, CheckIcon, TrashIcon, PencilIcon } from '../common/Icons.tsx';
import { CustomMemoryStrategy } from '../../types.ts';

const CustomStrategyModal: React.FC = memo(() => {
    const { isCustomStrategyModalOpen, closeCustomStrategyModal } = useSettingsUI();
    const { addCustomStrategy, deleteCustomStrategy, updateCustomStrategy, customMemoryStrategies } = useDataStore();
    const { t } = useTranslation();

    const [label, setLabel] = useState('');
    const [description, setDescription] = useState('');
    const [systemMandate, setSystemMandate] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);

    const inputClasses = "bg-input-bg border border-border text-text-primary rounded-input focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-text-secondary/50";

    const handleSave = useCallback(async () => {
        if (!label.trim() || !systemMandate.trim()) return;

        if (editingId) {
             await updateCustomStrategy({
                id: editingId,
                label,
                description: description || "Custom strategy defined by user.",
                systemMandate
            });
        } else {
            const newStrategy: CustomMemoryStrategy = {
                id: `custom_${Date.now()}`,
                label,
                description: description || "Custom strategy defined by user.",
                systemMandate
            };
            await addCustomStrategy(newStrategy);
        }
        
        setLabel('');
        setDescription('');
        setSystemMandate('');
        setEditingId(null);
        closeCustomStrategyModal();
    }, [label, description, systemMandate, addCustomStrategy, updateCustomStrategy, editingId, closeCustomStrategyModal]);

    const handleEdit = useCallback((s: CustomMemoryStrategy) => {
        setLabel(s.label);
        setDescription(s.description);
        setSystemMandate(s.systemMandate);
        setEditingId(s.id);
    }, []);

    const handleCancelEdit = useCallback(() => {
        setLabel('');
        setDescription('');
        setSystemMandate('');
        setEditingId(null);
    }, []);

    const handleDelete = useCallback(async (id: string) => {
        if (window.confirm("Delete this strategy?")) {
            await deleteCustomStrategy(id);
            if (editingId === id) {
                handleCancelEdit();
            }
        }
    }, [deleteCustomStrategy, editingId, handleCancelEdit]);

    const footerButtons = (
        <>
            {editingId ? (
                <button onClick={handleCancelEdit} className="px-5 py-2.5 text-sm font-bold text-text-secondary bg-surface-hover rounded-xl hover:bg-surface-active transition-colors">Cancel Edit</button>
            ) : (
                <button onClick={closeCustomStrategyModal} className="px-5 py-2.5 text-sm font-bold text-text-secondary bg-surface-hover rounded-xl hover:bg-surface-active transition-colors">{t.cancel}</button>
            )}
            <button 
                onClick={handleSave} 
                disabled={!label.trim() || !systemMandate.trim()}
                className="px-6 py-2.5 text-sm font-bold text-white bg-primary rounded-xl hover:shadow-primary-glow flex items-center justify-center transition-all disabled:opacity-50"
            >
                <CheckIcon className="w-4 h-4 mr-1.5" /> {editingId ? "Update" : t.save}
            </button>
        </>
    );

    return (
        <BaseModal
            isOpen={isCustomStrategyModalOpen}
            onClose={closeCustomStrategyModal}
            title={editingId ? "Edit Strategy" : "Custom Memory Strategies"}
            headerIcon={editingId ? <PencilIcon className="w-5 h-5 text-blue-400" /> : <PlusIcon className="w-5 h-5 text-green-400" />}
            footer={footerButtons}
            maxWidth="sm:max-w-xl"
        >
            <div className="space-y-4">
                {/* Existing List */}
                {customMemoryStrategies.length > 0 && !editingId && (
                    <div className="bg-black/20 p-3 rounded-xl border border-border mb-4 max-h-40 overflow-y-auto custom-scrollbar">
                        <label className="text-[10px] font-bold text-text-secondary uppercase tracking-widest mb-2 block opacity-60">Your Strategies</label>
                        <ul className="space-y-2">
                            {customMemoryStrategies.map(s => (
                                <li key={s.id} className="flex justify-between items-center bg-surface-hover/50 p-2 rounded-lg text-sm border border-border">
                                    <span className="text-text-primary font-medium">{s.label}</span>
                                    <div className="flex items-center space-x-1">
                                        <button onClick={() => handleEdit(s)} className="text-blue-400 hover:text-blue-300 p-1.5 hover:bg-blue-500/10 rounded-md transition-colors" title="Edit"><PencilIcon className="w-3.5 h-3.5"/></button>
                                        <button onClick={() => handleDelete(s.id)} className="text-red-400 hover:text-red-300 p-1.5 hover:bg-red-500/10 rounded-md transition-colors" title="Delete"><TrashIcon className="w-3.5 h-3.5"/></button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Form */}
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-text-secondary mb-1 uppercase tracking-wider">Strategy Name (Label)</label>
                        <input 
                            type="text" 
                            value={label} 
                            onChange={e => setLabel(e.target.value)} 
                            placeholder="e.g. Code Assistant"
                            className={`w-full p-2.5 ${inputClasses} text-sm focus:border-green-500`}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-text-secondary mb-1 uppercase tracking-wider">Description (Optional)</label>
                        <input 
                            type="text" 
                            value={description} 
                            onChange={e => setDescription(e.target.value)} 
                            placeholder="Short description for the dropdown..."
                            className={`w-full p-2.5 ${inputClasses} text-sm focus:border-green-500`}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-text-secondary mb-1 uppercase tracking-wider">System Mandate (Instruction)</label>
                        <p className="text-[10px] text-text-secondary mb-2 opacity-60">This instruction is injected into the prompt to tell the model HOW to use the memory search tool.</p>
                        <textarea 
                            value={systemMandate} 
                            onChange={e => setSystemMandate(e.target.value)} 
                            placeholder="e.g. You MUST use 'search_ideal_companion_responses' to find similar code snippets..."
                            className={`w-full p-2.5 ${inputClasses} text-sm h-32 resize-none focus:border-green-500 font-mono leading-relaxed`}
                        />
                    </div>
                </div>
            </div>
        </BaseModal>
    );
});

export default CustomStrategyModal;
