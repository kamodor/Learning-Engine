'use client';

import React from 'react';
import { Activity, Shield, Terminal, Zap, Database } from 'lucide-react';
import Link from 'next/link';

export default function MissionControl() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-12">
          <div className="flex items-center gap-3 mb-2">
            <Activity className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold tracking-tight">ARDESOS Mission Control</h1>
          </div>
          <p className="text-slate-500">Recursive Installation Monitor | N1-N6 Pipeline Stability</p>
        </header>
 
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <NodeCard 
            title="Triage Node" 
            icon={<Terminal className="w-5 h-5" />} 
            status="Operational" 
            description="Payload ingestion and complexity analysis."
            href="/triage"
          />
          <NodeCard 
            title="QA Auditor" 
            icon={<Shield className="w-5 h-5" />} 
            status="Standby" 
            description="Forensic traceability and security validation."
            href="/qa"
          />
          <NodeCard 
            title="Simulator" 
            icon={<Zap className="w-5 h-5" />} 
            status="Active" 
            description="Real-time installation modeling."
            href="/simulator"
          />
        </div>
      </div>
    </main>
  );
}
 
function NodeCard({ title, icon, status, description, href }: { title: string, icon: React.ReactNode, status: string, description: string, href: string }) {
  return (
    <div className="group transition-all duration-300 hover:-translate-y-1">
      <Link
        href={href}
        className="block p-6 bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all h-full"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="p-2 bg-slate-100 rounded-lg text-slate-600 group-hover:bg-blue-50 transition-colors">
            {icon}
          </div>
          <span className="text-xs font-medium px-2 py-1 bg-green-50 text-green-700 rounded-full border border-green-100">
            {status}
          </span>
        </div>
        <h3 className="font-semibold text-lg mb-1">{title}</h3>
        <p className="text-sm text-slate-600 leading-relaxed">{description}</p>
      </Link>
    </div>
  );
}
