
import React, { useState } from 'react';
import { Sparkles, Loader2, Info, ShieldCheck, Heart, Wifi, WifiOff, Camera, TrendingUp } from 'lucide-react';
import { Project } from '../types';
import { getProjectForecast } from '../services/gemini';

interface ProjectTrackerProps {
  projects: Project[];
  formatMoney: (val: number, compact?: boolean, specificCurrencyCode?: string) => string;
}

export const ProjectTracker: React.FC<ProjectTrackerProps> = ({ projects, formatMoney }) => {
  const [forecastingId, setForecastingId] = useState<string | null>(null);
  const [forecasts, setForecasts] = useState<Record<string, string>>({});

  const handleForecast = async (project: Project) => {
    if (forecasts[project.id]) return;
    setForecastingId(project.id);
    const result = await getProjectForecast(project);
    setForecasts(prev => ({ ...prev, [project.id]: result }));
    setForecastingId(null);
  };

  return (
    <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-white/50 backdrop-blur-md">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Active Portfolio Ledger</h2>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-[0.3em] mt-2">Audit-Ready Financial Data</p>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex -space-x-3">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="w-10 h-10 rounded-full border-4 border-white bg-slate-200 flex items-center justify-center text-[10px] font-black ring-1 ring-slate-100 shadow-sm">PM</div>
            ))}
          </div>
          <div className="h-10 w-[1px] bg-slate-100" />
          <div className="flex items-center gap-3 text-xs text-slate-500 font-black uppercase tracking-widest bg-slate-50 px-6 py-3 rounded-2xl border border-slate-100">
            <ShieldCheck size={18} className="text-indigo-600" />
            Integrity Sync v2
          </div>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50/50 text-slate-400 text-[11px] font-black uppercase tracking-[0.2em]">
            <tr>
              <th className="px-10 py-8">Metadata & Location</th>
              <th className="px-10 py-8">Accountability</th>
              <th className="px-10 py-8">Trust Layer</th>
              <th className="px-10 py-8">Financial Tranche</th>
              <th className="px-10 py-8">Audit AI</th>
              <th className="px-10 py-8 text-right">Progress</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {projects.map((project) => {
              const utilPercent = (project.utilized / project.allocated) * 100;
              const hasForecast = !!forecasts[project.id];
              const trustScore = project.trustScore || 85;

              return (
                <tr key={project.id} className="hover:bg-slate-50/30 transition-all group cursor-default">
                  <td className="px-10 py-8">
                    <div className="flex items-center gap-4">
                       <div className={`w-12 h-12 rounded-[18px] flex items-center justify-center transition-all ${
                         project.isDirty ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600'
                       }`}>
                         {project.isDirty ? <WifiOff size={22} /> : <Wifi size={22} />}
                       </div>
                       <div>
                        <div className="font-black text-slate-900 text-sm uppercase tracking-tight">{project.name}</div>
                        <div className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-widest">{project.sector} • {project.id}</div>
                       </div>
                    </div>
                  </td>
                  <td className="px-10 py-8">
                    <div className="flex flex-col gap-2">
                      <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border w-fit shadow-sm ${
                        project.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 
                        project.status === 'At Risk' ? 'bg-red-50 text-red-700 border-red-100' :
                        'bg-slate-50 text-slate-500 border-slate-100'
                      }`}>
                        {project.status}
                      </span>
                      <div className="flex items-center gap-2 text-[10px] font-black text-slate-400">
                        <Camera size={12} /> {project.evidence.length} Evidence Logs
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-8">
                    <div className="flex flex-col gap-2">
                       <div className="flex items-center gap-2 text-[11px] font-black text-slate-900 uppercase tracking-tight">
                        <ShieldCheck size={14} className={trustScore > 70 ? 'text-indigo-500' : 'text-slate-300'} />
                        {trustScore}% Score
                       </div>
                       <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className={`h-full transition-all duration-700 ${trustScore > 80 ? 'bg-indigo-500' : trustScore > 50 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${trustScore}%` }} />
                       </div>
                    </div>
                  </td>
                  <td className="px-10 py-8 min-w-[220px]">
                    <div className="flex flex-col space-y-2.5">
                      <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        <span>{formatMoney(project.allocated, true, project.currency)}</span>
                        <span className="text-indigo-600">{formatMoney(project.utilized, true, project.currency)}</span>
                      </div>
                      <div className="relative h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="absolute h-full bg-indigo-600 rounded-full group-hover:scale-y-125 transition-transform origin-left" 
                          style={{ width: `${utilPercent}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-8">
                    {hasForecast ? (
                      <div className="flex items-center gap-3 animate-in fade-in slide-in-from-left-4">
                        <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100">
                           <TrendingUp size={16} />
                        </div>
                        <span className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em]">Verified</span>
                      </div>
                    ) : (
                      <button 
                        onClick={() => handleForecast(project)}
                        disabled={forecastingId === project.id}
                        className="flex items-center gap-3 text-[10px] font-black text-slate-400 hover:text-indigo-600 transition-all uppercase tracking-widest active:scale-95 disabled:opacity-30"
                      >
                        {forecastingId === project.id ? (
                          <Loader2 size={16} className="animate-spin text-indigo-500" />
                        ) : (
                          <Sparkles size={16} className="text-indigo-400" />
                        )}
                        Audit Engine
                      </button>
                    )}
                  </td>
                  <td className="px-10 py-8 text-right">
                    <div className="text-xl font-black text-slate-900 tracking-tighter">{project.completionPercentage}%</div>
                    <div className="text-[9px] font-black text-slate-400 uppercase mt-1">Completion</div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
