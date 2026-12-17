import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";

const VARIANTS = {
  error: {
    Icon: CircleAlert,
    wrap: "border-danger/25 bg-danger-soft text-[#7D2E1F]",
    icon: "text-danger",
    title: "text-[#7D2E1F]",
  },
  success: {
    Icon: CircleCheck,
    wrap: "border-teal/25 bg-teal-soft text-navy",
    icon: "text-teal-dark",
    title: "text-navy",
  },
  info: {
    Icon: Info,
    wrap: "border-navy/10 bg-white text-ink",
    icon: "text-teal-dark",
    title: "text-navy",
  },
  warning: {
    Icon: TriangleAlert,
    wrap: "border-orange/30 bg-orange/[0.09] text-ink",
    icon: "text-orange-dark",
    title: "text-navy",
  },
};

export default function Alert({
  variant = "error",
  title,
  children,
  action = null,
  className = "",
}) {
  const style = VARIANTS[variant] || VARIANTS.info;
  const { Icon } = style;
  const isError = variant === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      aria-live={isError ? "assertive" : "polite"}
      className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm leading-6 ${style.wrap} ${className}`}
    >
      <Icon size={18} className={`mt-0.5 shrink-0 ${style.icon}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className={`font-semibold ${style.title}`}>{title}</p>}
        {children && <div className={title ? "mt-0.5" : ""}>{children}</div>}
        {action && <div className="mt-2.5">{action}</div>}
      </div>
    </div>
  );
}
