# LinkGuard

LinkGuard is a web application that detects suspicious, phishing, and dangerous links in real time. Paste raw text, upload a document (PDF/DOCX), or submit a webpage URL — LinkGuard extracts every link and scores each one for risk using local heuristics and, optionally, the VirusTotal API.

> Built as an academic project by Naila, Arooj & Adnan.

## Features

- **Multi-input scanning** — analyze links from:
  - Pasted text (up to 50,000 characters)
  - Uploaded PDF/DOCX documents (up to 10 MB)
  - Any webpage URL (fetched server-side with `http → https`/`www` retry and SSL error detection, up to 100 links)
- **Risk scoring engine** (`lib/analyzer.ts`) — per-link heuristic score (0–100) covering:
  - Whitelisted domains (Google, GitHub, etc.)
  - High-risk TLDs (`.xyz`, `.tk`, `.top`, ...)
  - Known URL shorteners
  - Punycode/homograph and IP-address hostnames
  - Brand-keyword impersonation (paypal, bank, verify, ...)
  - Encoded redirects, suspicious query params, plain HTTP, deep subdomains, long URLs
  - Final verdicts: `safe`, `suspicious`, `dangerous`
- **VirusTotal enrichment** (`lib/virustotal.ts`) — optional API v3 integration with report caching; malicious vendor flags force a dangerous verdict
- **User accounts** — register/login with bcrypt-hashed passwords and JWT sessions (`lg_session` cookie, 24h expiry); scanning requires a logged-in user, enforced by middleware on all `/api/scan/*` routes
- **Rate limiting** — per-IP sliding window (default 10 scans/min, 5 logins/min)
- **Cipher demo** — an educational Caesar & Vigenère cipher playground at `/demo`
- **Dark/light theming**, animated particle background, and responsive UI

## Tech Stack

- **Next.js 16** (App Router) · **React 19** · **TypeScript 5**
- **Tailwind CSS 4** + PostCSS · **next-themes** · **framer-motion** · **lucide-react**
- **bcryptjs** (password hashing) · **jose** (JWTs) · **zod** (validation) · **lru-cache** (rate limiting/caching)
- **cheerio** (HTML parsing) · **mammoth** + **pdf-parse/pdfjs-dist** (DOCX/PDF text extraction)
- **axios** (VirusTotal + webpage fetching) · **react-dropzone** (file uploads)
- Deployable on **Railway** (`railway.json`); requires **Node >= 20**

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Create a `.env` file from `.env.example`, then run in production mode:

```bash
npm run build
npm start
```

Other scripts: `npm run lint` (ESLint).

## Environment Variables

| Variable | Description | Required |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Public app URL | No |
| `JWT_SECRET` | Session signing secret (min 32 chars). Falls back to an insecure in-code secret if unset | Recommended |
| `VIRUSTOTAL_API_KEY` | Enables VirusTotal enrichment; skipped when absent | No |
| `MAX_FILE_SIZE_MB` | Max document upload size (default `10`) | No |
| `RATE_LIMIT_PER_MINUTE` | Scan rate limit per IP (default `10`) | No |
| `DATA_DIR` | Directory for the user store (default `data`) | No |

## Project Structure

```
app/
├── page.tsx            # Home — hero + LinkScanner
├── login/              # Login page
├── register/           # Registration page
├── demo/               # Cipher demo page
└── api/
    ├── scan/           # POST text / document / webpage, GET health
    └── auth/           # POST register / login / logout, GET me
components/             # Scanner, results, auth, navbar, theming, etc.
lib/
├── analyzer.ts         # URL extraction + heuristic risk scoring
├── virustotal.ts       # VirusTotal API v3 client with caching
├── auth.ts             # bcrypt hashing + JWT sign/verify
├── rate-limiter.ts     # Per-IP sliding-window limiter
└── cipher-demo.ts      # Caesar & Vigenère cipher utilities
data/users.json         # JSON-file user store (no database)
middleware.ts           # Route protection + security
```

## Security Notes

- The user store is a JSON file (`data/users.json`) — suitable for demos, not multi-instance production.
- `data/users.json` ships with demo accounts (including a legacy plaintext password migrated to bcrypt on first login). Replace or remove these before going live.
- A `JWT_SECRET` is strongly recommended; without it, sessions are invalidated on every restart.

## Learn More

- [Next.js Documentation](https://nextjs.org/docs) — learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) — an interactive Next.js tutorial.

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme). This project also ships a `railway.json` for deployment on [Railway](https://railway.app).