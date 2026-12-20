"use client";

import EscrowPanel from "@/features/escrow/EscrowPanel";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  ClipboardList,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { marketplace } from "@/features/marketplace/marketplace-service";
import { getBookingStatusMeta, getDisputeStatusMeta } from "@/features/marketplace/constants/marketplace";
import { getCategoryName } from "@/features/marketplace/constants/categories";
import ArtisanAvatar from "@/components/ArtisanAvatar";
import { getArtisanDisplayName } from "@/lib/avatar";
import { formatNaira } from "@/lib/currency";

const TONE_CLASSES = {
  success: "bg-success-soft text-success",
  danger: "bg-danger-soft text-danger",
  orange: "bg-orange/20 text-orange-dark",
  teal: "bg-teal-soft text-teal-dark",
  muted: "bg-navy/[0.06] text-muted",
  amber: "bg-amber-soft text-orange-dark",
  navy: "bg-navy/10 text-navy",
};

function StatusChip({ status }) {
  const meta = getBookingStatusMeta(status);
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
        TONE_CLASSES[meta.tone] || TONE_CLASSES.muted
      }`}
    >
      {meta.label}
    </span>
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [artisans, setArtisans] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [resolutionNotes, setResolutionNotes] = useState({});

  const load = useCallback(async () => {
    if (!user) return;
    setError(null);
    const [a, b, c] = await Promise.all([
      marketplace.getArtisans({ includeUnverified: "true" }),
      marketplace.getBookings(),
      marketplace.getCustomers(),
    ]);
    setArtisans(a);
    setBookings(b);
    setCustomers(c);
  }, [user]);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        await load();
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Failed to load admin data");
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [load]);

  const disputes = useMemo(
    () => bookings.filter((b) => b.status === "DISPUTED" || b.dispute),
    [bookings]
  );

  const stats = {
    totalArtisans: artisans.length,
    verifiedArtisans: artisans.filter((a) => a.artisanVerified).length,
    pendingVerificationArtisans: artisans.filter((a) => !a.artisanVerified).length,
    totalBookings: bookings.length,
    totalCustomers: customers.length,
    totalDisputes: disputes.filter((b) => !["RESOLVED", "REJECTED", "CLOSED"].includes(b.dispute?.status)).length,
  };

  async function handleVerificationDecision(artisanId, status) {
    if (busyId) return;
    if (status === "REJECTED" || status === "MORE_INFORMATION_REQUIRED") {
      const actionLabel = status === "REJECTED" ? "reject" : "revoke verification for";
      if (typeof window !== "undefined" && !window.confirm(`Are you sure you want to ${actionLabel} this artisan?`)) {
        return;
      }
    }
    setBusyId(artisanId);
    setActionError(null);
    setActionSuccess(null);
    try {
      await marketplace.reviewArtisanVerification(artisanId, status);
      setActionSuccess(
        status === "VERIFIED"
          ? "Artisan approved and now live for customer bookings."
          : `Artisan verification status updated to ${status.toLowerCase()}.`
      );
      await load();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Could not update artisan verification.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDisputeDecision(disputeId, status) {
    if (busyId) return;
    setBusyId(disputeId);
    setActionError(null);
    setActionSuccess(null);
    try {
      await marketplace.resolveDispute(disputeId, {
        status,
        resolutionNote: resolutionNotes[disputeId] || "",
      });
      setActionSuccess(`Dispute marked as ${status.toLowerCase()}.`);
      await load();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Could not update dispute.");
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return (
      <section className="bg-ivory py-16">
        <div className="container-x">
          <div className="h-40 animate-pulse rounded-[32px] border-2 border-navy/10 bg-white" />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="bg-ivory py-16">
        <div className="container-x">
          <div className="flex flex-col gap-4 rounded-2xl border-2 border-danger/30 bg-danger-soft p-6 font-medium text-danger sm:flex-row sm:items-center sm:justify-between">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                load().finally(() => setLoading(false));
              }}
              className="btn btn-outline !min-h-[40px] !py-2 text-xs"
            >
              <RefreshCw size={14} aria-hidden="true" />
              Retry
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-ivory pb-20 pt-8 sm:pb-24 sm:pt-10">
      <div className="container-x">
        {/* Header */}
        <div className="rounded-[32px] border-2 border-navy bg-navy p-6 text-ivory shadow-brutal sm:p-8">
          <p className="inline-flex items-center gap-2 rounded-full border-2 border-white/20 px-3 py-1 text-xs font-extrabold text-ivory/80">
            <ShieldCheck size={14} aria-hidden="true" />
            Admin console
          </p>
          <h1 className="mt-4 type-page text-ivory">Fixure administration</h1>
          <p className="mt-2 max-w-2xl text-[15px] leading-7 text-ivory/65">
            Verify artisan identities, monitor live bookings, and resolve customer disputes across the marketplace.
          </p>
        </div>

        <EscrowPanel bookings={bookings} role="admin" refresh={load} />

        {/* Overview */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Artisans", value: stats.totalArtisans, sub: `${stats.verifiedArtisans} verified · ${stats.pendingVerificationArtisans} pending`, Icon: Users },
            { label: "Bookings", value: stats.totalBookings, sub: "all statuses", Icon: ClipboardList },
            { label: "Customers", value: stats.totalCustomers, sub: "registered accounts", Icon: BadgeCheck },
            { label: "Open disputes", value: stats.totalDisputes, sub: "need review", Icon: CircleAlert },
          ].map(({ label, value, sub, Icon }) => (
            <div key={label} className="rounded-[24px] border-2 border-navy bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-extrabold uppercase tracking-[0.1em] text-muted">{label}</p>
                <Icon size={18} className="text-teal-dark" aria-hidden="true" />
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold leading-none text-navy">{value}</p>
              <p className="mt-1.5 text-xs font-medium text-muted">{sub}</p>
            </div>
          ))}
        </div>

        {actionSuccess && (
          <div className="mt-5 rounded-2xl border-2 border-teal bg-teal-soft p-4 text-sm font-semibold text-navy">
            {actionSuccess}
          </div>
        )}
        {actionError && (
          <div className="mt-5 rounded-2xl border-2 border-danger/30 bg-danger-soft p-4 text-sm font-semibold text-danger">
            {actionError}
          </div>
        )}

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          {/* Artisan registry & verification actions */}
          <div id="artisans" className="scroll-mt-24 rounded-[28px] border-2 border-navy bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="type-h3 text-navy">Artisan verification queue</h2>
              <span className="chip text-xs">{artisans.length}</span>
            </div>
            {artisans.length === 0 ? (
              <p className="mt-4 text-sm text-muted">No artisans found.</p>
            ) : (
              <ul className="mt-4 divide-y divide-navy/10">
                {artisans.map((a) => (
                  <li key={a.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3">
                      <ArtisanAvatar artisan={a} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-navy">
                          {getArtisanDisplayName(a)}
                        </p>
                        <p className="truncate text-xs text-muted">
                          {getCategoryName(a.primaryServiceCategory)} · {a.serviceLocation || "Lagos"}
                        </p>
                        {Array.isArray(a.verificationDocuments) && a.verificationDocuments.length > 0 && (
                          <div className="mt-1.5 flex flex-wrap gap-2">
                            {a.verificationDocuments.map((doc) => (
                              <a
                                key={doc.id}
                                href={doc.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-full bg-navy/5 px-2.5 py-0.5 text-[11px] font-bold text-navy hover:bg-teal-soft"
                              >
                                {doc.documentType.replaceAll("_", " ")}
                                <ExternalLink size={11} aria-hidden="true" />
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                          a.artisanVerified
                            ? "bg-success-soft text-success"
                            : "bg-orange/20 text-orange-dark"
                        }`}
                      >
                        {a.artisanVerified ? "Verified" : a.artisanVerification || "Pending"}
                      </span>

                      {!a.artisanVerified ? (
                        <>
                          <button
                            type="button"
                            disabled={busyId === a.id}
                            onClick={() => handleVerificationDecision(a.id, "VERIFIED")}
                            className="btn btn-primary !min-h-[34px] !px-3 !py-1 text-xs"
                          >
                            <CheckCircle2 size={13} aria-hidden="true" />
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={busyId === a.id}
                            onClick={() => handleVerificationDecision(a.id, "REJECTED")}
                            className="btn btn-outline !min-h-[34px] !px-3 !py-1 text-xs"
                          >
                            <XCircle size={13} aria-hidden="true" />
                            Reject
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          disabled={busyId === a.id}
                          onClick={() => handleVerificationDecision(a.id, "MORE_INFORMATION_REQUIRED")}
                          className="btn btn-outline !min-h-[34px] !px-3 !py-1 text-xs"
                        >
                          Revoke
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Disputes resolution */}
          <div className="space-y-6">
            <div className="rounded-[28px] border-2 border-navy bg-white p-5 sm:p-6">
              <h2 className="type-h3 text-navy">Dispute resolution</h2>
              {disputes.length === 0 ? (
                <p className="mt-3 text-sm text-muted">No disputes recorded.</p>
              ) : (
                <ul className="mt-4 space-y-4">
                  {disputes.map((b) => {
                    const d = b.dispute;
                    const dMeta = getDisputeStatusMeta(d?.status);
                    const isClosed = ["RESOLVED", "REJECTED", "CLOSED"].includes(d?.status);
                    return (
                      <li
                        key={b.id}
                        className="rounded-2xl border-2 border-navy/15 bg-ivory/70 p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-bold text-navy">
                            {getCategoryName(b.serviceCategory)} · {b.serviceLocation || "Lagos"}
                          </p>
                          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${TONE_CLASSES[dMeta.tone] || TONE_CLASSES.muted}`}>
                            {dMeta.label}
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-semibold text-danger">
                          {(d?.reason || "Reported issue").replaceAll("_", " ").toLowerCase()}
                        </p>
                        {d?.details && (
                          <p className="mt-1 text-xs text-ink/75">{d.details}</p>
                        )}
                        <p className="mt-1 text-[11px] text-muted">
                          Booking {b.id.slice(0, 8)}… · {b.quote?.amount ? formatNaira(b.quote.amount) : "No quote"}
                        </p>

                        {d && !isClosed && (
                          <div className="mt-3 space-y-2 border-t border-dashed border-navy/15 pt-3">
                            <input
                              type="text"
                              value={resolutionNotes[d.id] || ""}
                              onChange={(e) =>
                                setResolutionNotes((prev) => ({ ...prev, [d.id]: e.target.value }))
                              }
                              placeholder="Admin resolution note…"
                              className="field !min-h-[38px] !py-1.5 text-xs"
                            />
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                disabled={busyId === d.id}
                                onClick={() => handleDisputeDecision(d.id, "RESOLVED")}
                                className="btn btn-primary !min-h-[34px] !px-3 !py-1 text-xs"
                              >
                                Resolve
                              </button>
                              <button
                                type="button"
                                disabled={busyId === d.id}
                                onClick={() => handleDisputeDecision(d.id, "REJECTED")}
                                className="btn btn-outline !min-h-[34px] !px-3 !py-1 text-xs"
                              >
                                Reject
                              </button>
                              <button
                                type="button"
                                disabled={busyId === d.id}
                                onClick={() => handleDisputeDecision(d.id, "CLOSED")}
                                className="btn btn-outline !min-h-[34px] !px-3 !py-1 text-xs"
                              >
                                Close
                              </button>
                            </div>
                          </div>
                        )}
                        {d?.resolutionNote && (
                          <p className="mt-2 rounded-xl bg-white px-3 py-2 text-xs text-navy">
                            <strong>Resolution:</strong> {d.resolutionNote}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Registered customers */}
        <div id="customers" className="mt-8 scroll-mt-24 rounded-[28px] border-2 border-navy bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="type-h3 text-navy">Registered customers</h2>
            <span className="chip text-xs">{customers.length}</span>
          </div>
          {customers.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No customers registered yet.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[540px] text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-navy/10 text-xs font-extrabold uppercase tracking-[0.08em] text-muted">
                    <th className="py-2.5 pr-4">Name</th>
                    <th className="py-2.5 pr-4">Email</th>
                    <th className="py-2.5 pr-4">Phone</th>
                    <th className="py-2.5">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy/10">
                  {customers.map((c) => (
                    <tr key={c.id}>
                      <td className="py-3 pr-4 font-bold text-navy">
                        {`${c.firstName || ""} ${c.lastName || ""}`.trim() || "—"}
                      </td>
                      <td className="py-3 pr-4 text-muted">{c.email}</td>
                      <td className="py-3 pr-4 text-muted">{c.phone || "—"}</td>
                      <td className="py-3">
                        <span className="rounded-full bg-teal-soft px-2.5 py-0.5 text-[11px] font-extrabold text-teal-dark">
                          Customer
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Booking management */}
        <div id="bookings" className="mt-8 scroll-mt-24 rounded-[28px] border-2 border-navy bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="type-h3 text-navy">Live bookings</h2>
            <span className="chip text-xs">{bookings.length}</span>
          </div>
          {bookings.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No bookings yet.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-navy/10 text-xs font-extrabold uppercase tracking-[0.08em] text-muted">
                    <th className="py-2.5 pr-4">Booking</th>
                    <th className="py-2.5 pr-4">Category</th>
                    <th className="py-2.5 pr-4">Location</th>
                    <th className="py-2.5 pr-4">Quote</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy/10">
                  {bookings.map((b) => (
                    <tr key={b.id}>
                      <td className="py-3 pr-4 font-mono text-xs font-bold text-navy">{b.id.slice(0, 8)}</td>
                      <td className="py-3 pr-4 font-semibold text-navy">{getCategoryName(b.serviceCategory)}</td>
                      <td className="py-3 pr-4 text-muted">{b.serviceLocation}</td>
                      <td className="py-3 pr-4 font-bold text-navy">
                        {b.quote?.amount ? formatNaira(b.quote.amount) : "—"}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusChip status={b.status} />
                      </td>
                      <td className="py-3 text-xs text-muted">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays size={12} aria-hidden="true" />
                          {b.createdAt ? new Date(b.createdAt).toLocaleDateString() : "—"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
