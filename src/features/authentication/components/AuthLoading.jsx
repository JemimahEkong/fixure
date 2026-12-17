import { LoaderCircle } from "lucide-react";

export default function AuthLoading({ label = "Preparing your secure form…" }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-teal-soft text-teal-dark">
        <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
      </span>
      <p className="text-sm font-medium text-muted">{label}</p>
    </div>
  );
}
