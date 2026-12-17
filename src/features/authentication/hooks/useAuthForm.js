"use client";

import { useCallback, useRef, useState } from "react";
import { ApiError, ERROR_MESSAGES } from "@/services/api/error-handler";
import { countErrors, pickFirstError } from "../schemas/validators";

function normalizeFieldErrors(errors) {
  if (!errors || typeof errors !== "object" || Array.isArray(errors)) return {};
  return Object.entries(errors).reduce((result, [field, message]) => {
    if (Array.isArray(message)) result[field] = String(message[0] ?? "");
    else if (typeof message === "string" && message) result[field] = message;
    return result;
  }, {});
}

export function getFriendlyErrorMessage(error) {
  if (error instanceof ApiError) return error.message;
  if (error?.name === "AbortError") return ERROR_MESSAGES.TIMEOUT;
  return ERROR_MESSAGES.UNKNOWN_ERROR;
}

/**
 * Shared form controller: preserves values after failed submissions, prevents
 * duplicate submissions with a synchronous lock, maps server field errors and
 * moves focus to the first invalid control.
 */
export function useAuthForm({
  initialValues,
  validate,
  submit,
  onSuccess,
  onError,
}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const formRef = useRef(null);

  const focusField = useCallback((name) => {
    if (!name || typeof window === "undefined") return;
    window.requestAnimationFrame(() => {
      const field = formRef.current?.querySelector(`[name="${name}"]`);
      if (field && typeof field.focus === "function") field.focus();
    });
  }, []);

  const setValue = useCallback((name, value) => {
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => (previous[name] ? { ...previous, [name]: "" } : previous));
    setFormError(null);
  }, []);

  const handleChange = useCallback(
    (event) => {
      const { name, type, value, checked } = event.target;
      setValue(name, type === "checkbox" ? checked : value);
    },
    [setValue],
  );

  const handleSubmit = useCallback(
    async (event) => {
      event?.preventDefault?.();
      if (submittingRef.current) return;

      const clientErrors = validate(values) || {};
      if (countErrors(clientErrors) > 0) {
        setErrors(clientErrors);
        setFormError("Please fix the highlighted fields and try again.");
        focusField(pickFirstError(clientErrors));
        return;
      }

      submittingRef.current = true;
      setSubmitting(true);
      setFormError(null);
      setErrors({});

      try {
        const result = await submit(values);
        if (onSuccess) await onSuccess(result);
      } catch (error) {
        const serverFieldErrors = normalizeFieldErrors(error?.errors);
        if (Object.keys(serverFieldErrors).length > 0) {
          setErrors(serverFieldErrors);
          focusField(pickFirstError(serverFieldErrors));
        }
        setFormError(getFriendlyErrorMessage(error));
        if (onError) onError(error);
      } finally {
        submittingRef.current = false;
        setSubmitting(false);
      }
    },
    [focusField, onError, onSuccess, submit, validate, values],
  );

  return {
    values,
    errors,
    formError,
    setFormError,
    submitting,
    handleChange,
    handleSubmit,
    setValue,
    formRef,
  };
}
