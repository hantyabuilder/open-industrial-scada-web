import React, { createContext, useContext, useEffect, useState } from 'react';
import { Device, Tag, Alarm, HistorianPoint, AuditLog, SimulationState, UserRole } from '../types/scada';

interface SCADAContextType {
  devices: Device[];
  tags: Tag[];
  alarms: Alarm[];
  historian: HistorianPoint[];
  auditLogs: AuditLog[];
  simulationState: SimulationState;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  userEmail: string;
  setUserEmail: (email: string) => void;
  publicMode: boolean;
  setPublicMode: (pub: boolean) => void;
  writeTagSetpoint: (tagId: string, value: number) => Promise<void>;
  acknowledgeAlarm: (alarmId: string) => Promise<void>;
  clearAlarm: (alarmId: string) => Promise<void>;
  controlSimulator: (payload: Partial<SimulationState>) => Promise<void>;
  createDevice: (data: Partial<Device>) => Promise<void>;
  createTag: (data: Partial<Tag>) => Promise<void>;
  seedDatabase: () => Promise<void>;
  refreshData: () => Promise<void>;
}

const SCADAContext = createContext<SCADAContextType | undefined>(undefined);

export const SCADAProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [historian, setHistorian] = useState<HistorianPoint[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [simulationState, setSimulationState] = useState<SimulationState>({
    running: true,
    speedMultiplier: 1,
    tankLevelPercent: 70,
    feedPumpSpeedRPM: 1800,
    mainValveOpenPercent: 65,
    pressureBar: 15,
    temperatureC: 100
  });

  const [activeTab, setActiveTab] = useState<string>('mimic');
  const [userRole, setUserRole] = useState<UserRole>('ADMIN');
  const [userEmail, setUserEmail] = useState<string>('admin@scada.local');
  const [publicMode, setPublicMode] = useState<boolean>(false);

  const refreshData = async () => {
    try {
      const [devRes, tagRes, almRes, histRes, auditRes, simRes] = await Promise.all([
        fetch('/api/devices'),
        fetch('/api/tags'),
        fetch('/api/alarms'),
        fetch('/api/historian?limit=300'),
        fetch('/api/audit-logs'),
        fetch('/api/simulator/state')
      ]);

      if (devRes.ok) setDevices(await devRes.json());
      if (tagRes.ok) setTags(await tagRes.json());
      if (almRes.ok) setAlarms(await almRes.json());
      if (histRes.ok) setHistorian(await histRes.json());
      if (auditRes.ok) setAuditLogs(await auditRes.json());
      if (simRes.ok) {
        const simData = await simRes.json();
        if (simData.simulationState) setSimulationState(simData.simulationState);
      }
    } catch (err) {
      console.error('Failed to fetch SCADA data', err);
    }
  };

  useEffect(() => {
    refreshData();

    // Setup SSE connection for sub-second telemetry
    const eventSource = new EventSource('/api/stream');
    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.tags) setTags(data.tags);
        if (data.devices) setDevices(data.devices);
        if (data.alarms) setAlarms(data.alarms);
        if (data.simulationState) setSimulationState(data.simulationState);
      } catch (e) {
        console.error('SSE parse error', e);
      }
    };

    return () => {
      eventSource.close();
    };
  }, []);

  const writeTagSetpoint = async (tagId: string, value: number) => {
    try {
      const res = await fetch(`/api/tags/${tagId}/write`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': userEmail,
          'x-user-role': userRole
        },
        body: JSON.stringify({ value })
      });
      if (!res.ok) {
        const err = await res.json();
        alert(`Write failed: ${err.error || 'Unauthorized or invalid value'}`);
        return;
      }
      const data = await res.json();
      if (data.simulationState) setSimulationState(data.simulationState);
      await refreshData();
    } catch (e) {
      console.error('Tag write error', e);
    }
  };

  const acknowledgeAlarm = async (alarmId: string) => {
    try {
      const res = await fetch(`/api/alarms/${alarmId}/acknowledge`, {
        method: 'POST',
        headers: {
          'x-user-email': userEmail,
          'x-user-role': userRole
        }
      });
      if (res.ok) {
        await refreshData();
      }
    } catch (e) {
      console.error('Alarm ack error', e);
    }
  };

  const clearAlarm = async (alarmId: string) => {
    try {
      const res = await fetch(`/api/alarms/${alarmId}/clear`, { method: 'POST' });
      if (res.ok) await refreshData();
    } catch (e) {
      console.error('Alarm clear error', e);
    }
  };

  const controlSimulator = async (payload: Partial<SimulationState>) => {
    try {
      const res = await fetch('/api/simulator/control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        setSimulationState(data);
      }
    } catch (e) {
      console.error('Simulator control error', e);
    }
  };

  const createDevice = async (data: Partial<Device>) => {
    try {
      const res = await fetch('/api/devices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': userEmail,
          'x-user-role': userRole
        },
        body: JSON.stringify(data)
      });
      if (res.ok) await refreshData();
    } catch (e) {
      console.error('Device creation error', e);
    }
  };

  const createTag = async (data: Partial<Tag>) => {
    try {
      const res = await fetch('/api/tags', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': userEmail,
          'x-user-role': userRole
        },
        body: JSON.stringify(data)
      });
      if (res.ok) await refreshData();
    } catch (e) {
      console.error('Tag creation error', e);
    }
  };

  const seedDatabase = async () => {
    try {
      const res = await fetch('/api/seed', { method: 'POST' });
      if (res.ok) {
        await refreshData();
        alert('Database successfully re-seeded with demo SCADA data.');
      }
    } catch (e) {
      console.error('Seed error', e);
    }
  };

  return (
    <SCADAContext.Provider
      value={{
        devices,
        tags,
        alarms,
        historian,
        auditLogs,
        simulationState,
        activeTab,
        setActiveTab,
        userRole,
        setUserRole,
        userEmail,
        setUserEmail,
        publicMode,
        setPublicMode,
        writeTagSetpoint,
        acknowledgeAlarm,
        clearAlarm,
        controlSimulator,
        createDevice,
        createTag,
        seedDatabase,
        refreshData
      }}
    >
      {children}
    </SCADAContext.Provider>
  );
};

export const useSCADA = () => {
  const context = useContext(SCADAContext);
  if (!context) throw new Error('useSCADA must be used within SCADAProvider');
  return context;
};
