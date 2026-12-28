import React from 'react';
import { SCADAProvider, useSCADA } from './context/SCADAContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { HMIMimicCanvas } from './components/HMIMimicCanvas';
import { DeviceRegistry } from './components/DeviceRegistry';
import { TagDatabase } from './components/TagDatabase';
import { AlarmConsole } from './components/AlarmConsole';
import { HistorianTrends } from './components/HistorianTrends';
import { AuditLogViewer } from './components/AuditLogViewer';
import { ReportsExport } from './components/ReportsExport';
import { PublicMimicView } from './components/PublicMimicView';
import { DocsView } from './components/DocsView';

const SCADAContent: React.FC = () => {
  const { activeTab, publicMode } = useSCADA();

  if (publicMode) {
    return <PublicMimicView />;
  }

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'mimic': return <HMIMimicCanvas />;
      case 'devices': return <DeviceRegistry />;
      case 'tags': return <TagDatabase />;
      case 'alarms': return <AlarmConsole />;
      case 'historian': return <HistorianTrends />;
      case 'audit': return <AuditLogViewer />;
      case 'reports': return <ReportsExport />;
      case 'public': return <PublicMimicView />;
      case 'docs': return <DocsView />;
      default: return <HMIMimicCanvas />;
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-53px)] bg-slate-950 text-slate-100">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        {renderActiveTab()}
      </main>
    </div>
  );
};

export default function App() {
  return (
    <SCADAProvider>
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
        <Navbar />
        <SCADAContent />
      </div>
    </SCADAProvider>
  );
}
