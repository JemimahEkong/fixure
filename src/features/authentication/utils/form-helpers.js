import { AUTH_ROUTES, USER_ROLES } from "../constants/auth";
import { getRoleLandingPath } from "../constants/navigation";

export function getInitials(user) {
  if (!user) return "";
  const first = (user.firstName ?? "").trim();
  const last = (user.lastName ?? "").trim();
  if (first || last) return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
  return (user.email ?? "?").charAt(0).toUpperCase();
}

export function getDisplayName(user) {
  if (!user) return "";
  const fullName = `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim();
  return fullName || user.email || "Fixure member";
}

/**
 * Only allow same-origin relative paths as post-auth redirects. This prevents
 * open redirects through a tampered `next` query parameter.
 */
export function getSafeRedirectPath(value, fallback = "/") {
  if (typeof value !== "string") return fallback;
  const candidate = value.trim();
  if (!candidate.startsWith("/")) return fallback;
  if (candidate.startsWith("//") || candidate.includes("\\")) return fallback;
  if (candidate.startsWith("/login") || candidate.startsWith("/register")) return fallback;
  return candidate;
}

export function getPostAuthPath(user, next) {
  const roleFallback = getRoleLandingPath(user?.role);
  return getSafeRedirectPath(next, roleFallback);
}

export function buildAuthUrl(path, params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  });
  const query = search.toString();
  return query ? `${path}?${query}` : path;
}

export function getRoleAccent(role) {
  switch (role) {
    case USER_ROLES.ARTISAN:
      return "bg-orange/15 text-orange-dark";
    case USER_ROLES.ADMIN:
      return "bg-navy/10 text-navy";
    default:
      return "bg-teal-soft text-teal-dark";
  }
}

export { AUTH_ROUTES };
