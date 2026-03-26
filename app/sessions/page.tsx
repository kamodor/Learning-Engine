'use client';

import React, { useState } from 'react';
import { useAuth } from '@/components/auth-provider';
import { useSession, Session } from '@/components/session-provider';
import { usePipeline } from '@/components/pipeline-provider';
import { 
  Plus, 
  Search, 
  Clock, 
  ArrowRight, 
  Loader2, 
  MoreVertical, 
  Trash2, 
  Edit2,
  ExternalLink,
  ArrowLeft
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { db } from '@/firebase';
import { collection, query, where, orderBy, limit, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';

const NODE_ROUTES: Record<string, string> = {
  'N0': '/lyra',
  'N1': '/triage',
  'N2': '/notebook',
  'N3': '/inquiry',
  'N4': '/synthesis',
  'N5': '/retention',
  'QA': '/qa',
};

export default function SessionsPage() {
  const { user } = useAuth();
  const { sessions, createSession, isLoading: sessionsLoading } = useSession();
  const { setPipelineData } = usePipeline();
  const router = useRouter();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [newSessionTitle, setNewSessionTitle] = useState('');
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [loadingSessionId, setLoadingSessionId] = useState<string | null>(null);

  const filteredSessions = sessions.filter(s => 
    s.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSessionTitle.trim()) return;
    
    setIsCreating(true);
    try {
      const id = await createSession(newSessionTitle);
      setNewSessionTitle('');
      setIsCreating(false);
      router.push('/'); // Go to home to start working
    } catch (error) {
      console.error("Error creating session:", error);
      alert("Failed to create session");
    } finally {
      setIsCreating(false);
    }
  };

  const handleRenameSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSessionId || !editingTitle.trim()) return;

    try {
      await updateDoc(doc(db, 'sessions', editingSessionId), {
        title: editingTitle,
        updatedAt: new Date().toISOString()
      });
      setEditingSessionId(null);
    } catch (error) {
      console.error("Error renaming session:", error);
      alert("Failed to rename session");
    }
  };

  const handleDeleteSession = async (id: string) => {
    if (!confirm("Are you sure you want to delete this session and all its data? This cannot be undone.")) return;

    try {
      await deleteDoc(doc(db, 'sessions', id));
      // In a real app, you'd also delete all nodes associated with this session
    } catch (error) {
      console.error("Error deleting session:", error);
      alert("Failed to delete session");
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
        } else {
          router.push('/');
        }
      } else {
        setPipelineData('', '', sessionId);
        router.push('/triage'); // Start at the beginning if no nodes
      }
    } catch (error) {
      console.error('Error loading session:', error);
      alert('Failed to load session.');
    } finally {
      setLoadingSessionId(null);
    }
  };

  if (!user) {
    return (
      <div className="p-8 flex flex-col items-center justify-center h-[60vh] space-y-4">
        <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-500">
          <Clock size={32} />
        </div>
        <h2 className="text-xl font-bold text-slate-200">Authentication Required</h2>
        <p className="text-slate-400 text-center max-w-md">
          Please log in to manage your knowledge installation sessions.
        </p>
        <Link href="/" className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold transition-colors">
          Return to Mission Control
        </Link>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#1f2937] pb-8">
        <div>
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 mb-4 transition-colors">
            <ArrowLeft size={16} />
            Back to Mission Control
          </Link>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-100">
            Session Management
          </h1>
          <p className="text-slate-400 mt-2">
            Retrieve, organize, and initialize your knowledge installation environments.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input 
              type="text" 
              placeholder="Search sessions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 bg-[#111620] border border-[#1f2937] rounded-lg text-sm text-slate-200 focus:outline-none focus:border-blue-500/50 w-64 transition-all"
            />
          </div>
          <button 
            onClick={() => setIsCreating(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold transition-all shadow-lg shadow-blue-600/10"
          >
            <Plus size={18} />
            New Session
          </button>
        </div>
      </header>

      <AnimatePresence>
        {isCreating && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-[#111620] border border-blue-500/30 rounded-xl p-6 shadow-2xl"
          >
            <form onSubmit={handleCreateSession} className="flex flex-col md:flex-row items-end gap-4">
              <div className="flex-1 space-y-2 w-full">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Session Title</label>
                <input 
                  autoFocus
                  type="text" 
                  placeholder="e.g., Quantum Computing Fundamentals"
                  value={newSessionTitle}
                  onChange={(e) => setNewSessionTitle(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#0a0d12] border border-[#1f2937] rounded-lg text-slate-200 focus:outline-none focus:border-blue-500/50 transition-all"
                />
              </div>
              <div className="flex gap-2">
                <button 
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-4 py-2.5 text-slate-400 hover:text-white text-sm font-bold transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={!newSessionTitle.trim()}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg text-sm font-bold transition-all"
                >
                  Initialize Session
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sessionsLoading ? (
          <div className="col-span-full py-20 flex flex-col items-center justify-center space-y-4">
            <Loader2 className="animate-spin text-blue-500" size={40} />
            <p className="text-slate-500 font-mono text-xs uppercase tracking-widest">Accessing Secure Vault...</p>
          </div>
        ) : filteredSessions.length > 0 ? (
          filteredSessions.map((session) => (
            <motion.div 
              layout
              key={session.id}
              className="bg-[#111620] border border-[#1f2937] rounded-xl p-6 hover:border-blue-500/30 transition-all group relative flex flex-col justify-between h-48"
            >
              <div>
                <div className="flex items-start justify-between mb-2">
                  <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400">
                    <Clock size={18} />
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => {
                        setEditingSessionId(session.id);
                        setEditingTitle(session.title);
                      }}
                      className="p-1.5 text-slate-600 hover:text-blue-400 transition-colors"
                      title="Rename"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button 
                      onClick={() => handleDeleteSession(session.id)}
                      className="p-1.5 text-slate-600 hover:text-rose-400 transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                    <Link 
                      href={`/sessions/${session.id}`}
                      className="p-1.5 text-slate-600 hover:text-blue-400 transition-colors"
                      title="View Details"
                    >
                      <ExternalLink size={14} />
                    </Link>
                  </div>
                </div>
                {editingSessionId === session.id ? (
                  <form onSubmit={handleRenameSession} className="flex items-center gap-2">
                    <input 
                      autoFocus
                      type="text"
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      className="bg-[#0a0d12] border border-blue-500/50 rounded px-2 py-1 text-sm text-slate-200 w-full focus:outline-none"
                    />
                    <button type="submit" className="text-[10px] font-bold text-blue-400 uppercase">Save</button>
                    <button type="button" onClick={() => setEditingSessionId(null)} className="text-[10px] font-bold text-slate-500 uppercase">X</button>
                  </form>
                ) : (
                  <>
                    <h3 className="text-lg font-bold text-slate-200 line-clamp-1 mb-1">{session.title}</h3>
                    <p className="text-[10px] text-slate-500 font-mono uppercase">
                      Created: {new Date(session.createdAt).toLocaleDateString()}
                    </p>
                  </>
                )}
              </div>

              <div className="mt-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full ${session.status === 'active' ? 'bg-emerald-500' : 'bg-slate-600'}`} />
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{session.status}</span>
                </div>
                <button 
                  onClick={() => handleLoadSession(session.id)}
                  disabled={loadingSessionId === session.id}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-600/20 rounded-lg text-[10px] font-bold uppercase transition-all"
                >
                  {loadingSessionId === session.id ? (
                    <Loader2 size={12} className="animate-spin" />
                  ) : (
                    <>
                      Load Session
                      <ArrowRight size={12} />
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="col-span-full bg-[#111620] border border-[#1f2937] border-dashed rounded-2xl p-20 text-center space-y-4">
            <div className="mx-auto w-12 h-12 bg-slate-800/50 rounded-full flex items-center justify-center text-slate-600">
              <Search size={24} />
            </div>
            <div>
              <h3 className="text-slate-300 font-bold">No sessions found</h3>
              <p className="text-slate-500 text-sm">
                {searchQuery ? `No results for "${searchQuery}"` : "You haven't created any sessions yet."}
              </p>
            </div>
            {!searchQuery && (
              <button 
                onClick={() => setIsCreating(true)}
                className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm font-bold transition-all"
              >
                Initialize Your First Session
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
