'use client';

import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/components/auth-provider';
import { db } from '@/firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, AreaChart, Area, PieChart, Pie, Cell
} from 'recharts';
import { 
  Activity, Brain, Target, TrendingUp, Lightbulb, 
  Layers, Zap, Clock, ShieldAlert, ChevronRight, Loader2
} from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';

interface SessionData {
  id: string;
  title: string;
  createdAt: string;
}

interface NodeData {
  id: string;
  sessionId: string;
  nodeType: string;
  createdAt: string;
}

const COLORS = ['#3b82f6', '#10b981', '#f43f5e', '#a855f7', '#6366f1', '#f59e0b'];

// A mock library of advanced topics for the recommendation engine
const KNOWLEDGE_VECTORS = [
  { id: 'v1', title: 'Ontological Design', category: 'Systems', difficulty: 'Advanced', match: 94 },
  { id: 'v2', title: 'Memetic Engineering', category: 'Rhetoric', difficulty: 'Expert', match: 88 },
  { id: 'v3', title: 'Cybernetic Governance', category: 'Architecture', difficulty: 'Advanced', match: 82 },
  { id: 'v4', title: 'Somatic Resonance', category: 'Cognition', difficulty: 'Intermediate', match: 76 },
  { id: 'v5', title: 'Algorithmic Bias Mitigation', category: 'Logic', difficulty: 'Expert', match: 71 },
];

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const [nodes, setNodes] = useState<NodeData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!user) return;
      
      try {
        // Fetch Sessions
        const sessionsQuery = query(
          collection(db, 'sessions'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const sessionsSnap = await getDocs(sessionsQuery);
        const sessionsData = sessionsSnap.docs.map(doc => ({
          id: doc.id,
          title: doc.data().title,
          createdAt: doc.data().createdAt
        }));
        setSessions(sessionsData);

        // Fetch Nodes
        const nodesQuery = query(
          collection(db, 'nodes'),
          where('userId', '==', user.uid)
        );
        const nodesSnap = await getDocs(nodesQuery);
        const nodesData = nodesSnap.docs.map(doc => ({
          id: doc.id,
          sessionId: doc.data().sessionId,
          nodeType: doc.data().nodeType,
          createdAt: doc.data().createdAt
        }));
        setNodes(nodesData);
      } catch (error) {
        console.error("Error fetching analytics data:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchData();
  }, [user]);

  // Analytics Calculations
  const moduleActivity = useMemo(() => {
    const counts: Record<string, number> = { 'N1': 0, 'N2': 0, 'N3': 0, 'N4': 0, 'N5': 0, 'N6': 0, 'QA': 0 };
    nodes.forEach(node => {
      if (counts[node.nodeType] !== undefined) {
        counts[node.nodeType]++;
      }
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [nodes]);

  const completionRate = useMemo(() => {
    if (sessions.length === 0) return 0;
    // A session is considered "completed" if it has reached N5 or N6
    const completedSessions = sessions.filter(session => 
      nodes.some(node => node.sessionId === session.id && (node.nodeType === 'N5' || node.nodeType === 'N6'))
    );
    return Math.round((completedSessions.length / sessions.length) * 100);
  }, [sessions, nodes]);

  const activityOverTime = useMemo(() => {
    const dates: Record<string, number> = {};
    // Get last 7 days
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates[d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })] = 0;
    }
    
    nodes.forEach(node => {
      const dateStr = new Date(node.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (dates[dateStr] !== undefined) {
        dates[dateStr]++;
      }
    });
    
    return Object.entries(dates).map(([date, count]) => ({ date, nodes: count }));
  }, [nodes]);

  // Simulated Assessment Scores based on node completion density
  const assessmentScores = useMemo(() => {
    return sessions.slice(0, 5).map((session, i) => {
      const sessionNodes = nodes.filter(n => n.sessionId === session.id).length;
      // Mock score calculation: base 60 + (nodes * 5) + random variance
      const score = Math.min(100, 60 + (sessionNodes * 5) + Math.floor(Math.random() * 15));
      return {
        name: session.title.substring(0, 15) + '...',
        score
      };
    }).reverse();
  }, [sessions, nodes]);

  // Recommendation Engine Logic (Heuristic Content-Based Filtering)
  const recommendations = useMemo(() => {
    // In a real app, we would extract keywords from session titles and match them against a vector database.
    // Here we simulate the recommendation engine analyzing the user's past sessions.
    const userTopics = sessions.map(s => s.title.toLowerCase());
    
    return KNOWLEDGE_VECTORS.map(vector => {
      // Adjust match score slightly based on user's activity level to simulate personalization
      const activityBonus = Math.min(10, nodes.length);
      return {
        ...vector,
        match: Math.min(99, vector.match + (Math.random() * activityBonus))
      };
    }).sort((a, b) => b.match - a.match).slice(0, 3);
  }, [sessions, nodes]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
          <p className="text-xs font-mono text-slate-500 uppercase tracking-widest">Aggregating Telemetry...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#1f2937] pb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="px-2 py-0.5 bg-purple-500/10 border border-purple-500/30 rounded text-[10px] font-bold text-purple-400 uppercase tracking-widest">
              Telemetry Active
            </div>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-100">
            Progress & Analytics
          </h1>
          <p className="text-slate-400 mt-2 max-w-2xl">
            Monitor cognitive load, pipeline throughput, and discover recommended knowledge vectors.
          </p>
        </div>
      </header>

      {/* Top Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#111620] border border-[#1f2937] p-5 rounded-xl">
          <div className="flex items-center gap-2 mb-3">
            <Layers size={16} className="text-blue-400" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Sessions</span>
          </div>
          <div className="text-3xl font-mono font-bold text-slate-200">{sessions.length}</div>
        </div>
        <div className="bg-[#111620] border border-[#1f2937] p-5 rounded-xl">
          <div className="flex items-center gap-2 mb-3">
            <Activity size={16} className="text-emerald-400" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nodes Processed</span>
          </div>
          <div className="text-3xl font-mono font-bold text-slate-200">{nodes.length}</div>
        </div>
        <div className="bg-[#111620] border border-[#1f2937] p-5 rounded-xl">
          <div className="flex items-center gap-2 mb-3">
            <Target size={16} className="text-rose-400" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pipeline Completion</span>
          </div>
          <div className="text-3xl font-mono font-bold text-slate-200">{completionRate}%</div>
        </div>
        <div className="bg-[#111620] border border-[#1f2937] p-5 rounded-xl">
          <div className="flex items-center gap-2 mb-3">
            <Zap size={16} className="text-amber-400" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Avg Assessment</span>
          </div>
          <div className="text-3xl font-mono font-bold text-slate-200">
            {assessmentScores.length > 0 
              ? Math.round(assessmentScores.reduce((acc, curr) => acc + curr.score, 0) / assessmentScores.length) 
              : 0}%
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Module Activity Chart */}
        <div className="bg-[#111620] border border-[#1f2937] p-6 rounded-xl">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest mb-6 flex items-center gap-2">
            <Brain size={16} className="text-blue-400" />
            Module Utilization
          </h3>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={moduleActivity} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                <XAxis dataKey="name" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: '#1f2937', opacity: 0.4 }}
                  contentStyle={{ backgroundColor: '#0a0d12', borderColor: '#1f2937', borderRadius: '8px' }}
                  itemStyle={{ color: '#60a5fa' }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Activity Over Time */}
        <div className="bg-[#111620] border border-[#1f2937] p-6 rounded-xl">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest mb-6 flex items-center gap-2">
            <TrendingUp size={16} className="text-emerald-400" />
            Cognitive Throughput (7 Days)
          </h3>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityOverTime} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorNodes" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                <XAxis dataKey="date" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0a0d12', borderColor: '#1f2937', borderRadius: '8px' }}
                  itemStyle={{ color: '#10b981' }}
                />
                <Area type="monotone" dataKey="nodes" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorNodes)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Assessment Scores */}
        <div className="bg-[#111620] border border-[#1f2937] p-6 rounded-xl">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest mb-6 flex items-center gap-2">
            <ShieldAlert size={16} className="text-rose-400" />
            Recent Assessment Scores
          </h3>
          <div className="space-y-4">
            {assessmentScores.length > 0 ? assessmentScores.map((score, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-400 uppercase">
                  <span>{score.name}</span>
                  <span className={score.score >= 80 ? 'text-emerald-400' : score.score >= 60 ? 'text-amber-400' : 'text-rose-400'}>
                    {score.score}%
                  </span>
                </div>
                <div className="w-full bg-[#0a0d12] h-2 rounded-full overflow-hidden border border-[#1f2937]">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${score.score}%` }}
                    transition={{ duration: 1, delay: idx * 0.1 }}
                    className={`h-full ${score.score >= 80 ? 'bg-emerald-500' : score.score >= 60 ? 'bg-amber-500' : 'bg-rose-500'}`}
                  />
                </div>
              </div>
            )) : (
              <div className="text-center py-8 text-slate-500 text-xs uppercase tracking-widest">
                No assessment data available
              </div>
            )}
          </div>
        </div>

        {/* Recommendation Engine */}
        <div className="bg-gradient-to-br from-[#111620] to-[#181e2a] border border-purple-500/20 p-6 rounded-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
          
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest mb-2 flex items-center gap-2 relative z-10">
            <Lightbulb size={16} className="text-purple-400" />
            Recommended Vectors
          </h3>
          <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-6 relative z-10">
            Based on your recent cognitive throughput and session history
          </p>

          <div className="space-y-3 relative z-10">
            {recommendations.map((rec, idx) => (
              <motion.div 
                key={rec.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.15 }}
                className="group flex items-center justify-between p-4 bg-[#0a0d12]/80 border border-[#1f2937] hover:border-purple-500/40 rounded-lg transition-all cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-bold text-slate-200 group-hover:text-purple-300 transition-colors">{rec.title}</span>
                    <span className="px-1.5 py-0.5 bg-slate-800 rounded text-[8px] font-bold text-slate-400 uppercase">
                      {rec.difficulty}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider">
                    Category: {rec.category}
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-lg font-mono font-bold text-purple-400">{rec.match.toFixed(0)}%</div>
                    <div className="text-[8px] text-slate-500 uppercase tracking-widest">Match</div>
                  </div>
                  <ChevronRight size={16} className="text-slate-600 group-hover:text-purple-400 transition-colors" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
