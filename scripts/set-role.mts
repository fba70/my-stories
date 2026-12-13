/**
 * Set a user's platform role from the command line (needed to make the first admin).
 *
 *   pnpm admin:set-role <email> <user|admin>
 *   pnpm admin:set-role --list
 *
 * Reads DATABASE_URL from .env.local. After the first admin exists, use System settings → Users.
 */
import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";

config({ path: ".env.local", quiet: true });

const ROLES = ["user", "admin"];
const [arg1, arg2] = process.argv.slice(2);

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set (.env.local).");
  process.exit(1);
}
const sql = neon(process.env.DATABASE_URL);

if (arg1 === "--list") {
  const rows = await sql`select email, name, coalesce(role, 'user') as role, banned from "user" order by created_at`;
  console.table(rows);
  process.exit(0);
}

const email = arg1?.trim().toLowerCase();
const role = arg2?.trim();
if (!email || !role || !ROLES.includes(role)) {
  console.error("Usage: pnpm admin:set-role <email> <user|admin>   or   pnpm admin:set-role --list");
  process.exit(1);
}

const updated = await sql`update "user" set role = ${role}, updated_at = now() where email = ${email} returning email, role`;
if (updated.length === 0) {
  console.error(`No user with email ${email}.`);
  process.exit(1);
}
console.log(`${updated[0].email} → ${updated[0].role}`);
