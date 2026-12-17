import {
  PASSWORD_MIN_LENGTH,
  PASSWORD_RULES,
  PRIMARY_SERVICE_CATEGORIES,
} from "../constants/auth";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_ALLOWED = /^[+()\-.\s\d]+$/;
const NAME_MAX_LENGTH = 80;

function asString(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function validateRequired(value, label = "This field") {
  return asString(value) ? "" : `${label} is required.`;
}

export function validateName(value, label) {
  const name = asString(value);
  if (!name) return `${label} is required.`;
  if (name.length < 2) return `${label} must be at least 2 characters.`;
  if (name.length > NAME_MAX_LENGTH) {
    return `${label} must be ${NAME_MAX_LENGTH} characters or fewer.`;
  }
  return "";
}

export function validateEmail(value) {
  const email = asString(value);
  if (!email) return "Email address is required.";
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return "Enter a valid email address, like name@example.com.";
  }
  return "";
}

/**
 * Accepts local and international formats. We deliberately do not assume a
 * country or a specific national numbering plan.
 */
export function validatePhone(value) {
  const raw = asString(value);
  if (!raw) return "Phone number is required.";
  if (!PHONE_ALLOWED.test(raw)) {
    return "Use digits only, with optional spaces, brackets, dashes or a leading +.";
  }
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) {
    return "Enter a valid phone number with 7 to 15 digits, including your country code if needed.";
  }
  return "";
}

export function validatePassword(value) {
  const password = typeof value === "string" ? value : "";
  if (!password) return "Password is required.";
  const failedRule = PASSWORD_RULES.find((rule) => !rule.test(password));
  if (failedRule) {
    if (failedRule.id === "length") {
      return `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`;
    }
    if (failedRule.id === "case") {
      return "Password must include both upper and lower case letters.";
    }
    return "Password must include at least one number.";
  }
  if (password.length > 128) return "Password must be 128 characters or fewer.";
  return "";
}

export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) return "Please confirm your password.";
  if (password !== confirmPassword) return "Passwords do not match.";
  return "";
}

export function validateTerms(accepted) {
  return accepted === true
    ? ""
    : "Please agree to the Terms of Service and Privacy Policy to continue.";
}

export function getPasswordRuleResults(value) {
  const password = typeof value === "string" ? value : "";
  return PASSWORD_RULES.map((rule) => ({
    id: rule.id,
    label: rule.label,
    passed: rule.test(password),
  }));
}

/** Returns a 0–4 score used only for the visual guidance meter. */
export function getPasswordStrength(value) {
  const password = typeof value === "string" ? value : "";
  if (!password) {
    return { score: 0, label: "", tone: "empty" };
  }

  let score = 0;
  if (password.length >= PASSWORD_MIN_LENGTH) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (password.length >= 12 || /[^A-Za-z0-9]/.test(password)) score += 1;

  if (PASSWORD_RULES.some((rule) => !rule.test(password))) {
    score = Math.min(score, 2);
  }

  if (score <= 1) return { score: Math.max(score, 1), label: "Weak", tone: "weak" };
  if (score === 2) return { score, label: "Fair", tone: "fair" };
  if (score === 3) return { score, label: "Good", tone: "good" };
  return { score: 4, label: "Strong", tone: "strong" };
}

function hasErrors(errors) {
  return Object.values(errors).some(Boolean);
}

export function validateLogin(values = {}) {
  const errors = {};
  const emailError = validateEmail(values.email);
  if (emailError) errors.email = emailError;
  if (!values.password) errors.password = "Password is required.";
  return errors;
}

export function validateCustomerRegistration(values = {}) {
  const errors = {};
  const firstName = validateName(values.firstName, "First name");
  const lastName = validateName(values.lastName, "Last name");
  const email = validateEmail(values.email);
  const phone = validatePhone(values.phone);
  const password = validatePassword(values.password);
  const confirmPassword = validateConfirmPassword(values.password, values.confirmPassword);
  const terms = validateTerms(values.termsAccepted);

  if (firstName) errors.firstName = firstName;
  if (lastName) errors.lastName = lastName;
  if (email) errors.email = email;
  if (phone) errors.phone = phone;
  if (password) errors.password = password;
  if (confirmPassword) errors.confirmPassword = confirmPassword;
  if (terms) errors.termsAccepted = terms;
  return errors;
}

export function validateArtisanRegistration(values = {}) {
  const errors = validateCustomerRegistration(values);

  if (values.businessName && asString(values.businessName).length > 100) {
    errors.businessName = "Business or professional name must be 100 characters or fewer.";
  }
  if (!asString(values.primaryServiceCategory)) {
    errors.primaryServiceCategory = "Choose your primary service category.";
  } else if (!PRIMARY_SERVICE_CATEGORIES.includes(values.primaryServiceCategory)) {
    errors.primaryServiceCategory = "Choose a valid service category.";
  }
  if (!asString(values.serviceLocation)) {
    errors.serviceLocation = "Service location is required.";
  } else if (asString(values.serviceLocation).length > 120) {
    errors.serviceLocation = "Service location must be 120 characters or fewer.";
  }
  return errors;
}

export function validateForgotPassword(values = {}) {
  const errors = {};
  const emailError = validateEmail(values.email);
  if (emailError) errors.email = emailError;
  return errors;
}

export function validateResetPassword(values = {}) {
  const errors = {};
  if (!values.token) {
    errors.token = "This reset link is missing its secure token.";
  }
  const passwordError = validatePassword(values.password);
  if (passwordError) errors.password = passwordError;
  const confirmError = validateConfirmPassword(values.password, values.confirmPassword);
  if (confirmError) errors.confirmPassword = confirmError;
  return errors;
}

export function countErrors(errors) {
  return Object.values(errors).filter(Boolean).length;
}

export function pickFirstError(errors) {
  return Object.keys(errors).find((key) => errors[key]) ?? null;
}

export { hasErrors };
