import { describe, expect, it } from "vitest";
import {
  getPasswordRuleResults,
  getPasswordStrength,
  validateArtisanRegistration,
  validateConfirmPassword,
  validateCustomerRegistration,
  validateEmail,
  validateForgotPassword,
  validateLogin,
  validatePassword,
  validatePhone,
  validateResetPassword,
} from "@/features/authentication/schemas/validators";
import {
  getPostAuthPath,
  getSafeRedirectPath,
} from "@/features/authentication/utils/form-helpers";

const VALID_CUSTOMER = {
  firstName: "Tolu",
  lastName: "Adeyemi",
  email: "tolu@example.com",
  phone: "+234 801 234 5678",
  password: "GoodPass1",
  confirmPassword: "GoodPass1",
  termsAccepted: true,
};

const VALID_ARTISAN = {
  ...VALID_CUSTOMER,
  businessName: "",
  primaryServiceCategory: "Plumbing",
  serviceLocation: "Lagos, Nigeria",
};

describe("field validators", () => {
  it("validates email presence and format", () => {
    expect(validateEmail("")).toMatch(/required/i);
    expect(validateEmail("not-an-email")).toMatch(/valid email/i);
    expect(validateEmail("name@example")).toMatch(/valid email/i);
    expect(validateEmail("  name@example.com ")).toBe("");
  });

  it("accepts local and international phone formats without assuming a country", () => {
    const valid = [
      "+1 (555) 010-0100",
      "+234 801 234 5678",
      "+44 20 7946 0958",
      "020 7946 0958",
      "0803-123-4567",
    ];
    valid.forEach((phone) => expect(validatePhone(phone), phone).toBe(""));

    expect(validatePhone("")).toMatch(/required/i);
    expect(validatePhone("12345")).toMatch(/7 to 15 digits/i);
    expect(validatePhone("+1234567890123456")).toMatch(/7 to 15 digits/i);
    expect(validatePhone("0803-CALL-NOW")).toMatch(/digits only/i);
  });

  it("enforces password strength and confirmation matching", () => {
    expect(validatePassword("")).toMatch(/required/i);
    expect(validatePassword("Short1")).toMatch(/at least 8/i);
    expect(validatePassword("alllowercase1")).toMatch(/upper and lower/i);
    expect(validatePassword("NoNumbersHere")).toMatch(/number/i);
    expect(validatePassword("GoodPass1")).toBe("");

    expect(validateConfirmPassword("GoodPass1", "")).toMatch(/confirm/i);
    expect(validateConfirmPassword("GoodPass1", "Different1")).toMatch(/do not match/i);
    expect(validateConfirmPassword("GoodPass1", "GoodPass1")).toBe("");
  });

  it("reports password strength and rule results", () => {
    expect(getPasswordStrength("")).toMatchObject({ score: 0, label: "" });
    expect(getPasswordStrength("abc")).toMatchObject({ label: "Weak" });
    expect(getPasswordStrength("GoodPass1")).toMatchObject({ score: 3, label: "Good" });
    expect(getPasswordStrength("GoodPass1!longer")).toMatchObject({
      score: 4,
      label: "Strong",
    });
    expect(getPasswordRuleResults("GoodPass1").every((rule) => rule.passed)).toBe(true);
    expect(getPasswordRuleResults("short").some((rule) => !rule.passed)).toBe(true);
  });
});

describe("form schemas", () => {
  it("validates login with required fields and email format", () => {
    expect(validateLogin({ email: "", password: "" })).toMatchObject({
      email: expect.any(String),
      password: expect.any(String),
    });
    expect(validateLogin({ email: "bad", password: "x" })).toMatchObject({
      email: expect.any(String),
    });
    expect(validateLogin({ email: "a@b.co", password: "x" })).toEqual({});
  });

  it("validates a complete customer registration", () => {
    expect(validateCustomerRegistration(VALID_CUSTOMER)).toEqual({});
  });

  it("flags every missing customer field", () => {
    const errors = validateCustomerRegistration({});
    expect(Object.keys(errors).sort()).toEqual(
      [
        "confirmPassword",
        "email",
        "firstName",
        "lastName",
        "password",
        "phone",
        "termsAccepted",
      ].sort(),
    );
  });

  it("flags terms, mismatch, weak password and bad email on customer registration", () => {
    const errors = validateCustomerRegistration({
      ...VALID_CUSTOMER,
      email: "broken",
      password: "weak",
      confirmPassword: "different",
      termsAccepted: false,
    });
    expect(errors.email).toBeTruthy();
    expect(errors.password).toBeTruthy();
    expect(errors.confirmPassword).toMatch(/do not match/i);
    expect(errors.termsAccepted).toMatch(/agree/i);
  });

  it("validates artisan registration including category and location", () => {
    expect(validateArtisanRegistration(VALID_ARTISAN)).toEqual({});

    const missing = validateArtisanRegistration({});
    expect(missing.primaryServiceCategory).toBeTruthy();
    expect(missing.serviceLocation).toBeTruthy();
    expect(missing.businessName).toBeUndefined();

    const invalid = validateArtisanRegistration({
      ...VALID_ARTISAN,
      primaryServiceCategory: "Astrology",
      serviceLocation: "   ",
      businessName: "x".repeat(101),
    });
    expect(invalid.primaryServiceCategory).toMatch(/valid service category/i);
    expect(invalid.serviceLocation).toMatch(/required/i);
    expect(invalid.businessName).toMatch(/100 characters/i);
  });

  it("validates forgot-password and reset-password payloads", () => {
    expect(validateForgotPassword({ email: "" })).toHaveProperty("email");
    expect(validateForgotPassword({ email: "name@example.com" })).toEqual({});

    const missingToken = validateResetPassword({
      token: "",
      password: "GoodPass1",
      confirmPassword: "GoodPass1",
    });
    expect(missingToken.token).toMatch(/missing/i);

    const mismatch = validateResetPassword({
      token: "reset-token",
      password: "GoodPass1",
      confirmPassword: "GoodPass2",
    });
    expect(mismatch.confirmPassword).toMatch(/do not match/i);
    expect(
      validateResetPassword({
        token: "reset-token",
        password: "GoodPass1",
        confirmPassword: "GoodPass1",
      }),
    ).toEqual({});
  });
});

describe("redirect helpers", () => {
  it("only allows safe same-origin redirect targets", () => {
    expect(getSafeRedirectPath("/#services")).toBe("/#services");
    expect(getSafeRedirectPath("https://evil.example")).toBe("/");
    expect(getSafeRedirectPath("//evil.example")).toBe("/");
    expect(getSafeRedirectPath("/\\evil.example")).toBe("/");
    expect(getSafeRedirectPath("/login")).toBe("/");
    expect(getSafeRedirectPath(null, "/fallback")).toBe("/fallback");
  });

  it("uses the role landing path when no safe next path is supplied", () => {
    expect(getPostAuthPath({ role: "customer" }, null)).toBe("/customer");
    expect(getPostAuthPath({ role: "artisan" }, "https://evil.example")).toBe("/artisan");
    expect(getPostAuthPath({ role: "artisan" }, "/verify-email")).toBe("/verify-email");
  });
});
