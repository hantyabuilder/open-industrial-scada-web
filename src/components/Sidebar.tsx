import React from 'react';
import { useSCADA } from '../context/SCADAContext';
import { 
  LayoutDashboard, Server, Database, Bell, TrendingUp, 
  FileText, ShieldCheck, Globe, BookOpen, Cpu 
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, alarms, publicMode } = useSCADA();

  const unackCount = alarms.filter(a => a.status === 'ACTIVE_UNACK').length;

  const navItems = [
    { id: 'mimic', label: 'HMI Mimic Canvas', icon: LayoutDashboard },
    { id: 'devices', label: 'PLC / RTU Gateways', icon: Server },
    { id: 'tags', label: 'Tag Database & Scaling', icon: Database },
    { id: 'alarms', label: 'ISA-18.2 Alarms', icon: Bell, badge: unackCount > 0 ? unackCount : undefined },
    { id: 'historian', label: 'Historian Trends', icon: TrendingUp },
    { id: 'audit', label: 'Audit Trail', icon: ShieldCheck },
    { id: 'reports', label: 'Shift Reports & Export', icon: FileText },
    { id: 'public', label: 'Public TV Mimic', icon: Globe },
    { id: 'docs', label: 'Architecture & Docs', icon: BookOpen },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0 min-h-[calc(100vh-53px)] select-none">
      <div className="p-3">
        <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-3 mb-2">
          SCADA Workbenches
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' 
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span className="bg-amber-500 text-slate-950 font-bold px-1.5 py-0.5 rounded-full text-[10px] animate-bounce">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Facility Status Card */}
      <div className="mt-auto p-4 m-3 bg-slate-950/80 rounded-xl border border-slate-800/80 text-xs">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="font-medium text-slate-300">SCADA Core</span>
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
        </div>
        <div className="space-y-1 text-[11px] text-slate-400 font-mono">
          <div className="flex justify-between">
            <span>Fastify/Express:</span>
            <span className="text-emerald-400">ONLINE</span>
          </div>
          <div className="flex justify-between">
            <span>PostgreSQL 16:</span>
            <span className="text-emerald-400">CONNECTED</span>
          </div>
          <div className="flex justify-between">
            <span>Modbus Engine:</span>
            <span className="text-emerald-400">ACTIVE</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
