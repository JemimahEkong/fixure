import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import RoleGuard from "@/components/RoleGuard";

export default function CustomerLayout({ children }) {
  return (
    <>
      <Navbar />
      <RoleGuard allowedRoles={["customer"]}>{children}</RoleGuard>
      <Footer />
    </>
  );
}