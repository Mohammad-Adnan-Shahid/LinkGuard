import { LinkResult, RiskStatus } from "./types";

const SAFE_DOMAINS = [
  "google.com",
  "github.com",
  "microsoft.com",
  "apple.com",
  "linkedin.com",
  "twitter.com",
  "x.com",
  "facebook.com",
  "instagram.com",
  "amazon.com",
  "netflix.com",
  "wikipedia.org",
  "youtube.com",
  "stackoverflow.com",
  "npmjs.com",
  "vercel.com",
  "nextjs.org",
  "cloudflare.com",
  "railway.app",
  "localhost",
];

const SUSPICIOUS_TLDS = [
  ".xyz",
  ".tk",
  ".ml",
  ".ga",
  ".cf",
  ".gq",
  ".top",
  ".pw",
  ".bid",
  ".loan",
  ".monster",
  ".work",
  ".info",
  ".club",
  ".online",
  ".site",
  ".website",
  ".biz",
  ".space",
  ".live",
  ".life",
];

const SHORTENERS = [
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "rebrand.ly",
  "is.gd",
  "buff.ly",
  "ow.ly",
  "bit.do",
  "cutt.ly",
  "rb.gy",
  "amzn.to",
  "ebay.to",
  "wp.me",
  "dlvr.it",
  "ift.tt",
  "goo.su",
  "clck.ru",
  "tiny.cc",
  "lnkd.in",
  "fb.watch",
  "youtu.be",
  "j.mp",
  "mcaf.ee",
  "ow.ly",
  "po.st",
  "q.gs",
  "s.co",
  "t.co",
];

const BRAND_KEYWORDS = [
  "paypal",
  "google",
  "apple",
  "amazon",
  "bank",
  "secure",
  "login",
  "verify",
  "account",
  "update",
  "gift",
  "win",
  "prize",
  "bonus",
  "claim",
  "urgent",
  "action",
  "suspended",
  "re-verify",
  "wallet",
  "crypto",
  "binance",
  "coinbase",
  "metamask",
  "netflix",
  "microsoft",
  "office365",
  "icloud",
  "itunes",
  "outlook",
  "hotmail",
  "yahoo",
  "chase",
  "wellsfargo",
  "citibank",
  "hsbc",
  "americanexpress",
  "visa",
  "mastercard",
];

const IP_REGEX = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;

const PUNYCODE_PREFIX = "xn--";

function getDomainParts(hostname: string): string[] {
  return hostname.toLowerCase().split(".");
}

function isWhitelistedDomain(hostname: string): boolean {
  const parts = getDomainParts(hostname);

  for (const safeDomain of SAFE_DOMAINS) {
    const safeParts = safeDomain.split(".");

    if (parts.length < safeParts.length) continue;

    const match = safeParts.every((part, i) => parts[parts.length - safeParts.length + i] === part);

    if (match) {
      return true;
    }
  }

  return false;
}

export function extractUrls(text: string): string[] {
  const urlRegex =
    /(?:https?:\/\/|www\.)[a-zA-Z0-9-._~:/?#[\]@!$&'()*+,;=%]+/gi;
  const matches = text.match(urlRegex);
  if (!matches) return [];
  const normalized = matches.map((u) =>
    u.toLowerCase().startsWith("www.") ? `https://${u}` : u
  );
  return Array.from(new Set(normalized));
}

export function analyzeLink(url: string): LinkResult {
  let riskScore = 0;
  const reasons: string[] = [];
  const scannedAt = new Date().toISOString();

  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();

    if (isWhitelistedDomain(hostname)) {
      return {
        url,
        status: "safe",
        riskScore: 0,
        reasons: ["Verified legitimate domain."],
        domain: hostname,
        scannedAt,
      };
    }

    if (IP_REGEX.test(hostname)) {
      riskScore += 40;
      reasons.push("Uses an IP address instead of a domain name.");
    }

    for (const shortener of SHORTENERS) {
      if (hostname === shortener || hostname.endsWith("." + shortener)) {
        riskScore += 30;
        reasons.push(`Uses a known URL shortener service (${shortener}).`);
        break;
      }
    }

    if (hostname.startsWith(PUNYCODE_PREFIX) || hostname.includes("." + PUNYCODE_PREFIX)) {
      riskScore += 50;
      reasons.push("Punycode/Homograph attack pattern detected.");
    }

    const domainParts = getDomainParts(hostname);
    if (domainParts.length > 4) {
      riskScore += 20;
      reasons.push(
        `Deeply nested subdomains (${domainParts.length} levels).`
      );
    }

    for (const tld of SUSPICIOUS_TLDS) {
      if (hostname.endsWith(tld)) {
        riskScore += 25;
        reasons.push(`Uses a high-risk TLD (${tld}).`);
        break;
      }
    }

    for (const keyword of BRAND_KEYWORDS) {
      if (hostname.includes(keyword)) {
        riskScore += 45;
        reasons.push(`Contains brand keyword "${keyword}" in hostname.`);
        break;
      }
    }

    if (url.length > 200) {
      riskScore += 15;
      reasons.push(`Long URL (${url.length} characters).`);
    }

    const encodedRedirects = (url.match(/https?%3A%2F%2F/gi) || []).length;
    if (encodedRedirects > 0) {
      riskScore += 20 * encodedRedirects;
      reasons.push(`Contains ${encodedRedirects} encoded redirect(s).`);
    }

    if (urlObj.protocol === "http:") {
      riskScore += 30;
      reasons.push("Unsecured protocol (HTTP without SSL/TLS).");
    }

    const queryParams = urlObj.searchParams;
    const suspiciousQueryNames = ["url", "redirect", "goto", "link", "next", "r", "u", "return"];
    for (const [key, value] of queryParams.entries()) {
      if (suspiciousQueryNames.includes(key.toLowerCase())) {
        if (value && (value.startsWith("http") || value.includes("://"))) {
          riskScore += 25;
          reasons.push(`Suspicious redirect parameter: ?${key}=...`);
          break;
        }
      }
    }

    let status: RiskStatus;
    if (riskScore >= 60) status = "dangerous";
    else if (riskScore >= 26) status = "suspicious";
    else status = "safe";

    if (reasons.length === 0) {
      reasons.push("No significant threats detected.");
    }

    return {
      url,
      status,
      riskScore: Math.min(riskScore, 100),
      reasons,
      domain: hostname,
      scannedAt,
    };
  } catch (e) {
    return {
      url,
      status: "dangerous",
      riskScore: 100,
      reasons: ["Malformed URL or invalid structure."],
      domain: "unknown",
      scannedAt,
    };
  }
}

export function mergeWithVirusTotalResult(
  heuristicResult: LinkResult,
  vtResult: VirusTotalAnalysis | null
): LinkResult {
  if (!vtResult) return heuristicResult;

  let { riskScore, reasons, status } = heuristicResult;

  if (vtResult.malicious > 0) {
    riskScore = Math.max(riskScore, 95);
    reasons = [
      `VirusTotal: ${vtResult.malicious} security vendors flagged this as malicious.`,
      ...reasons.filter((r) => !r.startsWith("VirusTotal:")),
    ];
    status = "dangerous";
  } else if (vtResult.suspicious > 0) {
    riskScore = Math.max(riskScore, 50);
    reasons = [
      `VirusTotal: ${vtResult.suspicious} vendor(s) flagged this as suspicious.`,
      ...reasons.filter((r) => !r.startsWith("VirusTotal:")),
    ];
    if (riskScore >= 60) status = "dangerous";
    else if (riskScore >= 26) status = "suspicious";
  } else if (vtResult.harmless > 5) {
    if (riskScore < 30) {
      reasons = [
        `VirusTotal: ${vtResult.harmless} vendors confirmed safe.`,
        ...reasons.filter((r) => r !== "No significant threats detected."),
      ];
    }
  }

  return {
    ...heuristicResult,
    riskScore: Math.min(riskScore, 100),
    reasons,
    status,
  };
}

export interface VirusTotalAnalysis {
  malicious: number;
  suspicious: number;
  harmless: number;
  undetected: number;
  timeout: number;
  urlId?: string;
  lastAnalysisDate?: string;
}
