'use client';

import { createContext, useState, useContext } from 'react';

export interface ArdesosGates {
  n1_triage: boolean;
  n2_simulator: boolean;
  n3_qa_auditor: boolean;
  n4_retention: boolean;
  n5_optimization: boolean;
  n6_deployment: boolean;
}

interface PipelineContextType {
  gates: ArdesosGates;
  unlockGate: (node: keyof ArdesosGates) => void;
  progress: number;
  completedNodes: string[];
}

const PipelineContext = createContext<PipelineContextType | undefined>(undefined);

export function PipelineProvider({ children }: { children: React.ReactNode }) {
  const [gates, setGates] = useState<ArdesosGates>({
    n1_triage: true,
    n2_simulator: false,
    n3_qa_auditor: false,
    n4_retention: false,
    n5_optimization: false,
    n6_deployment: false,
  });

  const unlockGate = (node: keyof ArdesosGates) => {
    setGates(prev => ({ ...prev, [node]: true }));
  };

  const completedNodes = Object.entries(gates)
    .filter(([_, value]) => value === true)
    .map(([key]) => key);

  const progress = completedNodes.length / 6 * 100;

  return (
    <PipelineContext.Provider value={{ gates, unlockGate, progress, completedNodes }}>
      {children}
    </PipelineContext.Provider>
  );
}

export const usePipeline = () => {
  const context = useContext(PipelineContext);
  if (!context) throw new Error('usePipeline must be used within PipelineProvider');
  return context;
}
