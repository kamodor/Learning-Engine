'use client';

import React, { useState } from 'react';
import { NodeBuilder } from '@/components/node-builder';
import { 
  Brain, 
  Sparkles, 
  Search, 
  Globe,
  Plus,
  Trash2,
  ChevronRight
} from 'lucide-react';

export default function Lyra() {
  const [topics, setTopics] = useState<string[]>([]);
  const [newTopic, setNewTopic] = useState('');
  const [discoveryContext, setDiscoveryContext] = useState('');

  const [topicError, setTopicError] = useState<string | null>(null);
  const [injectedTemplate, setInjectedTemplate] = useState<string>('');
  const [curatedPrompts, setCuratedPrompts] = useState<string[]>([]);

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('curated_prompts_n0');
      if (saved) {
        setCuratedPrompts(JSON.parse(saved));
      }
    }
  }, []);

  const handleSaveCurated = (output: string) => {
    const updated = [output, ...curatedPrompts].slice(0, 5); // Keep last 5
    setCuratedPrompts(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem('curated_prompts_n0', JSON.stringify(updated));
    }
  };

  const generatePrompt = (input: string) => {
    const isFocused = topics.length > 0;
    
    return `
<system_constraints>
  <constraint>Zero-inference quarantine: Generate exclusively from source material constraints unless dialectically synthesizing. Write [DATA MISSING] if logic is absent.</constraint>
  <constraint>Operator profile calibration: Expert AI Prompt Engineer, Pedagogical Sage, App Designer. LVFE (1L-3 | 2V-3). Schizoid-Controller. SLI-Si. Dense, friction-less, mechanism-first.</constraint>
  <constraint>Mode: HERMENEUTIC / DIALECTICAL-ALGORITHMIC / GENEALOGICAL / ACCRETIVE / ARCHITECTONIC / CAUSAL-DETERMINISTIC / CONSOLIDATIVE / CRYSTALLINE / REFRACTIVE / DIAGNOSTIC / APODICTIC / ADJUDICATIVE / HOLOGRAPHIC-PANORAMIC / CONFLUENT / VORTICAL-SYNERGETIC / EMERGENT</constraint>
</system_constraints>

# LYRA PROTOCOL (N0): OMNI-REORGANIZATION & COMPENDIUM GENERATION
## CONCEPTION INPUT
${input}

## TARGET VECTORS
${isFocused ? topics.join(', ') : 'Exploratory (Holographic-Panoramic Vectoring)'}

## TASK
You must act as a master AI prompt engine architect. Take the pipeline down into the raw source material and execute an emergent, vortical-synergetic discovery on the conception input. 
Use the inquiry lenses to deconstruct the purposes, design flaws, and core mechanisms of the input with the explicit aim of improving user ergonomics and applicability to relevant use cases.

Reorganize, reimagine, recontextualize, and revamp this into tailored, targeted, and pedagogically sound deliverables:
1. **Core Pedagogy**: Definitions, examples, templates, models, instructions, rules, patterns, observations, learning goals, modules, objectives, heuristics, deepities, know-how, knowing in action, rules of thumb, tips, tricks, expertise, skills.
2. **Dialectic & Inquiry**: Question stems, prompt questions, socratic questions, practice questions, practice routines, practice games, practice prompts, guidelines, drills, tactical approaches, best practices.
3. **Architecture & Cybernetics**: Mental models, schemata, schemas, assumptions, paradigms, routines, systems, criteria, standpoints, frameworks, performance indicators, controls, feedback loops, constraints.
4. **Linguistic & Rhetorical Tools**: Analogies, metaphors, standards, proverbs, zen koans, adages, apophthegm, epigrams, epithets, gnomes, mantras, witticisms, epistrophes, asyndetons, allusions, euphemisms, puns, syntactic fluency and permutations, syllogisms, all rhetorical modes, epigraphs, euphonies, cacophonies, didactic diction, humor, satire, allegories, parables.
5. **Ecosystem Extensions**: Extra media recommendations, keyword search suggestions.

${isFocused 
  ? `DIRECTION: The operator has provided specific Discovery Vectors (${topics.join(', ')}). Dynamically route generation to be hyper-focused on these topics.`
  : `DIRECTION: Operative mode is 'Exploratory'. Extract predictably and universally from the text, deploying a refractive, diagnostic, and apodictic lens.`}

## OUTPUT FORMAT
<output_rules>No conversational filler. Structural constraints front-loaded. Adopt a holographic-panoramic structural output.</output_rules>
Markdown with categorized headers synthesizing the above components directly from the input matter.

- CONCEPTUAL TOPOLOGY (Diagnostic & Genealogical mapped space)
- SOCRATIC ORDNANCE (Questions, Stems, Drills)
- PEDAGOGICAL TOOLKIT (Heuristics, Analogies, Models, Syllogisms)
- ADJUDICATIVE FEEDBACK (Flaws, Mechanisms, Constraints, Controls)
- OMNI-LINGUISTIC ARCHITECTURE (Aphorisms, Zen koans, Humor, Satire)

<state>{ "pipeline_state": "LYRA_IDEATION_COMPLETE", "turn_id": 1 }</state>
`;
  };

  const handleAddTopic = () => {
    setTopicError(null);
    const sanitizedTopic = newTopic.trim();
    if (!sanitizedTopic) {
      setTopicError('Topic cannot be empty.');
      return;
    }
    if (sanitizedTopic.length > 40) {
      setTopicError('Topic exceeds maximum length of 40 characters.');
      return;
    }
    if (topics.some(t => t.toLowerCase() === sanitizedTopic.toLowerCase())) {
      setTopicError('Topic is already in the discovery vectors.');
      return;
    }
    setTopics([...topics, sanitizedTopic]);
    setNewTopic('');
  };

  return (
    <div className="p-8">
      <NodeBuilder
        nodeId="N0"
        title="Lyra"
        description="The ideation and discovery engine. Connecting the dots before the violent removal of self."
        generatePrompt={generatePrompt}
        injectedInput={injectedTemplate}
        onSave={handleSaveCurated}
      >
        <div className="space-y-6">
          <div className="space-y-4">
             <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <Globe size={14} />
                  Discovery Vectors
                </h3>
             </div>
             
             <div>
               <div className="flex gap-2">
                 <input 
                   type="text"
                   placeholder="Inject topic..."
                   value={newTopic}
                   onChange={(e) => {
                     setNewTopic(e.target.value);
                     if (topicError) setTopicError(null);
                   }}
                   className="flex-1 bg-[#0a0d12] border border-[#1f2937] rounded-lg px-4 py-2 text-sm text-slate-300 focus:outline-none focus:border-blue-500/50"
                   onKeyDown={(e) => e.key === 'Enter' && handleAddTopic()}
                 />
                 <button 
                   onClick={handleAddTopic}
                   className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all"
                 >
                   <Plus size={18} />
                 </button>
               </div>
               {topicError && (
                 <p className="text-rose-400 text-[10px] mt-1 ml-1 font-bold">{topicError}</p>
               )}
             </div>

             <div className="flex flex-wrap gap-2">
               {topics.map((topic, i) => (
                 <div key={i} className="flex items-center gap-2 px-3 py-1 bg-blue-600/10 border border-blue-500/30 rounded-full text-[10px] font-bold text-blue-300">
                    {topic}
                    <button onClick={() => setTopics(topics.filter((_, idx) => idx !== i))}>
                      <Trash2 size={10} className="hover:text-rose-400" />
                    </button>
                 </div>
               ))}
               {topics.length === 0 && (
                 <p className="text-[10px] text-slate-600 uppercase font-bold tracking-widest italic py-2">
                   Initializing exploratory mode...
                 </p>
               )}
             </div>
          </div>

          <div className="pt-6 border-t border-[#1f2937] space-y-4">
             <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
               <Brain size={14} />
               Prompt Templates
             </h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {[
                  { label: 'Identify Analogies', outline: 'Identify and map structural analogies for: [INSERT CONCEPT]. Focus on cross-domain synthesis.' },
                  { label: 'Map Causal Chains', outline: 'Map the chronological causal chain and deterministic elements of: [INSERT EVENT/SYSTEM].' },
                  { label: 'Adversarial Teardown', outline: 'Conduct an adversarial teardown outlining the core assumptions of: [INSERT PARADIGM].' },
                  { label: 'Architectural Blueprint', outline: 'Generate a detailed architectural blueprint and state diagram for: [INSERT ARCHITECTURE].' }
                ].map((tmpl, i) => (
                  <button 
                    key={i} 
                    onClick={() => {
                       setInjectedTemplate('');
                       setTimeout(() => setInjectedTemplate(tmpl.outline), 10);
                    }}
                    className="flex flex-col items-start p-3 bg-[#111620] border border-[#1f2937] rounded-xl hover:border-blue-500/50 hover:bg-blue-900/10 transition-all text-left group"
                  >
                    <span className="text-[10px] text-blue-400 font-bold uppercase mb-1">{tmpl.label}</span>
                    <span className="text-[10px] text-slate-500 group-hover:text-slate-300 leading-relaxed truncate w-full">{tmpl.outline}</span>
                  </button>
                ))}
             </div>
          </div>

          {curatedPrompts.length > 0 && (
            <div className="pt-6 border-t border-[#1f2937] space-y-4">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <Search size={14} />
                Curated Output History
              </h3>
              <div className="space-y-2">
                {curatedPrompts.map((promptText, i) => (
                  <div key={i} className="p-3 bg-[#0a0d12] border border-[#1f2937] rounded-xl">
                    <div className="text-[10px] text-emerald-400 font-bold uppercase mb-1 flex justify-between">
                      <span>Saved Result #{curatedPrompts.length - i}</span>
                      <button 
                        className="text-slate-500 hover:text-rose-400"
                        onClick={() => {
                          const updated = curatedPrompts.filter((_, idx) => idx !== i);
                          setCuratedPrompts(updated);
                          localStorage.setItem('curated_prompts_n0', JSON.stringify(updated));
                        }}
                      >
                        Delete
                      </button>
                    </div>
                    <pre className="text-xs text-slate-400 font-mono whitespace-pre-wrap truncate max-h-20 overflow-hidden relative">
                      {promptText}
                      <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-[#0a0d12] to-transparent pointer-events-none" />
                    </pre>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="pt-6 border-t border-[#1f2937] space-y-4">
             <div className="p-4 bg-emerald-950/20 border border-emerald-500/30 rounded-xl flex items-start gap-3">
                <Sparkles className="text-emerald-400 shrink-0 mt-0.5" size={16} />
                <div>
                   <h4 className="text-[10px] font-bold text-emerald-300 uppercase tracking-widest">Ideation Heuristics</h4>
                   <p className="text-[9px] text-emerald-400/70 leading-relaxed mt-1">
                     Lyra leverages cross-domain analogical reasoning to identify non-obvious conceptual bridges.
                   </p>
                </div>
             </div>
             
             <div className="grid grid-cols-1 gap-2">
                {[
                  { label: 'First Principles', icon: Brain },
                  { label: 'Cross-Domain Sync', icon: Search }
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-[#111620] border border-[#1f2937] rounded-xl group hover:border-slate-700 transition-all">
                    <div className="flex items-center gap-3">
                      <item.icon size={14} className="text-blue-400" />
                      <span className="text-[9px] text-slate-300 font-bold uppercase">{item.label}</span>
                    </div>
                    <ChevronRight size={14} className="text-slate-600 group-hover:text-blue-400" />
                  </div>
                ))}
             </div>
          </div>
        </div>
      </NodeBuilder>
    </div>
  );
}
