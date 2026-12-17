import AuthCallbackView from "@/features/authentication/components/AuthCallbackView";

export const metadata = {
  title: "Authentication callback",
  description: "Reserved callback route for a future Fixure identity provider integration.",
};

export default function AuthCallbackPage() {
  return <AuthCallbackView />;
}
