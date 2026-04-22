"use client";

import Modal from "@/components/Modal";
import type { Block } from "@/types/smart-reminders";
import type { BlockInstance } from "@/lib/sr-helpers";
import { formatTime } from "@/lib/time";

interface Props {
  open: boolean;
  mover: Block | null;
  existing: BlockInstance[];
  onChoose: (choice: "keep" | "replace" | "cancel") => void;
  onClose: () => void;
}

export default function OverlapSheet({
  open,
  mover,
  existing,
  onChoose,
  onClose,
}: Props) {
  return (
    <Modal open={open} onClose={onClose} title="Overlap" size="sm">
      <div className="space-y-3">
        <p className="text-sm text-ink-700">
          <strong>{mover?.name || "This block"}</strong> overlaps with:
        </p>
        <ul className="space-y-1 rounded-lg bg-ink-100 p-2 text-sm">
          {existing.map((e) => (
            <li key={e.block.id}>
              <span className="font-medium">{e.block.name}</span>{" "}
              <span className="text-ink-500">
                ({formatTime(e.slot.startMinutes)}–
                {formatTime(e.slot.endMinutes)})
              </span>
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-1 gap-2">
          <button
            className="btn-soft justify-between"
            onClick={() => onChoose("keep")}
          >
            <span>Keep both</span>
            <span className="text-xs text-ink-500">Both exist in this slot</span>
          </button>
          <button
            className="btn-soft justify-between"
            onClick={() => onChoose("replace")}
          >
            <span>Replace</span>
            <span className="text-xs text-ink-500">
              Remove the existing block{existing.length > 1 ? "s" : ""}
            </span>
          </button>
          <button
            className="btn-ghost justify-between"
            onClick={() => onChoose("cancel")}
          >
            <span>Cancel</span>
            <span className="text-xs text-ink-500">Snap back</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
