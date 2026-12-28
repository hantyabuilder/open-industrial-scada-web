import React from 'react';
import { useSCADA } from '../context/SCADAContext';
import { Globe, Activity, ShieldCheck, Thermometer, Droplets, Gauge } from 'lucide-react';

export const PublicMimicView: React.FC = () => {
  const { tags, devices, alarms, setPublicMode } = useSCADA();

  const levelTag = tags.find(t => t.tagKey === 'REACTOR_LEVEL') || { engValue: 70, units: '%' };
  const tempTag = tags.find(t => t.tagKey === 'REACTOR_TEMP') || { engValue: 100, units: '°C' };
  const pressTag = tags.find(t => t.tagKey === 'REACTOR_PRESSURE') || { engValue: 15, units: 'Bar' };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto bg-slate-950 min-h-[calc(100vh-53px)] text-slate-100">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-purple-600 rounded-xl text-white">
            <Globe className="w-6 h-6 animate-spin" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white tracking-wide">Plant Alpha — Management TV Status Mimic</h1>
            <p className="text-xs text-slate-400 font-mono">Route: /mimic/plant-alpha • Read-Only Telemetry Stream</p>
          </div>
        </div>
        <button
          onClick={() => setPublicMode(false)}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 rounded-lg border border-slate-700 transition-colors"
        >
          Exit TV Mode
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl flex items-center space-x-4">
          <div className="p-4 bg-blue-600/20 text-blue-400 rounded-2xl">
            <Droplets className="w-8 h-8" />
          </div>
          <div>
            <div className="text-xs uppercase text-slate-400 font-bold">Reactor Vessel Level</div>
            <div className="text-4xl font-black text-white mt-1">{Number(levelTag.engValue).toFixed(1)} <span className="text-lg text-slate-400">%</span></div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl flex items-center space-x-4">
          <div className="p-4 bg-amber-600/20 text-amber-400 rounded-2xl">
            <Thermometer className="w-8 h-8" />
          </div>
          <div>
            <div className="text-xs uppercase text-slate-400 font-bold">Core Temperature</div>
            <div className="text-4xl font-black text-white mt-1">{Number(tempTag.engValue).toFixed(1)} <span className="text-lg text-slate-400">°C</span></div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl flex items-center space-x-4">
          <div className="p-4 bg-emerald-600/20 text-emerald-400 rounded-2xl">
            <Gauge className="w-8 h-8" />
          </div>
          <div>
            <div className="text-xs uppercase text-slate-400 font-bold">Vessel Pressure</div>
            <div className="text-4xl font-black text-white mt-1">{Number(pressTag.engValue).toFixed(1)} <span className="text-lg text-slate-400">Bar</span></div>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">PLC Gateway Health Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {devices.map(d => (
            <div key={d.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold text-white text-xs">{d.name}</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>
              <div className="text-[11px] text-slate-400 font-mono">{d.protocol} • {d.ipAddress}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
