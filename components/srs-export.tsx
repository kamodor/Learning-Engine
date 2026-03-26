'use client';

import React, { useState } from 'react';
import { Download, FileText, Settings2, Check, ChevronDown } from 'lucide-react';

interface SRSExportProps {
  output: string;
  input: string;
  metadata: string;
  system: string;
  activeLensType: string;
}

type SyntaxOption = {
  label: string;
  value: string;
};

const SYSTEM_SYNTAXES: Record<string, SyntaxOption[]> = {
  ANKI: [
    { label: 'Cloze Deletion', value: 'CLOZE' },
    { label: 'Basic (Front/Back)', value: 'BASIC' },
  ],
  REMNOTE: [
    { label: 'Concept/Descriptor (CDF)', value: 'CDF' },
    { label: 'List Item', value: 'LIST' },
  ],
  SUPERMEMO: [
    { label: 'Standard Q&A', value: 'QA' },
  ],
  OBSIDIAN: [
    { label: 'Atomic Note (Markdown)', value: 'MARKDOWN' },
    { label: 'Canvas Node', value: 'CANVAS' },
  ],
};

export function SRSExport({ output, input, metadata, system, activeLensType }: SRSExportProps) {
  const [includeInput, setIncludeInput] = useState(false);
  const [includeOutput, setIncludeOutput] = useState(true);
  const [includeMetadata, setIncludeMetadata] = useState(false);
  const [includeLensTags, setIncludeLensTags] = useState(true);
  const [includeRepoMetadata, setIncludeRepoMetadata] = useState(true);
  const [syntax, setSyntax] = useState(SYSTEM_SYNTAXES[system]?.[0]?.value || '');
  const [showOptions, setShowOptions] = useState(false);
  
  const [repoMetadata, setRepoMetadata] = useState(() => ({
    id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `item-${Date.now()}`,
    title: '',
    module_id: 'MOD_SCI_LIT',
    topic_tags: '',
    media_type: 'TEXT',
    difficulty_level: 'BEGINNER',
    learning_objectives: '',
    estimated_duration_minutes: 5,
    author_or_source: '',
    prerequisites: '',
    next_recommended: '',
    content_url: '',
  }));

  const handleExport = () => {
    let exportContent = `// LENS_METADATA: ${activeLensType} | SESSION: ${new Date().toISOString()}\n\n`;

    if (includeRepoMetadata) {
      const now = new Date().toISOString();
      exportContent += `---
id: ${repoMetadata.id}
title: "${repoMetadata.title.replace(/"/g, '\\"')}"
module_id: ${repoMetadata.module_id}
topic_tags: [${repoMetadata.topic_tags.split(',').map(t => `"${t.trim()}"`).filter(t => t !== '""').join(', ')}]
media_type: ${repoMetadata.media_type}
difficulty_level: ${repoMetadata.difficulty_level}
learning_objectives: [${repoMetadata.learning_objectives.split('\n').map(o => `"${o.trim()}"`).filter(o => o !== '""').join(', ')}]
estimated_duration_minutes: ${repoMetadata.estimated_duration_minutes}
author_or_source: "${repoMetadata.author_or_source.replace(/"/g, '\\"')}"
prerequisites: [${repoMetadata.prerequisites.split(',').map(p => `"${p.trim()}"`).filter(p => p !== '""').join(', ')}]
next_recommended: [${repoMetadata.next_recommended.split(',').map(n => `"${n.trim()}"`).filter(n => n !== '""').join(', ')}]
content_url: "${repoMetadata.content_url}"
date_added: ${now}
last_updated: ${now}
---

`;
    }

    if (includeInput && input) {
      exportContent += `--- INPUT PAYLOAD ---\n${input}\n\n`;
    }

    if (includeOutput && output) {
      let processedOutput = output;
      // Strip system tags
      processedOutput = processedOutput.replace(/<state>[\s\S]*?<\/state>/g, '');
      processedOutput = processedOutput.replace(/<HANDSHAKE[\s\S]*?\/>/g, '');
      processedOutput = processedOutput.trim();

      // If it's wrapped in a code block, extract it
      const codeBlockMatch = processedOutput.match(/```(?:\w+)?\n([\s\S]*?)\n```/);
      if (codeBlockMatch) {
        processedOutput = codeBlockMatch[1];
      }

      if (!includeLensTags) {
        processedOutput = processedOutput.replace(/\[LENS: [\s\S]*?\]/g, '');
      }

      // Apply syntax specific formatting if needed
      if (system === 'ANKI' && syntax === 'BASIC') {
        // Simple heuristic to split into front/back if not already
        const lines = processedOutput.split('\n').filter(l => l.trim());
        if (lines.length >= 2) {
          processedOutput = `${lines[0]}\t${lines.slice(1).join(' ')}`;
        }
      }

      exportContent += `--- ENCODED CONTENT (${system}/${syntax}) ---\n${processedOutput}\n\n`;
    }

    if (includeMetadata && metadata) {
      exportContent += `--- METADATA (STATE) ---\n${metadata}\n\n`;
    }

    let filename = `srs-export-${system.toLowerCase()}-${new Date().toISOString().split('T')[0]}`;
    let mimeType = 'text/plain';

    if (system === 'OBSIDIAN') {
      filename += '.md';
      mimeType = 'text/markdown';
    } else {
      filename += '.txt';
    }

    const blob = new Blob([exportContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!output) return null;

  const currentSyntaxes = SYSTEM_SYNTAXES[system] || [];

  return (
    <div className="mb-6 bg-[#111620] border border-indigo-500/30 rounded-xl overflow-hidden shadow-xl">
      <div className="p-4 bg-indigo-950/20 flex items-center justify-between border-b border-indigo-500/20">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/20 rounded-md">
            <FileText className="text-indigo-400" size={20} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-indigo-300 uppercase tracking-wider font-mono">
              Granular SRS Export
            </h3>
            <p className="text-[10px] text-indigo-400/70 font-bold uppercase tracking-tighter">
              Target System: {system}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowOptions(!showOptions)}
            className={`p-2 rounded-md transition-colors ${showOptions ? 'bg-indigo-500/30 text-indigo-300' : 'text-slate-500 hover:text-slate-300'}`}
            title="Export Options"
          >
            <Settings2 size={18} />
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-xs font-bold transition-colors shadow-lg shadow-indigo-900/40"
          >
            <Download size={14} />
            Export
          </button>
        </div>
      </div>

      {showOptions && (
        <div className="p-4 bg-[#0a0d12] border-b border-indigo-500/10 space-y-6 animate-in fade-in slide-in-from-top-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Include Fields</h4>
              <div className="space-y-2">
                {[
                  { label: 'Input Payload', state: includeInput, setter: setIncludeInput },
                  { label: 'Encoded Output', state: includeOutput, setter: setIncludeOutput },
                  { label: 'Metadata (State)', state: includeMetadata, setter: setIncludeMetadata },
                  { label: 'Include Lens Tags', state: includeLensTags, setter: setIncludeLensTags },
                  { label: 'Include Repo Metadata', state: includeRepoMetadata, setter: setIncludeRepoMetadata },
                ].map((field) => (
                  <label key={field.label} className="flex items-center gap-3 cursor-pointer group">
                    <div 
                      onClick={() => field.setter(!field.state)}
                      className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${field.state ? 'bg-indigo-600 border-indigo-500' : 'border-slate-700 group-hover:border-slate-500'}`}
                    >
                      {field.state && <Check size={10} className="text-white" />}
                    </div>
                    <span className={`text-xs ${field.state ? 'text-slate-200' : 'text-slate-500'}`}>{field.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Export Syntax</h4>
              <div className="relative">
                <select
                  value={syntax}
                  onChange={(e) => setSyntax(e.target.value)}
                  className="w-full bg-[#111620] border border-slate-800 rounded-md p-2 text-xs text-slate-300 appearance-none focus:border-indigo-500 outline-none transition-all"
                >
                  {currentSyntaxes.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
                <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                  <ChevronDown size={14} />
                </div>
              </div>
              <p className="text-[9px] text-slate-600 italic">
                Adjusts the structural formatting to match your target SRS system&apos;s parser.
              </p>
            </div>
          </div>

          {includeRepoMetadata && (
            <div className="pt-4 border-t border-indigo-500/10">
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Repository Metadata</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400">Title</label>
                  <input 
                    type="text" 
                    value={repoMetadata.title}
                    onChange={(e) => setRepoMetadata({...repoMetadata, title: e.target.value})}
                    className="w-full bg-[#111620] border border-slate-800 rounded p-1.5 text-xs text-slate-300 focus:border-indigo-500 outline-none"
                    placeholder="Content Title"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400">Module ID</label>
                  <input 
                    type="text" 
                    value={repoMetadata.module_id}
                    onChange={(e) => setRepoMetadata({...repoMetadata, module_id: e.target.value})}
                    className="w-full bg-[#111620] border border-slate-800 rounded p-1.5 text-xs text-slate-300 focus:border-indigo-500 outline-none"
                    placeholder="e.g. MOD_SCI_LIT"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400">Topic Tags (comma separated)</label>
                  <input 
                    type="text" 
                    value={repoMetadata.topic_tags}
                    onChange={(e) => setRepoMetadata({...repoMetadata, topic_tags: e.target.value})}
                    className="w-full bg-[#111620] border border-slate-800 rounded p-1.5 text-xs text-slate-300 focus:border-indigo-500 outline-none"
                    placeholder="genetics, DNA, evolution"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400">Media Type</label>
                  <select 
                    value={repoMetadata.media_type}
                    onChange={(e) => setRepoMetadata({...repoMetadata, media_type: e.target.value})}
                    className="w-full bg-[#111620] border border-slate-800 rounded p-1.5 text-xs text-slate-300 focus:border-indigo-500 outline-none"
                  >
                    <option value="TEXT">Text</option>
                    <option value="VIDEO">Video</option>
                    <option value="INTERACTIVE">Interactive/Quiz</option>
                    <option value="AUDIO">Audio</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400">Difficulty Level</label>
                  <select 
                    value={repoMetadata.difficulty_level}
                    onChange={(e) => setRepoMetadata({...repoMetadata, difficulty_level: e.target.value})}
                    className="w-full bg-[#111620] border border-slate-800 rounded p-1.5 text-xs text-slate-300 focus:border-indigo-500 outline-none"
                  >
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400">Est. Duration (mins)</label>
                  <input 
                    type="number" 
                    value={repoMetadata.estimated_duration_minutes}
                    onChange={(e) => setRepoMetadata({...repoMetadata, estimated_duration_minutes: parseInt(e.target.value) || 0})}
                    className="w-full bg-[#111620] border border-slate-800 rounded p-1.5 text-xs text-slate-300 focus:border-indigo-500 outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400">Author / Source</label>
                  <input 
                    type="text" 
                    value={repoMetadata.author_or_source}
                    onChange={(e) => setRepoMetadata({...repoMetadata, author_or_source: e.target.value})}
                    className="w-full bg-[#111620] border border-slate-800 rounded p-1.5 text-xs text-slate-300 focus:border-indigo-500 outline-none"
                    placeholder="Author Name"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400">Prerequisites (comma separated IDs)</label>
                  <input 
                    type="text" 
                    value={repoMetadata.prerequisites}
                    onChange={(e) => setRepoMetadata({...repoMetadata, prerequisites: e.target.value})}
                    className="w-full bg-[#111620] border border-slate-800 rounded p-1.5 text-xs text-slate-300 focus:border-indigo-500 outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400">Next Recommended (comma separated IDs)</label>
                  <input 
                    type="text" 
                    value={repoMetadata.next_recommended}
                    onChange={(e) => setRepoMetadata({...repoMetadata, next_recommended: e.target.value})}
                    className="w-full bg-[#111620] border border-slate-800 rounded p-1.5 text-xs text-slate-300 focus:border-indigo-500 outline-none"
                  />
                </div>
                <div className="space-y-1 lg:col-span-3">
                  <label className="text-[10px] text-slate-400">Learning Objectives (one per line)</label>
                  <textarea 
                    value={repoMetadata.learning_objectives}
                    onChange={(e) => setRepoMetadata({...repoMetadata, learning_objectives: e.target.value})}
                    className="w-full bg-[#111620] border border-slate-800 rounded p-1.5 text-xs text-slate-300 focus:border-indigo-500 outline-none resize-none h-16"
                    placeholder="Understand the structure of DNA..."
                  />
                </div>
              </div>
            </div>
          )}

          {/* Encoding Depth Distribution */}
          <div className="pt-4 border-t border-indigo-500/10">
            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Encoding Depth Distribution</h4>
            <div className="flex items-end gap-1 h-24">
              {[1, 2, 3, 4, 5].map((depth) => {
                const matches = output.match(new RegExp(`ENCODING DEPTH INDEX: ${depth}`, 'g')) || [];
                const count = matches.length;
                const maxCount = Math.max(...[1, 2, 3, 4, 5].map(d => (output.match(new RegExp(`ENCODING DEPTH INDEX: ${d}`, 'g')) || []).length), 1);
                const height = (count / maxCount) * 100;
                
                const colors = {
                  1: 'bg-emerald-500/40 border-emerald-500/60',
                  2: 'bg-blue-500/40 border-blue-500/60',
                  3: 'bg-indigo-500/40 border-indigo-500/60',
                  4: 'bg-violet-500/40 border-violet-500/60',
                  5: 'bg-rose-500/40 border-rose-500/60'
                };

                return (
                  <div key={depth} className="flex-1 flex flex-col items-center gap-2">
                    <div className="w-full relative group">
                      <div 
                        style={{ height: `${height}%` }}
                        className={`w-full border-t-2 transition-all duration-500 ${colors[depth as keyof typeof colors]}`}
                      />
                      <div className="absolute -top-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-bold text-white bg-slate-800 px-1.5 py-0.5 rounded">
                        {count}
                      </div>
                    </div>
                    <span className="text-[9px] font-bold text-slate-600">D{depth}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 flex justify-between text-[8px] text-slate-500 uppercase font-mono tracking-tighter">
              <span>Recognition</span>
              <span>Recall</span>
              <span>Application</span>
              <span>Synthesis</span>
              <span>Stress Test</span>
            </div>
          </div>
        </div>
      )}

      <div className="p-3 bg-black/20 flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
        <span className="text-[9px] text-slate-500 font-mono uppercase tracking-widest">
          Ready for {system} ({syntax || 'Default'}) injection
        </span>
      </div>
    </div>
  );
}
