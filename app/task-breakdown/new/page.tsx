"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTaskBreakdownStore } from "@/stores/taskBreakdownStore";
import type {
  ClarifyingQuestion,
  GenerateResponse,
} from "@/types/task-breakdown";
import { toast } from "@/components/ToastHost";
import clsx from "clsx";

export default function NewBreakdownPage() {
  const router = useRouter();
  const createFromResponse = useTaskBreakdownStore((s) => s.createFromResponse);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<ClarifyingQuestion[] | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const handleGenerate = async (
    extraContext?: string
  ) => {
    const trimmed = input.trim();
    if (!trimmed) return;
    setLoading(true);
    setQuestions(null);
    try {
      const finalInput = extraContext
        ? `${trimmed}\n\nAdditional context:\n${extraContext}`
        : trimmed;
      const res = await fetch("/api/task-breakdown/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: finalInput }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      const data = (await res.json()) as GenerateResponse;
      if (data.kind === "clarify") {
        setQuestions(data.questions);
        return;
      }
      const id = createFromResponse(finalInput, data);
      router.push(`/task-breakdown/${id}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      toast("error", `Breakdown failed: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  const submitAnswers = () => {
    if (!questions) return;
    const parts: string[] = [];
    questions.forEach((q, i) => {
      const a = answers[i];
      if (a) parts.push(`${q.question} → ${a}`);
    });
    void handleGenerate(parts.join("\n"));
  };

  return (
    <div className="mx-auto max-w-[720px] px-4 pt-4">
      <div className="mb-4 flex items-center gap-3">
        <Link href="/task-breakdown" className="btn-ghost">
          ‹ Back
        </Link>
        <h1 className="text-xl font-semibold">New breakdown</h1>
      </div>

      <div className="rounded-xl border border-ink-200 bg-white p-3 shadow-card">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="What's the big task? Type it plainly…"
          rows={4}
          className="w-full resize-none bg-transparent p-1 text-base placeholder:text-ink-300 focus:outline-none"
          autoFocus
          disabled={loading}
        />
        <div className="mt-1 flex items-center justify-end">
          <button
            className="btn-primary"
            onClick={() => handleGenerate()}
            disabled={!input.trim() || loading}
          >
            {loading ? "Breaking down…" : "Break it down"}
          </button>
        </div>
      </div>

      {questions && questions.length > 0 && (
        <div className="mt-5 space-y-4">
          <h2 className="text-sm font-semibold text-ink-700">
            A couple of quick questions:
          </h2>
          {questions.map((q, i) => (
            <div
              key={i}
              className="rounded-xl border border-ink-200 bg-white p-4 shadow-card"
            >
              <div className="text-xs uppercase tracking-wide text-ink-500">
                {q.header}
              </div>
              <div className="mt-1 text-base font-medium text-ink-900">
                {q.question}
              </div>
              <div className="mt-3 grid gap-2">
                {q.options.map((opt) => {
                  const picked = answers[i] === opt.label;
                  return (
                    <button
                      key={opt.label}
                      onClick={() =>
                        setAnswers((a) => ({ ...a, [i]: opt.label }))
                      }
                      className={clsx(
                        "flex flex-col gap-1 rounded-lg border p-3 text-left transition",
                        picked
                          ? "border-accent bg-accent-soft"
                          : "border-ink-200 bg-white hover:border-ink-300"
                      )}
                    >
                      <div className="flex items-center gap-2 text-sm font-medium">
                        {opt.label}
                        {opt.recommended && (
                          <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent">
                            Recommended
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-ink-500">
                        {opt.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="flex justify-end">
            <button
              className="btn-primary"
              onClick={submitAnswers}
              disabled={Object.keys(answers).length < questions.length}
            >
              Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
