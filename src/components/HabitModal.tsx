import React, { useState, useEffect, useRef } from 'react';
import { X, Sparkles } from 'lucide-react';
import type { Habit, HabitCategory } from '../types';

interface HabitModalProps {
  open: boolean;
  initial?: Habit | null;
  onSave: (data: Omit<Habit, 'id' | 'createdAt'>) => void;
  onClose: () => void;
}

const CATEGORIES: HabitCategory[] = ['Code', 'Health', 'Sport', 'Mind', 'Custom'];

const CATEGORY_ICONS: Record<HabitCategory, string> = {
  Code: '💻',
  Health: '🫀',
  Sport: '⚡',
  Mind: '🧠',
  Custom: '✦',
};

const PRESET_COLORS = [
  '#38bdf8', '#39ff8a', '#a855f7', '#fb923c',
  '#f472b6', '#facc15', '#34d399', '#f87171',
];

export const HabitModal: React.FC<HabitModalProps> = ({ open, initial, onSave, onClose }) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<HabitCategory>('Code');
  const [color, setColor] = useState('#38bdf8');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTitle(initial?.title ?? '');
      setCategory(initial?.category ?? 'Code');
      setColor(initial?.color ?? '#38bdf8');
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open, initial]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({ title: title.trim(), category, color });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="animate-pop-in glass-elevated rounded-2xl p-6 w-full max-w-md shadow-2xl"
        style={{ border: '1px solid rgba(57,255,138,0.15)', boxShadow: '0 0 60px rgba(57,255,138,0.06)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-green-400" />
            <h2 className="text-base font-semibold text-slate-100">
              {initial ? 'Edit Habit' : 'New Habit'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/5 transition-colors"
          >
            <X size={15} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Title */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-slate-400 font-medium tracking-wide uppercase">
              Habit Name
            </label>
            <input
              ref={inputRef}
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Morning Run..."
              maxLength={60}
              className="w-full px-4 py-2.5 rounded-xl text-sm text-slate-100 placeholder-slate-600 outline-none transition-all duration-200"
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                caretColor: color,
              }}
              onFocus={e => {
                e.target.style.border = `1px solid ${color}66`;
                e.target.style.boxShadow = `0 0 0 3px ${color}15`;
              }}
              onBlur={e => {
                e.target.style.border = '1px solid rgba(255,255,255,0.08)';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>

          {/* Category */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-slate-400 font-medium tracking-wide uppercase">
              Category
            </label>
            <div className="flex gap-2 flex-wrap">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
                  style={{
                    background: category === cat ? `${color}20` : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${category === cat ? `${color}60` : 'rgba(255,255,255,0.08)'}`,
                    color: category === cat ? color : '#94a3b8',
                    boxShadow: category === cat ? `0 0 8px ${color}25` : 'none',
                  }}
                >
                  <span>{CATEGORY_ICONS[cat]}</span>
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Color */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-slate-400 font-medium tracking-wide uppercase">
              Accent Color
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              {PRESET_COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className="w-7 h-7 rounded-lg transition-all duration-200 flex-shrink-0"
                  style={{
                    backgroundColor: c,
                    boxShadow: color === c ? `0 0 10px ${c}, 0 0 20px ${c}66` : 'none',
                    transform: color === c ? 'scale(1.2)' : 'scale(1)',
                    outline: color === c ? `2px solid ${c}` : '2px solid transparent',
                    outlineOffset: 2,
                  }}
                  aria-label={`Select color ${c}`}
                />
              ))}
              {/* Custom color picker */}
              <div className="relative w-7 h-7 rounded-lg overflow-hidden flex-shrink-0 cursor-pointer"
                style={{ border: '1px solid rgba(255,255,255,0.15)' }}>
                <input
                  type="color"
                  value={color}
                  onChange={e => setColor(e.target.value)}
                  className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                  title="Custom color"
                />
                <div
                  className="w-full h-full flex items-center justify-center text-[10px]"
                  style={{ background: PRESET_COLORS.includes(color) ? 'rgba(255,255,255,0.06)' : color }}
                >
                  {PRESET_COLORS.includes(color) ? '＋' : ''}
                </div>
              </div>
            </div>
          </div>

          {/* Preview */}
          <div
            className="flex items-center gap-3 p-3 rounded-xl"
            style={{
              background: `linear-gradient(135deg, ${color}15 0%, rgba(17,24,39,0.8) 100%)`,
              border: `1px solid ${color}30`,
            }}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-sm"
              style={{ background: `${color}20`, boxShadow: `0 0 8px ${color}40` }}
            >
              {CATEGORY_ICONS[category]}
            </div>
            <div>
              <p className="text-sm font-medium" style={{ color, textShadow: `0 0 8px ${color}66` }}>
                {title || 'Your habit name'}
              </p>
              <p className="text-[11px] text-slate-500">{category}</p>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 mt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-slate-200 transition-all duration-200"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="flex-1 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                background: title.trim() ? `linear-gradient(135deg, ${color}, ${color}cc)` : 'rgba(255,255,255,0.05)',
                color: title.trim() ? '#0B0F19' : '#475569',
                boxShadow: title.trim() ? `0 0 16px ${color}50` : 'none',
              }}
            >
              {initial ? 'Save Changes' : 'Add Habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
