import React, { useState } from 'react';
import { useSCADA } from '../context/SCADAContext';
import { Bell, AlertTriangle, CheckCircle, ShieldAlert, Filter } from 'lucide-react';
import { AlarmPriority, AlarmStatus } from '../types/scada';

export const AlarmConsole: React.FC = () => {
  const { alarms, acknowledgeAlarm, clearAlarm } = useSCADA();
  const [filterPriority, setFilterPriority] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  const filteredAlarms = alarms.filter(a => {
    if (filterPriority !== 'ALL' && a.priority !== filterPriority) return false;
    if (filterStatus !== 'ALL' && a.status !== filterStatus) return false;
    return true;
  });

  const unackCount = alarms.filter(a => a.status === 'ACTIVE_UNACK').length;

  const getPriorityBadge = (priority: AlarmPriority) => {
    switch (priority) {
      case 'HI_HI': return <span className="px-2 py-0.5 rounded bg-rose-600/30 text-rose-400 border border-rose-500/50 font-bold text-[10px]">HI-HI</span>;
      case 'HI': return <span className="px-2 py-0.5 rounded bg-amber-600/30 text-amber-400 border border-amber-500/50 font-bold text-[10px]">HI</span>;
      case 'LO': return <span className="px-2 py-0.5 rounded bg-blue-600/30 text-blue-400 border border-blue-500/50 font-bold text-[10px]">LO</span>;
      case 'LO_LO': return <span className="px-2 py-0.5 rounded bg-indigo-600/30 text-indigo-400 border border-indigo-500/50 font-bold text-[10px]">LO-LO</span>;
      default: return <span className="px-2 py-0.5 rounded bg-slate-700 text-slate-300 font-bold text-[10px]">FAULT</span>;
    }
  };

  const getStatusBadge = (status: AlarmStatus) => {
    switch (status) {
      case 'ACTIVE_UNACK': return <span className="px-2 py-0.5 rounded bg-rose-500 text-slate-950 font-bold text-[10px] animate-pulse">ACTIVE UNACK</span>;
      case 'ACTIVE_ACK': return <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/40 font-semibold text-[10px]">ACKNOWLEDGED</span>;
      case 'CLEARED': return <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-semibold text-[10px]">CLEARED</span>;
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center space-x-2">
            <Bell className="w-6 h-6 text-amber-500" />
            <span>ISA-18.2 Alarm Management & Acknowledgment Console</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time industrial alarm annunciation, priority filtering, deadband hysteresis, and operator acknowledgment audit trail.
          </p>
        </div>
        <div className="mt-3 md:mt-0 flex items-center space-x-3">
          <div className="bg-rose-600/20 border border-rose-500/40 rounded-lg px-3 py-1.5 text-xs text-rose-400 font-semibold flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 animate-bounce" />
            <span>{unackCount} Unacknowledged Alarms</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 bg-slate-900 border border-slate-800 p-4 rounded-xl text-xs">
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-slate-300 font-medium">Filter Priority:</span>
          <select 
            value={filterPriority} 
            onChange={(e) => setFilterPriority(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-blue-500 font-medium"
          >
            <option value="ALL">All Priorities</option>
            <option value="HI_HI">HI-HI Critical</option>
            <option value="HI">HI Warning</option>
            <option value="LO">LO Warning</option>
            <option value="LO_LO">LO-LO Critical</option>
          </select>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-slate-300 font-medium">Status:</span>
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-blue-500 font-medium"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE_UNACK">Active Unacknowledged</option>
            <option value="ACTIVE_ACK">Acknowledged</option>
            <option value="CLEARED">Cleared</option>
          </select>
        </div>
      </div>

      {/* Alarms Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300 font-mono">
            <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800">
              <tr>
                <th className="px-4 py-3">Timestamp (UTC)</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Tag / Message</th>
                <th className="px-4 py-3">Trigger Val</th>
                <th className="px-4 py-3">Acknowledged By</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredAlarms.map((alarm) => (
                <tr key={alarm.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-4 py-3 text-slate-400">{alarm.timestamp.replace('T', ' ').substring(0, 19)}</td>
                  <td className="px-4 py-3">{getPriorityBadge(alarm.priority)}</td>
                  <td className="px-4 py-3">{getStatusBadge(alarm.status)}</td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-white font-sans">{alarm.message}</div>
                    <div className="text-[11px] text-slate-400">{alarm.tagName} (Threshold: {alarm.threshold})</div>
                  </td>
                  <td className="px-4 py-3 font-bold text-amber-400">{alarm.currentVal}</td>
                  <td className="px-4 py-3 text-slate-400">{alarm.acknowledgedBy || '—'}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    {alarm.status === 'ACTIVE_UNACK' && (
                      <button
                        onClick={() => acknowledgeAlarm(alarm.id)}
                        className="px-3 py-1 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold rounded shadow transition-colors"
                      >
                        Acknowledge
                      </button>
                    )}
                    {alarm.status !== 'CLEARED' && (
                      <button
                        onClick={() => clearAlarm(alarm.id)}
                        className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded border border-slate-700 transition-colors"
                      >
                        Clear
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
