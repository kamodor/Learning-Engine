'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './auth-provider';
import { db } from '@/firebase';
import { collection, query, where, onSnapshot, addDoc } from 'firebase/firestore';

export interface Session {
  id: string;
  userId: string;
  title: string;
  status: 'active' | 'completed' | 'archived';
  createdAt: string;
  updatedAt: string;
}

interface SessionContextType {
  sessions: Session[];
  activeSessionId: string | null;
  setActiveSessionId: (id: string | null) => void;
  createSession: (title: string) => Promise<string>;
  isLoading: boolean;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function SessionProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      // Defer state updates to avoid synchronous setState in effect body error
      const timer = setTimeout(() => {
        setSessions([]);
        setActiveSessionId(null);
        setIsLoading(false);
      }, 0);
      return () => clearTimeout(timer);
    }

    const q = query(
      collection(db, 'sessions'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const sessionData: Session[] = [];
      snapshot.forEach((doc) => {
        sessionData.push({ id: doc.id, ...doc.data() } as Session);
      });
      
      sessionData.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      
      setSessions(sessionData);
      
      // Only set active session if none is set
      setActiveSessionId(prev => prev || (sessionData.length > 0 ? sessionData[0].id : null));
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching sessions:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const createSession = async (title: string) => {
    if (!user) throw new Error("Must be logged in to create a session");
    
    const now = new Date().toISOString();
    const docRef = await addDoc(collection(db, 'sessions'), {
      userId: user.uid,
      title,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    });
    
    setActiveSessionId(docRef.id);
    return docRef.id;
  };

  return (
    <SessionContext.Provider value={{ sessions, activeSessionId, setActiveSessionId, createSession, isLoading }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (context === undefined) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
}
