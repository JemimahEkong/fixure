import { Suspense } from "react";
import ResetPasswordForm from "@/features/authentication/components/ResetPasswordForm";
import AuthLoading from "@/features/authentication/components/AuthLoading";

export const metadata = {
  title: "Reset password",
  description: "Choose a new password for your Fixure account.",
};

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<AuthLoading label="Preparing password reset…" />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
