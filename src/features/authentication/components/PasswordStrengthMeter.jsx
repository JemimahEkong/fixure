import { Check, Circle } from "lucide-react";
import { getPasswordRuleResults, getPasswordStrength } from "../schemas/validators";

const TONES = {
  weak: { bar: "bg-danger", text: "text-danger" },
  fair: { bar: "bg-orange", text: "text-orange-dark" },
  good: { bar: "bg-teal", text: "text-teal-dark" },
  strong: { bar: "bg-teal-dark", text: "text-teal-dark" },
  empty: { bar: "bg-line", text: "text-muted" },
};

/**
 * Visual strength guidance. The backend must still enforce its own password
 * policy; this meter is guidance, not a security control.
 */
export default function PasswordStrengthMeter({ value, showRules = true }) {
  const strength = getPasswordStrength(value);
  const rules = getPasswordRuleResults(value);
  const tone = TONES[strength.tone] || TONES.empty;

  if (!value) {
    return showRules ? (
      <ul className="mt-2.5 grid gap-x-4 gap-y-1 text-xs leading-5 text-muted sm:grid-cols-2">
        {rules.map((rule) => (
          <li key={rule.id} className="flex items-center gap-1.5">
            <Circle size={11} aria-hidden="true" className="shrink-0 text-muted/55" />
            {rule.label}
          </li>
        ))}
      </ul>
    ) : null;
  }

  return (
    <div className="mt-2.5">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 gap-1.5" aria-hidden="true">
          {[1, 2, 3, 4].map((step) => (
            <span
              key={step}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                step <= strength.score ? tone.bar : "bg-line"
              }`}
            />
          ))}
        </div>
        <p className={`w-24 text-right text-xs font-semibold ${tone.text}`} aria-live="polite">
          {strength.label} password
        </p>
      </div>

      {showRules && (
        <ul className="mt-2.5 grid gap-x-4 gap-y-1 text-xs leading-5 sm:grid-cols-2">
          {rules.map((rule) => (
            <li
              key={rule.id}
              className={`flex items-center gap-1.5 ${rule.passed ? "text-teal-dark" : "text-muted"}`}
            >
              {rule.passed ? (
                <Check size={12} aria-hidden="true" className="shrink-0" />
              ) : (
                <Circle size={11} aria-hidden="true" className="shrink-0 text-muted/55" />
              )}
              <span>{rule.label}</span>
              <span className="sr-only">{rule.passed ? " — met" : " — not met yet"}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
