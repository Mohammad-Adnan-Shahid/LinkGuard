"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shield, Eye, EyeOff, Loader2, Terminal, AlertTriangle, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ThemeToggle from "@/components/ThemeToggle";

interface FieldErrors {
  username?: string;
  password?: string;
  confirmPassword?: string;
}

export default function RegisterPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const usernameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    usernameRef.current?.focus();
  }, []);

  // Client-side validation
  function validate(): boolean {
    const errors: FieldErrors = {};

    if (username.trim().length < 3) {
      errors.username = "Username must be at least 3 characters.";
    }
    if (password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }
    if (password !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setApiError(null);

    if (!validate()) return;

    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setApiError(data.error ?? "Registration failed.");
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch {
      setApiError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative px-4 py-12">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-electric-blue/5 blur-[140px] rounded-full -z-10 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Success toast */}
        <AnimatePresence>
          {success && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 flex items-center gap-3 bg-neon-green/10 border border-neon-green/30 text-neon-green rounded-xl px-4 py-3 text-sm font-bold"
            >
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              Account created! Redirecting to login...
            </motion.div>
          )}
        </AnimatePresence>

        {/* Card */}
        <div className="bg-card-bg backdrop-blur-xl rounded-2xl glow-border shadow-2xl overflow-hidden">
          <div className="h-0.5 bg-foreground/5 w-full">
            {isLoading && (
              <motion.div
                className="h-full bg-electric-blue"
                initial={{ width: "0%" }}
                animate={{ width: "90%" }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
              />
            )}
          </div>

          <div className="p-8 sm:p-10">
            {/* Logo */}
            <div className="flex flex-col items-center mb-8">
              <motion.div
                animate={{ filter: ["drop-shadow(0 0 6px rgba(56,189,248,0.3))", "drop-shadow(0 0 14px rgba(56,189,248,0.6))", "drop-shadow(0 0 6px rgba(56,189,248,0.3))"] }}
                transition={{ duration: 2.5, repeat: Infinity }}
              >
                <Shield className="w-12 h-12 text-electric-blue mb-3" />
              </motion.div>
              <span className="text-2xl font-bold tracking-tighter text-foreground">
                LINK<span className="text-neon-green">GUARD</span>
              </span>
            </div>

            <div className="mb-8 text-center">
              <h1 className="text-xl font-bold text-foreground tracking-tight mb-1">Create Account</h1>
              <p className="text-sm text-foreground/50 font-mono">Join LinkGuard to start scanning threats</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Username */}
              <div>
                <label htmlFor="username" className="block text-xs font-bold uppercase tracking-widest text-foreground/40 mb-2">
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
                    onChange={(e) => { setUsername(e.target.value); setFieldErrors((fe) => ({ ...fe, username: undefined })); }}
                    placeholder="Min. 3 characters"
                    className={`w-full bg-foreground/[0.04] border rounded-xl pl-10 pr-4 py-3 text-foreground font-mono text-sm focus:outline-none transition-all ${
                      fieldErrors.username
                        ? "border-danger/60 focus:border-danger/80"
                        : "border-border focus:border-neon-green/60 focus:ring-1 focus:ring-neon-green/20"
                    }`}
                  />
                </div>
                {fieldErrors.username && (
                  <p className="mt-1.5 text-xs text-danger flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> {fieldErrors.username}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-xs font-bold uppercase tracking-widest text-foreground/40 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setFieldErrors((fe) => ({ ...fe, password: undefined })); }}
                    placeholder="Min. 6 characters"
                    className={`w-full bg-foreground/[0.04] border rounded-xl px-4 pr-11 py-3 text-foreground font-mono text-sm focus:outline-none transition-all ${
                      fieldErrors.password
                        ? "border-danger/60 focus:border-danger/80"
                        : "border-border focus:border-neon-green/60 focus:ring-1 focus:ring-neon-green/20"
                    }`}
                  />
                  <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/30 hover:text-foreground/70 transition-colors focus-ring rounded p-0.5" aria-label={showPassword ? "Hide password" : "Show password"}>
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1.5 text-xs text-danger flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> {fieldErrors.password}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label htmlFor="confirm-password" className="block text-xs font-bold uppercase tracking-widest text-foreground/40 mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    id="confirm-password"
                    type={showConfirm ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => { setConfirmPassword(e.target.value); setFieldErrors((fe) => ({ ...fe, confirmPassword: undefined })); }}
                    placeholder="Re-enter your password"
                    className={`w-full bg-foreground/[0.04] border rounded-xl px-4 pr-11 py-3 text-foreground font-mono text-sm focus:outline-none transition-all ${
                      fieldErrors.confirmPassword
                        ? "border-danger/60 focus:border-danger/80"
                        : "border-border focus:border-neon-green/60 focus:ring-1 focus:ring-neon-green/20"
                    }`}
                  />
                  <button type="button" onClick={() => setShowConfirm((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/30 hover:text-foreground/70 transition-colors focus-ring rounded p-0.5" aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}>
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="mt-1.5 text-xs text-danger flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>

              {/* API Error */}
              <AnimatePresence>
                {apiError && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="flex items-center gap-2 text-danger text-sm bg-danger/10 border border-danger/20 rounded-lg px-3 py-2"
                    role="alert"
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    {apiError}
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                type="submit"
                disabled={isLoading || success}
                className="w-full flex items-center justify-center gap-2 bg-neon-green text-white dark:text-black font-bold py-3.5 rounded-xl transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(0,255,136,0.15)] hover:shadow-[0_0_30px_rgba(0,255,136,0.3)] focus-ring mt-2"
              >
                {isLoading ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> CREATING ACCOUNT...</>
                ) : (
                  "CREATE ACCOUNT"
                )}
              </button>
            </form>

            <p className="text-center text-sm text-foreground/40 mt-6 font-mono">
              Already have an account?{" "}
              <Link href="/login" className="text-neon-green hover:underline font-bold focus-ring rounded">
                Login →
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
