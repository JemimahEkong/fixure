import { Suspense } from "react";
import VerifyEmailView from "@/features/authentication/components/VerifyEmailView";
import AuthLoading from "@/features/authentication/components/AuthLoading";

export const metadata = {
  title: "Verify your email",
  description: "Verify your Fixure email address or request a new verification link.",
};

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<AuthLoading label="Loading email verification…" />}>
      <VerifyEmailView />
    </Suspense>
  );
}
