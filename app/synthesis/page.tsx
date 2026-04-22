'use client';

import React, { useState } from 'react';
import { NodeBuilder } from '@/components/node-builder';
import { EpistemicGraph } from '@/components/epistemic-graph';
import Markdown from 'react-markdown';
import { usePipeline } from '@/components/pipeline-provider';
import { useRouter } from 'next/navigation';
import { 
  Brain, 
  Workflow,
  Sparkles,
  Network,
  AlignLeft,
  LayoutGrid
} from 'lucide-react';

export default function Synthesis() {
  const router = useRouter();
  const { setSeedPayload } = usePipeline();
  const [synthesisLevel, setSynthesisLevel] = useState(75);
  const [viewMode, setViewMode] = useState<'text' | 'graph' | 'bento'>('text');

  const handleNodeClick = (nodeId: string, details: string) => {
    setSeedPayload(details);
    router.push('/triage');
  };

  const generatePrompt = (input: string) => {
    return `
<system_constraints>
  <constraint>Zero-inference quarantine: Formulate the unified model strictly from the prior context. Write [DATA MISSING] if logic jumps force hallucination.</constraint>
  <constraint>Operator profile calibration: Expert AI Prompt Engineer, Pedagogical Sage. LVFE. Schizoid-Controller. SLI-Si. Dense, dialectical, mechanism-first.</constraint>
  <constraint>Mode: CONSOLIDATIVELY / CRYSTALLINELY / EMERGENTLY / ARCHITECTONICALLY / HOLOGRAPHIC-PANORAMICALLY / CAUSAL-DETERMINISTICALLY</constraint>
</system_constraints>

# SYNTHESIS PROTOCOL (N4): MASTER ARCHITECTURE & DIALECTICAL FUSION
## REFINED KNOWLEDGE CONTEXT
${input}

## TARGET PARAMETERS
- SYNTHESIS_LEVEL: ${synthesisLevel}%
- OUTPUT_DENSITY: MAXIMUM_COMPRESSION
- OPERATOR: ND — Normalizing Dominant

## TASK
Execute emergent, holographic-panoramic consolidation and fusion of the validated knowledge context.
Deploy inquiry lenses to reconstruct the deconstructed data into an optimized, highly ergonomic mental architecture:

1. **Unified Schematic**: Fuse disparate rules, observations, and paradigms into a singular, crystalline "Master Architecture" schema (knowing in action). **Relate every core proposition to technical citations found in the input using the [Citation: source_text] format.**
2. **Pedagogical Action Plans**: Formulate extreme-fidelity guidelines, practice games, practice routines, drills, tactical approaches, and modules grounded in causal causality. **Anchor each guideline in established sightings.**
3. **Cybernetic Control Systems**: Design a "Golden Path" performance rubric containing explicit controls, criteria, performance indicators, constraints, and dynamic feedback loops.
4. **Linguistic Consolidation**: Inject aphorisms, epigrams, proverbs, zen koans, or tactical mnemonics as cognitive hooks within the synthesis framework to drive permanent retention.

## OUTPUT FORMAT
<output_rules>Deliver highly dense and rigidly formatted markdown lists. Holographic structure. No narrative glue.</output_rules>
Markdown with headers for:
- UNIFIED SCHEMATIC (Mental Models, Paradigms & Schemata)
- THE GOLDEN PATH (Criteria, Controls, Feedback Loops & Standpoints)
- TACTICAL ENGINE (Guidelines, Practice Routines, Drills)
- CRYSTALLINE COMPENDIUM (Apophthegm, Epigrams, Aphorisms & Mnemonic Keys)

<state>{ "pipeline_state": "SYNTHESIS_CONSOLIDATED", "turn_id": 4 }</state>
`;
  };

  return (
    <div className="p-8">
      <NodeBuilder
        nodeId="N4"
        title="Synthesis"
        description="Unified mental model architecture and mnemonic fusion."
        generatePrompt={generatePrompt}
        previousNode="N3"
        useComplexModel
        renderOutput={(output, { setHighlightedCitationId, citations }) => (
          <div className="flex flex-col h-full">
            <div className="flex justify-end p-2 shrink-0 border-b border-[#1f2937] bg-[#111620]">
              <div className="flex bg-[#0a0d12] rounded-md p-0.5 border border-[#1f2937]">
                <button
                  onClick={() => setViewMode('graph')}
                  className={`p-1.5 rounded transition-all ${viewMode === 'graph' ? 'bg-blue-600/20 text-blue-400' : 'text-slate-500 hover:text-slate-300'}`}
                  title="Epistemic Graph"
                >
                  <Network size={14} />
                </button>
                <button
                  onClick={() => setViewMode('bento')}
                  className={`p-1.5 rounded transition-all ${viewMode === 'bento' ? 'bg-blue-600/20 text-blue-400' : 'text-slate-500 hover:text-slate-300'}`}
                  title="Bento Grid View"
                >
                  <LayoutGrid size={14} />
                </button>
                <button
                  onClick={() => setViewMode('text')}
                  className={`p-1.5 rounded transition-all ${viewMode === 'text' ? 'bg-blue-600/20 text-blue-400' : 'text-slate-500 hover:text-slate-300'}`}
                  title="Raw Architecture"
                >
                  <AlignLeft size={14} />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto relative min-h-[400px]">
               {viewMode === 'graph' ? (
                 <EpistemicGraph markdown={output} onNodeClick={handleNodeClick} />
               ) : viewMode === 'bento' ? (
                 <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {output.split(/^#+\s+/m).filter(Boolean).map((section, idx) => {
                      const lines = section.split('\n');
                      const title = lines[0];
                      const content = lines.slice(1).join('\n');
                      const colors = ['border-blue-500/30 bg-blue-500/5', 'border-emerald-500/30 bg-emerald-500/5', 'border-purple-500/30 bg-purple-500/5', 'border-rose-500/30 bg-rose-500/5'];
                      return (
                        <div key={idx} className={`p-4 rounded-xl border ${colors[idx % colors.length]} space-y-2`}>
                          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-200">{title}</h3>
                          <div className="text-[10px] text-slate-400 line-clamp-6 leading-relaxed">
                            <Markdown 
                              components={{
                                text: ({ value }: { value: string }) => {
                                  const parts = value.split(/(\[Citation:\s*.*?\])/g);
                                  return (
                                    <>
                                      {parts.map((part, i) => {
                                        const match = part.match(/\[Citation:\s*(.*?)\]/);
                                        if (match) {
                                          const cit = citations.find(c => c.text === match[1]);
                                          return (
                                            <span 
                                              key={i}
                                              onMouseEnter={() => cit && setHighlightedCitationId(cit.id)}
                                              onMouseLeave={() => setHighlightedCitationId(null)}
                                              className="cursor-help text-indigo-400 font-bold underline decoration-indigo-500/30 underline-offset-2 hover:text-indigo-300 transition-colors"
                                            >
                                              {part}
                                            </span>
                                          );
                                        }
                                        return part;
                                      })}
                                    </>
                                  );
                                }
                              } as any}
                            >
                              {content}
                            </Markdown>
                          </div>
                          <button 
                            onClick={() => setViewMode('text')}
                            className="text-[9px] font-bold text-blue-400 uppercase tracking-tighter hover:underline"
                          >
                            Expand section
                          </button>
                        </div>
                      )
                    })}
                 </div>
               ) : (
                 <div className="p-4 prose prose-invert prose-sm max-w-none prose-pre:bg-[#0a0d12] prose-pre:border prose-pre:border-[#1f2937]">
                    <Markdown 
                      components={{
                        text: ({ value }: { value: string }) => {
                          const parts = value.split(/(\[Citation:\s*.*?\])/g);
                          return (
                            <>
                              {parts.map((part, i) => {
                                const match = part.match(/\[Citation:\s*(.*?)\]/);
                                if (match) {
                                  const cit = citations.find(c => c.text === match[1]);
                                  return (
                                    <span 
                                      key={i}
                                      onMouseEnter={() => cit && setHighlightedCitationId(cit.id)}
                                      onMouseLeave={() => setHighlightedCitationId(null)}
                                      className="cursor-help text-indigo-400 font-bold underline decoration-indigo-500/30 underline-offset-2 hover:text-indigo-300 transition-colors"
                                    >
                                      {part}
                                    </span>
                                  );
                                }
                                return part;
                              })}
                            </>
                          );
                        }
                      } as any}
                    >
                      {output}
                    </Markdown>
                 </div>
               )}
            </div>
          </div>
        )}
      >
        <div className="space-y-6">
          <div className="space-y-4">
             <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <Workflow size={14} />
                  Synthesis Intensity
                </h3>
                <span className="text-[10px] font-mono text-blue-400 font-bold">{synthesisLevel}%</span>
             </div>
             
             <input 
               type="range"
               min="1"
               max="100"
               value={synthesisLevel}
               onChange={(e) => setSynthesisLevel(parseInt(e.target.value))}
               className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
             />
             
             <div className="flex justify-between text-[8px] text-slate-600 font-bold uppercase tracking-tighter">
                <span>Direct Mapping</span>
                <span>Abstract Fusion</span>
             </div>
          </div>

          <div className="pt-6 border-t border-[#1f2937] space-y-4">
             <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Neural Anchors</h3>
             
             <div className="space-y-2">
                {[
                  { label: 'Synergetic Snap', color: 'blue' },
                  { label: 'Relational Loop', color: 'emerald' },
                  { label: 'Operational Hook', color: 'purple' }
                ].map((anchor, i) => (
                  <div key={i} className="flex items-center justify-between p-2 bg-[#111620] border border-[#1f2937] rounded-lg">
                    <span className="text-[9px] text-slate-400 uppercase font-bold">{anchor.label}</span>
                    <Sparkles size={12} className={`text-${anchor.color}-400`} />
                  </div>
                ))}
             </div>
          </div>

          <div className="p-4 bg-purple-950/20 border border-purple-500/30 rounded-xl flex items-start gap-3">
             <Brain className="text-purple-400 shrink-0 mt-0.5" size={16} />
             <div>
               <h4 className="text-[10px] font-bold text-purple-300 uppercase tracking-widest">Synthesis Engine</h4>
               <p className="text-[9px] text-purple-400/70 leading-relaxed mt-1">
                 Calibrating for high-density conceptual fusion. Pro-level modeling activated for structural integrity.
               </p>
             </div>
          </div>
        </div>
      </NodeBuilder>
    </div>
  );
}
