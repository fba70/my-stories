import { z } from "zod";

/**
 * Server env, checked with Zod on first import.
 * Set SKIP_ENV_VALIDATION=1 to skip the check (type checks, CI without secrets).
 */
const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

  // Neon Postgres (pooled connection string)
  DATABASE_URL: z.url(),

  // Better Auth
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.url(),

  // Email (Nylas). Optional in development: OTP codes are logged instead.
  NYLAS_API_KEY: z.string().optional(),
  NYLAS_API_URI: z.url().default("https://api.us.nylas.com"),
  NYLAS_GRANT_ID: z.string().optional(),

  // Neon Object Storage (S3-compatible)
  AWS_ENDPOINT_URL_S3: z.url().optional(),
  AWS_REGION: z.string().optional(),
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  STORAGE_BUCKET: z.string().optional(),

  // Vercel AI Gateway (on Vercel, OIDC auth is used when this is empty)
  AI_GATEWAY_API_KEY: z.string().optional(),
  AI_DEFAULT_MODEL: z.string().optional(),
});

export type Env = z.infer<typeof schema>;

export const env: Env =
  process.env.SKIP_ENV_VALIDATION === "1"
    ? (process.env as unknown as Env)
    : schema.parse(process.env);
