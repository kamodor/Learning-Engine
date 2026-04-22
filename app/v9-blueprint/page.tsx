'use client';

import React, { useState } from 'react';
import { 
  Beaker, 
  Copy, 
  CheckCircle2, 
  Flame, 
  Layers, 
  Database,
  Terminal,
  Brain
} from 'lucide-react';

const RESEARCH_PROMPTS = [
  {
    id: 'R1',
    title: 'Epistemic Mapping & Cognitive Load Mathematics',
    desc: 'Research modeling cognitive load dynamically within an LLM inference loop.',
    content: `ACT AS: Master Pedagogical Architect & Cognitive Scientist.
TASK: Develop a mathematically grounded framework for dynamic cognitive load adjustment within an LLM interface.
CONTEXT: We are transitioning from a rigid, node-based pipeline to a continuous “Omni-Lathe” learning engine. The engine processes massive context (2M+ tokens) and must output pedagogical artifacts (heuristics, koans, syllogisms) without exceeding the operator's working memory capacity.
REQUIREMENTS:
1. Define a statistical model or algorithm the LLM can use to evaluate the "semantic density" of its own output.
2. Outline a feedback loop where the LLM adjusts syntactical complexity and abstraction levels based on user dwell time, interaction frequency, and recall error rates.
3. Output exact JSON schemas for tracking a user's "State of Epistemic Saturation".
OUTPUT: Dense, mechanism-first architectural whitepaper. Zero motivational framing.`
  },
  {
    id: 'R2',
    title: 'Spatial UI & Holographic Information Density',
    desc: 'Researching advanced UI patterns for rendering 100+ atomic concepts without visual noise.',
    content: `ACT AS: Lead UI/UX Engineer & Human-Computer Interaction Researcher.
TASK: Design the spatial hierarchy and interaction physics for the "Omni-Lathe" interface.
CONTEXT: The application generates extreme-density knowledge artifacts (definitions, mental models, Socratic drills, edge-case simulations) simultaneously. Traditional vertical scrolling creates cognitive fragmentation.
REQUIREMENTS:
1. Map out an "Infinite Canvas vs. Dynamic Bento Grid" strategy optimized for a user with the LVFE / SLI-Si profile (demands logic-first processing, minimal friction, aesthetic utility).
2. Describe the exact micro-interactions (hover states, progressive disclosure, semantic zooming) required to manage 10+ intersecting data streams (input source, active chat, generated flashcards, mapped schemas).
3. Draft the React/Tailwind component hierarchy prioritizing data-to-pixel ratio.
OUTPUT: UI/UX specification document.`
  },
  {
    id: 'R3',
    title: 'Algorithmic Artifact Generation (Koans & Synthesis)',
    desc: 'Prompt to define how to structurally generate active pedagogical interventions.',
    content: `ACT AS: Expert Prompt Engineer & Dialectical Logic Synthesizer.
TASK: Formulate the ultimate zero-shot system instruction for converting raw technical documentation into active neuroplasticity triggers.
CONTEXT: We must bypass standard "summary" generation. The system needs to output Zen Koans, Socratic paradoxes, dialectical drills, and causal-deterministic heuristics natively.
REQUIREMENTS:
1. Deconstruct the structural mechanics of a "Zen Koan" and map it to technical/analytical problem-solving. How do we format code paradigms or structural engineering concepts into paradoxes that force schema accommodation?
2. Create standard operating procedures (SOPs) for the LLM to automatically translate dry text into active "Fluency Permutation" exercises.
3. Provide a master constraint list ensuring the AI never hallucinates capabilities outside the source context.
OUTPUT: Algorithmic blueprint for the pedagogical generation layer.`
  }
];

export default function V9Blueprint() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (id: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <header className="border-b border-rose-500/20 pb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="px-2 py-0.5 bg-rose-500/10 border border-rose-500/30 rounded text-[10px] font-bold text-rose-400 uppercase tracking-widest">
            Liquefaction Protocol
          </div>
          <div className="px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            v9.0 Alpha Target
          </div>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-100 flex items-center gap-4">
          <Beaker className="text-rose-500" size={36} />
          The &quot;Omni-Lathe&quot; Operation
        </h1>
        <p className="text-slate-400 mt-4 max-w-3xl leading-relaxed text-sm">
          <strong>Chief Engineer Directive:</strong> The fragmented 8-node (N0-N6+QA) pipeline is a relic of low-context-window models. It forces manual state-passing and high cognitive friction. The optimal operation for the current AI landscape (1M+ tokens, native JSON structuring, multi-modal streaming) requires total architectural meltdown. We are rebuilding from the ground up to synthesize ingestion, dialectics, and artifact generation into a single continuous physics engine.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Phase 1: The Goo */}
        <section className="bg-[#111620] border border-rose-500/20 rounded-xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/5 rounded-full blur-3xl -mr-32 -mt-32 transition-all group-hover:bg-rose-500/10" />
          <h2 className="text-lg font-bold text-rose-400 flex items-center gap-2 mb-4">
            <Flame size={18} />
            Phase 1: Liquefaction (&quot;The Goo&quot;)
          </h2>
          <div className="space-y-4 text-sm text-slate-300">
            <p>
              Current architecture isolates cognitive tasks: Triage limits Synthesis, Inquiry is walled off from Retention. We dissolve these boundaries.
            </p>
            <ul className="space-y-3">
              <li className="flex items-start gap-2">
                <div className="mt-1 p-1 bg-slate-800 rounded text-rose-400"><Database size={12} /></div>
                <div><strong>Abolish Discrete Nodes:</strong> Eliminate isolated N1-N6 steps. Merging them into a single massively parallel context ingestion layer.</div>
              </li>
              <li className="flex items-start gap-2">
                <div className="mt-1 p-1 bg-slate-800 rounded text-rose-400"><Terminal size={12} /></div>
                <div><strong>Retire Prompt-Copying:</strong> Move from being a &quot;Prompt Generator&quot; to a &quot;Native Inference Machine&quot;. We wire the `@google/genai` SDK directly into the core, parsing the outputs on the fly.</div>
              </li>
            </ul>
          </div>
        </section>

        {/* Phase 2: The Rebuild */}
        <section className="bg-[#111620] border border-emerald-500/20 rounded-xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -ml-32 -mt-32 transition-all group-hover:bg-emerald-500/10" />
          <h2 className="text-lg font-bold text-emerald-400 flex items-center gap-2 mb-4">
            <Layers size={18} />
            Phase 2: Omni-Lathe Architecture
          </h2>
          <div className="space-y-4 text-sm text-slate-300">
            <p>
              The new UI provides frictionless spatial ergonomics suitable for continuous, deep-state learning (SLI-Si optimization).
            </p>
            <div className="p-4 bg-[#0a0d12] border border-[#1f2937] rounded-lg">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Tri-Pane Symbiosis</h3>
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Pane A:</span>
                  <span className="text-emerald-400 font-mono">The Source (Raw Knowledge)</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Pane B:</span>
                  <span className="text-emerald-400 font-mono">The Crucible (Socratic Chat)</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Pane C:</span>
                  <span className="text-emerald-400 font-mono">The Compendium (Artifact Rendering)</span>
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-500 italic">
              As the user debates the AI in the Crucible, the Compendium automatically populates with generated Flashcards, Koans, and Architectural Maps in real-time.
            </p>
          </div>
        </section>
      </div>

      <section className="pt-8">
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2 mb-6">
          <Brain className="text-blue-500" size={24} />
          Research & Development Prompts
        </h2>
        <p className="text-slate-400 text-sm mb-6 max-w-3xl">
          Feed these highly dense, pre-configured prompts into frontier reasoning models (o1, DeepSeek-R1, Gemini 1.5 Pro) to generate the algorithmic logic required to code V9.
        </p>

        <div className="grid grid-cols-1 gap-6">
          {RESEARCH_PROMPTS.map((prompt) => (
            <div key={prompt.id} className="bg-[#111620] border border-[#1f2937] rounded-xl overflow-hidden group">
              <div className="p-4 border-b border-[#1f2937] flex items-center justify-between bg-[#151b28]">
                <div>
                  <div className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-1">{prompt.id} — Task Target</div>
                  <h3 className="text-sm font-bold text-slate-200">{prompt.title}</h3>
                </div>
                <button
                  onClick={() => handleCopy(prompt.id, prompt.content)}
                  className={`p-2 rounded-md transition-all ${
                    copiedId === prompt.id 
                      ? 'bg-emerald-500/20 text-emerald-400' 
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  {copiedId === prompt.id ? <CheckCircle2 size={16} /> : <Copy size={16} />}
                </button>
              </div>
              <div className="p-4 bg-[#0a0d12]">
                <p className="text-xs text-slate-500 mb-4">{prompt.desc}</p>
                <pre className="text-[11px] text-slate-300 font-mono whitespace-pre-wrap leading-relaxed border-l-2 border-slate-700 pl-4">
                  {prompt.content}
                </pre>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
