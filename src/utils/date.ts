import type { GymDayId } from '../types/tracker';

/**
 * Formats a Date object as local YYYY-MM-DD (avoids UTC timezone shift bugs).
 */
export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses a YYYY-MM-DD string into a local Date at noon to avoid DST edge cases.
 */
export function parseLocalDateKey(dateKey: string): Date {
  const [yearStr, monthStr, dayStr] = dateKey.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr) - 1;
  const day = Number(dayStr);
  return new Date(year, month, day, 12, 0, 0, 0);
}

/**
 * Adds (or subtracts) days from a YYYY-MM-DD date key.
 */
export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const d = parseLocalDateKey(dateKey);
  d.setDate(d.getDate() + deltaDays);
  return toLocalDateKey(d);
}

/**
 * Formats a YYYY-MM-DD key into a readable Arabic date string.
 */
export function formatArabicDate(dateKey: string): string {
  const date = parseLocalDateKey(dateKey);
  return new Intl.DateTimeFormat('ar-SA-u-nu-latn', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

/**
 * Formats a short weekday + day/month label for compact displays.
 */
export function formatShortArabicDate(dateKey: string): string {
  const date = parseLocalDateKey(dateKey);
  return new Intl.DateTimeFormat('ar-SA-u-nu-latn', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(date);
}

/**
 * Returns the relative Arabic label if dateKey is today or yesterday.
 */
export function getRelativeDateBadge(dateKey: string, todayKey: string = toLocalDateKey()): string | null {
  if (dateKey === todayKey) return 'اليوم';
  if (dateKey === shiftDateKey(todayKey, -1)) return 'أمس';
  return null;
}

/**
 * Maps JS Date.getDay() (0=Sun..6=Sat) to our Saturday-first GymDayId.
 */
export function getGymDayIdForDate(date: Date = new Date()): GymDayId {
  const map: Record<number, GymDayId> = {
    6: 'saturday',
    0: 'sunday',
    1: 'monday',
    2: 'tuesday',
    3: 'wednesday',
    4: 'thursday',
    5: 'friday',
  };
  return map[date.getDay()];
}

/**
 * Returns an array of the last N date keys ending at endDateKey (oldest first).
 */
export function getRecentDateKeys(count: number, endDateKey: string = toLocalDateKey()): string[] {
  const keys: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    keys.push(shiftDateKey(endDateKey, -i));
  }
  return keys;
}
