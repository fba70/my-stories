"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { authClient } from "@/lib/auth-client";
import { sendSignInCode, sendSignUpCode } from "@/server/auth/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/layout/logo";

type Mode = "sign-in" | "sign-up";

const nameSchema = z.string().trim().min(1, "Enter your name.").max(100);

const copy = {
  "sign-in": {
    title: "Sign in",
    description: "We send a one-time code to your email.",
    submit: "Sign in",
    switchText: "No account yet?",
    switchLink: "Sign up",
    switchHref: "/sign-up",
  },
  "sign-up": {
    title: "Create an account",
    description: "Enter your name and email. We send a one-time code.",
    submit: "Create account",
    switchText: "Already have an account?",
    switchLink: "Sign in",
    switchHref: "/sign-in",
  },
} as const;

export function OtpAuthForm({ mode }: { mode: Mode }) {
  const t = copy[mode];
  const router = useRouter();
  const nameId = useId();
  const emailId = useId();
  const [step, setStep] = useState<"details" | "code">("details");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function requestCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (mode === "sign-up") {
      const n = nameSchema.safeParse(name);
      if (!n.success) return setError(n.error.issues[0]?.message ?? "Enter your name.");
    }

    setPending(true);
    const res = await (mode === "sign-up" ? sendSignUpCode(email) : sendSignInCode(email));
    setPending(false);
    if (!res.ok) return setError(res.error);
    setEmail(email.trim().toLowerCase());
    setStep("code");
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (otp.length !== 6) return setError("Enter the 6-digit code.");

    setPending(true);
    const { error } = await authClient.signIn.emailOtp({
      email,
      otp,
      // Used by Better Auth only when it creates the account.
      ...(mode === "sign-up" ? { name: name.trim() } : {}),
    });
    setPending(false);
    if (error) return setError(error.message ?? "Invalid code.");
    router.replace("/"); // root sends the user to their last page, or /home
    router.refresh();
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="text-center">
        <Logo className="mb-4 justify-center" />
        <CardTitle>{t.title}</CardTitle>
        <CardDescription>
          {step === "details" ? t.description : `Enter the code we sent to ${email}.`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {step === "details" ? (
          <form onSubmit={requestCode} className="flex flex-col gap-4">
            {mode === "sign-up" && (
              <div className="flex flex-col gap-2">
                <Label htmlFor={nameId}>Name</Label>
                <Input
                  id={nameId}
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}
            <div className="flex flex-col gap-2">
              <Label htmlFor={emailId}>Email</Label>
              <Input
                id={emailId}
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={pending}>
              {pending ? "Sending..." : "Send code"}
            </Button>
          </form>
        ) : (
          <form onSubmit={verifyCode} className="flex flex-col gap-4">
            <InputOTP
              maxLength={6}
              value={otp}
              onChange={setOtp}
              autoFocus
              containerClassName="justify-center"
            >
              <InputOTPGroup>
                {Array.from({ length: 6 }, (_, i) => (
                  <InputOTPSlot key={i} index={i} />
                ))}
              </InputOTPGroup>
            </InputOTP>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={pending}>
              {pending ? "Checking..." : t.submit}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setStep("details");
                setOtp("");
                setError(null);
              }}
            >
              Use a different email
            </Button>
          </form>
        )}
      </CardContent>
      <CardFooter className="justify-center text-sm text-muted-foreground">
        {t.switchText}&nbsp;
        <Link href={t.switchHref} className="font-medium text-primary underline-offset-4 hover:underline">
          {t.switchLink}
        </Link>
      </CardFooter>
    </Card>
  );
}
