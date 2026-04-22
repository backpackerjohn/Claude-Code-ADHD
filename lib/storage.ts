const isBrowser = () => typeof window !== "undefined";

export function loadJSON<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveJSON<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Silent: quota or private mode. Data stays in memory for the session.
  }
}

export const STORAGE_KEYS = {
  brainDumpThoughts: "bd:thoughts",
  taskBreakdowns: "tb:breakdowns",
  smartRemindersBlocks: "sr:blocks",
  smartRemindersReminders: "sr:reminders",
  smartRemindersFired: "sr:fired",
  smartRemindersSuggestions: "sr:suggestions",
  smartRemindersAiOff: "sr:ai-off",
  onboardingDismissed: "app:onboarding-dismissed",
} as const;
