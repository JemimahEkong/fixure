"use client";

import { useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Phone, ShieldCheck } from "lucide-react";
import AuthShell from "./AuthShell";
import AuthModeNotice from "./AuthModeNotice";
import Alert from "./Alert";
import FormField from "./FormField";
import PasswordField from "./PasswordField";
import PasswordStrengthMeter from "./PasswordStrengthMeter";
import SubmitButton from "./SubmitButton";
import TermsCheckbox from "./TermsCheckbox";
import { useAuth } from "@/hooks/useAuth";
import { useAuthForm } from "../hooks/useAuthForm";
import { validateCustomerRegistration } from "../schemas/validators";
import { AUTH_ROUTES } from "../constants/auth";
import { buildAuthUrl } from "../utils/form-helpers";

const INITIAL_VALUES = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  termsAccepted: false,
};

function getPreviewToken(meta) {
  if (!meta?.verificationUrl) return "";
  try {
    return new URLSearchParams(meta.verificationUrl.split("?")[1] || "").get("token") || "";
  } catch {
    return "";
  }
}

export default function CustomerRegistrationForm() {
  const router = useRouter();
  const { registerCustomer } = useAuth();

  const submit = useCallback(
    (values) =>
      registerCustomer({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim().toLowerCase(),
        phone: values.phone.trim(),
        password: values.password,
        confirmPassword: values.confirmPassword,
        termsAccepted: values.termsAccepted,
      }),
    [registerCustomer],
  );

  const handleSuccess = useCallback(
    (result) => {
      router.push(
        buildAuthUrl(AUTH_ROUTES.verifyEmail, {
          email: result.user?.email || "",
          role: "customer",
          status: "pending",
          previewToken: getPreviewToken(result.meta),
        }),
      );
    },
    [router],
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
    initialValues: INITIAL_VALUES,
    validate: validateCustomerRegistration,
    submit,
    onSuccess: handleSuccess,
  });

  return (
    <AuthShell
      eyebrow="Customer account"
      title="Let's get your home in good hands."
      description="Create your free customer account to find skilled, verified professionals for your home or business."
    >
      <AuthModeNotice />

      <form
        ref={formRef}
        noValidate
        onSubmit={handleSubmit}
        aria-label="Customer registration"
        className="mt-6 space-y-5"
      >
        {formError && (
          <Alert variant="error" title="We couldn't create your account">
            {formError}
          </Alert>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            name="firstName"
            label="First name"
            value={values.firstName}
            onChange={handleChange}
            error={errors.firstName}
            autoComplete="given-name"
            placeholder="e.g. Tolu"
            disabled={submitting}
          />
          <FormField
            name="lastName"
            label="Last name"
            value={values.lastName}
            onChange={handleChange}
            error={errors.lastName}
            autoComplete="family-name"
            placeholder="e.g. Adeyemi"
            disabled={submitting}
          />
        </div>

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
          hint="We'll send a verification link here before you can sign in."
          disabled={submitting}
        />

        <FormField
          name="phone"
          label="Phone number"
          type="tel"
          value={values.phone}
          onChange={handleChange}
          error={errors.phone}
          autoComplete="tel"
          placeholder="+1 555 0100"
          inputMode="tel"
          icon={Phone}
          hint="Any country format is welcome. Include your country code if calling from outside your local region."
          disabled={submitting}
        />

        <div>
          <PasswordField
            name="password"
            label="Password"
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
          label="Confirm password"
          value={values.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          autoComplete="new-password"
          placeholder="Type your password again"
          hint={
            values.confirmPassword && values.confirmPassword === values.password
              ? "Passwords match."
              : undefined
          }
          disabled={submitting}
        />

        <TermsCheckbox
          checked={values.termsAccepted}
          onChange={handleChange}
          error={errors.termsAccepted}
          disabled={submitting}
        />

        <SubmitButton loading={submitting} loadingText="Creating your account…">
          Create customer account
        </SubmitButton>
      </form>

      <p className="mt-6 flex items-start gap-2.5 text-xs leading-5 text-muted">
        <ShieldCheck size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-teal-dark" />
        <span>
          Your password is sent only to the authentication service and is never
          kept in this browser&apos;s storage.
        </span>
      </p>

      <p className="mt-7 border-t border-line pt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link
          href={AUTH_ROUTES.login}
          className="font-semibold text-navy underline decoration-teal/50 decoration-2 underline-offset-4 transition-colors hover:text-teal-dark"
        >
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
