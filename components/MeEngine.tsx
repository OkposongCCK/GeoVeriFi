
import React, { useState, useEffect } from 'react';
import { Target, TrendingUp, Info, Zap, Award, X, Loader2, Sparkles, MessageSquare } from 'lucide-react';
import { Project } from '../types';
import { getMeEvaluation } from '../services/gemini';

interface MeEngineProps {
  project: Project;
  onClose: () => void;
}

export const MeEngine: React.FC<MeEngineProps> = ({ project, onClose }) => {
  const [evaluation, setEvaluation] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchEval = async () => {
      setIsLoading(true);
      const res = await getMeEvaluation(project);
      setEvaluation(res);
      setIsLoading(false);
    };
    fetchEval();
  }, [project.id]);

  return (
    <div className="flex flex-col h-full bg-slate-50 rounded-[32px] overflow-hidden border border-slate-200 shadow-2xl animate-in fade-in duration-300">
      <div className="p-8 bg-white border-b border-slate-100 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
            <Target size={28} />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-800 tracking-tight">Impact & M&E Engine</h2>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">{project.name}</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
          <X size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-8 space-y-8 scrollbar-hide">
        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {project.meMetrics.map((metric, i) => {
            const progress = (metric.actual / metric.target) * 100;
            return (
              <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
                  <TrendingUp size={64} />
                </div>
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">{metric.kpiName}</h4>
                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-3xl font-black text-slate-900">{metric.actual.toLocaleString()}</span>
                  <span className="text-xs font-bold text-slate-400">/ {metric.target.toLocaleString()} {metric.unit}</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                   <div className="h-full bg-emerald-500 rounded-full transition-all duration-1000" style={{ width: `${Math.min(100, progress)}%` }} />
                </div>
                <p className="text-[10px] font-bold text-emerald-600 mt-2 uppercase tracking-tighter">
                  {progress >= 100 ? 'Target Achieved' : `${Math.round(progress)}% of goal reached`}
                </p>
              </div>
            );
          })}
        </div>

        {/* AI Insight Section */}
        <div className="bg-slate-900 rounded-[32px] p-8 text-white relative overflow-hidden group">
          <div className="absolute -right-8 -top-8 p-12 opacity-10 rotate-12 group-hover:scale-110 transition-transform duration-1000">
            <Sparkles size={160} />
          </div>
          
          <div className="flex items-center gap-3 mb-6 relative z-10">
            <Zap className="text-blue-400" size={24} />
            <h3 className="text-lg font-black uppercase tracking-widest">AI Impact Evaluation</h3>
          </div>

          <div className="relative z-10 min-h-[200px] flex flex-col justify-center">
            {isLoading ? (
              <div className="flex flex-col items-center gap-4 py-12">
                <Loader2 size={32} className="text-blue-400 animate-spin" />
                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Synthesizing social performance...</p>
              </div>
            ) : (
              <div className="space-y-6">
                 <div className="prose prose-invert prose-sm max-w-none text-slate-300 font-medium leading-relaxed whitespace-pre-wrap">
                   {evaluation}
                 </div>
                 <div className="flex gap-4 pt-4 border-t border-white/10">
                    <div className="flex items-center gap-2 text-xs font-black uppercase text-emerald-400">
                      <Award size={16} /> Delivery Confidence: High
                    </div>
                    <div className="flex items-center gap-2 text-xs font-black uppercase text-blue-400">
                      <TrendingUp size={16} /> Impact Velocity: Stable
                    </div>
                 </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 flex items-center gap-4">
           <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400">
             <MessageSquare size={24} />
           </div>
           <div className="flex-1">
              <h4 className="text-xs font-black text-slate-800 uppercase tracking-tight">Auditor Evaluation Requested</h4>
              <p className="text-[10px] text-slate-500 mt-0.5">Physical milestone verification is scheduled for PRJ-001 by regional evaluator.</p>
           </div>
           <button className="text-[10px] font-black uppercase tracking-widest text-emerald-600 hover:underline">Verify Sync</button>
        </div>
      </div>
    </div>
  );
};
