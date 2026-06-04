
import React, { useState } from 'react';
import { 
  X, 
  Settings, 
  RefreshCw, 
  Link, 
  Unlink, 
  Plus, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink,
  ChevronRight,
  Database,
  Cloud,
  Layers,
  Search,
  MessageSquare,
  FileSpreadsheet
} from 'lucide-react';
import { ToolIntegration, Project } from '../types';
import { MOCK_INTEGRATIONS } from '../constants';

interface IntegrationsProps {
  onClose: () => void;
  projects: Project[];
  onShowToast: (msg: string) => void;
}

export const Integrations: React.FC<IntegrationsProps> = ({ onClose, projects, onShowToast }) => {
  const [integrations, setIntegrations] = useState<ToolIntegration[]>(MOCK_INTEGRATIONS);
  const [isSyncing, setIsSyncing] = useState<string | null>(null);

  const handleToggleConnect = (id: string) => {
    setIntegrations(prev => prev.map(int => {
      if (int.id === id) {
        if (!int.connected) {
          onShowToast(`Connected to ${int.name} successfully.`);
          return { ...int, connected: true, workspace: `${int.name}-Default-Workspace` };
        } else {
          onShowToast(`Disconnected from ${int.name}.`);
          return { ...int, connected: false, workspace: undefined };
        }
      }
      return int;
    }));
  };

  const handleSyncAll = async (name: string) => {
    setIsSyncing(name);
    await new Promise(r => setTimeout(r, 2000));
    setIsSyncing(null);
    onShowToast(`Data synchronized from ${name}.`);
  };

  const getToolIcon = (name: string) => {
    switch (name) {
      case 'Jira': return <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold">J</div>;
      case 'Asana': return <div className="w-10 h-10 bg-red-500 rounded-xl flex items-center justify-center text-white font-bold">A</div>;
      case 'Trello': return <div className="w-10 h-10 bg-blue-400 rounded-xl flex items-center justify-center text-white font-bold">T</div>;
      case 'Monday': return <div className="w-10 h-10 bg-pink-500 rounded-xl flex items-center justify-center text-white font-bold">M</div>;
      case 'Slack': return <div className="w-10 h-10 bg-[#4A154B] rounded-xl flex items-center justify-center text-white font-bold">S</div>;
      case 'MS Project': return <div className="w-10 h-10 bg-[#31752f] rounded-xl flex items-center justify-center text-white font-bold">P</div>;
      default: return <div className="w-10 h-10 bg-slate-200 rounded-xl flex items-center justify-center text-slate-500 font-bold">?</div>;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Header */}
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Tool Integrations</h2>
          <p className="text-slate-500 text-sm">Sync GeoVeriFi with your project management and communication stack.</p>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
          <X size={20} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {integrations.map(int => (
          <div key={int.id} className={`bg-white rounded-3xl p-6 border transition-all ${int.connected ? 'border-blue-100 shadow-lg shadow-blue-50/50' : 'border-slate-100 shadow-sm hover:border-slate-200'}`}>
            <div className="flex justify-between items-start mb-6">
              {getToolIcon(int.name)}
              <div className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-tight ${int.connected ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-400'}`}>
                {int.connected ? 'Connected' : 'Disconnected'}
              </div>
            </div>
            
            <div className="mb-8 h-16">
              <h3 className="text-lg font-bold text-slate-800">{int.name}</h3>
              <p className="text-xs text-slate-500 mt-1">
                {int.connected ? `Workspace: ${int.workspace}` : `Connect ${int.name} to sync project data.`}
              </p>
            </div>

            <div className="space-y-3">
              {int.connected ? (
                <>
                  <button 
                    onClick={() => handleSyncAll(int.name)}
                    disabled={!!isSyncing}
                    className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 hover:bg-blue-700 transition-all disabled:opacity-50"
                  >
                    {isSyncing === int.name ? <RefreshCw size={14} className="animate-spin" /> : <RefreshCw size={14} />}
                    Sync Now
                  </button>
                  <button 
                    onClick={() => handleToggleConnect(int.id)}
                    className="w-full bg-slate-50 text-slate-500 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 hover:bg-red-50 hover:text-red-600 transition-all"
                  >
                    <Unlink size={14} />
                    Disconnect
                  </button>
                </>
              ) : (
                <button 
                  onClick={() => handleToggleConnect(int.id)}
                  className="w-full bg-slate-900 text-white py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 hover:bg-slate-800 transition-all"
                >
                  <Link size={14} />
                  Connect {int.name}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Project Mapping Area */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-50 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Layers className="text-blue-600" size={20} />
                <h3 className="font-bold text-slate-800">Linked Portfolios</h3>
              </div>
              <button className="text-xs font-bold text-blue-600 flex items-center gap-1.5 hover:underline">
                <Plus size={14} /> Link Project Mapping
              </button>
            </div>
            <div className="p-0 overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400">
                  <tr>
                    <th className="px-6 py-4">GeoVeriFi Entry</th>
                    <th className="px-6 py-4">External Resource</th>
                    <th className="px-6 py-4">Last Sync</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {projects.filter(p => p.integration).map(p => (
                    <tr key={p.id} className="text-sm hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-800">{p.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{p.id}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-black text-white ${
                            p.integration?.tool === 'Jira' ? 'bg-blue-600' :
                            p.integration?.tool === 'Asana' ? 'bg-red-500' :
                            p.integration?.tool === 'Slack' ? 'bg-[#4A154B]' :
                            'bg-slate-900'
                          }`}>
                            {p.integration?.tool.toUpperCase()}
                          </span>
                          <span className="text-xs text-slate-500 font-mono">{p.integration?.externalId}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-400">
                        {new Date(p.integration?.lastSync || '').toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className={`flex items-center gap-1.5 text-[10px] font-bold ${
                          p.integration?.status === 'Synced' ? 'text-green-600' : 
                          p.integration?.status === 'Error' ? 'text-red-500' : 'text-amber-500'
                        }`}>
                          {p.integration?.status === 'Synced' ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
                          {p.integration?.status}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Sync Logs/History */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 rounded-[32px] p-8 text-white h-full shadow-xl">
             <div className="flex items-center gap-3 mb-6">
               <Database className="text-blue-400" size={20} />
               <h3 className="font-bold text-lg">Cross-Platform Log</h3>
             </div>
             <div className="space-y-6">
               {[
                 { event: 'Report Dispatched', tool: 'Slack', time: '1 min ago', desc: 'Stakeholder summary to #general' },
                 { event: 'Pull Sync Completed', tool: 'Asana', time: '14 mins ago', desc: 'Fetched 12 subtasks' },
                 { event: 'Webhook Received', tool: 'Jira', time: '45 mins ago', desc: 'MWB-101 Milestone Update' },
                 { event: 'Sync In Progress', tool: 'Monday', time: 'Just now', desc: 'Updating project statuses' }
               ].map((log, i) => (
                 <div key={i} className="flex gap-4 relative group">
                   <div className="shrink-0 w-1 h-full bg-slate-800 absolute left-2 rounded-full group-last:bg-transparent" />
                   <div className={`w-4 h-4 rounded-full border-2 border-slate-900 ring-2 shrink-0 z-10 ${
                     log.event.includes('Dispatched') ? 'ring-green-500 bg-green-500' : 'ring-blue-500 bg-blue-500'
                   }`} />
                   <div>
                     <div className="flex items-center gap-2">
                       <span className="text-[10px] font-black uppercase text-blue-400">{log.tool}</span>
                       <span className="text-[10px] text-slate-500">{log.time}</span>
                     </div>
                     <h4 className="text-xs font-bold mt-1">{log.event}</h4>
                     <p className="text-[10px] text-slate-400 mt-0.5">{log.desc}</p>
                   </div>
                 </div>
               ))}
             </div>
             <button className="w-full mt-8 text-[10px] font-bold text-slate-500 hover:text-white transition-colors flex items-center justify-center gap-2">
               View Comprehensive Trace <ChevronRight size={14} />
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};
