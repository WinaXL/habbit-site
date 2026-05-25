/**
 * Returns today's date as 'YYYY-MM-DD' string in local time.
 */
export function todayKey(): string {
  const d = new Date();
  return formatDate(d);
}

/**
 * Formats a Date object to 'YYYY-MM-DD'.
 */
export function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Parses 'YYYY-MM-DD' to a local Date at midnight.
 */
export function parseDate(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/**
 * Returns a human-readable date string: "May 25, 2026"
 */
export function displayDate(key: string): string {
  const d = parseDate(key);
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

/**
 * Returns the last N days' date keys in ascending order.
 */
export function lastNDays(n: number): string[] {
  const result: string[] = [];
  const today = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    result.push(formatDate(d));
  }
  return result;
}

/**
 * Returns all date keys for a full 52-week grid ending today.
 * Pads the start to Sunday so columns align like GitHub.
 */
export function buildContributionWeeks(): string[][] {
  const today = new Date();
  const todayStr = formatDate(today);

  // Go back 364 days (52 weeks) from today
  const start = new Date(today);
  start.setDate(today.getDate() - 363);

  // Rewind to the nearest Sunday before or on start
  const startDay = start.getDay(); // 0=Sun
  start.setDate(start.getDate() - startDay);

  const weeks: string[][] = [];
  const cursor = new Date(start);

  while (formatDate(cursor) <= todayStr) {
    const week: string[] = [];
    for (let d = 0; d < 7; d++) {
      week.push(formatDate(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(week);
  }

  return weeks;
}

/**
 * Computes current streak: consecutive days ending today where
 * at least one habit was completed.
 */
export function computeStreak(logs: Record<string, { completed: string[] }>): number {
  const today = new Date();
  let streak = 0;
  const cursor = new Date(today);

  while (true) {
    const key = formatDate(cursor);
    const log = logs[key];
    if (log && log.completed.length > 0) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}
