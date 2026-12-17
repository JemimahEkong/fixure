import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import ServiceCategories from "@/components/ServiceCategories";
import FeaturedArtisans from "@/components/FeaturedArtisans";
import TrustSection from "@/components/TrustSection";
import HowItWorks from "@/components/HowItWorks";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-navy focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-ivory"
      >
        Skip to content
      </a>

      <Navbar />

      <main id="main" className="flex flex-1 flex-col">
        <HeroSection />
        <ServiceCategories />
        <FeaturedArtisans />
        <TrustSection />
        <HowItWorks />
      </main>

      <Footer />
    </>
  );
}
