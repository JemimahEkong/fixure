"use client";

import { MapPin, ChevronDown } from "lucide-react";
import { SAMPLE_LOCATIONS } from "@/features/marketplace/constants/categories";

/**
 * Reusable location selector – a controlled or uncontrolled text input
 * with a dropdown of popular sample locations.
 *
 * Props:
 *   value     – current value (controlled)
 *   onChange  – (value) => void
 *   placeholder – default "City or postcode"
 *   className   – extra classes for the wrapper
 */
export default function LocationSelector({
  value = "",
  onChange,
  placeholder = "City or postcode",
  className = "",
  ...props
}) {
  const handleSelect = (loc) => {
    onChange?.(loc);
  };

  return (
    <div className={`relative ${className}`}>
      <div className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2.5 focus-within:border-teal">
        <MapPin size={16} className="shrink-0 text-teal" aria-hidden="true" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          autoComplete="address-level2"
          className="flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted/70"
          {...props}
        />
      </div>
      {value === "" && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {SAMPLE_LOCATIONS.slice(0, 4).map((loc) => (
            <button
              key={loc}
              type="button"
              onClick={() => handleSelect(loc)}
              className="rounded-full border border-line bg-white px-2.5 py-1 text-[11px] font-medium text-muted transition-colors hover:border-teal/40 hover:text-navy"
            >
              {loc}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}