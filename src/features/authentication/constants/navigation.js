import { USER_ROLES } from "./auth";

export const ROLE_LABELS = Object.freeze({
  [USER_ROLES.CUSTOMER]: "Customer",
  [USER_ROLES.ARTISAN]: "Artisan",
  [USER_ROLES.ADMIN]: "Administrator",
});

// Dashboards are intentionally not part of this milestone. When they are
// introduced, update these destinations and role-aware navigation follows.
export const ROLE_LANDING_PATHS = Object.freeze({
  [USER_ROLES.CUSTOMER]: "/customer",
  [USER_ROLES.ARTISAN]: "/artisan",
  [USER_ROLES.ADMIN]: "/admin",
});

const GUEST_NAVIGATION = Object.freeze([
  { label: "Home", href: "/#top" },
  { label: "Explore Services", href: "/#services" },
  { label: "Find Artisans", href: "/#artisans" },
  { label: "How It Works", href: "/#how-it-works" },
]);

const CUSTOMER_NAVIGATION = Object.freeze([
  { label: "Home", href: "/#top" },
  { label: "Explore Services", href: "/#services" },
  { label: "Find Artisans", href: "/#artisans" },
  { label: "How It Works", href: "/#how-it-works" },
]);

const ARTISAN_NAVIGATION = Object.freeze([
  { label: "Home", href: "/#top" },
  { label: "How Fixure Works", href: "/#how-it-works" },
  { label: "Trust & Safety", href: "/#trust" },
  { label: "Explore Services", href: "/#services" },
]);

const ADMIN_NAVIGATION = Object.freeze([
  { label: "Home", href: "/#top" },
  { label: "How Fixure Works", href: "/#how-it-works" },
  { label: "Manage Artisans", href: "/admin/artisans" },
  { label: "Manage Bookings", href: "/admin/bookings" },
  { label: "Manage Users", href: "/admin/users" },
]);

export function getPrimaryNavigation(user) {
  switch (user?.role) {
    case USER_ROLES.CUSTOMER:
      return CUSTOMER_NAVIGATION;
    case USER_ROLES.ARTISAN:
      return ARTISAN_NAVIGATION;
    case USER_ROLES.ADMIN:
      return ADMIN_NAVIGATION;
    default:
      return GUEST_NAVIGATION;
  }
}

export function getRoleLabel(role) {
  return ROLE_LABELS[role] ?? "Member";
}

export function getRoleLandingPath(role) {
  return ROLE_LANDING_PATHS[role] ?? "/";
}
export function isRolePubliclyRegistrable(role) {
  // Only customers can register publicly; artisans and admins must be
  // created by existing verified accounts or admin.
  return role === USER_ROLES.CUSTOMER;
}
