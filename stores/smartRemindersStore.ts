"use client";

import { create } from "zustand";
import type {
  Block,
  PermanentBlock,
  TemporaryBlock,
  Reminder,
  FiredReminder,
  AiSuggestion,
  TimeSlot,
  Weekday,
} from "@/types/smart-reminders";
import { loadJSON, saveJSON, STORAGE_KEYS } from "@/lib/storage";
import { seedBlocks, seedReminders } from "@/lib/seed";
import { newId } from "@/lib/ids";

interface SmartRemindersState {
  blocks: Block[];
  reminders: Reminder[];
  fired: FiredReminder[];
  suggestions: AiSuggestion[];
  aiOff: boolean;
  hydrated: boolean;

  hydrate: () => void;
  addPermanentBlock: (opts: {
    name: string;
    daySlots: Partial<Record<Weekday, TimeSlot>>;
    quietKind: Block["quietKind"];
  }) => string;
  addTemporaryBlock: (opts: {
    name: string;
    startDate: string;
    endDate: string;
    slot: TimeSlot;
    quietKind: Block["quietKind"];
  }) => string;
  updateBlock: (id: string, patch: Partial<Block>) => void;
  deleteBlock: (id: string) => void;

  movePermanentBlock: (
    id: string,
    targetWeekday: Weekday,
    startMinutes: number
  ) => void;
  moveTemporaryBlock: (
    id: string,
    startDate: string,
    endDate: string,
    startMinutes: number
  ) => void;
  resizePermanentBlock: (
    id: string,
    weekday: Weekday,
    startMinutes: number,
    endMinutes: number
  ) => void;
  resizeTemporaryBlock: (
    id: string,
    startMinutes: number,
    endMinutes: number
  ) => void;
  replaceBlockSlot: (
    existingId: string,
    newBlockId: string,
    weekday?: Weekday
  ) => void;

  addReminder: (r: Omit<Reminder, "id" | "createdAt" | "dismissed">) => string;
  updateReminder: (id: string, patch: Partial<Reminder>) => void;
  deleteReminder: (id: string) => void;

  fire: (fired: Omit<FiredReminder, "id" | "status">) => void;
  setFiredStatus: (
    id: string,
    status: FiredReminder["status"],
    snoozeUntilMs?: number
  ) => void;
  purgeExpiredTempBlocks: () => void;

  setAiOff: (off: boolean) => void;
  setSuggestions: (s: AiSuggestion[]) => void;
  dismissSuggestion: (id: string) => void;
  acceptSuggestion: (id: string) => void;
}

const persistAll = (s: {
  blocks: Block[];
  reminders: Reminder[];
  fired: FiredReminder[];
  suggestions: AiSuggestion[];
  aiOff: boolean;
}) => {
  saveJSON(STORAGE_KEYS.smartRemindersBlocks, s.blocks);
  saveJSON(STORAGE_KEYS.smartRemindersReminders, s.reminders);
  saveJSON(STORAGE_KEYS.smartRemindersFired, s.fired);
  saveJSON(STORAGE_KEYS.smartRemindersSuggestions, s.suggestions);
  saveJSON(STORAGE_KEYS.smartRemindersAiOff, s.aiOff);
};

const todayIso = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = (d.getMonth() + 1).toString().padStart(2, "0");
  const day = d.getDate().toString().padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export const useSmartRemindersStore = create<SmartRemindersState>(
  (set, get) => ({
    blocks: [],
    reminders: [],
    fired: [],
    suggestions: [],
    aiOff: false,
    hydrated: false,

    hydrate: () => {
      const blocksStored = loadJSON<Block[] | null>(
        STORAGE_KEYS.smartRemindersBlocks,
        null
      );
      const remindersStored = loadJSON<Reminder[] | null>(
        STORAGE_KEYS.smartRemindersReminders,
        null
      );
      const fired = loadJSON<FiredReminder[]>(
        STORAGE_KEYS.smartRemindersFired,
        []
      );
      const suggestions = loadJSON<AiSuggestion[]>(
        STORAGE_KEYS.smartRemindersSuggestions,
        []
      );
      const aiOff = loadJSON<boolean>(STORAGE_KEYS.smartRemindersAiOff, false);

      const blocks = blocksStored ?? seedBlocks();
      const reminders = remindersStored ?? seedReminders();
      if (!blocksStored || !remindersStored) {
        saveJSON(STORAGE_KEYS.smartRemindersBlocks, blocks);
        saveJSON(STORAGE_KEYS.smartRemindersReminders, reminders);
      }

      set({ blocks, reminders, fired, suggestions, aiOff, hydrated: true });
      // Purge after hydrate
      get().purgeExpiredTempBlocks();
    },

    addPermanentBlock: ({ name, daySlots, quietKind }) => {
      const b: PermanentBlock = {
        id: newId("blk"),
        kind: "permanent",
        name,
        daySlots,
        quietKind,
        attachedReminderIds: [],
        createdAt: Date.now(),
      };
      set((s) => {
        const blocks = [...s.blocks, b];
        persistAll({ ...s, blocks });
        return { blocks };
      });
      return b.id;
    },

    addTemporaryBlock: ({ name, startDate, endDate, slot, quietKind }) => {
      const b: TemporaryBlock = {
        id: newId("blk"),
        kind: "temporary",
        name,
        startDate,
        endDate,
        slot,
        quietKind,
        attachedReminderIds: [],
        createdAt: Date.now(),
      };
      set((s) => {
        const blocks = [...s.blocks, b];
        persistAll({ ...s, blocks });
        return { blocks };
      });
      return b.id;
    },

    updateBlock: (id, patch) => {
      set((s) => {
        const blocks = s.blocks.map((b) =>
          b.id === id ? ({ ...b, ...patch } as Block) : b
        );
        persistAll({ ...s, blocks });
        return { blocks };
      });
    },

    deleteBlock: (id) => {
      set((s) => {
        const blocks = s.blocks.filter((b) => b.id !== id);
        // Orphan reminders with this block anchor — keep them but drop anchor.
        const reminders = s.reminders.filter((r) =>
          r.anchor.kind === "block" ? r.anchor.blockId !== id : true
        );
        persistAll({ ...s, blocks, reminders });
        return { blocks, reminders };
      });
    },

    movePermanentBlock: (id, targetWeekday, startMinutes) => {
      set((s) => {
        const blocks = s.blocks.map((b) => {
          if (b.id !== id || b.kind !== "permanent") return b;
          const days = Object.keys(b.daySlots).map(Number) as Weekday[];
          // Collapse to a single target weekday, preserving duration of any existing slot.
          const primary = days[0] as Weekday | undefined;
          const existing = primary !== undefined ? b.daySlots[primary] : undefined;
          const duration = existing
            ? existing.endMinutes - existing.startMinutes
            : 60;
          const newDaySlots: Partial<Record<Weekday, TimeSlot>> = {
            [targetWeekday]: {
              startMinutes,
              endMinutes: startMinutes + duration,
            },
          };
          return { ...b, daySlots: newDaySlots } as PermanentBlock;
        });
        persistAll({ ...s, blocks });
        return { blocks };
      });
    },

    moveTemporaryBlock: (id, startDate, endDate, startMinutes) => {
      set((s) => {
        const blocks = s.blocks.map((b) => {
          if (b.id !== id || b.kind !== "temporary") return b;
          const duration = b.slot.endMinutes - b.slot.startMinutes;
          return {
            ...b,
            startDate,
            endDate,
            slot: { startMinutes, endMinutes: startMinutes + duration },
          } as TemporaryBlock;
        });
        persistAll({ ...s, blocks });
        return { blocks };
      });
    },

    resizePermanentBlock: (id, weekday, startMinutes, endMinutes) => {
      set((s) => {
        const blocks = s.blocks.map((b) => {
          if (b.id !== id || b.kind !== "permanent") return b;
          return {
            ...b,
            daySlots: {
              ...b.daySlots,
              [weekday]: { startMinutes, endMinutes },
            },
          } as PermanentBlock;
        });
        persistAll({ ...s, blocks });
        return { blocks };
      });
    },

    resizeTemporaryBlock: (id, startMinutes, endMinutes) => {
      set((s) => {
        const blocks = s.blocks.map((b) =>
          b.id === id && b.kind === "temporary"
            ? ({ ...b, slot: { startMinutes, endMinutes } } as TemporaryBlock)
            : b
        );
        persistAll({ ...s, blocks });
        return { blocks };
      });
    },

    replaceBlockSlot: (existingId) => {
      // Remove the existing block entirely (the new one is already added by caller).
      set((s) => {
        const blocks = s.blocks.filter((b) => b.id !== existingId);
        const reminders = s.reminders.filter((r) =>
          r.anchor.kind === "block" ? r.anchor.blockId !== existingId : true
        );
        persistAll({ ...s, blocks, reminders });
        return { blocks, reminders };
      });
    },

    addReminder: (r) => {
      const rem: Reminder = {
        ...r,
        id: newId("rem"),
        createdAt: Date.now(),
        dismissed: false,
      };
      set((s) => {
        const reminders = [...s.reminders, rem];
        // Attach to block if applicable.
        let blocks = s.blocks;
        if (r.anchor.kind === "block") {
          const blockId = r.anchor.blockId;
          blocks = blocks.map((b) =>
            b.id === blockId
              ? { ...b, attachedReminderIds: [...b.attachedReminderIds, rem.id] }
              : b
          );
        }
        persistAll({ ...s, reminders, blocks });
        return { reminders, blocks };
      });
      return rem.id;
    },

    updateReminder: (id, patch) => {
      set((s) => {
        const reminders = s.reminders.map((r) =>
          r.id === id ? { ...r, ...patch } : r
        );
        persistAll({ ...s, reminders });
        return { reminders };
      });
    },

    deleteReminder: (id) => {
      set((s) => {
        const reminders = s.reminders.filter((r) => r.id !== id);
        const blocks = s.blocks.map((b) => ({
          ...b,
          attachedReminderIds: b.attachedReminderIds.filter((x) => x !== id),
        }));
        persistAll({ ...s, reminders, blocks });
        return { reminders, blocks };
      });
    },

    fire: (fired) => {
      const entry: FiredReminder = {
        ...fired,
        id: newId("f"),
        status: "pending",
      };
      set((s) => {
        const next = [entry, ...s.fired].slice(0, 500);
        persistAll({ ...s, fired: next });
        return { fired: next };
      });
    },

    setFiredStatus: (id, status, snoozeUntilMs) => {
      set((s) => {
        const fired = s.fired.map((f) =>
          f.id === id ? { ...f, status, snoozeUntilMs } : f
        );
        persistAll({ ...s, fired });
        return { fired };
      });
    },

    purgeExpiredTempBlocks: () => {
      const today = todayIso();
      set((s) => {
        const blocks = s.blocks.filter((b) =>
          b.kind === "temporary" ? b.endDate >= today : true
        );
        if (blocks.length === s.blocks.length) return s;
        persistAll({ ...s, blocks });
        return { blocks };
      });
    },

    setAiOff: (off) => {
      set((s) => {
        persistAll({ ...s, aiOff: off });
        return { aiOff: off };
      });
    },

    setSuggestions: (suggestions) => {
      set((s) => {
        persistAll({ ...s, suggestions });
        return { suggestions };
      });
    },

    dismissSuggestion: (id) => {
      set((s) => {
        const suggestions = s.suggestions.map((x) =>
          x.id === id ? { ...x, dismissed: true } : x
        );
        persistAll({ ...s, suggestions });
        return { suggestions };
      });
    },

    acceptSuggestion: (id) => {
      const sug = get().suggestions.find((x) => x.id === id);
      if (!sug) return;
      get().addReminder({
        message: sug.message,
        anchor: sug.anchor,
        source: "ai-suggested",
      });
      set((s) => {
        const suggestions = s.suggestions.filter((x) => x.id !== id);
        persistAll({ ...s, suggestions });
        return { suggestions };
      });
    },
  })
);
