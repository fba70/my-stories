import { getSession } from "@/server/auth/session";
import { isValidUserId, readAvatar } from "@/server/profile";

// Serves a user's avatar from Neon storage. Signed-in users only. No DB access here.
export async function GET(_req: Request, ctx: RouteContext<"/api/users/[userId]/avatar">) {
  if (!(await getSession())) return new Response("Unauthorized", { status: 401 });

  const { userId } = await ctx.params;
  if (!isValidUserId(userId)) return new Response("Not found", { status: 404 });

  const file = await readAvatar(userId);
  if (!file) return new Response("Not found", { status: 404 });

  return new Response(Buffer.from(file.body), {
    headers: {
      "Content-Type": file.contentType ?? "application/octet-stream",
      "Content-Length": String(file.body.byteLength),
      // The URL has ?v=<upload time>, so a new upload gets a new URL.
      "Cache-Control": "private, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
