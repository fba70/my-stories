import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from "ai";
import { z } from "zod";
import { getSession } from "@/server/auth/session";
import { DEFAULT_MODEL, modelSchema } from "@/server/ai/models";

export const maxDuration = 60;

const bodySchema = z.object({
  messages: z.array(z.custom<UIMessage>((m) => typeof m === "object" && m !== null)),
  model: modelSchema.optional(),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const json: unknown = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  const { messages, model } = parsed.data;

  const result = streamText({
    model: model ?? DEFAULT_MODEL,
    instructions: "You are a helpful assistant. Reply in markdown.",
    messages: await convertToModelMessages(messages),
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}
