"use client";

import { useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Lock,
  Unlock,
  Key,
  ArrowRight,
  Info,
  AlertTriangle,
  Shield,
  ShieldAlert,
  ShieldX,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  caesarEncrypt,
  caesarDecrypt,
  vigenereEncrypt,
  vigenereDecrypt,
  CAESAR_DEFAULT_SHIFT,
  CIPHER_INFO,
  visualizeShift,
} from "@/lib/cipher-demo";

type CipherMode = "caesar" | "vigenere";
type OperationMode = "encrypt" | "decrypt";
type ExpandedInfo = string | null;

export default function CipherDemo() {
  const [cipherMode, setCipherMode] = useState<CipherMode>("caesar");
  const [operation, setOperation] = useState<OperationMode>("encrypt");
  const [inputText, setInputText] = useState("Hello World! My password is: secret123");
  const [outputText, setOutputText] = useState("");
  const [shift, setShift] = useState(CAESAR_DEFAULT_SHIFT);
  const [keyword, setKeyword] = useState("LINKGUARD");
  const [expandedInfo, setExpandedInfo] = useState<ExpandedInfo>(null);
  const [hasProcessed, setHasProcessed] = useState(false);

  const handleProcess = (e: FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    let result: string;

    if (cipherMode === "caesar") {
      result =
        operation === "encrypt"
          ? caesarEncrypt(inputText, shift)
          : caesarDecrypt(inputText, shift);
    } else {
      const cleanKeyword = keyword.trim() || "DEFAULT";
      result =
        operation === "encrypt"
          ? vigenereEncrypt(inputText, cleanKeyword)
          : vigenereDecrypt(inputText, cleanKeyword);
    }

    setOutputText(result);
    setHasProcessed(true);
  };

  const handleSwap = () => {
    setInputText(outputText);
    setOutputText(inputText);
    setOperation(operation === "encrypt" ? "decrypt" : "encrypt");
  };

  const toggleInfo = (id: string) => {
    setExpandedInfo(expandedInfo === id ? null : id);
  };

  const getSecurityBadge = (security: string) => {
    switch (security) {
      case "very_low":
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded bg-red-500/20 text-red-400 border border-red-500/30">
            <ShieldX className="w-3 h-3" /> Very Low Security
          </span>
        );
      case "low":
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
            <ShieldAlert className="w-3 h-3" /> Low Security
          </span>
        );
      case "medium":
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded bg-green-500/20 text-green-400 border border-green-500/30">
            <Shield className="w-3 h-3" /> Secure for Production
          </span>
        );
      default:
        return null;
    }
  };

  const shiftVisualization =
    cipherMode === "caesar" && hasProcessed && inputText.length < 50
      ? visualizeShift(inputText.substring(0, 30), shift)
      : [];

  return (
    <section aria-labelledby="cipher-demo-title" className="max-w-4xl mx-auto mb-8 px-4 sm:px-0">
      <header className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Lock className="w-5 h-5 text-primary" />
          <h2 id="cipher-demo-title" className="text-lg font-semibold text-foreground">
            Educational Cipher Demo
          </h2>
        </div>
      </header>

      <div className="bg-card-bg rounded-2xl border border-border overflow-hidden shadow-sm">
        <nav role="tablist" aria-label="Cipher selection" className="flex border-b border-border">
          <button
            role="tab"
            aria-selected={cipherMode === "caesar"}
            aria-controls="caesar-panel"
            id="caesar-tab"
            onClick={() => setCipherMode("caesar")}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 text-sm transition-colors ${
              cipherMode === "caesar"
                ? "tab-active font-medium"
                : "text-foreground/50 hover:text-foreground/80"
            }`}
          >
            <ArrowRight className="w-4 h-4" />
            Caesar Cipher
          </button>
          <button
            role="tab"
            aria-selected={cipherMode === "vigenere"}
            aria-controls="vigenere-panel"
            id="vigenere-tab"
            onClick={() => setCipherMode("vigenere")}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 text-sm transition-colors ${
              cipherMode === "vigenere"
                ? "tab-active font-medium"
                : "text-foreground/50 hover:text-foreground/80"
            }`}
          >
            <Key className="w-4 h-4" />
            Vigenère Cipher
          </button>
        </nav>

        <div
          role="tabpanel"
          id={cipherMode === "caesar" ? "caesar-panel" : "vigenere-panel"}
          aria-labelledby={cipherMode === "caesar" ? "caesar-tab" : "vigenere-tab"}
          className="p-6 sm:p-8"
        >
          <form onSubmit={handleProcess}>
            <div role="group" aria-label="Operation mode" className="flex gap-2 mb-6">
              <button
                type="button"
                onClick={() => setOperation("encrypt")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  operation === "encrypt"
                    ? "bg-primary text-white shadow-sm"
                    : "bg-foreground/5 text-foreground/60 hover:bg-foreground/10"
                }`}
              >
                <Lock className="w-4 h-4" />
                Encrypt
              </button>
              <button
                type="button"
                onClick={() => setOperation("decrypt")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  operation === "decrypt"
                    ? "bg-primary text-white shadow-sm"
                    : "bg-foreground/5 text-foreground/60 hover:bg-foreground/10"
                }`}
              >
                <Unlock className="w-4 h-4" />
                Decrypt
              </button>
            </div>

            {cipherMode === "caesar" && (
              <div className="mb-6">
                <label htmlFor="caesar-shift" className="block text-sm text-foreground/60 mb-2">
                  Shift Amount: <span className="font-mono text-primary">{shift}</span>
                </label>
                <input
                  id="caesar-shift"
                  type="range"
                  min="1"
                  max="25"
                  value={shift}
                  onChange={(e) => setShift(parseInt(e.target.value))}
                  className="w-full h-2 bg-foreground/10 rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <div className="flex justify-between text-xs text-foreground/30 mt-1">
                  <span>1</span>
                  <span>13 (ROT13)</span>
                  <span>25</span>
                </div>
              </div>
            )}

            {cipherMode === "vigenere" && (
              <div className="mb-6">
                <label htmlFor="vigenere-keyword" className="block text-sm text-foreground/60 mb-2">
                  Keyword:
                </label>
                <input
                  id="vigenere-keyword"
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value.toUpperCase())}
                  placeholder="Enter keyword (letters only)"
                  className="w-full bg-foreground/[0.03] border border-border rounded-lg px-4 py-2.5 text-foreground text-sm font-mono focus:outline-none focus:border-primary/50 transition-all"
                />
                <p className="text-xs text-foreground/30 mt-1">
                  Non-alphabet characters will be ignored. Example: LINKGUARD → shifts repeat: L→11, I→8, N→13, K→10, G→6, U→20, A→0, R→17, D→3
                </p>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div>
                <label htmlFor="input-text" className="block text-sm text-foreground/60 mb-2">
                  {operation === "encrypt" ? "Plaintext" : "Ciphertext"}:
                </label>
                <textarea
                  id="input-text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={
                    operation === "encrypt"
                      ? "Enter text to encrypt..."
                      : "Enter text to decrypt..."
                  }
                  className="w-full h-32 bg-foreground/[0.03] border border-border rounded-lg p-4 text-foreground text-sm focus:outline-none focus:border-primary/50 transition-all resize-none font-mono"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="output-text" className="block text-sm text-foreground/60">
                    {operation === "encrypt" ? "Ciphertext" : "Plaintext"}:
                  </label>
                  {hasProcessed && (
                    <button
                      type="button"
                      onClick={handleSwap}
                      className="text-xs text-primary hover:text-primary/80 transition-colors"
                    >
                      ↔ Swap
                    </button>
                  )}
                </div>
                <textarea
                  id="output-text"
                  value={outputText}
                  readOnly
                  placeholder="Result will appear here..."
                  className="w-full h-32 bg-foreground/[0.02] border border-foreground/10 rounded-lg p-4 text-foreground/80 text-sm resize-none font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!inputText.trim()}
              className="w-full bg-primary text-white font-medium py-3 rounded-lg transition-all hover:opacity-90 active:scale-[0.99] disabled:opacity-50 shadow-sm"
            >
              {operation === "encrypt" ? (
                <span className="flex items-center justify-center gap-2">
                  <Lock className="w-4 h-4" />
                  {cipherMode === "caesar"
                    ? `Encrypt with Caesar (Shift ${shift})`
                    : `Encrypt with Vigenère ("${keyword || "DEFAULT"}")`}
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <Unlock className="w-4 h-4" />
                  {cipherMode === "caesar"
                    ? `Decrypt with Caesar (Shift ${shift})`
                    : `Decrypt with Vigenère ("${keyword || "DEFAULT"}")`}
                </span>
              )}
            </button>
          </form>

          {shiftVisualization.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-4 bg-foreground/[0.02] rounded-lg border border-foreground/10"
            >
              <p className="text-xs text-foreground/50 mb-3 font-medium">Shift Visualization (first 30 chars):</p>
              <div className="flex flex-wrap gap-1">
                {shiftVisualization.map((item, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col items-center p-1.5 rounded text-xs ${
                      item.shiftAmount > 0
                        ? "bg-primary/10 border border-primary/20"
                        : "bg-foreground/5 text-foreground/40"
                    }`}
                  >
                    <span className="font-mono text-foreground/60">{item.original}</span>
                    {item.shiftAmount > 0 && (
                      <ArrowRight className="w-3 h-3 text-primary/50 my-0.5" />
                    )}
                    <span className="font-mono font-medium">{item.encrypted}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      <section aria-labelledby="security-comparison-title" className="mt-8">
        <h3 id="security-comparison-title" className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
          <Info className="w-4 h-4 text-foreground/50" />
          Security Comparison
        </h3>
        <div className="space-y-3">
          {CIPHER_INFO.map((info) => (
            <article
              key={info.algorithm}
              className="bg-card-bg rounded-xl border border-border overflow-hidden"
            >
              <button
                onClick={() => toggleInfo(info.algorithm)}
                aria-expanded={expandedInfo === info.algorithm}
                aria-controls={`info-${info.algorithm.replace(/\s+/g, "-")}`}
                className="w-full flex items-center justify-between p-4 text-left hover:bg-foreground/[0.02] transition-colors"
              >
                <div className="flex items-center gap-3">
                  {getSecurityBadge(info.security)}
                  <span className="text-sm font-medium text-foreground">{info.algorithm}</span>
                </div>
                {expandedInfo === info.algorithm ? (
                  <ChevronUp className="w-4 h-4 text-foreground/30" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-foreground/30" />
                )}
              </button>

              <AnimatePresence>
                {expandedInfo === info.algorithm && (
                  <motion.div
                    id={`info-${info.algorithm.replace(/\s+/g, "-")}`}
                    role="region"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 pt-0 text-xs space-y-2">
                      <p className="text-foreground/70">{info.description}</p>
                      <div>
                        <span className="text-foreground/40 font-medium">Use case:</span>
                        <span className="text-foreground/60 ml-1">{info.uses}</span>
                      </div>
                      <div>
                        <span className="text-foreground/40 font-medium">Vulnerable to:</span>
                        <span className="text-foreground/60 ml-1">{info.brokenBy}</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </article>
          ))}
        </div>

        <aside className="mt-6 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
            <div className="text-xs text-yellow-500/90">
              <p className="font-medium mb-1">Is LinkGuard Secure?</p>
              <p className="text-yellow-400/80">
                Yes, LinkGuard uses bcrypt (password hashing) and JWT with HS256 signature for actual security. This demo is for educational purposes only — never use Caesar/Vigenère for real passwords.
              </p>
            </div>
          </div>
        </aside>
      </section>
    </section>
  );
}
