import type { Thought } from "@/types/brain-dump";
import type { Breakdown } from "@/types/task-breakdown";
import type { Block, Reminder } from "@/types/smart-reminders";

// Seed values new users see on first load. Edit freely.

export const seedThoughts = (): Thought[] => {
  const now = Date.now();
  return [
    {
      id: "seed_bd_1",
      title: "Pick up dog food after work",
      topic: "Dog",
      types: ["task", "reminder"],
      moment: "after work",
      tone: null,
      createdAt: now - 1000 * 60 * 60 * 3,
    },
    {
      id: "seed_bd_2",
      title: "That podcast idea about focus",
      topic: "Podcast",
      types: ["idea"],
      moment: null,
      tone: "excited",
      createdAt: now - 1000 * 60 * 60 * 8,
    },
    {
      id: "seed_bd_3",
      title: "Feeling wired at night again",
      topic: "Sleep",
      types: ["feeling", "worry"],
      moment: "at night",
      tone: "anxious",
      createdAt: now - 1000 * 60 * 60 * 26,
    },
    {
      id: "seed_bd_4",
      title: "Call mom this weekend",
      topic: "Mom",
      types: ["task"],
      moment: "this weekend",
      tone: null,
      createdAt: now - 1000 * 60 * 60 * 52,
    },
  ];
};

export const seedBreakdowns = (): Breakdown[] => {
  const now = Date.now();
  return [
    {
      id: "seed_tb_1",
      title: "Plan weekend trip to Portland",
      originalInput: "plan weekend trip to Portland",
      chunks: [
        {
          id: "c1",
          title: "Pick dates and book travel",
          bucket: "medium",
          subSteps: [
            { id: "s1", text: "Confirm Fri–Sun works", done: false },
            { id: "s2", text: "Compare flight vs drive", done: false },
            { id: "s3", text: "Book whichever is cheaper", done: false },
          ],
          subStepsRevealed: false,
          done: false,
          notes: "",
          manuallyInserted: false,
        },
        {
          id: "c2",
          title: "Reserve a place to stay",
          bucket: "quick",
          subSteps: [
            { id: "s4", text: "Pick neighborhood", done: false },
            { id: "s5", text: "Check Airbnb + hotel", done: false },
            { id: "s6", text: "Book the best option", done: false },
          ],
          subStepsRevealed: false,
          done: false,
          notes: "",
          manuallyInserted: false,
        },
        {
          id: "c3",
          title: "Pack the night before",
          bucket: "quick",
          subSteps: [
            { id: "s7", text: "Clothes for 3 days", done: false },
            { id: "s8", text: "Charger + toiletries", done: false },
          ],
          subStepsRevealed: false,
          done: false,
          notes: "",
          manuallyInserted: false,
        },
      ],
      createdAt: now - 1000 * 60 * 60 * 20,
      completedAt: null,
      isTemplate: false,
    },
    {
      id: "seed_tb_2",
      title: "Clean house (template)",
      originalInput: "clean house",
      chunks: [
        {
          id: "tc1",
          title: "Kitchen",
          bucket: "medium",
          subSteps: [
            { id: "ts1", text: "Clear counters", done: false },
            { id: "ts2", text: "Dishes + run dishwasher", done: false },
            { id: "ts3", text: "Wipe surfaces", done: false },
          ],
          subStepsRevealed: false,
          done: false,
          notes: "",
          manuallyInserted: false,
        },
        {
          id: "tc2",
          title: "Living room",
          bucket: "quick",
          subSteps: [
            { id: "ts4", text: "Pick up clutter", done: false },
            { id: "ts5", text: "Vacuum", done: false },
          ],
          subStepsRevealed: false,
          done: false,
          notes: "",
          manuallyInserted: false,
        },
        {
          id: "tc3",
          title: "Bathroom",
          bucket: "quick",
          subSteps: [
            { id: "ts6", text: "Toilet + sink", done: false },
            { id: "ts7", text: "Shower + mirror", done: false },
          ],
          subStepsRevealed: false,
          done: false,
          notes: "",
          manuallyInserted: false,
        },
      ],
      createdAt: now - 1000 * 60 * 60 * 24 * 3,
      completedAt: null,
      isTemplate: true,
    },
  ];
};

export const seedBlocks = (): Block[] => {
  return [
    {
      id: "seed_sr_work",
      kind: "permanent",
      name: "Work",
      quietKind: null,
      attachedReminderIds: ["seed_sr_r_1"],
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 7,
      daySlots: {
        1: { startMinutes: 9 * 60, endMinutes: 17 * 60 },
        2: { startMinutes: 9 * 60, endMinutes: 17 * 60 },
        3: { startMinutes: 9 * 60, endMinutes: 17 * 60 },
        4: { startMinutes: 9 * 60, endMinutes: 17 * 60 },
        5: { startMinutes: 9 * 60, endMinutes: 17 * 60 },
      },
    },
    {
      id: "seed_sr_sleep",
      kind: "permanent",
      name: "Sleep",
      quietKind: "sleep",
      attachedReminderIds: [],
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 7,
      daySlots: {
        0: { startMinutes: 23 * 60, endMinutes: 7 * 60 },
        1: { startMinutes: 23 * 60, endMinutes: 7 * 60 },
        2: { startMinutes: 23 * 60, endMinutes: 7 * 60 },
        3: { startMinutes: 23 * 60, endMinutes: 7 * 60 },
        4: { startMinutes: 23 * 60, endMinutes: 7 * 60 },
        5: { startMinutes: 23 * 60, endMinutes: 7 * 60 },
        6: { startMinutes: 23 * 60, endMinutes: 7 * 60 },
      },
    },
  ];
};

export const seedReminders = (): Reminder[] => {
  return [
    {
      id: "seed_sr_r_1",
      message: "Pack lunch",
      anchor: { kind: "block", blockId: "seed_sr_work", offsetMinutes: -15 },
      source: "user",
      dismissed: false,
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 7,
    },
  ];
};
