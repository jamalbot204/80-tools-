
import React, { useState, useCallback, memo, useRef } from 'react';
import { useSettingsUI } from '../../store/ui/useSettingsUI.ts';
import { usePromptButtonStore } from '../../store/usePromptButtonStore.ts';
import { useConfirmationUI } from '../../store/ui/useConfirmationUI.ts'; 
import { PromptButton } from '../../types.ts';
import { WrenchScrewdriverIcon, PlusIcon, TrashIcon, PencilIcon, GripVerticalIcon, CheckIcon, CloseIcon } from '../common/Icons.tsx';
import BaseModal from '../common/BaseModal.tsx';

const PromptButtonManagerModal: React.FC = memo(() => {
    const { isPromptButtonManagerOpen, closePromptButtonManager } = useSettingsUI();
    const { promptButtons, addPromptButton, updatePromptButton, reorderPromptButtons } = usePromptButtonStore();
    const { requestDeletePromptButtonConfirmation } = useConfirmationUI(); 

    const [label, setLabel] = useState('');
    const [content, setContent] = useState('');
    const [action, setAction] = useState<'insert' | 'send'>('insert');
    const [editingId, setEditingId] = useState<string | null>(null);

    const inputClasses = "bg-input-bg border border-border text-text-primary rounded-input focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-text-secondary/50";

    // Drag State
    const dragItem = useRef<number | null>(null);
    const dragOverItem = useRef<number | null>(null);

    const handleSave = useCallback(async () => {
        if (!label.trim() || !content.trim()) return;

        if (editingId) {
            await updatePromptButton(editingId, { label, content, action });
        } else {
            await addPromptButton(label, content, action);
        }
        
        // Reset form
        setLabel('');
        setContent('');
        setAction('insert');
        setEditingId(null);
    }, [label, content, action, editingId, addPromptButton, updatePromptButton]);

    const handleEdit = useCallback((btn: PromptButton) => {
        setLabel(btn.label);
        setContent(btn.content);
        setAction(btn.action);
        setEditingId(btn.id);
    }, []);

    const handleCancelEdit = useCallback(() => {
        setLabel('');
        setContent('');
        setAction('insert');
        setEditingId(null);
    }, []);

    const handleDelete = useCallback((e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        e.preventDefault();
        requestDeletePromptButtonConfirmation(id);
    }, [requestDeletePromptButtonConfirmation]);

    // Drag Handlers
    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, position: number) => {
        dragItem.current = position;
        e.dataTransfer.effectAllowed = 'move';
        if (e.currentTarget.parentElement) {
            e.dataTransfer.setDragImage(e.currentTarget.parentElement, 20, 20);
        }
    };

    const handleDragEnter = (e: React.DragEvent<HTMLDivElement>, position: number) => {
        dragOverItem.current = position;
        if (dragItem.current !== null && dragItem.current !== position) {
            const newOrder = [...promptButtons];
            const draggedItem = newOrder[dragItem.current];
            newOrder.splice(dragItem.current, 1);
            newOrder.splice(position, 0, draggedItem);
            dragItem.current = position;
            reorderPromptButtons(newOrder); // Optimistic Update
        }
    };

    const handleDragEnd = () => {
        dragItem.current = null;
        dragOverItem.current = null;
    };

    const footerButtons = (
        <button onClick={closePromptButtonManager} className="px-5 py-2.5 text-sm font-bold text-text-secondary bg-surface-hover rounded-xl hover:bg-surface-active transition-colors">Close</button>
    );

    return (
        <BaseModal
            isOpen={isPromptButtonManagerOpen}
            onClose={closePromptButtonManager}
            title="Quick Action Buttons"
            headerIcon={<WrenchScrewdriverIcon className="w-5 h-5 text-indigo-400" />}
            footer={footerButtons}
            maxWidth="sm:max-w-xl"
        >
            <div className="space-y-4">
                {/* List */}
                <div className="bg-black/20 p-2 rounded-xl border border-border max-h-60 overflow-y-auto custom-scrollbar space-y-2">
                    {promptButtons.length === 0 && <p className="text-center text-text-secondary py-4 italic text-xs">No buttons created yet.</p>}
                    {promptButtons.map((btn, idx) => (
                        <div 
                            key={btn.id}
                            onDragEnter={(e) => handleDragEnter(e, idx)}
                            onDragOver={(e) => e.preventDefault()}
                            className="flex items-center p-2.5 bg-surface rounded-lg hover:bg-surface-hover group border border-transparent hover:border-border transition-all"
                        >
                            <div 
                                className="text-text-secondary mr-2 cursor-grab active:cursor-grabbing p-1 hover:text-text-primary transition-colors"
                                draggable
                                onDragStart={(e) => handleDragStart(e, idx)}
                                onDragEnd={handleDragEnd}
                            >
                                <GripVerticalIcon className="w-4 h-4" />
                            </div>
                            
                            <div className="flex-grow min-w-0 mr-2">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-bold text-text-primary">{btn.label}</span>
                                    <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border ${btn.action === 'send' ? 'text-emerald-400 border-emerald-500/30 bg-emerald-900/20' : 'text-indigo-400 border-indigo-500/30 bg-indigo-900/20'}`}>
                                        {btn.action}
                                    </span>
                                </div>
                                <p className="text-xs text-text-secondary truncate mt-0.5 opacity-60">{btn.content}</p>
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                    onClick={() => handleEdit(btn)} 
                                    className="p-1.5 text-blue-400 hover:bg-blue-500/10 rounded-md transition-colors"
                                    title="Edit"
                                >
                                    <PencilIcon className="w-3.5 h-3.5"/>
                                </button>
                                <button 
                                    onClick={(e) => handleDelete(e, btn.id)} 
                                    className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-md transition-colors"
                                    title="Delete"
                                >
                                    <TrashIcon className="w-3.5 h-3.5"/>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Editor */}
                <div className="bg-surface-hover p-4 rounded-xl border border-border relative animate-fade-in">
                    <h4 className="text-xs font-bold text-text-secondary uppercase tracking-widest mb-4 flex items-center opacity-60">
                        {editingId ? <PencilIcon className="w-3.5 h-3.5 mr-2 text-blue-400"/> : <PlusIcon className="w-3.5 h-3.5 mr-2 text-green-400"/>}
                        {editingId ? "Edit Button" : "Create New Button"}
                    </h4>
                    
                    <div className="grid grid-cols-3 gap-4 mb-4">
                        <div className="col-span-2">
                            <label className="block text-[10px] font-bold text-text-secondary mb-1 uppercase tracking-wider">Label</label>
                            <input 
                                type="text" 
                                value={label} 
                                onChange={e => setLabel(e.target.value)} 
                                placeholder="e.g. Fix Grammar"
                                className={`w-full p-2.5 ${inputClasses} text-sm`}
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-text-secondary mb-1 uppercase tracking-wider">Type</label>
                            <select 
                                value={action} 
                                onChange={e => setAction(e.target.value as any)}
                                className={`w-full p-2.5 ${inputClasses} text-sm`}
                            >
                                <option value="insert" className="bg-surface">Insert Text</option>
                                <option value="send" className="bg-surface">Send Now</option>
                            </select>
                        </div>
                    </div>
                    
                    <div className="mb-4">
                        <label className="block text-[10px] font-bold text-text-secondary mb-1 uppercase tracking-wider">Content / Prompt</label>
                        <textarea 
                            value={content} 
                            onChange={e => setContent(e.target.value)} 
                            placeholder="e.g. Please fix the grammar in the following text:"
                            className={`w-full p-2.5 ${inputClasses} text-sm h-24 resize-none leading-relaxed`}
                        />
                    </div>

                    <div className="flex justify-end gap-3">
                        {editingId && <button onClick={handleCancelEdit} className="px-4 py-2 text-xs font-bold text-text-secondary bg-surface rounded-lg hover:bg-surface-active transition-colors">Cancel</button>}
                        <button 
                            onClick={handleSave} 
                            disabled={!label.trim() || !content.trim()}
                            className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 flex items-center transition-all shadow-lg shadow-indigo-900/20 disabled:opacity-50"
                        >
                            <CheckIcon className="w-3.5 h-3.5 mr-1.5" />
                            {editingId ? "Update" : "Create"}
                        </button>
                    </div>
                </div>
            </div>
        </BaseModal>
    );
});

export default PromptButtonManagerModal;
