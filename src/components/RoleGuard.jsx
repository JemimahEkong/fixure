"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { getRoleLandingPath } from "@/features/authentication/constants/navigation";
import { USER_ROLES } from "@/features/authentication/constants/auth";

/**
 * RoleGuard – wraps page content and redirects unauthorised users.
 *
 * Usage:
 *   <RoleGuard allowedRoles={["admin"]}>{children}</RoleGuard>
 *
 * If the user is not authenticated, they are sent to /login.
 * If they are authenticated but not in allowedRoles, they are sent
 * to their role landing path (e.g. /customer, /artisan, /admin).
 *
 * Shows a loading spinner while auth state resolves.
 */
export default function RoleGuard({ allowedRoles = [], children }) {
  const { user, status, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
      router.replace(getRoleLandingPath(user.role));
    }
  }, [user, isLoading, allowedRoles, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-teal border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return null;
  }

  return <>{children}</>;
}