'use client';

import React, { useState, useMemo } from 'react';
import { NodeBuilder } from '@/components/node-builder';
import { 
  ShieldAlert, 
  CheckCircle2,
  XCircle,
  Volume2,
  Mic,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { VoiceFeedback } from '@/components/voice-feedback';

interface Question {
  id: string;
  text: string;
  type: 'ADVERSARIAL' | 'CONCEPTUAL' | 'SKEPTICAL' | 'PRACTICAL';
  status: 'PENDING' | 'RESOLVED' | 'FAILED';
  feedback?: string;
  isResolved?: boolean;
}

const QUESTION_TYPES = [
  { id: 'ADVERSARIAL', label: 'Adversarial', desc: 'Direct logic attacks', color: 'rose' },
  { id: 'CONCEPTUAL', label: 'Conceptual', desc: 'Definition boundaries', color: 'blue' },
  { id: 'SKEPTICAL', label: 'Skeptical', desc: 'Hidden assumptions', color: 'amber' },
  { id: 'PRACTICAL', label: 'Practical', desc: 'Real-world friction', color: 'emerald' },
];

export default function Inquiry() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const [manualQuestion, setManualQuestion] = useState('');

  const generatePrompt = (input: string) => {
    return `
<system_constraints>
  <constraint>Zero-inference quarantine: Audit exclusively what is present. Do not critique absent context unless it forms a logical gap.</constraint>
  <constraint>Decompression clause: For 638 sx/sp hypervigilance, diagnostic nodes must end with a resolution/decompression confirmation.</constraint>
  <constraint>Operator profile: Expert AI Prompt Engineer, Pedagogical Sage. Dense, mechanism-first.</constraint>
  <constraint>Mode: DIAGNOSTICALLY / ADJUDICATIVELY / REFRACTIVELY / DIALECTICAL-ALGORITHMIC / SYNERGETICALLY</constraint>
</system_constraints>

# INQUIRY PROTOCOL (N3): ADVERSARIAL CRUCIBLE & DIALECTIC DECONSTRUCTION
## KNOWLEDGE CONTEXT
${input}

## CURRENT RESOLVED NODES
${questions.filter(q => q.status === 'RESOLVED').map(q => q.text).join('\n')}

## TASK
Perform a holographic-panoramic adversarial audit to deconstruct design flaws, assumptions, and mechanisms for optimal user ergonomics.
1. Generate specific, targeted prompt questions, question stems, and Socratic questions that force extreme stress-testing.
2. Outline specific constraints, feedback loops, syllogisms, assumptions, and paradigms that frame the boundaries.
3. Incorporate syntactic permutations, witticisms, epistrophes, or satirical allegories as dialectical tools to highlight cognitive dissonance or systemic failure points.
4. Ensure items represent practical, adversarial, skeptical, or conceptual dimensions.

## OUTPUT FORMAT
<output_rules>Output strict JSON array. No conversational prefix or markdown wraps. JSON must match the interface exactly. Every text string should be an insanely dense dialectical probe. MUST append [Citation: <exact source quote>] to the end of every text probe.</output_rules>
[
  { "id": "1", "text": "Adversarial Socratic target attacking paradigm collapse via a structural metaphor? [Citation: The core entity relies on a fragile heuristic]", "type": "ADVERSARIAL" },
  { "id": "2", "text": "Conceptual boundary test utilizing pedagogical analogies and causal-deterministic models? [Citation: The workflow states the inputs mutate the outputs directly]", "type": "CONCEPTUAL" },
  { "id": "3", "text": "Skeptical heuristic challenging the rules of thumb framing? [Citation: Most operations are cached locally]", "type": "SKEPTICAL" },
  { "id": "4", "text": "Practical application drill mapping feedback loop constraints? [Citation: 60Hz update cycle causes bottlenecks]", "type": "PRACTICAL" }
]
`;
  };

  const handleResolveQuestion = (id: string, feedback: string) => {
    setQuestions(prev => prev.map(q => 
      q.id === id ? { ...q, status: 'RESOLVED', feedback, isResolved: true } : q
    ));
    setActiveQuestionId(null);
  };

  const handleAddQuestion = () => {
    if (!manualQuestion.trim()) return;
    const newQ: Question = {
      id: Date.now().toString(),
      text: manualQuestion,
      type: 'CONCEPTUAL',
      status: 'PENDING'
    };
    setQuestions([newQ, ...questions]);
    setManualQuestion('');
  };

  const renderQuestions = () => {
    if (questions.length === 0) return null;

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <ShieldAlert size={14} />
            Question Buffer ({questions.length})
          </h3>
          <button 
            onClick={() => setQuestions([])}
            className="text-[10px] text-slate-600 hover:text-slate-400 uppercase font-bold"
          >
            Clear Buffer
          </button>
        </div>

        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
          {questions.map((q) => (
            <motion.div 
               key={q.id}
               layout
               className={`p-4 rounded-xl border transition-all ${
                 activeQuestionId === q.id 
                   ? 'bg-blue-600/10 border-blue-500 ring-1 ring-blue-500' 
                   : q.status === 'RESOLVED'
                   ? 'bg-emerald-950/20 border-emerald-500/30 opacity-70'
                   : 'bg-[#0a0d12] border-[#1f2937] hover:border-slate-700'
               }`}
            >
              <div className="flex items-start justify-between gap-4">
                 <div className="flex-1">
                   <div className="flex items-center gap-2 mb-2">
                      <span className={`text-[8px] px-1.5 py-0.5 rounded uppercase font-bold tracking-widest ${
                        q.type === 'ADVERSARIAL' ? 'bg-rose-500/10 text-rose-400' :
                        q.type === 'SKEPTICAL' ? 'bg-amber-500/10 text-amber-400' :
                        q.type === 'PRACTICAL' ? 'bg-emerald-500/10 text-emerald-400' :
                        'bg-blue-500/10 text-blue-400'
                      }`}>
                        {q.type}
                      </span>
                      {q.status === 'RESOLVED' && (
                        <CheckCircle2 size={12} className="text-emerald-500" />
                      )}
                   </div>
                   <p className="text-sm text-slate-200 leading-relaxed font-medium">{q.text}</p>
                   
                   {q.feedback && (
                     <div className="mt-3 p-3 bg-slate-900/50 rounded-lg border border-slate-800 text-xs text-slate-400 italic">
                       &quot;{q.feedback}&quot;
                     </div>
                   )}
                 </div>
                 
                 <div className="flex flex-col gap-2">
                   {q.status === 'PENDING' && (
                     <button 
                       onClick={() => setActiveQuestionId(q.id)}
                       className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all"
                       title="Record Resolution"
                     >
                        <Mic size={16} />
                     </button>
                   )}
                   <button 
                    onClick={() => setQuestions(questions.filter(item => item.id !== q.id))}
                    className="p-2 bg-slate-800 hover:bg-rose-900/20 text-slate-500 hover:text-rose-400 rounded-lg transition-all"
                   >
                     <XCircle size={16} />
                   </button>
                 </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  };

  const activeQuestion = useMemo(() => 
    questions.find(q => q.id === activeQuestionId), 
  [questions, activeQuestionId]);

  return (
    <div className="p-8">
      <NodeBuilder
        nodeId="N3"
        title="Inquiry"
        description="The Adversarial Crucible. Stress-testing concepts through dialectic friction."
        generatePrompt={generatePrompt}
        renderOutput={(output) => {
           try {
             const parsed = JSON.parse(output);
             if (Array.isArray(parsed) && questions.length === 0) {
                setQuestions(parsed.map((q: { text: string; type: Question['type'] }) => ({ ...q, id: Math.random().toString(), status: 'PENDING' })));
             }
           } catch {
             console.error("Failed to parse Inquiry output as JSON");
           }
           
           return (
             <div className="space-y-6">
                <div className="p-4 bg-rose-500/5 border border-rose-500/20 rounded-xl">
                  <div className="flex items-center gap-3 mb-2">
                     <ShieldAlert className="text-rose-400" size={18} />
                     <h3 className="text-sm font-bold text-rose-300 uppercase">Adversarial Report</h3>
                  </div>
                  <p className="text-xs text-rose-400/70">
                    The cognitive model has identified several logical failure points. Resolve all pending inquiries before proceeding to N4 Synthesis.
                  </p>
                </div>
                
                {renderQuestions()}
             </div>
           );
        }}
      >
        <div className="space-y-6">
          <div className="relative">
             <div className="flex items-center gap-2 mb-2">
                <Plus size={14} className="text-slate-500" />
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Manual Injection</span>
             </div>
             <div className="flex gap-2">
               <input 
                 type="text"
                 placeholder="Inject adversarial doubt..."
                 value={manualQuestion}
                 onChange={(e) => setManualQuestion(e.target.value)}
                 className="flex-1 bg-[#0a0d12] border border-[#1f2937] rounded-lg px-4 py-2 text-sm text-slate-300 focus:outline-none focus:border-blue-500/50"
                 onKeyDown={(e) => e.key === 'Enter' && handleAddQuestion()}
               />
               <button 
                 onClick={handleAddQuestion}
                 className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[10px] font-bold uppercase transition-all"
               >
                 Inject
               </button>
             </div>
          </div>

          <div className="pt-6 border-t border-[#1f2937] space-y-4">
             <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Active Inquisitor Types</h3>
             <div className="grid grid-cols-2 gap-2">
                {QUESTION_TYPES.map(type => (
                  <div key={type.id} className="p-2 bg-[#0a0d12] border border-[#1f2937] rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`w-1.5 h-1.5 rounded-full bg-${type.color}-500`} />
                      <span className="text-[10px] font-bold text-white uppercase">{type.label}</span>
                    </div>
                    <p className="text-[8px] text-slate-500 uppercase tracking-tighter">{type.desc}</p>
                  </div>
                ))}
             </div>
          </div>
        </div>
      </NodeBuilder>

      <AnimatePresence>
        {activeQuestionId && activeQuestion && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div 
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0, scale: 0.9 }}
               className="bg-[#111620] border border-[#1f2937] rounded-2xl p-8 max-w-2xl w-full shadow-2xl relative"
            >
              <button 
                onClick={() => setActiveQuestionId(null)}
                className="absolute top-4 right-4 text-slate-500 hover:text-white"
              >
                <XCircle size={20} />
              </button>
              
              <div className="flex items-center gap-4 mb-6">
                 <div className="p-3 bg-blue-600/20 text-blue-400 rounded-2xl">
                    <Volume2 size={32} />
                 </div>
                 <div>
                    <h2 className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mb-1">Active Dialectic</h2>
                    <p className="text-xl font-bold text-white leading-tight">{activeQuestion.text}</p>
                 </div>
              </div>

              <div className="bg-[#0a0d12] border border-[#1f2937] rounded-xl p-8 mb-6">
                <VoiceFeedback 
                  onFeedback={(text) => handleResolveQuestion(activeQuestionId, text)}
                />
              </div>

              <div className="flex justify-between items-center text-[10px] text-slate-600 font-mono">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                  STRESS-TESTING COGNITIVE PAYLOAD
                </div>
                <span>NODE_ID: N3_INQUIRY</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
