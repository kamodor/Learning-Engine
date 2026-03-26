'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/components/auth-provider';
import { db } from '@/firebase';
import { collection, query, where, getDocs, doc, getDoc, orderBy } from 'firebase/firestore';
import Markdown from 'react-markdown';
import { Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Session } from '@/components/session-provider';

interface NodeOutput {
  id: string;
  nodeType: string;
  inputPayload: string;
  outputPayload: string;
  createdAt: string;
}

export default function SessionView() {
  const params = useParams();
  const sessionId = params.id as string;
  const { user } = useAuth();
  
  const [session, setSession] = useState<Session | null>(null);
  const [nodes, setNodes] = useState<NodeOutput[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchSessionData() {
      if (!user || !sessionId) return;
      
      try {
        const sessionDoc = await getDoc(doc(db, 'sessions', sessionId));
        if (sessionDoc.exists()) {
          setSession({ id: sessionDoc.id, ...sessionDoc.data() } as Session);
        }

        const q = query(
          collection(db, 'nodes'),
          where('sessionId', '==', sessionId),
          where('userId', '==', user.uid)
        );
        
        const querySnapshot = await getDocs(q);
        const nodesData: NodeOutput[] = [];
        querySnapshot.forEach((doc) => {
          nodesData.push({ id: doc.id, ...doc.data() } as NodeOutput);
        });
        
        nodesData.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        setNodes(nodesData);
      } catch (error) {
        console.error("Error fetching session data:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchSessionData();
  }, [user, sessionId]);

  if (!user) {
    return <div className="p-8 text-center text-slate-400">Please log in to view this session.</div>;
  }

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <Loader2 className="animate-spin text-blue-500" size={32} />
      </div>
    );
  }

  if (!session) {
    return <div className="p-8 text-center text-slate-400">Session not found.</div>;
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <header className="mb-8 border-b border-[#1f2937] pb-6">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 mb-4 transition-colors">
          <ArrowLeft size={16} />
          Back to Mission Control
        </Link>
        <h1 className="text-3xl font-extrabold tracking-tight mb-2 text-slate-100">
          {session.title}
        </h1>
        <p className="text-slate-400 text-sm font-mono">
          Created: {new Date(session.createdAt).toLocaleString()}
        </p>
      </header>

      <div className="space-y-8">
        {nodes.length === 0 ? (
          <div className="bg-[#111620] border border-[#1f2937] rounded-xl p-8 text-center text-slate-500">
            No nodes saved in this session yet.
          </div>
        ) : (
          nodes.map((node, index) => (
            <div key={node.id} className="bg-[#111620] border border-[#1f2937] rounded-xl overflow-hidden">
              <div className="bg-[#181e2a] px-6 py-3 border-b border-[#1f2937] flex items-center justify-between">
                <h3 className="font-bold text-slate-200 font-mono">
                  Step {index + 1}: {node.nodeType}
                </h3>
                <span className="text-xs text-slate-500 font-mono">
                  {new Date(node.createdAt).toLocaleTimeString()}
                </span>
              </div>
              <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 font-mono">Input</h4>
                  <div className="bg-[#0a0d12] border border-[#1f2937] rounded-lg p-4 text-sm text-slate-400 font-mono h-64 overflow-y-auto custom-scrollbar whitespace-pre-wrap">
                    {node.inputPayload}
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 font-mono">Output</h4>
                  <div className="bg-[#0a0d12] border border-[#1f2937] rounded-lg p-4 text-sm text-slate-300 font-mono h-64 overflow-y-auto custom-scrollbar">
                    <div className="prose prose-invert prose-sm max-w-none">
                      <Markdown>{node.outputPayload}</Markdown>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
