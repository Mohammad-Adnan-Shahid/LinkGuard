
"use client";

import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDropzone } from "react-dropzone";
import { FileText, Link as LinkIcon, Globe, Upload, Search, Loader2, AlertTriangle, ShieldCheck, ShieldAlert } from "lucide-react";
import { LinkResult } from "@/lib/types";

interface ScannerPanelProps {
  onScanComplete: (results: LinkResult[]) => void;
  onScanStart: () => void;
}

type TabType = "text" | "doc" | "web";

export default function ScannerPanel({ onScanComplete, onScanStart }: ScannerPanelProps) {
  const [activeTab, setActiveTab] = useState<TabType>("text");
  const [inputText, setInputText] = useState("");
  const [webUrl, setWebUrl] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const scanWithTimeout = async (url: string, options: RequestInit) => {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 15000); // 15s timeout
    
    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal
      });
      clearTimeout(id);
      return response;
    } catch (e: any) {
      clearTimeout(id);
      if (e.name === 'AbortError') throw new Error("Request timed out. The source might be too large or slow.");
      throw e;
    }
  };

  const handleScan = useCallback(async () => {
    setError(null);
    onScanStart();
    setIsScanning(true);
    setProgress(20);
    
    try {
      let response: Response;
      
      if (activeTab === "text") {
        response = await scanWithTimeout("/api/scan/text", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: inputText }),
        });
      } else {
        response = await scanWithTimeout("/api/scan/webpage", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: webUrl }),
        });
      }

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to complete scan.");

      setProgress(100);
      onScanComplete(data.links);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsScanning(false);
    }
  }, [activeTab, inputText, webUrl, onScanStart, onScanComplete]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;
    
    setError(null);
    onScanStart();
    setIsScanning(true);
    setProgress(10);
    
    try {
      const formData = new FormData();
      formData.append("file", acceptedFiles[0]);

      const response = await scanWithTimeout("/api/scan/document", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to process document.");

      setProgress(100);
      onScanComplete(data.links);
    } catch (err: any) {
      setError(err.message || "Failed to process document.");
    } finally {
      setIsScanning(false);
    }
  }, [onScanStart, onScanComplete]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    }
  });

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    setError(null);
  };

  return (
    <div className="max-w-4xl mx-auto mb-8 px-4 sm:px-0">
      <div className="bg-card-bg backdrop-blur-xl rounded-2xl glow-border overflow-hidden relative transition-colors shadow-2xl">
        {isScanning && <div className="scan-bar" />}
        
        <div className="flex flex-wrap border-b border-border" role="tablist">
          <button
            role="tab"
            aria-selected={activeTab === "text"}
            onClick={() => handleTabChange("text")}
            className={`flex-1 min-w-[100px] flex items-center justify-center gap-2 py-4 px-4 text-xs sm:text-sm font-medium transition-all focus-ring ${
              activeTab === "text" ? "tab-active" : "text-foreground/40 hover:text-foreground/70"
            }`}
          >
            <LinkIcon className="w-4 h-4" />
            TEXT / URL
          </button>
          <button
            role="tab"
            aria-selected={activeTab === "doc"}
            onClick={() => handleTabChange("doc")}
            className={`flex-1 min-w-[100px] flex items-center justify-center gap-2 py-4 px-4 text-xs sm:text-sm font-medium transition-all focus-ring ${
              activeTab === "doc" ? "tab-active" : "text-foreground/40 hover:text-foreground/70"
            }`}
          >
            <FileText className="w-4 h-4" />
            DOCUMENT
          </button>
          <button
            role="tab"
            aria-selected={activeTab === "web"}
            onClick={() => handleTabChange("web")}
            className={`flex-1 min-w-[100px] flex items-center justify-center gap-2 py-4 px-4 text-xs sm:text-sm font-medium transition-all focus-ring ${
              activeTab === "web" ? "tab-active" : "text-foreground/40 hover:text-foreground/70"
            }`}
          >
            <Globe className="w-4 h-4" />
            WEBPAGE
          </button>
        </div>

        <div className="p-4 sm:p-8">
          <AnimatePresence mode="wait">
            {activeTab === "text" && (
              <motion.div key="text" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <textarea
                  id="url-input"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Paste raw text or multiple URLs here..."
                  className="w-full h-40 bg-foreground/[0.03] border border-border rounded-xl p-4 text-foreground font-mono text-sm focus:outline-none focus:border-neon-green/50 transition-all resize-none"
                />
              </motion.div>
            )}

            {activeTab === "doc" && (
              <motion.div key="doc" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <div {...getRootProps()} className={`border-2 border-dashed rounded-xl p-8 sm:p-12 text-center transition-all cursor-pointer focus-ring outline-none ${
                    isDragActive ? "border-neon-green bg-neon-green/5" : "border-white/10 hover:border-white/20 bg-foreground/[0.02]"
                  }`}>
                  <input {...getInputProps()} />
                  <Upload className="w-12 h-12 text-foreground/20 mx-auto mb-4" />
                  <p className="text-foreground/60 mb-2 font-medium">Click or drag PDF/DOCX to scan</p>
                </div>
              </motion.div>
            )}

            {activeTab === "web" && (
              <motion.div key="web" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <input
                  type="url"
                  value={webUrl}
                  onChange={(e) => setWebUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full bg-foreground/[0.03] border border-border rounded-xl px-4 py-3 text-foreground font-mono text-sm focus:outline-none focus:border-neon-green/50 transition-all"
                />
              </motion.div>
            )}
          </AnimatePresence>

          {error && (
            <div className="mt-4 p-3 bg-danger/10 border border-danger/20 rounded-lg text-danger text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex flex-wrap justify-center gap-4">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-foreground/40 font-bold">
                <ShieldCheck className="w-3.3 h-3.3 text-neon-green" /> Safe
              </div>
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-foreground/40 font-bold">
                <AlertTriangle className="w-3.3 h-3.3 text-warning" /> Risk
              </div>
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-foreground/40 font-bold">
                <ShieldAlert className="w-3.3 h-3.3 text-danger" /> Threat
              </div>
            </div>

            <button
              onClick={handleScan}
              disabled={isScanning || (activeTab === "text" && !inputText) || (activeTab === "web" && !webUrl)}
              className="w-full sm:w-auto bg-neon-green text-white dark:text-black font-bold px-8 py-4 rounded-xl transition-all active:scale-95 disabled:opacity-50 shadow-lg hover:shadow-neon-green/20"
            >
              {isScanning ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> ANALYZING... {progress}%
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Search className="w-4 h-4" /> INITIATE SCAN
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
