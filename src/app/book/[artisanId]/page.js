"use client";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { marketplace } from "@/features/marketplace/marketplace-service";
import ArtisanCard from "@/components/ArtisanCard";
import LocationSelector from "@/components/LocationSelector";
import { getBookingStatusMeta } from "@/features/marketplace/constants/marketplace";

export default function ArtisanBookingPage() {
  const { artisanId } = useParams();
  const [artisan, setArtisan] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [statusMeta, setStatusMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        setArtisan(await marketplace.getArtisan(artisanId));
        const all = await marketplace.getBookings({ artisanId });
        setBookings(all);
        if (all.length > 0) {
          setStatusMeta(getBookingStatusMeta(all[all.length - 1].status));
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load booking");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [artisanId]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-teal border-t-transparent" />
        <span className="ml-4">Loading artisan booking details…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-100 text-red-800 rounded-lg">
        <p>{error}</p>
      </div>
    );
  }

  if (!artisan) {
    return (
      <div className="p-6">
        <p className="text-muted">Artisan not found.</p>
      </div>
    );
  }

  return (
    <section className="py-20 bg-ivory">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <ArtisanCard artisan={artisan} />

          {/* Booking history / current status */}
          <div>
            <h2 className="font-display text-2xl font-semibold text-navy mb-4">
              Booking activity
            </h2>
            {bookings.length === 0
              ? <p className="text-muted">No bookings found for this artisan.</p>
              : (
                <>
                  {bookings.map((b) => (
                    <div
                      key={b.id}
                      className="rounded-2xl border border-line bg-white p-4 shadow-lift mb-3"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className={`text-sm font-medium ${
                            b.status === "COMPLETED"
                              ? "text-success"
                              : b.status === "CANCELLED"
                                ? "text-muted"
                                : b.status === "DISPUTED"
                                  ? "text-danger"
                                  : "text-teal"
                          }`}
                        >
                          {b.status}
                        </span>
                        <span className="text-xs text-muted ml-auto">
                          {new Date(b.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-muted">
                        Category: {b.serviceCategory || "—"}
                        {" · " + (b.serviceLocation || "—")}
                      </p>
                      <p className="text-sm font-medium text-navy">
                        Quote: ${b.quote?.amount || "—"}
                      </p>
                      <p className="text-xs text-muted">
                        Status meta: {statusMeta?.label || "—"}
                      </p>
                    </div>
                  ))}
                </>
              )}
          </div>
        </div>
      </div>
    </section>
  );
}