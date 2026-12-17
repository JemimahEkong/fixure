import { describe, expect, it } from "vitest";
import {
  getPrimaryNavigation,
  getRoleLabel,
  getRoleLandingPath,
} from "@/features/authentication/constants/navigation";
import {
  canReceiveBookings,
  deriveSessionState,
  hasRole,
} from "@/lib/auth/session";
import { getInitials, getDisplayName } from "@/features/authentication/utils/form-helpers";

const CUSTOMER = {
  id: "u1",
  firstName: "Tolu",
  lastName: "Adeyemi",
  email: "tolu@example.com",
  role: "customer",
  emailVerified: true,
  accountStatus: "active",
  artisanVerified: false,
};

const VERIFIED_ARTISAN = {
  ...CUSTOMER,
  id: "u2",
  firstName: "Daniel",
  lastName: "Okafor",
  email: "daniel@example.com",
  role: "artisan",
  artisanVerified: true,
};

const PENDING_ARTISAN = { ...VERIFIED_ARTISAN, id: "u3", artisanVerified: false };

describe("role-aware navigation configuration", () => {
  it("gives guests the marketing navigation", () => {
    const labels = getPrimaryNavigation(null).map((link) => link.label);
    expect(labels).toEqual(["Home", "Explore Services", "Find Artisans", "How It Works"]);
  });

  it("gives customers and artisans role-specific destinations", () => {
    const customerLabels = getPrimaryNavigation(CUSTOMER).map((link) => link.label);
    const artisanLinks = getPrimaryNavigation(VERIFIED_ARTISAN);

    expect(customerLabels).toContain("Find Artisans");
    expect(artisanLinks.map((link) => link.label)).toEqual([
      "Home",
      "How Fixure Works",
      "Trust & Safety",
      "Explore Services",
    ]);
    expect(artisanLinks.every((link) => link.href.startsWith("/#"))).toBe(true);
  });

  it("labels roles and provides a landing path for each known role", () => {
    expect(getRoleLabel("customer")).toBe("Customer");
    expect(getRoleLabel("artisan")).toBe("Artisan");
    expect(getRoleLabel("admin")).toBe("Administrator");
    expect(getRoleLabel("unknown")).toBe("Member");
    expect(getRoleLandingPath("customer")).toBe("/customer");
    expect(getRoleLandingPath("artisan")).toBe("/artisan");
    expect(getRoleLandingPath(undefined)).toBe("/");
  });
});

describe("session state helpers", () => {
  it("derives a signed-out state from no user", () => {
    expect(deriveSessionState(null)).toEqual({
      isAuthenticated: false,
      isEmailVerified: false,
      isAccountActive: false,
      isArtisanVerified: false,
      role: null,
    });
  });

  it("derives role and verification flags for a customer", () => {
    expect(deriveSessionState(CUSTOMER)).toEqual({
      isAuthenticated: true,
      isEmailVerified: true,
      isAccountActive: true,
      isArtisanVerified: false,
      role: "customer",
    });
    expect(canReceiveBookings(CUSTOMER)).toBe(false);
    expect(hasRole(CUSTOMER, ["customer"])).toBe(true);
    expect(hasRole(CUSTOMER, ["artisan", "admin"])).toBe(false);
  });

  it("only allows bookings for active, verified, artisan-verified artisans", () => {
    expect(deriveSessionState(VERIFIED_ARTISAN).isArtisanVerified).toBe(true);
    expect(canReceiveBookings(VERIFIED_ARTISAN)).toBe(true);
    expect(canReceiveBookings(PENDING_ARTISAN)).toBe(false);
    expect(canReceiveBookings({ ...VERIFIED_ARTISAN, emailVerified: false })).toBe(false);
    expect(canReceiveBookings({ ...VERIFIED_ARTISAN, accountStatus: "suspended" })).toBe(false);
    expect(deriveSessionState(PENDING_ARTISAN).isArtisanVerified).toBe(false);
  });
});

describe("display helpers", () => {
  it("builds initials and display names with sensible fallbacks", () => {
    expect(getInitials(CUSTOMER)).toBe("TA");
    expect(getInitials({ email: "only@example.com" })).toBe("O");
    expect(getInitials(null)).toBe("");
    expect(getDisplayName(CUSTOMER)).toBe("Tolu Adeyemi");
    expect(getDisplayName({ email: "only@example.com" })).toBe("only@example.com");
    expect(getDisplayName(null)).toBe("");
  });
});
