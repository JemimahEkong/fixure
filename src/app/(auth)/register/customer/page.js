import CustomerRegistrationForm from "@/features/authentication/components/CustomerRegistrationForm";

export const metadata = {
  title: "Customer registration",
  description: "Create a Fixure customer account to find skilled, verified artisans.",
};

export default function CustomerRegisterPage() {
  return <CustomerRegistrationForm />;
}
