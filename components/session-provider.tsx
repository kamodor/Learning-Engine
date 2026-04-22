'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './auth-provider';
import { collection, query, where, orderBy, addDoc, doc, updateDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

interface Session {
  id: string;
  title: string;
  status: 'ACTIVE' | 'ARCHIVED' | 'COMPLETED';
  createdAt: string;
  updatedAt: string;
  userId: string;
}

interface SessionContextType {
  sessions: Session[];
  activeSession: Session | null;
  isLoading: boolean;
  createSession: (title: string) => Promise<string>;
  updateSessionStatus: (id: string, status: Session['status']) => Promise<void>;
  setActiveSessionById: (id: string) => void;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeSession, setActiveSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setSessions([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const q = query(
      collection(db, 'sessions'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const sessionData: Session[] = [];
      snapshot.forEach((doc) => {
        sessionData.push({ id: doc.id, ...doc.data() } as Session);
      });
      setSessions(sessionData);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const createSession = async (title: string) => {
    if (!user) throw new Error('Auth required');
    
    const newSession = {
      title,
      status: 'ACTIVE' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      userId: user.uid,
    };

    const docRef = await addDoc(collection(db, 'sessions'), newSession);
    return docRef.id;
  };

  const updateSessionStatus = async (id: string, status: Session['status']) => {
    const sessionRef = doc(db, 'sessions', id);
    await updateDoc(sessionRef, {
      status,
      updatedAt: new Date().toISOString(),
    });
  };

  const setActiveSessionById = (id: string) => {
    const session = sessions.find(s => s.id === id);
    if (session) setActiveSession(session);
  };

  return (
    <SessionContext.Provider value={{
      sessions,
      activeSession,
      isLoading,
      createSession,
      updateSessionStatus,
      setActiveSessionById,
    }}>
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
