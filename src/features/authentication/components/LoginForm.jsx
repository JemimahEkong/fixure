"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Mail, ShieldCheck } from "lucide-react";
import AuthShell from "./AuthShell";
import AuthModeNotice from "./AuthModeNotice";
import Alert from "./Alert";
import FormField from "./FormField";
import PasswordField from "./PasswordField";
import SubmitButton from "./SubmitButton";
import MockCredentials from "./MockCredentials";
import { useAuth } from "@/hooks/useAuth";
import { useAuthForm } from "../hooks/useAuthForm";
import { validateLogin } from "../schemas/validators";
import { AUTH_ROUTES } from "../constants/auth";
import {
  buildAuthUrl,
  getDisplayName,
  getPostAuthPath,
} from "../utils/form-helpers";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const { login, isAuthenticated, user } = useAuth();
  const [unverifiedEmail, setUnverifiedEmail] = useState(null);

  const handleSuccess = useCallback(
    (result) => {
      router.replace(getPostAuthPath(result.user, next));
    },
    [next, router],
  );

  const handleError = useCallback((error) => {
    setUnverifiedEmail(error?.code === "EMAIL_NOT_VERIFIED" ? true : null);
  }, []);

  const submit = useCallback(
    (values) =>
      login({
        email: values.email.trim().toLowerCase(),
        password: values.password,
        rememberMe: Boolean(values.rememberMe),
      }),
    [login],
  );

  const {
    values,
    errors,
    formError,
    submitting,
    handleChange,
    handleSubmit,
    formRef,
  } = useAuthForm({
    initialValues: { email: "", password: "", rememberMe: false },
    validate: validateLogin,
    submit,
    onSuccess: handleSuccess,
    onError: handleError,
  });

  const continuePath = getPostAuthPath(user, next);

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to Fixure."
      description="Pick up where you left off — find an artisan, manage a job, or keep your professional profile moving."
    >
      <AuthModeNotice />

      {isAuthenticated && (
        <Alert variant="info" className="mt-4" title="You're already signed in">
          <p>
            Signed in as <span className="font-semibold text-navy">{getDisplayName(user)}</span>.
          </p>
          <Link
            href={continuePath}
            className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-dark hover:text-navy"
          >
            Continue to Fixure <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </Alert>
      )}

      <form
        ref={formRef}
        noValidate
        onSubmit={handleSubmit}
        aria-label="Sign in to Fixure"
        className="mt-6 space-y-5"
      >
        {formError && (
          <Alert
            variant="error"
            title="We couldn't sign you in"
            action={
              unverifiedEmail ? (
                <Link
                  href={buildAuthUrl(AUTH_ROUTES.verifyEmail, {
                    email: values.email.trim().toLowerCase(),
                    status: "pending",
                  })}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-dark underline decoration-teal/40 underline-offset-4 hover:text-navy"
                >
                  Verify your email or request a new link
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              ) : null
            }
          >
            {formError}
          </Alert>
        )}

        <FormField
          name="email"
          label="Email address"
          type="email"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
          autoComplete="email"
          placeholder="you@example.com"
          inputMode="email"
          autoCapitalize="none"
          icon={Mail}
          disabled={submitting}
        />

        <PasswordField
          name="password"
          label="Password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
          autoComplete="current-password"
          placeholder="Enter your password"
          disabled={submitting}
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-ink">
            <input
              type="checkbox"
              name="rememberMe"
              checked={values.rememberMe}
              onChange={handleChange}
              disabled={submitting}
              className="h-[18px] w-[18px] cursor-pointer rounded border-navy/20 accent-teal"
            />
            <span title="The backend keeps this session active for 30 days instead of ending it when the browser closes.">
              Remember me for 30 days
            </span>
          </label>
          <Link
            href={AUTH_ROUTES.forgotPassword}
            className="text-sm font-semibold text-teal-dark underline-offset-4 transition-colors hover:text-navy hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <SubmitButton loading={submitting} loadingText="Signing in…">
          Sign in
        </SubmitButton>
      </form>

      <div className="mt-6 flex items-start gap-2.5 text-xs leading-5 text-muted">
        <ShieldCheck size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-teal-dark" />
        <p>
          &ldquo;Remember me&rdquo; asks the backend for a longer-lived secure
          cookie. It never stores your password or an auth token in this browser.
        </p>
      </div>

      <p className="mt-7 border-t border-line pt-6 text-center text-sm text-muted">
        New to Fixure?{" "}
        <Link
          href={AUTH_ROUTES.register}
          className="font-semibold text-navy underline decoration-teal/50 decoration-2 underline-offset-4 transition-colors hover:text-teal-dark"
        >
          Create an account
        </Link>
      </p>

      <MockCredentials />
    </AuthShell>
  );
}
