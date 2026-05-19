
"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center bg-card-bg rounded-2xl glow-border">
          <AlertTriangle className="w-16 h-16 text-danger mb-4" />
          <h2 className="text-2xl font-bold mb-2">Something went wrong</h2>
          <p className="text-foreground/60 mb-6 max-w-md">
            The application encountered an unexpected error. Please try refreshing the terminal.
          </p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="flex items-center gap-2 bg-neon-green text-black px-6 py-3 rounded-xl font-bold transition-all hover:scale-105"
          >
            <RefreshCw className="w-4 h-4" />
            RETRY SESSION
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
