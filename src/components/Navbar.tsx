import React, { useState, useEffect } from 'react';
import { useSCADA } from '../context/SCADAContext';
import { 
  Activity, Bell, Shield, Globe, RefreshCw, Server, 
  Terminal, UserCheck, AlertTriangle, CheckCircle2, Play, Pause 
} from 'lucide-react';
import { UserRole } from '../types/scada';

export const Navbar: React.FC = () => {
  const { 
    alarms, simulationState, controlSimulator, userRole, setUserRole, 
    userEmail, setUserEmail, publicMode, setPublicMode, seedDatabase 
  } = useSCADA();

  const [timeStr, setTimeStr] = useState<string>('');

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeStr(new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC');
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const unackAlarmsCount = alarms.filter(a => a.status === 'ACTIVE_UNACK').length;
  const latestAlarm = alarms.find(a => a.status === 'ACTIVE_UNACK');

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const role = e.target.value as UserRole;
    setUserRole(role);
    if (role === 'ADMIN') setUserEmail('admin@scada.local');
    if (role === 'CONTROL_OPERATOR') setUserEmail('operator@scada.local');
    if (role === 'AUTOMATION_ENGINEER') setUserEmail('engineer@scada.local');
    if (role === 'AUDITOR') setUserEmail('auditor@scada.local');
  };

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-slate-100 px-4 py-2.5 flex items-center justify-between sticky top-0 z-50 shadow-md">
      {/* Brand & Status */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 bg-blue-600 rounded-lg shadow-inner flex items-center justify-center">
            <Activity className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <div className="font-bold text-sm tracking-wide text-white flex items-center space-x-1.5">
              <span>Open Industrial SCADA</span>
              <span className="text-[10px] bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/30">v1.0</span>
            </div>
            <div className="text-[11px] text-slate-400 font-mono">Plant Alpha - Reaction Cell A</div>
          </div>
        </div>

        {/* Alarm Banner Ticker */}
        <div className="hidden lg:flex items-center bg-slate-800/80 border border-slate-700/60 rounded px-3 py-1 text-xs max-w-md truncate">
          {unackAlarmsCount > 0 ? (
            <div className="flex items-center space-x-2 text-amber-400 animate-pulse">
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="font-semibold truncate">{latestAlarm ? latestAlarm.message : `${unackAlarmsCount} active unacknowledged alarm(s)`}</span>
            </div>
          ) : (
            <div className="flex items-center space-x-2 text-emerald-400">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>All SCADA security & safety interlocks normal</span>
            </div>
          )}
        </div>
      </div>

      {/* Simulator Control & Clock & RBAC */}
      <div className="flex items-center space-x-3 text-xs">
        {/* Simulator Toggle */}
        <div className="hidden sm:flex items-center bg-slate-800 border border-slate-700 rounded px-2 py-1 space-x-2">
          <span className="text-slate-400">PLC Sim:</span>
          <button
            onClick={() => controlSimulator({ running: !simulationState.running })}
            className={`px-2 py-0.5 rounded font-medium flex items-center space-x-1 ${
              simulationState.running ? 'bg-emerald-600/30 text-emerald-400 border border-emerald-500/40' : 'bg-rose-600/30 text-rose-400 border border-rose-500/40'
            }`}
          >
            {simulationState.running ? <Play className="w-3 h-3 fill-current" /> : <Pause className="w-3 h-3 fill-current" />}
            <span>{simulationState.running ? 'Running' : 'Paused'}</span>
          </button>
        </div>

        {/* Public Mode Toggle */}
        <button
          onClick={() => setPublicMode(!publicMode)}
          className={`px-2.5 py-1 rounded border flex items-center space-x-1 font-medium transition-colors ${
            publicMode ? 'bg-purple-600/30 border-purple-500/60 text-purple-300' : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
          }`}
          title="Toggle Public Read-Only TV Screen View"
        >
          <Globe className="w-3.5 h-3.5" />
          <span className="hidden md:inline">{publicMode ? 'Public TV Mode' : 'Operator Mode'}</span>
        </button>

        {/* RBAC Selector */}
        <div className="flex items-center bg-slate-800 border border-slate-700 rounded px-2 py-1 space-x-1.5">
          <Shield className="w-3.5 h-3.5 text-blue-400" />
          <select
            value={userRole}
            onChange={handleRoleChange}
            className="bg-transparent text-slate-200 focus:outline-none font-medium cursor-pointer"
          >
            <option value="ADMIN" className="bg-slate-900 text-slate-200">Admin (Full Control)</option>
            <option value="CONTROL_OPERATOR" className="bg-slate-900 text-slate-200">Operator (HMI & Alarms)</option>
            <option value="AUTOMATION_ENGINEER" className="bg-slate-900 text-slate-200">Engineer (PLC & Tags)</option>
            <option value="AUDITOR" className="bg-slate-900 text-slate-200">Auditor (Read-Only)</option>
          </select>
        </div>

        {/* Seed Database */}
        <button
          onClick={seedDatabase}
          className="p-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded text-slate-300 transition-colors"
          title="Re-seed Demo Database"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>

        {/* UTC Clock */}
        <div className="hidden xl:block font-mono text-[11px] text-slate-400 bg-slate-950 px-2 py-1 rounded border border-slate-800">
          {timeStr}
        </div>
      </div>
    </header>
  );
};
