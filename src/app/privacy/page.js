import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Privacy Policy",
  description: "How Fixure collects, protects, and uses your personal data and verification documents.",
};

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main className="bg-ivory py-14 sm:py-20">
        <div className="container-x max-w-3xl">
          <div className="rounded-[32px] border-2 border-navy bg-white p-6 shadow-brutal sm:p-10">
            <p className="chip bg-teal-soft">Legal</p>
            <h1 className="mt-4 type-page text-navy">Privacy Policy</h1>
            <p className="mt-2 text-sm text-muted">Last updated: December 2026</p>

            <div className="mt-8 space-y-6 text-[15px] leading-7 text-ink/80">
              <section>
                <h2 className="type-h3 text-navy">1. Information We Collect</h2>
                <p className="mt-2">
                  We collect your name, email address, phone number, service location, booking
                  details, and — for artisans applying for verification — government-issued ID or
                  trade credentials.
                </p>
              </section>

              <section>
                <h2 className="type-h3 text-navy">2. Private Verification Documents</h2>
                <p className="mt-2">
                  Artisan identity documents are stored privately and are never exposed on public
                  profiles. Access is strictly restricted to the uploading artisan and authorized
                  Fixure administrators for verification and safety review.
                </p>
              </section>

              <section>
                <h2 className="type-h3 text-navy">3. Public vs. Private Contact Information</h2>
                <p className="mt-2">
                  Artisan emails and phone numbers are never publicly exposed in the marketplace
                  directory. Customer details are only visible to the specific artisan assigned to
                  their booking and to Fixure administrators.
                </p>
              </section>

              <section>
                <h2 className="type-h3 text-navy">4. Security &amp; Sessions</h2>
                <p className="mt-2">
                  Passwords are hashed using strong salted scrypt cryptography. Authentication
                  sessions use encrypted HttpOnly cookies and are never stored in browser
                  localStorage.
                </p>
              </section>

              <section>
                <h2 className="type-h3 text-navy">5. Data Requests &amp; Deletion</h2>
                <p className="mt-2">
                  Under the Nigeria Data Protection Act (NDPA), you may request access to,
                  correction of, or deletion of your account data at any time by emailing{" "}
                  <a href="mailto:mynavioadmin@gmail.com" className="font-bold text-teal-dark underline">
                    mynavioadmin@gmail.com
                  </a>
                  . See also our{" "}
                  <Link href="/terms" className="font-bold text-teal-dark underline">
                    Terms of Service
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
