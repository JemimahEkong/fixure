import ForgotPasswordForm from "@/features/authentication/components/ForgotPasswordForm";

export const metadata = {
  title: "Forgot password",
  description: "Request a secure password reset link for your Fixure account.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
