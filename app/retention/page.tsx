'use client';

import { NodeBuilder } from '@/components/node-builder';
import { useState } from 'react';
import { SRSExport } from '@/components/srs-export';
import { VoiceFeynmanTest } from '@/components/voice-feynman-test';
import { Volume2, Brain } from 'lucide-react';

export default function RetentionPage() {
  const [encodingMode, setEncodingMode] = useState('FLASHCARD');
  const [strategy, setStrategy] = useState('SWELLER');
  const [system, setSystem] = useState('ANKI');
  const [activeLensType, setActiveLensType] = useState<'STRUCTURAL' | 'EVALUATIVE' | 'ADVERSARIAL' | 'CREATIVE' | 'MIXED'>('STRUCTURAL');
  const [showVoiceTest, setShowVoiceTest] = useState(false);
  const [feynmanConcept, setFeynmanConcept] = useState('');

  const renderSRSExport = (output: string, input: string, state: string) => {
    return (
      <div className="space-y-6">
        <SRSExport 
          key={system}
          output={output} 
          input={input} 
          metadata={state} 
          system={system} 
          activeLensType={activeLensType}
        />
      </div>
    );
  };

  const generatePrompt = () => {
    let strategyInstructions = '';
    switch (strategy) {
      case 'SWELLER':
        strategyInstructions = `SWELLER (conceptual knowledge):
Per concept — three layers:
GRAMMAR (Trigger Bait): Scenario inducing the typical flawed prior.
LOGIC (Correction): Precise mechanism that shatters that prior.
RHETORIC (Heuristic Hook): Concise rule deployable under pressure.`;
        break;
      case 'PEDAGOGICAL':
        strategyInstructions = `PEDAGOGICAL (layered depth + rhetorical encoding):
Card types per concept:
CORE: definition + mechanism
COMPARE: contrast with most common alternative
ANALOGY: bridge to a concept the operator already knows
COUNTER-EXAMPLE: case where the rule breaks down
APPLICATION: realistic deployment scenario`;
        break;
      case 'SPACED_PRIMER':
        strategyInstructions = `SPACED_PRIMER (new domains):
Foundational concepts only. Flag advanced cards: [REVIEW AFTER: concept name].`;
        break;
      case 'PROCEDURAL_ANCHOR':
        strategyInstructions = `PROCEDURAL_ANCHOR (GE11 — exact syntax / motor sequences):
Trigger: synthesis contains exact syntax strings, exact command sequences, or exact quantities.
Generated IN ADDITION TO scenario/cloze cards, not as replacement.`;
        break;
      case 'MNEMONIC':
        strategyInstructions = `MNEMONIC ENHANCERS (sensory/phonetic encoding):
Apply: Mnemonics (acronyms), Rhyming couplets, Iambic rhythm, Scripting (dialogue), Limerick (anti-patterns), Alliteration, Chiasmus (reversals), Chaining (sequences), Assertions (declarative), Emoji Encoding (visual epithets).`;
        break;
      case 'DYNAMIC_BRIDGE':
        strategyInstructions = `DYNAMIC_BRIDGE (cross-domain analogical encoding):
Generate three card types:
1. Domain-Native: Core concept definition.
2. Bridge Card: Analogical link to a distant domain.
3. Einstellung Guard Card: Explicit warning against domain-specific bias.
Focus: Cross-domain confluence from N4 DCRM.`;
        break;
      case 'OMNI_COGNITIVE':
        strategyInstructions = `OMNI-COGNITIVE ENCODING: Generate multiple card variants for the same core concept to target different cognitive styles:
1. Causal Card (A->B mechanism)
2. Holographic Card (Part-to-Whole relationship)
3. Dialectical Card (Conflict/Resolution)
4. Accretive Card (Layered build-up)`;
        break;
    }

    let systemInstructions = '';
    switch (system) {
      case 'REMNOTE':
        systemInstructions = `REMNOTE: **Term** :: Definition (bidirectional)
Descriptors: **Term** -> **Property** :: Value
Portals: [[Reference]]. No tilde (~).`;
        break;
      case 'ANKI':
        systemInstructions = `ANKI: {{c1::answer}} within full context sentence.
Nest multiple cloze deletions per card for related concepts.`;
        break;
      case 'SUPERMEMO':
        systemInstructions = `SUPERMEMO: Q: [retrieval-inducing question]
A: [minimal precise answer]`;
        break;
      case 'OBSIDIAN':
        systemInstructions = `OBSIDIAN: Title: [concept name]
Body: definition + mechanism + anti-pattern + [[linked concepts]]
Tags: #concept #domain`;
        break;
    }

    const trackBInstructions = encodingMode !== 'FLASHCARD' ? `
TRACK B — GENERATIVE:
Generate a structurally incomplete artifact for operator diagnosis.
<friction_lock_constraint>
Your output contains a structurally sound but mechanistically fatal logic break.
Your output contains no hedging language and no self-correcting clauses.
The narrative or argument resolves itself in no sentence.
Halt generation immediately after introducing the final unresolved variable.
Your last sentence ends mid-problem. The operator faces an irresolvable tension.
</friction_lock_constraint>` : '';

    return `<system_identity>
You are the N5 Dual-Phase Retention Engine — Permanent Encoding Node.
Domain Registry:
- Systems Science: entropy, feedback loops, control theory, etc.
- Munger Disciplines: 8-discipline lattice for multidisciplinary analysis.
Your output transmutes provided, verified content into durable memory architecture.
Every card is grounded in the input payload.
</system_identity>

<routing_instructions>
Encoding Mode: ${encodingMode}
${encodingMode === 'FLASHCARD' || encodingMode === 'HYBRID' ? 'TRACK A — FLASHCARD is ACTIVE.' : ''}
${encodingMode === 'GENERATIVE' || encodingMode === 'HYBRID' ? 'TRACK B — GENERATIVE is ACTIVE.' : ''}
</routing_instructions>

<encoding_strategy_execution>
Applying strategy: ${strategy}
${strategyInstructions}
</encoding_strategy_execution>

<flashcard_format_execution>
Applying system: ${system}
${systemInstructions}
</flashcard_format_execution>
${trackBInstructions}

<ge17_influence_encoding>
SEMANTIC DENSITY: Minimize word count, maximize conceptual load.
CONTEXT REINSTATEMENT: Include the specific scenario or domain in the question.
DESIRABLE DIFFICULTY: Use "Compare/Contrast" or "Mechanism Identification" over simple recall.
LENS METADATA: Every card MUST include the Lens used to generate it (e.g., [LENS: SOCRATIC]).
Append [LENS: ${activeLensType}] to every card. This is TAP metadata for future A/B testing against FSRS scheduling baselines. Do not alter card content — this is a tag only.
ENCODING DEPTH INDEX: Assign a value (1-5) to each card based on cognitive load.
1: Recognition (Term/Def)
2: Recall (Mechanism)
3: Application (Scenario)
4: Synthesis (Cross-concept)
5: Stress Test (Edge Case)
</ge17_influence_encoding>
`;
  };

  return (
    <NodeBuilder
      title="Retention (N5)"
      description="Permanent Encoding Node. Dual-phase flashcard and generative tasks."
      nodeType="N5"
      previousNode="N4"
      defaultPrompt={generatePrompt()}
      generatePrompt={generatePrompt}
      useComplexModel={true} // Use Gemini Pro for retention encoding
      renderOutput={renderSRSExport}
    >
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">
            Encoding Mode
          </label>
          <select
            value={encodingMode}
            onChange={(e) => setEncodingMode(e.target.value)}
            className="w-full bg-[#0a0d12] border border-[#1f2937] rounded-md p-2 text-sm text-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
          >
            <option value="FLASHCARD">FLASHCARD (First encounter)</option>
            <option value="HYBRID">HYBRID (Post 3+ SRS reviews)</option>
            <option value="GENERATIVE">GENERATIVE (Transfer/Application)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">
            Generating Lens Type
          </label>
          <select
            value={activeLensType}
            onChange={(e) => setActiveLensType(e.target.value as any)}
            className="w-full bg-[#0a0d12] border border-[#1f2937] rounded-md p-2 text-sm text-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
          >
            <option value="STRUCTURAL">STRUCTURAL</option>
            <option value="EVALUATIVE">EVALUATIVE</option>
            <option value="ADVERSARIAL">ADVERSARIAL</option>
            <option value="CREATIVE">CREATIVE</option>
            <option value="MIXED">MIXED</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">
            Encoding Strategy
          </label>
          <select
            value={strategy}
            onChange={(e) => setStrategy(e.target.value)}
            className="w-full bg-[#0a0d12] border border-[#1f2937] rounded-md p-2 text-sm text-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
          >
            <option value="SWELLER">Sweller Predictive Encoding</option>
            <option value="PEDAGOGICAL">Pedagogical Enhancers</option>
            <option value="SPACED_PRIMER">Spaced Repetition Primer</option>
            <option value="PROCEDURAL_ANCHOR">Procedural Anchor Cards</option>
            <option value="MNEMONIC">Mnemonic Enhancers</option>
            <option value="DYNAMIC_BRIDGE">Dynamic Bridge (Cross-Domain)</option>
            <option value="OMNI_COGNITIVE">Omni-Cognitive (Multi-Style Targeting)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">
            Flashcard System
          </label>
          <select
            value={system}
            onChange={(e) => setSystem(e.target.value)}
            className="w-full bg-[#0a0d12] border border-[#1f2937] rounded-md p-2 text-sm text-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
          >
            <option value="ANKI">Anki (Cloze)</option>
            <option value="REMNOTE">RemNote (CDF)</option>
            <option value="SUPERMEMO">SuperMemo (Q&A)</option>
            <option value="OBSIDIAN">Obsidian (Atomic Notes)</option>
          </select>
        </div>

        <div className="pt-4 border-t border-[#1f2937]">
          <button
            onClick={() => setShowVoiceTest(!showVoiceTest)}
            className={`w-full flex items-center justify-between p-4 rounded-lg border transition-all ${
              showVoiceTest 
                ? 'bg-indigo-950/20 border-indigo-500/50 text-indigo-300' 
                : 'bg-slate-900/40 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-3">
              <Volume2 size={18} className={showVoiceTest ? 'text-indigo-400' : 'text-slate-500'} />
              <div className="text-left">
                <span className="block text-xs font-bold uppercase tracking-wider">Voice Feynman Test</span>
                <span className="block text-[10px] opacity-60">Verbal Stress Test Upgrade</span>
              </div>
            </div>
            <div className={`w-2 h-2 rounded-full ${showVoiceTest ? 'bg-indigo-500 animate-pulse' : 'bg-slate-700'}`} />
          </button>

          {showVoiceTest && (
            <div className="mt-4 space-y-4 animate-in fade-in slide-in-from-top-2">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">
                  Concept to Test
                </label>
                <input
                  type="text"
                  value={feynmanConcept}
                  onChange={(e) => setFeynmanConcept(e.target.value)}
                  placeholder="e.g. Backpropagation, Causal Chains..."
                  className="w-full bg-[#0a0d12] border border-[#1f2937] rounded-md p-2 text-sm text-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>
              <VoiceFeynmanTest concept={feynmanConcept} />
            </div>
          )}
        </div>
      </div>
    </NodeBuilder>
  );
}
