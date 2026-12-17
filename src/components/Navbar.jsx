"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  LogOut,
  Menu,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import FixureLogo from "./Logo";
import { useAuth } from "@/hooks/useAuth";
import {
  getPrimaryNavigation,
  getRoleLabel,
} from "@/features/authentication/constants/navigation";
import { AUTH_ROUTES } from "@/features/authentication/constants/auth";
import {
  getDisplayName,
  getInitials,
} from "@/features/authentication/utils/form-helpers";

function getAccountStatusLabel(user) {
  if (!user) return "";
  if (user.role === "artisan") {
    return user.artisanVerified ? "Verified artisan" : "Verification pending";
  }
  if (user.role === "admin") return "Administrator account";
  return "Customer account";
}

function getRoleLinks(role) {
  if (role === "artisan") {
    return [
      { label: "Dashboard", href: "/artisan" },
      { label: "How Fixure works", href: "/#how-it-works" },
      { label: "Trust & safety", href: "/#trust" },
      { label: "Explore services", href: "/#services" },
    ];
  }
  if (role === "admin") {
    return [
      { label: "Dashboard", href: "/admin" },
      { label: "How Fixure works", href: "/#how-it-works" },
    ];
  }
  return [
    { label: "Dashboard", href: "/customer" },
    { label: "Explore services", href: "/#services" },
    { label: "Find artisans", href: "/#artisans" },
    { label: "How it works", href: "/#how-it-works" },
  ];
}

export default function Navbar() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [notice, setNotice] = useState(null);
  const timerRef = useRef(null);
  const accountRef = useRef(null);

  const navLinks = getPrimaryNavigation(user);
  const roleLinks = getRoleLinks(user?.role);
  const firstName = user?.firstName?.trim() || "Account";
  const initials = getInitials(user);
  const roleLabel = getRoleLabel(user?.role);
  const accountStatus = getAccountStatusLabel(user);

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  useEffect(() => {
    if (!accountOpen) return undefined;

    function handlePointerDown(event) {
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setAccountOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === "Escape") setAccountOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [accountOpen]);

  function showNotice(message) {
    setNotice(message);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setNotice(null), 4000);
  }

  function handlePlaceholder(label) {
    setMenuOpen(false);
    showNotice(`${label} is a visual placeholder in this preview milestone.`);
  }

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    setAccountOpen(false);
    setMenuOpen(false);
    try {
      await logout();
      showNotice("You've been signed out.");
    } catch {
      showNotice("Signed out in this browser. Refresh the page if your account still appears.");
    } finally {
      setLoggingOut(false);
    }
  }

  function renderDesktopActions() {
    if (isLoading) {
      return (
        <div className="hidden items-center gap-2 lg:flex" aria-hidden="true">
          <span className="h-10 w-24 animate-pulse rounded-full bg-navy/[0.06]" />
          <span className="h-10 w-32 animate-pulse rounded-full bg-navy/[0.08]" />
        </div>
      );
    }

    if (!isAuthenticated) {
      return (
        <div className="hidden items-center gap-2 lg:flex">
          <Link
            href={AUTH_ROUTES.login}
            className="rounded-full px-4 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-navy/5"
          >
            Login
          </Link>
          <button
            type="button"
            onClick={() => handlePlaceholder("Booking")}
            className="rounded-full bg-orange px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-orange-dark active:scale-[0.98]"
          >
            Book a Service
          </button>
        </div>
      );
    }

    return (
      <div className="hidden items-center gap-2 lg:flex">
        {user.role === "customer" && (
          <button
            type="button"
            onClick={() => handlePlaceholder("Booking")}
            className="rounded-full bg-orange px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-orange-dark active:scale-[0.98] xl:px-5"
          >
            Book a Service
          </button>
        )}
        {user.role === "artisan" && (
          <Link
            href="/#services"
            className="rounded-full px-3.5 py-2.5 text-sm font-semibold text-teal-dark transition-colors hover:bg-teal-soft/70"
          >
            Explore Services
          </Link>
        )}

        <div className="relative" ref={accountRef}>
          <button
            type="button"
            onClick={() => setAccountOpen((open) => !open)}
            aria-haspopup="menu"
            aria-expanded={accountOpen}
            aria-controls="account-menu"
            className="inline-flex items-center gap-2.5 rounded-full border border-line bg-white py-1.5 pl-1.5 pr-3 text-left shadow-sm transition-colors hover:border-teal/40"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy text-xs font-bold text-ivory">
              {initials}
            </span>
            <span className="hidden leading-tight xl:block">
              <span className="block max-w-[7.5rem] truncate text-[13px] font-semibold text-navy">
                {firstName}
              </span>
              <span className="block text-[11px] font-medium text-muted">{roleLabel}</span>
            </span>
            <ChevronDown
              size={15}
              aria-hidden="true"
              className={`text-muted transition-transform ${accountOpen ? "rotate-180" : ""}`}
            />
          </button>

          {accountOpen && (
            <div
              id="account-menu"
              role="menu"
              aria-label="Account menu"
              className="absolute right-0 z-50 mt-2 w-72 overflow-hidden rounded-2xl border border-line bg-white shadow-lift"
            >
              <div className="border-b border-line px-4 py-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy text-sm font-bold text-ivory">
                    {initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy">
                      {getDisplayName(user)}
                    </p>
                    <p className="truncate text-xs text-muted">{user.email}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-soft px-2.5 py-1 text-[11px] font-semibold text-teal-dark">
                    <UserRound size={12} aria-hidden="true" />
                    {roleLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-ivory px-2.5 py-1 text-[11px] font-medium text-muted">
                    <ShieldCheck size={12} aria-hidden="true" />
                    {accountStatus}
                  </span>
                </div>
                {user.role === "artisan" && !user.artisanVerified && (
                  <p className="mt-2.5 text-[11px] leading-4 text-muted">
                    Your profile isn&apos;t verified for bookings yet. Profile
                    completion and review arrive in a later milestone.
                  </p>
                )}
                {user.role === "artisan" && user.artisanVerified && (
                  <p className="mt-2.5 text-[11px] leading-4 text-muted">
                    Mock artisan verification is complete. Customer dashboards
                    and booking eligibility checks arrive in a later milestone.
                  </p>
                )}
              </div>

              <div className="p-2">
                {roleLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    role="menuitem"
                    onClick={() => setAccountOpen(false)}
                    className="block rounded-xl px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-ivory hover:text-teal-dark"
                  >
                    {link.label}
                  </a>
                ))}
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-navy transition-colors hover:bg-danger-soft hover:text-danger disabled:opacity-60"
                >
                  <LogOut size={15} aria-hidden="true" />
                  {loggingOut ? "Signing out…" : "Sign out"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  function renderMobileActions() {
    if (isLoading) {
      return <div className="mt-5 h-11 animate-pulse rounded-full bg-navy/[0.06]" aria-hidden="true" />;
    }

    if (!isAuthenticated) {
      return (
        <div className="mt-5 flex flex-col gap-2.5">
          <Link
            href={AUTH_ROUTES.login}
            onClick={() => setMenuOpen(false)}
            className="w-full rounded-full border border-navy/15 px-4 py-3 text-center text-sm font-semibold text-navy transition-colors hover:bg-navy/5"
          >
            Login
          </Link>
          <button
            type="button"
            onClick={() => handlePlaceholder("Booking")}
            className="w-full rounded-full bg-orange px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-orange-dark"
          >
            Book a Service
          </button>
        </div>
      );
    }

    return (
      <div className="mt-5">
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy text-sm font-bold text-ivory">
            {initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-navy">{getDisplayName(user)}</p>
            <p className="truncate text-xs text-muted">
              {roleLabel} · {accountStatus}
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-col gap-2.5">
          {user.role === "customer" && (
            <button
              type="button"
              onClick={() => handlePlaceholder("Booking")}
              className="w-full rounded-full bg-orange px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-orange-dark"
            >
              Book a Service
            </button>
          )}
          {user.role === "artisan" && (
            <Link
              href="/#services"
              onClick={() => setMenuOpen(false)}
              className="w-full rounded-full bg-teal-soft px-4 py-3 text-center text-sm font-semibold text-teal-dark"
            >
              Explore Services
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-navy/15 px-4 py-3 text-sm font-semibold text-navy transition-colors hover:bg-navy/5 disabled:opacity-60"
          >
            <LogOut size={15} aria-hidden="true" />
            {loggingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>

        {user.role === "artisan" && !user.artisanVerified && (
          <p className="mt-3 rounded-xl bg-orange/[0.08] px-3.5 py-2.5 text-xs leading-5 text-ink">
            Verification pending: your artisan profile isn&apos;t eligible for
            bookings yet.
          </p>
        )}
      </div>
    );
  }

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-ivory/90 backdrop-blur-md">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10"
      >
        <FixureLogo />

        <div className="hidden items-center gap-6 xl:gap-8 lg:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[15px] font-medium text-muted transition-colors hover:text-navy"
            >
              {link.label}
            </a>
          ))}
        </div>

        {renderDesktopActions()}

        <button
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-navy transition-colors hover:border-teal/40 lg:hidden"
        >
          {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </nav>

      {menuOpen && (
        <div
          id="mobile-menu"
          className="max-h-[calc(100vh-5rem)] overflow-y-auto border-t border-line bg-white px-5 pb-6 pt-2 shadow-lift sm:px-8 lg:hidden"
        >
          <div className="flex flex-col">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="border-b border-line/70 py-3.5 text-base font-medium text-ink transition-colors hover:text-teal"
              >
                {link.label}
              </a>
            ))}
          </div>
          {renderMobileActions()}
        </div>
      )}

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-x-4 bottom-6 z-[60] mx-auto max-w-md rounded-2xl bg-navy px-5 py-3 text-center text-sm font-medium text-ivory shadow-lift sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:rounded-full"
        >
          {notice}
        </div>
      )}
    </header>
  );
}
