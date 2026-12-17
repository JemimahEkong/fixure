"use client";

import { useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, Mail, MapPin, Phone } from "lucide-react";
import AuthShell from "./AuthShell";
import AuthModeNotice from "./AuthModeNotice";
import Alert from "./Alert";
import FormField from "./FormField";
import PasswordField from "./PasswordField";
import PasswordStrengthMeter from "./PasswordStrengthMeter";
import SelectField from "./SelectField";
import SubmitButton from "./SubmitButton";
import TermsCheckbox from "./TermsCheckbox";
import { useAuth } from "@/hooks/useAuth";
import { useAuthForm } from "../hooks/useAuthForm";
import { validateArtisanRegistration } from "../schemas/validators";
import {
  AUTH_ROUTES,
  PRIMARY_SERVICE_CATEGORIES,
} from "../constants/auth";
import { buildAuthUrl } from "../utils/form-helpers";

const INITIAL_VALUES = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  businessName: "",
  primaryServiceCategory: "",
  serviceLocation: "",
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

export default function ArtisanRegistrationForm() {
  const router = useRouter();
  const { registerArtisan } = useAuth();

  const submit = useCallback(
    (values) =>
      registerArtisan({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim().toLowerCase(),
        phone: values.phone.trim(),
        password: values.password,
        confirmPassword: values.confirmPassword,
        businessName: values.businessName.trim() || null,
        primaryServiceCategory: values.primaryServiceCategory,
        serviceLocation: values.serviceLocation.trim(),
        termsAccepted: values.termsAccepted,
      }),
    [registerArtisan],
  );

  const handleSuccess = useCallback(
    (result) => {
      router.push(
        buildAuthUrl(AUTH_ROUTES.verifyEmail, {
          email: result.user?.email || "",
          role: "artisan",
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
    validate: validateArtisanRegistration,
    submit,
    onSuccess: handleSuccess,
  });

  return (
    <AuthShell
      wide
      eyebrow="Artisan account"
      title="Turn your craft into steady work."
      description="Create your artisan account to showcase your skills, connect with customers and grow your service business."
      asideNote="Built for skilled trades — from first profile to a trusted reputation."
    >
      <AuthModeNotice />

      <div className="mt-4">
        <Alert variant="warning" title="Registration is only the first step">
          Creating an artisan account does <span className="font-semibold">not</span> verify
          your profile or make you eligible for bookings. After verifying your
          email, you&apos;ll complete your professional profile and go through
          Fixure&apos;s verification review.
        </Alert>
      </div>

      <form
        ref={formRef}
        noValidate
        onSubmit={handleSubmit}
        aria-label="Artisan registration"
        className="mt-6 space-y-5"
      >
        {formError && (
          <Alert variant="error" title="We couldn't create your artisan account">
            {formError}
          </Alert>
        )}

        <fieldset className="space-y-5" disabled={submitting}>
          <legend className="mb-4 flex w-full items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            <span>About you</span>
            <span className="h-px flex-1 bg-line" aria-hidden="true" />
          </legend>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              name="firstName"
              label="First name"
              value={values.firstName}
              onChange={handleChange}
              error={errors.firstName}
              autoComplete="given-name"
              placeholder="e.g. Daniel"
              disabled={submitting}
            />
            <FormField
              name="lastName"
              label="Last name"
              value={values.lastName}
              onChange={handleChange}
              error={errors.lastName}
              autoComplete="family-name"
              placeholder="e.g. Okafor"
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
            hint="Any country format is welcome. Include your country code if needed."
            disabled={submitting}
          />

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
        </fieldset>

        <fieldset className="space-y-5" disabled={submitting}>
          <legend className="mb-4 flex w-full items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            <span>Your professional profile</span>
            <span className="h-px flex-1 bg-line" aria-hidden="true" />
          </legend>

          <FormField
            name="businessName"
            label="Business or professional name"
            optional
            required={false}
            value={values.businessName}
            onChange={handleChange}
            error={errors.businessName}
            autoComplete="organization"
            placeholder="e.g. Okafor Electrical"
            icon={Building2}
            disabled={submitting}
          />

          <SelectField
            name="primaryServiceCategory"
            label="Primary service category"
            value={values.primaryServiceCategory}
            onChange={handleChange}
            error={errors.primaryServiceCategory}
            options={PRIMARY_SERVICE_CATEGORIES}
            placeholder="Choose the work you do most"
            hint="You can add more services when you complete your profile later."
            disabled={submitting}
          />

          <FormField
            name="serviceLocation"
            label="Service location"
            value={values.serviceLocation}
            onChange={handleChange}
            error={errors.serviceLocation}
            autoComplete="address-level2"
            placeholder="City, region or area you cover"
            icon={MapPin}
            hint="Tell customers where you're available to work."
            disabled={submitting}
          />
        </fieldset>

        <fieldset disabled={submitting}>
          <legend className="sr-only">Agreement</legend>
          <TermsCheckbox
            checked={values.termsAccepted}
            onChange={handleChange}
            error={errors.termsAccepted}
            disabled={submitting}
          />
        </fieldset>

        <SubmitButton loading={submitting} loadingText="Creating your artisan account…" variant="orange">
          Create artisan account
        </SubmitButton>
      </form>

      <div className="mt-6 rounded-2xl border border-line bg-white/70 px-4 py-3.5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
          What happens next
        </p>
        <ol className="mt-2.5 space-y-1.5 text-[13px] leading-6 text-ink">
          <li>
            <span className="mr-1.5 font-semibold text-teal-dark">1.</span> Verify
            your email address.
          </li>
          <li>
            <span className="mr-1.5 font-semibold text-teal-dark">2.</span> Complete
            your professional profile and verification submission.
          </li>
          <li>
            <span className="mr-1.5 font-semibold text-teal-dark">3.</span> Once
            approved, become eligible for customer bookings.
          </li>
        </ol>
        <p className="mt-2.5 text-xs leading-5 text-muted">
          Profile completion and verification are not part of this preview
          milestone.
        </p>
      </div>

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
