import { Plus_Jakarta_Sans } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext";
import TelesalesConcierge from "@/components/TelesalesConcierge";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(process.env.APP_URL || "https://fixure-app.vercel.app"),
  title: {
    default: "Fixure — Find skilled hands. Get the job done right.",
    template: "%s | Fixure",
  },
  description:
    "Fixure connects homeowners with verified, accountable artisans for plumbing, electrical repairs, AC repairs, painting, carpentry, cleaning and mechanics.",
  keywords: [
    "Fixure",
    "artisans",
    "home services",
    "plumbing",
    "electrical repairs",
    "AC repairs",
    "painting",
    "carpentry",
    "cleaning",
    "verified tradespeople",
  ],
  applicationName: "Fixure",
  openGraph: {
    title: "Fixure — Find skilled hands. Get the job done right.",
    description:
      "Book verified, accountable artisans for home repairs and projects — with upfront quotes and a job history you can check.",
    siteName: "Fixure",
    type: "website",
  },
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body>
        <AuthProvider>
          {children}
          <TelesalesConcierge />
        </AuthProvider>
      </body>
    </html>
  );
}
