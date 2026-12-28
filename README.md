# Open Industrial SCADA (`open-industrial-scada-web`)

Production-ready, web-based Industrial SCADA & PLC/Modbus Telemetry Platform as an open-source alternative to Inductive Automation Ignition, AVEVA Wonderware, and Siemens WinCC.

## Features
- **PLC / RTU Device Gateway Registry:** Modbus TCP, OPC-UA, MQTT Sparkplug B, and HTTP gateways with sub-second health monitoring.
- **Industrial Tag Scaling Engine:** Linear engineering unit conversion (`Raw -> Eng`) powered by `decimal.js` with deadband filtering.
- **Interactive HMI Mimic Canvas:** Real-time SVG process plant mimic with animated tanks, pumps, valves, and two-step set-point control interlocks.
- **ISA-18.2 Alarm Management:** Multi-priority alarms (`HI-HI`, `HI`, `LO`, `LO-LO`), live banners, operator acknowledgment workflow, and audit logging.
- **Time-Series Historian & Live Simulator:** High-resolution historian with Recharts trends and a built-in PLC process simulator.
- **RBAC & Immutable Audit Logs:** Role-based access control (`ADMIN`, `CONTROL_OPERATOR`, `AUTOMATION_ENGINEER`, `AUDITOR`) with tamper-proof logging.
- **Reports & Public Mimic:** Shift SCADA operations report generator, CSV export, and public read-only management TV screen mode (`/mimic/:facilityCode`).

## Getting Started
```bash
npm install
npm run dev
```
