'use client';

import React, { useState } from 'react';
import { DependencyMap } from '../../components/dependency-map';
import { 
  FlaskConical, 
  Share2, 
  Zap, 
  Layers, 
  Cpu,
  Brain,
  Search,
  MessageSquare,
  Sparkles
} from 'lucide-react';
import { motion } from 'motion/react';

const MOCK_GRAPH = {
  nodes: [
    { id: '1', group: 1, label: 'Quantum Entanglement' },
    { id: '2', group: 1, label: 'Neural Plasticity' },
    { id: '3', group: 2, label: 'Systems Theory' },
    { id: '4', group: 2, label: 'Epistemology' },
    { id: '5', group: 3, label: 'Information Entropy' },
    { id: '6', group: 3, label: 'Cognitive Science' },
  ],
  links: [
    { source: '1', target: '3', value: 1 },
    { source: '2', target: '6', value: 1 },
    { source: '5', target: '1', value: 2 },
    { source: '4', target: '2', value: 1 },
    { source: '3', target: '5', value: 1 },
    { source: '6', target: '4', value: 2 },
  ]
};

export default function AnalogicalLab() {
  const [activeLayerState, setActiveLayerState] = useState('ANALOGY');

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="border-b border-[#1f2937] pb-8 flex justify-between items-end">
        <div>
           <div className="flex items-center gap-3 mb-2">
             <div className="p-2 bg-blue-600/20 text-blue-400 rounded-xl">
               <FlaskConical size={24} />
             </div>
             <h1 className="text-3xl font-extrabold tracking-tight text-slate-100 italic">Analogical Lab</h1>
           </div>
           <p className="text-slate-400">Experimental sandbox for cross-domain analogical fusion.</p>
        </div>
        <div className="flex gap-3">
           <button className="flex items-center gap-2 px-4 py-2 bg-[#0a0d12] border border-[#1f2937] text-slate-400 rounded-lg text-xs font-bold uppercase hover:bg-slate-800 transition-all">
             <Share2 size={14} />
             Share Schema
           </button>
           <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold uppercase shadow-lg shadow-blue-900/20 hover:bg-blue-700 transition-all">
             <Zap size={14} />
             Run Pulse
           </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
           <div className="bg-[#111620] border border-[#1f2937] rounded-3xl p-1 overflow-hidden">
              <div className="bg-[#0a0d12] rounded-[22px] border border-[#1f2937] p-2">
                <DependencyMap data={MOCK_GRAPH} />
              </div>
           </div>

            <div className="grid grid-cols-3 gap-4">
              {[
                { 
                  id: 'ANALOGY', 
                  label: 'Analogy Sink', 
                  icon: Brain, 
                  color: 'blue',
                  description: 'Focuses conceptual energy into specific cross-domain mappings.'
                },
                { 
                  id: 'VECTORS', 
                  label: 'Vector Paths', 
                  icon: Search, 
                  color: 'emerald',
                  description: 'Traces semantic relationships between high-dimensional knowledge nodes.'
                },
                { 
                  id: 'NEURAL', 
                  label: 'Neural Mesh', 
                  icon: Cpu, 
                  color: 'purple',
                  description: 'Visualizes the structural integrity of the resulting analogical bridge.'
                }
              ].map(layer => (
                <div key={layer.id} className="relative group">
                  <button
                    onClick={() => setActiveLayerState(layer.id)}
                    className={`w-full p-4 rounded-2xl border transition-all flex flex-col items-center gap-3 text-center ${
                      activeLayerState === layer.id 
                        ? `bg-${layer.color}-600/10 border-${layer.color}-500/50 text-${layer.color}-400`
                        : 'bg-[#111620] border-[#1f2937] text-slate-500 hover:border-slate-700'
                    }`}
                  >
                    <layer.icon size={20} />
                    <span className="text-[10px] font-bold uppercase tracking-widest">{layer.label}</span>
                  </button>
                  
                  {/* Tooltip */}
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    whileHover={{ opacity: 1, y: 0, scale: 1 }}
                    className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-3 w-48 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <div className="bg-[#1e293b] border border-[#334155] text-slate-200 text-[10px] p-3 rounded-xl shadow-2xl text-center leading-relaxed">
                      <div className={`text-${layer.color}-400 font-bold mb-1 uppercase tracking-tighter`}>{layer.label}</div>
                      {layer.description}
                      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#1e293b] border-r border-b border-[#334155] rotate-45" />
                    </div>
                  </motion.div>
                </div>
              ))}
            </div>
        </div>

        <div className="space-y-6">
           <div className="bg-[#111620] border border-[#1f2937] rounded-2xl p-6">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                <Layers size={14} />
                Layer Configuration
              </h3>
              
              <div className="space-y-4">
                 <div className="p-4 bg-[#0a0d12] border border-[#1f2937] rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                       <Sparkles size={14} className="text-blue-400" />
                       <span className="text-[10px] font-bold text-white uppercase tracking-widest">Active Analogy</span>
                    </div>
                    <p className="text-sm text-slate-300 leading-relaxed font-medium">
                      &quot;Quantum mechanics is like a city where no one knows where they are until someone asks them.&quot;
                    </p>
                 </div>

                 <div className="pt-4 space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Coupling Intensity</label>
                    <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                       <div className="h-full w-3/4 bg-blue-500 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
                    </div>
                 </div>
              </div>
           </div>

           <div className="bg-[#111620] border border-[#1f2937] rounded-2xl p-6">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                <MessageSquare size={14} />
                Terminal Logs
              </h3>
              <div className="bg-black/40 rounded-xl p-4 font-mono text-[10px] text-emerald-500/80 space-y-1 h-[200px] overflow-auto custom-scrollbar">
                 <p>&gt; INF: INITIATING ANALOGICAL PULSE...</p>
                 <p>&gt; INF: FETCHING VECTOR NODES [12/12]</p>
                 <p>&gt; INF: MAPPING CROSS-DOMAIN CONNECTIONS...</p>
                 <p>&gt; WRN: HIGH ENTROPY DETECTED IN NODE_04</p>
                 <p>&gt; INF: RE-STABILIZING NEURAL MESH...</p>
                 <p>&gt; INF: PULSE COMPLETE. INTEGRITY: 94.2%</p>
                 <p className="animate-pulse">&gt; _</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
