import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import CipherDemo from "@/components/CipherDemo";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Cipher Demo — Caesar & Vigenère Cipher Educational Tool",
  description:
    "Educational demonstration of Caesar and Vigenère ciphers. Learn how historical encryption works and why it's not secure for modern use.",
};

export default function DemoPage() {
  return (
    <main className="min-h-screen flex flex-col">
      <Navbar />

      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-xs text-foreground/50 hover:text-foreground/70 transition-colors mb-6"
        >
          <ArrowLeft className="w-3 h-3" />
          Back to Link Scanner
        </Link>

        <CipherDemo />
      </div>

      <footer className="border-t border-border py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-xs text-foreground/30">
            &copy; 2026 LinkGuard. All rights reserved.
          </p>
          <p className="text-xs text-foreground/20 mt-1">
            Design by Naila, Arooj &amp; Adnan
          </p>
        </div>
      </footer>
    </main>
  );
}
