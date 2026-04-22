# ADHD App — Local Interactive Demo

All three modules (Brain Dump · Task Breakdown · Smart Reminders) as a Next.js app you can run locally and iterate on.

## Setup

```bash
npm install
cp .env.local.example .env.local
# edit .env.local and set GEMINI_API_KEY
npm run dev
```

Open <http://localhost:3000>.

Get a Gemini API key at <https://aistudio.google.com/apikey>.

## What's in here

- `app/brain-dump` · capture thoughts, AI auto-categorizes
- `app/task-breakdown` · big task in, ordered chunks + sub-steps out
- `app/smart-reminders` · manual schedule builder with permanent/temporary blocks

Data is stored in `localStorage`. There is no auth, no database, no backend.

## Where to change things

- **AI prompts** — `lib/prompts.ts`. Every Gemini prompt lives here.
- **Colors / spacing** — `tailwind.config.ts` and `app/globals.css`.
- **Data shapes** — `types/*.ts`. TypeScript flags downstream mismatches.
- **Seed data (what new users see)** — `lib/seed.ts`.
- **Best-guess defaults** are marked with `// BEST-GUESS:` comments; grep for that to find them.

## Module behavior cheat-sheet

### Brain Dump
- Type anything → Save. A placeholder card with your raw text lands instantly.
- Gemini decides if that was one thought or multiple. After 1–3s it resolves into 1-or-N clean cards, each with Topic / Types / Moment / Tone tag chips.
- Tap any tag chip → feed filters. Search across titles and tags. Tap a card → edit, rename, add tags, split into two, merge with another.
- Split and merge are user-driven; Gemini is not called again.
- Raw text is discarded after Gemini resolves.

### Task Breakdown
- Type a big task → Gemini returns up to 10 ordered chunks with hidden sub-steps and rough time buckets (quick <15m · medium 15–45m · long 45+).
- Each chunk: checkbox, "Show steps," notes, "I'm stuck" menu (break smaller · tip · skip · wrong-chunk), rename/delete/reorder.
- Last check → celebration; card stays on the list marked complete. Mark any breakdown as a template; tapping a template opens a fresh copy.

### Smart Reminders
- Blocks are **Permanent** (recurring weekly) or **Temporary** (date-bound, auto-deleted after end date).
- Drag a block anywhere; no "this week or permanent?" prompt — block type is set at creation.
- Dropping onto an occupied slot opens an overlap sheet: **Keep both · Replace · Cancel**.
- Reminders attach to a block (travel with it) or are free-standing (wall-clock).
- Quiet hours auto-derive from Sleep / Focus blocks. AI-suggested reminders respect them absolutely; user-authored reminders inside quiet hours show a warning but fire if confirmed.
- Fired reminders: Snooze · Done · Skip today. No real push in the local demo — in-app banner + history feed.
