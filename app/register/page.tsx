"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shield, Eye, EyeOff, Loader2, User, AlertTriangle, CheckCircle2 } from "lucide-react";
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

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <AnimatePresence>
          {success && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 flex items-center gap-3 bg-success/10 border border-success/30 text-success rounded-xl px-4 py-3 text-sm"
            >
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              Account created! Redirecting to login...
            </motion.div>
          )}
        </AnimatePresence>

        <div className="bg-card-bg rounded-2xl border border-border shadow-sm overflow-hidden">
          <div className="p-8 sm:p-10">
            <div className="flex flex-col items-center mb-8">
              <Shield className="w-10 h-10 text-primary mb-3" />
              <span className="text-xl font-semibold text-foreground">
                Link<span className="text-primary">Guard</span>
              </span>
            </div>

            <div className="mb-8 text-center">
              <h1 className="text-lg font-semibold text-foreground mb-1">Create Account</h1>
              <p className="text-sm text-foreground/50">Join LinkGuard to start scanning threats</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-foreground/60 mb-1.5">
                  Username
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/30 pointer-events-none" />
                  <input
                    id="username"
                    ref={usernameRef}
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => { setUsername(e.target.value); setFieldErrors((fe) => ({ ...fe, username: undefined })); }}
                    placeholder="Min. 3 characters"
                    className={`w-full bg-foreground/[0.04] border rounded-lg pl-10 pr-4 py-2.5 text-foreground text-sm focus:outline-none transition-all ${
                      fieldErrors.username
                        ? "border-danger/60 focus:border-danger/80"
                        : "border-border focus:border-primary/60 focus:ring-1 focus:ring-primary/20"
                    }`}
                  />
                </div>
                {fieldErrors.username && (
                  <p className="mt-1 text-xs text-danger flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> {fieldErrors.username}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-foreground/60 mb-1.5">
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
                    className={`w-full bg-foreground/[0.04] border rounded-lg px-4 pr-11 py-2.5 text-foreground text-sm focus:outline-none transition-all ${
                      fieldErrors.password
                        ? "border-danger/60 focus:border-danger/80"
                        : "border-border focus:border-primary/60 focus:ring-1 focus:ring-primary/20"
                    }`}
                  />
                  <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/30 hover:text-foreground/70 transition-colors focus-ring rounded p-0.5" aria-label={showPassword ? "Hide password" : "Show password"}>
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-xs text-danger flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> {fieldErrors.password}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="confirm-password" className="block text-sm font-medium text-foreground/60 mb-1.5">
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
                    className={`w-full bg-foreground/[0.04] border rounded-lg px-4 pr-11 py-2.5 text-foreground text-sm focus:outline-none transition-all ${
                      fieldErrors.confirmPassword
                        ? "border-danger/60 focus:border-danger/80"
                        : "border-border focus:border-primary/60 focus:ring-1 focus:ring-primary/20"
                    }`}
                  />
                  <button type="button" onClick={() => setShowConfirm((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/30 hover:text-foreground/70 transition-colors focus-ring rounded p-0.5" aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}>
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="mt-1 text-xs text-danger flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>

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
                className="w-full flex items-center justify-center gap-2 bg-primary text-white font-medium py-2.5 rounded-lg transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50 focus-ring mt-2"
              >
                {isLoading ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Creating account...</>
                ) : (
                  "Create Account"
                )}
              </button>
            </form>

            <p className="text-center text-sm text-foreground/40 mt-6">
              Already have an account?{" "}
              <Link href="/login" className="text-primary hover:underline font-medium focus-ring rounded">
                Login →
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
