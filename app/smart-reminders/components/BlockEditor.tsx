"use client";

import { useEffect, useState } from "react";
import Modal from "@/components/Modal";
import { useSmartRemindersStore } from "@/stores/smartRemindersStore";
import type {
  Block,
  BlockKind,
  PermanentBlock,
  TemporaryBlock,
  Weekday,
} from "@/types/smart-reminders";
import { parseTimeToMinutes, formatTime, isoDate, WEEKDAY_LABELS } from "@/lib/time";
import { toast } from "@/components/ToastHost";

interface Props {
  open: boolean;
  onClose: () => void;
  block: Block | null;
}

// BEST-GUESS: reasonable defaults for new blocks
const DEFAULT_START = 9 * 60;
const DEFAULT_END = 10 * 60;

export default function BlockEditor({ open, onClose, block }: Props) {
  const addPermanent = useSmartRemindersStore((s) => s.addPermanentBlock);
  const addTemporary = useSmartRemindersStore((s) => s.addTemporaryBlock);
  const updateBlock = useSmartRemindersStore((s) => s.updateBlock);
  const deleteBlock = useSmartRemindersStore((s) => s.deleteBlock);

  const [name, setName] = useState("");
  const [kind, setKind] = useState<BlockKind>("permanent");
  const [quietKind, setQuietKind] = useState<PermanentBlock["quietKind"]>(null);

  // Permanent fields
  const [selectedDays, setSelectedDays] = useState<Weekday[]>([1, 2, 3, 4, 5]);
  const [startText, setStartText] = useState("9am");
  const [endText, setEndText] = useState("5pm");

  // Temporary fields
  const [startDate, setStartDate] = useState(isoDate(new Date()));
  const [endDate, setEndDate] = useState(isoDate(new Date()));
  const [tempStart, setTempStart] = useState("2pm");
  const [tempEnd, setTempEnd] = useState("3pm");

  useEffect(() => {
    if (!open) return;
    if (block) {
      setName(block.name);
      setKind(block.kind);
      setQuietKind(block.quietKind);
      if (block.kind === "permanent") {
        const days = Object.keys(block.daySlots).map(Number) as Weekday[];
        setSelectedDays(days);
        const first = Object.values(block.daySlots)[0];
        if (first) {
          setStartText(formatTime(first.startMinutes));
          setEndText(formatTime(first.endMinutes));
        }
      } else {
        setStartDate(block.startDate);
        setEndDate(block.endDate);
        setTempStart(formatTime(block.slot.startMinutes));
        setTempEnd(formatTime(block.slot.endMinutes));
      }
    } else {
      setName("");
      setKind("permanent");
      setQuietKind(null);
      setSelectedDays([1, 2, 3, 4, 5]);
      setStartText(formatTime(DEFAULT_START));
      setEndText(formatTime(DEFAULT_END));
      const today = isoDate(new Date());
      setStartDate(today);
      setEndDate(today);
      setTempStart("2pm");
      setTempEnd("3pm");
    }
  }, [open, block]);

  const toggleDay = (d: Weekday) => {
    setSelectedDays((xs) =>
      xs.includes(d) ? xs.filter((x) => x !== d) : [...xs, d].sort((a, b) => a - b)
    );
  };

  const handleSave = () => {
    if (!name.trim()) {
      toast("error", "Name is required.");
      return;
    }

    if (kind === "permanent") {
      const start = parseTimeToMinutes(startText);
      const end = parseTimeToMinutes(endText);
      if (start === null || end === null) {
        toast("error", "Times must be like '9am' or '14:30'.");
        return;
      }
      if (selectedDays.length === 0) {
        toast("error", "Pick at least one day.");
        return;
      }
      const daySlots: Partial<Record<Weekday, { startMinutes: number; endMinutes: number }>> = {};
      selectedDays.forEach((d) => {
        daySlots[d] = { startMinutes: start, endMinutes: end };
      });
      if (block && block.kind === "permanent") {
        updateBlock(block.id, {
          name: name.trim(),
          quietKind,
          daySlots,
        } as Partial<PermanentBlock>);
        toast("success", "Block updated.");
      } else {
        addPermanent({ name: name.trim(), daySlots, quietKind });
        toast("success", "Permanent block added.");
      }
      onClose();
      return;
    }

    // Temporary
    const start = parseTimeToMinutes(tempStart);
    const end = parseTimeToMinutes(tempEnd);
    if (start === null || end === null) {
      toast("error", "Times must be like '9am' or '14:30'.");
      return;
    }
    if (startDate > endDate) {
      toast("error", "End date must be on or after start date.");
      return;
    }
    if (block && block.kind === "temporary") {
      updateBlock(block.id, {
        name: name.trim(),
        quietKind,
        startDate,
        endDate,
        slot: { startMinutes: start, endMinutes: end },
      } as Partial<TemporaryBlock>);
      toast("success", "Block updated.");
    } else {
      addTemporary({
        name: name.trim(),
        startDate,
        endDate,
        slot: { startMinutes: start, endMinutes: end },
        quietKind,
      });
      toast("success", "Temporary block added.");
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={block ? "Edit block" : "Add block"}
    >
      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-500">
            Name
          </label>
          <input
            className="input-field"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Work, Sleep, Gym…"
            autoFocus
          />
        </div>

        {!block && (
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-500">
              Block type
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setKind("permanent")}
                className={`flex-1 rounded-lg border p-3 text-left text-sm transition ${
                  kind === "permanent"
                    ? "border-accent bg-accent-soft"
                    : "border-ink-200 bg-white hover:border-ink-300"
                }`}
              >
                <div className="font-medium">Permanent</div>
                <div className="text-xs text-ink-500">
                  Recurs weekly, stays on your schedule.
                </div>
              </button>
              <button
                type="button"
                onClick={() => setKind("temporary")}
                className={`flex-1 rounded-lg border p-3 text-left text-sm transition ${
                  kind === "temporary"
                    ? "border-accent bg-accent-soft"
                    : "border-ink-200 bg-white hover:border-ink-300"
                }`}
              >
                <div className="font-medium">Temporary</div>
                <div className="text-xs text-ink-500">
                  One-off. Auto-deletes after the end date.
                </div>
              </button>
            </div>
          </div>
        )}

        {kind === "permanent" ? (
          <>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-500">
                Days
              </label>
              <div className="flex gap-1">
                {([0, 1, 2, 3, 4, 5, 6] as Weekday[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleDay(d)}
                    className={`flex-1 rounded-md border py-1.5 text-xs ${
                      selectedDays.includes(d)
                        ? "border-accent bg-accent-soft text-accent"
                        : "border-ink-200 bg-white text-ink-500 hover:bg-ink-50"
                    }`}
                  >
                    {WEEKDAY_LABELS[d]}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-500">
                  Start
                </label>
                <input
                  className="input-field"
                  value={startText}
                  onChange={(e) => setStartText(e.target.value)}
                  placeholder="9am"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-500">
                  End
                </label>
                <input
                  className="input-field"
                  value={endText}
                  onChange={(e) => setEndText(e.target.value)}
                  placeholder="5pm"
                />
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-500">
                  Start date
                </label>
                <input
                  type="date"
                  className="input-field"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-500">
                  End date
                </label>
                <input
                  type="date"
                  className="input-field"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-500">
                  Start
                </label>
                <input
                  className="input-field"
                  value={tempStart}
                  onChange={(e) => setTempStart(e.target.value)}
                  placeholder="2pm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-500">
                  End
                </label>
                <input
                  className="input-field"
                  value={tempEnd}
                  onChange={(e) => setTempEnd(e.target.value)}
                  placeholder="3pm"
                />
              </div>
            </div>
          </>
        )}

        <div>
          <label className="mb-1 block text-xs font-medium text-ink-500">
            Quiet kind
          </label>
          <div className="flex gap-1 text-xs">
            {[
              { v: null, label: "None" },
              { v: "sleep", label: "Sleep" },
              { v: "focus", label: "Focus" },
            ].map((opt) => (
              <button
                type="button"
                key={String(opt.v)}
                onClick={() => setQuietKind(opt.v as PermanentBlock["quietKind"])}
                className={`flex-1 rounded-md border py-1.5 ${
                  quietKind === opt.v
                    ? "border-accent bg-accent-soft text-accent"
                    : "border-ink-200 bg-white text-ink-500 hover:bg-ink-50"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="mt-1 text-xs text-ink-500">
            Sleep / Focus blocks auto-become quiet hours (AI-suggested reminders
            won't fire inside).
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-ink-100 pt-4">
          {block && (
            <button
              className="btn-ghost text-red-600 hover:bg-red-50"
              onClick={() => {
                if (!confirm("Delete this block? Attached reminders become wall-clock.")) return;
                deleteBlock(block.id);
                onClose();
              }}
            >
              Delete
            </button>
          )}
          <div className="ml-auto flex gap-2">
            <button className="btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button className="btn-primary" onClick={handleSave}>
              {block ? "Save" : "Add block"}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
