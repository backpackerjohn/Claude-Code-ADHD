"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useTaskBreakdownStore } from "@/stores/taskBreakdownStore";
import ChunkCard from "../components/ChunkCard";
import { toast } from "@/components/ToastHost";
import clsx from "clsx";

export default function BreakdownDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const hydrate = useTaskBreakdownStore((s) => s.hydrate);
  const hydrated = useTaskBreakdownStore((s) => s.hydrated);
  const breakdown = useTaskBreakdownStore((s) =>
    s.breakdowns.find((b) => b.id === params.id)
  );
  const duplicateFromTemplate = useTaskBreakdownStore(
    (s) => s.duplicateFromTemplate
  );
  const setTemplate = useTaskBreakdownStore((s) => s.setTemplate);
  const deleteBreakdown = useTaskBreakdownStore((s) => s.deleteBreakdown);
  const insertChunkAfter = useTaskBreakdownStore((s) => s.insertChunkAfter);

  const [insertOpen, setInsertOpen] = useState(false);
  const [insertTitle, setInsertTitle] = useState("");
  const [celebrate, setCelebrate] = useState(false);

  useEffect(() => {
    if (!hydrated) hydrate();
  }, [hydrate, hydrated]);

  useEffect(() => {
    if (breakdown?.completedAt) {
      setCelebrate(true);
      const t = setTimeout(() => setCelebrate(false), 3000);
      return () => clearTimeout(t);
    }
  }, [breakdown?.completedAt]);

  if (!hydrated) {
    return <div className="p-6 text-sm text-ink-500">Loading…</div>;
  }
  if (!breakdown) {
    return (
      <div className="mx-auto max-w-[720px] px-4 pt-6 text-sm text-ink-500">
        Breakdown not found.
        <Link href="/task-breakdown" className="ml-2 underline">
          Back to list
        </Link>
      </div>
    );
  }

  const handleOpenFreshFromTemplate = () => {
    const id = duplicateFromTemplate(breakdown.id);
    if (id) {
      toast("success", "Fresh copy from template.");
      router.push(`/task-breakdown/${id}`);
    }
  };

  const done = breakdown.chunks.filter((c) => c.done).length;
  const total = breakdown.chunks.length;

  return (
    <div className="mx-auto max-w-[720px] px-4 pt-4 pb-10">
      <div className="mb-2 flex items-center gap-3">
        <Link href="/task-breakdown" className="btn-ghost">
          ‹ Back to Breakdowns
        </Link>
      </div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">{breakdown.title}</h1>
          <p className="mt-0.5 text-xs text-ink-500">
            {breakdown.isTemplate
              ? "Template"
              : `${done}/${total} chunks complete`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {breakdown.isTemplate ? (
            <button
              onClick={handleOpenFreshFromTemplate}
              className="btn-primary"
            >
              Open fresh copy
            </button>
          ) : (
            <button
              onClick={() =>
                setTemplate(breakdown.id, !breakdown.isTemplate)
              }
              className="btn-soft"
            >
              {breakdown.isTemplate ? "Unmark template" : "Mark as template"}
            </button>
          )}
          <button
            onClick={() => {
              if (!confirm("Delete this breakdown?")) return;
              deleteBreakdown(breakdown.id);
              router.push("/task-breakdown");
            }}
            className="btn-ghost text-red-600 hover:bg-red-50"
          >
            Delete
          </button>
        </div>
      </div>

      {celebrate && (
        <div className="mt-4 animate-fade-in rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center text-emerald-900">
          <div className="text-lg font-semibold">🎉 All chunks complete</div>
          <div className="mt-1 text-sm">
            This breakdown stays on the list so you can revisit past wins.
          </div>
        </div>
      )}

      <div className="mt-5 space-y-3">
        <button
          className={clsx(
            "w-full rounded-lg border border-dashed p-2 text-xs",
            "border-ink-200 text-ink-500 hover:border-ink-300 hover:text-ink-700"
          )}
          onClick={() => {
            setInsertOpen(true);
          }}
        >
          + Insert chunk at top
        </button>
        {insertOpen && (
          <InsertRow
            onSave={(title) => {
              insertChunkAfter(breakdown.id, null, title);
              setInsertTitle("");
              setInsertOpen(false);
            }}
            onCancel={() => {
              setInsertOpen(false);
              setInsertTitle("");
            }}
            title={insertTitle}
            setTitle={setInsertTitle}
          />
        )}
        {breakdown.chunks.map((chunk, idx) => (
          <ChunkCard
            key={chunk.id}
            breakdownId={breakdown.id}
            breakdownTitle={breakdown.title}
            chunk={chunk}
            index={idx}
            total={breakdown.chunks.length}
          />
        ))}
        {breakdown.chunks.length === 0 && (
          <div className="rounded-xl border border-dashed border-ink-200 p-6 text-center text-sm text-ink-500">
            No chunks in this breakdown.
          </div>
        )}
      </div>
    </div>
  );
}

function InsertRow({
  onSave,
  onCancel,
  title,
  setTitle,
}: {
  onSave: (title: string) => void;
  onCancel: () => void;
  title: string;
  setTitle: (v: string) => void;
}) {
  return (
    <div className="rounded-lg border border-ink-200 bg-white p-3 shadow-card">
      <input
        className="input-field"
        placeholder="New chunk title"
        value={title}
        autoFocus
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && title.trim()) onSave(title.trim());
          if (e.key === "Escape") onCancel();
        }}
      />
      <div className="mt-2 flex justify-end gap-2">
        <button className="btn-ghost" onClick={onCancel}>
          Cancel
        </button>
        <button
          className="btn-primary"
          onClick={() => title.trim() && onSave(title.trim())}
          disabled={!title.trim()}
        >
          Add
        </button>
      </div>
    </div>
  );
}
