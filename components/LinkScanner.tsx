
"use client";

import { useState, useCallback } from "react";
import Hero from "@/components/Hero";
import ScannerPanel from "@/components/ScannerPanel";
import ResultsList from "@/components/ResultsList";
import ErrorBoundary from "@/components/ErrorBoundary";
import { AnalysisResult } from "@/lib/analyzer";
import { motion, AnimatePresence } from "framer-motion";

export default function LinkScanner() {
  const [results, setResults] = useState<AnalysisResult[]>([]);
  const [hasScanned, setHasScanned] = useState(false);

  const handleScanStart = useCallback(() => {
    setResults([]);
    setHasScanned(false);
  }, []);

  const handleScanComplete = useCallback((newResults: AnalysisResult[]) => {
    setResults(newResults);
    setHasScanned(true);
    
    // Scroll to results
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
              <p className="tracking-[0.3em] text-xs uppercase">No suspicious links detected in the source.</p>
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
