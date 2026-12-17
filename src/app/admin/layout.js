import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import RoleGuard from "@/components/RoleGuard";

export default function AdminLayout({ children }) {
  return (
    <>
      <Navbar />
      <RoleGuard allowedRoles={["admin"]}>{children}</RoleGuard>
      <Footer />
    </>
  );
}