"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, CircleCheck, KeyRound } from "lucide-react";
import AuthShell from "./AuthShell";
import AuthModeNotice from "./AuthModeNotice";
import Alert from "./Alert";
import PasswordField from "./PasswordField";
import PasswordStrengthMeter from "./PasswordStrengthMeter";
import SubmitButton from "./SubmitButton";
import { useAuthForm } from "../hooks/useAuthForm";
import { validateResetPassword } from "../schemas/validators";
import { authService } from "../services/auth-service";
import { AUTH_ROUTES } from "../constants/auth";

const TOKEN_ERROR_CODES = ["INVALID_TOKEN", "TOKEN_EXPIRED"];

export default function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [phase, setPhase] = useState(token ? "form" : "invalid");
  const [invalidMessage, setInvalidMessage] = useState(
    token ? "" : "This reset link is incomplete. Request a new link to choose a new password.",
  );

  const submit = useCallback(
    (values) =>
      authService.resetPassword({
        token: values.token,
        newPassword: values.password,
      }),
    [],
  );

  const handleSuccess = useCallback(() => {
    setPhase("success");
  }, []);

  const handleError = useCallback((error) => {
    if (TOKEN_ERROR_CODES.includes(error?.code)) {
      setInvalidMessage(error.message);
      setPhase("invalid");
    }
  }, []);

  const {
    values,
    errors,
    formError,
    submitting,
    handleChange,
    handleSubmit,
    formRef,
  } = useAuthForm({
    initialValues: { token, password: "", confirmPassword: "" },
    validate: validateResetPassword,
    submit,
    onSuccess: handleSuccess,
    onError: handleError,
  });

  if (phase === "success") {
    return (
      <AuthShell
        eyebrow="Password updated"
        title="You're all set."
        description="Your password has been changed. Sign in with your new password to continue to Fixure."
      >
        <AuthModeNotice />

        <Alert variant="success" className="mt-5" title="Password updated successfully">
          Your new password is ready to use. For your security, existing
          sessions for this account should be ended by the backend after a
          password reset.
        </Alert>

        <div className="mt-6 space-y-3">
          <Link
            href={AUTH_ROUTES.login}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-navy px-6 text-sm font-semibold text-ivory shadow-sm transition-colors hover:bg-navy-light"
          >
            Continue to sign in
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <Link
            href="/"
            className="inline-flex h-11 w-full items-center justify-center rounded-full text-sm font-semibold text-muted transition-colors hover:bg-navy/5 hover:text-navy"
          >
            Back to home
          </Link>
        </div>
      </AuthShell>
    );
  }

  if (phase === "invalid") {
    return (
      <AuthShell
        eyebrow="Password reset"
        title="This reset link can't be used."
        description="Reset links are single-use and time-limited to keep your account safe."
      >
        <AuthModeNotice />

        <Alert variant="error" className="mt-5" title="Link invalid or expired">
          {invalidMessage}
        </Alert>

        <div className="mt-6 space-y-3">
          <Link
            href={AUTH_ROUTES.forgotPassword}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-navy px-6 text-sm font-semibold text-ivory shadow-sm transition-colors hover:bg-navy-light"
          >
            Request a new reset link
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <Link
            href={AUTH_ROUTES.login}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-muted transition-colors hover:bg-navy/5 hover:text-navy"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            Back to sign in
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow="Choose a new password"
      title="Make it a strong one."
      description="Pick a password you haven't used before. You'll use it the next time you sign in to Fixure."
    >
      <AuthModeNotice />

      <form
        ref={formRef}
        noValidate
        onSubmit={handleSubmit}
        aria-label="Reset your password"
        className="mt-6 space-y-5"
      >
        {formError && (
          <Alert variant="error" title="We couldn't update your password">
            {formError}
          </Alert>
        )}

        <div>
          <PasswordField
            name="password"
            label="New password"
            value={values.password}
            onChange={handleChange}
            error={errors.password}
            autoComplete="new-password"
            placeholder="Create a strong password"
            disabled={submitting}
          />
          <PasswordStrengthMeter value={values.password} />
        </div>

        <PasswordField
          name="confirmPassword"
          label="Confirm new password"
          value={values.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          autoComplete="new-password"
          placeholder="Type your new password again"
          hint={
            values.confirmPassword && values.confirmPassword === values.password
              ? "Passwords match."
              : undefined
          }
          disabled={submitting}
        />

        <SubmitButton
          loading={submitting}
          loadingText="Updating password…"
          icon={KeyRound}
        >
          Update password
        </SubmitButton>
      </form>

      <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-line bg-white/70 px-4 py-3.5 text-xs leading-5 text-muted">
        <CircleCheck size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-teal-dark" />
        <p>
          Your password is sent only to the authentication service and is never
          saved in local storage, session storage or cookies by this frontend.
        </p>
      </div>

      <p className="mt-7 border-t border-line pt-6 text-center text-sm text-muted">
        <Link
          href={AUTH_ROUTES.login}
          className="inline-flex items-center gap-1.5 font-semibold text-navy underline decoration-teal/50 decoration-2 underline-offset-4 transition-colors hover:text-teal-dark"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}
