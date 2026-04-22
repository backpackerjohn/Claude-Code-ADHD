export type TagCategory = "topic" | "type" | "moment" | "tone";

export interface Thought {
  id: string;
  title: string;
  topic: string | null;
  types: string[];
  moment: string | null;
  tone: string | null;
  createdAt: number;
}

export interface PlaceholderThought {
  id: string;
  rawText: string;
  status: "thinking" | "error";
  errorMessage?: string;
  createdAt: number;
}

export type FeedEntry =
  | { kind: "thought"; data: Thought }
  | { kind: "placeholder"; data: PlaceholderThought };

export interface ActiveFilter {
  category: TagCategory;
  value: string;
}

export interface GeminiThoughtPayload {
  title: string;
  topic: string | null;
  types: string[];
  moment: string | null;
  tone: string | null;
}

export interface CategorizeResponse {
  thoughts: GeminiThoughtPayload[];
}
