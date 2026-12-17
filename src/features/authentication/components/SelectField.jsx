import { ChevronDown } from "lucide-react";
import { INPUT_CLASSES, INPUT_ERROR, INPUT_OK } from "./FormField";

export default function SelectField({
  id,
  name,
  label,
  value,
  onChange,
  onBlur,
  error,
  hint,
  placeholder = "Select an option",
  options = [],
  disabled = false,
  required = true,
  className = "",
}) {
  const fieldId = id || name;
  const hintId = hint ? `${fieldId}-hint` : null;
  const errorId = error ? `${fieldId}-error` : null;
  const describedBy = [errorId, !error ? hintId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div className={className}>
      <label htmlFor={fieldId} className="mb-1.5 block text-sm font-semibold text-navy">
        {label}
      </label>
      <div className="relative">
        <select
          id={fieldId}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          required={required}
          disabled={disabled}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={describedBy}
          className={`${INPUT_CLASSES} appearance-none pl-4 pr-11 ${
            value ? "text-ink" : "text-muted/70"
          } ${error ? INPUT_ERROR : INPUT_OK}`}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => {
            const optionValue = typeof option === "string" ? option : option.value;
            const optionLabel = typeof option === "string" ? option : option.label;
            return (
              <option key={optionValue} value={optionValue} className="text-ink">
                {optionLabel}
              </option>
            );
          })}
        </select>
        <ChevronDown
          size={18}
          aria-hidden="true"
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted/80"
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
