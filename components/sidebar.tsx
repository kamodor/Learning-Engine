'use client';

import { useAuth } from './auth-provider';
import { usePipeline } from './pipeline-provider';
import { SomaticGovernor } from './somatic-governor';
import { LogIn, LogOut, Settings, Database, Brain, Search, LayoutDashboard, Terminal, ShieldAlert, Trash2, Network, Target, Activity } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

export function Sidebar() {
  const { user, login, logout } = useAuth();
  const pathname = usePathname();
  const { clearPipelineData } = usePipeline();

  const navItems = [
    { name: 'Mission Control', path: '/', icon: LayoutDashboard },
    { name: 'Analytics', path: '/analytics', icon: Activity },
    { name: 'Lyra (N0)', path: '/lyra', icon: Brain },
    { name: 'Triage (N1)', path: '/triage', icon: Terminal },
    { name: 'Notebook (N2)', path: '/notebook', icon: Database },
    { name: 'Inquiry (N3)', path: '/inquiry', icon: Search },
    { name: 'Synthesis (N4)', path: '/synthesis', icon: Brain },
    { name: 'Retention (N5)', path: '/retention', icon: Database },
    { name: 'Simulator (N6)', path: '/simulator', icon: Brain },
    { name: 'QA Auditor', path: '/qa', icon: ShieldAlert },
    { name: 'Knowledge Graph', path: '/knowledge-graph', icon: Network },
    { name: 'Assessment Strategy', path: '/assessment', icon: Target },
  ];

  return (
    <div className="w-64 bg-[#111620] border-r border-[#1f2937] flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b border-[#1f2937]">
        <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent">
          Learning Engine
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-1">v40 Hybrid Architecture</p>
      </div>

      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1 px-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path;
            return (
              <li key={item.path}>
                <Link
                  href={item.path}
                  className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#1e293b] text-blue-400'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-[#1e293b]/50'
                  }`}
                >
                  <Icon size={16} />
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="px-4 mb-4">
        <SomaticGovernor />
      </div>

      <div className="p-4 border-t border-[#1f2937] space-y-4">
        <button
          onClick={() => {
            clearPipelineData();
            alert('Pipeline data cleared.');
          }}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-slate-400 hover:bg-red-900/10 hover:text-red-400 transition-colors"
        >
          <Trash2 size={16} />
          Clear Pipeline
        </button>

        {user ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 overflow-hidden">
              {user.photoURL ? (
                <Image src={user.photoURL} alt="Avatar" width={32} height={32} className="w-8 h-8 rounded-full" referrerPolicy="no-referrer" priority />
              ) : (
                <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center">
                  {user.email?.[0].toUpperCase()}
                </div>
              )}
              <div className="truncate">
                <p className="text-sm font-medium truncate">{user.displayName || 'User'}</p>
                <p className="text-xs text-slate-500 truncate">{user.email}</p>
              </div>
            </div>
            <button onClick={logout} className="p-2 text-slate-400 hover:text-red-400 transition-colors" title="Logout">
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <button
            onClick={login}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-md text-sm font-medium transition-colors"
          >
            <LogIn size={16} />
            Login with Google
          </button>
        )}
      </div>
    </div>
  );
}
