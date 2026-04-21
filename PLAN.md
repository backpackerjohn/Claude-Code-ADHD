# ADHD App — Master Plan

## Context
Building a web + mobile app that uses AI to help people with ADHD navigate daily life. Planning is multi-round and accuracy-focused — no assumptions locked in without the user's input. Every page and every module gets its own artifact once its shape is agreed on; this file is the master index until then.

## What is confirmed (so far)

### Modules
- **Brain Dump** — user drops random thoughts; AI auto-categorizes and organizes them.
- **Task Breakdown** — user enters a big task; AI returns actionable sub-chunks.
- **Smart Reminders** — user provides their regular schedule; AI learns patterns and delivers context-aware reminders (e.g. "pack lunch 30 min before work departure").
- **Module count locked at 3 for v1.** Additional modules (journaling, focus timer, habits) are future considerations and not in scope until these three are fully shipped.

### UI — desktop
- Dashboard is a **bento grid**.
- Top nav: **logo (left)** / **module links (center)** / **theme switcher + profile icon (right)**.
- Theme switcher may support light/dark, or a small palette of color schemes (TBD).

### UI — mobile
- Dashboard layout: TBD.
- Nav pattern: TBD (tab bar? drawer? bottom sheet?).

## What is deliberately undecided
Platform strategy · auth/privacy posture · AI provider + cost model · module interconnection · storage & offline behavior · monetization · notification delivery channel · accessibility requirements · ADHD-specific UX patterns (hyperfocus mode, low-stimulation theme, crisis/overwhelm affordances) · dashboard widget composition · onboarding flow.

## How this file is structured
This is the **master plan**. Per-module and per-page sections below are placeholders. As each one firms up through Q&A, it is promoted to its own file under `plans/` (done after we exit plan mode, since plan mode only allows editing this file).

## Modules — placeholders

### Brain Dump
_Working name — user may rename; revisited after module shape is clearer._

**Confirmed behaviors**
- **Input primitive:** user word-vomits a stream; AI splits it into individual thoughts.
- **Capture surfaces (in-app only):** mobile app and desktop web. Both support text entry and voice-to-text. **Explicitly out of scope:** OS-level home-screen widgets, "Hey Siri / OK Google" voice commands from anywhere, share sheets, email-in, text-in. (Prior boundary — do not re-ask.)
- **On save, each thought is processed and auto-assigned:**
  - **Topic** — auto-detected by AI; basis for cluster assignment.
  - **Type** — **multi-value.** Fixed vocabulary: `Idea` · `Question` · `Task` · `Feeling` · `Observation` · `Quote`. A single thought can carry more than one Type (e.g., an Idea that is also a Task). User's framing: _"one type is too funneled; where does he look a month later, Idea or work? He doesn't remember."_ Multi-value gives multiple retrieval paths.
  - **Moment** — captured-at timestamp + auto-derived time-of-day bucket (Morning / Afternoon / Evening / Late night). No user input. Supports filtering by time range, exact date, time of day.
  - **Tone** — single-value. Fixed vocabulary: `Energized` · `Curious` · `Uncertain` · `Grounded` · `Tense`. **De-emphasized as a primary navigation surface** (user: "I don't see it as being super helpful anyway … don't treat it as a common way people will find thoughts"). Retained for emotional nuance / UI accent.
- **Cluster placement:** each thought is placed into the best-matching existing topic cluster (or seeds a new one).
- **Title / wording rule:** AI generates a short cleaned title that preserves the user's intent. AI may shorten and fix typos; AI may **not** change meaning. Example: `"I got to remeber to get milk on the way home"` → title `"Remember to get Milk"`.
- **Storage rule:** only the clean title is kept; raw dump is discarded after processing.
- **Post-save UX:** classification result is shown back to the user for quick correction.
- **AI personalization:** user corrections in edit mode are **remembered over time** — AI adjusts future classifications for that user. Single-user learning loop, server-side, scoped to the user's tenant.
- **Multi-Type mechanics:** AI assigns **1 to 3 Types** per thought. **Hard cap at 3.** Most thoughts will naturally carry one Type; genuinely multi-faceted ones get two or three.
- **Related thoughts surface:** immediately after save, the saved card shows a small "Related" strip with **2–3 older thoughts** that share a topic or read as similar. Tap any related thought to jump to it. Surfaces forgotten prior thinking at the moment it's most useful.
- **Voice-to-text flow:** **tap-to-start, tap-to-stop live transcript.** Words appear in the text field in real time as the user speaks; tap the mic again to stop. Transcript is fully editable before save. (Matches SMS-dictation muscle memory; no press-and-hold.)
- **Processing UX (save timing):** **optimistic save.** Hitting save lands the thought in the feed **instantly** as a `thinking…` card. 1–3 seconds later the card fills in with Topic / Type / Moment / Tone in place. The save action itself never blocks.

**Thought card interactions** (confirmed)
- **View mode (default, on-the-go-friendly):**
  - Tapping any category tag (Topic / Type / Moment / Tone) **filters the feed** to thoughts sharing that value.
  - **Mark-complete** available on **any** thought type in one tap — a Question can be marked complete when answered, a Feeling when processed, etc. Broader than just `Task`.
- **Edit mode (explicit toggle on the card):**
  - Rename the thought title.
  - Delete the thought.
  - Change any classification value (add/remove Types, change Topic / Moment / Tone).

**Thought splitting** (confirmed)
- AI splits a word-vomit dump into multiple thoughts **silently** on save. Each thought lands as its own card. If the split is wrong, the user fixes it in edit mode (merge / re-split) — no pre-save review screen, no undo prompt, because save must never block.

**Confidence / uncertainty UI** (confirmed)
- **Never exposed.** AI always presents its best guess as a normal tag. Correction happens via edit mode. (User call — treat the AI as decisive; the edit-mode correction path plus the AI personalization loop absorb mistakes.)

**Search & retrieval** (confirmed)
- **Tag-tap filters** (tap any Topic / Type / Moment / Tone chip to filter the feed) **AND** a **free-text search** that matches thought titles. Two parallel retrieval paths — categorical when you remember the shape of the thought, literal when you remember a word.

**Landing view & layout skeleton** (confirmed structure — specifics pending)
- User directive: _"Chat Box, not chat bar. At the top. Below that are filters and thought cards. Need to think about both desktop and mobile. Smart layout."_
- **Top-of-module element is a prominent multi-line chat box** (not a slim SMS-style bar). Mic button and Save live inside it.
- **Below the chat box:** filter row (tag chips + free-text search).
- **Below the filters:** the feed of thought cards.

**Proposed layout — mobile** (single column, full viewport width)
```
┌────────────────────────────────────┐
│ [header / module nav]              │
├────────────────────────────────────┤
│  ┌──────────────────────────────┐  │
│  │ Drop a thought…              │  │
│  │                              │  │  ← chat box
│  │                              │  │    multi-line
│  │ [🎤]                  [Save] │  │
│  └──────────────────────────────┘  │
├────────────────────────────────────┤
│ [🔍 search……………]                    │  ← search bar
│ [All] [Topic ▾] [Type ▾] [Moment ▾]│  ← filter chips (horiz scroll)
├────────────────────────────────────┤
│ ┌── thought card ────────────────┐ │
│ │ Remember to get milk           │ │
│ │ [Groceries][Task][Afternoon]   │ │
│ └────────────────────────────────┘ │
│ ┌── thought card ────────────────┐ │
│ │ …                              │ │
│ └────────────────────────────────┘ │
│  …                                 │
└────────────────────────────────────┘
```

**Proposed layout — desktop** (single centered column, max-width ~720px, same stack as mobile)
- Same vertical order: chat box → filter row → feed.
- Chat box and filter row are **sticky at the top** while the feed scrolls beneath — "always ready to dump" stays visually present on long feeds.
- Chat box is wider and taller than mobile (more room for longer dumps) but the layout does not add side columns. Rationale: extra columns add noise; ADHD users benefit from a single visual axis shared across mobile and desktop.

**Layout specifics** (confirmed)
- **Desktop width:** single centered column **~720px**, same vertical stack as mobile. No side panels; extra screen real estate stays empty. Preserves visual focus and keeps desktop/mobile behavior identical.
- **Filter row default state:** **always visible** below the chat box. One-tap filtering, discoverable for new users, worth the persistent row of UI.
- **Chat-box post-save behavior:** **clear and stay focused.** Keyboard / cursor remain ready for the next dump. Matches the "one thought triggers three more" word-vomit pattern.

**Pending (Brain Dump)**
- Module display name (deferred — revisited after all modules are scoped).

### Task Breakdown

**Confirmed behaviors**
- **Input:** single text field. User types (or voices) the big task in plain language and hits go. Matches Brain Dump's chat-box muscle memory — same low-friction capture feel.
- **Clarifying questions (rare path):** AI analyzes the input and only escalates to clarification **if it genuinely needs more info.** When it does, it asks **a couple of multiple-choice questions** (not free-form follow-up), each with an **"Other" field** for free-text fallback. Default path remains type → hit go → get chunks; clarifying Qs are the exception, not the rule.
- **Output shape — chunks (the primary unit):**
  - AI returns an **ordered list of up to 10 chunks.** (Not 3–7; the ceiling is 10.)
  - Each chunk is its own **card** in a vertical list.
  - **User can manually insert a new chunk** between any two existing chunks.
  - **User can ask AI to re-break any chunk** into smaller chunks. (Recursive at the chunk level.)
- **Output shape — sub-steps (inside a chunk):**
  - Each chunk card can show **AI-generated sub-steps** inside itself. Sub-steps do NOT become their own top-level chunks — they live INSIDE the parent chunk card.
  - User ticks sub-steps off to progress through the chunk.
  - User can also add text or **voice-to-text notes** to any chunk.

**Pending decisions (Task Breakdown)** — _all module-internal items now decided. Only cross-module connection and naming remain, both deliberately deferred._
- ~~Time estimates per chunk~~ — **DECIDED: rough buckets, AI-assigned.** Three buckets: **quick (<15 min) · medium (15–45) · long (45+).** Shown as a small pill on each chunk card (same visual weight as other tags, not loud). Range shown in tooltip on tap. Top of breakdown shows "Estimated total: ~Xh" (sum of bucket midpoints) so user can answer "do I have time for this today?" Re-breaks regenerate buckets for the new chunks. Sub-steps get NO time labels (too granular, would create noise). Manually-inserted chunks stay unlabeled until user adds one (no extra AI call just for one chunk). No timer, no tracking, no "over time" warnings — purely informational. Personalization (AI learns from user's bucket corrections) is a v2 follow-up, not v1. Cost: ~$0.001 extra per breakdown (negligible); dev: ~1–2 days.
- ~~"Stuck on a chunk" help flow~~ — **DECIDED: single 'I'm stuck' button on each chunk, opens a small menu.** Menu options: **break it smaller** (existing re-break), **give me a tip** (AI offers a starting move or micro-first-step), **skip for now** (park the chunk, come back later), **this chunk is wrong** (jump into edit/delete). User-triggered only, no surprise nudges. Covers the four flavors of stuck — overwhelm, don't-know-how, avoidance, wrong-chunk — with one low-friction entry point.
- ~~Voice-note storage~~ — **DECIDED: transcript only, audio discarded** (matches Brain Dump's discard-raw rule; tiny storage footprint; one source of truth; all notes are searchable text).
- ~~Chunk editing~~ — **DECIDED: all four actions allowed** — rename chunk, delete chunk, reorder chunks (drag or up/down), and insert manual chunk between two existing (already baseline).
- ~~Sub-step generation strategy~~ — **DECIDED: strategy C with telemetry.** See Confirmed section below.
- Connection to Brain Dump and Smart Reminders — **deferred** per user; revisited only after all three modules are fully scoped.
- Module display name (deferred, same as other modules).

**Task Breakdown — module status: FULLY SCOPED for v1.** All internal behaviors decided. Ready for wireframe brief and engineering breakdown after Smart Reminders is scoped and cross-module connection is settled.

**Confirmed (later rounds)**

_Module structure & page architecture_
- **Three pages total for TB** (simpler than prior draft):
  1. **New Breakdown (capture)** — input field + optional clarifying-question MCQs. Hitting go generates a breakdown and auto-saves it as a card on the Breakdowns page, then opens that breakdown's Detail page.
  2. **Breakdowns (unified list)** — ONE page that shows every breakdown the user has created as a card. Includes in-progress breakdowns, completed breakdowns, and templates. Each card remembers its progress (which chunks/sub-steps are checked, notes, re-breaks). Cards visually distinguish their kind (in-progress · completed · template).
  3. **Breakdown Detail** — each breakdown opens on its own page. Shows chunks, sub-steps, notes, edit affordances.
- **Navigation rule (user-stated, locked):** from a Breakdown Detail page, the ONLY navigation out is **back to the Breakdowns list**. No breakdown-to-breakdown cycling, no adjacent-breakdown swipe, no next/prev arrows. Always: list → detail → list → detail.
- **Concurrent breakdowns:** **many in parallel** — user can have as many in-progress breakdowns as they want. They live as cards on the Breakdowns page and the user taps one to resume.
- **Auto-save on create.** A new breakdown becomes a card on the Breakdowns page the moment it's generated. No explicit "save" step.
- **Progress persistence.** Each card remembers its own state: checked chunks, revealed/checked sub-steps, notes, re-breaks. Tapping a card resumes exactly where the user left off.
- **Completion behavior:** **celebration → card stays on the Breakdowns page in a completed visual state.** Last-chunk-check triggers a short celebration; the breakdown is not hidden or moved to a separate page — it remains on the unified list, visually marked complete, browsable for the "revisit past wins" dopamine use case. (Assumption pending user confirmation: completed cards may be filtered out via a toggle.)
- **Templates = a flag on a breakdown, not a separate page.** User can mark any breakdown they tweaked to their liking (e.g., "clean house") as a template. A template card on the Breakdowns page behaves differently when tapped: instead of resuming, it **opens fresh** — a new Breakdown Detail with the template's chunks copied in and all progress cleared (no checks, no notes). The template card itself is never mutated by the fresh run. Completing that fresh run does not affect the template; the fresh run is its own card on the list.
- **Template instantiation mechanics (decided):** instantiation **copies the saved chunks/sub-steps as-is** from the template into a new breakdown. AI is NOT re-run on the task description. Rationale: the user explicitly tweaked those chunks to be "tailored to my task" — re-running AI would discard their tuning.

_Within a breakdown_
- **Re-break behavior:** **replace in place, flat list.** When user taps "break this smaller" on chunk X, X is replaced at the top level by its new smaller chunks. Top-level list stays flat.
  - **Critical nuance:** the 10-chunk ceiling applies ONLY to the initial AI breakdown. User-driven re-breaks can push the total past 10. The ceiling is an AI output constraint, not a hard list cap.
- **Chunk completion model:** **both affordances.** Every chunk has its own checkbox the user can tap any time. If the chunk has sub-steps and the user ticks all of them, the chunk auto-completes. User is never forced to use sub-steps to close a chunk out.
- **Sub-step generation strategy:** **C — generate up front, hide until tapped, with telemetry.** Initial breakdown call returns chunks AND sub-steps in one pass; sub-steps are hidden under each chunk by default; tapping "Show steps" reveals them instantly (no spinner, no second AI call). Anonymous telemetry on tap rate informs whether to migrate to on-demand (A) post-launch.
  - **Cost:** ~$0.019/breakdown vs $0.012 for on-demand. Acceptable.
  - **Quality:** sub-steps are stronger because the model has full breakdown context when generating them.
  - **Offline:** breakdown works fully after initial fetch.
- **Clarifying-question UI:** **MCQ cards inline, in the same style as the AskUserQuestion prompts in this planning session.** Each question is a card with a short header, the question text, and 2–4 labeled options where each option has a one-sentence description and one option can be tagged "Recommended." Cards appear below the input, above where chunks will land. User answers by tapping options. Not free-text, not a chat thread, not a modal.
  - **Implication for AI design:** the breakdown model must output clarifying questions in structured form (header + question + options array + recommended-flag), not as open prose.

### Smart Reminders

**Confirmed behaviors**
- **Schedule input:** **manual schedule builder** via a bulk **"Add Block" modal.** No calendar sync in v1, no natural-language parse.
  - Primary entry flow: click "Add Block" → modal opens → enter block name (e.g., "Work") → multi-select days (e.g., Mon–Fri) → enter time(s) → submit → block auto-placed across all selected days.
  - One submit seeds N day-instances. No per-day repetition. Matches how the user actually thinks about their routine ("work Mon–Fri 9–5", not five separate entries).
  - **Per-day time override inside the same modal.** Selected days render as rows pre-filled with a default time range; user tweaks individual days before submitting. Handles "Work · Mon–Thu 9–5, Fri 9–3" in one entry without creating a second block.
  - Primary viewing surface after entry: a week view showing the auto-placed blocks (exact shape TBD — grid, timeline, or list).
  - (Calendar sync is a v2 candidate, not v1.)
- **Reminder source:** **hybrid — user-authored + AI-suggested,** with strict guardrails:
  - User can author any reminder directly (time/condition + message).
  - AI may proactively suggest reminders derived from the entered schedule.
  - **Suggestions are used sparingly** — not a constant drip.
  - **User can turn AI suggestions off entirely** (global toggle).
  - **Each suggestion is dismissible.** Once dismissed, AI does **not** re-suggest the same reminder. Dismissal is permanent for that suggestion.
- **Delivery channels (v1):** **native push + web push + in-app feed.**
  - iPhone native app: APNs push. Android native app: FCM push. Desktop web: web-push (Chrome/Edge/Firefox). These are the interrupting signals.
  - In-app notification feed lives inside the app as a history/catch-up surface — user opens the app and sees what fired, what they missed, what they snoozed.
  - **No SMS, no email in v1.** (Re-confirms prior platform decision: real iOS + Android apps plus a website. User re-confirmed in planning round.)
- **Fired-reminder actions:** **Snooze · Done · Skip today.** No "Dismiss" action on a fired reminder (dismiss exists only on AI-suggested reminders in the review flow, and is permanent there).
  - **Snooze** opens a short picker (10 min · 30 min · 1 hour · later today). Non-destructive — the reminder will fire again at the chosen time.
  - **Done** closes the loop on whatever the reminder was prompting. AI logs completion timing so pattern learning can tune future nudges.
  - **Skip today** makes it go away for the current day only. If the reminder is tied to a recurring block (e.g., "pack lunch before Work"), it will fire again tomorrow as normal. Useful for one-off exceptions without editing the routine.
- **Primary viewing surface — week view (desktop) / day view (mobile):**
  - **Desktop default: 7-day grid with a continuous time axis on the left** (think Google / Apple Calendar, but pared down — neutral palette, soft separators, minimal chrome). Shows all blocks across Mon–Sun at a glance. Hour range auto-fits the user's actual blocks (e.g., 6am–11pm) so empty overnight hours don't inflate the grid. A thin "now" indicator crosses today's column to keep orientation.
  - **Desktop interactions:** blocks are **drag-and-drop.** A single drag can change the block's **day, time, or both** in one gesture (drop it anywhere on the grid); drag the top/bottom edge to resize duration. Click a block → opens the Add Block modal in edit mode.
  - **Drag scope — one-off vs permanent (locked).** The week view is anchored to the **upcoming/current calendar week** (real dates, not an abstract template). After any drag, a small prompt asks **"Just this week, or a permanent change to your routine?"** Two outcomes:
    - **This week only** → writes a **week-instance override** against the affected week's date(s). The weekly template is untouched; the block returns to its normal slot next week.
    - **Permanent** → edits the template itself (the per-day time and/or the day set — same surface the Add Block modal already writes to).
  - **Rationale (user-stated):** "I switch shifts this week only from Mon 9–5 to Tue 12–8 — I can drag and make an adjust. AI can ask if it is just for the upcoming week or permanent. That way I can adjust quickly without having to make a new block every time my weekly routines get adjusted slightly." Drag is a **temporal edit on an existing block's identity**, never a block-creation event.
  - **Data model implication.** Recurring blocks live as a **template** (name + days + per-day times + attached reminders). Each calendar week **materializes instances** from the template. Overrides attach to **a specific week's instance** (one-off) or to **the template** (permanent). The Routines library and drag + "permanent" write to the same template; drag + "this week only" is the only route that writes a week-scoped override in v1.
  - **Reminder travel rule:** reminders are attached to their block, not to wall-clock time independently. When a block moves (drag, edit, or one-off override), its reminders move with it. A "5 min before Work" reminder always fires 5 min before whatever Work's current start time is — on the overridden day for one-offs, permanently for template edits. No orphaned reminders.
  - **Mobile default: single-day vertical timeline** (the 7-day grid doesn't fit a phone screen). Day-chip row across the top (← Mon Tue [Wed] Thu Fri Sat Sun →) to jump days. Drag-and-drop on mobile is **out of scope for v1** — editing happens via tap → modal.
  - **View toggle on both platforms:** Week / Day buttons in the module header. Desktop defaults to Week; mobile defaults to Day. User can switch.
- **Secondary surface — Routines library.** A separate tab/icon inside the module that lists every recurring block definition as a row (e.g., "Work · Mon–Fri · 9:00am–5:00pm"). Tap a row → opens the Add Block modal in edit mode for the whole recurring series. This is where the user manages the pattern as a unit (rename, change days, shift the whole series, delete). Routines library is the **series-only** editor (never writes a week-scoped override); the week view writes either a one-week override (default outcome of the drag prompt) or a permanent template edit (other outcome of the prompt).

- **Quiet hours (locked): auto-derived from the user's blocks.** No separate quiet-hours setup. If the user has a `Sleep` block 11pm–7am, no reminders fire during those hours; if they have a `Focus` block or tag a block as off-limits, same rule applies. The schedule already defines the user's no-go windows; the app does not make the user declare them a second time. (Alternatives considered and rejected: one fixed window, per-day windows, OS-only do-not-disturb.)
- **AI learning — timing drift (locked principle, mechanism partially pending).** The AI watches the taps the user already makes (Done time, Snooze frequency and duration, Skip today) and infers timing patterns silently across weeks. When a confident pattern emerges (e.g., Done consistently ~15 min after scheduled for 3+ weeks), the AI adjusts the reminder time. The AI does **not** ask the user "did you do this at this time?" to gather data — all signal comes from passive observation of existing taps. _Transparency mechanism for silent adjustments (audit trail? one-tap revert? invisible?) is pending user input — see app-wide principles._
- **Suggestion frequency cap — deferred.** User directive: before setting a cap on AI-suggested reminders for this module, audit every push/nudge source across all three modules and design a combined notification budget. The cap question is only meaningful in the context of total app noise, not per-module.

_Awaiting decisions on:_ overlap handling when a drag or edit places two different blocks on the same time (e.g., dragging Gym onto a Tuesday that already has Work) · prompt UX details for one-off vs permanent (inline toast vs modal, default option, undo window) · whether a "this week only" override can span more than the single upcoming week (e.g., "next two weeks") · transparency mechanism for silent AI adjustments (see app-wide principles) · false-positive handling for AI-suggested reminders · app-wide notification audit (prerequisite for setting the suggestion frequency cap).

## Pages — placeholders
- **Dashboard** — desktop: bento grid; mobile: TBD.
- **Top nav** — desktop confirmed; mobile: TBD.
- **Profile / Settings** — TBD.
- **Auth** — TBD (depends on privacy decision).
- **Onboarding** — TBD (critical for ADHD audience — low friction required).

## Planning rules (do not violate)
- **Module interconnection is deferred until all three modules are fully scoped.** Do not ask the user about cross-module connections, shared entities, "promote a thought into a task," or unified-graph-vs-loose-link tradeoffs until Brain Dump, Task Breakdown, AND Smart Reminders all have confirmed behaviors. User has flagged repeat-asking as friction.

## App-wide principles (apply across all modules)

- **Product naming status.** The app itself **does not have a confirmed name yet.** "Brain Dump," "Task Breakdown," and "Smart Reminders" are **module** names (and even those are working names, subject to rename). Do not treat any module name as the product name in copy, docs, or UI.
- **AI behavior — silent learning, never interrogation (LOCKED, applies to every module).** User directive: _"We want the app to help people with their daily lives. Not constantly be sending questions about what they are doing. The AI being able to track, understand, and adjust is good — as long as it is not annoying."_ Rules that follow from this:
  - The AI **may** track behavior the user is already performing (taps: Done, Snooze, Skip, Complete, Edit, Check-off, Re-break) and their timestamps.
  - The AI **may** infer patterns from that behavior and adjust its own outputs (reminder times, classification defaults, sub-step phrasing, bucket estimates, etc.) silently over time.
  - The AI **must NOT** pop a question asking the user what they're doing, when they did it, or why they did or didn't do something. No "did you pack lunch?", no "why did you skip this?", no self-report prompts.
  - The AI **must NOT** introduce new interaction surfaces purely to collect learning data. All signal must come from taps the user was going to make anyway.
  - **Implication for every module designer:** any feature that would prompt the user to self-report or confirm behavior is replaced by passive observation. Example: instead of "Is 7:30 still right?" → watch Done-tap times and adjust quietly. Instead of "Was this classification correct?" → watch edit-mode changes and learn from corrections as a side effect of normal editing.
- **Notification budget — app-wide (pending).** Before any module sets a concrete cap on how often it pushes/nudges the user (e.g., Smart Reminders' "sparingly" number), all three modules must inventory every push/nudge source they contain. A combined budget is then designed so the total volume of AI-initiated interruption across the app stays in a range the user can tolerate. Per-module caps in isolation are not allowed.

## Brain Dump — wireframe brief (AI-ready, layout-agnostic)

_This section is a paste-ready brief for a wireframing AI. It locks WHAT elements must exist and HOW they behave, while leaving layout flexible so multiple mobile and desktop variants can be prototyped and tested._

**Module purpose.** A capture surface where users word-vomit thoughts — random ideas, questions, tasks, feelings, observations, quotes — and AI organizes them. Designed for ADHD-style intermittent capture: zero-friction entry, never forget where the thought lives, and surface older thinking at the right moment.

**Required UI elements** (every layout variant must include all of these)
1. **Module header / nav.** Minimal. Module name; inherits top-level nav (logo · module links · theme + profile) on desktop.
2. **Chat box** — multi-line text input (not a slim bar). Contains: placeholder copy inviting a dump; a mic button (tap-to-start / tap-to-stop live transcription, words appear in real time and are editable); a save button (or enter-to-save on desktop).
3. **Filter row** — free-text search + tag chips for Topic, Type, Moment, Tone. Multiple filters combine. Obvious "clear filters" affordance when any filter is active.
4. **Thought feed** — vertical scroll of thought cards, newest first.
5. **Thought card — view mode (default).** Short AI-generated clean title; category tags (Topic ×1 · Type ×1–3 · Moment ×1 · Tone ×1, Tone visually de-emphasized); each tag tappable to filter the feed; one-tap mark-complete (works on any thought type); edit toggle. On newly saved cards, a "Related" strip with 2–3 older thoughts that share topic or read as similar.
6. **Thought card — edit mode.** Rename title · add/remove Types · change Topic/Moment/Tone · merge with another thought · re-split if AI grouped badly · delete.

**Interaction rules** (non-negotiable regardless of layout)
- **Optimistic save** — save never blocks. Card lands as `thinking…` instantly; classification tags fill in 1–3 seconds later.
- **Silent thought-splitting** — if AI splits a dump into multiple thoughts, each lands as its own card without a confirmation screen. Corrections happen in edit mode.
- **No confidence UI** — AI always presents one best-guess classification; corrections flow via edit mode and train future results.
- **Voice and text are co-equal** inside the same chat box; voice is not a separate surface.
- **After save, chat box clears and stays focused** — ready for the next dump immediately.

**Platform notes**
- **Mobile (primary):** single full-width column. When chat box is focused, keyboard must not obscure feed content. Filter chips may horizontally scroll on overflow.
- **Desktop:** wider viewport; visual focus on a narrow reading line is a feature, not a bug.

**Primary layout (the recommended starting point for prototypes)**
- Vertical stack, top to bottom: **chat box → filter row → thought feed.**
- Mobile: full viewport width.
- Desktop: single centered column ~720px wide. Chat box and filter row **sticky at the top** so the feed scrolls beneath a persistent capture surface.
- After save, chat box clears and keeps focus.

**Layouts to prototype alongside the primary** (for A/B testing)
- **Desktop two-column.** Chat box + filter row pinned as a left sidebar (~380px); feed scrolls on the right.
- **Desktop edge-to-edge.** Chat box and feed fill viewport width; cards display in a 2-up grid.
- **Mobile bottom-sheet chat.** Feed is the primary surface; chat box lives as a persistent bottom sheet that expands on tap for a larger typing area.
- **Mobile floating FAB.** Feed as primary; a floating "+" button opens the chat box as a full-screen capture sheet.
- Any other arrangement the prototyping tool proposes is fair game — the constraint is the required elements + interaction rules above.

## Decision log
- **Platform:** React Native (iOS + Android) + Next.js (web), with a shared TypeScript domain/AI layer. Full native push available for Smart Reminders.
- **Privacy posture:** Cloud with server-side AI. User data stored on our servers; AI calls read it server-side. (Implication: trust, auth, and data-handling policy become first-class concerns from day one.)
- **Distribution:** Dual — (A) offered to a company, free to that company's users; (B) publicly available as an individual subscription. Multi-tenant architecture from day one, with two auth paths (enterprise SSO + public signup).
- **Module interconnection:** Pending (user requested written tradeoffs first — delivered; decision pending round 2).

## Derived constraints (from round-1 answers)
- **Multi-tenancy** is mandatory — org isolation baked into every table.
- **Two auth paths**: enterprise SSO (Google Workspace / Microsoft / Okta) + public signup (email / social).
- **Admin/owner role** exists for company tenants (at minimum: invite users, manage seats). Visibility scope TBD and is ethically loaded (see round 2).
- **Billing has two paths**: per-seat (B2B contract) + per-user subscription (B2C, public).
- **Compliance floor is TBD** — one enterprise customer asking about SOC 2 / GDPR / HIPAA can reset infra requirements.
- **Push notifications** available via native RN (APNs / FCM); web gets web-push with iOS limitations noted.

## Module interconnection — tradeoffs reference
| Model | Dev cost | ADHD friction | Provenance | Cross-module search |
|---|---|---|---|---|
| Siloed | Low | High (recreates the failure mode) | None | None |
| Loosely linked (promotion) | Medium | Low | Shallow (one hop) | Per-module only |
| Unified graph | High | Lowest | Deep (chains, "why does this exist?") | Yes, first-class |

**Sweet-spot recommendation pending user decision:** Loosely linked unless provenance chains and cross-cutting views are core product pillars — in which case unified graph earns its cost.

## Open questions — round 2
1. Module interconnection (now informed by tradeoffs)
2. Anchor customer reality (real company vs target profile vs speculative)
3. Admin visibility scope (ethically loaded)
4. Compliance floor (deferred to round 3 — depends on 2)
