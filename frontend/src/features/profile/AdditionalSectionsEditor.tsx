import React, { useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronRight } from 'lucide-react';
import { ADDITIONAL_SECTIONS_META } from '@shared/constants';
import type { AdditionalSectionKey, GenericEntryItem } from '@shared/types';

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

interface Props {
  data: Partial<Record<AdditionalSectionKey, GenericEntryItem[]>>;
  onChange: (next: Partial<Record<AdditionalSectionKey, GenericEntryItem[]>>) => void;
}

export const AdditionalSectionsEditor: React.FC<Props> = ({ data, onChange }) => {
  const [expanded, setExpanded] = useState<string>('publications');

  const addEntry = (key: AdditionalSectionKey) => {
    const current = data[key] || [];
    onChange({
      ...data,
      [key]: [...current, { id: uid(), title: '', organization: '', startDate: '', endDate: '', description: '', bullets: [], tags: [] }],
    });
    setExpanded(key);
  };

  const updateEntry = (key: AdditionalSectionKey, id: string, patch: Partial<GenericEntryItem>) => {
    const current = data[key] || [];
    onChange({
      ...data,
      [key]: current.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    });
  };

  const removeEntry = (key: AdditionalSectionKey, id: string) => {
    const current = data[key] || [];
    onChange({ ...data, [key]: current.filter((e) => e.id !== id) });
  };

  return (
    <div className="space-y-2.5">
      <div className="mb-4">
        <h3 className="font-bold text-base text-midnight dark:text-white">24 Additional Professional Sections</h3>
        <p className="text-xs text-slate-500">Expand any section to add unlimited entries — empty sections stay neatly hidden from your CV.</p>
      </div>

      {ADDITIONAL_SECTIONS_META.map((meta) => {
        const items = data[meta.key] || [];
        const isOpen = expanded === meta.key;
        return (
          <div key={meta.key} className="rounded-2xl border border-slate-200 bg-white overflow-hidden dark:border-white/10 dark:bg-slate-900">
            <div className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60" onClick={() => setExpanded(isOpen ? '' : meta.key)}>
              <div className="flex items-center gap-2.5 min-w-0">
                {isOpen ? <ChevronDown size={15} className="text-indigoBrand" /> : <ChevronRight size={15} className="text-slate-400" />}
                <div>
                  <span className="text-sm font-bold text-midnight dark:text-white">{meta.label}</span>
                  {items.length > 0 && (
                    <span className="ml-2 rounded-full bg-lavenderSoft px-2 py-0.5 text-[10px] font-bold text-indigoBrand dark:bg-indigoBrand/20 dark:text-violetElectric">
                      {items.length}
                    </span>
                  )}
                  <p className="text-[11px] text-slate-400">{meta.description}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); addEntry(meta.key); }}
                className="btn-secondary py-1 px-2.5 text-[11px]"
              >
                <Plus size={12} /> Add
              </button>
            </div>

            {isOpen && (
              <div className="border-t border-slate-100 p-4 space-y-3 dark:border-white/10">
                {items.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-2">No entries yet. Click Add to include {meta.label.toLowerCase()} in your profile.</p>
                ) : (
                  items.map((item) => (
                    <div key={item.id} className="rounded-xl bg-slate-50 p-3.5 space-y-2.5 dark:bg-slate-800/60">
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <input className="input-field py-2 text-xs" placeholder={meta.titlePlaceholder} value={item.title} onChange={(e) => updateEntry(meta.key, item.id, { title: e.target.value })} />
                        <input className="input-field py-2 text-xs" placeholder={meta.orgPlaceholder} value={item.organization || ''} onChange={(e) => updateEntry(meta.key, item.id, { organization: e.target.value })} />
                      </div>
                      <div className="grid gap-2.5 sm:grid-cols-3">
                        <input className="input-field py-2 text-xs" placeholder="Start date (e.g., 2023)" value={item.startDate || ''} onChange={(e) => updateEntry(meta.key, item.id, { startDate: e.target.value })} />
                        <input className="input-field py-2 text-xs" placeholder="End date / Present" value={item.endDate || ''} onChange={(e) => updateEntry(meta.key, item.id, { endDate: e.target.value })} />
                        <input className="input-field py-2 text-xs" placeholder="Reference URL (optional)" value={item.url || ''} onChange={(e) => updateEntry(meta.key, item.id, { url: e.target.value })} />
                      </div>
                      <textarea rows={2} className="input-field py-2 text-xs" placeholder="Details, summary, or impact…" value={item.description || ''} onChange={(e) => updateEntry(meta.key, item.id, { description: e.target.value })} />
                      <div className="flex justify-end">
                        <button type="button" onClick={() => removeEntry(meta.key, item.id)} className="inline-flex items-center gap-1 text-xs font-semibold text-rose-500 hover:underline">
                          <Trash2 size={13} /> Remove
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
