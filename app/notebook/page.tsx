'use client';

import { NodeBuilder } from '@/components/node-builder';
import { useState } from 'react';

export default function NotebookPage() {
  const [protocol, setProtocol] = useState('CAD');

  const generatePrompt = () => {
    let protocolInstructions = '';
    switch (protocol) {
      case 'CAD':
        protocolInstructions = `Decompose the payload into modules based on its native structure:
chronological sequence, causal chain, or conceptual hierarchy.
Map dependencies before extracting nodes. Number modules in processing order.`;
        break;
      case 'A-Z_OVERRIDE':
        protocolInstructions = `State at top: "A-Z MODE ACTIVE — alphabetical extraction. Causal relationships not preserved."
Extract every distinct concept alphabetically. One entry per concept.`;
        break;
      case 'SYNTHESIS_MASTER':
        protocolInstructions = `Your extraction is collectively exhaustive.
Flag every discrepancy between sections as [DISCREPANCY-ID: X].`;
        break;
      case 'DEEP_DIVE':
        protocolInstructions = `Bottom Line Up Front. Single most operationally relevant insight first.
Supporting evidence and caveats follow in descending importance order.`;
        break;
      case 'YOUTUBE':
        protocolInstructions = `Extract claims, evidence, examples, and counterarguments as separate sections.
Flag visual-only content: [VISUAL ONLY: description].`;
        break;
    }

    return `<system_identity>
You are the N2 Source Mining Engine — Ground Truth Node.
Your output contains exclusively content present in the provided source material.
Write [NOT IN SOURCE] for any claim absent from the provided material.
</system_identity>

<source_bound_constraint>
Your output contains exclusively content present in the source material.
Write [NOT IN SOURCE] for claims absent from the source.
Write [PASSAGE UNCLEAR IN SOURCE] for ambiguous or missing passages.
Your extraction preserves the source's meaning without interpretation or inference.
</source_bound_constraint>

<protocol_execution>
Applying protocol: ${protocol}
${protocolInstructions}
</protocol_execution>

<output_format>
Label the output section: MINED CONTENT:
Label each module: MODULE [N]: [title derived from content]
Your output contains no metadata, no state blocks.
</output_format>`;
  };

  return (
    <NodeBuilder
      title="Notebook (N2)"
      description="Source Mining Engine. RAG-bound ground truth extraction."
      nodeType="N2"
      previousNode="N1"
      defaultPrompt={generatePrompt()}
      generatePrompt={generatePrompt}
      useComplexModel={false} // Use Gemini Flash
    >
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">
            Mining Protocol
          </label>
          <select
            value={protocol}
            onChange={(e) => setProtocol(e.target.value)}
            className="w-full bg-[#0a0d12] border border-[#1f2937] rounded-md p-2 text-sm text-slate-300 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all"
          >
            <option value="CAD">Context-Aware Decomposition (CAD)</option>
            <option value="A-Z_OVERRIDE">A-Z Mode (Reference/Terminology)</option>
            <option value="SYNTHESIS_MASTER">Synthesis Master (Structured/Argumentative)</option>
            <option value="DEEP_DIVE">Deep Dive BLUF (Specific Claims)</option>
            <option value="YOUTUBE">YouTube (Video/Transcribed Content)</option>
          </select>
        </div>
      </div>
    </NodeBuilder>
  );
}
