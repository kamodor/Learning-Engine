'use client';

import { useAuth } from './auth-provider';
import { usePipeline } from './pipeline-provider';
import { SomaticGovernor } from './somatic-governor';
import { LogIn, LogOut, Database, Brain, Search, LayoutDashboard, Terminal, ShieldAlert, Trash2, Network, Target, Activity, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

export function Sidebar() {
  const { user, login, logout } = useAuth();
  const pathname = usePathname();
  const { clearPipelineData, completedNodes, zenMode, operationalRegister, setOperationalRegister } = usePipeline();

  if (zenMode) return null;

  const navItems = [
    { name: 'Mission Control', path: '/', icon: LayoutDashboard, nodeId: null },
    { name: 'Analytics', path: '/analytics', icon: Activity, nodeId: null },
    { name: 'Lyra (N0)', path: '/lyra', icon: Brain, nodeId: 'N0' },
    { name: 'Triage (N1)', path: '/triage', icon: Terminal, nodeId: 'N1' },
    { name: 'Notebook (N2)', path: '/notebook', icon: Database, nodeId: 'N2' },
    { name: 'Inquiry (N3)', path: '/inquiry', icon: Search, nodeId: 'N3' },
    { name: 'Synthesis (N4)', path: '/synthesis', icon: Brain, nodeId: 'N4' },
    { name: 'Retention (N5)', path: '/retention', icon: Database, nodeId: 'N5' },
    { name: 'Simulator (N6)', path: '/simulator', icon: Brain, nodeId: 'N6' },
    { name: 'QA Auditor', path: '/qa', icon: ShieldAlert, nodeId: null },
    { name: 'Knowledge Graph', path: '/knowledge-graph', icon: Network, nodeId: null },
    { name: 'Assessment Strategy', path: '/assessment', icon: Target, nodeId: null },
    { name: 'Analogical Lab', path: '/analogical-lab', icon: Target, nodeId: null },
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
            const isCompleted = item.nodeId ? completedNodes.includes(item.nodeId) : false;
            return (
              <li key={item.path}>
                <Link
                  href={item.path}
                  className={`flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#1e293b] text-blue-400'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-[#1e293b]/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={16} />
                    {item.name}
                  </div>
                  {isCompleted && <CheckCircle2 size={14} className="text-emerald-400 opacity-80" />}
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

        <div className="flex bg-[#0a0d12] rounded-lg p-1 border border-[#1f2937]">
           <button 
             onClick={() => setOperationalRegister('SLI-Si')}
             className={`flex-1 py-1.5 rounded-md text-[10px] font-bold uppercase transition-all ${operationalRegister === 'SLI-Si' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' : 'text-slate-500 hover:text-slate-300'}`}
           >
             SLI-Si (Textured)
           </button>
           <button 
             onClick={() => setOperationalRegister('SLI-Te')}
             className={`flex-1 py-1.5 rounded-md text-[10px] font-bold uppercase transition-all ${operationalRegister === 'SLI-Te' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' : 'text-slate-500 hover:text-slate-300'}`}
           >
             SLI-Te (Functional)
           </button>
        </div>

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
