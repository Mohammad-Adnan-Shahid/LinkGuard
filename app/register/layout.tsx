import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Register — LinkGuard",
  description: "Create your LinkGuard account to begin scanning threats.",
  robots: { index: false, follow: false },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
