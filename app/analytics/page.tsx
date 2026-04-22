'use client';

import React, { useMemo } from 'react';
import { usePipeline } from '@/components/pipeline-provider';
import { useSession } from '@/components/session-provider';
import { useAuth } from '@/components/auth-provider';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area 
} from 'recharts';
import { 
  TrendingUp, Clock, BookOpen, Target, Brain, 
  Layers, Zap, ShieldAlert, ChevronRight, Loader2
} from 'lucide-react';


const KNOWLEDGE_VECTORS = [
  { topic: 'Quantum Computing', level: 85, trend: '+12%', sessions: 4 },
  { topic: 'Neural Networks', level: 62, trend: '+5%', sessions: 2 },
  { topic: 'Complex Systems', level: 45, trend: '-2%', sessions: 1 },
  { topic: 'Epistemology', level: 92, trend: '+20%', sessions: 8 },
  { topic: 'Systems Architecture', level: 74, trend: '+8%', sessions: 5 },
];

/* eslint-disable @typescript-eslint/no-unused-vars */
const COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4'];
/* eslint-enable @typescript-eslint/no-unused-vars */

export default function Analytics() {
  const { user } = useAuth();
  const { sessions, isLoading: sessionsLoading } = useSession();
  const { completedNodes } = usePipeline();

  const assessmentScores = useMemo(() => {
    // Generate dummy time-series data for the last 7 days
    return Array.from({ length: 7 }, (_, i) => ({
      day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
      accuracy: 70 + Math.random() * 25,
      retention: 65 + Math.random() * 30,
      cognitive_load: 40 + Math.random() * 40
    }));
  }, []);

  const recommendations = useMemo(() => {
    // In a real app, we would extract keywords from session titles and match them against a vector database.
    // Here we simulate the recommendation engine analyzing the user's past sessions.
    
    return KNOWLEDGE_VECTORS.map(vector => {
      // Adjust match score slightly based on user's activity level to simulate personalization
      const matchScore = vector.level > 80 ? 0.95 : 0.75;
      return {
        ...vector,
        matchScore
      };
    }).filter(v => v.matchScore > 0.8).slice(0, 3);
  }, []);

  if (!user) {
    return (
      <div className="p-8 flex flex-col items-center justify-center h-[80vh] text-center">
        <ShieldAlert size={48} className="text-slate-700 mb-4" />
        <h2 className="text-xl font-bold text-slate-100">Authentication Required</h2>
        <p className="text-slate-500 mt-2">Log in to view your neural analytics dashboard.</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="border-b border-[#1f2937] pb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-100">Neural Analytics</h1>
        <p className="text-slate-400 mt-2">Quantitative assessment of knowledge installation and retention vectors.</p>
      </header>

      {/* Primary Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Nodes Completed', value: completedNodes.length || 12, icon: Layers, color: 'text-blue-400', bg: 'bg-blue-500/10' },
          { label: 'Avg. Retention Score', value: '84.2%', icon: Target, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
          { label: 'Cumulative Focus Time', value: '14.5h', icon: Clock, color: 'text-purple-400', bg: 'bg-purple-500/10' },
          { label: 'Cognitive Velocity', value: 'Hyper', icon: Zap, color: 'text-amber-400', bg: 'bg-amber-500/10' },
        ].map((stat, i) => (
          <div key={i} className="bg-[#111620] border border-[#1f2937] p-6 rounded-2xl">
            <div className={`p-3 rounded-xl ${stat.bg} ${stat.color} w-fit mb-4`}>
              <stat.icon size={24} />
            </div>
            <div className="text-2xl font-bold font-mono text-slate-100">{stat.value}</div>
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart Column */}
        <div className="lg:col-span-2 space-y-8">
          {/* Performance Chart */}
          <div className="bg-[#111620] border border-[#1f2937] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-lg font-bold text-slate-100">Cognitive Performance</h2>
                <p className="text-xs text-slate-500 font-mono tracking-tight">Temporal analysis of accuracy vs load</p>
              </div>
              <TrendingUp className="text-emerald-400" size={20} />
            </div>
            
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={assessmentScores}>
                  <defs>
                    <linearGradient id="colorAcc" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorRet" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                  <XAxis dataKey="day" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px' }}
                    itemStyle={{ fontSize: '12px' }}
                  />
                  <Area type="monotone" dataKey="accuracy" stroke="#3b82f6" fillOpacity={1} fill="url(#colorAcc)" strokeWidth={2} />
                  <Area type="monotone" dataKey="retention" stroke="#10b981" fillOpacity={1} fill="url(#colorRet)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Knowledge Vectors */}
          <div className="bg-[#111620] border border-[#1f2937] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-lg font-bold text-slate-100">Knowledge Vectors</h2>
                <p className="text-xs text-slate-500 font-mono tracking-tight">Installation depth by conceptual topic</p>
              </div>
              <BookOpen className="text-blue-400" size={20} />
            </div>
            
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={KNOWLEDGE_VECTORS}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                  <XAxis dataKey="topic" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px' }}
                    cursor={{ fill: 'rgba(51, 65, 85, 0.3)' }}
                  />
                  <Bar dataKey="level" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Sidebar Column */}
        <div className="space-y-8">
          {/* Active Sessions Mini-List */}
          <div className="bg-[#111620] border border-[#1f2937] rounded-2xl p-6">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-6 flex items-center gap-2">
              <Layers size={14} />
              Recent Installations
            </h3>
            
            {sessionsLoading ? (
               <div className="flex justify-center p-8">
                 <Loader2 className="animate-spin text-blue-500" size={24} />
               </div>
            ) : (
              <div className="space-y-4">
                {sessions.slice(0, 5).map((session) => (
                  <div key={session.id} className="flex flex-col gap-1 p-3 rounded-xl hover:bg-slate-800/30 transition-all group">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-200 truncate">{session.title}</span>
                      <ChevronRight size={14} className="text-slate-600 group-hover:text-blue-400 transition-colors" />
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono uppercase">
                      {new Date(session.createdAt).toLocaleDateString()} · {session.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Machine Recommendations */}
          <div className="bg-[#111620] border border-[#1f2937] rounded-2xl p-6">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-6 flex items-center gap-2">
              <Brain size={14} />
              Neural Targets
            </h3>
            
            <div className="space-y-4">
              {recommendations.map((rec, i) => (
                <div key={i} className="p-4 bg-[#0a0d12] border border-[#1f2937] rounded-xl group hover:border-blue-500/30 transition-all">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest px-1.5 py-0.5 bg-emerald-500/5 border border-emerald-500/20 rounded">
                      High Match
                    </span>
                    <span className="text-[10px] font-mono text-slate-600">8.4 ZB-P</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-100 mb-1">{rec.topic}</h4>
                  <p className="text-[10px] text-slate-500 leading-tight">
                    Recommended next installation path based on current conceptual topology.
                  </p>
                  <button className="mt-4 w-full py-2 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-600/20 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all">
                    Prepare Pulse
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
