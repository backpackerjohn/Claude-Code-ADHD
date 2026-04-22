"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSmartRemindersStore } from "@/stores/smartRemindersStore";
import BlockEditor from "../components/BlockEditor";
import type { Block, Weekday } from "@/types/smart-reminders";
import { formatTime, WEEKDAY_LABELS } from "@/lib/time";

export default function RoutinesPage() {
  const hydrate = useSmartRemindersStore((s) => s.hydrate);
  const hydrated = useSmartRemindersStore((s) => s.hydrated);
  const blocks = useSmartRemindersStore((s) => s.blocks);

  const [editing, setEditing] = useState<Block | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!hydrated) hydrate();
  }, [hydrate, hydrated]);

  const permanent = useMemo(
    () => blocks.filter((b) => b.kind === "permanent"),
    [blocks]
  );
  const temporary = useMemo(
    () => blocks.filter((b) => b.kind === "temporary"),
    [blocks]
  );

  return (
    <div className="mx-auto max-w-[720px] px-4 pt-4">
      <div className="mb-3 flex items-center gap-3">
        <Link href="/smart-reminders" className="btn-ghost">
          ‹ Back
        </Link>
        <h1 className="text-xl font-semibold">Routines</h1>
      </div>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-ink-700">Permanent</h2>
        <ul className="space-y-2">
          {permanent.length === 0 && (
            <li className="rounded-xl border border-dashed border-ink-200 p-4 text-sm text-ink-500">
              No permanent blocks yet.
            </li>
          )}
          {permanent.map((b) => {
            if (b.kind !== "permanent") return null;
            const days = Object.keys(b.daySlots)
              .map(Number)
              .sort((a, b) => a - b) as Weekday[];
            const first = Object.values(b.daySlots)[0];
            return (
              <li key={b.id}>
                <button
                  onClick={() => {
                    setEditing(b);
                    setOpen(true);
                  }}
                  className="w-full rounded-xl border border-ink-200 bg-white p-3 text-left shadow-card transition hover:border-ink-300"
                >
                  <div className="text-sm font-medium">{b.name}</div>
                  <div className="mt-0.5 text-xs text-ink-500">
                    {days.map((d) => WEEKDAY_LABELS[d]).join(" · ")} ·{" "}
                    {first
                      ? `${formatTime(first.startMinutes)}–${formatTime(first.endMinutes)}`
                      : "no time"}
                    {b.quietKind && ` · Quiet: ${b.quietKind}`}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-6">
        <h2 className="mb-2 text-sm font-semibold text-ink-700">Temporary</h2>
        <ul className="space-y-2">
          {temporary.length === 0 && (
            <li className="rounded-xl border border-dashed border-ink-200 p-4 text-sm text-ink-500">
              No temporary blocks. They auto-delete after their end date.
            </li>
          )}
          {temporary.map((b) => {
            if (b.kind !== "temporary") return null;
            return (
              <li key={b.id}>
                <button
                  onClick={() => {
                    setEditing(b);
                    setOpen(true);
                  }}
                  className="w-full rounded-xl border border-amber-300 bg-amber-50 p-3 text-left shadow-card transition hover:border-amber-400"
                >
                  <div className="text-sm font-medium">{b.name}</div>
                  <div className="mt-0.5 text-xs text-ink-600">
                    {b.startDate === b.endDate
                      ? b.startDate
                      : `${b.startDate} → ${b.endDate}`}{" "}
                    · {formatTime(b.slot.startMinutes)}–
                    {formatTime(b.slot.endMinutes)}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <BlockEditor
        open={open}
        onClose={() => {
          setOpen(false);
          setEditing(null);
        }}
        block={editing}
      />
    </div>
  );
}
