'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/components/auth-provider';
import { usePipeline } from '@/components/pipeline-provider';
import { SomaticGovernor } from '@/components/somatic-governor';
import { useSession } from '@/components/session-provider';
import { 
  Terminal, 
  Database, 
  Search, 
  Brain, 
  ShieldAlert, 
  Clock, 
  ArrowRight, 
  Loader2,
  Activity,
  Zap,
  ChevronRight,
  Layers,
  Flame,
  Volume2,
  Plus,
  ExternalLink,
  CheckCircle2,
  Lock
} from 'lucide-react';
import Link from 'next/link';
import { collection, query, where, orderBy, limit, getDocs, addDoc } from 'firebase/firestore';
import { db } from '@/firebase';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';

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

export default function MissionControl() {
  const { user } = useAuth();
  const { state, completedNodes, setPipelineData, ardesosGates, updateArdesosGate } = usePipeline();
  const { sessions, createSession, isLoading: sessionsLoading } = useSession();
  const router = useRouter();
  const [loadingSessionId, setLoadingSessionId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [newSessionTitle, setNewSessionTitle] = useState('');

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSessionTitle.trim()) return;
    
    setIsCreating(true);
    try {
      const id = await createSession(newSessionTitle);
      setNewSessionTitle('');
      setIsCreating(false);
      // After creating, we stay on home but the session is now active
      // We could also redirect to triage to start the work
      router.push('/triage');
    } catch (error) {
      console.error("Error creating session:", error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleLoadSession = async (sessionId: string) => {
    setLoadingSessionId(sessionId);
    try {
      const q = query(
        collection(db, 'nodes'),
        where('sessionId', '==', sessionId),
        orderBy('createdAt', 'desc'),
        limit(1)
      );
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const latestNode = querySnapshot.docs[0].data();
        const stateBlock = latestNode.metadata?.stateBlock || '';
        setPipelineData(latestNode.outputPayload, stateBlock, sessionId);
        const route = NODE_ROUTES[latestNode.nodeType];
        if (route) {
          router.push(route);
        }
      } else {
        alert('No node outputs found for this session.');
      }
    } catch (error) {
      console.error('Error loading session:', error);
      alert('Failed to load session.');
    } finally {
      setLoadingSessionId(null);
    }
  };

  const stats = [
    { label: 'Pipeline State', value: state || 'IDLE', icon: Activity, color: 'text-blue-400' },
    { label: 'Active Session', value: '00:00:00', icon: Clock, color: 'text-emerald-400' },
    { label: 'Neural Load', value: 'Optimal', icon: Zap, color: 'text-amber-400' },
  ];

  const nodes = [
    { id: 'N1', name: 'Triage', path: '/triage', icon: Terminal, desc: 'Ingestion & Affect-Stripping', color: 'blue' },
    { id: 'N2', name: 'Notebook', path: '/notebook', icon: Database, desc: 'Source Mining & CAD', color: 'emerald' },
    { id: 'N3', name: 'Inquiry', path: '/inquiry', icon: Search, desc: 'Adversarial Crucible', color: 'rose' },
    { id: 'N4', name: 'Synthesis', path: '/synthesis', icon: Brain, desc: 'Architecture & Fusion', color: 'purple' },
    { id: 'N5', name: 'Retention', path: '/retention', icon: Database, desc: 'Permanent Encoding', color: 'indigo' },
    { id: 'N6', name: 'Simulator', path: '/simulator', icon: Brain, desc: 'Dual-Engine Auditor', color: 'rose' },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#1f2937] pb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="px-2 py-0.5 bg-blue-500/10 border border-blue-500/30 rounded text-[10px] font-bold text-blue-400 uppercase tracking-widest">
              System Active
            </div>
            <div className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/30 rounded text-[10px] font-bold text-emerald-400 uppercase tracking-widest">
              v40 Hybrid
            </div>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-100">
            Mission Control
          </h1>
          <p className="text-slate-400 mt-2 max-w-2xl">
            Orchestrating the Knowledge Installation Pipeline. 
            Calibrated for <span className="text-blue-400 font-mono">LVFE/SLI-Si</span> operational register.
          </p>
        </div>
        
        <div className="flex gap-4">
          {stats.map((stat, i) => (
            <div key={i} className="bg-[#111620] border border-[#1f2937] p-4 rounded-xl min-w-[160px]">
              <div className="flex items-center gap-2 mb-1">
                <stat.icon size={14} className={stat.color} />
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{stat.label}</span>
              </div>
              <div className="text-lg font-mono font-bold text-slate-200">{stat.value}</div>
            </div>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Pipeline Flow */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <Layers size={14} />
            Pipeline Architecture
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {nodes.map((node) => {
              const isCompleted = completedNodes.includes(node.id);
              
              let status: 'completed' | 'locked' | 'active' | 'idle' = 'idle';
              if (isCompleted) {
                status = 'completed';
              } else if (node.id === 'N2' && completedNodes.includes('N1') && !ardesosGates.n1_to_n2) {
                status = 'locked';
              } else if (node.id === 'N4' && completedNodes.includes('N3') && !ardesosGates.n3_to_n4) {
                status = 'locked';
              } else {
                const prevMap: Record<string, string[]> = {
                  'N1': [],
                  'N2': ['N1'],
                  'N3': ['N1', 'N2'],
                  'N4': ['N3'],
                  'N5': ['N4'],
                  'N6': ['N4', 'N5'],
                };
                const prevs = prevMap[node.id];
                if (!prevs || prevs.length === 0) {
                  status = completedNodes.length === 0 ? 'active' : 'idle';
                } else if (prevs.some(p => completedNodes.includes(p))) {
                  status = 'active';
                }
              }

              const statusStyles = {
                completed: { border: 'rgba(16, 185, 129, 0.4)', bg: 'rgba(16, 185, 129, 0.05)', hoverBg: 'rgba(16, 185, 129, 0.1)', text: 'text-emerald-500', icon: <CheckCircle2 size={12} />, label: 'Completed' },
                locked: { border: 'rgba(245, 158, 11, 0.4)', bg: 'rgba(245, 158, 11, 0.05)', hoverBg: 'rgba(245, 158, 11, 0.1)', text: 'text-amber-500', icon: <Lock size={12} />, label: 'Gate Locked' },
                active: { border: 'rgba(59, 130, 246, 0.5)', bg: 'rgba(59, 130, 246, 0.05)', hoverBg: 'rgba(59, 130, 246, 0.1)', text: 'text-blue-400', icon: <Activity size={12} className="animate-pulse" />, label: 'Active' },
                idle: { border: '#1f2937', bg: '#111620', hoverBg: '#181e2a', text: 'text-slate-600', icon: <div className="w-1.5 h-1.5 rounded-full bg-slate-700" />, label: 'Idle' }
              };

              const currentStyle = statusStyles[status];

              return (
              <Link key={node.id} href={node.path}>
                <motion.div 
                  initial={false}
                  animate={{ 
                    borderColor: currentStyle.border,
                    backgroundColor: currentStyle.bg
                  }}
                  whileHover={{ scale: 1.02, backgroundColor: currentStyle.hoverBg }}
                  className="p-5 rounded-xl border transition-all h-full flex flex-col justify-between relative overflow-hidden"
                >
                  {status === 'active' && (
                    <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-50" />
                  )}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className={`p-2 rounded-lg bg-${node.color}-500/10 text-${node.color}-400`}>
                        <node.icon size={20} />
                      </div>
                      <span className="text-[10px] font-bold text-slate-600 font-mono">{node.id}</span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-200 mb-1">{node.name}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">{node.desc}</p>
                  </div>
                  
                  <div className="mt-6 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider ${currentStyle.text}`}
                      >
                        {currentStyle.icon}
                        {currentStyle.label}
                      </motion.div>
                    </div>
                    <ChevronRight size={16} className={status === 'active' ? 'text-blue-400' : 'text-slate-700'} />
                  </div>
                </motion.div>
              </Link>
              );
            })}
            
            <Link href="/qa">
              <motion.div 
                whileHover={{ scale: 1.02, backgroundColor: '#181e2a' }}
                className="p-5 rounded-xl border border-rose-500/20 bg-rose-500/5 h-full flex flex-col justify-between relative overflow-hidden"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400">
                      <ShieldAlert size={20} />
                    </div>
                    <span className="text-[10px] font-bold text-slate-600 font-mono">QA</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-200 mb-1">QA Auditor</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">Forensic Logic & Factual Audit</p>
                </div>
                <div className="mt-6 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-rose-400/70">
                    <ShieldAlert size={12} />
                    Standby
                  </div>
                  <ChevronRight size={16} className="text-rose-400/50" />
                </div>
              </motion.div>
            </Link>
          </div>

          <section className="pt-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <Clock size={14} />
                Recent Sessions
              </h2>
              <div className="flex items-center gap-4">
                <Link href="/analytics" className="text-[10px] font-bold text-emerald-400 hover:text-emerald-300 uppercase tracking-widest transition-colors flex items-center gap-1">
                  <Activity size={12} />
                  Analytics
                </Link>
                <Link href="/sessions" className="text-[10px] font-bold text-blue-400 hover:text-blue-300 uppercase tracking-widest transition-colors">
                  View All
                </Link>
                <button 
                  onClick={() => setIsCreating(true)}
                  className="flex items-center gap-1.5 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-[10px] font-bold uppercase transition-all"
                >
                  <Plus size={12} />
                  New Session
                </button>
              </div>
            </div>

            <AnimatePresence>
              {isCreating && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden mb-4"
                >
                  <div className="bg-[#111620] border border-blue-500/30 rounded-xl p-4 shadow-xl">
                    <form onSubmit={handleCreateSession} className="flex flex-col md:flex-row items-end gap-3">
                      <div className="flex-1 space-y-1.5 w-full">
                        <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">New Session Title</label>
                        <input 
                          autoFocus
                          type="text" 
                          placeholder="e.g., Quantum Computing Fundamentals"
                          value={newSessionTitle}
                          onChange={(e) => setNewSessionTitle(e.target.value)}
                          className="w-full px-3 py-2 bg-[#0a0d12] border border-[#1f2937] rounded-lg text-sm text-slate-200 focus:outline-none focus:border-blue-500/50 transition-all"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button 
                          type="button"
                          onClick={() => setIsCreating(false)}
                          className="px-3 py-2 text-slate-400 hover:text-white text-[10px] font-bold uppercase transition-colors"
                        >
                          Cancel
                        </button>
                        <button 
                          type="submit"
                          disabled={!newSessionTitle.trim()}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg text-[10px] font-bold uppercase transition-all"
                        >
                          Initialize
                        </button>
                      </div>
                    </form>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            
            {sessionsLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="animate-spin text-blue-500" size={32} />
              </div>
            ) : sessions.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sessions.slice(0, 4).map((session) => (
                  <div 
                    key={session.id} 
                    className="bg-[#111620] border border-[#1f2937] rounded-lg p-4 hover:border-blue-500/50 transition-all flex items-center justify-between group"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-slate-200 font-medium">{session.title}</h3>
                        <Link href={`/sessions/${session.id}`} className="text-slate-600 hover:text-blue-400 transition-colors">
                          <ExternalLink size={12} />
                        </Link>
                      </div>
                      <p className="text-[10px] text-slate-500 font-mono uppercase">
                        {new Date(session.createdAt).toLocaleDateString()} · {session.status}
                      </p>
                    </div>
                    <button
                      onClick={() => handleLoadSession(session.id)}
                      disabled={loadingSessionId === session.id}
                      className="flex items-center gap-2 px-3 py-1.5 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-600/20 rounded-md text-[10px] font-bold uppercase transition-colors"
                    >
                      {loadingSessionId === session.id ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : (
                        <>
                          Load
                          <ArrowRight size={12} />
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-[#111620] border border-[#1f2937] rounded-lg p-12 text-center">
                <p className="text-slate-500 text-xs uppercase font-bold tracking-widest">
                  {user ? 'No recent sessions found' : 'Log in to view sessions'}
                </p>
                {user && (
                  <button 
                    onClick={() => setIsCreating(true)}
                    className="mt-4 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[10px] font-bold uppercase transition-all"
                  >
                    Create Your First Session
                  </button>
                )}
              </div>
            )}
          </section>
        </div>

        {/* Sidebar Bento Items */}
        <div className="space-y-6">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <Activity size={14} />
            System Vitals
          </h2>

          <div className="bg-[#111620] border border-[#1f2937] rounded-xl p-6 space-y-6">
            <SomaticGovernor />
            
            <div className="pt-6 border-t border-[#1f2937] space-y-4">
              <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Active Upgrades</h3>
              
              <div className="flex items-center gap-3 p-3 bg-rose-500/5 border border-rose-500/20 rounded-lg">
                <Flame size={16} className="text-rose-400" />
                <div>
                  <div className="text-[10px] font-bold text-rose-300 uppercase">Crucible Mode</div>
                  <div className="text-[8px] text-rose-500 uppercase">Multi-LLM Hardening</div>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-indigo-500/5 border border-indigo-500/20 rounded-lg">
                <Volume2 size={16} className="text-indigo-400" />
                <div>
                  <div className="text-[10px] font-bold text-indigo-300 uppercase">Voice Feynman</div>
                  <div className="text-[8px] text-indigo-500 uppercase">TTS Stress Testing</div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-blue-600/10 border border-blue-500/20 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold text-blue-300">Ardesos Gate Status</h3>
              <Activity className="w-4 h-4 text-blue-400" />
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase">N1 → N2 (Protocol)</span>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold ${ardesosGates.n1_to_n2 ? 'text-emerald-500' : 'text-amber-500'}`}>
                      {ardesosGates.n1_to_n2 ? 'OPEN' : 'LOCKED'}
                    </span>
                    <button 
                      onClick={() => updateArdesosGate('n1_to_n2', !ardesosGates.n1_to_n2)}
                      className="text-[8px] px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 rounded border border-slate-700 text-slate-400 uppercase"
                    >
                      Override
                    </button>
                  </div>
                </div>
                <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                  <div className={`h-full transition-all duration-500 ${ardesosGates.n1_to_n2 ? 'bg-emerald-500 w-full' : 'bg-amber-500 w-1/3'}`} />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase">N3 → N4 (Crucible)</span>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold ${ardesosGates.n3_to_n4 ? 'text-emerald-500' : 'text-amber-500'}`}>
                      {ardesosGates.n3_to_n4 ? 'OPEN' : 'LOCKED'}
                    </span>
                    <button 
                      onClick={() => updateArdesosGate('n3_to_n4', !ardesosGates.n3_to_n4)}
                      className="text-[8px] px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 rounded border border-slate-700 text-slate-400 uppercase"
                    >
                      Override
                    </button>
                  </div>
                </div>
                <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                  <div className={`h-full transition-all duration-500 ${ardesosGates.n3_to_n4 ? 'bg-emerald-500 w-full' : 'bg-amber-500 w-1/3'}`} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
