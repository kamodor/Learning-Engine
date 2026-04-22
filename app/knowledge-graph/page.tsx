'use client';

import React from 'react';
import { DependencyMap } from '@/components/dependency-map';

const MOCK_GRAPH = {
  nodes: [
    { id: '1', group: 1, label: 'Quantum Entanglement' },
    { id: '2', group: 1, label: 'Neural Plasticity' },
    { id: '3', group: 2, label: 'Systems Theory' },
    { id: '4', group: 2, label: 'Epistemology' },
    { id: '5', group: 3, label: 'Information Entropy' },
    { id: '6', group: 3, label: 'Cognitive Science' },
    { id: '7', group: 1, label: 'Superposition' },
    { id: '8', group: 2, label: 'Heuristics' },
    { id: '9', group: 3, label: 'Thermodynamics' },
  ],
  links: [
    { source: '1', target: '3', value: 1 },
    { source: '2', target: '6', value: 1 },
    { source: '5', target: '1', value: 2 },
    { source: '4', target: '2', value: 1 },
    { source: '3', target: '5', value: 1 },
    { source: '6', target: '4', value: 2 },
    { source: '7', target: '1', value: 3 },
    { source: '8', target: '4', value: 1 },
    { source: '9', target: '5', value: 2 },
  ]
};

export default function KnowledgeGraph() {
  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-500 h-screen flex flex-col">
       <header>
          <h1 className="text-2xl font-bold text-slate-100 italic">Neural Knowledge Graph</h1>
          <p className="text-sm text-slate-500">Mapping the conceptual architecture of your mind.</p>
       </header>
       <div className="flex-1 min-h-0 bg-[#111620] border border-[#1f2937] rounded-3xl p-4 overflow-hidden shadow-2xl relative">
         <DependencyMap data={MOCK_GRAPH} />
         
         <div className="absolute top-8 right-8 space-y-4">
           {[
             { label: 'Physics', color: 'bg-blue-500' },
             { label: 'Philosophy', color: 'bg-emerald-500' },
             { label: 'Logics', color: 'bg-amber-500' }
           ].map((legend, i) => (
             <div key={i} className="flex items-center gap-3 px-3 py-1.5 bg-[#0a0d12]/80 backdrop-blur-md border border-[#1f2937] rounded-full text-[10px] font-bold text-slate-400 uppercase tracking-widest">
               <div className={`w-2 h-2 rounded-full ${legend.color}`} />
               {legend.label}
             </div>
           ))}
         </div>
       </div>
    </div>
  );
}
