import React from 'react';
import { Plus, Trash2, ChevronUp, ChevronDown, Eye, EyeOff } from 'lucide-react';
import type { CustomFieldDefinition, CustomFieldType, CustomSection } from '@shared/types';

const FIELD_TYPES: { value: CustomFieldType; label: string }[] = [
  { value: 'text', label: 'Text' },
  { value: 'long-text', label: 'Long Text' },
  { value: 'number', label: 'Number' },
  { value: 'date', label: 'Date' },
  { value: 'url', label: 'URL' },
  { value: 'email', label: 'Email' },
  { value: 'select', label: 'Select Dropdown' },
  { value: 'multi-select', label: 'Multi-select' },
  { value: 'checkbox', label: 'Checkbox' },
  { value: 'repeatable-list', label: 'Repeatable List (comma/newline)' },
  { value: 'rich-text', label: 'Rich Text' },
];

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

interface Props {
  sections: CustomSection[];
  onChange: (next: CustomSection[]) => void;
}

export const CustomSectionsEditor: React.FC<Props> = ({ sections, onChange }) => {
  const addSection = () => {
    onChange([
      ...sections,
      {
        id: uid(),
        title: 'Custom Section',
        placement: 'main',
        hidden: false,
        featured: false,
        fields: [{ id: uid(), label: 'Field 1', type: 'text', value: '' }],
        entries: [],
      },
    ]);
  };

  const updateSection = (id: string, patch: Partial<CustomSection>) => {
    onChange(sections.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const removeSection = (id: string) => {
    onChange(sections.filter((s) => s.id !== id));
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const next = [...sections];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  };

  const addField = (secId: string) => {
    const sec = sections.find((s) => s.id === secId);
    if (!sec) return;
    updateSection(secId, {
      fields: [...sec.fields, { id: uid(), label: 'New Field', type: 'text', value: '' }],
    });
  };

  const updateField = (secId: string, fieldId: string, patch: Partial<CustomFieldDefinition>) => {
    const sec = sections.find((s) => s.id === secId);
    if (!sec) return;
    updateSection(secId, {
      fields: sec.fields.map((f) => (f.id === fieldId ? { ...f, ...patch } : f)),
    });
  };

  const removeField = (secId: string, fieldId: string) => {
    const sec = sections.find((s) => s.id === secId);
    if (!sec) return;
    updateSection(secId, { fields: sec.fields.filter((f) => f.id !== fieldId) });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-base text-midnight dark:text-white">Custom Sections & Dynamic Fields</h3>
          <p className="text-xs text-slate-500">Create unlimited custom sections using text, dates, URLs, dropdowns, checkboxes, repeatable lists & more.</p>
        </div>
        <button type="button" onClick={addSection} className="btn-primary py-2 text-xs">
          <Plus size={14} /> Add Custom Section
        </button>
      </div>

      {sections.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500 dark:border-slate-700">
          No custom sections yet. Click <strong>Add Custom Section</strong> to add portfolio highlights, clinical logs, security clearances, or any bespoke field.
        </div>
      )}

      {sections.map((sec, idx) => (
        <div key={sec.id} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 dark:border-white/10 dark:bg-slate-900">
          <div className="flex flex-wrap items-center gap-2.5 justify-between">
            <div className="flex flex-1 min-w-[200px] items-center gap-2">
              <input
                className="input-field py-2 text-sm font-bold"
                value={sec.title}
                onChange={(e) => updateSection(sec.id, { title: e.target.value })}
                placeholder="Section Heading"
              />
              <select
                className="input-field py-2 text-xs w-32"
                value={sec.placement || 'main'}
                onChange={(e) => updateSection(sec.id, { placement: e.target.value as 'main' | 'sidebar' })}
              >
                <option value="main">Main Column</option>
                <option value="sidebar">Sidebar</option>
              </select>
            </div>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => moveSection(idx, -1)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><ChevronUp size={15} /></button>
              <button type="button" onClick={() => moveSection(idx, 1)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><ChevronDown size={15} /></button>
              <button type="button" onClick={() => updateSection(sec.id, { hidden: !sec.hidden })} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100" title="Show/Hide">
                {sec.hidden ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
              <button type="button" onClick={() => removeSection(sec.id)} className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"><Trash2 size={15} /></button>
            </div>
          </div>

          <div className="space-y-3">
            {sec.fields.map((f) => (
              <div key={f.id} className="grid gap-2.5 rounded-xl bg-slate-50 p-3 sm:grid-cols-12 dark:bg-slate-800/60">
                <div className="sm:col-span-3">
                  <input
                    className="input-field py-1.5 text-xs"
                    placeholder="Field label"
                    value={f.label}
                    onChange={(e) => updateField(sec.id, f.id, { label: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-3">
                  <select
                    className="input-field py-1.5 text-xs"
                    value={f.type}
                    onChange={(e) => updateField(sec.id, f.id, { type: e.target.value as CustomFieldType })}
                  >
                    {FIELD_TYPES.map((ft) => (
                      <option key={ft.value} value={ft.value}>{ft.label}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-5">
                  {f.type === 'long-text' || f.type === 'rich-text' ? (
                    <textarea
                      rows={2}
                      className="input-field py-1.5 text-xs"
                      value={String(f.value || '')}
                      onChange={(e) => updateField(sec.id, f.id, { value: e.target.value })}
                      placeholder="Enter text…"
                    />
                  ) : f.type === 'checkbox' ? (
                    <label className="flex items-center gap-2 text-xs pt-1.5">
                      <input
                        type="checkbox"
                        checked={Boolean(f.value)}
                        onChange={(e) => updateField(sec.id, f.id, { value: e.target.checked })}
                      />
                      Enabled / Yes
                    </label>
                  ) : f.type === 'repeatable-list' ? (
                    <input
                      className="input-field py-1.5 text-xs"
                      placeholder="Comma-separated items"
                      value={Array.isArray(f.value) ? f.value.join(', ') : String(f.value || '')}
                      onChange={(e) => updateField(sec.id, f.id, { value: e.target.value.split(',').map((x) => x.trim()).filter(Boolean) })}
                    />
                  ) : f.type === 'select' || f.type === 'multi-select' ? (
                    <div className="space-y-1">
                      <input
                        className="input-field py-1 text-[11px]"
                        placeholder="Options (comma-separated)"
                        value={(f.options || []).join(', ')}
                        onChange={(e) => updateField(sec.id, f.id, { options: e.target.value.split(',').map((x) => x.trim()).filter(Boolean) })}
                      />
                      <input
                        className="input-field py-1.5 text-xs"
                        placeholder="Selected value"
                        value={String(f.value || '')}
                        onChange={(e) => updateField(sec.id, f.id, { value: e.target.value })}
                      />
                    </div>
                  ) : (
                    <input
                      type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : f.type === 'email' ? 'email' : f.type === 'url' ? 'url' : 'text'}
                      className="input-field py-1.5 text-xs"
                      placeholder={`Enter ${f.label}`}
                      value={String(f.value || '')}
                      onChange={(e) => updateField(sec.id, f.id, { value: e.target.value })}
                    />
                  )}
                </div>
                <div className="sm:col-span-1 flex justify-end items-start">
                  <button type="button" onClick={() => removeField(sec.id, f.id)} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button type="button" onClick={() => addField(sec.id)} className="btn-secondary py-1.5 px-3 text-xs">
            <Plus size={13} /> Add Field
          </button>
        </div>
      ))}
    </div>
  );
};
