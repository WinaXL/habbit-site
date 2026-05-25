import { useState, useEffect, useCallback } from 'react';
import type { AppState, Habit, DayLog } from '../types';
import { todayKey } from '../utils/dateUtils';

const STORAGE_KEY = 'habbit-tracker-v1';

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // corrupted storage — start fresh
  }
  return { habits: getDefaultHabits(), logs: {} };
}

function getDefaultHabits(): Habit[] {
  return [
    { id: crypto.randomUUID(), title: 'Morning Coding', category: 'Code', color: '#38bdf8', createdAt: todayKey() },
    { id: crypto.randomUUID(), title: 'Workout', category: 'Sport', color: '#39ff8a', createdAt: todayKey() },
    { id: crypto.randomUUID(), title: 'Meditate', category: 'Mind', color: '#a855f7', createdAt: todayKey() },
    { id: crypto.randomUUID(), title: 'Drink 2L Water', category: 'Health', color: '#fb923c', createdAt: todayKey() },
  ];
}

function saveState(state: AppState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function useHabits() {
  const [state, setState] = useState<AppState>(loadState);

  // Persist every state change to LocalStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  const today = todayKey();

  const todayLog: DayLog = state.logs[today] ?? { date: today, completed: [] };

  // Toggle a habit's completion for today
  const toggleHabit = useCallback((habitId: string) => {
    setState(prev => {
      const log = prev.logs[today] ?? { date: today, completed: [] };
      const alreadyDone = log.completed.includes(habitId);
      const updated: DayLog = {
        ...log,
        completed: alreadyDone
          ? log.completed.filter(id => id !== habitId)
          : [...log.completed, habitId],
      };
      return { ...prev, logs: { ...prev.logs, [today]: updated } };
    });
  }, [today]);

  const addHabit = useCallback((habit: Omit<Habit, 'id' | 'createdAt'>) => {
    const newHabit: Habit = {
      ...habit,
      id: crypto.randomUUID(),
      createdAt: todayKey(),
    };
    setState(prev => ({ ...prev, habits: [...prev.habits, newHabit] }));
  }, []);

  const updateHabit = useCallback((id: string, updates: Partial<Omit<Habit, 'id' | 'createdAt'>>) => {
    setState(prev => ({
      ...prev,
      habits: prev.habits.map(h => (h.id === id ? { ...h, ...updates } : h)),
    }));
  }, []);

  const deleteHabit = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      habits: prev.habits.filter(h => h.id !== id),
      // Clean up from all log entries too
      logs: Object.fromEntries(
        Object.entries(prev.logs).map(([date, log]) => [
          date,
          { ...log, completed: log.completed.filter(hid => hid !== id) },
        ])
      ),
    }));
  }, []);

  // Completion ratio for a given date key (0–1)
  const completionRatio = useCallback((dateKey: string): number => {
    if (state.habits.length === 0) return 0;
    const log = state.logs[dateKey];
    if (!log) return 0;
    return log.completed.length / state.habits.length;
  }, [state.habits, state.logs]);

  return {
    habits: state.habits,
    logs: state.logs,
    todayLog,
    today,
    toggleHabit,
    addHabit,
    updateHabit,
    deleteHabit,
    completionRatio,
  };
}
