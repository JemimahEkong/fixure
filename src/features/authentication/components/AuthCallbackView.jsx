import Link from "next/link";
import { ArrowLeft, ArrowRight, Link2 } from "lucide-react";
import AuthShell from "./AuthShell";
import Alert from "./Alert";
import { AUTH_ROUTES } from "../constants/auth";

export default function AuthCallbackView() {
  return (
    <AuthShell
      eyebrow="Authentication callback"
      title="This is where an external sign-in would return you."
      description="The /auth/callback route is reserved for a future supported identity provider. No provider is connected in this milestone, so there is nothing to exchange here yet."
    >
      <Alert variant="info" title="Route reserved — no provider integration yet">
        When a provider is approved, its callback will be handled here and the
        backend will remain responsible for validating the response and
        creating the secure session cookie. This page does not accept or
        process tokens.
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
          href={AUTH_ROUTES.register}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-teal-dark transition-colors hover:bg-teal-soft/60"
        >
          <Link2 size={15} aria-hidden="true" />
          Create a Fixure account
        </Link>
        <Link
          href="/"
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-muted transition-colors hover:bg-navy/5 hover:text-navy"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Back to home
        </Link>
      </div>
    </AuthShell>
  );
}
