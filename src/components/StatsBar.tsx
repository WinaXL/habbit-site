import React from 'react';
import { Zap, Target, TrendingUp, Calendar } from 'lucide-react';

interface StatsBarProps {
  streak: number;
  todayRatio: number;
  totalHabits: number;
  completedToday: number;
  totalDaysLogged: number;
}

export const StatsBar: React.FC<StatsBarProps> = ({
  streak,
  todayRatio,
  totalHabits,
  completedToday,
  totalDaysLogged,
}) => {
  const stats = [
    {
      icon: <Zap size={15} />,
      label: 'Current Streak',
      value: `${streak}d`,
      color: '#fb923c',
      active: streak > 0,
    },
    {
      icon: <Target size={15} />,
      label: "Today's Progress",
      value: `${completedToday}/${totalHabits}`,
      color: '#39ff8a',
      active: todayRatio > 0,
    },
    {
      icon: <TrendingUp size={15} />,
      label: 'Completion Rate',
      value: `${Math.round(todayRatio * 100)}%`,
      color: '#38bdf8',
      active: todayRatio > 0,
    },
    {
      icon: <Calendar size={15} />,
      label: 'Days Active',
      value: String(totalDaysLogged),
      color: '#a855f7',
      active: totalDaysLogged > 0,
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="relative overflow-hidden rounded-xl p-3.5 transition-all duration-300"
          style={{
            background: stat.active
              ? `linear-gradient(135deg, rgba(${hexToRgb(stat.color)}, 0.08), rgba(17,24,39,0.9))`
              : 'rgba(17,24,39,0.6)',
            border: `1px solid ${stat.active ? `rgba(${hexToRgb(stat.color)}, 0.2)` : 'rgba(255,255,255,0.05)'}`,
          }}
        >
          {/* Shimmer overlay for active stats */}
          {stat.active && (
            <div className="absolute inset-0 animate-shimmer opacity-30 pointer-events-none" />
          )}

          <div className="relative flex items-center gap-2 mb-1.5">
            <span style={{ color: stat.active ? stat.color : '#475569' }}>{stat.icon}</span>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-medium">
              {stat.label}
            </span>
          </div>
          <p
            className="text-xl font-bold relative"
            style={{
              color: stat.active ? stat.color : '#334155',
              textShadow: stat.active ? `0 0 12px rgba(${hexToRgb(stat.color)}, 0.4)` : 'none',
              transition: 'all 0.4s ease',
            }}
          >
            {stat.value}
          </p>
        </div>
      ))}
    </div>
  );
};

function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
    : '255, 255, 255';
}
