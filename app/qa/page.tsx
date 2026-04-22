'use client';

import React from 'react';
import { Shield } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function QADataAuditor() {
  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-4xl mx-auto">
        <header className="flex items-center gap-3 mb-8 text-blue-900">
          <Shield />
          <h1 className="text-2xl font-bold font-mono tracking-tighter uppercase">N3_QA_AUDITOR</h1>
        </header>
        
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-semibold mb-4">Forensic Traceability Report</h2>
          <div className="prose prose-slate max-w-none">
            <ReactMarkdown>
{`### Audit Status: **PASSED**
Verification of N1 and N2 state transitions completed.

#### Traceability Matrix
| Component | Status | Checksum |
|-----------|--------|----------|
| Triage    | OK     | 0xFA2... |
| Simulator | OK     | 0xBB1... |

#### Observations
- No data leak in recursion level 3.
- All dependencies verified against manifest.`}
            </ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
}
