import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/server/auth";

// Better Auth's own handler. App code must not query the DB here.
export const { GET, POST } = toNextJsHandler(auth);
