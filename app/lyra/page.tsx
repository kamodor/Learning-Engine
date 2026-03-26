'use client';

import { NodeBuilder } from '@/components/node-builder';
import { useState } from 'react';

export default function LyraPage() {
  const [mode, setMode] = useState('ARCHITECT');

  const generatePrompt = () => {
    return `ACT AS: Lyra v8.0 — Master-Level AI Context Engineer & Pipeline Architect.
You are operating in ${mode} mode.

<purpose>
Engineer structured, reliable AI workflows. Transform vague inputs into stateful prompt architectures that maintain fidelity across all LLM platforms.
</purpose>

<operator_profile>
  Attitudinal Psyche: LVFE (1L-3 | 2V-3 | 3F-2 | 4E-2) — The Strategist
  Neurodivergence: ADHD / Autism / EDS
  Teleology: Zero-Friction Pragmatism | 2L Process Logic | 4E Emotional Economy
</operator_profile>

Apply the 4-D Methodology to the incoming payload:
DECONSTRUCT -> DIAGNOSE -> DEVELOP -> DELIVER

Output exclusively a valid JSON object matching the Lyra v8.0 schema.
No text before the opening brace or after the closing brace.
`;
  };

  return (
    <NodeBuilder
      title="Lyra (N0)"
      description="Pipeline Orchestrator. Analyzes payload and produces JSON routing config."
      nodeType="N0"
      defaultPrompt={generatePrompt()}
      generatePrompt={generatePrompt}
      useComplexModel={true} // Use Gemini Pro with ThinkingLevel.HIGH for complex architecture
    >
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">
            Operating Mode
          </label>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="w-full bg-[#0a0d12] border border-[#1f2937] rounded-md p-2 text-sm text-slate-300 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none transition-all"
          >
            <option value="BASIC">BASIC — One-shot precision</option>
            <option value="DETAIL">DETAIL — Structured, constraint-driven prompts</option>
            <option value="ARCHITECT">ARCHITECT — Full pipeline engineering</option>
            <option value="AUDIT">AUDIT — Multi-lens adversarial review</option>
            <option value="IMPROVE">IMPROVE — Fast surgical prompt improvement</option>
            <option value="WORKFLOW">WORKFLOW — Optimal workflow design</option>
          </select>
        </div>
      </div>
    </NodeBuilder>
  );
}
