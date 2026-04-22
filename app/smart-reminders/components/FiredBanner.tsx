"use client";

import { useMemo } from "react";
import { useSmartRemindersStore } from "@/stores/smartRemindersStore";
import { formatTime } from "@/lib/time";

export default function FiredBanner() {
  const fired = useSmartRemindersStore((s) => s.fired);
  const setStatus = useSmartRemindersStore((s) => s.setFiredStatus);

  const pending = useMemo(
    () => fired.filter((f) => f.status === "pending"),
    [fired]
  );

  if (pending.length === 0) return null;

  const top = pending[0];

  return (
    <div className="fixed inset-x-0 top-[56px] z-40 mx-auto max-w-3xl px-4 pt-2">
      <div className="flex items-center justify-between rounded-xl border border-accent-ring bg-accent-soft px-3 py-2 shadow-pop animate-slide-up">
        <div>
          <div className="text-sm font-medium text-ink-900">
            🔔 {top.message}
          </div>
          <div className="text-xs text-ink-500">
            {formatTime(
              new Date(top.fireAtMs).getHours() * 60 +
                new Date(top.fireAtMs).getMinutes()
            )}
            {top.blockName ? ` · ${top.blockName}` : ""}
            {pending.length > 1 && ` · ${pending.length - 1} more pending`}
          </div>
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => setStatus(top.id, "done")}
            className="btn-soft"
          >
            Done
          </button>
          <button
            onClick={() =>
              setStatus(top.id, "snoozed", Date.now() + 10 * 60_000)
            }
            className="btn-ghost"
          >
            10m
          </button>
          <button
            onClick={() => setStatus(top.id, "skipped")}
            className="btn-ghost"
          >
            Skip
          </button>
        </div>
      </div>
    </div>
  );
}
