
import React, { useState } from 'react';
import { 
  Users, 
  Briefcase, 
  ChevronRight, 
  CheckCircle2, 
  BarChart3, 
  MapPin, 
  ShieldCheck, 
  AlertCircle, 
  ArrowRight,
  Sparkles,
  Zap,
  Target,
  X,
  Trophy,
  MousePointer2,
  FileText,
  Info,
  Layers,
  Fingerprint
} from 'lucide-react';

interface TutorialStep {
  title: string;
  description: string;
  icon: React.ReactNode;
  practiceTitle?: string;
  practiceTask?: () => React.ReactNode;
}

interface TutorialTrack {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  steps: TutorialStep[];
}

export const Tutorials: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [activeTrack, setActiveTrack] = useState<'stakeholder' | 'manager'>('stakeholder');
  const [completedSteps, setCompletedSteps] = useState<Record<string, Set<number>>>({
    stakeholder: new Set(),
    manager: new Set()
  });
  const [activePracticeIdx, setActivePracticeIdx] = useState<number | null>(null);
  const [practiceSuccess, setPracticeSuccess] = useState(false);

  const toggleStep = (idx: number) => {
    setCompletedSteps(prev => {
      const next = new Set(prev[activeTrack]);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return { ...prev, [activeTrack]: next };
    });
  };

  const startPractice = (idx: number) => {
    setActivePracticeIdx(idx);
    setPracticeSuccess(false);
  };

  const handlePracticeSuccess = () => {
    setPracticeSuccess(true);
    setTimeout(() => {
      if (activePracticeIdx !== null) {
        toggleStep(activePracticeIdx);
        setActivePracticeIdx(null);
      }
    }, 1500);
  };

  const tracks: Record<'stakeholder' | 'manager', TutorialTrack> = {
    stakeholder: {
      id: 'stakeholder',
      title: 'Stakeholder Track',
      subtitle: 'Monitoring for transparency and impact.',
      icon: <Users className="text-blue-600" />,
      steps: [
        {
          title: 'High-Level Monitoring',
          description: 'Use the Dashboard to view total fund allocation across all sectors. Spot trends in disbursement vs. actual utilization.',
          icon: <BarChart3 size={20} />,
          practiceTitle: 'Analyze Sector Weights',
          practiceTask: () => (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">Which sector has the highest allocation weight in our current mock data?</p>
              <div className="grid grid-cols-2 gap-2">
                {['Infrastructure', 'Energy', 'Education', 'Environment'].map(s => (
                  <button 
                    key={s} 
                    onClick={() => s === 'Infrastructure' ? handlePracticeSuccess() : null}
                    className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold hover:bg-blue-50 hover:border-blue-200 transition-all"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )
        },
        {
          title: 'Risk & Audit Response',
          description: 'Review AI-generated alerts. If a project has a "Discrepancy" alert, investigate the vendor ID immediately.',
          icon: <AlertCircle size={20} />,
          practiceTitle: 'Spot the Anomaly',
          practiceTask: () => (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">Click the suspicious entry in this mock ledger:</p>
              <div className="space-y-2">
                {[
                  { id: 'V-102', amt: '$50,000', label: 'Valid' },
                  { id: 'V-103', amt: '$50,000', label: 'Valid' },
                  { id: 'V-102', amt: '$50,000', label: 'Duplicate!' }
                ].map((item, i) => (
                  <button 
                    key={i} 
                    onClick={() => item.label === 'Duplicate!' ? handlePracticeSuccess() : null}
                    className="w-full p-3 bg-white border border-slate-100 rounded-lg flex justify-between items-center hover:bg-red-50 hover:border-red-200 transition-all"
                  >
                    <span className="text-xs font-mono">{item.id}</span>
                    <span className="text-xs font-bold">{item.amt}</span>
                  </button>
                ))}
              </div>
            </div>
          )
        },
        {
          title: 'Verifying Ground Truth',
          description: 'Access the "Verifications" view to see GPS-tagged proof of work.',
          icon: <ShieldCheck size={20} />,
          practiceTitle: 'Validate GPS Ping',
          practiceTask: () => (
            <div className="h-40 bg-slate-100 rounded-2xl relative flex items-center justify-center overflow-hidden">
               <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:10px_10px]" />
               <button 
                onClick={handlePracticeSuccess}
                className="relative bg-blue-600 p-2 rounded-full text-white animate-pulse shadow-lg shadow-blue-200"
               >
                 <MapPin size={24} />
               </button>
               <p className="absolute bottom-4 text-[10px] font-bold text-slate-400">Click the active GPS node to verify</p>
            </div>
          )
        }
      ]
    },
    manager: {
      id: 'manager',
      title: 'Project Manager Track',
      subtitle: 'Logging progress and securing tranches.',
      icon: <Briefcase className="text-indigo-600" />,
      steps: [
        {
          title: 'Milestone Reporting',
          description: 'When a project milestone is reached, update the completion percentage to trigger the next release.',
          icon: <Target size={20} />,
          practiceTitle: 'Update Progress',
          practiceTask: () => (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">Slide to 100% to trigger completion audit:</p>
              <input 
                type="range" 
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600" 
                onChange={(e) => e.target.value === '100' && handlePracticeSuccess()}
              />
              <div className="flex justify-between text-[10px] font-bold text-slate-400">
                <span>0%</span>
                <span>100%</span>
              </div>
            </div>
          )
        },
        {
          title: 'GPS-Tagged Verification',
          description: 'Use the GeoVeriFi mobile companion to submit on-ground photos with GPS meta-data.',
          icon: <MapPin size={20} />
        },
        {
          title: 'Resource Utilization',
          description: 'Log every dollar spent on materials. Match entries to physical progress to avoid AI overrides.',
          icon: <Zap size={20} />
        }
      ]
    }
  };

  const currentTrack = tracks[activeTrack];
  const progressPercent = Math.round((completedSteps[activeTrack].size / currentTrack.steps.length) * 100);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Header */}
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">System Instructions & Guides</h2>
          <p className="text-slate-500 text-sm">Detailed indications and procedural tutorials for all platform functions.</p>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
          <X size={20} />
        </button>
      </div>

      {/* Role Toggle & Progress */}
      <div className="flex flex-col lg:flex-row gap-6 items-center">
        <div className="grid grid-cols-2 gap-4 w-full max-w-xl p-1 bg-slate-100 rounded-2xl">
          <button 
            onClick={() => setActiveTrack('stakeholder')}
            className={`flex items-center justify-center gap-3 py-4 rounded-xl font-bold text-sm transition-all ${
              activeTrack === 'stakeholder' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Users size={20} /> Stakeholder Guide
          </button>
          <button 
            onClick={() => setActiveTrack('manager')}
            className={`flex items-center justify-center gap-3 py-4 rounded-xl font-bold text-sm transition-all ${
              activeTrack === 'manager' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Briefcase size={20} /> Manager Guide
          </button>
        </div>

        <div className="flex-1 w-full bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-6">
           <div className="relative w-12 h-12 flex items-center justify-center">
             <svg className="w-full h-full transform -rotate-90">
               <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-slate-100" />
               <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="4" fill="transparent" strokeDasharray={125} strokeDashoffset={125 - (125 * progressPercent) / 100} className="text-blue-600 transition-all duration-1000" />
             </svg>
             <span className="absolute text-[10px] font-black text-slate-700">{progressPercent}%</span>
           </div>
           <div>
             <h4 className="text-sm font-bold text-slate-800">Procedural Knowledge</h4>
             <p className="text-xs text-slate-500">{completedSteps[activeTrack].size} of {currentTrack.steps.length} modules completed</p>
           </div>
           {progressPercent === 100 && (
             <div className="ml-auto flex items-center gap-2 bg-green-50 text-green-700 px-3 py-1.5 rounded-lg border border-green-100 animate-bounce">
               <Trophy size={16} />
               <span className="text-xs font-bold">Certified!</span>
             </div>
           )}
        </div>
      </div>

      {/* Track Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm space-y-6 sticky top-24">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center">
                {currentTrack.icon}
              </div>
              <div>
                <h3 className="font-bold text-slate-900 leading-tight">{currentTrack.title} Indications</h3>
                <p className="text-slate-400 text-[10px] uppercase font-black tracking-widest">{activeTrack}</p>
              </div>
            </div>
            
            {activePracticeIdx !== null ? (
              <div className="pt-4 border-t border-slate-100 animate-in slide-in-from-top-2">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-xs font-black uppercase text-blue-600 flex items-center gap-2">
                    <MousePointer2 size={14} /> Interactive Simulation: {currentTrack.steps[activePracticeIdx].practiceTitle}
                  </h4>
                  <button onClick={() => setActivePracticeIdx(null)} className="text-slate-400 hover:text-slate-600">
                    <X size={14} />
                  </button>
                </div>
                
                {practiceSuccess ? (
                  <div className="py-8 text-center space-y-3 animate-in zoom-in-95">
                    <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto">
                      <CheckCircle2 size={24} />
                    </div>
                    <p className="text-sm font-bold text-slate-700">Competency Verified</p>
                  </div>
                ) : (
                  currentTrack.steps[activePracticeIdx].practiceTask?.()
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100/50">
                  <h4 className="text-xs font-bold text-blue-800 flex items-center gap-2 mb-2">
                    <Info size={14} /> System Symbols
                  </h4>
                  <div className="space-y-2">
                    {[
                      { icon: <ShieldCheck size={14} className="text-blue-600" />, label: "Immutable Ledger Confirmed" },
                      { icon: <MapPin size={14} className="text-green-600" />, label: "GPS Verification Active" },
                      { icon: <Zap size={14} className="text-amber-600" />, label: "AI Anomaly Threshold" }
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-2 text-[10px] text-slate-500 font-medium">
                        {item.icon} {item.label}
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="space-y-2">
                   <button className="w-full bg-white border border-slate-200 text-slate-700 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-slate-50 transition-all active:scale-95">
                     <FileText size={18} /> Download User Manual (PDF)
                   </button>
                   <button className="w-full bg-white border border-slate-200 text-slate-700 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-slate-50 transition-all active:scale-95">
                     <Layers size={18} /> System Workflow Graph
                   </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-900 p-6 rounded-2xl mb-8 flex items-center gap-4 text-white">
            <Fingerprint className="text-blue-400" size={32} />
            <div>
              <h4 className="font-bold">Instructions for Operating the Ledger</h4>
              <p className="text-xs text-slate-400">All interactions with the accountability modules are logged and signed.</p>
            </div>
          </div>

          {currentTrack.steps.map((step, idx) => {
            const isCompleted = completedSteps[activeTrack].has(idx);
            const isPracticing = activePracticeIdx === idx;

            return (
              <div 
                key={idx} 
                className={`bg-white p-6 rounded-2xl border transition-all flex gap-6 group relative overflow-hidden ${
                  isCompleted ? 'border-green-100 bg-green-50/20' : 
                  isPracticing ? 'border-blue-300 ring-4 ring-blue-50' : 
                  'border-slate-100 hover:border-blue-200 shadow-sm'
                }`}
              >
                {isCompleted && (
                  <div className="absolute top-0 right-0 w-16 h-16 pointer-events-none">
                    <div className="absolute top-2 right-2 text-green-500">
                      <CheckCircle2 size={20} />
                    </div>
                  </div>
                )}
                
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                  isCompleted ? 'bg-green-100 text-green-600' : 
                  'bg-slate-50 text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600'
                }`}>
                  {step.icon}
                </div>
                
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <h4 className={`font-bold transition-colors ${isCompleted ? 'text-green-800' : 'text-slate-800'}`}>
                      {step.title}
                    </h4>
                    {!isCompleted && (
                      <span className="text-[10px] font-black text-slate-300 uppercase">Module {idx + 1}</span>
                    )}
                  </div>
                  <p className={`text-sm leading-relaxed ${isCompleted ? 'text-green-600/70' : 'text-slate-500'}`}>
                    {step.description}
                  </p>
                  
                  {!isCompleted && (
                    <div className="flex gap-4 mt-4">
                      {step.practiceTask && (
                        <button 
                          onClick={() => startPractice(idx)}
                          className={`text-xs font-black uppercase flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                            isPracticing ? 'bg-blue-600 text-white' : 'text-blue-600 bg-blue-50 hover:bg-blue-100'
                          }`}
                        >
                          <MousePointer2 size={12} /> Test Understanding
                        </button>
                      )}
                      <button 
                        onClick={() => toggleStep(idx)}
                        className="text-[10px] font-bold text-slate-400 hover:text-slate-600 underline underline-offset-4"
                      >
                        Mark as Read
                      </button>
                    </div>
                  )}
                </div>
                
                <div className="self-center hidden md:block">
                  <div className={`p-2 rounded-lg transition-all ${
                    isCompleted ? 'text-green-400' : 'text-slate-200 group-hover:text-blue-400 group-hover:translate-x-1'
                  }`}>
                    <ArrowRight size={20} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
