"use client";

import { useMemo, useState } from "react";
import clsx from "clsx";
import { useSmartRemindersStore } from "@/stores/smartRemindersStore";
import {
  instancesForWeek,
  hourRangeForWeek,
  overlapsOnDate,
  type BlockInstance,
} from "@/lib/sr-helpers";
import { startOfWeek, addDays, formatTime, isoDate, WEEKDAY_LABELS } from "@/lib/time";
import type { Block, Weekday } from "@/types/smart-reminders";
import OverlapSheet from "./OverlapSheet";

interface Props {
  onEditBlock: (b: Block) => void;
}

interface DragState {
  blockId: string;
  pointerOffsetMinutes: number;
}

export default function WeekView({ onEditBlock }: Props) {
  const blocks = useSmartRemindersStore((s) => s.blocks);
  const movePermanent = useSmartRemindersStore((s) => s.movePermanentBlock);
  const moveTemporary = useSmartRemindersStore((s) => s.moveTemporaryBlock);

  const [weekStart] = useState(() => startOfWeek(new Date()));
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [overlap, setOverlap] = useState<{
    mover: Block;
    existing: BlockInstance[];
    apply: (choice: "keep" | "replace" | "cancel") => void;
  } | null>(null);

  const instances = useMemo(
    () => instancesForWeek(blocks, weekStart),
    [blocks, weekStart]
  );
  const [hourStart, hourEnd] = useMemo(
    () => hourRangeForWeek(instances),
    [instances]
  );
  const hours = hourEnd - hourStart;
  const cellHeight = 36; // px per hour

  const days = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const d = addDays(weekStart, i);
        return { date: isoDate(d), weekday: d.getDay() as Weekday, d };
      }),
    [weekStart]
  );

  const handleDragStart = (
    e: React.DragEvent,
    block: Block,
    slotStart: number
  ) => {
    setDragState({
      blockId: block.id,
      pointerOffsetMinutes: 0, // top of block
    });
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", block.id);
  };

  const handleDrop = (
    e: React.DragEvent,
    targetWeekday: Weekday,
    targetDate: string
  ) => {
    e.preventDefault();
    const blockId = e.dataTransfer.getData("text/plain");
    const block = blocks.find((b) => b.id === blockId);
    if (!block) return;

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const y = e.clientY - rect.top;
    const minutesFromTop = Math.round((y / cellHeight) * 60 / 15) * 15;
    const startMinutes = Math.max(0, hourStart * 60 + minutesFromTop);

    const duration =
      block.kind === "permanent"
        ? (() => {
            const firstSlot = Object.values(block.daySlots)[0];
            return firstSlot
              ? firstSlot.endMinutes - firstSlot.startMinutes
              : 60;
          })()
        : block.slot.endMinutes - block.slot.startMinutes;

    const targetSlot = {
      startMinutes,
      endMinutes: Math.min(24 * 60, startMinutes + duration),
    };

    const overlapping = overlapsOnDate(
      blocks,
      targetDate,
      targetWeekday,
      targetSlot,
      block.id
    );

    const doMove = () => {
      if (block.kind === "permanent") {
        movePermanent(block.id, targetWeekday, startMinutes);
      } else {
        moveTemporary(block.id, targetDate, targetDate, startMinutes);
      }
    };

    if (overlapping.length > 0) {
      setOverlap({
        mover: block,
        existing: overlapping,
        apply: (choice) => {
          if (choice === "cancel") {
            setOverlap(null);
            return;
          }
          if (choice === "keep") {
            doMove();
            setOverlap(null);
            return;
          }
          // replace: delete overlapping blocks first, then move
          overlapping.forEach((o) => {
            useSmartRemindersStore.getState().deleteBlock(o.block.id);
          });
          doMove();
          setOverlap(null);
        },
      });
      return;
    }

    doMove();
  };

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[720px] rounded-xl border border-ink-200 bg-white shadow-card">
        <div className="grid grid-cols-[56px_repeat(7,1fr)] border-b border-ink-200">
          <div />
          {days.map((d) => {
            const isToday = d.date === isoDate(new Date());
            return (
              <div
                key={d.date}
                className={clsx(
                  "border-l border-ink-100 px-2 py-2 text-xs",
                  isToday ? "bg-accent-soft/50 text-accent" : "text-ink-500"
                )}
              >
                <div className="font-medium">{WEEKDAY_LABELS[d.weekday]}</div>
                <div className="text-[10px]">
                  {d.d.getMonth() + 1}/{d.d.getDate()}
                </div>
              </div>
            );
          })}
        </div>
        <div
          className="relative grid grid-cols-[56px_repeat(7,1fr)]"
          style={{ height: hours * cellHeight }}
        >
          {/* Hour axis */}
          <div className="relative">
            {Array.from({ length: hours }, (_, i) => (
              <div
                key={i}
                className="absolute w-full border-t border-ink-100 text-right pr-2 text-[10px] text-ink-500"
                style={{ top: i * cellHeight, height: cellHeight }}
              >
                {formatTime((hourStart + i) * 60)}
              </div>
            ))}
          </div>
          {/* Day columns */}
          {days.map((d) => (
            <div
              key={d.date}
              className="relative border-l border-ink-100"
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
              }}
              onDrop={(e) => handleDrop(e, d.weekday, d.date)}
            >
              {Array.from({ length: hours }, (_, i) => (
                <div
                  key={i}
                  className="absolute inset-x-0 border-t border-ink-100"
                  style={{ top: i * cellHeight, height: cellHeight }}
                />
              ))}
              {instances
                .filter((inst) => inst.date === d.date)
                .map((inst) => {
                  const top =
                    ((inst.slot.startMinutes - hourStart * 60) / 60) *
                    cellHeight;
                  const rawHeight =
                    ((inst.slot.endMinutes - inst.slot.startMinutes) / 60) *
                    cellHeight;
                  const height =
                    inst.slot.endMinutes > inst.slot.startMinutes
                      ? rawHeight
                      : // wrap around — clip to day
                        ((24 * 60 - inst.slot.startMinutes) / 60) * cellHeight;
                  return (
                    <div
                      key={inst.block.id + d.date}
                      draggable
                      onDragStart={(e) =>
                        handleDragStart(e, inst.block, inst.slot.startMinutes)
                      }
                      onClick={() => onEditBlock(inst.block)}
                      className={clsx(
                        "absolute left-0.5 right-0.5 cursor-grab rounded-md border px-1.5 py-1 text-[11px] shadow-card transition active:cursor-grabbing",
                        inst.block.kind === "permanent"
                          ? "border-accent-ring bg-accent-soft text-ink-900"
                          : "border-amber-300 bg-amber-50 text-ink-900",
                        inst.block.quietKind === "sleep" &&
                          "border-indigo-300 bg-indigo-50",
                        inst.block.quietKind === "focus" &&
                          "border-rose-300 bg-rose-50"
                      )}
                      style={{ top, height: Math.max(height, 18) }}
                    >
                      <div className="truncate font-medium">{inst.block.name}</div>
                      <div className="truncate text-ink-500">
                        {formatTime(inst.slot.startMinutes)}–
                        {formatTime(inst.slot.endMinutes)}
                      </div>
                    </div>
                  );
                })}
            </div>
          ))}
        </div>
      </div>
      <OverlapSheet
        open={!!overlap}
        mover={overlap?.mover ?? null}
        existing={overlap?.existing ?? []}
        onChoose={(c) => overlap?.apply(c)}
        onClose={() => setOverlap(null)}
      />
    </div>
  );
}
