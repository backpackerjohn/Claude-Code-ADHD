"use client";

import { create } from "zustand";
import { useEffect } from "react";
import clsx from "clsx";

type ToastKind = "info" | "error" | "success";

interface Toast {
  id: string;
  kind: ToastKind;
  message: string;
}

interface ToastStore {
  toasts: Toast[];
  push: (kind: ToastKind, message: string) => void;
  dismiss: (id: string) => void;
}

const useToasts = create<ToastStore>((set) => ({
  toasts: [],
  push: (kind, message) => {
    const id = Math.random().toString(36).slice(2);
    set((s) => ({ toasts: [...s.toasts, { id, kind, message }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 5000);
  },
  dismiss: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export function toast(kind: ToastKind, message: string) {
  useToasts.getState().push(kind, message);
}

export default function ToastHost() {
  const toasts = useToasts((s) => s.toasts);
  const dismiss = useToasts((s) => s.dismiss);

  // Suppress hydration mismatch by only rendering client-side.
  useEffect(() => {}, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex flex-col items-center gap-2 px-4 md:bottom-6">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={clsx(
            "pointer-events-auto max-w-sm rounded-lg border px-3 py-2 text-sm shadow-pop animate-slide-up",
            t.kind === "error" &&
              "border-red-200 bg-red-50 text-red-900",
            t.kind === "success" &&
              "border-emerald-200 bg-emerald-50 text-emerald-900",
            t.kind === "info" && "border-ink-200 bg-white text-ink-900"
          )}
        >
          <div className="flex items-start gap-2">
            <span>{t.message}</span>
            <button
              onClick={() => dismiss(t.id)}
              className="text-ink-500 hover:text-ink-700"
              aria-label="Dismiss"
            >
              ×
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
