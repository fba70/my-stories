import { OtpAuthForm } from "@/components/auth/otp-auth-form";

export const metadata = { title: "Sign up · My Stories" };

export default function SignUpPage() {
  return <OtpAuthForm mode="sign-up" />;
}
