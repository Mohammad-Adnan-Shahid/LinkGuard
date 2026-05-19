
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

      <footer className="border-t border-border bg-foreground/[0.01] py-12 mt-auto transition-colors">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-foreground/20 text-[10px] font-mono uppercase tracking-[0.3em]">
            © 2026 LINKGUARD SECURITY PROTOCOL // TERMINAL v1.0.4
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-4">
            <a href="#" className="text-foreground/20 hover:text-neon-green text-[9px] uppercase tracking-widest transition-colors font-bold">Privacy Policy</a>
            <a href="#" className="text-foreground/20 hover:text-neon-green text-[9px] uppercase tracking-widest transition-colors font-bold">Security Standards</a>
            <a href="#" className="text-foreground/20 hover:text-neon-green text-[9px] uppercase tracking-widest transition-colors font-bold">Contact Node</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
