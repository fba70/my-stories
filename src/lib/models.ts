import { z } from "zod";

/** AI Gateway model ids the user may pick. Shared by client and server. */
export const ALLOWED_MODELS = [
  "anthropic/claude-sonnet-5.5",
  "anthropic/claude-haiku-5.5",
  "google/gemini-3.6-flash",
  "anthropic/claude-opus-5.5",
] as const;

export type AllowedModel = (typeof ALLOWED_MODELS)[number];

export const modelSchema = z.enum(ALLOWED_MODELS);
