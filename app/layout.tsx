
import type { Metadata, Viewport } from "next";
import { Space_Grotesk, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider } from "@/components/AuthProvider";
import ParticleBackground from "@/components/ParticleBackground";
import Script from "next/script";

const spaceGrotesk = Space_Grotesk({ 
  subsets: ["latin"], 
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"]
});
const ibmPlexMono = IBM_Plex_Mono({ 
  subsets: ["latin"], 
  variable: "--font-mono",
  weight: ["400", "500", "600", "700"]
});

export const viewport: Viewport = {
  themeColor: "#0a0f1e",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "LinkGuard — Suspicious Link Detector | Protect Your Network",
  description: "Scan and detect suspicious, phishing, and dangerous links in text, documents, and webpages. Free real-time link analysis tool powered by advanced heuristics.",
  keywords: ["suspicious link detector", "phishing link checker", "URL scanner", "malicious link detection", "link safety checker", "cybersecurity tool"],
  authors: [{ name: "LinkGuard Security Team" }],
  metadataBase: new URL("https://linkguard.cybersecurity.app"),
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: "LinkGuard — Suspicious Link Detector",
    description: "Detect threats. Protect your network. Advanced real-time link analysis.",
    url: "https://linkguard.cybersecurity.app",
    siteName: "LinkGuard",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "LinkGuard Security Banner",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "LinkGuard — Suspicious Link Detector",
    description: "Scan and detect phishing links in real-time.",
    images: ["/og-image.png"],
  },
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "LinkGuard",
    "description": "Scan and detect suspicious, phishing, and dangerous links in text, documents, and webpages.",
    "applicationCategory": "SecurityApplication",
    "operatingSystem": "Any",
    "url": "https://linkguard.cybersecurity.app",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    }
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script
          id="json-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body suppressHydrationWarning className={`${spaceGrotesk.variable} ${ibmPlexMono.variable} font-sans min-h-screen antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <AuthProvider>
            <div className="relative z-10">
              {children}
            </div>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
