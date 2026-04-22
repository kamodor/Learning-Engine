'use client';

import React from 'react';
import { Terminal, ChevronDown, ChevronUp, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { NodeBuilder } from '../../components/node-builder';
import { EpistemicGraph } from '../../components/epistemic-graph';

export default function TriageNode() {
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [status, setStatus] = React.useState('Awaiting payload...');
  const [output, setOutput] = React.useState<string | null>(null);

  const startTriage = () => {
    setIsProcessing(true);
    setProgress(0);
    setStatus('Initializing N1 Triage Node...');
    
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsProcessing(false);
          setStatus('Triage Complete: Complexity Identified [C3]');
          setOutput(`### [Complexity]
- High relational depth
- Nested recursions detected
- Citation: REF-402

### [Performance]
- Bottleneck at node N2
- Latency spike during hydration

### [Conflict]
- No schema conflicts found in N1 phase.`);
          return 100;
        }
        
        const next = prev + 5;
        if (next < 30) setStatus('Parsing stripped payload constructs...');
        else if (next < 60) setStatus('Mapping dependency citations...');
        else if (next < 90) setStatus('Finalizing forensic trace...');
        else setStatus('Hydrating monitor state...');
        
        return next;
      });
    }, 200);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-8 font-mono">
      <div className="max-w-4xl mx-auto">
        <header className="flex items-center gap-3 mb-8 border-b border-slate-800 pb-4">
          <Terminal className="text-blue-400" />
          <h1 className="text-xl font-bold">N1_TRIAGE_CONTROLLER</h1>
        </header>

        <div className="space-y-6">
          {/* Progress Section */}
          <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700">
            <div className="flex justify-between items-end mb-4">
              <div>
                <p className="text-xs text-slate-400 mb-1 uppercase tracking-wider">Status</p>
                <p className="text-sm font-medium flex items-center gap-2">
                  {isProcessing && <Loader2 className="w-4 h-4 animate-spin text-blue-400" />}
                  {status}
                </p>
              </div>
              <p className="text-2xl font-bold text-blue-400">{progress}%</p>
            </div>
            
            <div className="h-2 bg-slate-700 rounded-full overflow-hidden relative">
              <div 
                className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 relative transition-all duration-300"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.3)_50%,transparent_100%)] animate-shimmer" style={{ backgroundSize: '200% 100%' }} />
              </div>
            </div>
          </div>

          <button
            onClick={startTriage}
            disabled={isProcessing}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors"
          >
            {isProcessing ? 'PROCESSING...' : 'RUN INGESTION SEQUENCE'}
          </button>

          <NodeBuilder />

          {/* Collapsible Output Sections */}
          {output && <TriageOutputRenderer content={output} />}
        </div>
      </div>
    </div>
  );
}

function TriageOutputRenderer({ content }: { content: string }) {
  const [expandedSections, setExpandedSections] = React.useState<Record<string, boolean>>({});
  
  const sections = content.split('### ').filter(s => s.trim()).map(s => {
    const lines = s.split('\n');
    const title = lines[0].trim();
    const body = lines.slice(1).join('\n').trim();
    return { title, body };
  });

  const toggleAll = (expand: boolean) => {
    const next: Record<string, boolean> = {};
    sections.forEach(s => next[s.title] = expand);
    setExpandedSections(next);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center px-2">
        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest leading-none">Payload Analysis</h2>
        <div className="flex gap-4">
          <button onClick={() => toggleAll(true)} className="text-[10px] text-blue-400 hover:underline">EXPAND ALL</button>
          <button onClick={() => toggleAll(false)} className="text-[10px] text-slate-500 hover:underline">COLLAPSE ALL</button>
        </div>
      </div>
      
      {sections.map(section => (
        <div key={section.title} className="border border-slate-700 rounded-lg overflow-hidden transition-colors hover:border-slate-600">
          <button
            onClick={() => setExpandedSections(prev => ({ ...prev, [section.title]: !prev[section.title] }))}
            className="w-full px-4 py-3 flex items-center justify-between bg-slate-800/30 text-left"
          >
            <span className="font-bold text-sm text-slate-300">{section.title}</span>
            {expandedSections[section.title] ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
          </button>
          {expandedSections[section.title] && (
            <div
              className="overflow-hidden bg-slate-900/50 animate-in slide-in-from-top-1 duration-200"
            >
              <div className="p-4 text-sm text-slate-400 leading-relaxed prose prose-invert prose-sm">
                <ReactMarkdown>{section.body}</ReactMarkdown>
                <div className="mt-6 pt-4 border-t border-slate-800">
                  <h4 className="text-xs font-bold text-slate-500 mb-3 uppercase tracking-wider">Epistemic Map</h4>
                  <EpistemicGraph markdown={`### ${section.title}\n${section.body}`} />
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
