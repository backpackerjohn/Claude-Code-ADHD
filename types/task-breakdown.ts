export type TimeBucket = "quick" | "medium" | "long" | null;

export interface SubStep {
  id: string;
  text: string;
  done: boolean;
}

export interface Chunk {
  id: string;
  title: string;
  bucket: TimeBucket;
  subSteps: SubStep[];
  subStepsRevealed: boolean;
  done: boolean;
  notes: string;
  manuallyInserted: boolean;
}

export interface Breakdown {
  id: string;
  title: string;
  originalInput: string;
  chunks: Chunk[];
  createdAt: number;
  completedAt: number | null;
  isTemplate: boolean;
  templateOriginId?: string;
}

export interface ClarifyingOption {
  label: string;
  description: string;
  recommended?: boolean;
}

export interface ClarifyingQuestion {
  header: string;
  question: string;
  options: ClarifyingOption[];
}

export interface GenerateResponseNeedsClarification {
  kind: "clarify";
  questions: ClarifyingQuestion[];
}

export interface GenerateResponseBreakdown {
  kind: "breakdown";
  title: string;
  chunks: Array<{
    title: string;
    bucket: TimeBucket;
    subSteps: string[];
  }>;
}

export type GenerateResponse =
  | GenerateResponseNeedsClarification
  | GenerateResponseBreakdown;
