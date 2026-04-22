"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Modal from "./Modal";
import { STORAGE_KEYS, loadJSON, saveJSON } from "@/lib/storage";

// BEST-GUESS: minimal single-screen welcome. Dismissible, stays dismissed.
export default function OnboardingGate() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    const dismissed = loadJSON<boolean>(STORAGE_KEYS.onboardingDismissed, false);
    if (!dismissed) setOpen(true);
  }, []);

  if (!mounted) return null;

  const close = () => {
    saveJSON(STORAGE_KEYS.onboardingDismissed, true);
    setOpen(false);
  };

  return (
    <Modal open={open} onClose={close} title="Welcome">
      <div className="space-y-4 text-sm text-ink-700">
        <p>
          This is a local demo of an ADHD app with three modules. Pick one to
          start — you can switch anytime.
        </p>
        <div className="grid gap-2">
          <Link
            href="/brain-dump"
            onClick={close}
            className="btn-soft justify-between"
          >
            <span>Brain Dump</span>
            <span className="text-ink-500">Capture scattered thoughts</span>
          </Link>
          <Link
            href="/task-breakdown"
            onClick={close}
            className="btn-soft justify-between"
          >
            <span>Task Breakdown</span>
            <span className="text-ink-500">Big task → small chunks</span>
          </Link>
          <Link
            href="/smart-reminders"
            onClick={close}
            className="btn-soft justify-between"
          >
            <span>Smart Reminders</span>
            <span className="text-ink-500">Schedule + reminders</span>
          </Link>
        </div>
        <div className="rounded-lg bg-ink-100 p-3 text-xs text-ink-700">
          Set <code className="font-mono">GEMINI_API_KEY</code> in{" "}
          <code className="font-mono">.env.local</code> before using AI features.
          Without it, the app still runs — AI calls will show a friendly error.
        </div>
        <div className="flex justify-end">
          <button className="btn-primary" onClick={close}>
            Got it
          </button>
        </div>
      </div>
    </Modal>
  );
}
