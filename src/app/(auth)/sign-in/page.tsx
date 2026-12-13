import { OtpAuthForm } from "@/components/auth/otp-auth-form";

export const metadata = { title: "Sign in · My Stories" };

export default function SignInPage() {
  return <OtpAuthForm mode="sign-in" />;
}
