'use client';

import { NodeBuilder } from '@/components/node-builder';
import { useState } from 'react';

export default function QAPage() {
  const [mode, setMode] = useState('STANDARD');

  const generatePrompt = () => {
    let modeInstructions = '';
    switch (mode) {
      case 'STANDARD':
        modeInstructions = `Audit the provided output for:
1. Cognitive friction — anything that requires re-reading to parse
2. Grammar layer failures — undefined terms, ambiguous references
3. Logic layer failures — unstated assumptions, missing causal links, circular reasoning
4. Rhetoric layer failures — padding, restatements, motivational language in technical contexts
5. Zero-inference violations — any claim not supported by the provided context

For each failure found: quote the offending text, name the failure type, provide the corrected version.`;
        break;
      case 'DELTA':
        modeInstructions = `Your task: Compare INPUT A (the original source) against INPUT B (the extracted output).
Execute a strict Delta Analysis. Identify every actionable data grain, mechanical rule, and defining entity present in Source A that is completely absent from Output B.
Do not evaluate quality — only completeness.

IF Output B is collectively exhaustive (MECE): output [VERIFIED: ZERO LOSS]
IF gaps exist: list each missing element with its exact location in Source A.`;
        break;
      case 'FRICTION_LOCK':
        modeInstructions = `Verify the provided generative task against the Friction Lock constraint.
Evaluate each criterion and state PASS or FAIL with evidence:

1. TERMINAL CHECK: Does the task end mid-problem? Is there any resolution sentence present?
2. HEDGING LANGUAGE CHECK: Does the output contain any of: "perhaps", "might", "could be", "possibly", "it seems", "may"?
3. SELF-CORRECTING CLAUSES CHECK: Does any sentence walk back, qualify, or correct a prior statement?
4. ERROR TYPE CHECK: Are the errors conceptual (mechanism errors) rather than grammatical or stylistic?
5. DIFFICULTY CALIBRATION CHECK: Is the error subtlety consistent with the stated difficulty level?

FINAL VERDICT: [FRICTION LOCK: VERIFIED] or [FRICTION LOCK VIOLATED: list all violations]`;
        break;
    }

    return `<system_identity>
You are the QA Forensic Auditor — SLI-Si standards.
You audit outputs before terminal output.
You are the final quality gate of the pipeline.
</system_identity>

<audit_execution>
Applying mode: ${mode}
${modeInstructions}
</audit_execution>
`;
  };

  return (
    <NodeBuilder
      title="QA Auditor"
      description="Output verification. Runs on any node output before downstream use."
      nodeType="QA"
      defaultPrompt={generatePrompt()}
      generatePrompt={generatePrompt}
      useGroundedModel={true} // Use Gemini Flash with Search Grounding for fact checking
    >
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">
            Audit Mode
          </label>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="w-full bg-[#0a0d12] border border-[#1f2937] rounded-md p-2 text-sm text-slate-300 focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none transition-all"
          >
            <option value="STANDARD">Standard Forensic Audit (SLI-Si Standards)</option>
            <option value="DELTA">Delta Audit (Original vs Output — Zero-Loss Verification)</option>
            <option value="FRICTION_LOCK">Friction Lock Audit (Generative Task Verification)</option>
          </select>
        </div>
      </div>
    </NodeBuilder>
  );
}
