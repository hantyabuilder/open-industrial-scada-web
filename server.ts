import express from 'express';
import { fileURLToPath } from 'url';
import path from 'path';
import { Decimal } from 'decimal.js';
import { Device, Tag, Alarm, HistorianPoint, AuditLog, SimulationState, UserRole } from './src/types/scada';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

// In-Memory Database Store for SCADA Platform
let devices: Device[] = [
  { id: 'dev-1', name: 'PLC-REACTOR-01', protocol: 'MODBUS_TCP', ipAddress: '192.168.10.50', port: 502, pollingIntervalMs: 250, status: 'ONLINE', site: 'Plant Alpha', line: 'Reaction Cell A', lastHeartbeat: new Date().toISOString() },
  { id: 'dev-2', name: 'PLC-BOILER-02', protocol: 'OPC_UA', ipAddress: '192.168.10.51', port: 4840, pollingIntervalMs: 500, status: 'ONLINE', site: 'Plant Alpha', line: 'Steam Generation', lastHeartbeat: new Date().toISOString() },
  { id: 'dev-3', name: 'RTU-TANKFARM-03', protocol: 'MQTT_SPARKPLUG_B', ipAddress: '192.168.20.12', port: 1883, pollingIntervalMs: 1000, status: 'ONLINE', site: 'Tank Farm Bravo', line: 'Storage Line B', lastHeartbeat: new Date().toISOString() },
  { id: 'dev-4', name: 'GATEWAY-HVAC-04', protocol: 'HTTP_WEBHOOK', ipAddress: '192.168.30.5', port: 8080, pollingIntervalMs: 2000, status: 'TIMEOUT', site: 'Facility Charlie', line: 'Utilities', lastHeartbeat: new Date(Date.now() - 15000).toISOString() },
];

let tags: Tag[] = [
  { id: 'tag-1', deviceId: 'dev-1', tagKey: 'REACTOR_LEVEL', name: 'Reactor Vessel Level', type: 'ANALOG_INPUT', registerAddress: '40001', rawMin: 0, rawMax: 4095, engMin: 0, engMax: 100, units: '%', rawValue: 2866, engValue: 70.0, deadband: 0.5, isWriteable: false, lastUpdated: new Date().toISOString() },
  { id: 'tag-2', deviceId: 'dev-1', tagKey: 'REACTOR_TEMP', name: 'Reactor Core Temp', type: 'ANALOG_INPUT', registerAddress: '40002', rawMin: 0, rawMax: 4095, engMin: 0, engMax: 300, units: '°C', rawValue: 1365, engValue: 100.0, deadband: 1.0, isWriteable: false, lastUpdated: new Date().toISOString() },
  { id: 'tag-3', deviceId: 'dev-1', tagKey: 'REACTOR_PRESSURE', name: 'Vessel Pressure', type: 'ANALOG_INPUT', registerAddress: '40003', rawMin: 0, rawMax: 4095, engMin: 0, engMax: 50, units: 'Bar', rawValue: 1228, engValue: 15.0, deadband: 0.2, isWriteable: false, lastUpdated: new Date().toISOString() },
  { id: 'tag-4', deviceId: 'dev-1', tagKey: 'FEED_PUMP_SPEED', name: 'Feed Pump Speed', type: 'ANALOG_OUTPUT', registerAddress: '40010', rawMin: 0, rawMax: 1000, engMin: 0, engMax: 3600, units: 'RPM', rawValue: 500, engValue: 1800, deadband: 10, isWriteable: true, lastUpdated: new Date().toISOString() },
  { id: 'tag-5', deviceId: 'dev-1', tagKey: 'MAIN_VALVE_POS', name: 'Inlet Valve Position', type: 'ANALOG_OUTPUT', registerAddress: '40012', rawMin: 0, rawMax: 100, engMin: 0, engMax: 100, units: '%', rawValue: 65, engValue: 65, deadband: 1, isWriteable: true, lastUpdated: new Date().toISOString() },
  { id: 'tag-6', deviceId: 'dev-1', tagKey: 'PUMP_RUN_STATUS', name: 'Feed Pump Running Status', type: 'DIGITAL_INPUT', registerAddress: '10001', rawMin: 0, rawMax: 1, engMin: 0, engMax: 1, units: 'bool', rawValue: 1, engValue: 1, deadband: 0, isWriteable: false, lastUpdated: new Date().toISOString() },
  { id: 'tag-7', deviceId: 'dev-2', tagKey: 'BOILER_PRESSURE', name: 'Steam Drum Pressure', type: 'ANALOG_INPUT', registerAddress: '40101', rawMin: 0, rawMax: 16383, engMin: 0, engMax: 100, units: 'Bar', rawValue: 9830, engValue: 60.0, deadband: 0.5, isWriteable: false, lastUpdated: new Date().toISOString() },
  { id: 'tag-8', deviceId: 'dev-2', tagKey: 'BOILER_TEMP', name: 'Steam Outlet Temperature', type: 'ANALOG_INPUT', registerAddress: '40102', rawMin: 0, rawMax: 16383, engMin: 0, engMax: 500, units: '°C', rawValue: 11468, engValue: 350.0, deadband: 1.0, isWriteable: false, lastUpdated: new Date().toISOString() },
  { id: 'tag-9', deviceId: 'dev-3', tagKey: 'TANK_B_LEVEL', name: 'Storage Tank B Level', type: 'ANALOG_INPUT', registerAddress: '40201', rawMin: 0, rawMax: 4095, engMin: 0, engMax: 10000, units: 'L', rawValue: 3276, engValue: 8000, deadband: 5, isWriteable: false, lastUpdated: new Date().toISOString() },
  { id: 'tag-10', deviceId: 'dev-3', tagKey: 'TANK_B_TEMP', name: 'Storage Tank B Temp', type: 'ANALOG_INPUT', registerAddress: '40202', rawMin: 0, rawMax: 4095, engMin: -20, engMax: 80, units: '°C', rawValue: 1638, engValue: 24.5, deadband: 0.2, isWriteable: false, lastUpdated: new Date().toISOString() },
];

let alarms: Alarm[] = [
  { id: 'alm-1', tagId: 'tag-2', tagName: 'Reactor Core Temp', priority: 'HI', status: 'ACTIVE_UNACK', threshold: 120, currentVal: 135.2, message: 'Reactor Core Temperature High (> 120°C)', timestamp: new Date(Date.now() - 120000).toISOString() },
  { id: 'alm-2', tagId: 'tag-3', tagName: 'Vessel Pressure', priority: 'HI_HI', status: 'ACTIVE_ACK', threshold: 22, currentVal: 24.1, message: 'Vessel Pressure Critical HI-HI (> 22 Bar)', timestamp: new Date(Date.now() - 300000).toISOString(), acknowledgedAt: new Date(Date.now() - 250000).toISOString(), acknowledgedBy: 'operator@scada.local' },
  { id: 'alm-3', tagId: 'tag-7', tagName: 'Steam Drum Pressure', priority: 'LO', status: 'CLEARED', threshold: 40, currentVal: 60.0, message: 'Steam Pressure Low warning cleared', timestamp: new Date(Date.now() - 3600000).toISOString(), acknowledgedAt: new Date(Date.now() - 3500000).toISOString(), acknowledgedBy: 'admin@scada.local' },
];

let historian: HistorianPoint[] = [];
// Seed 24 hours of history points (sample every 15 mins for demo)
const now = Date.now();
for (let i = 96; i >= 0; i--) {
  const ts = new Date(now - i * 15 * 60 * 1000).toISOString();
  historian.push({
    id: `hist-${i}-1`,
    tagId: 'tag-1',
    tagKey: 'REACTOR_LEVEL',
    timestamp: ts,
    rawValue: 2000 + Math.sin(i / 5) * 800,
    engValue: Number((50 + Math.sin(i / 5) * 20).toFixed(2))
  });
  historian.push({
    id: `hist-${i}-2`,
    tagId: 'tag-2',
    tagKey: 'REACTOR_TEMP',
    timestamp: ts,
    rawValue: 1200 + Math.cos(i / 4) * 400,
    engValue: Number((90 + Math.cos(i / 4) * 30).toFixed(2))
  });
  historian.push({
    id: `hist-${i}-3`,
    tagId: 'tag-3',
    tagKey: 'REACTOR_PRESSURE',
    timestamp: ts,
    rawValue: 1000 + Math.sin(i / 6) * 300,
    engValue: Number((12 + Math.sin(i / 6) * 5).toFixed(2))
  });
}

let auditLogs: AuditLog[] = [
  { id: 'audit-1', timestamp: new Date(Date.now() - 300000).toISOString(), userEmail: 'operator@scada.local', userRole: 'CONTROL_OPERATOR', action: 'ACKNOWLEDGE_ALARM', targetType: 'ALARM', targetId: 'alm-2', details: 'Acknowledged HI-HI alarm on Vessel Pressure' },
  { id: 'audit-2', timestamp: new Date(Date.now() - 600000).toISOString(), userEmail: 'engineer@scada.local', userRole: 'AUTOMATION_ENGINEER', action: 'UPDATE_TAG_SCALING', targetType: 'TAG', targetId: 'tag-1', details: 'Adjusted engineering max limit to 100%' },
  { id: 'audit-3', timestamp: new Date(Date.now() - 900000).toISOString(), userEmail: 'admin@scada.local', userRole: 'ADMIN', action: 'DEVICE_RESTART', targetType: 'DEVICE', targetId: 'dev-1', details: 'Initiated warm reboot of PLC-REACTOR-01' },
];

let simulationState: SimulationState = {
  running: true,
  speedMultiplier: 1,
  tankLevelPercent: 70.0,
  feedPumpSpeedRPM: 1800,
  mainValveOpenPercent: 65.0,
  pressureBar: 15.0,
  temperatureC: 100.0,
};

// SSE clients list
let sseClients: express.Response[] = [];

function broadcastSSE(data: any) {
  const payload = `data: ${JSON.stringify(data)}\n\n`;
  sseClients.forEach(client => client.write(payload));
}

// Background simulation ticker
setInterval(() => {
  if (!simulationState.running) return;

  // Simulate reactor process dynamics
  const valveFactor = simulationState.mainValveOpenPercent / 100;
  const pumpFactor = simulationState.feedPumpSpeedRPM / 3600;
  
  // Tank level fluctuates based on pump inflow and reaction consumption
  let newLevel = simulationState.tankLevelPercent + (pumpFactor * valveFactor * 0.8) - 0.4;
  if (newLevel > 98) newLevel = 98;
  if (newLevel < 10) newLevel = 10;
  simulationState.tankLevelPercent = Number(newLevel.toFixed(1));

  // Temperature fluctuates with reaction load
  let newTemp = simulationState.temperatureC + (pumpFactor * 0.5) - (valveFactor * 0.3) + (Math.random() * 0.6 - 0.3);
  if (newTemp > 250) newTemp = 250;
  if (newTemp < 50) newTemp = 50;
  simulationState.temperatureC = Number(newTemp.toFixed(1));

  // Pressure varies with temp and valve
  let newPress = simulationState.pressureBar + (newTemp - 100) * 0.05 + (Math.random() * 0.4 - 0.2);
  if (newPress < 1) newPress = 1;
  if (newPress > 45) newPress = 45;
  simulationState.pressureBar = Number(newPress.toFixed(1));

  // Update corresponding tags
  tags = tags.map(t => {
    let val = t.engValue;
    if (t.tagKey === 'REACTOR_LEVEL') val = simulationState.tankLevelPercent;
    if (t.tagKey === 'REACTOR_TEMP') val = simulationState.temperatureC;
    if (t.tagKey === 'REACTOR_PRESSURE') val = simulationState.pressureBar;
    if (t.tagKey === 'FEED_PUMP_SPEED') val = simulationState.feedPumpSpeedRPM;
    if (t.tagKey === 'MAIN_VALVE_POS') val = simulationState.mainValveOpenPercent;

    // Calculate raw value using decimal linear scaling
    try {
      const engMin = new Decimal(t.engMin);
      const engMax = new Decimal(t.engMax);
      const rawMin = new Decimal(t.rawMin);
      const rawMax = new Decimal(t.rawMax);
      const currEng = new Decimal(val);
      
      const span = engMax.minus(engMin);
      const rawSpan = rawMax.minus(rawMin);
      let rawVal = rawMin;
      if (!span.isZero()) {
        rawVal = rawMin.plus(currEng.minus(engMin).times(rawSpan).dividedBy(span));
      }
      return {
        ...t,
        engValue: Number(val.toFixed(2)),
        rawValue: Math.round(rawVal.toNumber()),
        lastUpdated: new Date().toISOString()
      };
    } catch {
      return { ...t, engValue: val, lastUpdated: new Date().toISOString() };
    }
  });

  // Check alarm conditions (ISA-18.2)
  const tempTag = tags.find(t => t.tagKey === 'REACTOR_TEMP');
  if (tempTag && tempTag.engValue > 120) {
    const existing = alarms.find(a => a.tagId === tempTag.id && a.status !== 'CLEARED');
    if (!existing) {
      alarms.unshift({
        id: `alm-${Date.now()}`,
        tagId: tempTag.id,
        tagName: tempTag.name,
        priority: tempTag.engValue > 150 ? 'HI_HI' : 'HI',
        status: 'ACTIVE_UNACK',
        threshold: 120,
        currentVal: tempTag.engValue,
        message: `Reactor Core Temperature High: ${tempTag.engValue}°C`,
        timestamp: new Date().toISOString()
      });
    }
  }

  const pressTag = tags.find(t => t.tagKey === 'REACTOR_PRESSURE');
  if (pressTag && pressTag.engValue > 25) {
    const existing = alarms.find(a => a.tagId === pressTag.id && a.status !== 'CLEARED');
    if (!existing) {
      alarms.unshift({
        id: `alm-${Date.now()}`,
        tagId: pressTag.id,
        tagName: pressTag.name,
        priority: 'HI_HI',
        status: 'ACTIVE_UNACK',
        threshold: 25,
        currentVal: pressTag.engValue,
        message: `Vessel Pressure High: ${pressTag.engValue} Bar`,
        timestamp: new Date().toISOString()
      });
    }
  }

  // Push historian sample every 10 ticks
  const tsISO = new Date().toISOString();
  tags.slice(0, 3).forEach(t => {
    historian.push({
      id: `hist-${Date.now()}-${t.id}`,
      tagId: t.id,
      tagKey: t.tagKey,
      timestamp: tsISO,
      rawValue: t.rawValue,
      engValue: t.engValue
    });
  });
  if (historian.length > 2000) {
    historian = historian.slice(historian.length - 2000);
  }

  broadcastSSE({
    type: 'TELEMETRY_UPDATE',
    tags,
    devices,
    alarms,
    simulationState,
    timestamp: tsISO
  });

}, 1500);

// API Endpoints
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', version: '1.0.0', uptime: process.uptime() });
});

app.get('/api/devices', (req, res) => {
  res.json(devices);
});

app.post('/api/devices', (req, res) => {
  const newDevice: Device = {
    id: `dev-${Date.now()}`,
    name: req.body.name || 'NEW-PLC',
    protocol: req.body.protocol || 'MODBUS_TCP',
    ipAddress: req.body.ipAddress || '192.168.1.100',
    port: Number(req.body.port) || 502,
    pollingIntervalMs: Number(req.body.pollingIntervalMs) || 500,
    status: 'ONLINE',
    site: req.body.site || 'Default Site',
    line: req.body.line || 'Default Line',
    lastHeartbeat: new Date().toISOString()
  };
  devices.push(newDevice);
  auditLogs.unshift({
    id: `audit-${Date.now()}`,
    timestamp: new Date().toISOString(),
    userEmail: req.headers['x-user-email'] as string || 'admin@scada.local',
    userRole: (req.headers['x-user-role'] as UserRole) || 'ADMIN',
    action: 'CREATE_DEVICE',
    targetType: 'DEVICE',
    targetId: newDevice.id,
    details: `Added new PLC device ${newDevice.name} (${newDevice.ipAddress})`
  });
  res.json(newDevice);
});

app.get('/api/tags', (req, res) => {
  res.json(tags);
});

app.post('/api/tags', (req, res) => {
  const newTag: Tag = {
    id: `tag-${Date.now()}`,
    deviceId: req.body.deviceId,
    tagKey: req.body.tagKey || 'NEW_TAG',
    name: req.body.name || 'New Tag',
    type: req.body.type || 'ANALOG_INPUT',
    registerAddress: req.body.registerAddress || '40099',
    rawMin: Number(req.body.rawMin) || 0,
    rawMax: Number(req.body.rawMax) || 4095,
    engMin: Number(req.body.engMin) || 0,
    engMax: Number(req.body.engMax) || 100,
    units: req.body.units || 'units',
    rawValue: 0,
    engValue: 0,
    deadband: Number(req.body.deadband) || 0.1,
    isWriteable: Boolean(req.body.isWriteable),
    lastUpdated: new Date().toISOString()
  };
  tags.push(newTag);
  auditLogs.unshift({
    id: `audit-${Date.now()}`,
    timestamp: new Date().toISOString(),
    userEmail: req.headers['x-user-email'] as string || 'engineer@scada.local',
    userRole: (req.headers['x-user-role'] as UserRole) || 'AUTOMATION_ENGINEER',
    action: 'CREATE_TAG',
    targetType: 'TAG',
    targetId: newTag.id,
    details: `Created industrial tag ${newTag.tagKey} (${newTag.name})`
  });
  res.json(newTag);
});

// Tag Write / Set-point endpoint
app.post('/api/tags/:id/write', (req, res) => {
  const { id } = req.params;
  const { value } = req.body;
  const userEmail = req.headers['x-user-email'] as string || 'operator@scada.local';
  const userRole = (req.headers['x-user-role'] as UserRole) || 'CONTROL_OPERATOR';

  const tag = tags.find(t => t.id === id);
  if (!tag) {
    return res.status(404).json({ error: 'Tag not found' });
  }
  if (!tag.isWriteable && userRole !== 'ADMIN' && userRole !== 'AUTOMATION_ENGINEER') {
    return res.status(403).json({ error: 'Tag is read-only or insufficient permissions' });
  }

  const numVal = Number(value);
  if (isNaN(numVal)) {
    return res.status(400).json({ error: 'Invalid numeric value' });
  }

  tag.engValue = numVal;
  if (tag.tagKey === 'FEED_PUMP_SPEED') simulationState.feedPumpSpeedRPM = numVal;
  if (tag.tagKey === 'MAIN_VALVE_POS') simulationState.mainValveOpenPercent = numVal;

  tag.lastUpdated = new Date().toISOString();

  auditLogs.unshift({
    id: `audit-${Date.now()}`,
    timestamp: new Date().toISOString(),
    userEmail,
    userRole,
    action: 'TAG_WRITE_SETPOINT',
    targetType: 'TAG',
    targetId: tag.id,
    details: `Wrote setpoint ${numVal} ${tag.units} to tag ${tag.tagKey}`
  });

  broadcastSSE({ type: 'TAG_WRITE', tag, simulationState });
  res.json({ success: true, tag, simulationState });
});

app.get('/api/alarms', (req, res) => {
  res.json(alarms);
});

app.post('/api/alarms/:id/acknowledge', (req, res) => {
  const { id } = req.params;
  const userEmail = req.headers['x-user-email'] as string || 'operator@scada.local';
  const userRole = (req.headers['x-user-role'] as UserRole) || 'CONTROL_OPERATOR';

  const alarm = alarms.find(a => a.id === id);
  if (!alarm) return res.status(404).json({ error: 'Alarm not found' });

  alarm.status = 'ACTIVE_ACK';
  alarm.acknowledgedAt = new Date().toISOString();
  alarm.acknowledgedBy = userEmail;

  auditLogs.unshift({
    id: `audit-${Date.now()}`,
    timestamp: new Date().toISOString(),
    userEmail,
    userRole,
    action: 'ACKNOWLEDGE_ALARM',
    targetType: 'ALARM',
    targetId: alarm.id,
    details: `Acknowledged ISA-18.2 alarm: ${alarm.message}`
  });

  broadcastSSE({ type: 'ALARM_ACK', alarms });
  res.json(alarm);
});

app.post('/api/alarms/:id/clear', (req, res) => {
  const { id } = req.params;
  const alarm = alarms.find(a => a.id === id);
  if (!alarm) return res.status(404).json({ error: 'Alarm not found' });

  alarm.status = 'CLEARED';
  broadcastSSE({ type: 'ALARM_CLEAR', alarms });
  res.json(alarm);
});

app.get('/api/historian', (req, res) => {
  const { tagId, limit } = req.query;
  let results = historian;
  if (tagId) {
    results = results.filter(h => h.tagId === tagId);
  }
  const lim = limit ? Number(limit) : 200;
  res.json(results.slice(-lim));
});

app.get('/api/audit-logs', (req, res) => {
  res.json(auditLogs);
});

app.get('/api/simulator/state', (req, res) => {
  res.json({ simulationState, devices, tags, alarms });
});

app.post('/api/simulator/control', (req, res) => {
  const { running, speedMultiplier, feedPumpSpeedRPM, mainValveOpenPercent } = req.body;
  if (typeof running === 'boolean') simulationState.running = running;
  if (typeof speedMultiplier === 'number') simulationState.speedMultiplier = speedMultiplier;
  if (typeof feedPumpSpeedRPM === 'number') simulationState.feedPumpSpeedRPM = feedPumpSpeedRPM;
  if (typeof mainValveOpenPercent === 'number') simulationState.mainValveOpenPercent = mainValveOpenPercent;

  broadcastSSE({ type: 'SIMULATOR_UPDATE', simulationState });
  res.json(simulationState);
});

app.post('/api/seed', (req, res) => {
  // Re-seed demo database
  simulationState = {
    running: true,
    speedMultiplier: 1,
    tankLevelPercent: 70.0,
    feedPumpSpeedRPM: 1800,
    mainValveOpenPercent: 65.0,
    pressureBar: 15.0,
    temperatureC: 100.0,
  };
  auditLogs.unshift({
    id: `audit-${Date.now()}`,
    timestamp: new Date().toISOString(),
    userEmail: 'admin@scada.local',
    userRole: 'ADMIN',
    action: 'DATABASE_SEED',
    targetType: 'SYSTEM',
    targetId: 'db',
    details: 'Re-seeded industrial SCADA database with default telemetry and alarms'
  });
  res.json({ success: true, message: 'Database successfully re-seeded' });
});

// SSE Streaming Route
app.get('/api/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  sseClients.push(res);

  res.write(`data: ${JSON.stringify({ type: 'CONNECTED', simulationState, tags, alarms })}\n\n`);

  req.on('close', () => {
    sseClients = sseClients.filter(client => client !== res);
  });
});

// Vite middleware integration in dev mode, or static serving in production
if (process.env.NODE_ENV !== 'production') {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true, hmr: false }
  });
  app.use(vite.middlewares);
} else {
  app.use(express.static(path.join(__dirname, 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  });
}

const PORT = 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`[SCADA Engine] Server running on http://0.0.0.0:${PORT}`);
});
