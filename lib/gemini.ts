import { GoogleGenerativeAI, SchemaType, type Schema } from "@google/generative-ai";

const MODEL_ID = "gemini-2.0-flash";

function getClient() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    throw new GeminiError(
      "GEMINI_API_KEY is not set. Copy .env.local.example to .env.local and add your key from https://aistudio.google.com/apikey, then restart the dev server.",
      "missing-key"
    );
  }
  return new GoogleGenerativeAI(key);
}

export class GeminiError extends Error {
  code: string;
  constructor(message: string, code: string) {
    super(message);
    this.code = code;
  }
}

export async function generateStructured<T>(opts: {
  systemInstruction?: string;
  userPrompt: string;
  schema: Schema;
  temperature?: number;
}): Promise<T> {
  const client = getClient();
  const model = client.getGenerativeModel({
    model: MODEL_ID,
    systemInstruction: opts.systemInstruction,
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: opts.schema,
      temperature: opts.temperature ?? 0.4,
    },
  });

  let text: string;
  try {
    const result = await model.generateContent(opts.userPrompt);
    text = result.response.text();
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new GeminiError(
      `Gemini request failed: ${message}`,
      "request-failed"
    );
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new GeminiError(
      `Gemini returned invalid JSON. Raw: ${text.slice(0, 300)}`,
      "parse-failed"
    );
  }
}

export { SchemaType };
