export const INPUT_CLASSES =
  "h-12 w-full rounded-2xl border-2 bg-white text-[15px] text-ink placeholder:text-muted/55 transition-colors focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:bg-ivory disabled:text-muted";

export const INPUT_OK = "border-navy/15 hover:border-navy/30 focus:border-teal focus:ring-teal/10";
export const INPUT_ERROR = "border-danger/50 focus:border-danger focus:ring-danger/10";

export default function FormField({
  id,
  name,
  label,
  type = "text",
  value,
  onChange,
  onBlur,
  error,
  hint,
  autoComplete,
  placeholder,
  required = true,
  optional = false,
  disabled = false,
  autoCapitalize,
  autoFocus = false,
  inputMode,
  maxLength,
  min,
  icon: Icon,
  className = "",
}) {
  const fieldId = id || name;
  const hintId = hint ? `${fieldId}-hint` : null;
  const errorId = error ? `${fieldId}-error` : null;
  const describedBy = [errorId, !error ? hintId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div className={className}>
      <label
        htmlFor={fieldId}
        className="mb-1.5 flex items-center justify-between gap-3 text-sm font-semibold text-navy"
      >
        <span>
          {label}
          {optional && (
            <span className="ml-1.5 font-normal text-muted">(optional)</span>
          )}
        </span>
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted/80"
          />
        )}
        <input
          id={fieldId}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          autoComplete={autoComplete}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          autoCapitalize={autoCapitalize}
          autoFocus={autoFocus}
          inputMode={inputMode}
          maxLength={maxLength}
          min={min}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={describedBy}
          className={`${INPUT_CLASSES} ${Icon ? "pl-11" : "pl-4"} pr-4 ${
            error ? INPUT_ERROR : INPUT_OK
          }`}
        />
      </div>

      {error ? (
        <p id={`${fieldId}-error`} className="mt-1.5 text-[13px] font-medium leading-5 text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${fieldId}-hint`} className="mt-1.5 text-[13px] leading-5 text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
