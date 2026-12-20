"use client";

import EscrowPanel from "@/features/escrow/EscrowPanel";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  FileUp,
  KeyRound,
  MapPin,
  ReceiptText,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Star,
  Wrench,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { marketplace, getMode } from "@/features/marketplace/marketplace-service";
import {
  getBookingStatusMeta,
  ARTISAN_QUOTE_NEEDED_STATUSES,
  IDENTITY_DOCUMENT_TYPES,
  QUOTE_VALIDITY_DAYS,
} from "@/features/marketplace/constants/marketplace";
import { getCategoryName } from "@/features/marketplace/constants/categories";
import { formatNaira } from "@/lib/currency";

const INCOMING = ["REQUESTED", "ACCEPTED", "QUOTE_SUBMITTED", "AWAITING_CUSTOMER_APPROVAL"];
const ACTIVE = [
  "CONFIRMED",
  "ARTISAN_ON_THE_WAY",
  "IN_PROGRESS",
  "AWAITING_CUSTOMER_CONFIRMATION",
  "DISPUTED",
];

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
      className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-extrabold ${
        TONE_CLASSES[meta.tone] || TONE_CLASSES.muted
      }`}
    >
      {meta.label}
    </span>
  );
}

export default function ArtisanDashboard() {
  const { user, refreshSession } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);
  const [busyId, setBusyId] = useState(null);

  // Itemized Quotation Form state
  const [quoteFor, setQuoteFor] = useState(null);
  const [laborAmount, setLaborAmount] = useState("");
  const [materialsAmount, setMaterialsAmount] = useState("0");
  const [validityDays, setValidityDays] = useState("7");
  const [quoteNotes, setQuoteNotes] = useState("");

  // Private Verification Upload state
  const [docType, setDocType] = useState("NATIONAL_ID");
  const [docFile, setDocFile] = useState(null);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  // Public Profile Editor state
  const [editingProfile, setEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileBusiness, setProfileBusiness] = useState("");
  const [profileLocation, setProfileLocation] = useState("");
  const [profileRate, setProfileRate] = useState("");
  const [profileBio, setProfileBio] = useState("");

  useEffect(() => {
    if (!user) return;
    let active = true;
    marketplace
      .getArtisan(user.id)
      .then((art) => {
        if (!active) return;
        setProfileBusiness(art?.businessName || user.businessName || "");
        setProfileLocation(art?.serviceLocation || user.serviceLocation || "");
        setProfileRate(art?.startingPrice || "");
        setProfileBio(art?.bio || "");
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user]);

  async function handleSaveProfile(event) {
    event.preventDefault();
    if (!user || savingProfile) return;
    setSavingProfile(true);
    setActionError(null);
    setActionSuccess(null);
    try {
      await marketplace.updateArtisanProfile(user.id, {
        businessName: profileBusiness.trim() || null,
        serviceLocation: profileLocation.trim() || undefined,
        startingPrice: profileRate.trim() || undefined,
        bio: profileBio.trim(),
      });
      setEditingProfile(false);
      setActionSuccess("Public artisan profile updated.");
      if (typeof refreshSession === "function") await refreshSession();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Could not update profile.");
    } finally {
      setSavingProfile(false);
    }
  }

  const refresh = useCallback(async () => {
    if (!user) return;
    setError(null);
    const [bookingList, customerList] = await Promise.all([
      marketplace.getBookings({ artisanId: user.id }),
      marketplace.getCustomers(),
    ]);
    setBookings(bookingList);
    setCustomers(customerList);
  }, [user]);

  useEffect(() => {
    let active = true;
    async function init() {
      if (!user) return;
      try {
        await refresh();
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Failed to load bookings");
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [user, refresh]);

  const customerMap = useMemo(() => {
    const map = new Map();
    customers.forEach((c) => map.set(c.id, c));
    return map;
  }, [customers]);

  const incoming = bookings.filter((b) => INCOMING.includes(b.status));
  const active = bookings.filter((b) => ACTIVE.includes(b.status));
  const completed = bookings.filter((b) => b.status === "COMPLETED");

  async function updateStatus(bookingId, status) {
    if (busyId) return;
    setBusyId(bookingId);
    setActionError(null);
    setActionSuccess(null);
    try {
      const result = await marketplace.updateBookingStatus(bookingId, status);
      if (!result) throw new Error("Could not update this booking. Please try again.");
      setActionSuccess(
        status === "ARTISAN_ON_THE_WAY" && result.estateGateCode
          ? `Booking updated. Estate Gate-Pass PIN generated: ${result.estateGateCode}`
          : "Booking status updated."
      );
      await refresh();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Could not update this booking.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleSubmitQuote(event, booking) {
    event.preventDefault();
    if (busyId) return;
    const labor = Number(laborAmount || 0);
    const materials = Number(materialsAmount || 0);
    const total = labor + materials;
    if (total < 500) {
      setActionError("Please enter a valid quote total of at least ₦500.");
      return;
    }

    setBusyId(booking.id);
    setActionError(null);
    setActionSuccess(null);
    try {
      await marketplace.submitQuote(booking.id, {
        laborAmount: labor,
        materialsAmount: materials,
        amount: total,
        validityDays: Number(validityDays),
        notes: quoteNotes.trim(),
      });
      setQuoteFor(null);
      setLaborAmount("");
      setMaterialsAmount("0");
      setQuoteNotes("");
      setActionSuccess(`Quotation of ${formatNaira(total)} sent to the customer.`);
      await refresh();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Could not submit quotation.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleUploadVerificationDoc(event) {
    event.preventDefault();
    if (!docFile || uploadingDoc) return;
    setUploadingDoc(true);
    setActionError(null);
    setActionSuccess(null);
    try {
      const fd = new FormData();
      fd.append("documentType", docType);
      fd.append("file", docFile);
      await marketplace.uploadVerificationDocument(fd);
      setDocFile(null);
      setActionSuccess("Verification document uploaded privately. The Fixure admin team will review it.");
      if (typeof refreshSession === "function") {
        await refreshSession();
      }
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Could not upload verification document.");
    } finally {
      setUploadingDoc(false);
    }
  }

  function getActions(b) {
    switch (b.status) {
      case "REQUESTED":
        return [
          { label: "Accept request", status: "ACCEPTED", primary: true },
          { label: "Decline", status: "REJECTED", primary: false },
        ];
      case "CONFIRMED":
        return [{ label: "Start heading over", status: "ARTISAN_ON_THE_WAY", primary: true }];
      case "ARTISAN_ON_THE_WAY":
        return [{ label: "Start job", status: "IN_PROGRESS", primary: true }];
      case "IN_PROGRESS":
        return [{ label: "Mark work complete", status: "AWAITING_CUSTOMER_CONFIRMATION", primary: true }];
      default:
        return [];
    }
  }

  function customerName(booking) {
    const c = customerMap.get(booking.customerId);
    if (!c) return "Customer";
    return `${c.firstName || ""} ${c.lastName || ""}`.trim() || c.email || "Customer";
  }

  function renderBooking(b) {
    const meta = getBookingStatusMeta(b.status);
    const actions = getActions(b);
    const quoteAmount = b.quote?.amount;
    const canQuote = ARTISAN_QUOTE_NEEDED_STATUSES.includes(b.status);

    return (
      <div
        key={b.id}
        className="rounded-[24px] border-2 border-navy bg-white p-4 shadow-brutal-sm sm:p-5"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-bold text-navy">{customerName(b)}</p>
              <StatusChip status={b.status} />
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-muted">
              <span>{b.serviceType || getCategoryName(b.serviceCategory)}</span>
              <span className="inline-flex items-center gap-1">
                <MapPin size={13} aria-hidden="true" />
                {b.serviceLocation || "Lagos"}
              </span>
              <span className="inline-flex items-center gap-1">
                <CalendarDays size={13} aria-hidden="true" />
                {b.createdAt ? new Date(b.createdAt).toLocaleDateString() : "—"}
              </span>
            </p>
            <p className="mt-1.5 text-xs text-muted">{meta.description}</p>
            {b.jobDescription && (
              <p className="mt-2 rounded-xl bg-ivory px-3 py-2 text-sm leading-6 text-ink/80">
                {b.jobDescription}
              </p>
            )}
            {b.diagnosisPhotoUrl && (
              <div className="mt-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
                  Customer fault photo
                </p>
                <img
                  src={b.diagnosisPhotoUrl}
                  alt="Customer fault snapshot"
                  className="mt-1.5 max-h-40 rounded-xl border-2 border-navy/15 object-cover"
                />
              </div>
            )}
            {b.estateGateCode && ["ARTISAN_ON_THE_WAY", "IN_PROGRESS"].includes(b.status) && (
              <div className="mt-3 inline-flex items-center gap-2 rounded-xl border-2 border-teal bg-teal-soft px-3 py-2 text-xs font-bold text-navy">
                <KeyRound size={14} className="text-teal-dark" aria-hidden="true" />
                Estate Gate-Pass PIN: <span className="font-mono text-sm">{b.estateGateCode}</span>
              </div>
            )}
          </div>

          <div className="shrink-0 text-left sm:text-right">
            {quoteAmount != null ? (
              <>
                <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted">
                  Quote
                </p>
                <p className="font-display text-xl font-extrabold text-navy">
                  {formatNaira(quoteAmount)}
                </p>
                {b.quote?.validUntil && (
                  <p className="text-[11px] text-muted">
                    Valid until {new Date(b.quote.validUntil).toLocaleDateString()}
                  </p>
                )}
              </>
            ) : (
              <p className="text-xs font-semibold text-muted">Quote pending</p>
            )}
          </div>
        </div>

        {(actions.length > 0 || canQuote) && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t-2 border-dashed border-navy/10 pt-4">
            {actions.map((action) => (
              <button
                key={action.status}
                type="button"
                disabled={busyId === b.id}
                onClick={() => updateStatus(b.id, action.status)}
                className={`btn !min-h-[40px] !py-2 text-xs ${
                  action.primary ? "btn-primary" : "btn-outline"
                }`}
              >
                {action.label}
              </button>
            ))}
            {canQuote && (
              <button
                type="button"
                disabled={busyId === b.id}
                onClick={() => {
                  if (quoteFor === b.id) {
                    setQuoteFor(null);
                  } else {
                    setQuoteFor(b.id);
                    setLaborAmount(String(b.quote?.laborAmount || b.quote?.amount || ""));
                    setMaterialsAmount(String(b.quote?.materialsAmount || 0));
                    setQuoteNotes(b.quote?.notes || "");
                  }
                }}
                className="btn btn-primary !min-h-[40px] !py-2 text-xs"
              >
                <ReceiptText size={14} aria-hidden="true" />
                {b.quote ? "Update quote" : "Submit quotation"}
              </button>
            )}
            {busyId === b.id && (
              <span className="self-center text-xs font-medium text-muted">Updating…</span>
            )}
          </div>
        )}

        {quoteFor === b.id && (
          <form
            onSubmit={(e) => handleSubmitQuote(e, b)}
            className="mt-4 rounded-2xl border-2 border-navy/20 bg-ivory/70 p-4"
          >
            <p className="text-sm font-bold text-navy">Itemized quotation (NGN)</p>
            <p className="mt-0.5 text-xs text-muted">
              Break down labor and materials clearly. Customer pays you directly after confirming completion.
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-bold text-navy">Labor (₦)</label>
                <input
                  type="number"
                  min="500"
                  required
                  value={laborAmount}
                  onChange={(e) => setLaborAmount(e.target.value)}
                  placeholder="e.g. 15000"
                  className="field mt-1 !min-h-[42px] !py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-navy">Materials (₦)</label>
                <input
                  type="number"
                  min="0"
                  value={materialsAmount}
                  onChange={(e) => setMaterialsAmount(e.target.value)}
                  placeholder="e.g. 5000"
                  className="field mt-1 !min-h-[42px] !py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-navy">Valid for</label>
                <select
                  value={validityDays}
                  onChange={(e) => setValidityDays(e.target.value)}
                  className="field mt-1 !min-h-[42px] !py-2 text-sm"
                >
                  {QUOTE_VALIDITY_DAYS.map((d) => (
                    <option key={d} value={d}>
                      {d} days
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-3">
              <label className="block text-xs font-bold text-navy">Scope / materials notes</label>
              <input
                type="text"
                value={quoteNotes}
                onChange={(e) => setQuoteNotes(e.target.value)}
                placeholder="e.g. Includes 20A circuit breaker replacement and full load test"
                className="field mt-1 !min-h-[42px] !py-2 text-sm"
              />
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-extrabold text-navy">
                Total quote: {formatNaira(Number(laborAmount || 0) + Number(materialsAmount || 0))}
              </p>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={busyId === b.id}
                  className="btn btn-primary !min-h-[40px] !py-2 text-xs"
                >
                  Send quotation
                </button>
                <button
                  type="button"
                  onClick={() => setQuoteFor(null)}
                  className="btn btn-outline !min-h-[40px] !py-2 text-xs"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        )}

        {b.review && (
          <div className="mt-4 rounded-2xl bg-teal-soft px-4 py-3 text-sm">
            <p className="flex items-center gap-1.5 font-bold text-navy">
              <Star size={14} className="fill-orange text-orange" aria-hidden="true" />
              {b.review.rating}.0 — customer review
            </p>
            <p className="mt-1 text-ink/75">{b.review.comment}</p>
          </div>
        )}
      </div>
    );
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
                refresh().finally(() => setLoading(false));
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
        <div className="rounded-[32px] border-2 border-navy bg-white p-6 shadow-brutal sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="chip bg-[#FCEBDD]">Artisan workspace</p>
                {user?.artisanVerified ? (
                  <span className="chip bg-teal-soft">
                    <ShieldCheck size={14} aria-hidden="true" />
                    Verified artisan
                  </span>
                ) : (
                  <span className="chip bg-orange/20">
                    <ShieldAlert size={14} aria-hidden="true" />
                    Verification pending
                  </span>
                )}
              </div>
              <h1 className="mt-4 type-page text-navy">
                Welcome back, {user?.firstName || "Artisan"}.
              </h1>
              <p className="mt-2 max-w-xl text-[15px] leading-7 text-muted">
                Manage incoming requests, submit itemized quotes, and track every job from arrival to completion.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setEditingProfile((v) => !v)}
                className="btn btn-primary"
              >
                {editingProfile ? "Close profile editor" : "Edit public profile"}
              </button>
              <Link href="/artisans" className="btn btn-outline">
                View marketplace
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>

          {editingProfile && (
            <form
              onSubmit={handleSaveProfile}
              className="mt-5 rounded-2xl border-2 border-navy/15 bg-ivory/70 p-4 sm:p-5"
            >
              <p className="text-sm font-bold text-navy">Edit your public artisan profile</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-navy">Business name</label>
                  <input
                    type="text"
                    value={profileBusiness}
                    onChange={(e) => setProfileBusiness(e.target.value)}
                    placeholder="e.g. Okafor Electrical"
                    className="field mt-1 !min-h-[42px] !py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-navy">Service area</label>
                  <input
                    type="text"
                    required
                    value={profileLocation}
                    onChange={(e) => setProfileLocation(e.target.value)}
                    placeholder="e.g. Lekki Phase 1, Lagos"
                    className="field mt-1 !min-h-[42px] !py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-navy">Starting rate</label>
                  <input
                    type="text"
                    value={profileRate}
                    onChange={(e) => setProfileRate(e.target.value)}
                    placeholder="e.g. ₦12,000/hr"
                    className="field mt-1 !min-h-[42px] !py-2 text-sm"
                  />
                </div>
              </div>
              <div className="mt-3">
                <label className="block text-xs font-bold text-navy">Short bio &amp; experience</label>
                <textarea
                  rows={3}
                  value={profileBio}
                  onChange={(e) => setProfileBio(e.target.value)}
                  placeholder="Tell customers about your trade experience, tools, and specialties…"
                  className="field mt-1 resize-y text-sm"
                />
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="btn btn-primary !min-h-[40px] !py-2 text-xs"
                >
                  {savingProfile ? "Saving…" : "Save profile"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingProfile(false)}
                  className="btn btn-outline !min-h-[40px] !py-2 text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {!user?.artisanVerified && (
            <div className="mt-5 rounded-2xl border-2 border-orange/40 bg-orange/10 p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <ShieldAlert size={20} className="mt-0.5 shrink-0 text-orange-dark" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-navy">
                    Complete your artisan verification to receive bookings
                  </p>
                  <p className="mt-1 text-xs leading-5 text-ink/75">
                    Upload a government ID (NIN slip, Passport, or Driver&apos;s Licence) or trade certificate. Documents are stored privately and visible only to Fixure administrators.
                  </p>
                </div>
              </div>

              {getMode() === "api" && (
                <form
                  onSubmit={handleUploadVerificationDoc}
                  className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
                >
                  <div className="sm:w-52">
                    <label className="block text-xs font-bold text-navy">Document type</label>
                    <select
                      value={docType}
                      onChange={(e) => setDocType(e.target.value)}
                      className="field mt-1 !min-h-[42px] !py-2 text-xs"
                    >
                      {IDENTITY_DOCUMENT_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                      <option value="TRADE_CERTIFICATE">Trade certificate</option>
                    </select>
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-navy">File (JPG, PNG, PDF · max 4 MB)</label>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                      className="field mt-1 !min-h-[42px] !py-2 text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={!docFile || uploadingDoc}
                    className="btn btn-primary !min-h-[42px] !py-2 text-xs"
                  >
                    <FileUp size={15} aria-hidden="true" />
                    {uploadingDoc ? "Uploading…" : "Upload document"}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Summary strip */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Incoming requests", value: incoming.length, tone: "bg-orange/15 text-orange-dark", Icon: ClipboardList },
            { label: "Active jobs", value: active.length, tone: "bg-teal-soft text-teal-dark", Icon: Wrench },
            { label: "Completed jobs", value: completed.length, tone: "bg-success-soft text-success", Icon: CheckCircle2 },
          ].map(({ label, value, tone, Icon }) => (
            <div
              key={label}
              className="flex items-center gap-4 rounded-[24px] border-2 border-navy bg-white px-5 py-4"
            >
              <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tone}`}>
                <Icon size={20} aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-2xl font-extrabold leading-none text-navy">
                  {value}
                </p>
                <p className="mt-1 text-xs font-bold text-muted">{label}</p>
              </div>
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

        <div className="mt-8 space-y-10">
          <div>
            <h2 className="type-h3 text-navy">Incoming service requests</h2>
            {incoming.length === 0 ? (
              <p className="mt-3 rounded-2xl border-2 border-dashed border-navy/15 bg-white/60 p-5 text-sm text-muted">
                No new requests right now. Requests from customers will land here.
              </p>
            ) : (
              <div className="mt-4 space-y-4">{incoming.map(renderBooking)}</div>
            )}
          </div>

          <div>
            <h2 className="type-h3 text-navy">Active jobs</h2>
            {active.length === 0 ? (
              <p className="mt-3 rounded-2xl border-2 border-dashed border-navy/15 bg-white/60 p-5 text-sm text-muted">
                No active jobs at the moment.
              </p>
            ) : (
              <div className="mt-4 space-y-4">{active.map(renderBooking)}</div>
            )}
          </div>

          <div>
            <h2 className="type-h3 text-navy">Completed jobs</h2>
            {completed.length === 0 ? (
              <p className="mt-3 rounded-2xl border-2 border-dashed border-navy/15 bg-white/60 p-5 text-sm text-muted">
                Completed jobs will appear here.
              </p>
            ) : (
              <div className="mt-4 space-y-4">{completed.map(renderBooking)}</div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
