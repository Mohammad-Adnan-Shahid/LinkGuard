import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login — LinkGuard",
  description: "Authenticate to access the LinkGuard threat analysis terminal.",
  robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
