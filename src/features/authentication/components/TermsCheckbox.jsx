"use client";

import Link from "next/link";
import { Check } from "lucide-react";

export default function TermsCheckbox({ id = "termsAccepted", checked, onChange, error, disabled = false }) {
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-ink">
        <span className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
          <input
            id={id}
            name={id}
            type="checkbox"
            checked={checked}
            onChange={onChange}
            disabled={disabled}
            aria-invalid={error ? "true" : undefined}
            aria-describedby={errorId}
            className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border border-navy/20 bg-white transition-colors checked:border-teal checked:bg-teal focus:outline-none focus-visible:ring-4 focus-visible:ring-teal/15 disabled:cursor-not-allowed disabled:opacity-60"
          />
          <Check
            size={13}
            strokeWidth={3}
            aria-hidden="true"
            className="pointer-events-none absolute text-white opacity-0 peer-checked:opacity-100"
          />
        </span>
        <span>
          I agree to Fixure&apos;s{" "}
          <Link
            href="/terms"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-navy underline decoration-navy/35 underline-offset-2 hover:text-teal-dark"
          >
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-navy underline decoration-navy/35 underline-offset-2 hover:text-teal-dark"
          >
            Privacy Policy
          </Link>
          .
        </span>
      </label>
      {error && (
        <p id={errorId} className="mt-1.5 text-[13px] font-medium leading-5 text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
