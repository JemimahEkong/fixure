import { ArrowRight, LoaderCircle } from "lucide-react";

export default function SubmitButton({
  children,
  loading = false,
  loadingText = "Please wait…",
  disabled = false,
  variant = "primary",
  icon: Icon = ArrowRight,
  className = "",
  type = "submit",
  ...props
}) {
  const base =
    "inline-flex h-12 w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition-all active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100";
  const styles =
    variant === "orange"
      ? "bg-orange text-white shadow-sm hover:bg-orange-dark"
      : variant === "outline"
        ? "border border-navy/15 bg-white text-navy hover:border-teal/40 hover:bg-teal-soft/50"
        : "bg-navy text-ivory shadow-sm hover:bg-navy-light";

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading ? "true" : undefined}
      className={`${base} ${styles} ${className}`}
      {...props}
    >
      {loading ? (
        <>
          <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
          <span>{loadingText}</span>
        </>
      ) : (
        <>
          <span>{children}</span>
          {Icon && <Icon size={17} aria-hidden="true" />}
        </>
      )}
    </button>
  );
}
