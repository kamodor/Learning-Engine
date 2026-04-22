"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log to external error tracking service
    console.error("Global error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="bg-slate-950">
        <div className="min-h-screen flex items-center justify-center p-8">
          <div className="max-w-md text-center">
            <AlertTriangle 
              className="w-24 h-24 text-red-500 mx-auto mb-6" 
              aria-hidden="true"
            />
            
            <h1 className="text-2xl font-bold text-slate-100 mb-3">
              Critical System Failure
            </h1>
            
            <p className="text-slate-400 mb-6">
              A critical error has occurred. Please try refreshing the page.
            </p>
            
            <button
              onClick={reset}
              className="flex items-center justify-center gap-2 px-8 py-4 bg-red-600 hover:bg-red-500 text-white rounded-lg font-bold transition-all mx-auto"
            >
              <RefreshCw className="w-5 h-5" aria-hidden="true" />
              Reload Application
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
