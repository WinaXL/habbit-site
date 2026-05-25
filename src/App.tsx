import { useState, useMemo } from 'react';
import { Plus, ChevronDown, ChevronUp, Activity } from 'lucide-react';
import { useHabits } from './hooks/useHabits';
import { HabitCard } from './components/HabitCard';
import { HabitModal } from './components/HabitModal';
import { ContributionGraph } from './components/ContributionGraph';
import { PixelTree } from './components/PixelTree';
import { StatsBar } from './components/StatsBar';
import type { Habit } from './types';
import { computeStreak, displayDate, todayKey } from './utils/dateUtils';

export default function App() {
  const {
    habits,
    logs,
    todayLog,
    today,
    toggleHabit,
    addHabit,
    updateHabit,
    deleteHabit,
    completionRatio,
  } = useHabits();

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Habit | null>(null);
  const [graphExpanded, setGraphExpanded] = useState(true);

  const todayRatio = completionRatio(today);
  const completedToday = todayLog.completed.length;
  const streak = useMemo(() => computeStreak(logs), [logs]);
  const totalDaysLogged = useMemo(
    () => Object.values(logs).filter(l => l.completed.length > 0).length,
    [logs]
  );

  const handleEdit = (habit: Habit) => {
    setEditTarget(habit);
    setModalOpen(true);
  };

  const handleModalSave = (data: Omit<Habit, 'id' | 'createdAt'>) => {
    if (editTarget) {
      updateHabit(editTarget.id, data);
    } else {
      addHabit(data);
    }
    setEditTarget(null);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setEditTarget(null);
  };

  // Completion message for the day
  const todayMessage = useMemo(() => {
    if (habits.length === 0) return 'Add your first habit below.';
    if (todayRatio === 1) return "Perfect day! All habits done! 🔥";
    if (todayRatio >= 0.75) return "Almost there — finish strong!";
    if (todayRatio >= 0.5) return "Halfway through the day!";
    if (todayRatio > 0) return "Good start — keep going!";
    return "Start checking off your habits.";
  }, [habits.length, todayRatio]);

  return (
    <div
      className="min-h-screen w-full"
      style={{ background: 'radial-gradient(ellipse at top, #0f1729 0%, #0B0F19 60%)' }}
    >
      {/* Subtle grid background */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)
          `,
          backgroundSize: '48px 48px',
        }}
      />

      <div className="relative max-w-5xl mx-auto px-4 py-8 sm:py-12">

        {/* ── HEADER ── */}
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, rgba(57,255,138,0.2), rgba(56,189,248,0.1))',
                border: '1px solid rgba(57,255,138,0.25)',
                boxShadow: '0 0 16px rgba(57,255,138,0.1)',
              }}
            >
              <Activity size={16} className="text-green-400" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-100 leading-tight">Habbit</h1>
              <p className="text-[11px] text-slate-600 leading-none">Cyber Habit Tracker</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-slate-400"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse-glow" />
              {displayDate(todayKey())}
            </div>
            <button
              onClick={() => { setEditTarget(null); setModalOpen(true); }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 hover:scale-105 active:scale-95"
              style={{
                background: 'linear-gradient(135deg, #39ff8a, #2dd4bf)',
                color: '#0B0F19',
                boxShadow: '0 0 16px rgba(57,255,138,0.3)',
              }}
            >
              <Plus size={15} strokeWidth={3} />
              <span className="hidden sm:inline">New Habit</span>
            </button>
          </div>
        </header>

        {/* ── TOP PANEL: Pixel Tree + Stats ── */}
        <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-4 mb-6">

          {/* Pixel Tree */}
          <div
            className="glass rounded-2xl p-6 flex flex-col items-center justify-center min-w-[200px]"
            style={{ border: '1px solid rgba(57,255,138,0.1)' }}
          >
            <p className="text-[10px] text-slate-600 uppercase tracking-widest mb-4 font-medium">
              Growth Status
            </p>
            <PixelTree ratio={todayRatio} streak={streak} />
          </div>

          {/* Stats + Today Banner */}
          <div className="flex flex-col gap-4">
            <StatsBar
              streak={streak}
              todayRatio={todayRatio}
              totalHabits={habits.length}
              completedToday={completedToday}
              totalDaysLogged={totalDaysLogged}
            />

            {/* Today's progress banner */}
            <div
              className="rounded-2xl p-4 relative overflow-hidden"
              style={{
                background: 'rgba(17,24,39,0.7)',
                border: '1px solid rgba(255,255,255,0.06)',
                backdropFilter: 'blur(16px)',
              }}
            >
              <div className="flex items-end justify-between mb-2">
                <span className="text-xs text-slate-500 uppercase tracking-wider">Today's Progress</span>
                <span className="text-xs font-semibold" style={{ color: '#39ff8a' }}>
                  {Math.round(todayRatio * 100)}%
                </span>
              </div>

              {/* Progress track */}
              <div
                className="h-2 rounded-full w-full overflow-hidden mb-3"
                style={{ background: 'rgba(255,255,255,0.05)' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${todayRatio * 100}%`,
                    background: todayRatio === 1
                      ? 'linear-gradient(90deg, #39ff8a, #38bdf8, #a855f7)'
                      : 'linear-gradient(90deg, #39ff8a, #38bdf8)',
                    boxShadow: todayRatio > 0 ? '0 0 8px rgba(57,255,138,0.6)' : 'none',
                  }}
                />
              </div>
              <p className="text-sm text-slate-400">{todayMessage}</p>

              {/* Completion glow overlay */}
              {todayRatio === 1 && (
                <div
                  className="absolute inset-0 pointer-events-none animate-pulse-glow rounded-2xl"
                  style={{ background: 'linear-gradient(135deg, rgba(57,255,138,0.05), transparent)' }}
                />
              )}
            </div>
          </div>
        </div>

        {/* ── DAILY HABITS ── */}
        <section className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
              Today's Habits
            </h2>
            <span className="text-xs text-slate-600">
              {completedToday}/{habits.length} done
            </span>
          </div>

          {habits.length === 0 ? (
            <div
              className="rounded-2xl p-10 text-center"
              style={{
                background: 'rgba(17,24,39,0.4)',
                border: '1px dashed rgba(255,255,255,0.08)',
              }}
            >
              <div className="text-3xl mb-3">🌱</div>
              <p className="text-slate-400 text-sm mb-1">No habits yet</p>
              <p className="text-slate-600 text-xs">Click "New Habit" to begin your journey.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {habits.map(habit => (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  completed={todayLog.completed.includes(habit.id)}
                  onToggle={() => toggleHabit(habit.id)}
                  onEdit={() => handleEdit(habit)}
                  onDelete={() => deleteHabit(habit.id)}
                />
              ))}
            </div>
          )}
        </section>

        {/* ── CONTRIBUTION GRAPH ── */}
        <section>
          <button
            className="flex items-center gap-2 mb-4 group"
            onClick={() => setGraphExpanded(p => !p)}
          >
            <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider group-hover:text-slate-100 transition-colors">
              Habit Grid
            </h2>
            <span className="text-slate-600 group-hover:text-slate-400 transition-colors">
              {graphExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </span>
          </button>

          {graphExpanded && (
            <div
              className="animate-pop-in glass rounded-2xl p-5"
              style={{ border: '1px solid rgba(255,255,255,0.06)' }}
            >
              <ContributionGraph
                completionRatio={completionRatio}
                totalHabits={habits.length}
                logs={logs}
              />
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="mt-12 text-center">
          <p className="text-[11px] text-slate-700">
            Habbit · Data stored locally in your browser
          </p>
        </footer>
      </div>

      {/* ── MODAL ── */}
      {modalOpen && (
        <HabitModal
          key={editTarget?.id ?? 'new'}
          initial={editTarget}
          onSave={handleModalSave}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
}
