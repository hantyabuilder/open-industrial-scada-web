export type ProtocolType = 'MODBUS_TCP' | 'OPC_UA' | 'MQTT_SPARKPLUG_B' | 'HTTP_WEBHOOK';
export type DeviceStatus = 'ONLINE' | 'TIMEOUT' | 'FAULT';

export interface Device {
  id: string;
  name: string;
  protocol: ProtocolType;
  ipAddress: string;
  port: number;
  pollingIntervalMs: number;
  status: DeviceStatus;
  site: string;
  line: string;
  lastHeartbeat: string;
}

export type TagType = 'ANALOG_INPUT' | 'ANALOG_OUTPUT' | 'DIGITAL_INPUT' | 'DIGITAL_OUTPUT' | 'INTEGER_COUNTER';

export interface Tag {
  id: string;
  deviceId: string;
  tagKey: string;
  name: string;
  type: TagType;
  registerAddress: string;
  rawMin: number;
  rawMax: number;
  engMin: number;
  engMax: number;
  units: string;
  rawValue: number;
  engValue: number;
  deadband: number;
  isWriteable: boolean;
  lastUpdated: string;
}

export type AlarmPriority = 'HI_HI' | 'HI' | 'LO' | 'LO_LO' | 'STATE_FAULT';
export type AlarmStatus = 'ACTIVE_UNACK' | 'ACTIVE_ACK' | 'CLEARED';

export interface Alarm {
  id: string;
  tagId: string;
  tagName: string;
  priority: AlarmPriority;
  status: AlarmStatus;
  threshold: number;
  currentVal: number;
  message: string;
  timestamp: string;
  acknowledgedAt?: string;
  acknowledgedBy?: string;
}

export interface HistorianPoint {
  id: string;
  tagId: string;
  tagKey: string;
  timestamp: string;
  rawValue: number;
  engValue: number;
}

export type UserRole = 'ADMIN' | 'CONTROL_OPERATOR' | 'AUTOMATION_ENGINEER' | 'AUDITOR';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  token: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userEmail: string;
  userRole: UserRole;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
}

export interface SimulationState {
  running: boolean;
  speedMultiplier: number;
  tankLevelPercent: number;
  feedPumpSpeedRPM: number;
  mainValveOpenPercent: number;
  pressureBar: number;
  temperatureC: number;
}
