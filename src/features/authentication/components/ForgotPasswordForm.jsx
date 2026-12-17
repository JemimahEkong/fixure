"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Mail, MailCheck } from "lucide-react";
import AuthShell from "./AuthShell";
import AuthModeNotice from "./AuthModeNotice";
import Alert from "./Alert";
import FormField from "./FormField";
import SubmitButton from "./SubmitButton";
import { useAuthForm } from "../hooks/useAuthForm";
import { validateForgotPassword } from "../schemas/validators";
import { authService, isMockAuth } from "../services/auth-service";
import { AUTH_ROUTES } from "../constants/auth";

export default function ForgotPasswordForm() {
  const [result, setResult] = useState(null);

  const submit = useCallback(
    (values) =>
      authService.requestPasswordReset({ email: values.email.trim().toLowerCase() }),
    [],
  );

  const handleSuccess = useCallback((response) => {
    setResult({
      email: "",
      message: response.message,
      resetUrl: response.meta?.resetUrl || null,
    });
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
    initialValues: { email: "" },
    validate: validateForgotPassword,
    submit,
    onSuccess: handleSuccess,
  });

  if (result) {
    const previewUrl = result.resetUrl;

    return (
      <AuthShell
        eyebrow="Password recovery"
        title={isMockAuth ? "Reset link ready." : "Check your inbox."}
        description={
          isMockAuth
            ? "Your mock request was processed. No email was sent — this preview gives you the reset link directly."
            : "If an account exists for that email address, we've sent instructions for choosing a new password."
        }
      >
        <AuthModeNotice />

        <Alert
          variant="success"
          className="mt-5"
          title={isMockAuth ? "Mock request processed" : "Request received"}
        >
          {result.message}
        </Alert>

        {previewUrl ? (
          <div className="mt-4 rounded-2xl border border-dashed border-orange/50 bg-orange/[0.06] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-orange-dark">
              Mock email preview · no email was sent
            </p>
            <p className="mt-1.5 text-[13px] leading-6 text-ink">
              With a real backend, this link would arrive by email. Use the
              development link below to continue the flow.
            </p>
            <Link
              href={previewUrl}
              className="mt-3 inline-flex items-center gap-2 rounded-full bg-navy px-4 py-2.5 text-sm font-semibold text-ivory transition-colors hover:bg-navy-light"
            >
              Open reset-password preview
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <p className="mt-4 text-sm leading-6 text-muted">
            {isMockAuth
              ? "No preview account matches that email, so there is no mock reset link. Try one of the preview accounts from the sign-in page, or register a new account."
              : "For your security, the response is the same whether or not an account exists. The link expires after a short time."}
          </p>
        )}

        <div className="mt-6 space-y-3">
          <Link
            href={AUTH_ROUTES.login}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-navy px-6 text-sm font-semibold text-ivory shadow-sm transition-colors hover:bg-navy-light"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to sign in
          </Link>
          <button
            type="button"
            onClick={() => setResult(null)}
            className="h-11 w-full rounded-full text-sm font-semibold text-teal-dark transition-colors hover:bg-teal-soft/60"
          >
            Use a different email address
          </button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow="Password recovery"
      title="Forgot your password?"
      description="Enter the email address linked to your Fixure account and we'll prepare a secure link so you can choose a new password."
    >
      <AuthModeNotice />

      <form
        ref={formRef}
        noValidate
        onSubmit={handleSubmit}
        aria-label="Request a password reset"
        className="mt-6 space-y-5"
      >
        {formError && (
          <Alert variant="error" title="We couldn't process that request">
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
          hint="Use the same email you signed up with."
          disabled={submitting}
        />

        <SubmitButton
          loading={submitting}
          loadingText={isMockAuth ? "Preparing reset link…" : "Sending reset link…"}
          icon={MailCheck}
        >
          {isMockAuth ? "Get reset link" : "Send reset link"}
        </SubmitButton>
      </form>

      <p className="mt-7 border-t border-line pt-6 text-center text-sm text-muted">
        Remembered it?{" "}
        <Link
          href={AUTH_ROUTES.login}
          className="inline-flex items-center gap-1.5 font-semibold text-navy underline decoration-teal/50 decoration-2 underline-offset-4 transition-colors hover:text-teal-dark"
        >
          Back to sign in <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </p>

      <p className="mt-6 text-center text-sm text-muted">
        New to Fixure?{" "}
        <Link
          href={AUTH_ROUTES.register}
          className="font-semibold text-teal-dark hover:text-navy"
        >
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
