import React from 'react';
import { BookOpen, Server, Database, Shield, Cpu, Code2 } from 'lucide-react';

export const DocsView: React.FC = () => {
  return (
    <div className="p-8 space-y-8 max-w-5xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl my-6 shadow-2xl text-slate-100">
      <div className="border-b border-slate-800 pb-6">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-blue-600 rounded-xl text-white">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Open Industrial SCADA v1.0 — Architecture & Developer Guide</h1>
            <p className="text-xs text-slate-400 mt-1">Open-source alternative to Inductive Automation Ignition, AVEVA Wonderware, and Siemens WinCC.</p>
          </div>
        </div>
      </div>

      <div className="space-y-6 text-xs text-slate-300 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-white flex items-center space-x-2">
            <Server className="w-4 h-4 text-blue-400" />
            <span>1. Backend Architecture & Telemetry Streaming</span>
          </h2>
          <p>
            Powered by Node.js, Express/Fastify, and Drizzle ORM over PostgreSQL 16. Sub-second live tag streaming is delivered via Server-Sent Events (SSE) `/api/stream`, broadcasting high-resolution telemetry and ISA-18.2 alarm events to connected HMI clients without polling overhead.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white flex items-center space-x-2">
            <Cpu className="w-4 h-4 text-emerald-400" />
            <span>2. Industrial Tag Scaling & PLC Simulator</span>
          </h2>
          <p>
            Raw sensor inputs (e.g. 4-20mA or 0-4095 integer registers) are linearly converted to engineering units (`Bar`, `°C`, `%`, `RPM`) using <code className="bg-slate-950 px-1.5 py-0.5 rounded text-blue-400 font-mono">decimal.js</code> precision arithmetic to prevent floating-point drift in high-speed SCADA networks.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white flex items-center space-x-2">
            <Shield className="w-4 h-4 text-amber-400" />
            <span>3. RBAC & Immutable Audit Logs</span>
          </h2>
          <p>
            Supports four strict industrial roles: <span className="text-white font-semibold">ADMIN</span>, <span className="text-white font-semibold">CONTROL_OPERATOR</span> (HMI monitoring & set-point writes), <span className="text-white font-semibold">AUTOMATION_ENGINEER</span> (PLC & tag configuration), and <span className="text-white font-semibold">AUDITOR</span> (read-only historian & reports). Every operator command is immutably logged.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white flex items-center space-x-2">
            <Code2 className="w-4 h-4 text-purple-400" />
            <span>4. Docker & Production Deployment</span>
          </h2>
          <pre className="bg-slate-950 p-4 rounded-xl font-mono text-[11px] text-slate-300 border border-slate-800 overflow-x-auto">
{`docker build -t open-industrial-scada .
docker-compose -f docker-compose.prod.yml up -d`}
          </pre>
        </section>
      </div>
    </div>
  );
};
