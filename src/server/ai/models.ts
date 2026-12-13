export { ALLOWED_MODELS, modelSchema, type AllowedModel } from "@/lib/models";

export const DEFAULT_MODEL: string =
  process.env.AI_DEFAULT_MODEL ?? "anthropic/claude-sonnet-5.5";
