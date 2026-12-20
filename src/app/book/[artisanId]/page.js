"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Star,
} from "lucide-react";
import { marketplace, getMode } from "@/features/marketplace/marketplace-service";
import { getCategoryName, SAMPLE_LOCATIONS } from "@/features/marketplace/constants/categories";
import { getBookingStatusMeta } from "@/features/marketplace/constants/marketplace";
import { useAuth } from "@/hooks/useAuth";
import ArtisanAvatar from "@/components/ArtisanAvatar";
import VerificationBadge from "@/components/VerificationBadge";
import { getArtisanDisplayName } from "@/lib/avatar";
import { formatStartingPrice } from "@/lib/currency";

const STEPS = [
  { key: "service", label: "Service" },
  { key: "details", label: "Job details" },
  { key: "location", label: "Location" },
  { key: "review", label: "Review" },
];

const TIMELINE = [
  { key: "REQUESTED", label: "Request sent" },
  { key: "ACCEPTED", label: "Artisan accepts" },
  { key: "QUOTE_SUBMITTED", label: "Quote shared" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "IN_PROGRESS", label: "Work in progress" },
  { key: "COMPLETED", label: "Completed" },
];

export default function ArtisanBookingPage() {
  const { artisanId } = useParams();
  const searchParams = useSearchParams();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const [artisan, setArtisan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [step, setStep] = useState(0);
  const [service, setService] = useState("");
  const [description, setDescription] = useState(searchParams.get("desc") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [preferredDate, setPreferredDate] = useState("");
  const [diagnosisPhotoUrl, setDiagnosisPhotoUrl] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const a = await marketplace.getArtisan(artisanId);
        if (!active) return;
        setArtisan(a);
        if (a?.serviceLocation && !searchParams.get("location")) {
          setLocation(a.serviceLocation);
        }
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Failed to load artisan");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [artisanId, searchParams]);

  function handlePhotoSelect(event) {
    const file = event.target.files?.[0];
    if (!file) {
      setDiagnosisPhotoUrl(null);
      return;
    }
    if (!file.type.startsWith("image/") || file.size > 1_200_000) {
      setErrors((prev) => ({
        ...prev,
        photo: "Please choose an image under 1.2 MB.",
      }));
      return;
    }
    setErrors((prev) => ({ ...prev, photo: undefined }));
    const reader = new FileReader();
    reader.onload = () => setDiagnosisPhotoUrl(typeof reader.result === "string" ? reader.result : null);
    reader.readAsDataURL(file);
  }

  const serviceOptions = useMemo(() => {
    if (!artisan) return [];
    const set = new Set();
    (artisan.specialties || []).forEach((s) => set.add(s));
    const cat = artisan.primaryServiceCategory;
    if (cat) {
      const names = {
        plumbing: ["Leak repair", "Tap & toilet replacement", "Drain clearing"],
        electrical: ["Fault finding", "Socket & switch repair", "Light fitting installation"],
        "ac-repairs": ["AC servicing", "Cooling fault diagnosis", "New unit installation"],
        painting: ["Interior room painting", "Exterior painting", "Wall touch-ups"],
        carpentry: ["Door repair & hanging", "Shelving & storage", "Furniture assembly"],
        cleaning: ["Deep home clean", "Move-in / move-out clean", "Regular upkeep"],
        mechanics: ["Vehicle diagnostics", "Brake repair", "Routine servicing"],
      };
      (names[cat] || []).forEach((s) => set.add(s));
    }
    return Array.from(set);
  }, [artisan]);

  function validateStep(current) {
    const next = {};
    if (current === 0) {
      if (!service) next.service = "Choose the service you need.";
    }
    if (current === 1) {
      if (description.trim().length < 10) {
        next.description = "Tell the artisan a little about the job (at least 10 characters).";
      }
    }
    if (current === 2) {
      if (!location.trim()) next.location = "Service location is required.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function goNext() {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function goBack() {
    setErrors({});
    setStep((s) => Math.max(s - 1, 0));
  }

  async function handleSubmit() {
    if (submitting) return;
    setSubmitError(null);
    setSubmitting(true);
    try {
      const payload = {
        customerId: user?.id || "guest",
        artisanId: artisan.id,
        serviceCategory: artisan.primaryServiceCategory,
        serviceLocation: location.trim(),
        status: "REQUESTED",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        quote: null,
        progressSteps: ["REQUESTED"],
        estimatedCompletion: null,
        paymentStatus: "NOT_STARTED",
        paymentMeta: { label: "Not started", tone: "muted" },
        review: null,
        dispute: null,
        jobDescription: description.trim(),
        serviceType: service,
        preferredDate: preferredDate || null,
        diagnosisPhotoUrl: diagnosisPhotoUrl || null,
      };
      const result = await marketplace.addBooking(payload);
      if (!result || !result.id) {
        throw new Error("The booking service did not confirm your request. Please try again.");
      }
      setBooking(result);
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Could not send your request.");
    } finally {
      setSubmitting(false);
    }
  }

  // ---------------- states ----------------

  if (loading) {
    return (
      <section className="bg-ivory py-16">
        <div className="container-x">
          <div className="h-80 animate-pulse rounded-[32px] border-2 border-navy/10 bg-white" />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="bg-ivory py-16">
        <div className="container-x">
          <div className="rounded-2xl border-2 border-danger/30 bg-danger-soft p-6 font-medium text-danger">
            {error}
          </div>
        </div>
      </section>
    );
  }

  if (!artisan) {
    return (
      <section className="bg-ivory py-16">
        <div className="container-x">
          <div className="mx-auto max-w-lg rounded-[28px] border-2 border-navy bg-white p-8 text-center shadow-brutal">
            <h1 className="type-h3 text-navy">Artisan not found</h1>
            <p className="mt-2 text-[15px] leading-7 text-muted">
              We couldn&apos;t find this artisan. Browse other verified
              professionals to continue.
            </p>
            <Link href="/artisans" className="btn btn-primary mt-6">
              Browse artisans
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const name = getArtisanDisplayName(artisan);
  const verified = artisan.artisanVerified;

  if (!verified) {
    return (
      <section className="bg-ivory py-16">
        <div className="container-x">
          <div className="mx-auto max-w-lg rounded-[28px] border-2 border-orange/50 bg-orange/10 p-8 text-center">
            <h1 className="type-h3 text-navy">Not taking bookings yet</h1>
            <p className="mt-2 text-[15px] leading-7 text-ink/75">
              {name} is still completing Fixure verification. Unverified
              artisans cannot receive bookings.
            </p>
            <Link href="/artisans" className="btn btn-primary mt-6">
              Find a verified artisan
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // Success confirmation screen
  if (booking) {
    const statusMeta = getBookingStatusMeta(booking.status);
    return (
      <section className="bg-ivory py-12 sm:py-16">
        <div className="container-x">
          <div className="mx-auto max-w-3xl">
            <div className="rounded-[32px] border-2 border-navy bg-white p-6 shadow-brutal sm:p-10">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-teal text-white">
                <CheckCircle2 size={32} aria-hidden="true" />
              </span>
              <h1 className="mt-5 type-h3 text-navy">Request sent.</h1>
              <p className="mt-2 text-[15px] leading-7 text-muted">
                {name} has received your request. You&apos;ll be notified when
                they respond — no payment is taken yet.
              </p>

              <div className="mt-6 rounded-2xl border-2 border-line bg-ivory/60 p-4">
                <div className="flex items-center gap-4">
                  <ArtisanAvatar artisan={artisan} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-navy">{name}</p>
                    <p className="text-xs text-muted">
                      {getCategoryName(artisan.primaryServiceCategory)} · {location}
                    </p>
                  </div>
                  <span className="rounded-full bg-teal-soft px-3 py-1 text-xs font-bold text-teal-dark">
                    {statusMeta.label}
                  </span>
                </div>
              </div>

              {/* Timeline */}
              <div className="mt-8">
                <h2 className="text-sm font-extrabold uppercase tracking-[0.12em] text-muted">
                  Booking progress
                </h2>
                <ol className="mt-4 grid gap-2 sm:grid-cols-2">
                  {TIMELINE.map((item, index) => {
                    const done = index === 0;
                    return (
                      <li
                        key={item.key}
                        className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-sm font-semibold ${
                          done
                            ? "border-teal bg-teal-soft text-navy"
                            : "border-line bg-white text-muted"
                        }`}
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                            done ? "bg-teal text-white" : "bg-navy/10 text-muted"
                          }`}
                        >
                          {done ? <Check size={13} aria-hidden="true" /> : index + 1}
                        </span>
                        {item.label}
                      </li>
                    );
                  })}
                </ol>
              </div>

              <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-muted">
                <ShieldCheck size={15} className="mt-0.5 shrink-0 text-teal-dark" aria-hidden="true" />
                Booking reference: {booking.id}. Keep this for your records.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/customer" className="btn btn-primary">
                  View my bookings
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link href="/artisans" className="btn btn-outline">
                  Browse more artisans
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const needsAuth = !authLoading && !isAuthenticated;
  const wrongRole = !authLoading && isAuthenticated && user?.role !== "customer";

  return (
    <section className="bg-ivory pb-24 pt-8 sm:pt-10">
      <div className="container-x">
        <Link
          href={`/artisans/${artisan.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-navy transition-colors hover:text-teal-dark"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to profile
        </Link>

        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          {/* Flow */}
          <div>
            <div className="rounded-[32px] border-2 border-navy bg-white p-6 shadow-brutal sm:p-8">
              <h1 className="type-page text-navy">Request a service</h1>
              <p className="mt-2 text-[15px] leading-7 text-muted">
                Tell {name.split(" ")[0]} what you need. You&apos;ll review
                everything before the request is sent — and you can cancel
                before work starts.
              </p>

              {/* Progress */}
              <ol className="mt-6 flex flex-wrap items-center gap-2" aria-label="Booking steps">
                {STEPS.map((s, index) => {
                  const done = index < step;
                  const current = index === step;
                  return (
                    <li key={s.key} className="flex items-center gap-2">
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-extrabold ${
                          done
                            ? "border-teal bg-teal text-white"
                            : current
                              ? "border-navy bg-navy text-ivory"
                              : "border-navy/20 bg-white text-muted"
                        }`}
                      >
                        {done ? <Check size={14} aria-hidden="true" /> : index + 1}
                      </span>
                      <span
                        className={`text-[13px] font-bold ${
                          current ? "text-navy" : "text-muted"
                        }`}
                      >
                        {s.label}
                      </span>
                      {index < STEPS.length - 1 && (
                        <span className="mx-1 hidden h-[2px] w-6 bg-navy/15 sm:block" aria-hidden="true" />
                      )}
                    </li>
                  );
                })}
              </ol>

              <div className="mt-7">
                {step === 0 && (
                  <div>
                    <label htmlFor="service-type" className="block text-sm font-bold text-navy">
                      Which service do you need?
                    </label>
                    <select
                      id="service-type"
                      value={service}
                      onChange={(e) => {
                        setService(e.target.value);
                        setErrors({});
                      }}
                      className="field mt-2"
                    >
                      <option value="">Choose a service…</option>
                      {serviceOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    {errors.service && (
                      <p className="mt-1.5 text-[13px] font-semibold text-danger">{errors.service}</p>
                    )}
                    <div className="mt-5 rounded-2xl bg-teal-soft p-4 text-sm leading-6 text-navy">
                      <span className="flex items-center gap-2 font-bold">
                        <Star size={15} className="fill-orange text-orange" aria-hidden="true" />
                        {getCategoryName(artisan.primaryServiceCategory)} · {artisan.serviceLocation}
                      </span>
                      <span className="mt-1 block text-ink/70">
                        Starting rate {formatStartingPrice(artisan.startingPrice)}. Final quote
                        depends on the job details.
                      </span>
                    </div>
                  </div>
                )}

                {step === 1 && (
                  <div>
                    <label htmlFor="job-description" className="block text-sm font-bold text-navy">
                      Describe the job
                    </label>
                    <textarea
                      id="job-description"
                      rows={4}
                      value={description}
                      onChange={(e) => {
                        setDescription(e.target.value);
                        setErrors({});
                      }}
                      placeholder="e.g. Kitchen tap is dripping and the pipe under the sink is leaking…"
                      className="field mt-2 resize-y"
                    />
                    {errors.description && (
                      <p className="mt-1.5 text-[13px] font-semibold text-danger">
                        {errors.description}
                      </p>
                    )}

                    <label htmlFor="preferred-date" className="mt-5 block text-sm font-bold text-navy">
                      Preferred date <span className="font-medium text-muted">(optional)</span>
                    </label>
                    <div className="relative mt-2">
                      <CalendarDays
                        size={17}
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-teal-dark"
                        aria-hidden="true"
                      />
                      <input
                        id="preferred-date"
                        type="date"
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="field !pl-11"
                      />
                    </div>
                    <p className="mt-1.5 text-xs leading-5 text-muted">
                      Scheduling is confirmed between you and the artisan. This
                      date is a preference, not a guarantee.
                    </p>

                    <div className="mt-5 rounded-2xl border-2 border-dashed border-navy/20 bg-ivory/60 p-4">
                      <label htmlFor="diagnosis-photo" className="flex items-center gap-2 text-sm font-bold text-navy">
                        <Camera size={16} className="text-teal-dark" aria-hidden="true" />
                        Snap-to-Diagnose photo <span className="font-medium text-muted">(optional)</span>
                      </label>
                      <p className="mt-1 text-xs text-muted">
                        Attach a quick photo of the fault so {name.split(" ")[0]} brings the right parts on the first visit.
                      </p>
                      <input
                        id="diagnosis-photo"
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoSelect}
                        className="mt-2.5 block w-full text-xs text-navy"
                      />
                      {errors.photo && (
                        <p className="mt-1 text-xs font-semibold text-danger">{errors.photo}</p>
                      )}
                      {diagnosisPhotoUrl && (
                        <img
                          src={diagnosisPhotoUrl}
                          alt="Fault preview"
                          className="mt-3 max-h-40 rounded-xl border-2 border-navy/15 object-cover"
                        />
                      )}
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div>
                    <label htmlFor="service-location" className="block text-sm font-bold text-navy">
                      Where is the job?
                    </label>
                    <div className="relative mt-2">
                      <MapPin
                        size={17}
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-teal-dark"
                        aria-hidden="true"
                      />
                      <input
                        id="service-location"
                        type="text"
                        value={location}
                        onChange={(e) => {
                          setLocation(e.target.value);
                          setErrors({});
                        }}
                        placeholder="e.g. Lekki, Lagos"
                        list="lagos-locations"
                        className="field !pl-11"
                      />
                      <datalist id="lagos-locations">
                        {SAMPLE_LOCATIONS.map((loc) => (
                          <option key={loc} value={loc} />
                        ))}
                      </datalist>
                    </div>
                    {errors.location && (
                      <p className="mt-1.5 text-[13px] font-semibold text-danger">{errors.location}</p>
                    )}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {SAMPLE_LOCATIONS.slice(0, 4).map((loc) => (
                        <button
                          key={loc}
                          type="button"
                          onClick={() => setLocation(loc)}
                          className={`chip text-xs ${location === loc ? "chip-active" : ""}`}
                        >
                          {loc}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div>
                    <h2 className="text-sm font-extrabold uppercase tracking-[0.12em] text-muted">
                      Review your request
                    </h2>
                    <dl className="mt-3 divide-y-2 divide-dashed divide-navy/10 rounded-2xl border-2 border-line bg-ivory/50">
                      <div className="flex justify-between gap-4 px-4 py-3">
                        <dt className="text-sm text-muted">Service</dt>
                        <dd className="text-right text-sm font-bold text-navy">{service || "—"}</dd>
                      </div>
                      <div className="px-4 py-3">
                        <dt className="text-sm text-muted">Job details</dt>
                        <dd className="mt-1 text-sm font-medium leading-6 text-navy">
                          {description || "—"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 px-4 py-3">
                        <dt className="text-sm text-muted">Location</dt>
                        <dd className="text-right text-sm font-bold text-navy">{location || "—"}</dd>
                      </div>
                      <div className="flex justify-between gap-4 px-4 py-3">
                        <dt className="text-sm text-muted">Preferred date</dt>
                        <dd className="text-right text-sm font-bold text-navy">
                          {preferredDate || "Flexible"}
                        </dd>
                      </div>
                    </dl>

                    {needsAuth && (
                      <div className="mt-5 rounded-2xl border-2 border-navy bg-teal-soft p-4">
                        <p className="text-sm font-bold text-navy">
                          Sign in to send this request
                        </p>
                        <p className="mt-1 text-sm leading-6 text-ink/75">
                          We&apos;ll bring you right back to this booking after
                          you sign in.
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <Link
                            href={`/login?next=${encodeURIComponent(`/book/${artisan.id}`)}`}
                            className="btn btn-primary !min-h-[44px] !py-2.5 text-sm"
                          >
                            Sign in
                          </Link>
                          <Link
                            href={`/register/customer?next=${encodeURIComponent(`/book/${artisan.id}`)}`}
                            className="btn btn-outline !min-h-[44px] !py-2.5 text-sm"
                          >
                            Create an account
                          </Link>
                        </div>
                      </div>
                    )}

                    {wrongRole && (
                      <div className="mt-5 rounded-2xl border-2 border-orange/40 bg-orange/10 p-4 text-sm leading-6 text-ink">
                        You&apos;re signed in as a {user?.role}. Service requests
                        can only be sent from a customer account.
                      </div>
                    )}

                    {submitError && (
                      <div className="mt-5 rounded-2xl border-2 border-danger/30 bg-danger-soft p-4 text-sm font-semibold text-danger">
                        {submitError}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Nav buttons */}
              <div className="mt-7 flex items-center justify-between gap-3 border-t-2 border-navy/10 pt-5">
                {step > 0 ? (
                  <button type="button" onClick={goBack} className="btn btn-outline">
                    <ArrowLeft size={16} aria-hidden="true" />
                    Back
                  </button>
                ) : (
                  <span />
                )}

                {step < STEPS.length - 1 ? (
                  <button type="button" onClick={goNext} className="btn btn-primary">
                    Continue
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={submitting || needsAuth || wrongRole || !isAuthenticated}
                    className="btn btn-primary"
                  >
                    {submitting ? "Sending request…" : "Send request"}
                    {!submitting && <ArrowRight size={16} aria-hidden="true" />}
                  </button>
                )}
              </div>
            </div>

            <p className="mode-pill mt-4">
              Mode: {getMode()} —{" "}
              {getMode() === "mock"
                ? "Sample data only; no real bookings, emails or payments."
                : "Connected to backend."}
            </p>
          </div>

          {/* Artisan summary */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-[28px] border-2 border-navy bg-white p-6 shadow-brutal">
              <div className="flex items-center gap-4">
                <ArtisanAvatar artisan={artisan} size="md" />
                <div className="min-w-0">
                  <p className="font-display text-lg font-extrabold tracking-[-0.02em] text-navy">
                    {name}
                  </p>
                  <p className="text-sm text-muted">
                    {getCategoryName(artisan.primaryServiceCategory)}
                  </p>
                  {verified && <VerificationBadge className="mt-1.5" />}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 border-t-2 border-dashed border-navy/10 pt-5 text-sm">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.1em] text-muted">
                    From
                  </p>
                  <p className="mt-0.5 font-extrabold text-navy">
                    {formatStartingPrice(artisan.startingPrice)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.1em] text-muted">
                    Location
                  </p>
                  <p className="mt-0.5 font-semibold text-navy">
                    {artisan.serviceLocation || "Lagos"}
                  </p>
                </div>
              </div>

              <ul className="mt-5 space-y-2 border-t-2 border-dashed border-navy/10 pt-5 text-xs leading-5 text-muted">
                <li className="flex gap-2">
                  <Clock size={15} className="mt-0.5 shrink-0 text-teal-dark" aria-hidden="true" />
                  Requests are usually answered within a day
                </li>
                <li className="flex gap-2">
                  <ShieldCheck size={15} className="mt-0.5 shrink-0 text-teal-dark" aria-hidden="true" />
                  Pay the artisan directly after completion. You can try Base Sepolia escrow in your dashboard with test ETH.
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
