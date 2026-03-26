'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface PipelineContextType {
  payload: string;
  state: string;
  sessionId: string;
  completedNodes: string[];
  ardesosGates: {
    n1_to_n2: boolean;
    n3_to_n4: boolean;
    n4_to_n5: boolean;
  };
  fatigueLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  setPipelineData: (payload: string, state: string, sessionId?: string, completedNode?: string) => void;
  updateArdesosGate: (gate: 'n1_to_n2' | 'n3_to_n4' | 'n4_to_n5', status: boolean) => void;
  updateFatigueLevel: (level: 'LOW' | 'MEDIUM' | 'HIGH') => void;
  clearPipelineData: () => void;
}

const PipelineContext = createContext<PipelineContextType | undefined>(undefined);

export function PipelineProvider({ children }: { children: ReactNode }) {
  const [payload, setPayload] = useState('');
  const [state, setState] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [completedNodes, setCompletedNodes] = useState<string[]>([]);
  const [ardesosGates, setArdesosGates] = useState({
    n1_to_n2: false,
    n3_to_n4: false,
    n4_to_n5: false,
  });
  const [fatigueLevel, setFatigueLevel] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('LOW');

  const setPipelineData = React.useCallback((newPayload: string, newState: string, newSessionId?: string, completedNode?: string) => {
    setPayload(newPayload);
    setState(newState);
    if (newSessionId) setSessionId(newSessionId);
    if (completedNode) {
      setCompletedNodes(prev => prev.includes(completedNode) ? prev : [...prev, completedNode]);
    }
  }, []);

  const updateArdesosGate = React.useCallback((gate: 'n1_to_n2' | 'n3_to_n4' | 'n4_to_n5', status: boolean) => {
    setArdesosGates(prev => ({ ...prev, [gate]: status }));
  }, []);

  const updateFatigueLevel = React.useCallback((level: 'LOW' | 'MEDIUM' | 'HIGH') => {
    setFatigueLevel(level);
  }, []);

  const clearPipelineData = React.useCallback(() => {
    setPayload('');
    setState('');
    setSessionId('');
    setArdesosGates({
      n1_to_n2: false,
      n3_to_n4: false,
      n4_to_n5: false,
    });
    setFatigueLevel('LOW');
  }, []);

  return (
    <PipelineContext.Provider value={{ 
      payload, 
      state, 
      sessionId, 
      completedNodes, 
      ardesosGates,
      fatigueLevel,
      setPipelineData, 
      updateArdesosGate,
      updateFatigueLevel,
      clearPipelineData 
    }}>
      {children}
    </PipelineContext.Provider>
  );
}

export function usePipeline() {
  const context = useContext(PipelineContext);
  if (context === undefined) {
    throw new Error('usePipeline must be used within a PipelineProvider');
  }
  return context;
}
