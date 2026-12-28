import React from 'react';
import { useSCADA } from '../context/SCADAContext';
import { FileText, Printer, Download, CheckCircle, ShieldCheck } from 'lucide-react';

export const ReportsExport: React.FC = () => {
  const { devices, tags, alarms, auditLogs } = useSCADA();

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg print:hidden">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center space-x-2">
            <FileText className="w-6 h-6 text-blue-500" />
            <span>Shift SCADA Operations & Alarm Audit Report</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Generate printable or PDF shift operations summaries, telemetry status, and alarm history.
          </p>
        </div>
        <div className="mt-3 md:mt-0 flex items-center space-x-3">
          <button
            onClick={handlePrintReport}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold shadow-lg shadow-blue-600/30 flex items-center space-x-2 transition-all"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save PDF Report</span>
          </button>
        </div>
      </div>

      {/* Printable Report Document */}
      <div className="bg-white text-slate-900 rounded-2xl p-8 shadow-2xl space-y-8 font-sans print:shadow-none print:p-0">
        {/* Report Header */}
        <div className="border-b border-slate-300 pb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-wide">Plant Alpha — Shift Operations Report</h2>
            <div className="text-xs text-slate-600 mt-1 font-mono">Open Industrial SCADA v1.0 • Generated: {newUTCString()}</div>
          </div>
          <div className="text-right">
            <div className="text-xs font-bold bg-slate-100 border border-slate-300 px-3 py-1 rounded">Shift: C (Night)</div>
            <div className="text-[11px] text-slate-500 mt-1">Lead Operator: operator@scada.local</div>
          </div>
        </div>

        {/* Executive Summary */}
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500 font-semibold uppercase">PLC Gateways Online</div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{devices.filter(d => d.status === 'ONLINE').length} / {devices.length}</div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500 font-semibold uppercase">Total Industrial Tags</div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{tags.length}</div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500 font-semibold uppercase">Active Alarms</div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{alarms.filter(a => a.status !== 'CLEARED').length}</div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500 font-semibold uppercase">Audit Actions Logged</div>
            <div className="text-2xl font-bold text-indigo-600 mt-1">{auditLogs.length}</div>
          </div>
        </div>

        {/* Section: Critical Tag Readings */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">1. Core Telemetry Status</h3>
          <table className="w-full text-left text-xs border border-slate-300 rounded-lg overflow-hidden">
            <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300">
              <tr>
                <th className="p-3">Tag Key</th>
                <th className="p-3">Description</th>
                <th className="p-3">Register</th>
                <th className="p-3">Engineering Value</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-mono">
              {tags.slice(0, 8).map(t => (
                <tr key={t.id}>
                  <td className="p-3 font-bold text-blue-700">{t.tagKey}</td>
                  <td className="p-3 font-sans text-slate-800">{t.name}</td>
                  <td className="p-3 text-slate-600">{t.registerAddress}</td>
                  <td className="p-3 font-bold text-slate-900">{t.engValue} {t.units}</td>
                  <td className="p-3 text-emerald-600 font-sans font-semibold">NORMAL</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Section: ISA-18.2 Alarms Summary */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">2. ISA-18.2 Alarm Summary</h3>
          <table className="w-full text-left text-xs border border-slate-300 rounded-lg overflow-hidden">
            <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300">
              <tr>
                <th className="p-3">Timestamp</th>
                <th className="p-3">Priority</th>
                <th className="p-3">Alarm Message</th>
                <th className="p-3">Status</th>
                <th className="p-3">Acknowledged By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-mono">
              {alarms.map(a => (
                <tr key={a.id}>
                  <td className="p-3 text-slate-600">{a.timestamp.replace('T', ' ').substring(0, 19)}</td>
                  <td className="p-3 font-bold text-amber-700">{a.priority}</td>
                  <td className="p-3 font-sans text-slate-800">{a.message}</td>
                  <td className="p-3 font-bold text-slate-700">{a.status}</td>
                  <td className="p-3 text-slate-600">{a.acknowledgedBy || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Sign-off */}
        <div className="pt-8 border-t border-slate-300 flex justify-between text-xs text-slate-600">
          <div>Plant Operations Supervisor Sign-off: ___________________________</div>
          <div>Shift Lead Sign-off: ___________________________</div>
        </div>
      </div>
    </div>
  );
};

function newUTCString() {
  return new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
}
