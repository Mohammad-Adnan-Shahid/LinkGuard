
"use client";

import { useState, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp, AlertCircle, CheckCircle2, AlertTriangle, ExternalLink, Clock } from "lucide-react";
import { LinkResult } from "@/lib/types";

interface ResultCardProps {
  result: LinkResult;
  index: number;
}

const ResultCard = memo(function ResultCard({ result, index }: ResultCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getStatusIcon = () => {
    switch (result.status) {
      case 'safe': return <CheckCircle2 className="w-5 h-5 text-neon-green" aria-hidden="true" />;
      case 'suspicious': return <AlertTriangle className="w-5 h-5 text-warning" aria-hidden="true" />;
      case 'dangerous': return <AlertCircle className="w-5 h-5 text-danger" aria-hidden="true" />;
    }
  };

  const getBgColor = () => {
    switch (result.status) {
      case 'safe': return 'bg-neon-green/5';
      case 'suspicious': return 'bg-warning/5';
      case 'dangerous': return 'bg-danger/5';
    }
  };

  const getBadgeColor = () => {
    switch (result.status) {
      case 'safe': return 'bg-neon-green text-white dark:text-black';
      case 'suspicious': return 'bg-warning text-black';
      case 'dangerous': return 'bg-danger text-white';
    }
  };

  const formattedDate = new Date(result.scannedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.5) }}
      className="rounded-xl border border-border bg-card-bg overflow-hidden transition-all hover:bg-foreground/[0.01] shadow-sm group"
    >
      <div className="p-4 md:p-6 flex flex-col md:flex-row md:items-center gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center flex-wrap gap-2 mb-2">
            {getStatusIcon()}
            <span className={`text-[9px] px-2 py-0.5 rounded font-bold uppercase tracking-widest ${getBadgeColor()}`}>
              {result.status}
            </span>
            <span className="text-foreground/20 font-mono text-[10px] hidden sm:inline">SCORE: {result.riskScore}</span>
            <div className="flex items-center gap-1 text-[9px] text-foreground/30 font-mono ml-auto sm:ml-0">
              <Clock className="w-3 h-3" />
              {formattedDate}
            </div>
          </div>
          
          <div className="flex items-start gap-2">
            <p className={`font-mono text-sm text-foreground/80 break-all ${isExpanded ? '' : 'line-clamp-1'}`}>
              {result.url}
            </p>
            <button 
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-foreground/30 hover:text-foreground shrink-0 transition-colors focus-ring rounded-md p-0.5"
              aria-expanded={isExpanded}
              aria-label={isExpanded ? "Collapse details" : "Expand details"}
            >
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="w-full md:w-32 lg:w-48 shrink-0">
          <div className="flex items-center justify-between mb-1 sm:hidden">
            <span className="text-[10px] text-foreground/30 font-mono">RISK SCORE</span>
            <span className="text-[10px] text-foreground/60 font-mono font-bold">{result.riskScore}%</span>
          </div>
          <div className="h-1.5 w-full bg-foreground/[0.05] rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${result.riskScore}%` }}
              transition={{ duration: 1, delay: 0.2 }}
              className={`h-full ${
                result.riskScore > 60 ? 'bg-danger' : 
                result.riskScore > 25 ? 'bg-warning' : 
                'bg-neon-green'
              }`}
            />
          </div>
        </div>

        <a 
          href={result.url} 
          target="_blank" 
          rel="noopener noreferrer"
          className="p-2.5 rounded-xl bg-foreground/[0.03] hover:bg-foreground/[0.08] transition-all text-foreground/40 hover:text-neon-green focus-ring group-hover:scale-105"
          aria-label={`Open ${result.url} in new tab (External link)`}
        >
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
        </a>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="px-6 pb-5 overflow-hidden"
          >
            <div className={`p-4 rounded-xl ${getBgColor()} border border-border/50`}>
              <div className="flex items-center gap-2 mb-3 opacity-50">
                <span className="h-px w-4 bg-foreground" />
                <span className="font-bold text-foreground uppercase text-[9px] tracking-widest">Risk Factors Detected</span>
              </div>
              <ul className="space-y-2">
                {result.reasons.map((reason, i) => (
                  <li key={i} className="text-sm text-foreground/70 flex items-start gap-2">
                    <span className="w-1 h-1 rounded-full bg-foreground/30 mt-2 shrink-0" />
                    {reason}
                  </li>
                ))}
              </ul>
              <div className="mt-4 pt-3 border-t border-foreground/5 flex justify-between items-center">
                <span className="text-[9px] text-foreground/30 font-mono uppercase tracking-widest">Domain</span>
                <span className="text-[10px] text-foreground/60 font-mono">{result.domain}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
});

export default ResultCard;
