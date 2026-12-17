import { FlaskConical } from "lucide-react";
import { isMockAuth } from "../services/auth-service";

export default function AuthModeNotice({ compact = false }) {
  if (!isMockAuth) return null;

  return (
    <div
      className={`flex items-start gap-3 rounded-2xl border border-orange/25 bg-orange/[0.08] text-ink ${
        compact ? "px-3.5 py-3 text-xs leading-5" : "px-4 py-3.5 text-[13px] leading-6"
      }`}
    >
      <FlaskConical
        size={compact ? 15 : 17}
        className="mt-0.5 shrink-0 text-orange-dark"
        aria-hidden="true"
      />
      <p>
        <span className="font-semibold text-navy">Developer preview: mock auth is on.</span>{" "}
        Accounts and sessions are simulated in this browser only. No real emails
        are sent and no real account is created.
      </p>
    </div>
  );
}
