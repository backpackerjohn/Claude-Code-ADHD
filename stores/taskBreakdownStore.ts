"use client";

import { create } from "zustand";
import type {
  Breakdown,
  Chunk,
  SubStep,
  TimeBucket,
  GenerateResponseBreakdown,
  ClarifyingQuestion,
} from "@/types/task-breakdown";
import { loadJSON, saveJSON, STORAGE_KEYS } from "@/lib/storage";
import { seedBreakdowns } from "@/lib/seed";
import { newId } from "@/lib/ids";

interface TaskBreakdownState {
  breakdowns: Breakdown[];
  hydrated: boolean;

  hydrate: () => void;
  createFromResponse: (
    input: string,
    res: GenerateResponseBreakdown
  ) => string;
  updateBreakdown: (id: string, patch: Partial<Breakdown>) => void;
  deleteBreakdown: (id: string) => void;
  duplicateFromTemplate: (templateId: string) => string | null;

  toggleChunkDone: (breakdownId: string, chunkId: string) => void;
  toggleSubStep: (breakdownId: string, chunkId: string, subStepId: string) => void;
  revealSteps: (breakdownId: string, chunkId: string) => void;
  hideSteps: (breakdownId: string, chunkId: string) => void;
  renameChunk: (breakdownId: string, chunkId: string, title: string) => void;
  deleteChunk: (breakdownId: string, chunkId: string) => void;
  insertChunkAfter: (
    breakdownId: string,
    afterChunkId: string | null,
    title: string
  ) => void;
  moveChunk: (
    breakdownId: string,
    chunkId: string,
    direction: "up" | "down"
  ) => void;
  setNotes: (breakdownId: string, chunkId: string, notes: string) => void;
  replaceChunk: (
    breakdownId: string,
    chunkId: string,
    newChunks: Array<{ title: string; bucket: TimeBucket; subSteps: string[] }>
  ) => void;
  setTemplate: (breakdownId: string, isTemplate: boolean) => void;
}

const persist = (b: Breakdown[]) => saveJSON(STORAGE_KEYS.taskBreakdowns, b);

const chunkFromResponse = (c: {
  title: string;
  bucket: TimeBucket;
  subSteps: string[];
}): Chunk => ({
  id: newId("c"),
  title: c.title,
  bucket: c.bucket,
  subSteps: c.subSteps.map(
    (text): SubStep => ({ id: newId("s"), text, done: false })
  ),
  subStepsRevealed: false,
  done: false,
  notes: "",
  manuallyInserted: false,
});

export const useTaskBreakdownStore = create<TaskBreakdownState>((set, get) => ({
  breakdowns: [],
  hydrated: false,

  hydrate: () => {
    const stored = loadJSON<Breakdown[] | null>(STORAGE_KEYS.taskBreakdowns, null);
    const breakdowns = stored ?? seedBreakdowns();
    if (!stored) persist(breakdowns);
    set({ breakdowns, hydrated: true });
  },

  createFromResponse: (input, res) => {
    const id = newId("tb");
    const now = Date.now();
    const b: Breakdown = {
      id,
      title: res.title || input.slice(0, 60),
      originalInput: input,
      chunks: res.chunks.map(chunkFromResponse),
      createdAt: now,
      completedAt: null,
      isTemplate: false,
    };
    set((s) => {
      const updated = [b, ...s.breakdowns];
      persist(updated);
      return { breakdowns: updated };
    });
    return id;
  },

  updateBreakdown: (id, patch) => {
    set((s) => {
      const updated = s.breakdowns.map((b) =>
        b.id === id ? { ...b, ...patch } : b
      );
      persist(updated);
      return { breakdowns: updated };
    });
  },

  deleteBreakdown: (id) => {
    set((s) => {
      const updated = s.breakdowns.filter((b) => b.id !== id);
      persist(updated);
      return { breakdowns: updated };
    });
  },

  duplicateFromTemplate: (templateId) => {
    const template = get().breakdowns.find((b) => b.id === templateId);
    if (!template) return null;
    const copy: Breakdown = {
      ...template,
      id: newId("tb"),
      isTemplate: false,
      completedAt: null,
      createdAt: Date.now(),
      templateOriginId: template.id,
      chunks: template.chunks.map((c) => ({
        ...c,
        id: newId("c"),
        done: false,
        subStepsRevealed: false,
        notes: "",
        subSteps: c.subSteps.map((s) => ({
          ...s,
          id: newId("s"),
          done: false,
        })),
      })),
    };
    set((s) => {
      const updated = [copy, ...s.breakdowns];
      persist(updated);
      return { breakdowns: updated };
    });
    return copy.id;
  },

  toggleChunkDone: (breakdownId, chunkId) => {
    set((s) => {
      const updated = s.breakdowns.map((b) => {
        if (b.id !== breakdownId) return b;
        const chunks = b.chunks.map((c) =>
          c.id === chunkId
            ? {
                ...c,
                done: !c.done,
                subSteps: c.done
                  ? c.subSteps
                  : c.subSteps.map((ss) => ({ ...ss, done: true })),
              }
            : c
        );
        const allDone = chunks.every((c) => c.done);
        return {
          ...b,
          chunks,
          completedAt:
            allDone && !b.completedAt
              ? Date.now()
              : allDone
              ? b.completedAt
              : null,
        };
      });
      persist(updated);
      return { breakdowns: updated };
    });
  },

  toggleSubStep: (breakdownId, chunkId, subStepId) => {
    set((s) => {
      const updated = s.breakdowns.map((b) => {
        if (b.id !== breakdownId) return b;
        const chunks = b.chunks.map((c) => {
          if (c.id !== chunkId) return c;
          const subSteps = c.subSteps.map((ss) =>
            ss.id === subStepId ? { ...ss, done: !ss.done } : ss
          );
          const allSubDone =
            subSteps.length > 0 && subSteps.every((ss) => ss.done);
          return {
            ...c,
            subSteps,
            done: allSubDone ? true : c.done,
          };
        });
        const allDone = chunks.every((c) => c.done);
        return {
          ...b,
          chunks,
          completedAt:
            allDone && !b.completedAt
              ? Date.now()
              : allDone
              ? b.completedAt
              : null,
        };
      });
      persist(updated);
      return { breakdowns: updated };
    });
  },

  revealSteps: (breakdownId, chunkId) => {
    set((s) => {
      const updated = s.breakdowns.map((b) =>
        b.id !== breakdownId
          ? b
          : {
              ...b,
              chunks: b.chunks.map((c) =>
                c.id === chunkId ? { ...c, subStepsRevealed: true } : c
              ),
            }
      );
      persist(updated);
      return { breakdowns: updated };
    });
  },

  hideSteps: (breakdownId, chunkId) => {
    set((s) => {
      const updated = s.breakdowns.map((b) =>
        b.id !== breakdownId
          ? b
          : {
              ...b,
              chunks: b.chunks.map((c) =>
                c.id === chunkId ? { ...c, subStepsRevealed: false } : c
              ),
            }
      );
      persist(updated);
      return { breakdowns: updated };
    });
  },

  renameChunk: (breakdownId, chunkId, title) => {
    set((s) => {
      const updated = s.breakdowns.map((b) =>
        b.id !== breakdownId
          ? b
          : {
              ...b,
              chunks: b.chunks.map((c) =>
                c.id === chunkId ? { ...c, title } : c
              ),
            }
      );
      persist(updated);
      return { breakdowns: updated };
    });
  },

  deleteChunk: (breakdownId, chunkId) => {
    set((s) => {
      const updated = s.breakdowns.map((b) =>
        b.id !== breakdownId
          ? b
          : { ...b, chunks: b.chunks.filter((c) => c.id !== chunkId) }
      );
      persist(updated);
      return { breakdowns: updated };
    });
  },

  insertChunkAfter: (breakdownId, afterChunkId, title) => {
    set((s) => {
      const updated = s.breakdowns.map((b) => {
        if (b.id !== breakdownId) return b;
        const newChunk: Chunk = {
          id: newId("c"),
          title,
          bucket: null,
          subSteps: [],
          subStepsRevealed: false,
          done: false,
          notes: "",
          manuallyInserted: true,
        };
        if (afterChunkId === null) {
          return { ...b, chunks: [newChunk, ...b.chunks] };
        }
        const idx = b.chunks.findIndex((c) => c.id === afterChunkId);
        if (idx === -1) return b;
        const chunks = [...b.chunks];
        chunks.splice(idx + 1, 0, newChunk);
        return { ...b, chunks };
      });
      persist(updated);
      return { breakdowns: updated };
    });
  },

  moveChunk: (breakdownId, chunkId, direction) => {
    set((s) => {
      const updated = s.breakdowns.map((b) => {
        if (b.id !== breakdownId) return b;
        const idx = b.chunks.findIndex((c) => c.id === chunkId);
        const newIdx = direction === "up" ? idx - 1 : idx + 1;
        if (idx === -1 || newIdx < 0 || newIdx >= b.chunks.length) return b;
        const chunks = [...b.chunks];
        const [removed] = chunks.splice(idx, 1);
        chunks.splice(newIdx, 0, removed);
        return { ...b, chunks };
      });
      persist(updated);
      return { breakdowns: updated };
    });
  },

  setNotes: (breakdownId, chunkId, notes) => {
    set((s) => {
      const updated = s.breakdowns.map((b) =>
        b.id !== breakdownId
          ? b
          : {
              ...b,
              chunks: b.chunks.map((c) =>
                c.id === chunkId ? { ...c, notes } : c
              ),
            }
      );
      persist(updated);
      return { breakdowns: updated };
    });
  },

  replaceChunk: (breakdownId, chunkId, newChunks) => {
    set((s) => {
      const updated = s.breakdowns.map((b) => {
        if (b.id !== breakdownId) return b;
        const idx = b.chunks.findIndex((c) => c.id === chunkId);
        if (idx === -1) return b;
        const inserted = newChunks.map(chunkFromResponse);
        const chunks = [...b.chunks];
        chunks.splice(idx, 1, ...inserted);
        return { ...b, chunks };
      });
      persist(updated);
      return { breakdowns: updated };
    });
  },

  setTemplate: (breakdownId, isTemplate) => {
    set((s) => {
      const updated = s.breakdowns.map((b) =>
        b.id === breakdownId ? { ...b, isTemplate } : b
      );
      persist(updated);
      return { breakdowns: updated };
    });
  },
}));

export type { ClarifyingQuestion };
