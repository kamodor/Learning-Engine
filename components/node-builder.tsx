'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/components/auth-provider';
import { usePipeline } from '@/components/pipeline-provider';
import { useRouter } from 'next/navigation';
import { generateComplexTask, generateFastTask, generateGroundedTask } from '@/lib/gemini';
import { collection, addDoc, serverTimestamp, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from '@/firebase';
import { Loader2, Copy, Play, Save, Database, ArrowRight, Lock, Unlock, ShieldCheck, Undo2, Redo2, Info, Zap, Download, ChevronDown } from 'lucide-react';
import Markdown from 'react-markdown';
import { VoiceInput } from '@/components/voice-input';

interface NodeBuilderProps {
  title: string;
  description: string;
  nodeType: string;
  defaultPrompt: string;
  children: React.ReactNode;
  generatePrompt: () => string;
  useComplexModel?: boolean;
  useGroundedModel?: boolean;
  renderOutput?: (output: string, input: string, state: string, setOutput: (val: string) => void) => React.ReactNode;
  customRun?: (prompt: string, input: string, state: string) => Promise<string>;
  previousNode?: string;
  onSave?: () => void;
}

const NODE_ROUTES: Record<string, string> = {
  'N0': '/lyra',
  'N1': '/triage',
  'N2': '/notebook',
  'N3': '/inquiry',
  'N4': '/synthesis',
  'N5': '/retention',
  'N6': '/simulator',
  'QA': '/qa',
};

const AVAILABLE_MODELS = [
  { id: 'gemini-3.1-pro', name: 'Gemini 3.1 Pro (Complex/Reasoning)' },
  { id: 'gemini-3-flash', name: 'Gemini 3 Flash (Fast)' },
  { id: 'gemini-3-flash-grounded', name: 'Gemini 3 Flash (Grounded/Search)' },
];

export function NodeBuilder({
  title,
  description,
  nodeType,
  children,
  generatePrompt,
  useComplexModel = false,
  useGroundedModel = false,
  renderOutput,
  customRun,
  previousNode,
  onSave,
}: NodeBuilderProps) {
  const { user } = useAuth();
  const { 
    payload: sharedPayload, 
    state: sharedState, 
    sessionId: sharedSessionId, 
    completedNodes, 
    ardesosGates,
    setPipelineData, 
    updateArdesosGate,
    clearPipelineData 
  } = usePipeline();

  const [selectedModels, setSelectedModels] = useState<string[]>(() => {
    if (useGroundedModel) return ['gemini-3-flash-grounded'];
    if (useComplexModel) return ['gemini-3.1-pro'];
    return ['gemini-3-flash'];
  });
  const [modelOutputs, setModelOutputs] = useState<Record<string, string>>({});
  const [activeOutputModel, setActiveOutputModel] = useState<string>('');

  const checkArdesos = (type: string, output: string) => {
    if (type === 'N1') return output.includes('STRIPPED ITEMS');
    if (type === 'N3') return output.includes('P0 —') && output.includes('RSIP PASS');
    if (type === 'N4') return output.includes('DISCREPANCY RESOLUTION LOG');
    return true;
  };

  const [warnings, setWarnings] = useState<string[]>([]);
  const router = useRouter();
  
  const [inputPayload, setInputPayload] = useState('');
  const [inputHistory, setInputHistory] = useState<string[]>(['']);
  const [inputPointer, setInputPointer] = useState(0);

  const [stateBlock, setStateBlock] = useState('');
  const [stateHistory, setStateHistory] = useState<string[]>(['']);
  const [statePointer, setStatePointer] = useState(0);

  const updateInputPayload = (newVal: string, skipHistory = false) => {
    setInputPayload(newVal);
    if (!skipHistory) {
      const newHistory = inputHistory.slice(0, inputPointer + 1);
      newHistory.push(newVal);
      if (newHistory.length > 50) newHistory.shift();
      setInputHistory(newHistory);
      setInputPointer(newHistory.length - 1);
    }
  };

  const undoInput = () => {
    if (inputPointer > 0) {
      const nextPointer = inputPointer - 1;
      setInputPointer(nextPointer);
      setInputPayload(inputHistory[nextPointer]);
    }
  };

  const redoInput = () => {
    if (inputPointer < inputHistory.length - 1) {
      const nextPointer = inputPointer + 1;
      setInputPointer(nextPointer);
      setInputPayload(inputHistory[nextPointer]);
    }
  };

  const updateStateBlock = (newVal: string, skipHistory = false) => {
    setStateBlock(newVal);
    if (!skipHistory) {
      const newHistory = stateHistory.slice(0, statePointer + 1);
      newHistory.push(newVal);
      if (newHistory.length > 50) newHistory.shift();
      setStateHistory(newHistory);
      setStatePointer(newHistory.length - 1);
    }
  };

  const undoState = () => {
    if (statePointer > 0) {
      const nextPointer = statePointer - 1;
      setStatePointer(nextPointer);
      setStateBlock(stateHistory[nextPointer]);
    }
  };

  const redoState = () => {
    if (statePointer < stateHistory.length - 1) {
      const nextPointer = statePointer + 1;
      setStatePointer(nextPointer);
      setStateBlock(stateHistory[nextPointer]);
    }
  };

  const [outputPayload, setOutputPayload] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [nextNodes, setNextNodes] = useState<string[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState('');
  const [isStateInductionEnabled, setIsStateInductionEnabled] = useState(false);

  const isGateOpen = useMemo(() => {
    if (!previousNode) return true;
    if (!completedNodes.includes(previousNode)) return false;
    
    // Check specific Ardesos Gates
    if (previousNode === 'N1' && !ardesosGates.n1_to_n2) return false;
    if (previousNode === 'N3' && !ardesosGates.n3_to_n4) return false;
    if (previousNode === 'N4' && !ardesosGates.n4_to_n5) return false;
    
    return true;
  }, [previousNode, completedNodes, ardesosGates]);

  // Load shared data on mount
  useEffect(() => {
    if (sharedPayload) {
      setInputPayload(sharedPayload);
      setInputHistory([sharedPayload]);
      setInputPointer(0);
    }
    if (sharedState) {
      setStateBlock(sharedState);
      setStateHistory([sharedState]);
      setStatePointer(0);
    }
    if (sharedSessionId) setCurrentSessionId(sharedSessionId);
    // Removed clearPipelineData on unmount to prevent wiping out data passed to the next node
  }, [sharedPayload, sharedState, sharedSessionId]);

  // Parse next nodes from output
  useEffect(() => {
    const match = outputPayload.match(/<HANDSHAKE state=".*?" next_nodes="\[(.*?)\]" \/>/);
    if (match && match[1]) {
      const nodes = match[1].split(',').map(n => n.trim().replace(/['"]/g, '')).filter(Boolean);
      setNextNodes(nodes);
    } else {
      setNextNodes([]);
    }
  }, [outputPayload]);

  const processTemplate = (template: string) => {
    let processed = template;
    const replacements: Record<string, string> = {
      '{{inputPayload}}': inputPayload.trim(),
      '{{stateBlock}}': stateBlock || 'No prior state.',
      '{{nodeType}}': nodeType,
      '{{title}}': title,
      '{{description}}': description,
    };

    Object.entries(replacements).forEach(([key, value]) => {
      processed = processed.replaceAll(key, value);
    });

    return processed;
  };

  const handleCopyPrompt = () => {
    const rawPrompt = generatePrompt();
    const processedPrompt = processTemplate(rawPrompt);
    navigator.clipboard.writeText(processedPrompt);
    alert('Processed prompt copied to clipboard!');
  };

  const handleRunNode = async () => {
    if (!inputPayload.trim()) {
      alert('Please provide an input payload.');
      return;
    }
    if (selectedModels.length === 0 && !customRun) {
      alert('Please select at least one model.');
      return;
    }

    setIsGenerating(true);
    setModelOutputs({});
    try {
      const rawPrompt = generatePrompt();
      const processedPrompt = processTemplate(rawPrompt);
      
      let finalInputPayload = inputPayload;
      if (isStateInductionEnabled && nodeType === 'N1') {
        finalInputPayload = `ENCODING CONTEXT: I am encoding this because: [operator fills in] 
Cost of not knowing this: [operator fills in]
This activates the motivational substrate before triage begins.

${inputPayload}`;
      }
      
      const stateInstructions = `
<state_protocol>
After your output, you MUST append a compact JSON state block and a HANDSHAKE tag.
The HANDSHAKE tag's next_nodes should be an array of node IDs (e.g., ["N2", "N3"]) that are logically next in the pipeline based on your output.

<state>
{ 
  "pipeline_state": "${nodeType}_COMPLETE", 
  "completed_nodes": ["${nodeType}"],
  "active_protocol": "current_protocol",
  "depletion_queue": { "total": 1, "remaining": 0, "next": null },
  "handshake": { "state": "${nodeType}_COMPLETE", "next_nodes": ["N?"] } 
}
</state>

<HANDSHAKE state="${nodeType}_COMPLETE" next_nodes="['N?']" />
</state_protocol>
`;

      // Only append default blocks if they aren't already in the template
      let fullPrompt = processedPrompt;
      
      if (!rawPrompt.includes('{{stateBlock}}')) {
        fullPrompt += `\n\n<STATE_CONTEXT>\n${stateBlock || 'No prior state.'}\n</STATE_CONTEXT>`;
      }
      
      if (!rawPrompt.includes('{{inputPayload}}')) {
        fullPrompt += `\n\n<INPUT_PAYLOAD>\n${finalInputPayload}\n</INPUT_PAYLOAD>`;
      }

      fullPrompt += `\n${stateInstructions}`;
      
      if (customRun) {
        const result = await customRun(processedPrompt, inputPayload, stateBlock);
        setModelOutputs({ custom: result });
        setActiveOutputModel('custom');
        setOutputPayload(result);
        if (nodeType === 'N1') updateArdesosGate('n1_to_n2', checkArdesos('N1', result));
        if (nodeType === 'N3') updateArdesosGate('n3_to_n4', checkArdesos('N3', result));
        if (nodeType === 'N4') updateArdesosGate('n4_to_n5', checkArdesos('N4', result));
      } else {
        const promises = selectedModels.map(async (modelId) => {
          let res = '';
          if (modelId === 'gemini-3.1-pro') {
            res = (await generateComplexTask(fullPrompt)) || '';
          } else if (modelId === 'gemini-3-flash-grounded') {
            const groundedRes = await generateGroundedTask(fullPrompt);
            res = groundedRes.text || '';
          } else {
            res = (await generateFastTask(fullPrompt)) || '';
          }
          return { modelId, res };
        });

        const results = await Promise.all(promises);
        const newOutputs: Record<string, string> = {};
        results.forEach(({ modelId, res }) => {
          newOutputs[modelId] = res;
        });
        
        setModelOutputs(newOutputs);
        
        const defaultModel = selectedModels[0];
        setActiveOutputModel(defaultModel);
        setOutputPayload(newOutputs[defaultModel]);
        
        if (nodeType === 'N1') updateArdesosGate('n1_to_n2', checkArdesos('N1', newOutputs[defaultModel]));
        if (nodeType === 'N3') updateArdesosGate('n3_to_n4', checkArdesos('N3', newOutputs[defaultModel]));
        if (nodeType === 'N4') updateArdesosGate('n4_to_n5', checkArdesos('N4', newOutputs[defaultModel]));
      }

    } catch (error) {
      console.error('Error running node:', error);
      alert('An error occurred while running the node.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectOutputModel = (modelId: string) => {
    setActiveOutputModel(modelId);
    const result = modelOutputs[modelId];
    setOutputPayload(result);
    
    if (nodeType === 'N1') updateArdesosGate('n1_to_n2', checkArdesos('N1', result));
    if (nodeType === 'N3') updateArdesosGate('n3_to_n4', checkArdesos('N3', result));
    if (nodeType === 'N4') updateArdesosGate('n4_to_n5', checkArdesos('N4', result));
  };

  const handleLoadState = () => {
    const match = outputPayload.match(/<state>([\s\S]*?)<\/state>/);
    if (match && match[1]) {
      updateStateBlock(match[1].trim());
      alert('State block loaded from output!');
    } else {
      alert('No state block found in current output.');
    }
  };

  const dismissWarning = (index: number) => {
    setWarnings(prev => prev.filter((_, i) => i !== index));
  };

  const handleNextStep = (targetNode: string) => {
    // Check Ardesos Gate status
    if (nodeType === 'N1' && !ardesosGates.n1_to_n2) {
      setWarnings(prev => [...prev, '⚠ N1→N2 gate: STRIPPED ITEMS section not detected. Triage may be incomplete.']);
      return;
    }
    if (nodeType === 'N3' && !ardesosGates.n3_to_n4) {
      setWarnings(prev => [...prev, '⚠ N3→N4 gate: P0/P1 matrix or RSIP pass not detected in output.']);
      return;
    }
    if (nodeType === 'N4' && !ardesosGates.n4_to_n5) {
      setWarnings(prev => [...prev, '⚠ N4→N5 gate: Discrepancy Resolution Log not detected.']);
      return;
    }

    // Extract state for next node
    const match = outputPayload.match(/<state>([\s\S]*?)<\/state>/);
    const nextState = match ? match[1].trim() : stateBlock;
    
    // Set pipeline data and navigate
    setPipelineData(outputPayload, nextState, currentSessionId, nodeType);
    const route = NODE_ROUTES[targetNode];
    if (route) {
      router.push(route);
    } else {
      alert(`No route defined for node: ${targetNode}`);
    }
  };

  const handleSaveOutput = async () => {
    if (!user) {
      alert('Please log in to save outputs.');
      return;
    }
    if (!outputPayload) {
      alert('No output to save.');
      return;
    }

    setIsSaving(true);
    try {
      let sessionId = currentSessionId;
      
      // Create session if it doesn't exist
      if (!sessionId) {
        const sessionRef = await addDoc(collection(db, 'sessions'), {
          userId: user.uid,
          title: `Session: ${new Date().toLocaleString()}`,
          status: 'active',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
        sessionId = sessionRef.id;
        setCurrentSessionId(sessionId);
      }

      await addDoc(collection(db, 'nodes'), {
        sessionId,
        userId: user.uid,
        nodeType,
        inputPayload,
        outputPayload,
        metadata: {
          stateBlock
        },
        createdAt: new Date().toISOString(),
      });

      // ARDESOS Gate Verification
      const newWarnings: string[] = [];
      if (nodeType === 'N1') {
        if (checkArdesos('N1', outputPayload)) {
          updateArdesosGate('n1_to_n2', true);
        } else {
          newWarnings.push("⚠ N1→N2 gate: STRIPPED ITEMS section not detected. Triage may be incomplete.");
        }
      } else if (nodeType === 'N3') {
        if (checkArdesos('N3', outputPayload)) {
          updateArdesosGate('n3_to_n4', true);
        } else {
          newWarnings.push("⚠ N3→N4 gate: P0/P1 matrix or RSIP pass not detected in output.");
        }
      } else if (nodeType === 'N4') {
        if (checkArdesos('N4', outputPayload)) {
          updateArdesosGate('n4_to_n5', true);
        } else {
          newWarnings.push("⚠ N4→N5 gate: Discrepancy Resolution Log not detected.");
        }
      }
      setWarnings(newWarnings);

      if (onSave) onSave();

      alert('Output saved successfully!');
    } catch (error) {
      console.error('Error saving output:', error);
      alert('An error occurred while saving.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportSession = async () => {
    if (!currentSessionId) {
      alert('No active session to export.');
      return;
    }

    try {
      const nodesQuery = query(
        collection(db, 'nodes'),
        where('sessionId', '==', currentSessionId),
        orderBy('createdAt', 'asc')
      );
      const querySnapshot = await getDocs(nodesQuery);
      const nodes = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      const exportData = {
        sessionId: currentSessionId,
        exportedAt: new Date().toISOString(),
        nodes
      };

      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `session-export-${currentSessionId}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting session:', error);
      alert('Failed to export session.');
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <header className="mb-8 border-b border-[#1f2937] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight mb-2 text-slate-100">
            {title}
          </h1>
          <p className="text-slate-400 text-sm">
            {description}
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[10px] font-bold uppercase tracking-widest ${
            isGateOpen 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
              : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
          }`}>
            {isGateOpen ? <Unlock size={12} /> : <Lock size={12} />}
            Ardesos Gate: {isGateOpen ? 'Open' : 'Locked'}
          </div>
          {completedNodes.includes(nodeType) && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border bg-blue-500/10 border-blue-500/30 text-blue-400 text-[10px] font-bold uppercase tracking-widest">
              <ShieldCheck size={12} />
              Node Audited
            </div>
          )}
          <button
            onClick={handleExportSession}
            disabled={!currentSessionId}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border bg-slate-500/10 border-slate-500/30 text-slate-400 text-[10px] font-bold uppercase tracking-widest hover:bg-slate-500/20 transition-colors disabled:opacity-30"
            title="Export Session Data (JSON)"
          >
            <Download size={12} />
            Export
          </button>
          <button
            onClick={() => {
              if (confirm('Are you sure you want to clear all pipeline data? This cannot be undone.')) {
                clearPipelineData();
                router.push('/');
              }
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border bg-red-500/10 border-red-500/30 text-red-400 text-[10px] font-bold uppercase tracking-widest hover:bg-red-500/20 transition-colors"
          >
            Clear
          </button>
        </div>
      </header>

      {!isGateOpen && (
        <div className="mb-8 p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-start gap-4">
          <div className="p-2 bg-amber-500/20 rounded-lg text-amber-400">
            <Lock size={20} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wider mb-1">Ardesos Gate Locked</h3>
            <p className="text-xs text-amber-500/80 leading-relaxed">
              This node requires verified output from <span className="font-bold text-amber-400">{previousNode}</span>. 
              Advancing without an audit increases the risk of Semantic Hollowing.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="bg-[#111620] border border-[#1f2937] rounded-xl p-6">
            <h2 className="text-lg font-bold mb-4 text-slate-200">Configuration</h2>
            {children}
            
              {!customRun && (
              <div className="mt-6">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">
                  Model Selection
                </label>
                <div className="relative">
                  <button
                    onClick={() => {
                      const dropdown = document.getElementById('model-dropdown');
                      if (dropdown) dropdown.classList.toggle('hidden');
                    }}
                    className="w-full flex items-center justify-between bg-[#0a0d12] border border-[#1f2937] rounded-lg p-3 text-sm text-slate-300 focus:border-blue-500 outline-none"
                  >
                    {selectedModels.length > 0 ? `${selectedModels.length} model(s) selected` : 'Select models...'}
                    <ChevronDown size={16} />
                  </button>
                  <div id="model-dropdown" className="hidden absolute z-10 w-full mt-1 bg-[#111620] border border-[#1f2937] rounded-lg shadow-xl">
                    {AVAILABLE_MODELS.map(model => (
                      <label key={model.id} className="flex items-center gap-2 p-3 text-sm text-slate-300 cursor-pointer hover:bg-[#1e293b]">
                        <input
                          type="checkbox"
                          checked={selectedModels.includes(model.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedModels(prev => [...prev, model.id]);
                            } else {
                              setSelectedModels(prev => prev.filter(id => id !== model.id));
                            }
                          }}
                          className="rounded border-slate-700 bg-slate-800 text-blue-500 focus:ring-blue-500"
                        />
                        {model.name}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">
                  Prior State Context (JSON)
                </label>
                <div className="flex items-center gap-1">
                  <button
                    onClick={undoState}
                    disabled={statePointer === 0}
                    className="p-1 text-slate-500 hover:text-slate-300 disabled:opacity-30 transition-colors"
                    title="Undo (Ctrl+Z)"
                  >
                    <Undo2 size={14} />
                  </button>
                  <button
                    onClick={redoState}
                    disabled={statePointer === stateHistory.length - 1}
                    className="p-1 text-slate-500 hover:text-slate-300 disabled:opacity-30 transition-colors"
                    title="Redo (Ctrl+Y)"
                  >
                    <Redo2 size={14} />
                  </button>
                </div>
              </div>
              <textarea
                value={stateBlock}
                onChange={(e) => updateStateBlock(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
                    e.preventDefault();
                    undoState();
                  } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
                    e.preventDefault();
                    redoState();
                  }
                }}
                className="w-full h-24 bg-[#0a0d12] hover:bg-[#0c1017] border border-[#1f2937] hover:border-blue-500/50 rounded-lg p-4 text-xs text-blue-400 font-mono focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all resize-none"
                placeholder="Paste <state> block here or use 'Load State'..."
              />
            </div>

            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">
                  Input Payload
                </label>
                {nodeType === 'N1' && (
                  <div className="flex items-center gap-4">
                    <VoiceInput onTranscript={(transcript) => updateInputPayload(inputPayload + '\n' + transcript)} />
                    <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
                      <input type="checkbox" checked={isStateInductionEnabled} onChange={() => setIsStateInductionEnabled(!isStateInductionEnabled)} />
                      Run State Induction first
                    </label>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <button
                    onClick={undoInput}
                    disabled={inputPointer === 0}
                    className="p-1 text-slate-500 hover:text-slate-300 disabled:opacity-30 transition-colors"
                    title="Undo (Ctrl+Z)"
                  >
                    <Undo2 size={14} />
                  </button>
                  <button
                    onClick={redoInput}
                    disabled={inputPointer === inputHistory.length - 1}
                    className="p-1 text-slate-500 hover:text-slate-300 disabled:opacity-30 transition-colors"
                    title="Redo (Ctrl+Y)"
                  >
                    <Redo2 size={14} />
                  </button>
                </div>
              </div>
              <textarea
                value={inputPayload}
                onChange={(e) => updateInputPayload(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
                    e.preventDefault();
                    undoInput();
                  } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
                    e.preventDefault();
                    redoInput();
                  }
                }}
                className="w-full h-48 bg-[#0a0d12] hover:bg-[#0c1017] border border-[#1f2937] hover:border-blue-500/50 rounded-lg p-4 text-sm text-slate-300 font-mono focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all resize-none"
                placeholder="Paste your raw content, transcript, or data here..."
              />
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={handleCopyPrompt}
                className="flex items-center gap-2 px-4 py-2 bg-[#1e293b] hover:bg-[#334155] text-slate-200 rounded-md text-sm font-medium transition-colors"
                title="Copies the prompt with all variables replaced"
              >
                <Copy size={16} />
                Copy Processed Prompt
              </button>
              <button
                onClick={handleLoadState}
                className="flex items-center gap-2 px-4 py-2 bg-[#1e293b] hover:bg-[#334155] text-slate-200 rounded-md text-sm font-medium transition-colors"
              >
                <Database size={16} />
                Load State
              </button>
              <button
                onClick={handleRunNode}
                disabled={isGenerating || (!customRun && selectedModels.length === 0)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
                {customRun ? 'Run Node (Custom)' : `Run Node (${selectedModels.length > 1 ? 'Multiple Models' : (AVAILABLE_MODELS.find(m => m.id === selectedModels[0])?.name || 'Gemini')})`}
              </button>
            </div>

            <div className="mt-4 p-3 bg-blue-500/5 border border-blue-500/20 rounded-lg">
              <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                <Info size={12} />
                Template Variables Available
              </p>
              <div className="grid grid-cols-2 gap-x-4 gap-1">
                {['{{inputPayload}}', '{{stateBlock}}', '{{nodeType}}', '{{title}}', '{{description}}'].map(v => (
                  <code key={v} className="text-[10px] text-slate-500 font-mono">{v}</code>
                ))}
              </div>
              <p className="mt-2 text-[9px] text-slate-600 italic">
                Variables are automatically replaced before sending to the LLM.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-[#111620] border border-[#1f2937] rounded-xl flex flex-col h-[800px]">
          <div className="p-4 border-b border-[#1f2937] flex items-center justify-between bg-[#181e2a] rounded-t-xl">
            <div className="flex items-center gap-4">
              <h2 className="text-sm font-bold text-slate-300 font-mono uppercase tracking-wider">
                Output
              </h2>
              {nextNodes.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Route to:</span>
                  {nextNodes.map(node => (
                    <button
                      key={node}
                      onClick={() => handleNextStep(node)}
                      className="flex items-center gap-1 px-2 py-1 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-600/30 rounded text-[10px] font-bold transition-colors"
                    >
                      {node}
                      <ArrowRight size={10} />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={handleSaveOutput}
              disabled={!outputPayload || isSaving}
              className="flex items-center gap-2 px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-600/30 rounded-md text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              Save to DB
            </button>
          </div>
          <div className="flex-1 p-6 overflow-y-auto bg-[#0a0d12] rounded-b-xl flex flex-col">
            {warnings.length > 0 && (
              <div className="mb-4 space-y-2">
                {warnings.map((warning, index) => (
                  <div key={index} className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg flex items-center justify-between text-amber-400 text-xs">
                    <span>{warning}</span>
                    <button onClick={() => dismissWarning(index)} className="text-amber-400 hover:text-amber-300">
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
            {Object.keys(modelOutputs).length > 1 && (
              <div className="flex items-center gap-2 mb-4 border-b border-[#1f2937] pb-2">
                {Object.keys(modelOutputs).map(modelId => {
                  const modelName = AVAILABLE_MODELS.find(m => m.id === modelId)?.name || modelId;
                  return (
                    <button
                      key={modelId}
                      onClick={() => handleSelectOutputModel(modelId)}
                      className={`px-3 py-1.5 text-xs font-bold rounded-md transition-colors ${
                        activeOutputModel === modelId
                          ? 'bg-blue-600 text-white'
                          : 'bg-[#1e293b] text-slate-400 hover:bg-[#334155] hover:text-slate-200'
                      }`}
                    >
                      {modelName}
                    </button>
                  );
                })}
              </div>
            )}
            
            {renderOutput && renderOutput(outputPayload, inputPayload, stateBlock, setOutputPayload)}
            {outputPayload ? (
              <div className="prose prose-invert prose-sm max-w-none font-mono flex-1">
                <Markdown>{outputPayload}</Markdown>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-600 text-sm italic">
                Output will appear here after running the node...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
