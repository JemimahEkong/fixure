import { ShieldCheck } from "lucide-react";

export default function VerificationBadge({ className = "" }) {
  return (
    <span
      title="Identity and skills verified by Fixure"
      className={`inline-flex items-center gap-1 rounded-full bg-teal-soft px-2 py-0.5 text-[11px] font-semibold text-teal-dark ring-1 ring-inset ring-teal/15 ${className}`}
    >
      <ShieldCheck size={12} strokeWidth={2.5} aria-hidden="true" />
      Verified
    </span>
  );
}
