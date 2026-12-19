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
    "inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-navy px-6 text-sm font-bold transition-all active:translate-x-[2px] active:translate-y-[2px] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:translate-x-0 disabled:active:translate-y-0";
  const styles =
    variant === "orange"
      ? "bg-orange text-navy shadow-brutal-sm hover:bg-orange-dark hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brutal"
      : variant === "outline"
        ? "bg-white text-navy hover:bg-ivory"
        : "bg-navy text-ivory shadow-brutal-sm hover:bg-navy-light hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brutal";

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
