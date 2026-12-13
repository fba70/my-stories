import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { nextCookies } from "better-auth/next-js";
import { admin, emailOTP } from "better-auth/plugins";
import { db } from "@/server/db";
import { env } from "@/server/env";
import { sendEmail } from "@/server/email";

export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg" }),
  // Only sign-in method: email + one-time code. No passwords.
  emailAndPassword: { enabled: false },
  plugins: [
    emailOTP({
      otpLength: 6,
      expiresIn: 300,
      // Sign-in with OTP also signs up new users.
      disableSignUp: false,
      async sendVerificationOTP({ email, otp, type }) {
        if (type !== "sign-in" && type !== "email-verification") return;
        await sendEmail({
          to: email,
          subject: `Your My Stories code: ${otp}`,
          text: `Your sign-in code is ${otp}. It expires in 5 minutes.`,
        });
      },
    }),
    // Platform admins: user.role = "admin". New users get "user".
    admin({ defaultRole: "user", adminRoles: ["admin"] }),
    nextCookies(), // must be last
  ],
});

export type Session = typeof auth.$Infer.Session;
