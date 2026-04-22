"use client";

import { useEffect, useState } from "react";
import Modal from "@/components/Modal";
import TagChip from "@/components/TagChip";
import { useBrainDumpStore } from "@/stores/brainDumpStore";
import type { TagCategory } from "@/types/brain-dump";
import { toast } from "@/components/ToastHost";

interface Props {
  open: boolean;
  thoughtId: string | null;
  onClose: () => void;
}

type Mode = "edit" | "split" | "merge";

export default function EditModal({ open, thoughtId, onClose }: Props) {
  const thoughts = useBrainDumpStore((s) => s.thoughts);
  const updateThought = useBrainDumpStore((s) => s.updateThought);
  const addTag = useBrainDumpStore((s) => s.addTag);
  const removeTag = useBrainDumpStore((s) => s.removeTag);
  const deleteThought = useBrainDumpStore((s) => s.deleteThought);
  const splitThought = useBrainDumpStore((s) => s.splitThought);
  const mergeThoughts = useBrainDumpStore((s) => s.mergeThoughts);

  const thought = thoughts.find((t) => t.id === thoughtId) ?? null;

  const [mode, setMode] = useState<Mode>("edit");
  const [title, setTitle] = useState("");
  const [newTagCategory, setNewTagCategory] = useState<TagCategory>("type");
  const [newTagValue, setNewTagValue] = useState("");

  const [splitA, setSplitA] = useState("");
  const [splitB, setSplitB] = useState("");

  const [mergeTargetId, setMergeTargetId] = useState<string>("");
  const [mergedTitle, setMergedTitle] = useState("");

  useEffect(() => {
    if (!thought) return;
    setMode("edit");
    setTitle(thought.title);
    setNewTagCategory("type");
    setNewTagValue("");
    setSplitA("");
    setSplitB("");
    setMergeTargetId("");
    setMergedTitle("");
  }, [thoughtId, thought?.title]);

  if (!thought) {
    return <Modal open={open} onClose={onClose} title="Edit thought" />;
  }

  const commitTitle = () => {
    const clean = title.trim();
    if (clean && clean !== thought.title) {
      updateThought(thought.id, { title: clean });
    }
  };

  const handleAddTag = () => {
    if (!newTagValue.trim()) return;
    addTag(thought.id, newTagCategory, newTagValue);
    setNewTagValue("");
  };

  const handleSplit = () => {
    if (!splitA.trim() || !splitB.trim()) {
      toast("error", "Both titles are required for a split.");
      return;
    }
    splitThought(thought.id, [splitA, splitB]);
    toast("success", "Split into two thoughts.");
    onClose();
  };

  const handleMerge = () => {
    if (!mergeTargetId || !mergedTitle.trim()) {
      toast("error", "Pick a thought to merge with and type a merged title.");
      return;
    }
    mergeThoughts(thought.id, mergeTargetId, mergedTitle);
    toast("success", "Merged into one thought.");
    onClose();
  };

  const handleDelete = () => {
    if (!confirm("Delete this thought? This cannot be undone.")) return;
    deleteThought(thought.id);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Edit thought" size="lg">
      <div className="mb-4 flex gap-1 rounded-lg bg-ink-100 p-1 text-xs">
        {(["edit", "split", "merge"] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`flex-1 rounded-md px-3 py-1.5 capitalize transition ${
              mode === m
                ? "bg-white text-ink-900 shadow-card"
                : "text-ink-500 hover:text-ink-700"
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      {mode === "edit" && (
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-500">
              Title
            </label>
            <input
              className="input-field"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  commitTitle();
                }
              }}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-ink-500">
              Tags
            </label>
            <div className="flex flex-wrap gap-1.5">
              {thought.topic && (
                <TagChip
                  category="topic"
                  value={thought.topic}
                  onRemove={() => removeTag(thought.id, "topic")}
                />
              )}
              {thought.types.map((type) => (
                <TagChip
                  key={type}
                  category="type"
                  value={type}
                  onRemove={() => removeTag(thought.id, "type", type)}
                />
              ))}
              {thought.moment && (
                <TagChip
                  category="moment"
                  value={thought.moment}
                  onRemove={() => removeTag(thought.id, "moment")}
                />
              )}
              {thought.tone && (
                <TagChip
                  category="tone"
                  value={thought.tone}
                  onRemove={() => removeTag(thought.id, "tone")}
                />
              )}
              {!thought.topic &&
                thought.types.length === 0 &&
                !thought.moment &&
                !thought.tone && (
                  <span className="text-xs text-ink-500">No tags yet.</span>
                )}
            </div>

            <div className="mt-3 flex gap-2">
              <select
                value={newTagCategory}
                onChange={(e) =>
                  setNewTagCategory(e.target.value as TagCategory)
                }
                className="input-field max-w-[120px]"
              >
                <option value="topic">Topic</option>
                <option value="type">Type</option>
                <option value="moment">Moment</option>
                <option value="tone">Tone</option>
              </select>
              <input
                className="input-field flex-1"
                placeholder="value"
                value={newTagValue}
                onChange={(e) => setNewTagValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
              />
              <button className="btn-soft" onClick={handleAddTag}>
                Add
              </button>
            </div>
            <p className="mt-1 text-xs text-ink-500">
              No cap on tags — you can add as many as you want.
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-ink-100 pt-4">
            <button
              className="btn-ghost text-red-600 hover:bg-red-50"
              onClick={handleDelete}
            >
              Delete thought
            </button>
            <button className="btn-primary" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      )}

      {mode === "split" && (
        <div className="space-y-3">
          <p className="text-sm text-ink-500">
            Type the two new titles. The AI is not re-run — the split uses what
            you type.
          </p>
          <input
            className="input-field"
            placeholder="First thought title"
            value={splitA}
            onChange={(e) => setSplitA(e.target.value)}
          />
          <input
            className="input-field"
            placeholder="Second thought title"
            value={splitB}
            onChange={(e) => setSplitB(e.target.value)}
          />
          <div className="flex justify-end gap-2 border-t border-ink-100 pt-4">
            <button className="btn-ghost" onClick={() => setMode("edit")}>
              Cancel
            </button>
            <button className="btn-primary" onClick={handleSplit}>
              Split into two
            </button>
          </div>
        </div>
      )}

      {mode === "merge" && (
        <div className="space-y-3">
          <p className="text-sm text-ink-500">
            Pick another thought to merge with, then type the merged title. AI
            is not re-run.
          </p>
          <select
            value={mergeTargetId}
            onChange={(e) => setMergeTargetId(e.target.value)}
            className="input-field"
          >
            <option value="">— pick a thought —</option>
            {thoughts
              .filter((t) => t.id !== thought.id)
              .sort((a, b) => b.createdAt - a.createdAt)
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
          </select>
          <input
            className="input-field"
            placeholder="Merged title"
            value={mergedTitle}
            onChange={(e) => setMergedTitle(e.target.value)}
          />
          <div className="flex justify-end gap-2 border-t border-ink-100 pt-4">
            <button className="btn-ghost" onClick={() => setMode("edit")}>
              Cancel
            </button>
            <button className="btn-primary" onClick={handleMerge}>
              Merge
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
