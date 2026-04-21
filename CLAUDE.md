# Claude Code — ADHD App Project

This project is an AI-powered web + mobile app that helps people with ADHD navigate daily life. Planning is multi-round and accuracy-focused — no assumptions are locked in without the user's input.

## IMPORTANT: Read `PLAN.md` at the start of every session.

`PLAN.md` is the master plan. It contains:
- Confirmed modules and behaviors
- App-wide principles (notably the silent-AI-learning rule)
- Pending decisions and open questions
- Decision log

Do not re-ask questions already answered in the plan. Do not re-propose decisions already locked. When the user makes a new decision, update `PLAN.md` to reflect it.

## Core modules (v1, locked at 3)

- **Brain Dump** — word-vomit capture; AI auto-categorizes thoughts. Module is fully scoped; wireframe brief exists in `PLAN.md`.
- **Task Breakdown** — big task in, ordered chunks + sub-steps out. Module is fully scoped.
- **Smart Reminders** — manual schedule builder; AI learns timing patterns silently and delivers context-aware reminders. Module is partially scoped; see `PLAN.md` for open items.

Additional modules (journaling, focus timer, habits) are out of scope until these three ship.

## App-wide principles (LOCKED — apply to every module)

- **Silent AI learning, never interrogation.** AI may track passive behavior (taps, timestamps, edits) and adjust outputs silently. AI must NOT ask the user questions about what they did, when they did it, or why. Signal comes only from taps the user was going to make anyway.
- **Product name is undecided.** "Brain Dump," "Task Breakdown," "Smart Reminders" are module names (also working names). No module name is the product name.
- **Notification budget is app-wide.** Before any module sets a concrete cap on AI-initiated nudges, all three modules must inventory every push/nudge source. No per-module caps in isolation.

## Planning rules

- **Module interconnection is deferred** until all three modules are fully scoped. Do not ask the user about cross-module connections, shared entities, or unified-graph vs loose-link tradeoffs yet.
- When a module is fully scoped, its detailed spec can be promoted to its own file under `plans/` and referenced from `PLAN.md`.
- Keep `PLAN.md` as the single source of truth. Any decision made in chat that isn't written into `PLAN.md` is not real.

## User preferences for planning conversations

- Ask smart, high-value questions only — not mechanical or technical-detail questions the user shouldn't have to answer.
- Use plain language. The user is the visionary, not the technical expert.
- Offer AskUserQuestion multiple-choice prompts with a recommended option and clear tradeoffs for each alternative.
- When the user pushes back on framing, re-check the premise before re-asking.
- Don't invent terminology. Stick to vocabulary the user has already agreed to.

## Branch

All development happens on `claude/plan-adhd-app-VjoiK`.
