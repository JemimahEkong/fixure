import { Suspense } from "react";
import LoginForm from "@/features/authentication/components/LoginForm";
import AuthLoading from "@/features/authentication/components/AuthLoading";

export const metadata = {
  title: "Sign in",
  description: "Sign in to your Fixure customer or artisan account.",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthLoading label="Preparing sign in…" />}>
      <LoginForm />
    </Suspense>
  );
}
