'use client';

import React from 'react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center justify-center p-8 font-mono">
      <h1 className="text-4xl font-bold text-blue-400 mb-4">404</h1>
      <p className="text-slate-400 mb-8 uppercase tracking-widest">Page Module Not Located</p>
      <Link 
        href="/"
        className="px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors"
      >
        RETURN TO MISSION CONTROL
      </Link>
    </div>
  );
}
