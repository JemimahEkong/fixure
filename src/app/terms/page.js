import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Terms of Service",
  description: "Terms of Service for using the Fixure artisan-booking marketplace.",
};

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main className="bg-ivory py-14 sm:py-20">
        <div className="container-x max-w-3xl">
          <div className="rounded-[32px] border-2 border-navy bg-white p-6 shadow-brutal sm:p-10">
            <p className="chip bg-teal-soft">Legal</p>
            <h1 className="mt-4 type-page text-navy">Terms of Service</h1>
            <p className="mt-2 text-sm text-muted">Last updated: December 2026</p>

            <div className="mt-8 space-y-6 text-[15px] leading-7 text-ink/80">
              <section>
                <h2 className="type-h3 text-navy">1. About Fixure</h2>
                <p className="mt-2">
                  Fixure is a Nigerian artisan-booking marketplace that connects customers with
                  independently verified tradespeople for home repair and maintenance services.
                  Artisans are independent service providers and not employees of Fixure.
                </p>
              </section>

              <section>
                <h2 className="type-h3 text-navy">2. Accounts &amp; Verification</h2>
                <p className="mt-2">
                  You must provide accurate information when creating a customer or artisan account
                  and verify your email address before signing in. Artisan accounts remain pending
                  and cannot receive bookings until reviewed and approved by Fixure administrators.
                </p>
              </section>

              <section>
                <h2 className="type-h3 text-navy">3. Quotations &amp; MVP Direct Payments</h2>
                <p className="mt-2">
                  Artisans submit itemized quotations (labor, materials, and validity period) before
                  work begins. For the current Fixure MVP, online escrow is not yet active:
                  customers pay artisans directly upon confirming that work has been completed to
                  their satisfaction. Fixure does not hold customer funds during this phase.
                </p>
              </section>

              <section>
                <h2 className="type-h3 text-navy">4. Cancellations &amp; Disputes</h2>
                <p className="mt-2">
                  Customers may cancel a booking before work starts. If a problem arises during or
                  after a job, either party may open a dispute on Fixure for administrative review.
                  Abusive behavior, fraudulent verification documents, or repeated no-shows may
                  result in account suspension.
                </p>
              </section>

              <section>
                <h2 className="type-h3 text-navy">5. Contact</h2>
                <p className="mt-2">
                  Questions about these terms? Email{" "}
                  <a href="mailto:mynavioadmin@gmail.com" className="font-bold text-teal-dark underline">
                    mynavioadmin@gmail.com
                  </a>{" "}
                  or review our{" "}
                  <Link href="/privacy" className="font-bold text-teal-dark underline">
                    Privacy Policy
                  </Link>
                  .
                </p>
              </section>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
