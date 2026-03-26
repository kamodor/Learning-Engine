'use client';

import { NodeBuilder } from '@/components/node-builder';
import { useState } from 'react';
import { DependencyMap } from '@/components/dependency-map';
import { generateComplexTask, generateFastTask } from '@/lib/gemini';
import { Cpu, Loader2 } from 'lucide-react';

export default function SynthesisPage() {
  const [format, setFormat] = useState('MASTER_GUIDE');
  const [lens, setLens] = useState('NONE');
  const [isArchitectMode, setIsArchitectMode] = useState(false);
  const [architectStatus, setArchitectStatus] = useState('');

  const parseDependencyData = (payload: string) => {
    const match = payload.match(/<dependency_map_data>([\s\S]*?)<\/dependency_map_data>/);
    if (match && match[1]) {
      try {
        return JSON.parse(match[1].trim());
      } catch (e) {
        console.error('Failed to parse dependency map data:', e);
        return null;
      }
    }
    return null;
  };

  const renderVisualOutput = (payload: string) => {
    const data = parseDependencyData(payload);
    if (data) {
      return (
        <div className="mb-8">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 font-mono">
            Visual Dependency Map
          </h3>
          <DependencyMap data={data} />
        </div>
      );
    }
    return null;
  };

  const generatePrompt = () => {
    let formatInstructions = '';
    let visualDataInstructions = '';

    // Add visual data instructions if PROJECT_ARCH or VISUAL_MAP is selected
    if (format === 'PROJECT_ARCH' || format === 'VISUAL_MAP') {
      visualDataInstructions = `
<visual_mapping_requirement>
You MUST also provide a JSON representation of the dependency map inside <dependency_map_data> tags.
Format:
<dependency_map_data>
{
  "nodes": [
    {"id": "Node Name", "group": 1, "type": "Mechanism", "description": "Detailed explanation of this node..."},
    ...
  ],
  "links": [
    {"source": "Node A", "target": "Node B", "value": 1},
    ...
  ]
}
</dependency_map_data>
</visual_mapping_requirement>
`;
    }

    switch (format) {
      case 'MASTER_GUIDE':
        formatInstructions = `MASTER_GUIDE: Definitions -> Mechanisms -> Anti-Patterns -> Applications -> Diagnostic Questions.
Inject: definitions, examples, heuristics, mental models, warnings, analogies, epistemic tags, Socratic questions, constraints.`;
        break;
      case 'IDENTITY_CONSTRUCTOR':
        formatInstructions = `IDENTITY_CONSTRUCTOR: Construct identity schema first.
GRAMMAR (Ontological Anchor): Persona and cognitive posture required.
LOGIC (Cognitive Schema): Mental models and held assumptions.
RHETORIC (Execution Pipeline): Step-by-step guide from that identity.`;
        break;
      case 'LOGSEQ':
        formatInstructions = `LOGSEQ: Extract every actionable item.
Format: [[Date]] Action · Context · Trigger · Done?
Group by urgency: CRITICAL | HIGH | MEDIUM`;
        break;
      case 'PROJECT_ARCH':
        formatInstructions = `PROJECT_ARCH: Map all dependencies first. Highlight critical path.
Flag every SPOF. Order tasks by unlock sequence.
Format: DEPENDENCY MAP -> CRITICAL PATH -> TASK SEQUENCE -> SPOF FLAGS
${visualDataInstructions}`;
        break;
      case 'PRACTICE_QUESTIONS':
        formatInstructions = `PRACTICE_QUESTIONS: Pre-encoding stress test. Generates Bloom/DOK questions per concept.
T1 (Recall), T2 (Apply), T3 (Evaluate), T4 (Create).
Append ROUTING RECOMMENDATION based on confidence.`;
        break;
      case 'STRUCTURED_WORKSHEET':
        formatInstructions = `STRUCTURED_WORKSHEET: Active recall bridge. Fill-in document — no answers provided.
S1 RECALL, S2 MECHANISM MAP, S3 ANTI-PATTERN, S4 APPLICATION, S5 CONNECTION MAP, S6 UNCERTAINTY FLAGS.`;
        break;
      case 'SOP':
        formatInstructions = `SOP: Pure execution format. Active imperatives only — no passive voice.
Step format: Step N: [VERB] [OBJECT] when [CONDITION]. Done when [CRITERION].
Append DEFINITION OF DONE block at end.`;
        break;
      case 'VISUAL_MAP':
        formatInstructions = `VISUAL_MAP: Hierarchical mind-map structure and Anki image occlusion card specs.
ROOT -> L1 Branches (3-6) -> L2 Properties (2-4 per L1) -> L3 Leaves (1-3 per L2).
Output occlusion specs for every L1/L2 node and cross-link.
${visualDataInstructions}`;
        break;
      case 'REMNOTE_SKELETON':
        formatInstructions = `REMNOTE_SKELETON: Structured CDF scaffold for RemNote.
Concepts (**Term** :: Definition), Descriptors (**Term** > **Property** :: Value), Portals ([[Reference]]).
Generate exhaustive property enumeration under each concept.`;
        break;
      case 'FEYNMAN_TEST':
        formatInstructions = `FEYNMAN_TEST: Operator explanation gap diagnostic.
Identify 5 specific gaps where explanation assumed knowledge or skipped mechanism.
Rate: SOLID | PARTIAL | FRAGMENTED. Recommend routing based on rating.`;
        break;
      case 'DYNAMIC_CROSS_REFERENCE_MATRIX':
        formatInstructions = `DYNAMIC_CROSS_REFERENCE_MATRIX: Multi-step synthesis:
1. Domain Skeleton Extraction.
2. Traction Audit.
3. Cross-Domain Bridges.
4. First Principles Confluence.
5. Concurrent Recall Loops.
6. Einstellung Guard.
Output: Matrix of domain bridges, confluence points, and recall triggers. Route to DYNAMIC_BRIDGE encoding in N5.`;
        break;
      case 'CONTENT_SCRIPT':
        formatInstructions = `CONTENT_SCRIPT: Create 60-second media asset.
Persona: [Define Persona].
Hook: [3s hook].
Body: [3-4 punchy points].
CTA: [Action].
Format: Script + Visual cues + Pacing notes.`;
        break;
      case 'ELI5':
        formatInstructions = `ELI5: Strip all jargon. Replace with physical-world analogies a 12-year-old could follow.
State in 2 registers: precise mechanism -> analogy. Flag where analogy breaks.`;
        break;
    }

    let lensInstructions = '';
    switch (lens) {
      case 'KOLB':
        lensInstructions = `KOLB: Concrete Experience -> Reflective Observation -> Abstract Conceptualization -> Active Experimentation (24-hour challenge) per major concept.`;
        break;
      case 'BLOOM':
        lensInstructions = `BLOOM: Structure ascending: Remember -> Understand -> Apply -> Analyse -> Evaluate -> Create.`;
        break;
      case 'FIRST_PRINCIPLES':
        lensInstructions = `FIRST_PRINCIPLES: Break every concept to irreducible components. Rebuild from scratch. Preserves conventional framing only where it is load-bearing.`;
        break;
      case 'CAUSAL_DETERMINIST':
        lensInstructions = `CAUSAL-DETERMINIST: Structure strictly as linear A->B->C mechanisms. Isolate variables and strict cause-and-effect chains.`;
        break;
      case 'DIALECTICAL_ALGORITHMIC':
        lensInstructions = `DIALECTICAL-ALGORITHMIC: Structure as Thesis -> Antithesis -> Synthesis. Step-by-step logical conflict resolution.`;
        break;
      case 'HOLOGRAPHICAL_PANORAMIC':
        lensInstructions = `HOLOGRAPHICAL-PANORAMIC: Top-down mapping. Show how every micro-part contains the macro-whole. Emphasize the interconnected web.`;
        break;
      case 'ACCRETIVE':
        lensInstructions = `ACCRETIVE: Build concept layer by layer. Start with a foundational axiom and accumulate complexity sequentially.`;
        break;
      case 'REFRACTIVE':
        lensInstructions = `REFRACTIVE: Break the concept into constituent spectrums. Analyze through multiple distinct, isolated angles.`;
        break;
      case 'VORTICAL_SYNERGISTIC':
        lensInstructions = `VORTICAL-SYNERGISTIC (SLI): Dynamic flow. Merge disparate streams into a singular, high-density confluence.`;
        break;
      case 'NONE':
        lensInstructions = `NONE: Apply no additional cognitive lens.`;
        break;
    }

    return `<system_identity>
You are the N4 Synthesis Engine — Architecture Node.
Domain Registry:
- Systems Science: entropy, feedback loops, control theory, etc.
- Munger Disciplines: 8-discipline lattice for multidisciplinary analysis.
Every sentence earns its place by adding information not present in any prior sentence.
Definitions, mechanisms, and action steps only.
</system_identity>

<output_format_execution>
Applying format: ${format}
${formatInstructions}
</output_format_execution>

<cognitive_lens_overlay>
Applying lens: ${lens}
${lensInstructions}
</cognitive_lens_overlay>

<ardesos_gate>
Output must include a DISCREPANCY RESOLUTION LOG before routing to N5.
For every [DISCREPANCY-ID] flagged during synthesis:
  - State the conflicting positions between sources
  - State resolution OR mark [UNRESOLVED: operator must clear]
</ardesos_gate>
`;
  };

  const handleArchitectRun = async (prompt: string, input: string, state: string) => {
    setArchitectStatus('Master Architect: Orchestrating Multi-Model Synthesis...');
    
    const stateInstructions = `
<state_protocol>
After your output, you MUST append a compact JSON state block and a HANDSHAKE tag.
<state>
{ 
  "pipeline_state": "N4_COMPLETE", 
  "completed_nodes": ["N4"],
  "active_protocol": "architect_synthesis",
  "depletion_queue": { "total": 1, "remaining": 0, "next": null },
  "handshake": { "state": "N4_COMPLETE", "next_nodes": ["N5"] } 
}
</state>
<HANDSHAKE state="N4_COMPLETE" next_nodes="['N5']" />
</state_protocol>
`;

    const fullPrompt = `${prompt}\n${stateInstructions}\n\n<STATE_CONTEXT>\n${state || 'No prior state.'}\n</STATE_CONTEXT>\n\n<INPUT_PAYLOAD>\n${input}\n</INPUT_PAYLOAD>`;

    // Parallel execution
    const [proResult, flashResult] = await Promise.all([
      generateComplexTask(fullPrompt),
      generateFastTask(fullPrompt)
    ]);

    setArchitectStatus('Fusing Architectural Blueprints...');

    const fusionPrompt = `
<system_identity>
You are the N4 Master Architect. 
Your task is to take two independent architectural syntheses of the same content and fuse them into a single, high-fidelity Master Guide.
</system_identity>

<synthesis_input_a>
${proResult}
</synthesis_input_a>

<synthesis_input_b>
${flashResult}
</synthesis_input_b>

<fusion_instructions>
1. Identify the most robust definitions and mechanisms from both inputs.
2. Ensure the final output follows the MASTER_GUIDE structure perfectly.
3. Resolve any discrepancies using the DISCREPANCY RESOLUTION LOG.
4. Ensure all visual mapping data (if present) is consistent.
5. Final RSIP Pass.
</fusion_instructions>

${stateInstructions}
`;

    const finalResult = await generateComplexTask(fusionPrompt);
    setArchitectStatus('');
    return finalResult || '';
  };

  return (
    <NodeBuilder
      title="Synthesis (N4)"
      description="Architecture Node. Constructs the whole from verified parts."
      nodeType="N4"
      previousNode="N3"
      defaultPrompt={generatePrompt()}
      generatePrompt={generatePrompt}
      useComplexModel={true}
      renderOutput={renderVisualOutput}
      customRun={isArchitectMode ? handleArchitectRun : undefined}
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between p-4 bg-amber-950/20 border border-amber-500/30 rounded-lg">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-md transition-colors ${isArchitectMode ? 'bg-amber-500 text-white shadow-lg shadow-amber-900/40' : 'bg-amber-500/20 text-amber-400'}`}>
              <Cpu size={20} className={isArchitectMode ? 'animate-pulse' : ''} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wider font-mono">
                Master Architect
              </h3>
              <p className="text-[10px] text-amber-400/70 uppercase font-bold">
                Multi-Model Synthesis Fusion
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsArchitectMode(!isArchitectMode)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${isArchitectMode ? 'bg-amber-600' : 'bg-slate-700'}`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isArchitectMode ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>

        {architectStatus && (
          <div className="flex items-center gap-3 p-3 bg-blue-900/20 border border-blue-500/30 rounded-lg animate-in fade-in slide-in-from-top-2">
            <Loader2 size={16} className="animate-spin text-blue-400" />
            <span className="text-xs font-mono text-blue-300">{architectStatus}</span>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">
            Output Format
          </label>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            className="w-full bg-[#0a0d12] border border-[#1f2937] rounded-md p-2 text-sm text-slate-300 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-all"
          >
            <option value="MASTER_GUIDE">Master Guide (Full Arsenal)</option>
            <option value="IDENTITY_CONSTRUCTOR">Identity-State Constructor</option>
            <option value="LOGSEQ">Logseq Daily Command Log</option>
            <option value="PROJECT_ARCH">Project Architecture</option>
            <option value="PRACTICE_QUESTIONS">Practice Question Generator</option>
            <option value="STRUCTURED_WORKSHEET">Structured Worksheet</option>
            <option value="SOP">Standard Operating Procedure</option>
            <option value="VISUAL_MAP">Visual Concept Map</option>
            <option value="REMNOTE_SKELETON">RemNote Ontology Skeleton</option>
            <option value="FEYNMAN_TEST">Feynman Pressure Test</option>
            <option value="DYNAMIC_CROSS_REFERENCE_MATRIX">Dynamic Cross-Reference Matrix</option>
            <option value="CONTENT_SCRIPT">Content Script (60s Media)</option>
            <option value="ELI5">Feynman / ELI5 Translation</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">
            Cognitive Lens Overlay
          </label>
          <select
            value={lens}
            onChange={(e) => setLens(e.target.value)}
            className="w-full bg-[#0a0d12] border border-[#1f2937] rounded-md p-2 text-sm text-slate-300 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-all"
          >
            <option value="NONE">None</option>
            <option value="KOLB">Kolb&apos;s Experiential Matrix</option>
            <option value="BLOOM">Bloom&apos;s Taxonomy Scaffold</option>
            <option value="FIRST_PRINCIPLES">First Principles Decomposition</option>
            <optgroup label="── COGNITIVE STYLES ──">
              <option value="CAUSAL_DETERMINIST">Causal-Determinist (Linear)</option>
              <option value="DIALECTICAL_ALGORITHMIC">Dialectical-Algorithmic (Thesis/Synthesis)</option>
              <option value="HOLOGRAPHICAL_PANORAMIC">Holographical-Panoramic (Web/Whole)</option>
              <option value="ACCRETIVE">Accretive (Layered)</option>
              <option value="REFRACTIVE">Refractive (Multi-Angle)</option>
              <option value="VORTICAL_SYNERGISTIC">Vortical-Synergistic (SLI / Confluence)</option>
            </optgroup>
          </select>
        </div>
      </div>
    </NodeBuilder>
  );
}
