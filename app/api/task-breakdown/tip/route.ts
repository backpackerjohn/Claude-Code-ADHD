import { NextResponse } from "next/server";
import {
  generateStructured,
  SchemaType,
  GeminiError,
} from "@/lib/gemini";
import { TASK_TIP_SYSTEM, taskTipUserPrompt } from "@/lib/prompts";

export const runtime = "nodejs";

const schema = {
  type: SchemaType.OBJECT,
  properties: {
    tip: { type: SchemaType.STRING },
  },
  required: ["tip"],
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const chunkTitle =
      typeof body?.chunkTitle === "string" ? body.chunkTitle.trim() : "";
    const breakdownTitle =
      typeof body?.breakdownTitle === "string" ? body.breakdownTitle.trim() : "";
    if (!chunkTitle) {
      return NextResponse.json(
        { error: "Missing chunkTitle" },
        { status: 400 }
      );
    }

    const raw = await generateStructured<{ tip: string }>({
      systemInstruction: TASK_TIP_SYSTEM,
      userPrompt: taskTipUserPrompt(chunkTitle, breakdownTitle),
      schema: schema as any,
      temperature: 0.6,
    });

    return NextResponse.json({ tip: raw.tip?.trim() || "Start with the smallest possible version." });
  } catch (err) {
    const status =
      err instanceof GeminiError && err.code === "missing-key" ? 400 : 500;
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status });
  }
}
