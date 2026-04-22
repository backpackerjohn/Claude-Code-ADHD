import { NextResponse } from "next/server";
import {
  generateStructured,
  SchemaType,
  GeminiError,
} from "@/lib/gemini";
import {
  TASK_REBREAK_SYSTEM,
  taskRebreakUserPrompt,
} from "@/lib/prompts";

export const runtime = "nodejs";

const schema = {
  type: SchemaType.OBJECT,
  properties: {
    chunks: {
      type: SchemaType.ARRAY,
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
  },
  required: ["chunks"],
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const chunkTitle =
      typeof body?.chunkTitle === "string" ? body.chunkTitle.trim() : "";
    const subStepsText =
      typeof body?.subStepsText === "string" ? body.subStepsText : "";
    if (!chunkTitle) {
      return NextResponse.json(
        { error: "Missing chunk title" },
        { status: 400 }
      );
    }

    const raw = await generateStructured<{
      chunks: Array<{ title: string; bucket?: string | null; subSteps: string[] }>;
    }>({
      systemInstruction: TASK_REBREAK_SYSTEM,
      userPrompt: taskRebreakUserPrompt(chunkTitle, subStepsText),
      schema: schema as any,
      temperature: 0.5,
    });

    const chunks = (raw.chunks || []).slice(0, 6).map((c) => ({
      title: (c.title || "").trim(),
      bucket: (c.bucket === "quick" || c.bucket === "medium" || c.bucket === "long"
        ? c.bucket
        : null) as "quick" | "medium" | "long" | null,
      subSteps: (c.subSteps || []).map((s) => s.trim()).filter(Boolean),
    }));

    if (chunks.length === 0) {
      return NextResponse.json(
        { error: "No chunks produced." },
        { status: 502 }
      );
    }

    return NextResponse.json({ chunks });
  } catch (err) {
    const status =
      err instanceof GeminiError && err.code === "missing-key" ? 400 : 500;
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status });
  }
}
