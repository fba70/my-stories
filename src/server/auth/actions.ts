"use server";

import { z } from "zod";
import { auth } from "@/server/auth";
import { userExists } from "@/server/users";

export type SendCodeResult = { ok: true } | { ok: false; error: string };

const emailSchema = z.email().transform((e) => e.toLowerCase());

/** Sign-in: only for existing accounts. */
export async function sendSignInCode(rawEmail: string): Promise<SendCodeResult> {
  const parsed = emailSchema.safeParse(rawEmail.trim());
  if (!parsed.success) return { ok: false, error: "Enter a valid email." };
  const email = parsed.data;

  if (!(await userExists(email))) {
    return { ok: false, error: "No account with this email. Sign up first." };
  }
  return sendCode(email);
}

/** Sign-up: only for new emails. The account is made when the code is verified. */
export async function sendSignUpCode(rawEmail: string): Promise<SendCodeResult> {
  const parsed = emailSchema.safeParse(rawEmail.trim());
  if (!parsed.success) return { ok: false, error: "Enter a valid email." };
  const email = parsed.data;

  if (await userExists(email)) {
    return { ok: false, error: "This email already has an account. Sign in." };
  }
  return sendCode(email);
}

async function sendCode(email: string): Promise<SendCodeResult> {
  try {
    await auth.api.sendVerificationOTP({ body: { email, type: "sign-in" } });
    return { ok: true };
  } catch (err) {
    console.error("sendVerificationOTP failed", err);
    return { ok: false, error: "Could not send the code. Try again." };
  }
}
