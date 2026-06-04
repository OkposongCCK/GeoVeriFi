
import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  Activity, 
  Terminal, 
  Cpu, 
  Fingerprint, 
  Lock, 
  Unlock, 
  Zap, 
  X, 
  Loader2, 
  Bug, 
  Eye, 
  Shield, 
  Radar,
  // Added missing icons used in the Telemetry Sidebar
  MapPin,
  Database,
  MessageSquare,
  Globe
} from 'lucide-react';
import { SecurityEvent, Project, ProjectMessage } from '../types';
import { analyzeSecurityThreats } from '../services/gemini';

interface CybersecurityHubProps {
  projects: Project[];
  messages: ProjectMessage[];
  onClose: () => void;
}

export const CybersecurityHub: React.FC<CybersecurityHubProps> = ({ projects, messages, onClose }) => {
  const [isScanning, setIsScanning] = useState(false);
  const [securityLogs, setSecurityLogs] = useState<SecurityEvent[]>([]);
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [systemStatus, setSystemStatus] = useState<'Secure' | 'Scanning' | 'Defending'>('Secure');

  const runNeuralScan = async () => {
    setIsScanning(true);
    setSystemStatus('Scanning');
    
    const report = await analyzeSecurityThreats(messages, projects);
    setAiReport(report);

    // Mock new security events
    const newEvents: SecurityEvent[] = [
      {
        id: `SEC-${Date.now()}`,
        type: 'NeuralScan',
        severity: 'Low',
        description: 'Global system integrity audit performed. 0 high-risk anomalies found.',
        timestamp: new Date().toISOString(),
        sourceIp: '127.0.0.1 (Local AI)',
        mitigated: true
      },
      ...(Math.random() > 0.7 ? [{
        id: `SEC-${Date.now() + 1}`,
        type: 'SpoofingDetected' as const,
        severity: 'Medium' as const,
        description: 'Attempted GPS bypass detected on project PRJ-002. Tranche release paused.',
        timestamp: new Date().toISOString(),
        sourceIp: '192.168.1.105',
        mitigated: true
      }] : [])
    ];

    setSecurityLogs(prev => [...newEvents, ...prev]);
    setIsScanning(false);
    setSystemStatus('Secure');
  };

  useEffect(() => {
    runNeuralScan();
  }, []);

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100 rounded-[40px] border border-white/10 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-500">
      {/* Cyber Header */}
      <div className="bg-slate-900/50 px-10 py-8 border-b border-white/5 flex items-center justify-between backdrop-blur-xl relative">
        <div className="absolute inset-0 bg-blue-500/5 pointer-events-none" />
        <div className="flex items-center gap-5 relative z-10">
          <div className="w-14 h-14 bg-blue-900/50 border border-blue-500/30 rounded-2xl flex items-center justify-center text-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.2)] animate-pulse">
            <ShieldCheck size={32} />
          </div>
          <div>
            <h2 className="text-2xl font-black tracking-tighter text-white">Neural Firewall</h2>
            <p className="text-[10px] text-blue-500 font-black uppercase tracking-[0.3em]">AI-Powered Integrity Layer v2.4</p>
          </div>
        </div>
        <div className="flex items-center gap-6 relative z-10">
           <div className="text-right hidden md:block">
              <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Global State</div>
              <div className={`text-sm font-black ${systemStatus === 'Secure' ? 'text-emerald-400' : 'text-blue-400'}`}>
                SYSTEM {systemStatus.toUpperCase()}
              </div>
           </div>
           <button onClick={onClose} className="p-3 hover:bg-white/10 rounded-full transition-colors text-slate-400">
             <X size={28} />
           </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex">
        {/* Real-time Telemetry Sidebar */}
        <div className="w-80 bg-slate-900/30 border-r border-white/5 p-8 space-y-8 overflow-y-auto scrollbar-hide">
           <div>
             <h3 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] mb-6 flex items-center gap-2">
               <Radar size={14} className="text-blue-500" /> Active Scanners
             </h3>
             <div className="space-y-4">
                {[
                  { name: 'GPS Metadata', status: 'Verifying', icon: <MapPin size={14} /> },
                  { name: 'Ledger Entropy', status: 'Stable', icon: <Database size={14} /> },
                  { name: 'Chat Sentiments', status: 'Clean', icon: <MessageSquare size={14} /> },
                  { name: 'IP Geofencing', status: 'Active', icon: <Globe size={14} /> }
                ].map((scan, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-2xl">
                     <div className="flex items-center gap-3">
                        <div className="text-slate-500">{scan.icon}</div>
                        <span className="text-xs font-bold text-slate-300">{scan.name}</span>
                     </div>
                     <span className="text-[10px] font-black text-emerald-400 uppercase tracking-tighter">{scan.status}</span>
                  </div>
                ))}
             </div>
           </div>

           <div className="bg-blue-600/10 border border-blue-500/20 rounded-3xl p-6 relative overflow-hidden group">
              <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform">
                <Cpu size={80} className="text-blue-400" />
              </div>
              <h4 className="text-xs font-black text-blue-400 uppercase tracking-widest mb-2">Neural Health</h4>
              <p className="text-[10px] text-slate-400 leading-relaxed font-bold">
                The AI is currently processing 1,024 parity checks per minute to ensure zero-knowledge fund allocation.
              </p>
           </div>
        </div>

        {/* Main Command Feed */}
        <div className="flex-1 flex flex-col p-10 space-y-10 overflow-y-auto scrollbar-hide bg-[#020617]">
           {/* AI Threat Assessment */}
           <div className="bg-slate-900/80 border border-blue-500/10 rounded-[40px] p-10 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-10 opacity-5 rotate-12 group-hover:scale-110 transition-transform duration-1000">
                <Zap size={200} className="text-blue-400" />
              </div>
              
              <div className="flex items-center justify-between mb-8 relative z-10">
                <div className="flex items-center gap-3">
                   <Cpu className="text-blue-400" size={24} />
                   <h3 className="text-xl font-black uppercase tracking-widest text-white">Neural Threat Assessment</h3>
                </div>
                <button 
                  onClick={runNeuralScan}
                  disabled={isScanning}
                  className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 transition-all active:scale-95 disabled:opacity-50"
                >
                  {isScanning ? <Loader2 size={16} className="animate-spin" /> : <Radar size={16} />}
                  {isScanning ? 'SCANNING...' : 'TRIGGER GLOBAL SCAN'}
                </button>
              </div>

              <div className="relative z-10 min-h-[160px] bg-black/40 border border-white/5 rounded-[32px] p-8 font-mono">
                {isScanning ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                     <div className="flex gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                     </div>
                     <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.4em]">Analyzing cryptographic artifacts...</p>
                  </div>
                ) : (
                  <div className="prose prose-invert prose-sm max-w-none text-slate-300 font-medium leading-relaxed whitespace-pre-wrap">
                    {aiReport || "No scan data available. Initiate scan to verify integrity."}
                  </div>
                )}
              </div>
           </div>

           {/* Live Incident Log */}
           <div className="space-y-6">
              <h3 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.4em] flex items-center gap-2">
                <Terminal size={16} className="text-blue-500" /> System Integrity Incident Log
              </h3>
              <div className="grid grid-cols-1 gap-4">
                {securityLogs.length === 0 ? (
                  <div className="py-20 text-center opacity-30 flex flex-col items-center gap-4">
                    <Shield size={48} />
                    <p className="text-sm font-black uppercase tracking-widest">No Security Breaches Logged</p>
                  </div>
                ) : (
                  securityLogs.map(log => (
                    <div key={log.id} className="bg-slate-900 border border-white/5 p-6 rounded-[24px] flex items-center justify-between group hover:bg-slate-800 transition-all">
                       <div className="flex gap-6 items-center">
                          <div className={`p-4 rounded-2xl ${
                            log.severity === 'Critical' ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
                            log.severity === 'High' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                            'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                          }`}>
                            {log.type === 'SpoofingDetected' ? <ShieldAlert size={24} /> : <Eye size={24} />}
                          </div>
                          <div>
                            <div className="flex items-center gap-3 mb-1">
                               <h4 className="font-black text-white text-sm uppercase tracking-tight">{log.type}</h4>
                               <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border ${
                                 log.severity === 'Critical' ? 'border-red-500/30 text-red-400 bg-red-500/5' : 'border-blue-500/30 text-blue-400 bg-blue-500/5'
                               }`}>
                                 {log.severity}
                               </span>
                            </div>
                            <p className="text-xs text-slate-400 font-medium leading-relaxed">{log.description}</p>
                            <div className="flex items-center gap-4 mt-2 font-mono text-[9px] text-slate-600">
                               <span>ID: {log.id}</span>
                               <span>IP: {log.sourceIp}</span>
                               <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                            </div>
                          </div>
                       </div>
                       <div className="flex flex-col items-end gap-2">
                          {log.mitigated && (
                            <div className="flex items-center gap-1.5 text-[10px] font-black text-emerald-500 uppercase tracking-widest">
                              <ShieldCheck size={14} /> Neural-Mitigated
                            </div>
                          )}
                          <button className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-500 hover:text-blue-400 transition-colors">
                            Trace Packet
                          </button>
                       </div>
                    </div>
                  ))
                )}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
