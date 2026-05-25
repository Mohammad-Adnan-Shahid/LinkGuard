"use client";

import { useState, useCallback } from "react";
import Hero from "@/components/Hero";
import ScannerPanel from "@/components/ScannerPanel";
import ResultsList from "@/components/ResultsList";
import ErrorBoundary from "@/components/ErrorBoundary";
import { LinkResult } from "@/lib/types";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Info } from "lucide-react";

export default function LinkScanner() {
  const [results, setResults] = useState<LinkResult[]>([]);
  const [hasScanned, setHasScanned] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [totalFound, setTotalFound] = useState(0);

  const handleScanStart = useCallback(() => {
    setResults([]);
    setHasScanned(false);
    setScanError(null);
    setTotalFound(0);
  }, []);

  const handleScanComplete = useCallback((newResults: LinkResult[], found?: number) => {
    setResults(newResults);
    setHasScanned(true);
    setTotalFound(found ?? newResults.length);

    if (newResults.length > 0) {
      setTimeout(() => {
        const resultsElement = document.getElementById('scan-results');
        if (resultsElement) {
          resultsElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    }
  }, []);

  return (
    <>
      <Hero />
      
      <ErrorBoundary>
        <ScannerPanel 
          onScanStart={handleScanStart}
          onScanComplete={handleScanComplete} 
        />
      </ErrorBoundary>
      
      <div id="scan-results" className="scroll-mt-24">
        <AnimatePresence>
          {hasScanned && results.length === 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-center py-20 text-foreground/40 font-mono flex flex-col items-center gap-4"
            >
              <div className="w-12 h-px bg-foreground/10" />
              {totalFound === 0 ? (
                <>
                  <Info className="w-8 h-8 text-foreground/20" />
                  <p className="text-xs uppercase tracking-[0.3em]">
                    No URLs found in the provided source.
                  </p>
                  <p className="text-[10px] text-foreground/20">
                    Try scanning a webpage or pasting text that contains links.
                  </p>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-8 h-8 text-foreground/20" />
                  <p className="text-xs uppercase tracking-[0.3em]">
                    No suspicious links detected.
                  </p>
                  <p className="text-[10px] text-foreground/20">
                    {totalFound} URL{totalFound !== 1 ? "s" : ""} found, all appear safe.
                  </p>
                </>
              )}
              <div className="w-12 h-px bg-foreground/10" />
            </motion.div>
          )}
        </AnimatePresence>
        
        <ErrorBoundary>
          <ResultsList results={results} />
        </ErrorBoundary>
      </div>
    </>
  );
}
