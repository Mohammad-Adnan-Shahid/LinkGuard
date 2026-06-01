"use client";

import Link from "next/link";
import { Shield, LogOut, User, Clock, AlertTriangle, Key, Menu, X } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { useAuth } from "./AuthProvider";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

function formatCountdown(ms: number): string {
  if (ms <= 0) return "00:00";
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export default function Navbar() {
  const { user, isLoading, logout, remainingMs } = useAuth();
  const isWarning = remainingMs > 0 && remainingMs <= 5 * 60 * 1000;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav
      className="border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-50 transition-colors"
      role="navigation"
      aria-label="Main Navigation"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link
            href="/"
            className="flex items-center gap-2 group transition-opacity hover:opacity-80 focus-ring rounded-lg p-1"
            aria-label="LinkGuard Home"
          >
            <Shield
              className="w-7 h-7 text-primary transition-transform group-hover:scale-110"
              aria-hidden="true"
            />
            <span className="text-lg font-semibold text-foreground">
              Link<span className="text-primary">Guard</span>
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-4">
            <ThemeToggle />

            {!isLoading && user && (
              <>
                <AnimatePresence>
                  <motion.div
                    key="timer"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`hidden sm:flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg border transition-colors ${
                      isWarning
                        ? "text-warning border-warning/30 bg-warning/5"
                        : "text-foreground/40 border-border bg-foreground/[0.03]"
                    }`}
                    aria-label={`Session expires in ${formatCountdown(remainingMs)}`}
                  >
                    {isWarning ? (
                      <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                    ) : (
                      <Clock className="w-3 h-3" aria-hidden="true" />
                    )}
                    {formatCountdown(remainingMs)}
                  </motion.div>
                </AnimatePresence>

                <Link
                  href="/demo"
                  className="hidden sm:flex items-center gap-1.5 text-sm text-foreground/50 hover:text-foreground/80 transition-colors px-2 py-1.5 rounded-lg hover:bg-foreground/5"
                >
                  <Key className="w-3.5 h-3.5" />
                  <span>Cipher Demo</span>
                </Link>

                <div className="hidden sm:flex items-center gap-2 bg-foreground/[0.04] border border-border rounded-lg px-3 py-1.5">
                  <User className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                  <span className="text-sm text-foreground/70 max-w-[120px] truncate">
                    {user.username}
                  </span>
                </div>

                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={logout}
                  className="hidden sm:flex items-center gap-1.5 text-sm text-foreground/50 hover:text-danger transition-colors px-2.5 py-1.5 rounded-lg hover:bg-danger/5 focus-ring"
                  aria-label="Logout"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Logout</span>
                </motion.button>

                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="sm:hidden p-2 rounded-lg hover:bg-foreground/5 transition-colors focus-ring"
                  aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                  aria-expanded={mobileMenuOpen}
                >
                  {mobileMenuOpen ? (
                    <X className="w-5 h-5 text-foreground/70" />
                  ) : (
                    <Menu className="w-5 h-5 text-foreground/70" />
                  )}
                </button>
              </>
            )}

            {!isLoading && !user && (
              <>
                <Link
                  href="/login"
                  className="hidden sm:flex items-center gap-1.5 text-sm text-foreground/50 hover:text-foreground/80 transition-colors px-3 py-1.5 rounded-lg hover:bg-foreground/5"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-primary hover:opacity-80 transition-colors px-3 py-1.5 rounded-lg border border-primary/30 hover:bg-primary/5"
                >
                  Register
                </Link>
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="sm:hidden p-2 rounded-lg hover:bg-foreground/5 transition-colors focus-ring"
                  aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                  aria-expanded={mobileMenuOpen}
                >
                  {mobileMenuOpen ? (
                    <X className="w-5 h-5 text-foreground/70" />
                  ) : (
                    <Menu className="w-5 h-5 text-foreground/70" />
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-border sm:hidden"
          >
            <div className="px-4 py-4 space-y-3 bg-background/95 backdrop-blur-md">
              {user ? (
                <>
                  <div className="flex items-center gap-2 bg-foreground/[0.04] border border-border rounded-lg px-3 py-2">
                    <User className="w-4 h-4 text-primary" aria-hidden="true" />
                    <span className="text-sm text-foreground/70 truncate">
                      {user.username}
                    </span>
                  </div>

                  <div
                    className={`flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg border ${
                      isWarning
                        ? "text-warning border-warning/30 bg-warning/5"
                        : "text-foreground/40 border-border bg-foreground/[0.03]"
                    }`}
                    aria-label={`Session expires in ${formatCountdown(remainingMs)}`}
                  >
                    {isWarning ? (
                      <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{formatCountdown(remainingMs)}</span>
                  </div>

                  <Link
                    href="/demo"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 text-sm text-foreground/70 hover:text-foreground transition-colors px-3 py-2 rounded-lg hover:bg-foreground/5"
                  >
                    <Key className="w-4 h-4" />
                    Cipher Demo
                  </Link>

                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center gap-2 text-sm text-foreground/50 hover:text-danger transition-colors px-3 py-2 rounded-lg hover:bg-danger/5 w-full text-left focus-ring"
                    aria-label="Logout"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 text-sm text-foreground/70 hover:text-foreground transition-colors px-3 py-2 rounded-lg hover:bg-foreground/5"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 text-sm font-medium text-primary hover:opacity-80 transition-colors px-3 py-2 rounded-lg border border-primary/30 hover:bg-primary/5"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
