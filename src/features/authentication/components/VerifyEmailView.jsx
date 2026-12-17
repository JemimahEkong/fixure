"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleX,
  Clock,
  LoaderCircle,
  Mail,
  MailCheck,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import AuthShell from "./AuthShell";
import AuthModeNotice from "./AuthModeNotice";
import Alert from "./Alert";
import FormField from "./FormField";
import SubmitButton from "./SubmitButton";
import { useAuthForm } from "../hooks/useAuthForm";
import { validateEmail } from "../schemas/validators";
import { authService, isMockAuth } from "../services/auth-service";
import {
  AUTH_ROUTES,
  USER_ROLES,
  VERIFICATION_COOLDOWN_SECONDS,
} from "../constants/auth";

const TOKEN_ERROR_CODES = ["INVALID_TOKEN", "TOKEN_EXPIRED"];

function previewUrlFromMeta(meta) {
  return meta?.verificationUrl || null;
}

/**
 * The token is part of the flow's identity. Keying the flow by token makes a
 * preview link (client-side navigation) reset verification state without a
 * full page reload, which would wipe the mock adapter's in-memory tokens.
 */
export default function VerifyEmailView() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  return <VerifyEmailFlow key={token || "awaiting-token"} token={token} />;
}

function VerifyEmailFlow({ token }) {
  const searchParams = useSearchParams();
  const emailParam = (searchParams.get("email") || "").trim().toLowerCase();
  const role = searchParams.get("role") === USER_ROLES.ARTISAN ? USER_ROLES.ARTISAN : USER_ROLES.CUSTOMER;
  const previewToken = searchParams.get("previewToken") || "";

  const [outcome, setOutcome] = useState(() =>
    token ? { state: "verifying" } : { state: "pending" },
  );
  const [previewUrl, setPreviewUrl] = useState(() =>
    previewToken ? `${AUTH_ROUTES.verifyEmail}?token=${encodeURIComponent(previewToken)}` : null,
  );
  const [resendFeedback, setResendFeedback] = useState(null);
  const [resendError, setResendError] = useState(null);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [emailError, setEmailError] = useState("");
  const [typedEmail, setTypedEmail] = useState("");
  const startedRef = useRef(false);

  useEffect(() => {
    // The guard makes verification single-use across React Strict Mode's
    // development effect replay. A new link is a full navigation and mounts a
    // fresh view, so it gets a fresh guard.
    if (!token || startedRef.current) return;
    startedRef.current = true;

    authService
      .verifyEmail({ token })
      .then((result) => {
        setOutcome({ state: "success", ...result });
      })
      .catch((error) => {
        if (TOKEN_ERROR_CODES.includes(error?.code)) {
          setOutcome({ state: "invalid", message: error.message });
        } else {
          setOutcome({
            state: "error",
            message: error?.message || "We couldn't verify that link. Please try again.",
          });
        }
      });
  }, [token]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => {
      setCooldown((current) => Math.max(0, current - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const retryVerification = useCallback(async () => {
    if (!token) return;
    setOutcome({ state: "verifying" });
    try {
      const result = await authService.verifyEmail({ token });
      setOutcome({ state: "success", ...result });
    } catch (error) {
      if (TOKEN_ERROR_CODES.includes(error?.code)) {
        setOutcome({ state: "invalid", message: error.message });
      } else {
        setOutcome({
          state: "error",
          message: error?.message || "We couldn't verify that link. Please try again.",
        });
      }
    }
  }, [token]);

  const handleResend = useCallback(
    async (event) => {
      event?.preventDefault?.();
      if (resending || cooldown > 0) return;

      const cleanEmail = (typedEmail.trim() || emailParam).toLowerCase();
      const validationError = validateEmail(cleanEmail);
      if (validationError) {
        setEmailError(validationError);
        return;
      }

      setEmailError("");
      setResendError(null);
      setResendFeedback(null);
      setResending(true);
      try {
        const result = await authService.resendVerificationEmail({ email: cleanEmail });
        setResendFeedback(result.message);
        const nextPreview = previewUrlFromMeta(result.meta);
        if (nextPreview) setPreviewUrl(nextPreview);
        setCooldown(VERIFICATION_COOLDOWN_SECONDS);
      } catch (error) {
        setResendError(error?.message || "We couldn't request a new link. Please try again.");
      } finally {
        setResending(false);
      }
    },
    [cooldown, emailParam, resending, typedEmail],
  );

  const {
    values,
    errors: fallbackEmailErrors,
    handleChange: handleFallbackEmailChange,
    formRef: resendFormRef,
  } = useAuthForm({
    initialValues: { email: "" },
    validate: (current) => {
      const message = validateEmail(current.email);
      return message ? { email: message } : {};
    },
    submit: async () => {},
  });

  function handleTypedEmailChange(event) {
    handleFallbackEmailChange(event);
    setTypedEmail(event.target.value);
    setEmailError("");
    setResendFeedback(null);
  }

  const cooldownLabel =
    cooldown > 0 ? `Resend available in ${cooldown}s` : "Resend verification link";

  const resendSection = (
    <div className="mt-6 rounded-2xl border border-line bg-white p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-soft text-teal-dark">
          <RefreshCw size={17} aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-navy">Need a new verification link?</h2>
          <p className="mt-0.5 text-[13px] leading-5 text-muted">
            {isMockAuth
              ? "No email is sent in mock mode. Requesting a link creates a new preview link below."
              : "We'll send a fresh link if your account still needs verification."}
          </p>
        </div>
      </div>

      <form ref={resendFormRef} noValidate onSubmit={handleResend} className="mt-4 space-y-3">
        {!emailParam && (
          <FormField
            name="email"
            label="Email address"
            type="email"
            value={values.email}
            onChange={handleTypedEmailChange}
            error={emailError || fallbackEmailErrors.email}
            autoComplete="email"
            placeholder="you@example.com"
            inputMode="email"
            autoCapitalize="none"
            icon={Mail}
            disabled={resending}
          />
        )}

        {resendError && (
          <Alert variant="error" title="We couldn't request a new link">
            {resendError}
          </Alert>
        )}

        {resendFeedback && (
          <Alert variant="success">
            {isMockAuth
              ? "Mock response received. No email was sent — use the preview link below if one is shown."
              : resendFeedback}
          </Alert>
        )}

        <button
          type="submit"
          disabled={resending || cooldown > 0}
          aria-busy={resending ? "true" : undefined}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-navy/15 bg-white px-5 text-sm font-semibold text-navy transition-colors hover:border-teal/40 hover:bg-teal-soft/50 disabled:cursor-not-allowed disabled:border-line disabled:bg-ivory disabled:text-muted sm:w-auto"
        >
          {resending ? (
            <>
              <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
              Requesting new link…
            </>
          ) : cooldown > 0 ? (
            <>
              <Clock size={16} aria-hidden="true" />
              {cooldownLabel}
            </>
          ) : (
            <>
              <RefreshCw size={16} aria-hidden="true" />
              {cooldownLabel}
            </>
          )}
        </button>
        {cooldown > 0 && (
          <p className="text-xs leading-5 text-muted" role="status">
            For your security, please wait {cooldown} more second{cooldown === 1 ? "" : "s"}{" "}
            before requesting another link.
          </p>
        )}
      </form>

      {previewUrl && resendFeedback && (
        <div className="mt-4 rounded-2xl border border-dashed border-orange/50 bg-orange/[0.06] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-orange-dark">
            Mock email preview · no email was sent
          </p>
          <p className="mt-1.5 text-[13px] leading-6 text-ink">
            Open this development link to simulate clicking the verification
            link from an email.
          </p>
          <Link
            href={previewUrl}
            className="mt-3 inline-flex items-center gap-2 rounded-full bg-navy px-4 py-2.5 text-sm font-semibold text-ivory transition-colors hover:bg-navy-light"
          >
            Open verification preview link
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );

  if (outcome.state === "success") {
    const isArtisan = (outcome.user?.role || role) === USER_ROLES.ARTISAN;

    return (
      <AuthShell
        eyebrow="Email verified"
        title="That's you confirmed."
        description={
          isArtisan
            ? "Your email address is verified. The next step is completing your professional profile for review."
            : "Your email address is verified. You can now sign in and find the right hands for your next job."
        }
      >
        <AuthModeNotice />

        <Alert variant="success" className="mt-5" title="Email verified successfully">
          {outcome.user?.email ? (
            <>
              <span className="font-semibold">{outcome.user.email}</span> is ready to use
              with Fixure.
            </>
          ) : (
            "Your email address is ready to use with Fixure."
          )}
        </Alert>

        {isArtisan && (
          <div className="mt-5 rounded-2xl border border-line bg-white p-4 sm:p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              Your artisan journey
            </p>
            <ol className="mt-3 space-y-3">
              <li className="flex items-start gap-3 text-sm leading-6 text-ink">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal text-white">
                  <Check size={12} strokeWidth={3} aria-hidden="true" />
                </span>
                <span>
                  <span className="font-semibold text-navy">Email verified</span> — complete.
                </span>
              </li>
              <li className="flex items-start gap-3 text-sm leading-6 text-muted">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line text-[11px] font-semibold">
                  2
                </span>
                <span>
                  <span className="font-semibold text-ink">Complete your professional profile</span>{" "}
                  and submit your verification details.
                </span>
              </li>
              <li className="flex items-start gap-3 text-sm leading-6 text-muted">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line text-[11px] font-semibold">
                  3
                </span>
                <span>
                  <span className="font-semibold text-ink">Get verified</span> before becoming
                  eligible for bookings.
                </span>
              </li>
            </ol>
            <p className="mt-4 rounded-xl bg-ivory px-3.5 py-2.5 text-xs leading-5 text-muted">
              Profile completion and the verification review are not part of this
              preview milestone. Registration alone does not make you verified
              or eligible for bookings.
            </p>
          </div>
        )}

        <div className="mt-6 space-y-3">
          <Link
            href={AUTH_ROUTES.login}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-navy px-6 text-sm font-semibold text-ivory shadow-sm transition-colors hover:bg-navy-light"
          >
            {isArtisan ? "Sign in to continue" : "Continue to sign in"}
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

  if (outcome.state === "verifying") {
    return (
      <AuthShell
        eyebrow="Email verification"
        title="Checking your link."
        description="Hang tight while we confirm your email address. This usually takes just a moment."
      >
        <AuthModeNotice />
        <div
          role="status"
          aria-live="polite"
          className="mt-6 flex flex-col items-center rounded-3xl border border-line bg-white px-6 py-10 text-center shadow-card"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-teal-soft text-teal-dark">
            <LoaderCircle size={26} className="animate-spin" aria-hidden="true" />
          </span>
          <p className="mt-4 text-sm font-semibold text-navy">Verifying your email address…</p>
          <p className="mt-1 text-[13px] leading-5 text-muted">
            Please don&apos;t close this page.
          </p>
        </div>
      </AuthShell>
    );
  }

  if (outcome.state === "invalid" || outcome.state === "error") {
    const isInvalid = outcome.state === "invalid";
    return (
      <AuthShell
        eyebrow="Email verification"
        title={isInvalid ? "This link isn't valid anymore." : "We couldn't verify your link."}
        description={
          isInvalid
            ? "Verification links can expire or be replaced by a newer one. Request a fresh link to finish verifying your email."
            : "This looks like a connection or server problem rather than a problem with your account."
        }
      >
        <AuthModeNotice />

        <Alert
          variant="error"
          className="mt-5"
          title={isInvalid ? "Link invalid or expired" : "Verification didn't complete"}
        >
          {outcome.message}
        </Alert>

        {!isInvalid && token && (
          <button
            type="button"
            onClick={retryVerification}
            className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-navy px-5 text-sm font-semibold text-ivory transition-colors hover:bg-navy-light"
          >
            <RefreshCw size={16} aria-hidden="true" />
            Try verifying again
          </button>
        )}

        {resendSection}

        <p className="mt-6 text-center text-sm text-muted">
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

  return (
    <AuthShell
      eyebrow="One quick step"
      title="Verify your email address."
      description={
        isMockAuth
          ? "Email verification is required before you can sign in. Mock mode does not send real emails, so use the preview link below or request a new one."
          : "Email verification is required before you can sign in. We've sent a verification link to your inbox — enter your email below if you need another."
      }
    >
      <AuthModeNotice />

      <div className="mt-5 rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-soft text-teal-dark">
            <MailCheck size={22} aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-xl font-semibold leading-tight text-navy">
              {emailParam ? "Check your inbox" : "Which email should we verify?"}
            </h2>
            {emailParam ? (
              <p className="mt-1.5 text-sm leading-6 text-muted">
                {isMockAuth ? "Verification is pending for " : "We sent a verification link to "}
                <span className="font-semibold text-navy">{emailParam}</span>.
                {!isMockAuth && " The link expires in 24 hours."}
              </p>
            ) : (
              <p className="mt-1.5 text-sm leading-6 text-muted">
                Enter the email address you registered with to request a
                verification link.
              </p>
            )}
          </div>
        </div>

        {isMockAuth && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-orange/[0.08] px-3.5 py-3 text-xs leading-5 text-ink">
            <CircleX size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-orange-dark" />
            <p>
              No verification email has been sent. In a connected backend, this
              screen would wait for you to open the link from your inbox.
            </p>
          </div>
        )}
      </div>

      {previewUrl && !resendFeedback ? (
        <div className="mt-4 rounded-2xl border border-dashed border-orange/50 bg-orange/[0.06] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-orange-dark">
            Mock email preview · no email was sent
          </p>
          <p className="mt-1.5 text-[13px] leading-6 text-ink">
            This development link stands in for the verification email so you
            can test the full flow.
          </p>
          <Link
            href={previewUrl}
            className="mt-3 inline-flex items-center gap-2 rounded-full bg-navy px-4 py-2.5 text-sm font-semibold text-ivory transition-colors hover:bg-navy-light"
          >
            Open verification preview link
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      ) : !previewUrl && !resendFeedback ? (
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-teal/20 bg-teal-soft/60 px-4 py-3.5 text-[13px] leading-6 text-ink">
          <ShieldCheck size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-teal-dark" />
          <p>
            {isMockAuth
              ? "Request a new link below to generate a development preview link for this account."
              : "Didn't receive it? Check your spam folder, or request a new link below."}
          </p>
        </div>
      ) : null}

      {resendSection}

      <div className="mt-6 space-y-2 text-center text-sm text-muted">
        <p>
          Already verified?{" "}
          <Link
            href={AUTH_ROUTES.login}
            className="inline-flex items-center gap-1.5 font-semibold text-navy underline decoration-teal/50 decoration-2 underline-offset-4 transition-colors hover:text-teal-dark"
          >
            Sign in <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </p>
        <p className="text-[13px]">
          Wrong email or need to start over?{" "}
          <Link
            href={AUTH_ROUTES.register}
            className="font-semibold text-teal-dark hover:text-navy"
          >
            Create an account
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
