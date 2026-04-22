import { NextResponse } from "next/server";
import {
  generateStructured,
  SchemaType,
  GeminiError,
} from "@/lib/gemini";
import {
  BRAIN_DUMP_SYSTEM,
  brainDumpUserPrompt,
} from "@/lib/prompts";
import type { CategorizeResponse } from "@/types/brain-dump";

export const runtime = "nodejs";

const schema = {
  type: SchemaType.OBJECT,
  properties: {
    thoughts: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          title: { type: SchemaType.STRING },
          topic: { type: SchemaType.STRING, nullable: true },
          types: {
            type: SchemaType.ARRAY,
            items: { type: SchemaType.STRING },
          },
          moment: { type: SchemaType.STRING, nullable: true },
          tone: { type: SchemaType.STRING, nullable: true },
        },
        required: ["title", "types"],
      },
    },
  },
  required: ["thoughts"],
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const rawText = typeof body?.rawText === "string" ? body.rawText.trim() : "";
    if (!rawText) {
      return NextResponse.json(
        { error: "Empty rawText" },
        { status: 400 }
      );
    }

    const data = await generateStructured<CategorizeResponse>({
      systemInstruction: BRAIN_DUMP_SYSTEM,
      userPrompt: brainDumpUserPrompt(rawText),
      schema: schema as any,
      temperature: 0.4,
    });

    // Defensive cleanup
    const thoughts = (data.thoughts || [])
      .map((t) => ({
        title: (t.title || "").trim(),
        topic: t.topic?.trim() || null,
        types: (t.types || []).map((x) => x.trim()).filter(Boolean).slice(0, 3),
        moment: t.moment?.trim() || null,
        tone: t.tone?.trim() || null,
      }))
      .filter((t) => t.title.length > 0);

    if (thoughts.length === 0) {
      return NextResponse.json(
        { error: "No thoughts produced. Try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ thoughts });
  } catch (err) {
    const status = err instanceof GeminiError && err.code === "missing-key" ? 400 : 500;
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status });
  }
}
