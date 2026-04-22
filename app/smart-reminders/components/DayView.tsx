"use client";

import { useMemo, useState } from "react";
import clsx from "clsx";
import { useSmartRemindersStore } from "@/stores/smartRemindersStore";
import { instancesForDate, hourRangeForWeek } from "@/lib/sr-helpers";
import { formatTime, isoDate, WEEKDAY_LABELS, addDays } from "@/lib/time";
import type { Block, Weekday } from "@/types/smart-reminders";

interface Props {
  onEditBlock: (b: Block) => void;
}

export default function DayView({ onEditBlock }: Props) {
  const blocks = useSmartRemindersStore((s) => s.blocks);
  const [offset, setOffset] = useState(0);
  const base = addDays(new Date(), offset);
  const weekday = base.getDay() as Weekday;
  const date = isoDate(base);

  const instances = useMemo(
    () => instancesForDate(blocks, date, weekday),
    [blocks, date, weekday]
  );

  const [hourStart, hourEnd] = useMemo(
    () => hourRangeForWeek(instances),
    [instances]
  );
  const hours = hourEnd - hourStart;
  const cellHeight = 48;

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button
          className="btn-ghost"
          onClick={() => setOffset((o) => o - 1)}
          aria-label="Previous day"
        >
          ‹
        </button>
        <div className="text-sm font-medium">
          {WEEKDAY_LABELS[weekday]} · {base.getMonth() + 1}/{base.getDate()}
        </div>
        <button
          className="btn-ghost"
          onClick={() => setOffset((o) => o + 1)}
          aria-label="Next day"
        >
          ›
        </button>
      </div>

      <div className="rounded-xl border border-ink-200 bg-white shadow-card">
        <div
          className="relative grid grid-cols-[56px_1fr]"
          style={{ height: hours * cellHeight }}
        >
          <div className="relative">
            {Array.from({ length: hours }, (_, i) => (
              <div
                key={i}
                className="absolute w-full border-t border-ink-100 pr-2 text-right text-[10px] text-ink-500"
                style={{ top: i * cellHeight, height: cellHeight }}
              >
                {formatTime((hourStart + i) * 60)}
              </div>
            ))}
          </div>
          <div className="relative border-l border-ink-100">
            {Array.from({ length: hours }, (_, i) => (
              <div
                key={i}
                className="absolute inset-x-0 border-t border-ink-100"
                style={{ top: i * cellHeight, height: cellHeight }}
              />
            ))}
            {instances.map((inst) => {
              const top =
                ((inst.slot.startMinutes - hourStart * 60) / 60) * cellHeight;
              const h =
                ((inst.slot.endMinutes > inst.slot.startMinutes
                  ? inst.slot.endMinutes - inst.slot.startMinutes
                  : 24 * 60 - inst.slot.startMinutes) /
                  60) *
                cellHeight;
              return (
                <button
                  key={inst.block.id}
                  onClick={() => onEditBlock(inst.block)}
                  className={clsx(
                    "absolute left-1 right-1 rounded-md border px-2 py-1 text-left text-sm shadow-card",
                    inst.block.kind === "permanent"
                      ? "border-accent-ring bg-accent-soft"
                      : "border-amber-300 bg-amber-50",
                    inst.block.quietKind === "sleep" &&
                      "border-indigo-300 bg-indigo-50",
                    inst.block.quietKind === "focus" &&
                      "border-rose-300 bg-rose-50"
                  )}
                  style={{ top, height: Math.max(h, 24) }}
                >
                  <div className="truncate font-medium">{inst.block.name}</div>
                  <div className="truncate text-xs text-ink-500">
                    {formatTime(inst.slot.startMinutes)}–
                    {formatTime(inst.slot.endMinutes)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
