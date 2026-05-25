export type HabitCategory = 'Code' | 'Health' | 'Sport' | 'Mind' | 'Custom';

export interface Habit {
  id: string;
  title: string;
  category: HabitCategory;
  color: string;
  createdAt: string; // ISO date string
}

export interface DayLog {
  date: string;       // 'YYYY-MM-DD'
  completed: string[]; // array of habit IDs completed that day
}

export interface AppState {
  habits: Habit[];
  logs: Record<string, DayLog>; // keyed by 'YYYY-MM-DD'
}
