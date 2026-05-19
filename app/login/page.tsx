"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Shield, Eye, EyeOff, Loader2, Terminal, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ThemeToggle from "@/components/ThemeToggle";

// Inner component uses useSearchParams — must be wrapped in Suspense
function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isExpired = searchParams.get("expired") === "true";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scanProgress, setScanProgress] = useState(0);
  const usernameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    usernameRef.current?.focus();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setError(null);
    setIsLoading(true);
    setScanProgress(0);

    const progressInterval = setInterval(() => {
      setScanProgress((p) => (p < 85 ? p + 5 : p));
    }, 80);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      clearInterval(progressInterval);
      setScanProgress(100);
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Authentication failed.");
        setScanProgress(0);
        return;
      }

      await new Promise((r) => setTimeout(r, 300));
      router.push("/");
      router.refresh();
    } catch {
      clearInterval(progressInterval);
      setScanProgress(0);
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative px-4 py-12">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-neon-green/5 blur-[140px] rounded-full -z-10 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Session expired banner */}
        <AnimatePresence>
          {isExpired && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 flex items-center gap-3 bg-danger/10 border border-danger/30 text-danger rounded-xl px-4 py-3 text-sm font-medium"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Session expired. Please log in again.
            </motion.div>
          )}
        </AnimatePresence>

        {/* Card */}
        <div className="bg-card-bg backdrop-blur-xl rounded-2xl glow-border shadow-2xl overflow-hidden">
          {/* Animated progress bar */}
          <div className="h-0.5 bg-foreground/5 w-full">
            <motion.div
              className="h-full bg-neon-green"
              style={{ width: `${scanProgress}%` }}
              transition={{ duration: 0.15 }}
            />
          </div>

          <div className="p-8 sm:p-10">
            {/* Logo */}
            <div className="flex flex-col items-center mb-8">
              <motion.div
                animate={{
                  filter: [
                    "drop-shadow(0 0 6px rgba(0,255,136,0.3))",
                    "drop-shadow(0 0 14px rgba(0,255,136,0.6))",
                    "drop-shadow(0 0 6px rgba(0,255,136,0.3))",
                  ],
                }}
                transition={{ duration: 2.5, repeat: Infinity }}
              >
                <Shield className="w-12 h-12 text-neon-green mb-3" />
              </motion.div>
              <span className="text-2xl font-bold tracking-tighter text-foreground">
                LINK<span className="text-neon-green">GUARD</span>
              </span>
            </div>

            <div className="mb-8 text-center">
              <h1 className="text-xl font-bold text-foreground tracking-tight mb-1">Access Terminal</h1>
              <p className="text-sm text-foreground/50 font-mono">Authenticate to begin threat analysis</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Username */}
              <div>
                <label
                  htmlFor="username"
                  className="block text-xs font-bold uppercase tracking-widest text-foreground/40 mb-2"
                >
                  Username
                </label>
                <div className="relative">
                  <Terminal className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/30 pointer-events-none" />
                  <input
                    id="username"
                    ref={usernameRef}
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setError(null);
                    }}
                    placeholder="Enter your username"
                    className="w-full bg-foreground/[0.04] border border-border rounded-xl pl-10 pr-4 py-3 text-foreground font-mono text-sm focus:outline-none focus:border-neon-green/60 focus:ring-1 focus:ring-neon-green/20 transition-all"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-xs font-bold uppercase tracking-widest text-foreground/40 mb-2"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError(null);
                    }}
                    placeholder="Enter your password"
                    className="w-full bg-foreground/[0.04] border border-border rounded-xl px-4 pr-11 py-3 text-foreground font-mono text-sm focus:outline-none focus:border-neon-green/60 focus:ring-1 focus:ring-neon-green/20 transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/30 hover:text-foreground/70 transition-colors focus-ring rounded p-0.5"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Inline error */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="flex items-center gap-2 text-danger text-sm bg-danger/10 border border-danger/20 rounded-lg px-3 py-2"
                    role="alert"
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoading || !username || !password}
                className="w-full flex items-center justify-center gap-2 bg-neon-green text-white dark:text-black font-bold py-3.5 rounded-xl transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(0,255,136,0.15)] hover:shadow-[0_0_30px_rgba(0,255,136,0.3)] focus-ring mt-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    AUTHENTICATING...
                  </>
                ) : (
                  "AUTHENTICATE"
                )}
              </button>
            </form>

            <p className="text-center text-sm text-foreground/40 mt-6 font-mono">
              No account?{" "}
              <Link
                href="/register"
                className="text-neon-green hover:underline font-bold focus-ring rounded"
              >
                Register here →
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center text-[10px] text-foreground/20 font-mono uppercase tracking-widest mt-6">
          LINKGUARD SECURITY PROTOCOL // v1.0.4
        </p>
      </motion.div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <LoginForm />
    </Suspense>
  );
}
