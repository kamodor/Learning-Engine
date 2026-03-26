'use client';

import React, { useState } from 'react';
import { useSession } from './session-provider';
import { Plus, FolderOpen, Check } from 'lucide-react';

export function SessionSelector() {
  const { sessions, activeSessionId, setActiveSessionId, createSession, isLoading } = useSession();
  const [isCreating, setIsCreating] = useState(false);
  const [newSessionTitle, setNewSessionTitle] = useState('');

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSessionTitle.trim()) return;
    
    try {
      await createSession(newSessionTitle);
      setNewSessionTitle('');
      setIsCreating(false);
    } catch (error) {
      console.error('Error creating session:', error);
      alert('Failed to create session');
    }
  };

  if (isLoading) {
    return <div className="px-4 py-3 text-xs text-slate-500 animate-pulse">Loading sessions...</div>;
  }

  return (
    <div className="px-3 py-4 border-b border-[#1f2937]">
      <div className="flex items-center justify-between mb-2 px-2">
        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
          <FolderOpen size={14} />
          Sessions
        </h2>
        <button
          onClick={() => setIsCreating(!isCreating)}
          className="text-slate-400 hover:text-blue-400 transition-colors"
          title="New Session"
        >
          <Plus size={14} />
        </button>
      </div>

      {isCreating && (
        <form onSubmit={handleCreateSession} className="mb-3 px-2">
          <input
            type="text"
            value={newSessionTitle}
            onChange={(e) => setNewSessionTitle(e.target.value)}
            placeholder="Session name..."
            className="w-full bg-[#0a0d12] border border-[#1f2937] rounded px-2 py-1 text-xs text-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
            autoFocus
          />
          <div className="flex justify-end gap-2 mt-2">
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="text-xs text-slate-500 hover:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!newSessionTitle.trim()}
              className="text-xs text-blue-400 hover:text-blue-300 disabled:opacity-50"
            >
              Create
            </button>
          </div>
        </form>
      )}

      <div className="space-y-1 max-h-40 overflow-y-auto pr-1 custom-scrollbar">
        {sessions.length === 0 ? (
          <div className="text-xs text-slate-500 px-2 italic">No sessions found</div>
        ) : (
          sessions.map((session) => (
            <button
              key={session.id}
              onClick={() => setActiveSessionId(session.id)}
              className={`w-full text-left flex items-center justify-between px-2 py-1.5 rounded text-xs transition-colors ${
                activeSessionId === session.id
                  ? 'bg-blue-900/30 text-blue-400 font-medium'
                  : 'text-slate-400 hover:bg-[#1e293b] hover:text-slate-200'
              }`}
            >
              <span className="truncate pr-2">{session.title}</span>
              {activeSessionId === session.id && <Check size={12} className="shrink-0" />}
            </button>
          ))
        )}
      </div>
    </div>
  );
}
