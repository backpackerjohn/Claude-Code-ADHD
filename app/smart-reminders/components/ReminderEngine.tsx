"use client";

import { useEffect, useRef } from "react";
import { useSmartRemindersStore } from "@/stores/smartRemindersStore";
import type { Reminder, Block, Weekday } from "@/types/smart-reminders";
import { instancesForDate, isQuietHour } from "@/lib/sr-helpers";
import { isoDate } from "@/lib/time";

// BEST-GUESS: tick every 30s; fire reminders whose time has passed and
// which weren't already fired in the current minute. Keep it simple —
// no catch-up for missed reminders while the tab was closed.

const TICK_MS = 30_000;

function computeFireMoments(
  blocks: Block[],
  reminders: Reminder[],
  now: Date
): Array<{ reminder: Reminder; fireAt: Date; blockName?: string }> {
  const out: Array<{ reminder: Reminder; fireAt: Date; blockName?: string }> =
    [];
  const today = isoDate(now);
  const weekday = now.getDay() as Weekday;

  for (const r of reminders) {
    if (r.dismissed) continue;

    if (r.anchor.kind === "wallclock") {
      const isToday =
        r.anchor.days === "daily" || r.anchor.days.includes(weekday);
      if (!isToday) continue;
      const fire = new Date(now);
      fire.setHours(0, 0, 0, 0);
      fire.setMinutes(r.anchor.timeMinutes);
      // AI-suggested respects quiet hours absolutely.
      if (r.source === "ai-suggested") {
        if (isQuietHour(blocks, today, weekday, r.anchor.timeMinutes)) continue;
      }
      out.push({ reminder: r, fireAt: fire });
      continue;
    }

    // Block-anchored
    const anchor = r.anchor; // narrowed below
    if (anchor.kind !== "block") continue;
    const block = blocks.find((b) => b.id === anchor.blockId);
    if (!block) continue;
    const instances = instancesForDate(blocks, today, weekday).filter(
      (i) => i.block.id === block.id
    );
    for (const inst of instances) {
      const fireMin =
        inst.slot.startMinutes + anchor.offsetMinutes;
      if (fireMin < 0 || fireMin >= 24 * 60) continue;
      if (r.source === "ai-suggested") {
        if (isQuietHour(blocks, today, weekday, fireMin)) continue;
      }
      const fire = new Date(now);
      fire.setHours(0, 0, 0, 0);
      fire.setMinutes(fireMin);
      out.push({ reminder: r, fireAt: fire, blockName: block.name });
    }
  }
  return out;
}

export default function ReminderEngine() {
  const hydrated = useSmartRemindersStore((s) => s.hydrated);
  const firedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!hydrated) return;

    const tick = () => {
      const state = useSmartRemindersStore.getState();
      const now = new Date();
      const moments = computeFireMoments(state.blocks, state.reminders, now);

      for (const m of moments) {
        if (m.fireAt.getTime() > now.getTime()) continue;
        // Key: reminderId + minute-of-day
        const key = `${m.reminder.id}:${m.fireAt.getFullYear()}-${m.fireAt.getMonth()}-${m.fireAt.getDate()}-${m.fireAt.getHours()}:${m.fireAt.getMinutes()}`;
        if (firedRef.current.has(key)) continue;
        // Also dedupe against already-persisted fired records (pending or recent).
        const alreadyFired = state.fired.some(
          (f) =>
            f.reminderId === m.reminder.id &&
            Math.abs(f.fireAtMs - m.fireAt.getTime()) < 60_000
        );
        if (alreadyFired) {
          firedRef.current.add(key);
          continue;
        }
        firedRef.current.add(key);
        state.fire({
          reminderId: m.reminder.id,
          fireAtMs: m.fireAt.getTime(),
          message: m.reminder.message,
          blockName: m.blockName,
        });
      }

      // Auto-unsnooze: if a snoozed reminder's snoozeUntil passed, re-fire.
      const snoozedReady = state.fired.filter(
        (f) =>
          f.status === "snoozed" &&
          f.snoozeUntilMs !== undefined &&
          f.snoozeUntilMs <= now.getTime()
      );
      for (const f of snoozedReady) {
        state.setFiredStatus(f.id, "pending");
      }
    };

    // Run immediately on mount and then on interval.
    tick();
    const id = setInterval(tick, TICK_MS);
    return () => clearInterval(id);
  }, [hydrated]);

  return null;
}
