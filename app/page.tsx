import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import LinkScanner from "@/components/LinkScanner";

export const metadata: Metadata = {
  title: "LinkGuard — Suspicious Link Detector | Protect Your Network",
  description: "Scan and detect suspicious, phishing, and dangerous links in text, documents, and webpages. Free real-time link analysis tool powered by advanced heuristics.",
  openGraph: {
    title: "LinkGuard — Suspicious Link Detector",
    description: "Detect threats. Protect your network. Advanced real-time link analysis.",
    images: ["/og-image.png"],
  },
};

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col">
      <Navbar />
      
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-8">
        <LinkScanner />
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
