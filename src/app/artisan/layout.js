import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import RoleGuard from "@/components/RoleGuard";

export default function ArtisanLayout({ children }) {
  return (
    <>
      <Navbar />
      <RoleGuard allowedRoles={["artisan"]}>{children}</RoleGuard>
      <Footer />
    </>
  );
}