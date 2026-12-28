import React, { useState } from 'react';
import { useSCADA } from '../context/SCADAContext';
import { Database, Plus, Search, Sliders, Lock, Unlock } from 'lucide-react';
import { TagType } from '../types/scada';

export const TagDatabase: React.FC = () => {
  const { tags, devices, createTag, userRole } = useSCADA();

  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // New tag form state
  const [deviceId, setDeviceId] = useState(devices[0]?.id || '');
  const [tagKey, setTagKey] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState<TagType>('ANALOG_INPUT');
  const [registerAddress, setRegisterAddress] = useState('40050');
  const [rawMin, setRawMin] = useState(0);
  const [rawMax, setRawMax] = useState(4095);
  const [engMin, setEngMin] = useState(0);
  const [engMax, setEngMax] = useState(100);
  const [units, setUnits] = useState('Bar');
  const [isWriteable, setIsWriteable] = useState(false);

  const filteredTags = tags.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.tagKey.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.registerAddress.includes(searchTerm)
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (userRole === 'AUDITOR' || userRole === 'CONTROL_OPERATOR') {
      alert('Insufficient permissions. Tag creation requires Automation Engineer or Admin role.');
      return;
    }
    await createTag({
      deviceId,
      tagKey,
      name,
      type,
      registerAddress,
      rawMin,
      rawMax,
      engMin,
      engMax,
      units,
      isWriteable
    });
    setShowAddModal(false);
    setTagKey('');
    setName('');
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center space-x-2">
            <Database className="w-6 h-6 text-blue-500" />
            <span>Industrial Tag Database & Scaling Engine</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Configure I/O tag register mappings, linear raw-to-engineering unit conversion (`decimal.js`), and deadband filtering.
          </p>
        </div>
        <div className="mt-3 md:mt-0 flex items-center space-x-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search tags..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500 w-56"
            />
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold shadow-lg shadow-blue-600/30 flex items-center space-x-2 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Tag</span>
          </button>
        </div>
      </div>

      {/* Tags Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800">
              <tr>
                <th className="px-4 py-3">Tag Key & Name</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Register</th>
                <th className="px-4 py-3">Raw Range</th>
                <th className="px-4 py-3">Engineering Scale</th>
                <th className="px-4 py-3">Live Value</th>
                <th className="px-4 py-3 text-right">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {filteredTags.map((tag) => {
                const device = devices.find(d => d.id === tag.deviceId);
                return (
                  <tr key={tag.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-bold text-white font-sans">{tag.name}</div>
                      <div className="text-[11px] text-blue-400">{tag.tagKey} <span className="text-slate-500">({device?.name})</span></div>
                    </td>
                    <td className="px-4 py-3 font-sans">
                      <span className="px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-[11px] font-semibold text-slate-300">
                        {tag.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-400">{tag.registerAddress}</td>
                    <td className="px-4 py-3 text-slate-400">
                      [{tag.rawMin} - {tag.rawMax}] <span className="text-emerald-400">{tag.rawValue} raw</span>
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      [{tag.engMin} - {tag.engMax}] <span className="text-blue-400">{tag.units}</span>
                    </td>
                    <td className="px-4 py-3 text-white font-bold text-sm">
                      {tag.engValue} <span className="text-xs font-normal text-slate-400">{tag.units}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {tag.isWriteable ? (
                        <span className="inline-flex items-center space-x-1 text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 text-[10px]">
                          <Unlock className="w-3 h-3" />
                          <span>R/W</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700 text-[10px]">
                          <Lock className="w-3 h-3" />
                          <span>R/O</span>
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Tag Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-white">Configure New Industrial Tag</h3>
            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">PLC Gateway Device</label>
                  <select
                    value={deviceId}
                    onChange={(e) => setDeviceId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500 font-sans"
                  >
                    {devices.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Tag Key Identifier</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. TANK_TEMP_02"
                    value={tagKey}
                    onChange={(e) => setTagKey(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Tag Descriptive Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tank B Output Temperature"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-sans focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Tag Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as TagType)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-sans focus:outline-none focus:border-blue-500"
                  >
                    <option value="ANALOG_INPUT">Analog Input</option>
                    <option value="ANALOG_OUTPUT">Analog Output</option>
                    <option value="DIGITAL_INPUT">Digital Input</option>
                    <option value="DIGITAL_OUTPUT">Digital Output</option>
                    <option value="INTEGER_COUNTER">Integer Counter</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Register Address</label>
                  <input
                    type="text"
                    required
                    value={registerAddress}
                    onChange={(e) => setRegisterAddress(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Raw Min</label>
                  <input type="number" value={rawMin} onChange={e => setRawMin(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-white font-mono" />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Raw Max</label>
                  <input type="number" value={rawMax} onChange={e => setRawMax(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-white font-mono" />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Eng Min</label>
                  <input type="number" value={engMin} onChange={e => setEngMin(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-white font-mono" />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Eng Max</label>
                  <input type="number" value={engMax} onChange={e => setEngMax(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-white font-mono" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Engineering Units</label>
                  <input type="text" value={units} onChange={e => setUnits(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white" />
                </div>
                <div className="flex items-center space-x-2 pt-6">
                  <input type="checkbox" id="rw" checked={isWriteable} onChange={e => setIsWriteable(e.target.checked)} className="rounded bg-slate-950 border-slate-800 text-blue-600" />
                  <label htmlFor="rw" className="text-slate-300 font-medium">Allow Operator Set-Point Write</label>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-3">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/30">Save Tag</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
