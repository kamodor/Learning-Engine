'use client';

import React, { useState } from 'react';
import { NodeBuilder } from '@/components/node-builder';
import { 
  ShieldAlert,
  Zap,
  Clock,
  Layout
} from 'lucide-react';

export default function Assessment() {
  const [activeTab, setActiveTab] = useState('STRATEGY');

  const generatePrompt = (input: string) => {
    return `
<system_constraints>
  <constraint>Zero-inference quarantine: Evaluate seamlessly from the established context. Write [DATA MISSING] if logic jumps force hallucination.</constraint>
  <constraint>Operator profile: Expert AI Prompt Engineer, Pedagogical Sage. LVFE. Schizoid-Controller. SLI-Si. Dense, dialectical, mechanism-first.</constraint>
  <constraint>Mode: APODICTIC / ADJUDICATIVE / REFRACTIVE / CAUSAL-DETERMINISTIC</constraint>
</system_constraints>

# ASSESSMENT STRATEGY PROTOCOL (N7): APODICTIC EVALUATION
## INSTALLATION CONTEXT
${input}

## TASK
Generate a multi-tiered apodictic assessment strategy validating absolute retention and comprehension for this installation.
Employ holographic-panoramic inquiry to deconstruct mastery into explicitly testable formats:

1. **Tier 1: Surface Recall (Crystalline)** -> Generate precise flashcards, drills, and multiple choice constructs evaluating core definitions and modules.
2. **Tier 2: Deep Logic (Adversarial Parables)** -> Craft adversarial scenarios, satirical allegories, zen koans, or dialectic traps testing the mental models and system assumptions.
3. **Tier 3: Practical Application (Vortical-Synergetic)** -> Outline project-based objectives, heuristics, "knowing in action", and tactical skills testing.
4. **Scoring Standards** -> Build explicit evaluation metrics, performance indicators, feedback loops, and criteria standpoints.

## OUTPUT FORMAT
<output_rules>Deliver highly robust markdown schemas. Use uncompromising structure and extreme pedagogical rigor.</output_rules>
Markdown with headers for:
- TIER 1: SURFACE RECALL & FLUENCY (Definitions, Rules, Drill Formats)
- TIER 2: ADVERSARIAL LOGIC & DIALECTIC DECONSTRUCTION (Scenarios & Koans)
- TIER 3: PRACTICAL SYNTHESIS & TACTICAL APPLICATION (Projects & Knowing-in-Action)
- APODICTIC EVALUATION METRICS (Performance Indicators & Feedback Loops)
`;
  };

  return (
    <div className="p-8">
      <NodeBuilder
        nodeId="ASSESS"
        title="Assessment Strategy"
        description="Defining the verification methods for knowledge installation integrity."
        generatePrompt={generatePrompt}
        useComplexModel
      >
        <div className="space-y-6">
          <div className="flex p-1 bg-[#0a0d12] border border-[#1f2937] rounded-xl">
             {['STRATEGY', 'METRICS', 'TIMELINE'].map(tab => (
               <button
                 key={tab}
                 onClick={() => setActiveTab(tab)}
                 className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-widest rounded-lg transition-all ${
                   activeTab === tab 
                     ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' 
                     : 'text-slate-600 hover:text-slate-400'
                 }`}
               >
                 {tab}
               </button>
             ))}
          </div>

          <div className="space-y-4">
            {activeTab === 'STRATEGY' && (
              <div className="space-y-3">
                 {[
                   { label: 'Active Recall Buffer', icon: Zap },
                   { id: 'ADVERSARIAL', label: 'Adversarial Audit', icon: ShieldAlert },
                   { id: 'PROJECT', label: 'Synthesis Project', icon: Layout }
                 ].map((item, i) => (
                   <div key={i} className="flex items-center gap-3 p-3 bg-[#111620] border border-[#1f2937] rounded-xl group hover:border-slate-700 transition-all">
                     <item.icon size={16} className="text-slate-600 group-hover:text-blue-400" />
                     <span className="text-[10px] text-slate-300 font-bold uppercase">{item.label}</span>
                   </div>
                 ))}
              </div>
            )}
            
            {activeTab === 'METRICS' && (
               <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Latency', value: '45ms' },
                    { label: 'Retention', value: '0.94' },
                    { label: 'Utility', value: 'High' },
                    { label: 'Stability', value: 'A+' }
                  ].map((metric, i) => (
                    <div key={i} className="p-3 bg-[#111620] border border-[#1f2937] rounded-xl text-center">
                       <div className="text-xs font-bold text-slate-500 uppercase mb-1">{metric.label}</div>
                       <div className="text-sm font-mono text-blue-400 font-bold">{metric.value}</div>
                    </div>
                  ))}
               </div>
            )}

            {activeTab === 'TIMELINE' && (
               <div className="p-4 bg-emerald-950/20 border border-emerald-500/30 rounded-xl flex items-center gap-4">
                  <Clock className="text-emerald-400 shrink-0" size={20} />
                  <div>
                    <h4 className="text-[10px] font-bold text-emerald-300 uppercase tracking-widest">Execution Timeline</h4>
                    <p className="text-[9px] text-emerald-400/70 mt-1">
                      Continuous assessment cycle engaged. Verification pulses every 12 hours.
                    </p>
                  </div>
               </div>
            )}
          </div>
        </div>
      </NodeBuilder>
    </div>
  );
}
