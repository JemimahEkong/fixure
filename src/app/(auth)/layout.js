export const metadata = {
  title: {
    default: "Account",
    template: "%s | Fixure",
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function AuthLayout({ children }) {
  return children;
}
