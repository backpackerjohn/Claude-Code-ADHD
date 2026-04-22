import type {
  Block,
  PermanentBlock,
  TemporaryBlock,
  TimeSlot,
  Weekday,
} from "@/types/smart-reminders";
import { isoDate } from "./time";

/** Block instance on a concrete date. */
export interface BlockInstance {
  block: Block;
  date: string; // YYYY-MM-DD
  weekday: Weekday;
  slot: TimeSlot;
}

export function instancesForWeek(
  blocks: Block[],
  weekStart: Date
): BlockInstance[] {
  const out: BlockInstance[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    const dateStr = isoDate(d);
    const wd = d.getDay() as Weekday;
    for (const b of blocks) {
      if (b.kind === "permanent") {
        const slot = b.daySlots[wd];
        if (slot) out.push({ block: b, date: dateStr, weekday: wd, slot });
      } else if (b.kind === "temporary") {
        if (dateStr >= b.startDate && dateStr <= b.endDate) {
          out.push({ block: b, date: dateStr, weekday: wd, slot: b.slot });
        }
      }
    }
  }
  return out;
}

export function overlapsOnDate(
  blocks: Block[],
  date: string,
  weekday: Weekday,
  slot: TimeSlot,
  ignoreBlockId?: string
): BlockInstance[] {
  const instances = instancesForDate(blocks, date, weekday);
  return instances.filter((inst) => {
    if (inst.block.id === ignoreBlockId) return false;
    return timeSlotsOverlap(inst.slot, slot);
  });
}

export function instancesForDate(
  blocks: Block[],
  date: string,
  weekday: Weekday
): BlockInstance[] {
  return blocks.flatMap<BlockInstance>((b) => {
    if (b.kind === "permanent") {
      const slot = b.daySlots[weekday];
      return slot ? [{ block: b, date, weekday, slot }] : [];
    }
    if (b.kind === "temporary") {
      return date >= b.startDate && date <= b.endDate
        ? [{ block: b, date, weekday, slot: b.slot }]
        : [];
    }
    return [];
  });
}

export function timeSlotsOverlap(a: TimeSlot, b: TimeSlot): boolean {
  // Handle wrap-around (e.g., Sleep 23:00–07:00).
  const aSpans = a.startMinutes >= a.endMinutes;
  const bSpans = b.startMinutes >= b.endMinutes;
  if (!aSpans && !bSpans) {
    return a.startMinutes < b.endMinutes && b.startMinutes < a.endMinutes;
  }
  // If either spans midnight, expand to two ranges and test each.
  const ranges = (s: TimeSlot) =>
    s.startMinutes < s.endMinutes
      ? [[s.startMinutes, s.endMinutes]]
      : [
          [s.startMinutes, 24 * 60],
          [0, s.endMinutes],
        ];
  const rA = ranges(a);
  const rB = ranges(b);
  for (const [as, ae] of rA) {
    for (const [bs, be] of rB) {
      if (as < be && bs < ae) return true;
    }
  }
  return false;
}

/** Returns true if wall time (minutes since midnight) on the given date is inside a quiet block. */
export function isQuietHour(
  blocks: Block[],
  date: string,
  weekday: Weekday,
  minutes: number
): boolean {
  const quietBlocks = blocks.filter((b) => b.quietKind !== null);
  const instances = instancesForDate(quietBlocks, date, weekday);
  return instances.some((inst) => minutesInSlot(inst.slot, minutes));
}

function minutesInSlot(slot: TimeSlot, m: number): boolean {
  if (slot.startMinutes < slot.endMinutes) {
    return m >= slot.startMinutes && m < slot.endMinutes;
  }
  return m >= slot.startMinutes || m < slot.endMinutes;
}

export function hourRangeForWeek(instances: BlockInstance[]): [number, number] {
  if (instances.length === 0) return [6, 22];
  let minH = 24;
  let maxH = 0;
  for (const i of instances) {
    const start = Math.floor(i.slot.startMinutes / 60);
    const end = Math.ceil(i.slot.endMinutes / 60);
    minH = Math.min(minH, start);
    maxH = Math.max(maxH, end === 0 ? 24 : end);
  }
  // Pad one hour each side, keep within 0–24.
  return [Math.max(0, minH - 1), Math.min(24, Math.max(maxH + 1, minH + 4))];
}

export function isPermanent(b: Block): b is PermanentBlock {
  return b.kind === "permanent";
}
export function isTemporary(b: Block): b is TemporaryBlock {
  return b.kind === "temporary";
}
