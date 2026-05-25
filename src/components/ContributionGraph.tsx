import React, { useState, useRef } from 'react';
import { buildContributionWeeks, displayDate, todayKey } from '../utils/dateUtils';

interface ContributionGraphProps {
  completionRatio: (dateKey: string) => number;
  totalHabits: number;
  logs: Record<string, { completed: string[] }>;
}

interface Tooltip {
  dateKey: string;
  x: number;
  y: number;
}

// Maps 0..1 ratio to a cell color with glow intensity
function cellStyle(ratio: number, isToday: boolean): React.CSSProperties {
  if (ratio === 0) {
    return {
      backgroundColor: isToday ? '#1e293b' : '#0f172a',
      border: isToday ? '1px solid rgba(56,189,248,0.4)' : '1px solid rgba(255,255,255,0.04)',
      boxShadow: isToday ? '0 0 0 1px rgba(56,189,248,0.2)' : 'none',
    };
  }
  if (ratio < 0.25) {
    return {
      backgroundColor: 'rgba(57,255,138,0.12)',
      border: '1px solid rgba(57,255,138,0.08)',
    };
  }
  if (ratio < 0.5) {
    return {
      backgroundColor: 'rgba(57,255,138,0.28)',
      border: '1px solid rgba(57,255,138,0.15)',
      boxShadow: '0 0 3px rgba(57,255,138,0.2)',
    };
  }
  if (ratio < 0.75) {
    return {
      backgroundColor: 'rgba(57,255,138,0.5)',
      border: '1px solid rgba(57,255,138,0.3)',
      boxShadow: '0 0 6px rgba(57,255,138,0.3)',
    };
  }
  if (ratio < 1) {
    return {
      backgroundColor: 'rgba(57,255,138,0.72)',
      border: '1px solid rgba(57,255,138,0.5)',
      boxShadow: '0 0 8px rgba(57,255,138,0.45)',
    };
  }
  // 100% — max glow
  return {
    backgroundColor: '#39ff8a',
    border: '1px solid #39ff8a',
    boxShadow: '0 0 12px rgba(57,255,138,0.9), 0 0 24px rgba(57,255,138,0.4)',
  };
}

const MONTH_LABELS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DAY_LABELS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

export const ContributionGraph: React.FC<ContributionGraphProps> = ({
  completionRatio,
  totalHabits,
  logs,
}) => {
  const weeks = buildContributionWeeks();
  const today = todayKey();
  const [tooltip, setTooltip] = useState<Tooltip | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Build month label positions
  const monthLabels: { label: string; weekIndex: number }[] = [];
  weeks.forEach((week, wi) => {
    const firstDay = week[0];
    if (firstDay) {
      const d = new Date(firstDay + 'T00:00:00');
      if (d.getDate() <= 7) {
        monthLabels.push({ label: MONTH_LABELS[d.getMonth()], weekIndex: wi });
      }
    }
  });

  const CELL = 13;
  const GAP = 3;
  const STEP = CELL + GAP;

  const tooltipData = tooltip ? (() => {
    const log = logs[tooltip.dateKey];
    const done = log ? log.completed.length : 0;
    const ratio = completionRatio(tooltip.dateKey);
    const pct = Math.round(ratio * 100);
    const isToday = tooltip.dateKey === today;
    let mood = '';
    if (pct === 100) mood = ' Full streak! 🔥';
    else if (pct >= 75) mood = ' Almost there! 💪';
    else if (pct >= 50) mood = ' Halfway done';
    else if (pct > 0) mood = ' Just getting started';
    return { done, pct, mood, isToday };
  })() : null;

  return (
    <div className="flex flex-col gap-3 w-full overflow-x-auto">
      <div ref={containerRef} className="relative" style={{ paddingTop: 20, paddingLeft: 30 }}>
        {/* Month labels */}
        <div className="absolute top-0 left-[30px] flex" style={{ height: 18 }}>
          {monthLabels.map(({ label, weekIndex }) => (
            <span
              key={`${label}-${weekIndex}`}
              className="absolute text-[10px] text-slate-500 select-none"
              style={{ left: weekIndex * STEP, whiteSpace: 'nowrap' }}
            >
              {label}
            </span>
          ))}
        </div>

        {/* Day-of-week labels */}
        <div className="absolute left-0 top-[20px] flex flex-col" style={{ gap: GAP }}>
          {DAY_LABELS.map((d, i) => (
            <span
              key={d}
              className="text-[10px] text-slate-600 select-none leading-none"
              style={{ height: CELL, lineHeight: `${CELL}px`, display: i % 2 === 1 ? 'block' : 'none' }}
            >
              {d}
            </span>
          ))}
        </div>

        {/* Grid */}
        <div
          className="flex"
          style={{ gap: GAP }}
          onMouseLeave={() => setTooltip(null)}
        >
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col" style={{ gap: GAP }}>
              {week.map((dateKey, di) => {
                const isFuture = dateKey > today;
                const ratio = isFuture ? 0 : completionRatio(dateKey);
                const isToday = dateKey === today;
                return (
                  <div
                    key={`${wi}-${di}`}
                    style={{
                      width: CELL,
                      height: CELL,
                      borderRadius: 3,
                      cursor: isFuture ? 'default' : 'pointer',
                      opacity: isFuture ? 0.15 : 1,
                      transition: 'transform 0.1s ease, box-shadow 0.2s ease',
                      ...cellStyle(ratio, isToday),
                    }}
                    onMouseEnter={(e) => {
                      if (isFuture) return;
                      const rect = (e.target as HTMLElement).getBoundingClientRect();
                      const containerRect = containerRef.current?.getBoundingClientRect();
                      if (containerRect) {
                        setTooltip({
                          dateKey,
                          x: rect.left - containerRect.left + CELL / 2,
                          y: rect.top - containerRect.top - 4,
                        });
                      }
                    }}
                    onMouseLeave={() => setTooltip(null)}
                  />
                );
              })}
            </div>
          ))}
        </div>

        {/* Tooltip */}
        {tooltip && tooltipData && (
          <div
            className="animate-tooltip-in pointer-events-none absolute z-50 glass-elevated rounded-lg px-3 py-2 text-xs shadow-xl"
            style={{
              left: tooltip.x,
              top: tooltip.y - 68,
              transform: 'translateX(-50%)',
              minWidth: 170,
              border: '1px solid rgba(57,255,138,0.2)',
              whiteSpace: 'nowrap',
            }}
          >
            <div className="font-semibold text-slate-200 mb-0.5">
              {displayDate(tooltip.dateKey)}
              {tooltipData.isToday && (
                <span className="ml-1 text-[10px] text-sky-400 font-normal">today</span>
              )}
            </div>
            <div className="text-slate-400">
              {tooltipData.done}/{totalHabits} habits{tooltipData.mood}
            </div>
            {tooltipData.pct > 0 && (
              <div className="mt-1.5 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${tooltipData.pct}%`,
                    background: 'linear-gradient(90deg, #39ff8a, #38bdf8)',
                    boxShadow: '0 0 4px rgba(57,255,138,0.6)',
                  }}
                />
              </div>
            )}
            {/* Tooltip arrow */}
            <div
              className="absolute left-1/2 -translate-x-1/2 bottom-[-6px]"
              style={{
                width: 0,
                height: 0,
                borderLeft: '6px solid transparent',
                borderRight: '6px solid transparent',
                borderTop: '6px solid rgba(26,34,53,0.9)',
              }}
            />
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-2 pl-[30px]">
        <span className="text-[10px] text-slate-600">Less</span>
        {[0, 0.25, 0.5, 0.75, 1].map((r) => (
          <div
            key={r}
            style={{ width: CELL, height: CELL, borderRadius: 3, ...cellStyle(r, false) }}
          />
        ))}
        <span className="text-[10px] text-slate-600">More</span>
      </div>
    </div>
  );
};
