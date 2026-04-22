'use client';

import React from 'react';
import { Database } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function RetentionNode() {
  return (
    <div className="min-h-screen bg-slate-50 p-8 text-slate-800">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="flex items-center gap-3 text-indigo-700">
          <Database />
          <h1 className="text-2xl font-bold tracking-tight">N4_RETENTION_VAULT</h1>
        </header>

        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex border-b border-slate-100 pb-4 justify-between items-center">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest leading-none">Persistence Manifest</h2>
            <span className="text-xs font-medium px-2 py-1 bg-blue-100 text-blue-700 rounded border border-blue-200">IMMUTABLE_MODE</span>
          </div>

          <div className="prose prose-slate max-w-none prose-sm leading-relaxed">
            <ReactMarkdown>
{`The Retention Node ensures long-term storage of all recursive installation logs.

### Storage Metrics
- **Current Load:** 1.2 TB
- **Encryption:** AES-256-GCM
- **Redundancy:** TRIPLE_MIRROR_N1

### Access Permissions
- **Auditor N3:** READ_ONLY
- **Admin N6:** READ_WRITE
- **Triage N1:** WRITE_ONLY (Stream)`}
            </ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
}
