"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { LinkResult } from "@/lib/types";
import ResultCard from "./ResultCard";
import { Shield, ShieldAlert, AlertTriangle } from "lucide-react";

interface ResultsListProps {
  results: LinkResult[];
}

export default function ResultsList({ results }: ResultsListProps) {
  const summary = useMemo(() => {
    if (results.length === 0) return null;
    return {
      total: results.length,
      safe: results.filter(r => r.status === 'safe').length,
      suspicious: results.filter(r => r.status === 'suspicious').length,
      dangerous: results.filter(r => r.status === 'dangerous').length,
    };
  }, [results]);

  if (results.length === 0) return null;

  return (
    <div className="max-w-4xl mx-auto pb-20 px-4 sm:px-0">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 grid grid-cols-2 md:grid-cols-4 gap-3"
        aria-label="Analysis Summary"
      >
        <div className="bg-foreground/[0.03] border border-border rounded-xl p-4 text-center">
          <p className="text-xs text-foreground/40 mb-1">Total</p>
          <p className="text-2xl font-semibold text-foreground">{summary?.total}</p>
        </div>
        <div className="bg-success/5 border border-success/20 rounded-xl p-4 text-center">
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <Shield className="w-3 h-3 text-success" aria-hidden="true" />
            <p className="text-xs text-success">Safe</p>
          </div>
          <p className="text-2xl font-semibold text-success">{summary?.safe}</p>
        </div>
        <div className="bg-warning/5 border border-warning/20 rounded-xl p-4 text-center">
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <AlertTriangle className="w-3 h-3 text-warning" aria-hidden="true" />
            <p className="text-xs text-warning">Risk</p>
          </div>
          <p className="text-2xl font-semibold text-warning">{summary?.suspicious}</p>
        </div>
        <div className="bg-danger/5 border border-danger/20 rounded-xl p-4 text-center">
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <ShieldAlert className="w-3 h-3 text-danger" aria-hidden="true" />
            <p className="text-xs text-danger">Threat</p>
          </div>
          <p className="text-2xl font-semibold text-danger">{summary?.dangerous}</p>
        </div>
      </motion.div>

      <div 
        className="space-y-4" 
        role="region" 
        aria-live="polite" 
        aria-label="Scan Results"
      >
        <h2 className="text-xs text-foreground/20 font-medium mb-4 px-1">Detected Links</h2>
        {results.map((result, index) => (
          <ResultCard key={`${result.url}-${index}`} result={result} index={index} />
        ))}
      </div>
    </div>
  );
}
