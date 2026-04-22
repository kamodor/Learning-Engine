// Pipeline Node Identifiers
export const PIPELINE_NODES = {
  N1_TRIAGE: "n1_triage",
  N2_SIMULATOR: "n2_simulator",
  N3_QA_AUDITOR: "n3_qa_auditor",
  N4_RETENTION: "n4_retention",
  N5_OPTIMIZATION: "n5_optimization",
  N6_DEPLOYMENT: "n6_deployment",
} as const;

export type PipelineNode = typeof PIPELINE_NODES[keyof typeof PIPELINE_NODES];

// Gemini Model Identifiers
export const GEMINI_MODELS = {
  FLASH: "gemini-3.1-flash-preview",
  PRO: "gemini-3.1-pro-preview",
  TTS: "gemini-3.1-flash-tts-preview",
} as const;

// Feynman Test Ratings
export const FEYNMAN_RATINGS = {
  SOLID: "SOLID",
  PARTIAL: "PARTIAL",
  FRAGMENTED: "FRAGMENTED",
} as const;

export type FeynmanRating = typeof FEYNMAN_RATINGS[keyof typeof FEYNMAN_RATINGS];

// Node Labels for UI
export const NODE_LABELS: Record<PipelineNode, string> = {
  [PIPELINE_NODES.N1_TRIAGE]: "Triage",
  [PIPELINE_NODES.N2_SIMULATOR]: "Simulator",
  [PIPELINE_NODES.N3_QA_AUDITOR]: "QA Auditor",
  [PIPELINE_NODES.N4_RETENTION]: "Retention",
  [PIPELINE_NODES.N5_OPTIMIZATION]: "Optimization",
  [PIPELINE_NODES.N6_DEPLOYMENT]: "Deployment",
};

// Node Descriptions
export const NODE_DESCRIPTIONS: Record<PipelineNode, string> = {
  [PIPELINE_NODES.N1_TRIAGE]: "Payload ingestion and complexity analysis",
  [PIPELINE_NODES.N2_SIMULATOR]: "Real-time installation modeling",
  [PIPELINE_NODES.N3_QA_AUDITOR]: "Forensic traceability and validation",
  [PIPELINE_NODES.N4_RETENTION]: "Knowledge persistence and storage",
  [PIPELINE_NODES.N5_OPTIMIZATION]: "Performance tuning and refinement",
  [PIPELINE_NODES.N6_DEPLOYMENT]: "Final output generation and delivery",
};

// API Endpoints
export const API_ENDPOINTS = {
  GEMINI: "/api/gemini",
  GEMINI_TTS: "/api/gemini/tts",
  GEMINI_TRANSCRIBE: "/api/gemini/transcribe",
} as const;

// Storage Keys
export const STORAGE_KEYS = {
  PROGRESS: "ardesos_progress",
  THEME: "ardesos_theme",
  SESSION: "ardesos_session",
} as const;

// Timeouts (in milliseconds)
export const TIMEOUTS = {
  AI_REQUEST: 30000,
  RECORDING_MAX: 120000, // 2 minutes max recording
  TTS_MAX_LENGTH: 500,
} as const;

// Default Prompts
export const DEFAULT_PROMPTS = {
  FEYNMAN_ANALYSIS: `You are a curious 12-year-old student. Analyze the following explanation and rate understanding.`,
  CONCEPT_BREAKDOWN: `Break down this concept into its fundamental components and dependencies.`,
  KNOWLEDGE_GRAPH: `Generate a knowledge graph structure for this concept.`,
} as const;
