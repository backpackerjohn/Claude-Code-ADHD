import { NextResponse } from "next/server";
import {
  generateStructured,
  SchemaType,
  GeminiError,
} from "@/lib/gemini";
import {
  TASK_BREAKDOWN_SYSTEM,
  taskBreakdownUserPrompt,
} from "@/lib/prompts";
import type { GenerateResponse } from "@/types/task-breakdown";

export const runtime = "nodejs";

const schema = {
  type: SchemaType.OBJECT,
  properties: {
    kind: { type: SchemaType.STRING, enum: ["breakdown", "clarify"] },
    title: { type: SchemaType.STRING, nullable: true },
    chunks: {
      type: SchemaType.ARRAY,
      nullable: true,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          title: { type: SchemaType.STRING },
          bucket: {
            type: SchemaType.STRING,
            enum: ["quick", "medium", "long"],
            nullable: true,
          },
          subSteps: {
            type: SchemaType.ARRAY,
            items: { type: SchemaType.STRING },
          },
        },
        required: ["title", "subSteps"],
      },
    },
    questions: {
      type: SchemaType.ARRAY,
      nullable: true,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          header: { type: SchemaType.STRING },
          question: { type: SchemaType.STRING },
          options: {
            type: SchemaType.ARRAY,
            items: {
              type: SchemaType.OBJECT,
              properties: {
                label: { type: SchemaType.STRING },
                description: { type: SchemaType.STRING },
                recommended: { type: SchemaType.BOOLEAN, nullable: true },
              },
              required: ["label", "description"],
            },
          },
        },
        required: ["header", "question", "options"],
      },
    },
  },
  required: ["kind"],
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const input = typeof body?.input === "string" ? body.input.trim() : "";
    if (!input) {
      return NextResponse.json({ error: "Empty input" }, { status: 400 });
    }

    const raw = await generateStructured<{
      kind: "breakdown" | "clarify";
      title?: string;
      chunks?: Array<{ title: string; bucket?: string | null; subSteps: string[] }>;
      questions?: unknown[];
    }>({
      systemInstruction: TASK_BREAKDOWN_SYSTEM,
      userPrompt: taskBreakdownUserPrompt(input),
      schema: schema as any,
      temperature: 0.5,
    });

    if (raw.kind === "clarify" && Array.isArray(raw.questions)) {
      const res: GenerateResponse = {
        kind: "clarify",
        questions: raw.questions as GenerateResponse extends { questions: infer Q }
          ? Q extends Array<infer T>
            ? T[]
            : never
          : never,
      };
      return NextResponse.json(res);
    }

    const chunks = (raw.chunks ?? []).slice(0, 10).map((c) => ({
      title: (c.title || "").trim(),
      bucket: (c.bucket === "quick" || c.bucket === "medium" || c.bucket === "long"
        ? c.bucket
        : null) as "quick" | "medium" | "long" | null,
      subSteps: (c.subSteps || []).map((s) => s.trim()).filter(Boolean),
    }));

    if (chunks.length === 0) {
      return NextResponse.json(
        { error: "No chunks produced. Try again." },
        { status: 502 }
      );
    }

    const res: GenerateResponse = {
      kind: "breakdown",
      title: (raw.title || input).trim(),
      chunks,
    };
    return NextResponse.json(res);
  } catch (err) {
    const status =
      err instanceof GeminiError && err.code === "missing-key" ? 400 : 500;
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status });
  }
}
