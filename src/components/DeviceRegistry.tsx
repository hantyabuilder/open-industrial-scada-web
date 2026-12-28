import React, { useState } from 'react';
import { useSCADA } from '../context/SCADAContext';
import { Server, Plus, CheckCircle2, AlertTriangle, RefreshCw, Radio } from 'lucide-react';
import { ProtocolType } from '../types/scada';

export const DeviceRegistry: React.FC = () => {
  const { devices, createDevice, userRole } = useSCADA();

  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [protocol, setProtocol] = useState<ProtocolType>('MODBUS_TCP');
  const [ipAddress, setIpAddress] = useState('192.168.10.100');
  const [port, setPort] = useState(502);
  const [pollingIntervalMs, setPollingIntervalMs] = useState(500);
  const [site, setSite] = useState('Plant Alpha');
  const [line, setLine] = useState('Line 3');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (userRole === 'AUDITOR' || userRole === 'CONTROL_OPERATOR') {
      alert('Insufficient permissions to add PLC devices. Required: Automation Engineer or Admin.');
      return;
    }
    await createDevice({ name, protocol, ipAddress, port, pollingIntervalMs, site, line });
    setShowAddModal(false);
    setName('');
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center space-x-2">
            <Server className="w-6 h-6 text-blue-500" />
            <span>PLC / RTU Device & Protocol Gateway Registry</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Configure industrial field controllers via Modbus TCP, OPC-UA, MQTT Sparkplug B, and HTTP webhooks.
          </p>
        </div>
        <div className="mt-3 md:mt-0">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold shadow-lg shadow-blue-600/30 flex items-center space-x-2 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add PLC Gateway</span>
          </button>
        </div>
      </div>

      {/* Devices Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {devices.map((device) => {
          const isOnline = device.status === 'ONLINE';
          return (
            <div key={device.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-md flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <Radio className={`w-5 h-5 ${isOnline ? 'text-emerald-400' : 'text-rose-400'}`} />
                    <span className="font-bold text-white text-sm">{device.name}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                    isOnline ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                  }`}>
                    {device.status}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs font-mono text-slate-400 bg-slate-950 p-3 rounded-lg border border-slate-800/80">
                  <div className="flex justify-between">
                    <span>Protocol:</span>
                    <span className="text-blue-400 font-semibold">{device.protocol}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Endpoint:</span>
                    <span className="text-slate-200">{device.ipAddress}:{device.port}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Polling Rate:</span>
                    <span className="text-slate-200">{device.pollingIntervalMs} ms</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Location:</span>
                    <span className="text-slate-200">{device.site} / {device.line}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px] text-slate-400">
                <span>Last Heartbeat:</span>
                <span className="font-mono">{device.lastHeartbeat.substring(11, 19)} UTC</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Device Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-white">Register New PLC Gateway</h3>
            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Device Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. PLC-COMPRESSOR-05"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Protocol Driver</label>
                <select
                  value={protocol}
                  onChange={(e) => setProtocol(e.target.value as ProtocolType)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="MODBUS_TCP">Modbus TCP</option>
                  <option value="OPC_UA">OPC-UA Server</option>
                  <option value="MQTT_SPARKPLUG_B">MQTT Sparkplug B</option>
                  <option value="HTTP_WEBHOOK">HTTP Webhook Gateway</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">IP Address</label>
                  <input
                    type="text"
                    required
                    value={ipAddress}
                    onChange={(e) => setIpAddress(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Port</label>
                  <input
                    type="number"
                    required
                    value={port}
                    onChange={(e) => setPort(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Site</label>
                  <input
                    type="text"
                    value={site}
                    onChange={(e) => setSite(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Line / Cell</label>
                  <input
                    type="text"
                    value={line}
                    onChange={(e) => setLine(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/30"
                >
                  Register Gateway
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
