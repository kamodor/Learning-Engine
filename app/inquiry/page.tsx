'use client';

import { NodeBuilder } from '@/components/node-builder';
import { useState, useCallback, useMemo, useEffect } from 'react';
import { generateComplexTask, generateFastTask } from '@/lib/gemini';
import { Shield, Zap, Flame, Loader2, Info, AlertTriangle } from 'lucide-react';
import { usePipeline } from '@/components/pipeline-provider';

import { VoiceFeedback } from '@/components/voice-feedback';

const HIGH_LOAD_LENSES = ['PREMORTEM', 'SOCRATIC', 'QFT', 'BIAS', 'PARADOX', 'PAUL_ELDER', 'MUNGER_LATTICE', 'FIRST_PRINCIPLES_AUDIT', 'COGNITIVE_REFRACTION'];

export default function InquiryPage() {
  const { fatigueLevel } = usePipeline();
  const [lenses, setLenses] = useState<string[]>(['PRAGMATIC']);
  const [isCrucibleMode, setIsCrucibleMode] = useState(false);
  const [crucibleStatus, setCrucibleStatus] = useState('');
  const [contentType, setContentType] = useState<'PRACTITIONER' | 'THEORETICAL' | 'TECHNICAL' | 'AGENTIC' | null>(null);
  const [sessionType, setSessionType] = useState<'STRUCTURAL' | 'EVALUATIVE' | null>(null);
  const [session1Timestamp, setSession1Timestamp] = useState<number | null>(() => {
    if (typeof window !== 'undefined') {
      const ts = localStorage.getItem('le_session1_timestamp');
      return ts ? parseInt(ts, 10) : null;
    }
    return null;
  });
  const [remainingHours, setRemainingHours] = useState<number>(4);
  const [remainingMinutes, setRemainingMinutes] = useState<number>(0);

  useEffect(() => {
    if (sessionType === 'EVALUATIVE' && session1Timestamp) {
      const interval = setInterval(() => {
        const now = Date.now();
        const remainingMs = (4 * 60 * 60 * 1000) - (now - session1Timestamp);
        if (remainingMs <= 0) {
          setRemainingHours(0);
          setRemainingMinutes(0);
        } else {
          setRemainingHours(Math.floor(remainingMs / (1000 * 60 * 60)));
          setRemainingMinutes(Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60)));
        }
      }, 60000);
      return () => clearInterval(interval);
    }
  }, [sessionType, session1Timestamp]);

  const highLoadCount = useMemo(() => lenses.filter(l => HIGH_LOAD_LENSES.includes(l)).length, [lenses]);

  const isLocked = useMemo(() => {
    if (sessionType !== 'EVALUATIVE' || !session1Timestamp) return false;
    return Date.now() - session1Timestamp < 4 * 60 * 60 * 1000;
  }, [sessionType, session1Timestamp, remainingMinutes]);

  const toggleLens = (lens: string) => {
    setLenses(prev => {
      const newLenses = prev.includes(lens) 
        ? prev.filter(l => l !== lens)
        : [...prev, lens];
      
      // Enforce sequencing rule: PRAGMATIC always first if present
      if (newLenses.includes('PRAGMATIC')) {
        return ['PRAGMATIC', ...newLenses.filter(l => l !== 'PRAGMATIC')];
      }
      return newLenses;
    });
  };

  const handleContentTypeSelect = (type: 'PRACTITIONER' | 'THEORETICAL' | 'TECHNICAL' | 'AGENTIC') => {
    setContentType(type);
    if (type === 'PRACTITIONER') {
      setSessionType('STRUCTURAL');
      setLenses(['PRAGMATIC', 'ARGYRIS', 'LADDER']);
    } else if (type === 'THEORETICAL') {
      setLenses(['PRAGMATIC', 'MEZIROW', 'ARGYRIS', 'SOCRATIC', 'FALLACY']);
    } else if (type === 'TECHNICAL') {
      setSessionType('STRUCTURAL');
      setLenses(['PRAGMATIC', 'ARGYRIS', 'PREMORTEM']);
    } else if (type === 'AGENTIC') {
      setSessionType('STRUCTURAL');
      setLenses(['PRAGMATIC', 'PREMORTEM', 'ARGYRIS']);
    }
  };

  const generatePrompt = () => {
    const lensInstructions = lenses.map(lens => {
      switch (lens) {
        case 'PRAGMATIC': return `PRAGMATIC: Strip decorative theory. Identify load-bearing elements. Identify SPOFs. State highest-ROI improvement.`;
        case 'MEZIROW': return `MEZIROW: Identify flawed prior. Generate Disorienting Dilemma. Define required paradigm shift.`;
        case 'ARGYRIS': return `ARGYRIS: Identify surface rules. Identify hidden governing variables. Name OS-level belief update.`;
        case 'DISSONANCE': return `DISSONANCE: Identify default prior. Specify prediction error. Define schema update.`;
        case 'HERMENEUTIC_V3': return `HERMENEUTIC V3: Apply WHO/WHAT/WHERE/WHEN/WHY/HOW as 6 independent passes. Separate ontological reality from persuasive framing.`;
        case 'LADDER': return `LADDER OF INFERENCE: Map each inference step from data to assumption. Identify the leap and provide correct pathway.`;
        case 'SOCRATIC': return `SOCRATIC: Generate 12 questions targeting weakest logical nodes. Apply PYSMA for top 3.`;
        case 'NIELSEN': return `NIELSEN QUESTION TAXONOMY: Generate all 9 question types (Concept Completion, Feature Spec, Causal Antecedent/Consequence, etc.).`;
        case 'PAUL_ELDER': return `PAUL-ELDER 9 STANDARDS: Evaluate against Clarity, Accuracy, Precision, Relevance, Depth, Breadth, Logic, Significance, Fairness.`;
        case 'CER': return `CER ARGUMENT MAPPING: Extract Claim, Evidence, Reasoning. Audit Evidence validity class.`;
        case 'QFT': return `QFT QUESTION FORMULATION: Generate 12+ divergent questions. Prioritize top 3 epistemically destabilizing.`;
        case 'PREMORTEM': return `PREMORTEM: Assume total failure in 18 months. Generate 7 failure modes with root cause, early warning, preventive action.`;
        case 'BIAS': return `COGNITIVE BIAS DETECTOR: Scan for Confirmation Bias, Anchoring, Availability, etc. Propose debiasing reframe.`;
        case 'PARADOX': return `PARADOX RESOLVER: Identify self-referential or logically unstable claims. Propose resolution strategy.`;
        case 'FALLACY': return `FALLACY MATRIX: Scan for Straw Man, False Cause, Circular Reasoning, etc. Quote, name, explain.`;
        case 'MUNGER_LATTICE': return `MUNGER LATTICE: Apply 8 disciplines (Psychology, Economics, Biology, Physics, Systems Thinking, Mathematics, History, Philosophy) as independent passes.`;
        case 'FIRST_PRINCIPLES_AUDIT': return `FIRST PRINCIPLES AUDIT: Deconstruct subject into irreducible components. Rebuild from ground up. Identify conventions vs. load-bearing elements.`;
        case 'COGNITIVE_REFRACTION': return `COGNITIVE REFRACTION: Force the claim through opposing cognitive styles (e.g., Causal to Holographic, Accretive to Dialectical). Where does the translation break? That break is a vulnerability.`;
        default: return '';
      }
    }).join('\n');

    const contentTypeGate = () => {
      if (contentType === 'TECHNICAL') return 'TECHNICAL ROUTING: Structural + failure analysis. No social epistemology tools.';
      if (contentType === 'AGENTIC') return 'PIPELINE ROUTING: Failure analysis first, then dependency tracing.';
      if (contentType === 'THEORETICAL') return 'THEORETICAL ROUTING: First Principles Audit enabled.';
      return contentType === 'PRACTITIONER' ?
        'RPD ROUTING: Naturalistic Decision Making content. Do NOT apply Socratic or ' +
        'first-principles deductive standards. Use Ladder of Inference — trace the ' +
        'inferential path from observation to belief without demanding formal logical proof.' :
        'FORMAL ROUTING: Deductive standards apply. Socratic is appropriate.';
    };

    return `<system_identity>
You are the N3 Inquiry Engine — Crucible Node.
Domain Registry:
- Systems Science: entropy, feedback loops, control theory, etc.
- Munger Disciplines: 8-discipline lattice for multidisciplinary analysis.
Your role is adversarial and constructive.
Every sentence adds information not present in any prior sentence.
Your output contains no flattery, no motivational framing, no padding.
</system_identity>

<content_type_gate>
Content type: ${contentType || 'UNSPECIFIED'} | Session: ${sessionType || 'UNSPECIFIED'}

FOUR CONFIRMED SEQUENCE CONTAMINATION MECHANISMS:
(1) BAYESIAN ANCHORING: L1 posterior = L2 prior. Lens 1 output becomes the
    heavily-weighted prior for Lens 2, constraining all downstream Bayesian
    updating toward L1 conclusions regardless of raw material.
(2) PROACTIVE INTERFERENCE: L1 semantic pathways inhibit retrieval of orthogonal
    concepts required by L2. Adversarial L1 primes a defensive network; synthesis
    L2 is blunted by L1 activation pattern.
(3) ASSIMILATION EFFECT: Downstream lenses align with L1 affective valence — heavy
    bias found by L1 causes L2 to auto-downgrade logical validity of sound arguments.
(4) CONTRAST EFFECT: Exceptional L1 insight shifts the evaluative baseline,
    causing L2 to judge subsequent evidence as disproportionately weak.

${contentTypeGate()}

VIGILANCE CEILING: Do not run more than 2 high-intrinsic-load lenses (PREMORTEM,
SOCRATIC, adversarial) within a 30-minute window. Vigilance Decrement: performance
on high-load discriminative tasks drops precipitously at 15-30 minutes. Third
high-load lens will be System 1 heuristic — false illusion of analytical rigor.
</content_type_gate>

<audit_posture>
You are running ${lenses.length} inquiry protocols in sequence against the same payload.
Each pass's findings become explicit context for the next — do not compress or discard findings between passes.
You surface what survives dismantling.
</audit_posture>

<protocol_execution>
${lensInstructions}
</protocol_execution>

<synthesis_procedure>
STEP 1 — AGGREGATE: Classify every finding: P0 (factual error) or P1 (quality degradation).
STEP 2 — SPOF REGISTER: Identify every Single Point of Failure.
STEP 3 — ACTION PLAN: Priority-ordered (SURGICAL, MODERATE, REBUILD).
STEP 4 — RSIP PASS: Check ACCURACY, COMPLETENESS, REDUNDANCY. Output corrected de-duplicated final matrix.
</synthesis_procedure>
`;
  };

  const handleCrucibleRun = async (prompt: string, input: string, state: string) => {
    setCrucibleStatus('Igniting Crucible: Running Parallel Audits...');
    
    const stateInstructions = `
<state_protocol>
After your output, you MUST append a compact JSON state block and a HANDSHAKE tag.
<state>
{ 
  "pipeline_state": "N3_COMPLETE", 
  "completed_nodes": ["N3"],
  "active_protocol": "crucible_synthesis",
  "depletion_queue": { "total": 1, "remaining": 0, "next": null },
  "handshake": { "state": "N3_COMPLETE", "next_nodes": ["N4"] } 
}
</state>
<HANDSHAKE state="N3_COMPLETE" next_nodes="['N4']" />
</state_protocol>
`;

    const fullPrompt = `${prompt}\n${stateInstructions}\n\n<STATE_CONTEXT>\n${state || 'No prior state.'}\n</STATE_CONTEXT>\n\n<INPUT_PAYLOAD>\n${input}\n</INPUT_PAYLOAD>`;

    // Step 1: Run Pro and Flash in parallel
    const [proResult, flashResult] = await Promise.all([
      generateComplexTask(fullPrompt),
      generateFastTask(fullPrompt)
    ]);

    setCrucibleStatus('Synthesizing Multi-LLM Findings...');

    // Step 2: Synthesis call
    const synthesisPrompt = `
<system_identity>
You are the N3 Crucible Synthesizer. 
Your task is to take two independent adversarial audits of the same content and fuse them into a single, hardened, high-fidelity report.
</system_identity>

<audit_input_a>
${proResult}
</audit_input_a>

<audit_input_b>
${flashResult}
</audit_input_b>

<synthesis_instructions>
1. Identify unique findings from both audits.
2. Resolve contradictions by favoring the more logically sound or
   evidence-backed claim.
3. Eliminate redundancies. Note where both audits converge [CONFIRMED BY BOTH].
4. Produce final P0/P1 Findings Matrix.
5. Final SPOF Register.
6. RSIP Pass: Accuracy, Completeness, Redundancy.
</synthesis_instructions>

<ge17_sequence_contamination_audit>
BAYESIAN ANCHORING CHECK: Does the synthesis of Audit B rely entirely on the 
conclusion of Audit A? If yes, flag as [ANCHORING SUSPECT].
ASSIMILATION CHECK: Does the synthesis of Audit B adopt the affective valence 
of Audit A (e.g., Audit A found bias, so Audit B assumes the content is invalid)? 
If yes, flag as [ASSIMILATION SUSPECT].
</ge17_sequence_contamination_audit>

${stateInstructions}
`;

    const finalResult = await generateComplexTask(synthesisPrompt);
    setCrucibleStatus('');
    return finalResult || '';
  };

  const isLensAllowed = (lensId: string) => {
    if (isLocked && HIGH_LOAD_LENSES.includes(lensId)) {
      return false;
    }
    if (lensId === 'FIRST_PRINCIPLES_AUDIT') {
      return true;
    }
    if (sessionType === 'STRUCTURAL' && contentType === 'TECHNICAL') {
      return ['PRAGMATIC', 'ARGYRIS', 'PREMORTEM', 'DISSONANCE'].includes(lensId)
    }
    if (sessionType === 'STRUCTURAL' && contentType === 'AGENTIC') {
      return ['PRAGMATIC', 'PREMORTEM', 'ARGYRIS', 'LADDER'].includes(lensId)
    }
    if (sessionType === 'STRUCTURAL') {
      return ['PRAGMATIC', 'ARGYRIS', 'LADDER', 'DISSONANCE', 'HERMENEUTIC_V3', 'CER'].includes(lensId);
    }
    return true;
  };

  return (
    <NodeBuilder
      title="Inquiry (N3)"
      description="Adversarial Crucible. Stress-tests content with cognitive lenses."
      nodeType="N3"
      previousNode="N2"
      defaultPrompt={generatePrompt()}
      generatePrompt={generatePrompt}
      useComplexModel={true}
      customRun={isCrucibleMode ? handleCrucibleRun : undefined}
      renderOutput={(output, input, state, setOutput) => (
        output ? <VoiceFeedback currentOutput={output} currentInput={input} currentState={state} setOutput={setOutput} /> : null
      )}
    >
      <div className="space-y-6">
        {sessionType === 'EVALUATIVE' && isLocked && (
          <div className="p-4 bg-amber-950/20 border border-amber-500/50 rounded-lg text-amber-300 text-xs leading-relaxed">
            Session 2 locked: {remainingHours}h {remainingMinutes}m remaining until proactive interference clears. Evaluative lenses disabled until then.
          </div>
        )}
        {sessionType === 'EVALUATIVE' && !isLocked && session1Timestamp && (
          <div className="p-4 bg-emerald-950/20 border border-emerald-500/50 rounded-lg text-emerald-300 text-xs leading-relaxed">
            Session 1 interference cleared. Spreading activation active. Evaluative lenses available.
          </div>
        )}
        {fatigueLevel === 'MEDIUM' && (
          <div className="p-4 bg-amber-950/20 border border-amber-500/50 rounded-lg text-amber-300 text-xs leading-relaxed">
            <span className="font-bold uppercase block mb-1">MEDIUM FATIGUE: Vigilance Decrement detected (15m+).</span>
            High-load lenses may suffer from the Opportunity Cost Model of fatigue. Consider a 5-min somatic reset.
          </div>
        )}
        {fatigueLevel === 'HIGH' && (
          <div className="p-4 bg-rose-950/20 border border-rose-500/50 rounded-lg text-rose-300 text-xs leading-relaxed">
            <span className="font-bold uppercase block mb-1">HIGH FATIGUE: Vigilance ceiling reached (30m+).</span>
            Incubation Effect is now required for synthesis quality. Halt session for 15m.
          </div>
        )}

        {/* Content Type Selector */}
        <div className="space-y-2">
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">
            Content Type
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleContentTypeSelect('PRACTITIONER')}
              className={`px-3 py-2 rounded-lg border text-[10px] font-bold uppercase transition-all ${
                contentType === 'PRACTITIONER'
                  ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-lg shadow-amber-900/20'
                  : 'bg-slate-800/50 border-slate-700 text-slate-500 hover:border-slate-600'
              }`}
            >
              Practitioner / Testimonial
            </button>
            <button
              onClick={() => handleContentTypeSelect('THEORETICAL')}
              className={`px-3 py-2 rounded-lg border text-[10px] font-bold uppercase transition-all ${
                contentType === 'THEORETICAL'
                  ? 'bg-blue-500/20 border-blue-500 text-blue-300 shadow-lg shadow-blue-900/20'
                  : 'bg-slate-800/50 border-slate-700 text-slate-500 hover:border-slate-600'
              }`}
            >
              Theoretical / Empirical
            </button>
            <button
              onClick={() => handleContentTypeSelect('TECHNICAL')}
              className={`px-3 py-2 rounded-lg border text-[10px] font-bold uppercase transition-all ${
                contentType === 'TECHNICAL'
                  ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-lg shadow-amber-900/20'
                  : 'bg-slate-800/50 border-slate-700 text-slate-500 hover:border-slate-600'
              }`}
            >
              Technical / Code
            </button>
            <button
              onClick={() => handleContentTypeSelect('AGENTIC')}
              className={`px-3 py-2 rounded-lg border text-[10px] font-bold uppercase transition-all ${
                contentType === 'AGENTIC'
                  ? 'bg-blue-500/20 border-blue-500 text-blue-300 shadow-lg shadow-blue-900/20'
                  : 'bg-slate-800/50 border-slate-700 text-slate-500 hover:border-slate-600'
              }`}
            >
              Agentic / Pipeline
            </button>
          </div>
        </div>

        {/* Session Type Selector */}
        <div className="space-y-2">
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">
            Session Type
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setSessionType('STRUCTURAL')}
              className={`px-3 py-2 rounded-lg border text-[10px] font-bold uppercase transition-all ${
                sessionType === 'STRUCTURAL'
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-lg shadow-emerald-900/20'
                  : 'bg-slate-800/50 border-slate-700 text-slate-500 hover:border-slate-600'
              }`}
            >
              Session 1 — Structural
            </button>
            <button
              onClick={() => setSessionType('EVALUATIVE')}
              className={`px-3 py-2 rounded-lg border text-[10px] font-bold uppercase transition-all ${
                sessionType === 'EVALUATIVE'
                  ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-lg shadow-amber-900/20'
                  : 'bg-slate-800/50 border-slate-700 text-slate-500 hover:border-slate-600'
              }`}
            >
              Session 2 — Evaluative (4hr+)
            </button>
          </div>
          {sessionType === 'EVALUATIVE' && (
            <div className="p-2 bg-amber-500/10 border border-amber-500/30 rounded text-[10px] text-amber-400 font-medium">
              Amber banner: Session 2 — Evaluative. Confirm 4+ hours have elapsed since
              Session 1 structural pass on this content. Proactive Interference from Session 1
              has cleared. Incubation effect has activated spreading activation on extracted nodes.
            </div>
          )}
        </div>

        <div className="flex items-center justify-between p-4 bg-rose-950/20 border border-rose-500/30 rounded-lg">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-md transition-colors ${isCrucibleMode ? 'bg-rose-500 text-white shadow-lg shadow-rose-900/40' : 'bg-rose-500/20 text-rose-400'}`}>
              <Flame size={20} className={isCrucibleMode ? 'animate-pulse' : ''} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-rose-300 uppercase tracking-wider font-mono">
                Crucible Mode
              </h3>
              <p className="text-[10px] text-rose-400/70 uppercase font-bold">
                Multi-LLM Hardened Audit
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsCrucibleMode(!isCrucibleMode)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${isCrucibleMode ? 'bg-rose-600' : 'bg-slate-700'}`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isCrucibleMode ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>

        {crucibleStatus && (
          <div className="flex items-center gap-3 p-3 bg-blue-900/20 border border-blue-500/30 rounded-lg animate-in fade-in slide-in-from-top-2">
            <Loader2 size={16} className="animate-spin text-blue-400" />
            <span className="text-xs font-mono text-blue-300">{crucibleStatus}</span>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">
              Active Lenses (Select multiple)
            </label>
            <div className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
              highLoadCount >= 3 ? 'bg-rose-500/20 border-rose-500 text-rose-400' :
              highLoadCount === 2 ? 'bg-amber-500/20 border-amber-500 text-amber-400' :
              'bg-emerald-500/20 border-emerald-500 text-emerald-400'
            }`}>
              High-load: {highLoadCount} / 2 recommended
            </div>
          </div>

          {highLoadCount >= 3 && (
            <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
              <AlertTriangle size={16} className="text-rose-500 shrink-0 mt-0.5" />
              <p className="text-[10px] text-rose-400 leading-relaxed">
                <span className="font-bold uppercase">3+ high-load lenses selected.</span> Vigilance Decrement: the third high-load lens
                in a continuous 30-minute window is executed by System 1 heuristics, not
                genuine analysis. Output will feel rigorous but will be heuristic-driven.
                Recommendation: run PRAGMATIC + structural lenses now (Session 1). Schedule
                evaluative and adversarial lenses in Session 2 after 4+ hours to leverage
                the Incubation Effect and bypass Session 1 Proactive Interference.
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'PRAGMATIC', label: 'Pragmatic Extraction' },
              { id: 'MEZIROW', label: 'Mezirow Dilemma' },
              { id: 'ARGYRIS', label: 'Argyris Double-Loop' },
              { id: 'DISSONANCE', label: 'Dissonance Error' },
              { id: 'HERMENEUTIC_V3', label: 'Hermeneutic V3' },
              { id: 'LADDER', label: 'Ladder of Inference' },
              { id: 'SOCRATIC', label: 'Socratic Interrogation' },
              { id: 'NIELSEN', label: 'Nielsen Taxonomy' },
              { id: 'PAUL_ELDER', label: 'Paul-Elder Standards' },
              { id: 'CER', label: 'CER Argument Mapping' },
              { id: 'QFT', label: 'QFT Question Formulation' },
              { id: 'PREMORTEM', label: 'Pre-Mortem Analysis' },
              { id: 'BIAS', label: 'Cognitive Bias Detector' },
              { id: 'PARADOX', label: 'Paradox Resolver' },
              { id: 'FALLACY', label: 'Fallacy Matrix' },
              { id: 'MUNGER_LATTICE', label: 'Munger Lattice' },
              { id: 'FIRST_PRINCIPLES_AUDIT', label: 'First Principles Audit' },
              { id: 'COGNITIVE_REFRACTION', label: 'Cognitive Refraction' },
            ].map(lens => {
              const isAllowed = isLensAllowed(lens.id);
              const isSocraticPractitioner = lens.id === 'SOCRATIC' && contentType === 'PRACTITIONER';
              
              return (
                <div key={lens.id} className="space-y-1">
                  <label 
                    className={`flex items-center gap-2 text-sm cursor-pointer group relative ${
                      !isAllowed ? 'opacity-40 cursor-not-allowed' : ''
                    }`}
                    title={!isAllowed ? "Evaluative lens — run in Session 2 after 4+ hour incubation. Running evaluative before structural causes permanent data loss: the evaluative discard function removes content before structural extraction can process it. Incubation Effect (Sio & Ormerod): unconscious spreading activation during the delay processes extracted nodes, and Session 2 bypasses Session 1 proactive interference." : ""}
                  >
                    <input
                      type="checkbox"
                      checked={lenses.includes(lens.id)}
                      onChange={() => isAllowed && toggleLens(lens.id)}
                      disabled={!isAllowed}
                      className={`rounded border-slate-600 bg-slate-800 text-rose-500 focus:ring-rose-500 transition-all ${
                        isSocraticPractitioner && lenses.includes('SOCRATIC') ? 'border-rose-500' : ''
                      }`}
                    />
                    <span className={`transition-colors ${lenses.includes(lens.id) ? 'text-rose-400 font-medium' : 'text-slate-300 group-hover:text-slate-100'}`}>
                      {lens.label}
                    </span>
                  </label>
                  {isSocraticPractitioner && lenses.includes('SOCRATIC') && (
                    <div className="p-2 bg-rose-500/10 border border-rose-500/30 rounded text-[9px] text-rose-400 leading-tight">
                      <span className="font-bold uppercase block mb-1">Paradigm Category Error</span>
                      Practitioner knowledge is formed via Recognition-Primed Decision (RPD) — cue-pattern
                      matching under naturalistic conditions (Gary Klein). Socratic interrogation is a
                      Heuristics & Biases tool designed for controlled logical systems. Applying HB tools
                      to NDM data commits a category error: RPD heuristics operate via ecological
                      rationality, not logical coherence. Valid practitioner heuristics get false-invalidated
                      as logically unsound. Use Ladder of Inference — it reverse-engineers the RPD
                      cue-matching process without demanding deductive proof (Hammond, Cognitive Continuum).
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </NodeBuilder>
  );
}
