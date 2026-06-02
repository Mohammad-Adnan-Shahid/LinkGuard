"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useDropzone } from "react-dropzone";
import { FileText, Link as LinkIcon, Globe, Upload, Search, Loader2, AlertTriangle, LogIn } from "lucide-react";
import { LinkResult } from "@/lib/types";
import { useAuth } from "./AuthProvider";

interface ScannerPanelProps {
  onScanComplete: (results: LinkResult[], totalFound?: number) => void;
  onScanStart: () => void;
}

type TabType = "text" | "doc" | "web";

export default function ScannerPanel({ onScanComplete, onScanStart }: ScannerPanelProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>("text");
  const [inputText, setInputText] = useState("");
  const [webUrl, setWebUrl] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const scanWithTimeout = async (url: string, options: RequestInit) => {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 35000);
    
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

  const processResponse = async (response: Response): Promise<{ links: LinkResult[]; totalFound: number }> => {
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Failed to complete scan.");
    if (!data || !Array.isArray(data.links)) {
      throw new Error("Invalid response from server.");
    }
    return { links: data.links, totalFound: data.totalFound ?? data.links.length };
  };

  const handleScan = useCallback(async () => {
    if (!user) {
      router.push("/login");
      return;
    }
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

      const { links, totalFound } = await processResponse(response);
      setProgress(100);
      onScanComplete(links, totalFound);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
      onScanComplete([], 0);
    } finally {
      setIsScanning(false);
    }
  }, [activeTab, inputText, webUrl, onScanStart, onScanComplete, user]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;
    if (!user) {
      router.push("/login");
      return;
    }
    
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

      const { links, totalFound } = await processResponse(response);
      setProgress(100);
      onScanComplete(links, totalFound);
    } catch (err: any) {
      setError(err.message || "Failed to process document.");
      onScanComplete([], 0);
    } finally {
      setIsScanning(false);
    }
  }, [onScanStart, onScanComplete, user]);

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

  const isLoggedIn = !isLoading && user;

  return (
    <div className="max-w-4xl mx-auto mb-8 px-4 sm:px-0">
      <div className="bg-card-bg rounded-2xl border border-border overflow-hidden relative transition-colors shadow-sm">
        {isScanning && <div className="absolute top-0 left-0 w-full h-0.5 bg-primary animate-pulse z-10" />}
        
        <div className="flex border-b border-border" role="tablist">
          <button
            role="tab"
            aria-selected={activeTab === "text"}
            onClick={() => handleTabChange("text")}
            className={`flex-1 flex items-center justify-center gap-2 py-3.5 px-4 text-sm transition-colors focus-ring ${
              activeTab === "text" ? "tab-active font-medium" : "text-foreground/50 hover:text-foreground/80"
            }`}
          >
            <LinkIcon className="w-4 h-4" />
            Text / URL
          </button>
          <button
            role="tab"
            aria-selected={activeTab === "doc"}
            onClick={() => handleTabChange("doc")}
            className={`flex-1 flex items-center justify-center gap-2 py-3.5 px-4 text-sm transition-colors focus-ring ${
              activeTab === "doc" ? "tab-active font-medium" : "text-foreground/50 hover:text-foreground/80"
            }`}
          >
            <FileText className="w-4 h-4" />
            Document
          </button>
          <button
            role="tab"
            aria-selected={activeTab === "web"}
            onClick={() => handleTabChange("web")}
            className={`flex-1 flex items-center justify-center gap-2 py-3.5 px-4 text-sm transition-colors focus-ring ${
              activeTab === "web" ? "tab-active font-medium" : "text-foreground/50 hover:text-foreground/80"
            }`}
          >
            <Globe className="w-4 h-4" />
            Webpage
          </button>
        </div>

        <div className="p-6 sm:p-8">
          {!isLoading && !user && (
            <div className="mb-6 p-4 bg-warning/10 border border-warning/20 rounded-lg">
              <div className="flex items-start gap-3">
                <LogIn className="w-5 h-5 text-warning shrink-0 mt-0.5" />
                <div className="text-sm text-warning/90 flex-1">
                  <p className="font-medium">Login required to scan</p>
                  <p className="text-warning/70 mt-1 text-xs">
                    You need an account to use the scanner.
                  </p>
                </div>
                <Link
                  href="/login"
                  className="shrink-0 bg-primary text-white text-xs font-medium px-4 py-2 rounded-lg hover:opacity-90 transition-opacity"
                >
                  Login
                </Link>
              </div>
            </div>
          )}

          <AnimatePresence mode="wait">
            {activeTab === "text" && (
              <motion.div key="text" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <textarea
                  id="url-input"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Paste raw text or multiple URLs here..."
                  className="w-full h-40 bg-foreground/[0.03] border border-border rounded-lg p-4 text-foreground text-sm focus:outline-none focus:border-primary/50 transition-all resize-none"
                />
              </motion.div>
            )}

            {activeTab === "doc" && (
              <motion.div key="doc" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <div {...getRootProps()} className={`border-2 border-dashed rounded-lg p-8 sm:p-12 text-center transition-all cursor-pointer focus-ring outline-none ${
                    isDragActive ? "border-primary bg-primary/5" : "border-foreground/10 hover:border-foreground/20 bg-foreground/[0.02]"
                  }`}>
                  <input {...getInputProps()} />
                  <Upload className="w-10 h-10 text-foreground/20 mx-auto mb-3" />
                  <p className="text-foreground/60 mb-2">Click or drag PDF/DOCX to scan</p>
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
                  className="w-full bg-foreground/[0.03] border border-border rounded-lg px-4 py-3 text-foreground text-sm focus:outline-none focus:border-primary/50 transition-all"
                />
              </motion.div>
            )}
          </AnimatePresence>

          {error && (
            <div className="mt-4 p-3 bg-danger/10 border border-danger/20 rounded-lg text-danger text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <button
              onClick={handleScan}
              disabled={isScanning || !isLoggedIn || (activeTab === "text" && !inputText) || (activeTab === "web" && !webUrl) || activeTab === "doc"}
              className="bg-primary text-white font-medium px-6 py-2.5 rounded-lg transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50 shadow-sm focus-ring"
            >
              {isScanning ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Scanning... {progress}%
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Search className="w-4 h-4" /> Scan
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
