"use client";

import { useState } from "react";
import clsx from "clsx";
import type { Chunk } from "@/types/task-breakdown";
import { useTaskBreakdownStore } from "@/stores/taskBreakdownStore";
import { toast } from "@/components/ToastHost";

interface Props {
  breakdownId: string;
  breakdownTitle: string;
  chunk: Chunk;
  index: number;
  total: number;
}

const bucketLabel: Record<string, string> = {
  quick: "quick <15m",
  medium: "15–45m",
  long: "45m+",
};

const bucketColor: Record<string, string> = {
  quick: "bg-emerald-50 text-emerald-800",
  medium: "bg-amber-50 text-amber-800",
  long: "bg-rose-50 text-rose-800",
};

export default function ChunkCard({
  breakdownId,
  breakdownTitle,
  chunk,
  index,
  total,
}: Props) {
  const toggleChunkDone = useTaskBreakdownStore((s) => s.toggleChunkDone);
  const toggleSubStep = useTaskBreakdownStore((s) => s.toggleSubStep);
  const revealSteps = useTaskBreakdownStore((s) => s.revealSteps);
  const hideSteps = useTaskBreakdownStore((s) => s.hideSteps);
  const renameChunk = useTaskBreakdownStore((s) => s.renameChunk);
  const deleteChunk = useTaskBreakdownStore((s) => s.deleteChunk);
  const insertChunkAfter = useTaskBreakdownStore((s) => s.insertChunkAfter);
  const moveChunk = useTaskBreakdownStore((s) => s.moveChunk);
  const setNotes = useTaskBreakdownStore((s) => s.setNotes);
  const replaceChunk = useTaskBreakdownStore((s) => s.replaceChunk);

  const [editing, setEditing] = useState(false);
  const [titleDraft, setTitleDraft] = useState(chunk.title);
  const [stuckOpen, setStuckOpen] = useState(false);
  const [tip, setTip] = useState<string | null>(null);
  const [loadingTip, setLoadingTip] = useState(false);
  const [loadingRebreak, setLoadingRebreak] = useState(false);
  const [showNotes, setShowNotes] = useState(!!chunk.notes);
  const [insertingAfter, setInsertingAfter] = useState(false);
  const [insertAfterTitle, setInsertAfterTitle] = useState("");

  const commitTitle = () => {
    const v = titleDraft.trim();
    if (v && v !== chunk.title) renameChunk(breakdownId, chunk.id, v);
    setEditing(false);
  };

  const handleTip = async () => {
    setLoadingTip(true);
    setTip(null);
    try {
      const res = await fetch("/api/task-breakdown/tip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chunkTitle: chunk.title, breakdownTitle }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || `HTTP ${res.status}`);
      }
      const d = (await res.json()) as { tip: string };
      setTip(d.tip);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      toast("error", `Tip failed: ${msg}`);
    } finally {
      setLoadingTip(false);
    }
  };

  const handleRebreak = async () => {
    setLoadingRebreak(true);
    try {
      const res = await fetch("/api/task-breakdown/rebreak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chunkTitle: chunk.title,
          subStepsText: chunk.subSteps.map((s) => `- ${s.text}`).join("\n"),
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || `HTTP ${res.status}`);
      }
      const d = (await res.json()) as {
        chunks: Array<{ title: string; bucket: Chunk["bucket"]; subSteps: string[] }>;
      };
      replaceChunk(breakdownId, chunk.id, d.chunks);
      setStuckOpen(false);
      toast("success", "Chunk re-broken.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      toast("error", `Re-break failed: ${msg}`);
    } finally {
      setLoadingRebreak(false);
    }
  };

  return (
    <div
      className={clsx(
        "rounded-xl border p-3 shadow-card transition animate-slide-up",
        chunk.done
          ? "border-emerald-200 bg-emerald-50/60"
          : "border-ink-200 bg-white"
      )}
    >
      <div className="flex items-start gap-3">
        <button
          onClick={() => toggleChunkDone(breakdownId, chunk.id)}
          aria-label={chunk.done ? "Mark not done" : "Mark done"}
          className={clsx(
            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition",
            chunk.done
              ? "border-emerald-500 bg-emerald-500 text-white"
              : "border-ink-300 bg-white hover:border-ink-500"
          )}
        >
          {chunk.done && "✓"}
        </button>
        <div className="min-w-0 flex-1">
          {editing ? (
            <input
              className="input-field"
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitTitle();
                if (e.key === "Escape") {
                  setTitleDraft(chunk.title);
                  setEditing(false);
                }
              }}
              autoFocus
            />
          ) : (
            <div
              className={clsx(
                "text-sm font-medium text-ink-900",
                chunk.done && "line-through text-ink-500"
              )}
              onDoubleClick={() => setEditing(true)}
            >
              {chunk.title}
            </div>
          )}
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-500">
            {chunk.bucket && (
              <span
                className={clsx(
                  "rounded-full px-2 py-0.5",
                  bucketColor[chunk.bucket]
                )}
                title={bucketLabel[chunk.bucket]}
              >
                {bucketLabel[chunk.bucket]}
              </span>
            )}
            {chunk.subSteps.length > 0 && (
              <button
                onClick={() =>
                  chunk.subStepsRevealed
                    ? hideSteps(breakdownId, chunk.id)
                    : revealSteps(breakdownId, chunk.id)
                }
                className="underline-offset-2 hover:underline"
              >
                {chunk.subStepsRevealed
                  ? "Hide steps"
                  : `Show steps (${chunk.subSteps.length})`}
              </button>
            )}
            <button
              onClick={() => setShowNotes((v) => !v)}
              className="underline-offset-2 hover:underline"
            >
              {showNotes ? "Hide notes" : chunk.notes ? "Notes ✎" : "Add note"}
            </button>
            <button
              onClick={() => setStuckOpen((v) => !v)}
              className="underline-offset-2 hover:underline"
            >
              I'm stuck
            </button>
            <button
              onClick={() => setEditing(true)}
              className="underline-offset-2 hover:underline"
            >
              Rename
            </button>
            <button
              onClick={() => moveChunk(breakdownId, chunk.id, "up")}
              disabled={index === 0}
              className="disabled:opacity-30"
            >
              ▲
            </button>
            <button
              onClick={() => moveChunk(breakdownId, chunk.id, "down")}
              disabled={index === total - 1}
              className="disabled:opacity-30"
            >
              ▼
            </button>
          </div>

          {chunk.subStepsRevealed && chunk.subSteps.length > 0 && (
            <ul className="mt-2 space-y-1">
              {chunk.subSteps.map((ss) => (
                <li key={ss.id} className="flex items-start gap-2 text-sm">
                  <button
                    onClick={() => toggleSubStep(breakdownId, chunk.id, ss.id)}
                    aria-label={ss.done ? "Unmark" : "Mark done"}
                    className={clsx(
                      "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px]",
                      ss.done
                        ? "border-emerald-500 bg-emerald-500 text-white"
                        : "border-ink-300 bg-white hover:border-ink-500"
                    )}
                  >
                    {ss.done && "✓"}
                  </button>
                  <span
                    className={clsx(
                      ss.done ? "line-through text-ink-500" : "text-ink-900"
                    )}
                  >
                    {ss.text}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {showNotes && (
            <textarea
              className="input-field mt-2 text-sm"
              rows={2}
              placeholder="Notes…"
              value={chunk.notes}
              onChange={(e) => setNotes(breakdownId, chunk.id, e.target.value)}
            />
          )}

          {stuckOpen && (
            <div className="mt-3 space-y-2 rounded-lg border border-ink-200 bg-ink-50 p-3 text-sm">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleRebreak}
                  disabled={loadingRebreak}
                  className="btn-soft justify-start text-left"
                >
                  {loadingRebreak ? "Breaking…" : "Break it smaller"}
                </button>
                <button
                  onClick={handleTip}
                  disabled={loadingTip}
                  className="btn-soft justify-start text-left"
                >
                  {loadingTip ? "Thinking…" : "Give me a tip"}
                </button>
                <button
                  onClick={() => {
                    toast("info", "Chunk skipped for now.");
                    setStuckOpen(false);
                  }}
                  className="btn-soft justify-start text-left"
                >
                  Skip for now
                </button>
                <button
                  onClick={() => {
                    if (confirm("Delete this chunk?")) {
                      deleteChunk(breakdownId, chunk.id);
                    }
                  }}
                  className="btn-soft justify-start text-left text-red-700"
                >
                  This chunk is wrong
                </button>
              </div>
              {tip && (
                <div className="rounded-md border border-accent-ring bg-accent-soft/60 p-2 text-xs text-ink-900">
                  💡 {tip}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-end gap-2">
        <button
          onClick={() => {
            setInsertingAfter((v) => !v);
            if (!insertingAfter) setInsertAfterTitle("");
          }}
          className="text-xs text-ink-500 underline-offset-2 hover:underline"
        >
          + Insert chunk after
        </button>
      </div>
      {insertingAfter && (
        <div className="mt-2 rounded-lg border border-ink-200 bg-white p-2">
          <input
            className="input-field"
            placeholder="New chunk title"
            autoFocus
            value={insertAfterTitle}
            onChange={(e) => setInsertAfterTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && insertAfterTitle.trim()) {
                insertChunkAfter(breakdownId, chunk.id, insertAfterTitle.trim());
                setInsertAfterTitle("");
                setInsertingAfter(false);
              }
              if (e.key === "Escape") {
                setInsertingAfter(false);
                setInsertAfterTitle("");
              }
            }}
          />
          <div className="mt-2 flex justify-end gap-2">
            <button
              className="btn-ghost"
              onClick={() => {
                setInsertingAfter(false);
                setInsertAfterTitle("");
              }}
            >
              Cancel
            </button>
            <button
              className="btn-primary"
              disabled={!insertAfterTitle.trim()}
              onClick={() => {
                insertChunkAfter(breakdownId, chunk.id, insertAfterTitle.trim());
                setInsertAfterTitle("");
                setInsertingAfter(false);
              }}
            >
              Add
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
