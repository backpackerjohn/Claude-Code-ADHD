"use client";

import { useEffect, useMemo, useState } from "react";
import Modal from "@/components/Modal";
import { useSmartRemindersStore } from "@/stores/smartRemindersStore";
import type { ReminderAnchor, Weekday } from "@/types/smart-reminders";
import { parseTimeToMinutes, WEEKDAY_LABELS, isoDate } from "@/lib/time";
import { isQuietHour } from "@/lib/sr-helpers";
import { toast } from "@/components/ToastHost";

interface Props {
  open: boolean;
  onClose: () => void;
  initialBlockId?: string | null;
}

type Mode = "block" | "wallclock";

export default function ReminderAuthor({ open, onClose, initialBlockId }: Props) {
  const blocks = useSmartRemindersStore((s) => s.blocks);
  const addReminder = useSmartRemindersStore((s) => s.addReminder);

  const [message, setMessage] = useState("");
  const [mode, setMode] = useState<Mode>("block");
  const [blockId, setBlockId] = useState<string>("");
  const [offsetText, setOffsetText] = useState("-5");
  const [timeText, setTimeText] = useState("8pm");
  const [days, setDays] = useState<Weekday[]>([1, 2, 3, 4, 5]);
  const [daily, setDaily] = useState(true);

  useEffect(() => {
    if (!open) return;
    setMessage("");
    setMode(initialBlockId ? "block" : "block");
    setBlockId(initialBlockId || blocks[0]?.id || "");
    setOffsetText("-5");
    setTimeText("8pm");
    setDays([1, 2, 3, 4, 5]);
    setDaily(true);
  }, [open, initialBlockId, blocks]);

  const warnQuietHours = useMemo(() => {
    if (mode !== "wallclock") return null;
    const m = parseTimeToMinutes(timeText);
    if (m === null) return null;
    const today = new Date();
    const quiet = isQuietHour(
      blocks,
      isoDate(today),
      today.getDay() as Weekday,
      m
    );
    return quiet
      ? "This time is inside a quiet-hours block. User-authored reminders still fire — confirming means you accept that."
      : null;
  }, [mode, timeText, blocks]);

  const handleSave = () => {
    if (!message.trim()) {
      toast("error", "Write a reminder message.");
      return;
    }
    let anchor: ReminderAnchor;
    if (mode === "block") {
      if (!blockId) {
        toast("error", "Pick a block.");
        return;
      }
      const offsetMinutes = parseInt(offsetText, 10);
      if (Number.isNaN(offsetMinutes)) {
        toast("error", "Offset must be a number of minutes (negative = before).");
        return;
      }
      anchor = { kind: "block", blockId, offsetMinutes };
    } else {
      const t = parseTimeToMinutes(timeText);
      if (t === null) {
        toast("error", "Time must be like '9am' or '14:30'.");
        return;
      }
      anchor = {
        kind: "wallclock",
        timeMinutes: t,
        days: daily ? "daily" : days,
      };
    }
    addReminder({ message: message.trim(), anchor, source: "user" });
    toast("success", "Reminder saved.");
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="New reminder">
      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-500">
            Message
          </label>
          <input
            className="input-field"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Pack lunch, Take meds, Stretch…"
            autoFocus
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-ink-500">
            Anchor
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode("block")}
              className={`flex-1 rounded-lg border p-3 text-left text-sm ${
                mode === "block"
                  ? "border-accent bg-accent-soft"
                  : "border-ink-200 bg-white"
              }`}
            >
              <div className="font-medium">Tied to a block</div>
              <div className="text-xs text-ink-500">
                Moves with the block (travel rule).
              </div>
            </button>
            <button
              type="button"
              onClick={() => setMode("wallclock")}
              className={`flex-1 rounded-lg border p-3 text-left text-sm ${
                mode === "wallclock"
                  ? "border-accent bg-accent-soft"
                  : "border-ink-200 bg-white"
              }`}
            >
              <div className="font-medium">Wall-clock</div>
              <div className="text-xs text-ink-500">
                Fires at a set time on chosen days.
              </div>
            </button>
          </div>
        </div>

        {mode === "block" ? (
          <>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-500">
                Block
              </label>
              <select
                className="input-field"
                value={blockId}
                onChange={(e) => setBlockId(e.target.value)}
              >
                <option value="">— pick a block —</option>
                {blocks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} {b.kind === "temporary" ? "(temp)" : ""}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-500">
                Offset (minutes — negative = before start)
              </label>
              <input
                className="input-field"
                type="number"
                value={offsetText}
                onChange={(e) => setOffsetText(e.target.value)}
              />
            </div>
          </>
        ) : (
          <>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-500">
                Time
              </label>
              <input
                className="input-field"
                value={timeText}
                onChange={(e) => setTimeText(e.target.value)}
                placeholder="8pm"
              />
              {warnQuietHours && (
                <div className="mt-2 rounded-md border border-amber-200 bg-amber-50 p-2 text-xs text-amber-900">
                  ⚠ {warnQuietHours}
                </div>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-500">
                Days
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={daily}
                  onChange={(e) => setDaily(e.target.checked)}
                />
                Every day
              </label>
              {!daily && (
                <div className="mt-2 flex gap-1">
                  {([0, 1, 2, 3, 4, 5, 6] as Weekday[]).map((d) => (
                    <button
                      type="button"
                      key={d}
                      onClick={() =>
                        setDays((xs) =>
                          xs.includes(d)
                            ? xs.filter((x) => x !== d)
                            : [...xs, d].sort((a, b) => a - b)
                        )
                      }
                      className={`flex-1 rounded-md border py-1.5 text-xs ${
                        days.includes(d)
                          ? "border-accent bg-accent-soft text-accent"
                          : "border-ink-200 bg-white text-ink-500"
                      }`}
                    >
                      {WEEKDAY_LABELS[d]}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        <div className="flex justify-end gap-2 border-t border-ink-100 pt-4">
          <button className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" onClick={handleSave}>
            Save reminder
          </button>
        </div>
      </div>
    </Modal>
  );
}
