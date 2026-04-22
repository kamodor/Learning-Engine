"use client";

import { useEffect } from "react";
import { AlertCircle, RefreshCw, Home } from "lucide-react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log to error reporting service
    console.error("Pipeline error:", {
      message: error.message,
      digest: error.digest,
      stack: error.stack,
      timestamp: new Date().toISOString(),
    });
  }, [error]);

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-8">
      <div className="max-w-lg text-center">
        <div className="mb-6">
          <AlertCircle 
            className="w-20 h-20 text-red-500 mx-auto animate-pulse" 
            aria-hidden="true"
          />
        </div>
        
        <h1 className="text-3xl font-bold text-slate-100 mb-3">
          Pipeline Disruption Detected
        </h1>
        
        <p className="text-slate-400 mb-2">
          The ARDESOS pipeline encountered an unexpected error.
        </p>
        
        <div className="p-4 bg-slate-800 rounded-lg mb-6 text-left">
          <code className="text-sm text-red-400 break-all">
            {error.message || "Unknown error occurred"}
          </code>
          {error.digest && (
            <p className="text-xs text-slate-500 mt-2">
              Error ID: {error.digest}
            </p>
          )}
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={reset}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold transition-all"
          >
            <RefreshCw className="w-5 h-5" aria-hidden="true" />
            Restart Sequence
          </button>
          
          <Link
            href="/"
            className="flex items-center justify-center gap-2 px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-bold transition-all"
          >
            <Home className="w-5 h-5" aria-hidden="true" />
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
