
import { LinkResult, RiskStatus } from "./types";

const SAFE_DOMAINS = [
  'google.com', 'github.com', 'microsoft.com', 'apple.com', 
  'linkedin.com', 'twitter.com', 'facebook.com', 'amazon.com',
  'netflix.com', 'wikipedia.org', 'youtube.com', 'instagram.com',
  'stackoverflow.com', 'npm.js.com', 'vercel.com', 'nextjs.org'
];

const SUSPICIOUS_TLDS = ['.xyz', '.tk', '.ml', '.ga', '.cf', '.gq', '.top', '.pw', '.bid', '.loan', '.monster'];
const SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'rebrand.ly', 'is.gd', 'buff.ly', 'ow.ly', 'bit.do'];
const BRAND_KEYWORDS = [
  'paypal', 'google', 'apple', 'amazon', 'bank', 'secure', 'login', 'verify', 'account', 'update',
  'gift', 'win', 'prize', 'bonus', 'claim', 'urgent', 'action', 'suspended', 're-verify', 'wallet',
  'crypto', 'binance', 'coinbase', 'metamask', 'netflix', 'microsoft', 'office365'
];

export function extractUrls(text: string): string[] {
  const urlRegex = /(?:https?:\/\/|www\.)[a-zA-Z0-9-._~:/?#[\]@!$&'()*+,;=%]+/g;
  const matches = text.match(urlRegex);
  if (!matches) return [];
  const normalized = matches.map(u => u.startsWith('www.') ? `https://${u}` : u);
  return Array.from(new Set(normalized));
}

export function analyzeLink(url: string): LinkResult {
  let riskScore = 0;
  let reasons: string[] = [];
  let status: RiskStatus = 'safe';
  const scannedAt = new Date().toISOString();

  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();
    const domainParts = hostname.split('.');
    
    // Whitelist check
    const isWhitelisted = SAFE_DOMAINS.some(d => hostname === d || hostname.endsWith('.' + d));
    
    if (isWhitelisted) {
      return {
        url,
        status: 'safe',
        riskScore: 0,
        reasons: ["Verified legitimate domain."],
        domain: hostname,
        scannedAt
      };
    }

    // Rule: IP address instead of domain
    const ipRegex = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/;
    if (ipRegex.test(hostname)) {
      riskScore += 40;
      reasons.push("Uses an IP address instead of a domain name.");
    }

    // Rule: URL Shorteners
    if (SHORTENERS.some(s => hostname === s || hostname.endsWith('.' + s))) {
      riskScore += 30;
      reasons.push("Uses a known URL shortener service.");
    }

    // Rule: Homograph / Punycode
    if (hostname.startsWith('xn--')) {
      riskScore += 50;
      reasons.push("Punycode/Homograph attack pattern detected.");
    }

    // Rule: Excessive subdomains
    if (domainParts.length > 3) {
      riskScore += 20;
      reasons.push("Deeply nested subdomains (more than 3 levels).");
    }

    // Rule: Suspicious TLDs
    if (SUSPICIOUS_TLDS.some(tld => hostname.endsWith(tld))) {
      riskScore += 25;
      reasons.push(`Uses a suspicious or high-risk TLD (.${hostname.split('.').pop()}).`);
    }

    // Rule: Misleading brand keywords
    if (BRAND_KEYWORDS.some(word => hostname.includes(word))) {
      riskScore += 45;
      reasons.push("Contains high-risk brand keywords in the hostname.");
    }

    // Rule: Long URL
    if (url.length > 200) {
      riskScore += 15;
      reasons.push("Exceptionally long URL (over 200 characters).");
    }

    // Rule: Multiple redirects encoded
    if ((url.match(/https?%3A%2F%2F/gi) || []).length > 0) {
      riskScore += 20;
      reasons.push("Contains multiple encoded redirects.");
    }

    // Rule: HTTP (not HTTPS)
    if (urlObj.protocol === 'http:') {
      riskScore += 20;
      reasons.push("Unsecured protocol (HTTP).");
    }

    // Final Status Determination
    if (riskScore >= 60) status = 'dangerous';
    else if (riskScore >= 26) status = 'suspicious';
    else status = 'safe';

    if (reasons.length === 0) {
      reasons.push("No significant threats detected.");
    }

    return {
      url,
      status,
      riskScore: Math.min(riskScore, 100),
      reasons,
      domain: hostname,
      scannedAt
    };

  } catch (e) {
    return {
      url,
      status: 'dangerous',
      riskScore: 100,
      reasons: ["Malformed URL or invalid structure."],
      domain: "unknown",
      scannedAt
    };
  }
}
