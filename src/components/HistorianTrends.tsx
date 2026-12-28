import React, { useState } from 'react';
import { useSCADA } from '../context/SCADAContext';
import { TrendingUp, Calendar, Filter, Download } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';

export const HistorianTrends: React.FC = () => {
  const { historian, tags } = useSCADA();
  const [selectedTagId, setSelectedTagId] = useState<string>(tags[0]?.id || 'tag-1');

  const selectedTag = tags.find(t => t.id === selectedTagId) || tags[0];

  const chartData = historian
    .filter(h => h.tagId === selectedTagId)
    .map(h => ({
      time: h.timestamp.replace('T', ' ').substring(11, 19),
      engValue: h.engValue,
      rawValue: h.rawValue
    }));

  const handleExportCSV = () => {
    const csvHeader = "Timestamp,TagKey,TagName,EngineeringValue,RawValue\n";
    const csvRows = historian
      .filter(h => h.tagId === selectedTagId)
      .map(h => `${h.timestamp},${selectedTag?.tagKey},"${selectedTag?.name}",${h.engValue},${h.rawValue}`)
      .join("\n");
    
    const blob = new Blob([csvHeader + csvRows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `historian-${selectedTag?.tagKey || 'tag'}-${Date.now()}.csv`;
    a.click();
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center space-x-2">
            <TrendingUp className="w-6 h-6 text-blue-500" />
            <span>High-Resolution Tag Historian & Trends</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Time-series historian storing tag changes with instant Recharts trend-line analysis and CSV export.
          </p>
        </div>
        <div className="mt-3 md:mt-0 flex items-center space-x-3">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold flex items-center space-x-2 transition-colors shadow"
          >
            <Download className="w-4 h-4 text-blue-400" />
            <span>Export CSV Historian</span>
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center space-x-3">
          <span className="text-slate-300 font-medium">Select Tag Trend:</span>
          <select
            value={selectedTagId}
            onChange={(e) => setSelectedTagId(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-medium focus:outline-none focus:border-blue-500 w-64"
          >
            {tags.map(t => (
              <option key={t.id} value={t.id}>{t.name} ({t.tagKey}) — {t.units}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center space-x-4 text-slate-400 font-mono">
          <div>Current: <span className="text-emerald-400 font-bold">{selectedTag?.engValue} {selectedTag?.units}</span></div>
          <div>Samples: <span className="text-white font-bold">{chartData.length}</span></div>
        </div>
      </div>

      {/* Recharts Trend Chart */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
        <div className="text-xs font-bold text-slate-400 mb-4 uppercase tracking-wider">
          Time-Series Historian: {selectedTag?.name} ({selectedTag?.units})
        </div>

        <div className="h-96 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} domain={['auto', 'auto']} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.5rem', color: '#fff', fontSize: '12px' }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="engValue" 
                name={`${selectedTag?.name} (${selectedTag?.units})`} 
                stroke="#38bdf8" 
                strokeWidth={2} 
                dot={false} 
                activeDot={{ r: 6 }} 
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
