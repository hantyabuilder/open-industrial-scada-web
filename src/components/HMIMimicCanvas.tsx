import React, { useState } from 'react';
import { useSCADA } from '../context/SCADAContext';
import { 
  Activity, Play, Square, Settings, AlertTriangle, CheckCircle, 
  Sliders, Gauge, Thermometer, Droplets, ArrowRight, ShieldAlert 
} from 'lucide-react';

export const HMIMimicCanvas: React.FC = () => {
  const { tags, simulationState, writeTagSetpoint, userRole } = useSCADA();

  const [selectedControlTag, setSelectedControlTag] = useState<any | null>(null);
  const [controlValue, setControlValue] = useState<number>(0);
  const [confirmModalOpen, setConfirmModalOpen] = useState<boolean>(false);

  // Find tags
  const levelTag = tags.find(t => t.tagKey === 'REACTOR_LEVEL') || { engValue: 70, units: '%' };
  const tempTag = tags.find(t => t.tagKey === 'REACTOR_TEMP') || { engValue: 100, units: '°C' };
  const pressTag = tags.find(t => t.tagKey === 'REACTOR_PRESSURE') || { engValue: 15, units: 'Bar' };
  const pumpSpeedTag = tags.find(t => t.tagKey === 'FEED_PUMP_SPEED') || { id: 'tag-4', engValue: 1800, units: 'RPM', isWriteable: true };
  const valveTag = tags.find(t => t.tagKey === 'MAIN_VALVE_POS') || { id: 'tag-5', engValue: 65, units: '%', isWriteable: true };
  const pumpStatusTag = tags.find(t => t.tagKey === 'PUMP_RUN_STATUS') || { engValue: 1 };

  const isRunning = pumpStatusTag.engValue === 1 && simulationState.running;

  const handleOpenControl = (tag: any) => {
    if (userRole === 'AUDITOR') {
      alert('Your role (Auditor) has read-only access. Set-point changes are locked.');
      return;
    }
    setSelectedControlTag(tag);
    setControlValue(tag.engValue);
    setConfirmModalOpen(true);
  };

  const handleExecuteControl = async () => {
    if (!selectedControlTag) return;
    await writeTagSetpoint(selectedControlTag.id, controlValue);
    setConfirmModalOpen(false);
    setSelectedControlTag(null);
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center space-x-2">
            <Activity className="w-6 h-6 text-blue-500" />
            <span>Plant Alpha — Reaction Cell A (HMI Mimic)</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time SVG industrial telemetry mimic screen with two-step safety interlock set-point control.
          </p>
        </div>
        <div className="mt-3 md:mt-0 flex items-center space-x-3">
          <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs">
            <span className="text-slate-400">Simulation Speed:</span>
            <span className="ml-1.5 font-bold text-emerald-400">{simulationState.speedMultiplier}x</span>
          </div>
          <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs flex items-center space-x-1.5">
            <span className={`w-2.5 h-2.5 rounded-full ${isRunning ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></span>
            <span className="font-semibold text-slate-200">{isRunning ? 'PUMP RUNNING' : 'PUMP STOPPED'}</span>
          </div>
        </div>
      </div>

      {/* SVG Mimic Diagram Canvas */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-4 left-4 text-[11px] font-mono text-slate-500 uppercase tracking-widest">
          SVG Mimic ID: P&ID-CELL-01
        </div>

        <svg viewBox="0 0 1000 550" className="w-full h-auto drop-shadow-lg">
          {/* Background grid lines */}
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="1000" height="550" fill="url(#grid)" rx="12" />

          {/* Pipes */}
          <path d="M 150 280 L 320 280 L 320 380 L 450 380" fill="none" stroke="#334155" strokeWidth="8" strokeLinecap="round" />
          <path d="M 570 380 L 700 380 L 700 250 L 850 250" fill="none" stroke="#334155" strokeWidth="8" strokeLinecap="round" />
          <path d="M 510 200 L 510 120 L 750 120 L 750 210" fill="none" stroke="#334155" strokeWidth="6" strokeLinecap="round" />

          {/* Inlet Valve V-101 */}
          <g transform="translate(220, 260)" className="cursor-pointer" onClick={() => handleOpenControl(valveTag)}>
            <polygon points="0,20 40,0 40,40" fill="#475569" stroke="#94a3b8" strokeWidth="2" />
            <polygon points="40,20 80,0 80,40" fill="#475569" stroke="#94a3b8" strokeWidth="2" />
            <circle cx="40" cy="20" r="22" fill="#0f172a" stroke="#38bdf8" strokeWidth="3" />
            <text x="40" y="58" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="bold">V-101 ({valveTag.engValue}%)</text>
          </g>

          {/* Feed Pump P-101 */}
          <g transform="translate(450, 340)" className="cursor-pointer" onClick={() => handleOpenControl(pumpSpeedTag)}>
            <circle cx="40" cy="40" r="35" fill="#0f172a" stroke={isRunning ? '#10b981' : '#64748b'} strokeWidth="4" />
            <path d="M 25 40 L 55 25 L 55 55 Z" fill={isRunning ? '#10b981' : '#64748b'} />
            <text x="40" y="88" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="bold">P-101 (Pump)</text>
            <text x="40" y="104" textAnchor="middle" fill="#10b981" fontSize="11" fontFamily="monospace">{pumpSpeedTag.engValue} RPM</text>
          </g>

          {/* Main Reactor Vessel R-01 */}
          <g transform="translate(570, 160)">
            {/* Tank Body */}
            <rect x="0" y="0" width="160" height="260" rx="15" fill="#1e293b" stroke="#475569" strokeWidth="3" />
            {/* Liquid Fill Level */}
            <rect 
              x="3" 
              y={260 - (254 * (Number(levelTag.engValue) / 100))} 
              width="154" 
              height={254 * (Number(levelTag.engValue) / 100)} 
              rx="12" 
              fill="#0284c7" 
              opacity="0.75" 
            />
            {/* Liquid Bubbles / Shading */}
            <text x="80" y="130" textAnchor="middle" fill="#ffffff" fontSize="18" fontWeight="bold" filter="drop-shadow(0px 2px 4px rgba(0,0,0,0.8))">
              R-01 Reactor
            </text>
            <text x="80" y="155" textAnchor="middle" fill="#bae6fd" fontSize="14" fontFamily="monospace" fontWeight="bold">
              {Number(levelTag.engValue).toFixed(1)}%
            </text>
            {/* Outline border */}
            <rect x="0" y="0" width="160" height="260" rx="15" fill="none" stroke="#38bdf8" strokeWidth="2" opacity="0.6" />
          </g>

          {/* Temperature Indicator TI-01 */}
          <g transform="translate(770, 190)" className="cursor-pointer">
            <rect x="0" y="0" width="110" height="65" rx="8" fill="#0f172a" stroke="#f59e0b" strokeWidth="2" />
            <text x="55" y="22" textAnchor="middle" fill="#f59e0b" fontSize="11" fontWeight="bold">CORE TEMP</text>
            <text x="55" y="48" textAnchor="middle" fill="#ffffff" fontSize="16" fontFamily="monospace" fontWeight="bold">
              {Number(tempTag.engValue).toFixed(1)}°C
            </text>
          </g>

          {/* Pressure Indicator PI-01 */}
          <g transform="translate(770, 280)" className="cursor-pointer">
            <rect x="0" y="0" width="110" height="65" rx="8" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
            <text x="55" y="22" textAnchor="middle" fill="#38bdf8" fontSize="11" fontWeight="bold">VESSEL PRESS</text>
            <text x="55" y="48" textAnchor="middle" fill="#ffffff" fontSize="16" fontFamily="monospace" fontWeight="bold">
              {Number(pressTag.engValue).toFixed(1)} Bar
            </text>
          </g>
        </svg>
      </div>

      {/* Live Telemetry Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-md">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-blue-600/20 text-blue-400 rounded-xl">
              <Droplets className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs text-slate-400 uppercase font-semibold">Reactor Vessel Level</div>
              <div className="text-2xl font-bold text-white mt-0.5">{Number(levelTag.engValue).toFixed(1)} %</div>
            </div>
          </div>
          <button 
            onClick={() => handleOpenControl(valveTag)}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 rounded-lg border border-slate-700 transition-colors"
          >
            Adjust Valve
          </button>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-md">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-amber-600/20 text-amber-400 rounded-xl">
              <Thermometer className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs text-slate-400 uppercase font-semibold">Core Temperature</div>
              <div className="text-2xl font-bold text-white mt-0.5">{Number(tempTag.engValue).toFixed(1)} °C</div>
            </div>
          </div>
          <div className="text-xs text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded border border-amber-500/20 font-mono">
            Trip: 120°C
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-md">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-emerald-600/20 text-emerald-400 rounded-xl">
              <Gauge className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs text-slate-400 uppercase font-semibold">Feed Pump Speed</div>
              <div className="text-2xl font-bold text-white mt-0.5">{pumpSpeedTag.engValue} RPM</div>
            </div>
          </div>
          <button 
            onClick={() => handleOpenControl(pumpSpeedTag)}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 rounded-lg border border-slate-700 transition-colors"
          >
            Set RPM
          </button>
        </div>
      </div>

      {/* Two-Step Interlock Control Modal */}
      {confirmModalOpen && selectedControlTag && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center space-x-3 text-amber-400">
              <ShieldAlert className="w-6 h-6" />
              <h3 className="text-lg font-bold text-white">Safe Set-Point Interlock</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              You are about to issue a write command to industrial tag <span className="font-mono text-blue-400">{selectedControlTag.name}</span> ({selectedControlTag.tagKey}). This action will be logged in the immutable audit trail with your role (<span className="text-emerald-400 font-semibold">{userRole}</span>).
            </p>

            <div className="space-y-2 bg-slate-950 p-4 rounded-xl border border-slate-800">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Current Value:</span>
                <span className="font-mono text-white">{selectedControlTag.engValue} {selectedControlTag.units}</span>
              </div>
              <div className="flex justify-between items-center pt-2">
                <span className="text-xs text-slate-300 font-medium">New Set-Point:</span>
                <input
                  type="number"
                  value={controlValue}
                  onChange={(e) => setControlValue(Number(e.target.value))}
                  className="bg-slate-900 border border-slate-700 text-white px-3 py-1.5 rounded-lg font-mono text-sm w-32 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={() => setConfirmModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteControl}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg shadow-blue-600/30 transition-all"
              >
                Confirm & Write PLC
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
