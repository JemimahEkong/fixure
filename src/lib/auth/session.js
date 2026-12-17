/**
 * Session helpers shared by the auth UI. Real sessions are HttpOnly cookies
 * owned by the backend; this module never reads or writes auth tokens.
 */
export function deriveSessionState(user) {
  if (!user) {
    return {
      isAuthenticated: false,
      isEmailVerified: false,
      isAccountActive: false,
      isArtisanVerified: false,
      role: null,
    };
  }

  return {
    isAuthenticated: true,
    isEmailVerified: Boolean(user.emailVerified),
    isAccountActive: user.accountStatus === "active",
    isArtisanVerified:
      user.role === "artisan" ? Boolean(user.artisanVerified) : false,
    role: user.role ?? null,
  };
}

export function hasRole(user, allowedRoles = []) {
  return Boolean(user?.role) && allowedRoles.includes(user.role);
}

export function canReceiveBookings(user) {
  return Boolean(
    user &&
      user.role === "artisan" &&
      user.accountStatus === "active" &&
      user.emailVerified &&
      user.artisanVerified,
  );
}
