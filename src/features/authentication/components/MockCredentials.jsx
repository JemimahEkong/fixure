import { FlaskConical } from "lucide-react";
import { isMockAuth } from "../services/auth-service";
import { MOCK_DEMO_ACCOUNTS, MOCK_DEMO_PASSWORD } from "../constants/mock-accounts";

export default function MockCredentials() {
  if (!isMockAuth) return null;

  return (
    <details className="group mt-6 rounded-2xl border border-line bg-white/70 px-4 py-3 open:bg-white">
      <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-navy [&::-webkit-details-marker]:hidden">
        <FlaskConical size={16} className="text-orange-dark" aria-hidden="true" />
        Preview test accounts
        <span className="ml-auto text-xs font-medium text-muted group-open:hidden">
          Show
        </span>
        <span className="ml-auto hidden text-xs font-medium text-muted group-open:inline">
          Hide
        </span>
      </summary>

      <div className="mt-3 border-t border-line pt-3">
        <p className="text-xs leading-5 text-muted">
          Mock accounts only. Every preview account uses the password{" "}
          <code className="rounded-md bg-ivory px-1.5 py-0.5 font-mono text-[11px] font-semibold text-navy">
            {MOCK_DEMO_PASSWORD}
          </code>
        </p>
        <ul className="mt-3 space-y-2.5">
          {MOCK_DEMO_ACCOUNTS.map((account) => (
            <li key={account.email} className="text-xs leading-5">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
                <code className="font-mono text-[11.5px] font-semibold text-navy">
                  {account.email}
                </code>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] ${
                    account.canSignIn
                      ? "bg-teal-soft text-teal-dark"
                      : "bg-orange/10 text-orange-dark"
                  }`}
                >
                  {account.label}
                </span>
              </div>
              <p className="text-muted">{account.state}</p>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
