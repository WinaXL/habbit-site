import React, { useState } from 'react';
import { Check, Pencil, Trash2 } from 'lucide-react';
import type { Habit } from '../types';

interface HabitCardProps {
  habit: Habit;
  completed: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const CATEGORY_ICONS: Record<string, string> = {
  Code: '💻',
  Health: '🫀',
  Sport: '⚡',
  Mind: '🧠',
  Custom: '✦',
};

export const HabitCard: React.FC<HabitCardProps> = ({
  habit,
  completed,
  onToggle,
  onEdit,
  onDelete,
}) => {
  const [bouncing, setBouncing] = useState(false);
  const [hovered, setHovered] = useState(false);

  const handleToggle = () => {
    setBouncing(true);
    onToggle();
    setTimeout(() => setBouncing(false), 400);
  };

  const icon = CATEGORY_ICONS[habit.category] ?? '✦';

  return (
    <div
      className="group relative flex items-center gap-4 p-4 rounded-xl transition-all duration-300"
      style={{
        background: completed
          ? `linear-gradient(135deg, rgba(${hexToRgb(habit.color)}, 0.08) 0%, rgba(17,24,39,0.8) 100%)`
          : 'rgba(17,24,39,0.6)',
        border: `1px solid ${completed ? `rgba(${hexToRgb(habit.color)}, 0.3)` : 'rgba(255,255,255,0.06)'}`,
        boxShadow: completed ? `0 0 20px rgba(${hexToRgb(habit.color)}, 0.1)` : 'none',
        backdropFilter: 'blur(12px)',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Left accent bar */}
      <div
        className="absolute left-0 top-3 bottom-3 w-0.5 rounded-full transition-all duration-300"
        style={{
          backgroundColor: habit.color,
          opacity: completed ? 1 : 0.3,
          boxShadow: completed ? `0 0 8px ${habit.color}` : 'none',
        }}
      />

      {/* Toggle button */}
      <button
        onClick={handleToggle}
        className={`relative flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-300 ${bouncing ? 'animate-check-bounce' : ''}`}
        style={{
          background: completed
            ? habit.color
            : 'rgba(255,255,255,0.04)',
          border: `2px solid ${completed ? habit.color : 'rgba(255,255,255,0.1)'}`,
          boxShadow: completed ? `0 0 12px ${habit.color}66` : 'none',
        }}
        aria-label={completed ? 'Mark incomplete' : 'Mark complete'}
      >
        <Check
          size={16}
          className="transition-all duration-200"
          style={{
            color: completed ? '#0B0F19' : 'rgba(255,255,255,0.2)',
            transform: completed ? 'scale(1)' : 'scale(0.7)',
            strokeWidth: 3,
          }}
        />
        {/* Ripple on complete */}
        {completed && (
          <span
            className="absolute inset-0 rounded-lg animate-ping opacity-20"
            style={{ backgroundColor: habit.color }}
          />
        )}
      </button>

      {/* Habit info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm" aria-hidden="true">{icon}</span>
          <span
            className="font-medium text-sm truncate transition-all duration-300"
            style={{
              color: completed ? habit.color : '#e2e8f0',
              textShadow: completed ? `0 0 8px ${habit.color}66` : 'none',
              textDecoration: completed ? 'line-through' : 'none',
              textDecorationColor: `${habit.color}80`,
            }}
          >
            {habit.title}
          </span>
        </div>
        <span
          className="text-[11px] mt-0.5 block"
          style={{ color: 'rgba(148,163,184,0.6)' }}
        >
          {habit.category}
        </span>
      </div>

      {/* Action buttons — visible on hover */}
      <div
        className="flex items-center gap-1 transition-all duration-200"
        style={{ opacity: hovered ? 1 : 0, transform: hovered ? 'translateX(0)' : 'translateX(6px)' }}
      >
        <button
          onClick={onEdit}
          className="w-7 h-7 flex items-center justify-center rounded-md text-slate-500 hover:text-slate-200 hover:bg-white/5 transition-colors"
          aria-label="Edit habit"
        >
          <Pencil size={13} />
        </button>
        <button
          onClick={onDelete}
          className="w-7 h-7 flex items-center justify-center rounded-md text-slate-500 hover:text-red-400 hover:bg-red-400/10 transition-colors"
          aria-label="Delete habit"
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
};

function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
    : '255, 255, 255';
}
