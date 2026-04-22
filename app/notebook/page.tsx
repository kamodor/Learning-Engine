'use client';

import React, { useState } from 'react';
import { NodeBuilder } from '@/components/node-builder';
import { EpistemicGraph } from '@/components/epistemic-graph';
import Markdown from 'react-markdown';
import { usePipeline } from '@/components/pipeline-provider';
import { useRouter } from 'next/navigation';
import { 
  Database, 
  Layers, 
  Cpu, 
  Binary,
  Link as LinkIcon,
  Plus,
  Trash2,
  ChevronRight,
  Network,
  AlignLeft
} from 'lucide-react';

export default function Notebook() {
  const router = useRouter();
  const { setSeedPayload } = usePipeline();
  const [activeSources, setActiveSources] = useState<{id: string, name: string}[]>([]);
  const [viewMode, setViewMode] = useState<'text' | 'graph'>('graph');

  const handleNodeClick = (nodeId: string, details: string) => {
    setSeedPayload(details);
    router.push('/triage');
  };

  const generatePrompt = (input: string) => {
    return `
<system_constraints>
  <constraint>Zero-inference quarantine: Build exclusively from the triaged structure. Speculation must be explicitly tagged as [SIMULATED HYPOTHESIS].</constraint>
  <constraint>Operator profile calibration: Expert AI Prompt Engineer, Pedagogical Sage, App Designer. LVFE. Schizoid-Controller. SLI-Si. Dense, friction-less, mechanism-first.</constraint>
  <constraint>Mode: ARCHITECTONICALLY / CAUSAL-DETERMINISTICALLY / EMERGENTLY / HERMENEUTICALLY / GENEALOGICALLY</constraint>
</system_constraints>

# NOTEBOOK PROTOCOL (N2): CAUSAL-DETERMINISTIC SOURCE MINING & ARCHITECTONIC CAD
## TRIAGED PAYLOAD
${input}

## ACTIVE SOURCES
${activeSources.map(s => s.name).join(', ') || 'N/A'}

## TASK
Perform deep research, genealogical analysis, and source mining on the triaged payload.
Use the inquiry lenses to deconstruct mechanisms and synthesize a flawless layout for user ergonomics:

1. **Schematics & Architectonics**: Construct a rigorous Conceptual Architectural Diagram (CAD) mapping core entities into dynamic schemata, overarching paradigms, and mental models. **Identify specific "Genealogical Alphas" in the triaged input and link to them using the [Citation: source_text] format.**
2. **Pedagogical Translation**: Translate the blueprint into heuristics, "deepities", "know-how", "knowing in action", tips, tricks, and actionable expertise. **Anchor every tactical conclusion to a forensic sighting from the source.**
3. **Ergonomic Application**: Formulate practice routines, practice games, practice prompts, tactical approaches, and skills development blocks. 
4. **Linguistic Refraction**: Interweave the design with robust aphorisms, conceptual analogies, structural metaphors, and didactic diction to deeply ingrain the data.

## OUTPUT FORMAT
<output_rules>Structural constraints front-loaded. Output in highly dense text blocks and nested lists.</output_rules>
Markdown with headers for:
- CONCEPTUAL ARCHITECTURAL DIAGRAM CAD (Schema & Flow)
- PARADIGMS, MENTAL MODELS & HEURISTICS (Knowing In Action)
- TACTICAL LEARNING & PRACTICE ENGINES (Games, Prompts, Drills)
- LINGUISTIC / ANALOGICAL SCAFFOLDING (Metaphors & Aphorisms)

<state>{ "pipeline_state": "NOTEBOOK_CAD_RENDERED", "turn_id": 3 }</state>
`;
  };

  return (
    <div className="p-8">
      <NodeBuilder
        nodeId="N2"
        title="Notebook"
        description="Source mining, research expansion, and conceptual architectural diagramming."
        generatePrompt={generatePrompt}
        previousNode="N1"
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
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
              <Database size={14} />
              Active Sources
            </h3>
            <button 
              onClick={() => {
                const name = prompt('Enter source name:');
                if (name) setActiveSources([...activeSources, { id: Date.now().toString(), name }]);
              }}
              className="text-[10px] font-bold text-blue-400 hover:text-blue-300 uppercase tracking-widest flex items-center gap-1"
            >
              <Plus size={12} />
              Add Source
            </button>
          </div>

          <div className="space-y-2">
            {activeSources.length > 0 ? (
              activeSources.map(source => (
                <div key={source.id} className="flex items-center justify-between p-3 bg-[#0a0d12] border border-[#1f2937] rounded-lg group">
                  <div className="flex items-center gap-3">
                    <LinkIcon size={14} className="text-emerald-400" />
                    <span className="text-xs text-slate-300 font-medium">{source.name}</span>
                  </div>
                  <button 
                    onClick={() => setActiveSources(activeSources.filter(s => s.id !== source.id))}
                    className="p-1 text-slate-600 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))
            ) : (
              <div className="p-8 border border-dashed border-[#1f2937] rounded-xl text-center">
                <p className="text-[10px] text-slate-600 uppercase font-bold tracking-widest">No external sources linked</p>
              </div>
            )}
          </div>

          <div className="pt-6 border-t border-[#1f2937] space-y-4">
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">CAD Components</h3>
            <div className="grid grid-cols-2 gap-2">
               {[
                 { label: 'Network Mapping', icon: Binary },
                 { label: 'Layered Logic', icon: Layers },
                 { label: 'CPU Allocation', icon: Cpu },
                 { label: 'Vector Paths', icon: ChevronRight }
               ].map((item, i) => (
                 <div key={i} className="flex items-center gap-2 p-2 bg-[#111620] border border-[#1f2937] rounded-lg">
                   <item.icon size={12} className="text-blue-400" />
                   <span className="text-[9px] text-slate-400 uppercase font-bold">{item.label}</span>
                 </div>
               ))}
            </div>
          </div>
        </div>
      </NodeBuilder>
    </div>
  );
}
