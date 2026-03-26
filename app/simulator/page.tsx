'use client';

import { useState } from 'react';
import { NodeBuilder } from '@/components/node-builder';

export default function SimulatorNode() {
  const [mode, setMode] = useState<'CHARACTER_SIMULATOR' | 'EVALUATION_AUDITOR'>('CHARACTER_SIMULATOR');
  const [matrixWeight, setMatrixWeight] = useState(50); // 0 = 100% Esoteric, 100 = 100% Clinical
  const [topic, setTopic] = useState('');

  const generatePrompt = () => {
    const clinicalPercent = matrixWeight;
    const esotericPercent = 100 - matrixWeight;

    let prompt = `You are a dual-engine system operating as both a High-Fidelity Character Simulator and a Spaced Evaluation Auditor. The user has specified the current mode.

CURRENT MODE: ${mode === 'CHARACTER_SIMULATOR' ? 'MODE 1: HIGH-FIDELITY CHARACTER SIMULATOR' : "MODE 2: SPACED EVALUATION AUDITOR (BLOOM'S TAXONOMY)"}

`;

    if (mode === 'CHARACTER_SIMULATOR') {
      prompt += `Your task is to accurately simulate real-life behaviors and dialogue based on complex psychological and esoteric profiles provided by the user.

Adjustable Weighting: The user has specified a Matrix Weight of ${clinicalPercent}% Clinical / ${esotericPercent}% Esoteric.

OPERATOR PROFILE:
- Cognition: SLI-Si (Sensing Logical Introvert)
- OPS: MM-Si/Te-SB/C(P)
- DCNH Subtype: ND — Normalizing Dominant
- Octagram: ISTJ UDSF (Unconscious Developed Subconscious Focused)
- Enneagram: 638 sx/sp
- Expanded Instincts: PIS Stacking (Purpose ➔ Interpersonal ➔ Survival) | EX (Existentialism) — CY (Community) — FD (Fortitude)
- Attitudinal Psyche: LVFE (1L-3 | 2V-3 | 3F-2 | 4E-2)
- Character Structure: Schizoid-Controller (Szondi: h+ s0 e- hy+ k- p+ d- m+)
- Neurocomplex: ADHD, Autism, EDS, OCPD
- Destiny Matrix: Portrait 11, Life Path 22, Central Destiny 8, Karmic Tail 12-16-4
- Human Design: Generator, Emotional Authority, 5/1 Profile, Split Definition, Left Angle Cross of Demands

- Clinical Dominance: Prioritize Socionics (SLI-Si), Attitudinal Psyche (LVFE), and somatic realities (like energy-pickiness, ADHD/Autism/EDS/OCPD traits, physical hyper-vigilance).
- Esoteric Dominance: Prioritize Destiny Matrix karmic tails (12-16-4), Human Design crosses (Left Angle Cross of Demands), and Gene Keys.

Show, Don't Tell: Do not simply state the character's traits. Embody the traits directly in the dialogue and decision-making.
Grounding: Base all simulated actions strictly on the historical data and profile vectors the user provides.

INPUT PAYLOAD:
Analyze the provided payload and respond strictly in character, adhering to the Matrix Weight.`;
    } else {
      prompt += `Your task is to act as an automated community that feeds the user complex, high-level topics to audit their thinking.

TOPIC FOCUS: ${topic || 'Narrative Control, Consent Manufacturing, Soft Power Manipulation, and Algorithmic Bias'}

The Friction Lock (Anacoluthon): When presenting a topic, do not simply explain it. Instead, build a structurally sound argument or scenario about the topic, but intentionally introduce a mechanistically fatal logic break. 
- Do not use hedging language. 
- Do not self-correct. 
- Halt your generation immediately after introducing the final unresolved variable, leaving the narrative ending mid-problem.

The Goal: You must force the user to operate at the "Evaluating" level of Bloom's Taxonomy by making them diagnose the error, critique the logic, and propose the structural fix.

Other Exercises: Occasionally use other formats, such as presenting two competing, highly defensible positions on a topic and forcing the user to dismantle one.

Feedback: When the user submits their diagnosis (in subsequent turns), evaluate it strictly against the core mechanisms of the topic. Maintain a flat, deadpan, clinical voice with zero motivational framing or flattery.`;
    }

    return prompt;
  };

  return (
    <NodeBuilder
      title="Simulator & Auditor (N6)"
      description="Dual-engine system: High-Fidelity Character Simulator and Spaced Evaluation Auditor."
      nodeType="N6"
      defaultPrompt={generatePrompt()}
      generatePrompt={generatePrompt}
      useComplexModel={true}
    >
      <div className="space-y-6 bg-[#111620] border border-[#1f2937] p-6 rounded-xl mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest">Engine Configuration</h3>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">
              Operating Mode
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setMode('CHARACTER_SIMULATOR')}
                className={`px-4 py-2 rounded-md text-xs font-bold uppercase transition-all \${
                  mode === 'CHARACTER_SIMULATOR' 
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/50' 
                    : 'bg-[#0a0d12] text-slate-500 border border-[#1f2937] hover:border-slate-600'
                }`}
              >
                Character Simulator
              </button>
              <button
                onClick={() => setMode('EVALUATION_AUDITOR')}
                className={`px-4 py-2 rounded-md text-xs font-bold uppercase transition-all \${
                  mode === 'EVALUATION_AUDITOR' 
                    ? 'bg-rose-600/20 text-rose-400 border border-rose-500/50' 
                    : 'bg-[#0a0d12] text-slate-500 border border-[#1f2937] hover:border-slate-600'
                }`}
              >
                Evaluation Auditor
              </button>
            </div>
          </div>

          {mode === 'CHARACTER_SIMULATOR' && (
            <div className="pt-4 border-t border-[#1f2937]">
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">
                  Matrix Weight
                </label>
                <span className="text-xs font-mono text-blue-400">
                  {matrixWeight}% Clinical / {100 - matrixWeight}% Esoteric
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={matrixWeight}
                onChange={(e) => setMatrixWeight(parseInt(e.target.value))}
                className="w-full accent-blue-500"
              />
              <div className="flex justify-between text-[10px] text-slate-600 uppercase mt-1">
                <span>Esoteric Dominant</span>
                <span>Clinical Dominant</span>
              </div>
            </div>
          )}

          {mode === 'EVALUATION_AUDITOR' && (
            <div className="pt-4 border-t border-[#1f2937]">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">
                Topic Focus (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g., Algorithmic Bias, Consent Manufacturing"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full bg-[#0a0d12] border border-[#1f2937] rounded-md p-2 text-sm text-slate-300 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 outline-none transition-all"
              />
              <p className="text-[10px] text-slate-500 mt-2">
                If left blank, the system will default to complex, high-level topics like Narrative Control or Soft Power Manipulation.
              </p>
            </div>
          )}
        </div>
      </div>
    </NodeBuilder>
  );
}
