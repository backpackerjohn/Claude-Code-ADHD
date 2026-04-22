export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sun, 6 = Sat

export interface TimeSlot {
  startMinutes: number; // minutes from midnight
  endMinutes: number;
}

export type BlockKind = "permanent" | "temporary";

export type QuietKind = "sleep" | "focus" | null;

interface BlockBase {
  id: string;
  name: string;
  quietKind: QuietKind;
  attachedReminderIds: string[];
  createdAt: number;
}

export interface PermanentBlock extends BlockBase {
  kind: "permanent";
  /** Per-day time slots keyed by weekday. Missing weekday = block does not occur that day. */
  daySlots: Partial<Record<Weekday, TimeSlot>>;
}

export interface TemporaryBlock extends BlockBase {
  kind: "temporary";
  /** ISO date (YYYY-MM-DD). */
  startDate: string;
  /** ISO date (YYYY-MM-DD). Inclusive. */
  endDate: string;
  slot: TimeSlot;
}

export type Block = PermanentBlock | TemporaryBlock;

export type ReminderAnchor =
  | { kind: "block"; blockId: string; offsetMinutes: number } // negative = before, positive = after
  | { kind: "wallclock"; timeMinutes: number; days: Weekday[] | "daily" };

export interface Reminder {
  id: string;
  message: string;
  anchor: ReminderAnchor;
  source: "user" | "ai-suggested";
  dismissed: boolean;
  createdAt: number;
}

export type FiredReminderStatus =
  | "pending"
  | "done"
  | "snoozed"
  | "skipped"
  | "missed";

export interface FiredReminder {
  id: string;
  reminderId: string;
  fireAtMs: number;
  status: FiredReminderStatus;
  snoozeUntilMs?: number;
  message: string;
  blockName?: string;
}

export interface AiSuggestion {
  id: string;
  message: string;
  anchor: ReminderAnchor;
  rationale: string;
  dismissed: boolean;
}
