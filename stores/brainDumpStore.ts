"use client";

import { create } from "zustand";
import type {
  Thought,
  PlaceholderThought,
  ActiveFilter,
  TagCategory,
  CategorizeResponse,
} from "@/types/brain-dump";
import { loadJSON, saveJSON, STORAGE_KEYS } from "@/lib/storage";
import { seedThoughts } from "@/lib/seed";
import { newId } from "@/lib/ids";
import { toast } from "@/components/ToastHost";

interface BrainDumpState {
  thoughts: Thought[];
  placeholders: PlaceholderThought[];
  searchQuery: string;
  activeFilter: ActiveFilter | null;
  hydrated: boolean;

  hydrate: () => void;
  dump: (rawText: string) => Promise<void>;
  updateThought: (id: string, patch: Partial<Thought>) => void;
  addTag: (id: string, category: TagCategory, value: string) => void;
  removeTag: (id: string, category: TagCategory, value?: string) => void;
  deleteThought: (id: string) => void;
  splitThought: (id: string, newTitles: [string, string]) => void;
  mergeThoughts: (
    idA: string,
    idB: string,
    mergedTitle: string
  ) => void;
  setSearch: (q: string) => void;
  setFilter: (filter: ActiveFilter | null) => void;
  clearFilter: () => void;
}

const persist = (thoughts: Thought[]) =>
  saveJSON(STORAGE_KEYS.brainDumpThoughts, thoughts);

export const useBrainDumpStore = create<BrainDumpState>((set, get) => ({
  thoughts: [],
  placeholders: [],
  searchQuery: "",
  activeFilter: null,
  hydrated: false,

  hydrate: () => {
    const stored = loadJSON<Thought[] | null>(
      STORAGE_KEYS.brainDumpThoughts,
      null
    );
    const thoughts = stored ?? seedThoughts();
    if (!stored) persist(thoughts);
    set({ thoughts, hydrated: true });
  },

  dump: async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const placeholder: PlaceholderThought = {
      id: newId("ph"),
      rawText: trimmed,
      status: "thinking",
      createdAt: Date.now(),
    };
    set((s) => ({ placeholders: [placeholder, ...s.placeholders] }));

    try {
      const res = await fetch("/api/brain-dump/categorize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText: trimmed }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      const data = (await res.json()) as CategorizeResponse;

      const baseCreatedAt = placeholder.createdAt;
      const newThoughts: Thought[] = data.thoughts.map((t, i) => ({
        id: newId("t"),
        title: t.title,
        topic: t.topic,
        types: (t.types || []).slice(0, 3),
        moment: t.moment,
        tone: t.tone,
        // Stagger createdAt by 1ms so order is stable when rendering newest first.
        createdAt: baseCreatedAt + (data.thoughts.length - 1 - i),
      }));

      set((s) => {
        const updated = [...newThoughts, ...s.thoughts];
        persist(updated);
        return {
          thoughts: updated,
          placeholders: s.placeholders.filter((p) => p.id !== placeholder.id),
        };
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong";
      toast("error", `Couldn't categorize thought: ${message}`);
      set((s) => ({
        placeholders: s.placeholders.map((p) =>
          p.id === placeholder.id
            ? { ...p, status: "error", errorMessage: message }
            : p
        ),
      }));
    }
  },

  updateThought: (id, patch) => {
    set((s) => {
      const updated = s.thoughts.map((t) =>
        t.id === id ? { ...t, ...patch } : t
      );
      persist(updated);
      return { thoughts: updated };
    });
  },

  addTag: (id, category, value) => {
    const clean = value.trim();
    if (!clean) return;
    const { thoughts } = get();
    const t = thoughts.find((x) => x.id === id);
    if (!t) return;
    if (category === "topic") {
      get().updateThought(id, { topic: clean });
    } else if (category === "type") {
      // No ceiling — user can add as many as they want.
      if (t.types.includes(clean)) return;
      get().updateThought(id, { types: [...t.types, clean] });
    } else if (category === "moment") {
      get().updateThought(id, { moment: clean });
    } else if (category === "tone") {
      get().updateThought(id, { tone: clean });
    }
  },

  removeTag: (id, category, value) => {
    const { thoughts } = get();
    const t = thoughts.find((x) => x.id === id);
    if (!t) return;
    if (category === "topic") {
      get().updateThought(id, { topic: null });
    } else if (category === "type" && value) {
      get().updateThought(id, {
        types: t.types.filter((x) => x !== value),
      });
    } else if (category === "moment") {
      get().updateThought(id, { moment: null });
    } else if (category === "tone") {
      get().updateThought(id, { tone: null });
    }
  },

  deleteThought: (id) => {
    set((s) => {
      const updated = s.thoughts.filter((t) => t.id !== id);
      persist(updated);
      return { thoughts: updated };
    });
  },

  splitThought: (id, [titleA, titleB]) => {
    const now = Date.now();
    set((s) => {
      const original = s.thoughts.find((t) => t.id === id);
      if (!original) return s;
      const a: Thought = { ...original, id: newId("t"), title: titleA.trim(), createdAt: now + 1 };
      const b: Thought = { ...original, id: newId("t"), title: titleB.trim(), createdAt: now };
      const updated = [
        a,
        b,
        ...s.thoughts.filter((t) => t.id !== id),
      ];
      persist(updated);
      return { thoughts: updated };
    });
  },

  mergeThoughts: (idA, idB, mergedTitle) => {
    set((s) => {
      const a = s.thoughts.find((t) => t.id === idA);
      const b = s.thoughts.find((t) => t.id === idB);
      if (!a || !b) return s;
      const mergedTypes = Array.from(new Set([...a.types, ...b.types]));
      const merged: Thought = {
        id: newId("t"),
        title: mergedTitle.trim(),
        topic: a.topic ?? b.topic,
        types: mergedTypes,
        moment: a.moment ?? b.moment,
        tone: a.tone ?? b.tone,
        createdAt: Date.now(),
      };
      const updated = [
        merged,
        ...s.thoughts.filter((t) => t.id !== idA && t.id !== idB),
      ];
      persist(updated);
      return { thoughts: updated };
    });
  },

  setSearch: (q) => set({ searchQuery: q }),
  setFilter: (filter) => set({ activeFilter: filter }),
  clearFilter: () => set({ activeFilter: null }),
}));
