"use client";

import Link from "next/link";
import { Shield, LogOut, User, Clock, AlertTriangle } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { useAuth } from "./AuthProvider";
import { motion, AnimatePresence } from "framer-motion";

function formatCountdown(ms: number): string {
  if (ms <= 0) return "00:00";
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export default function Navbar() {
  const { user, isLoading, logout, remainingMs } = useAuth();
  const isWarning = remainingMs > 0 && remainingMs <= 5 * 60 * 1000; // < 5 min

  return (
    <nav
      className="border-b border-border bg-background/50 backdrop-blur-md sticky top-0 z-50 transition-colors"
      role="navigation"
      aria-label="Main Navigation"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 group transition-opacity hover:opacity-80 focus-ring rounded-lg p-1"
            aria-label="LinkGuard Home"
          >
            <Shield
              className="w-8 h-8 text-neon-green glow-text-green transition-transform group-hover:scale-110"
              aria-hidden="true"
            />
            <span className="text-xl font-bold tracking-tighter text-foreground">
              LINK<span className="text-neon-green">GUARD</span>
            </span>
          </Link>

          {/* Right section */}
          <div className="flex items-center gap-2 sm:gap-4">
            <ThemeToggle />

            {!isLoading && user && (
              <>
                {/* Session timer */}
                <AnimatePresence>
                  <motion.div
                    key="timer"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`hidden sm:flex items-center gap-1.5 font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-colors ${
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

                {/* User badge */}
                <div className="hidden sm:flex items-center gap-2 bg-foreground/[0.04] border border-border rounded-xl px-3 py-1.5">
                  <User className="w-3.5 h-3.5 text-neon-green" aria-hidden="true" />
                  <span className="text-xs font-bold font-mono text-foreground/70 max-w-[120px] truncate">
                    {user.username}
                  </span>
                </div>

                {/* Logout */}
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={logout}
                  className="flex items-center gap-1.5 text-xs font-bold font-mono text-foreground/50 hover:text-danger transition-colors px-2.5 py-1.5 rounded-lg hover:bg-danger/5 focus-ring"
                  aria-label="Logout"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">LOGOUT</span>
                </motion.button>
              </>
            )}

            {/* GitHub link — only show when no user */}
            {!isLoading && !user && (
              <Link
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-full hover:bg-foreground/5 transition-colors focus-ring hidden sm:block"
                aria-label="View Source on GitHub"
              >
                <span className="text-xs font-mono text-foreground/40">GitHub</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
