import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { env } from "@/server/env";
import * as schema from "./schema";

// WebSocket driver: supports transactions (Better Auth needs them).
const pool = new Pool({ connectionString: env.DATABASE_URL });

export const db = drizzle({ client: pool, schema });
export type DB = typeof db;
