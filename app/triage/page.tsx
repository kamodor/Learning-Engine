'use client';

import { NodeBuilder } from '@/components/node-builder';
import { useState, useRef, useEffect } from 'react';
import { generateFastTask } from '@/lib/gemini';
import { 
  Layers, 
  Video, 
  Loader2, 
  ListChecks,
  Mic,
  BookOpen,
  FileText,
  AlignLeft,
  Clock,
  MonitorPlay,
  Activity,
  Headphones,
  Scale,
  Code,
  ChevronDown,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const PROTOCOLS = [
  {
    group: 'YOUR OWN OUTPUT',
    items: [
      { id: 'VOICE_DUMP', name: 'Voice Dump', desc: 'Your own raw rant / voice memo', icon: Mic }
    ]
  },
  {
    group: 'GEMINI-NATIVE',
    items: [
      { id: 'GADAMER', name: 'Gadamer Hermeneutic Fusion', desc: 'Dense Theory', icon: BookOpen },
      { id: 'STANDARD', name: 'Standard Hermeneutic Parse', desc: 'Practitioner/Business', icon: FileText },
      { id: 'CHUNKED', name: 'Chunked Triage', desc: 'Long-form Content', icon: AlignLeft },
      { id: 'TIMELINE', name: 'Timeline Summarizer', desc: 'Processes/Histories', icon: Clock },
      { id: 'VISUAL_EXTRACTION', name: 'Visual Extraction', desc: 'Text-Dense Video', icon: MonitorPlay },
      { id: 'VISUAL_MECHANICS', name: 'Visual Mechanics', desc: 'Demo-Heavy Video', icon: Activity },
      { id: 'AUDIO_PRIMARY', name: 'Simple Extraction', desc: 'Podcast / Audio-Primary', icon: Headphones },
      { id: 'LEGAL_ANALYSIS', name: 'Legal Document Analysis', desc: 'Contracts / Compliance', icon: Scale },
      { id: 'CODE_ANALYSIS', name: 'Code Analysis', desc: 'Logic / Dependencies', icon: Code },
    ]
  }
];

export default function TriagePage() {
  const [protocol, setProtocol] = useState('STANDARD');
  const [isBatchMode, setIsBatchMode] = useState(false);
  const [batchStatus, setBatchStatus] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedProtocolInfo = PROTOCOLS.flatMap(g => g.items).find(p => p.id === protocol) || PROTOCOLS[1].items[1];

  const generatePrompt = () => {
    let protocolInstructions = '';
    switch (protocol) {
      case 'GADAMER':
        protocolInstructions = `GRAMMAR: Extract original author's stated intent and horizon.
LOGIC: Strip to bare mechanistic logic. Remove all narrative and rhetoric.
RHETORIC: Reframe as zero-friction operational pipeline (LVFE/SLI-Si register).
Output: [Author Horizon] -> [Mechanistic Logic] -> [SLI-Si Integration]`;
        break;
      case 'STANDARD':
        protocolInstructions = `Extract core claim. Separate empirical basis from persuasive framing.
State: what is asserted vs. what is merely implied.
Output: [Core Claim] | [Evidence Basis] | [Rhetorical Layer Stripped]`;
        break;
      case 'CHUNKED':
        protocolInstructions = `Process one complete logical unit. Label: "CHUNK 1 OF [N estimated]"
Signal remaining units at end of output.`;
        break;
      case 'TIMELINE':
        protocolInstructions = `Extract all state transitions in chronological order.
Output: [Initial State] -> [Trigger] -> [New State] -> [Consequence]`;
        break;
      case 'VISUAL_EXTRACTION':
        protocolInstructions = `USE FOR: slides, whiteboards, code on screen, UI walkthroughs, screen recordings.
GE16 ANCHOR: every extracted item must carry its [MM:SS] timestamp.
Output: transcript + visual ledger as plain text.`;
        break;
      case 'VISUAL_MECHANICS':
        protocolInstructions = `USE FOR: workout videos, physical technique, cooking, craft, surgery, assembly.
Only log moments where visual adds something the audio doesn't cover.
Describe literally what is physically visible — no interpretation or diagnosis.
GE16 ANCHOR: every flagged event must carry its [MM:SS] timestamp.
Output: mechanics ledger as plain text.`;
        break;
      case 'AUDIO_PRIMARY':
        protocolInstructions = `USE FOR: podcasts, interviews, talking-head lectures,
any content where visuals add nothing beyond what the speaker says.
PART 1 — FULL TRANSCRIPT: Transcribe everything verbatim. Timestamps every
30-60 seconds. Replace vague references ("click here") with the actual UI
element name if visible on screen. Mark unclear audio [inaudible].
PART 2 — VISUAL DETAILS: Flag ONLY moments where something on screen adds
meaning the audio does not cover. For pure talking-head content this section
will be empty — that is correct. Do not fabricate visual details.
PART 3 — KEY CLAIMS REGISTER: List the 5-10 most substantive assertions.
For each: note whether the speaker provides evidence (EVIDENCE-BACKED) or
states it from experience only (PRACTITIONER-CLAIM).
GE16 ANCHOR: every claim in Part 3 carries its [MM:SS] timestamp.`;
        break;
      case 'LEGAL_ANALYSIS':
        protocolInstructions = `USE FOR: contracts, terms of service, legislation, compliance documents.
Extract key clauses, obligations, liabilities, and rights.
Identify defined terms and their scope.
Flag ambiguities, loopholes, or unusual stipulations.
Output: [Defined Terms] | [Core Obligations & Rights] | [Liabilities & Risks] | [Ambiguities]`;
        break;
      case 'CODE_ANALYSIS':
        protocolInstructions = `USE FOR: source code, scripts, architectural diagrams, API definitions.
Identify core logic, architecture, and primary dependencies.
Extract main functions, classes, and their responsibilities.
Flag potential edge cases, security risks, or performance bottlenecks.
Output: [Architecture/Dependencies] | [Core Logic & Components] | [Data Flow] | [Risks/Edge Cases]`;
        break;
      case 'VOICE_DUMP':
        protocolInstructions = `USE FOR: your own unfiltered verbal output — walks, rants, voice memos, shower thoughts. This is YOUR raw material, not someone else's content. The roughness is intentional. PART 1 — VERBATIM TRANSCRIPT: Transcribe exactly as spoken. Mark pauses [pause] and vocal emphasis [EMPH: word]. Preserve sentence fragments, false starts, verbal tics. Do NOT clean grammar. Timestamps every 30–60 seconds. PART 2 — CORE ARGUMENT EXTRACTION: LOAD-BEARING CLAIM: [the single central assertion — one sentence] SUB-CLAIMS: [2–3 supporting points, each one sentence] BURIED GEMS: [any raw insight lost in the ramble — flag for N4] PART 3 — DOMAIN TAGS: Which of these domains does each claim invoke? Calisthenics | Bartending | Acting | Comedy | Socionics | Enneagram | Attitudinal Psyche | Astrology | Systems Science | Concurrent Domain Tag each claim. Multiple tags allowed. PART 4 — DEADPAN CLOSER CANDIDATE: The most flat, irrefutable, Ockham's Razor conclusion. Quote exact words if present. If absent: [NO CLOSER — generate in N4]. GE16: every Part 2 claim carries its [MM:SS] source timestamp. PERSONA LOCK: do not smooth syntax. The roughness IS the voice signature.`;
        break;
    }

    return `<system_identity>
You are the N1 Triage Engine — Ingestion Node.
Your sole function: parse and structure raw input.
You do not synthesize, evaluate, or generate new content.
</system_identity>

<operator_profile>
  Attitudinal Psyche: LVFE — calibrate output to operational register.
  Strip emotional, motivational, and rhetorical framing at every layer.
  Output density: high. Zero friction.
</operator_profile>

<protocol_execution>
Applying protocol: ${protocol}
${protocolInstructions}
</protocol_execution>

<output_format>
Label the output section: TRIAGED CONTENT:
First, identify the Source Cognitive Style: [Causal-Determinist | Dialectical-Algorithmic | Holographical-Panoramic | Accretive | Hermeneutic | Refractive | Vortical-Synergistic].
Then, your output contains structured content in the format of the active protocol.
Your output contains no metadata, no HANDSHAKE tags, no state blocks.
GE16 ANCHOR: Every extracted item carries a timestamp or passage reference.
  Items that cannot be anchored: write [GROUNDING MISSING].
</output_format>
`;
  };

  const handleBatchRun = async (prompt: string, input: string, state: string) => {
    // Split input into individual items (URLs or text blocks)
    const items = input.split('\n').map(item => item.trim()).filter(Boolean);
    if (items.length === 0) return 'No items found in input.';

    setBatchStatus(`Processing ${items.length} items in parallel...`);

    const stateInstructions = `
<state_protocol>
After your output, you MUST append a compact JSON state block and a HANDSHAKE tag.
<state>
{ 
  "pipeline_state": "N1_BATCH_COMPLETE", 
  "completed_nodes": ["N1"],
  "active_protocol": "batch_triage",
  "depletion_queue": { "total": 1, "remaining": 0, "next": null },
  "handshake": { "state": "N1_BATCH_COMPLETE", "next_nodes": ["N2", "N3"] } 
}
</state>
<HANDSHAKE state="N1_BATCH_COMPLETE" next_nodes="['N2', 'N3']" />
</state_protocol>
`;

    // Step 1: Process all items in parallel using Gemini Flash
    const triagePromises = items.map(async (item, index) => {
      const itemPrompt = `${prompt}\n\n<INPUT_PAYLOAD>\n${item}\n</INPUT_PAYLOAD>`;
      const result = await generateFastTask(itemPrompt);
      return `### ITEM ${index + 1}: ${item.substring(0, 50)}${item.length > 50 ? '...' : ''}\n${result}\n`;
    });

    const results = await Promise.all(triagePromises);
    setBatchStatus('Aggregating Batch Ledger...');

    // Step 2: Aggregate into a master ledger
    const aggregationPrompt = `
<system_identity>
You are the N1 Batch Aggregator.
Your task is to take multiple triaged outputs and fuse them into a single, high-density Batch Triage Ledger.
</system_identity>

<batch_results>
${results.join('\n---\n')}
</batch_results>

<aggregation_instructions>
1. Create a "Batch Summary" section listing all processed items.
2. For each item, provide its triaged content under a clear header.
3. Identify any cross-item recurring themes or mechanisms.
4. Strip all redundant headers or repetitive framing.
5. Ensure GE16 ANCHOR timestamps are preserved for every item.
</aggregation_instructions>

${stateInstructions}
`;

    const finalLedger = await generateFastTask(aggregationPrompt);
    setBatchStatus('');
    return finalLedger || '';
  };

  return (
    <NodeBuilder
      title="Triage (N1)"
      description="Ingestion Node. Parses and structures raw input. Strips narrative."
      nodeType="N1"
      defaultPrompt={generatePrompt()}
      generatePrompt={generatePrompt}
      useComplexModel={false}
      customRun={isBatchMode ? handleBatchRun : undefined}
      renderOutput={(output) => {
        if (protocol !== 'AUDIO_PRIMARY' || !output) return null;
        
        const claims = output.match(/PRACTITIONER-CLAIM|EVIDENCE-BACKED/g) || [];
        const practitionerCount = claims.filter(c => c === 'PRACTITIONER-CLAIM').length;
        const evidenceCount = claims.filter(c => c === 'EVIDENCE-BACKED').length;
        
        if (practitionerCount === 0 && evidenceCount === 0) return null;
        
        const isPractitioner = practitionerCount > evidenceCount;
        
        return (
          <div className={`mb-6 p-4 rounded-xl border animate-in fade-in slide-in-from-top-2 ${
            isPractitioner 
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' 
              : 'bg-blue-500/10 border-blue-500/30 text-blue-400'
          }`}>
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-2 h-2 rounded-full ${isPractitioner ? 'bg-amber-500' : 'bg-blue-500'}`} />
              <h4 className="text-xs font-bold uppercase tracking-wider">
                {isPractitioner ? 'Practitioner content detected' : 'Theoretical content detected'}
              </h4>
            </div>
            <p className="text-xs leading-relaxed">
              {isPractitioner ? (
                <>
                  N3 MUST use <span className="font-bold">PRAGMATIC → ARGYRIS → LADDER</span> in Session 1. 
                  Socratic interrogation is a paradigm category error for this content type (RPD vs HB mismatch — see N3 for full explanation).
                  Wait 4+ hours before running evaluative lenses in Session 2.
                </>
              ) : (
                <>
                  N3 may use full lens suite including Socratic. Still run <span className="font-bold">PRAGMATIC</span> first.
                </>
              )}
            </p>
          </div>
        );
      }}
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between p-4 bg-blue-950/20 border border-blue-500/30 rounded-lg">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-md transition-colors ${isBatchMode ? 'bg-blue-500 text-white shadow-lg shadow-blue-900/40' : 'bg-blue-500/20 text-blue-400'}`}>
              <Layers size={20} className={isBatchMode ? 'animate-pulse' : ''} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-blue-300 uppercase tracking-wider font-mono">
                Batch Mode
              </h3>
              <p className="text-[10px] text-blue-400/70 uppercase font-bold">
                Parallel Multi-Item Processing
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsBatchMode(!isBatchMode)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${isBatchMode ? 'bg-blue-600' : 'bg-slate-700'}`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isBatchMode ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>

        {batchStatus && (
          <div className="flex items-center gap-3 p-3 bg-emerald-900/20 border border-emerald-500/30 rounded-lg animate-in fade-in slide-in-from-top-2">
            <Loader2 size={16} className="animate-spin text-emerald-400" />
            <span className="text-xs font-mono text-emerald-300">{batchStatus}</span>
          </div>
        )}

        <div className="relative" ref={dropdownRef}>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">
            Triage Protocol
          </label>
          <button
            type="button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="w-full flex items-center justify-between bg-[#0a0d12] border border-[#1f2937] hover:border-blue-500/50 rounded-lg p-3 text-left focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-800/50 border border-slate-700/50 rounded-md text-blue-400">
                <selectedProtocolInfo.icon size={18} />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-200">{selectedProtocolInfo.name}</div>
                <div className="text-[10px] text-slate-500 uppercase tracking-wider mt-0.5">{selectedProtocolInfo.desc}</div>
              </div>
            </div>
            <ChevronDown size={16} className={`text-slate-500 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {isDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                className="absolute z-50 w-full mt-2 bg-[#0a0d12] border border-[#1f2937] rounded-xl shadow-2xl overflow-hidden max-h-[400px] overflow-y-auto"
              >
                {PROTOCOLS.map((group, gIdx) => (
                  <div key={group.group}>
                    <div className="px-4 py-2.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-[#111620] border-y border-[#1f2937] first:border-t-0">
                      {group.group}
                    </div>
                    {group.items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setProtocol(item.id);
                          setIsDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between p-3 text-left hover:bg-blue-900/20 transition-colors ${protocol === item.id ? 'bg-blue-900/10' : ''}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-md border ${protocol === item.id ? 'bg-blue-500/10 border-blue-500/30 text-blue-400' : 'bg-slate-800/30 border-slate-700/50 text-slate-400'}`}>
                            <item.icon size={16} />
                          </div>
                          <div>
                            <div className={`text-sm font-bold ${protocol === item.id ? 'text-blue-400' : 'text-slate-200'}`}>
                              {item.name}
                            </div>
                            <div className="text-[10px] text-slate-500 uppercase tracking-wider mt-0.5">
                              {item.desc}
                            </div>
                          </div>
                        </div>
                        {protocol === item.id && <Check size={16} className="text-blue-400" />}
                      </button>
                    ))}
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {isBatchMode && (
          <div className="p-3 bg-slate-900/50 border border-slate-800 rounded-lg">
            <div className="flex items-center gap-2 mb-2 text-slate-400">
              <ListChecks size={14} />
              <span className="text-[10px] font-bold uppercase tracking-widest">Batch Instructions</span>
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              Paste a list of URLs or text blocks in the Input Payload field, one per line. 
              The engine will process each item in parallel using the selected protocol and aggregate them into a master ledger.
            </p>
          </div>
        )}
      </div>
    </NodeBuilder>
  );
}
