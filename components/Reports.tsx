
import React, { useState } from 'react';
import { 
  FileText, 
  Send, 
  ChevronRight, 
  X, 
  Loader2, 
  Sparkles, 
  Download, 
  ClipboardCheck,
  CheckCircle2,
  PieChart,
  ShieldCheck,
  TrendingUp,
  Target
} from 'lucide-react';
import { Project, FinancialAlert, Currency } from '../types';
import { generateStakeholderReport } from '../services/gemini';

interface ReportsProps {
  projects: Project[];
  alerts: FinancialAlert[];
  currency: Currency;
  formatMoney: (val: number, compact?: boolean) => string;
  onClose: () => void;
  onShowToast: (msg: string) => void;
}

export const Reports: React.FC<ReportsProps> = ({ projects, alerts, currency, formatMoney, onClose, onShowToast }) => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [reportContent, setReportContent] = useState<string | null>(null);

  const handleGenerateReport = async () => {
    if (!selectedProject) return;
    setIsGenerating(true);
    setReportContent(null);
    
    const projectAlerts = alerts.filter(a => a.message.includes(selectedProject.name) || a.type === 'Anomaly');
    
    // Inject currency context for AI report generation
    const report = await generateStakeholderReport(selectedProject, projectAlerts, currency.code);
    setReportContent(report);
    setIsGenerating(false);
  };

  const copyToClipboard = () => {
    if (reportContent) {
      navigator.clipboard.writeText(reportContent);
      onShowToast("Report copied to clipboard.");
    }
  };

  const simulateSend = () => {
    onShowToast("Report transmitted to stakeholder portal.");
    setReportContent(null);
    setSelectedProject(null);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Header */}
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Stakeholder Reporting</h2>
          <p className="text-slate-500 text-sm">Generate and transmit AI-powered accountability reports in <b>{currency.name}</b>.</p>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
          <X size={20} />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Project Selector */}
        <div className="lg:col-span-1 space-y-4">
          <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2">Portfolio Directory</h3>
          <div className="space-y-2">
            {projects.map(p => (
              <button
                key={p.id}
                onClick={() => { setSelectedProject(p); setReportContent(null); }}
                className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between group ${
                  selectedProject?.id === p.id 
                    ? 'bg-slate-900 border-slate-900 text-white shadow-xl' 
                    : 'bg-white border-slate-100 text-slate-700 hover:border-blue-200 hover:bg-blue-50/20'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    selectedProject?.id === p.id ? 'bg-blue-600' : 'bg-slate-100 text-slate-400'
                  }`}>
                    <FileText size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold">{p.name}</h4>
                    <p className="text-[10px] text-slate-400 uppercase font-black tracking-tight mt-0.5">
                      {p.sector} • {p.completionPercentage}% Complete
                    </p>
                  </div>
                </div>
                <ChevronRight size={16} className={selectedProject?.id === p.id ? 'text-blue-400' : 'text-slate-200 group-hover:text-blue-400'} />
              </button>
            ))}
          </div>
        </div>

        {/* Report Preview / Generation */}
        <div className="lg:col-span-2 space-y-6">
          {!selectedProject ? (
            <div className="bg-white border-2 border-dashed border-slate-200 rounded-[32px] h-[500px] flex flex-col items-center justify-center text-center p-8 space-y-4">
               <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300">
                 <ClipboardCheck size={32} />
               </div>
               <div>
                 <h4 className="text-lg font-bold text-slate-700">Audit Intelligence Ready</h4>
                 <p className="text-sm text-slate-400 max-w-xs mx-auto">Select a project to synthesize its financial tranches and ground verifications into a stakeholder transmittal.</p>
               </div>
            </div>
          ) : (
            <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden flex flex-col h-full min-h-[600px] animate-in slide-in-from-right-4">
              {/* Header Info */}
              <div className="p-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="bg-slate-900 p-2 rounded-lg text-white">
                    <Target size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{selectedProject.name}</h3>
                    <p className="text-[10px] text-slate-400 font-black uppercase">Report Draft ({currency.code})</p>
                  </div>
                </div>
                {!reportContent && !isGenerating && (
                  <button 
                    onClick={handleGenerateReport}
                    className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all flex items-center gap-2 active:scale-95"
                  >
                    <Sparkles size={16} />
                    Synthesize Report
                  </button>
                )}
              </div>

              {/* Content Area */}
              <div className="flex-1 p-8 overflow-y-auto">
                {isGenerating ? (
                  <div className="h-full flex flex-col items-center justify-center space-y-4">
                    <Loader2 size={40} className="text-blue-600 animate-spin" />
                    <div className="text-center">
                      <p className="text-sm font-bold text-slate-700">Analyzing Financial Integrity...</p>
                      <p className="text-xs text-slate-400 mt-1">Converting tranches to <b>{currency.name}</b> and drafting summary.</p>
                    </div>
                  </div>
                ) : reportContent ? (
                  <div className="prose prose-slate max-w-none animate-in fade-in zoom-in-95">
                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 mb-8 flex items-center gap-6">
                       <div className="flex-1 text-center">
                         <div className="text-[10px] font-black uppercase text-slate-400 mb-1">Utilization</div>
                         <div className="text-lg font-black text-slate-800">
                           {formatMoney(selectedProject.utilized)}
                         </div>
                       </div>
                       <div className="w-[1px] h-8 bg-slate-200" />
                       <div className="flex-1 text-center">
                         <div className="text-[10px] font-black uppercase text-slate-400 mb-1">Authenticity</div>
                         <div className="text-lg font-black text-green-600 flex items-center justify-center gap-1">
                           <ShieldCheck size={18} /> Verified
                         </div>
                       </div>
                       <div className="w-[1px] h-8 bg-slate-200" />
                       <div className="flex-1 text-center">
                         <div className="text-[10px] font-black uppercase text-slate-400 mb-1">System Risk</div>
                         <div className="text-lg font-black text-blue-600">Secure</div>
                       </div>
                    </div>
                    <div className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-medium">
                      {reportContent}
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40">
                    <div className="p-4 bg-slate-50 rounded-full">
                      <FileText size={48} className="text-slate-300" />
                    </div>
                    <p className="text-xs font-black uppercase tracking-widest text-slate-400">Select project and generate report</p>
                  </div>
                )}
              </div>

              {/* Action Footer */}
              {reportContent && (
                <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
                  <div className="flex gap-2">
                    <button 
                      onClick={copyToClipboard}
                      className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-[10px] font-black uppercase tracking-tight hover:bg-slate-100 transition-all flex items-center gap-2"
                    >
                      <ClipboardCheck size={14} />
                      Copy Draft
                    </button>
                    <button className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-[10px] font-black uppercase tracking-tight hover:bg-slate-100 transition-all flex items-center gap-2">
                      <Download size={14} />
                      PDF Export
                    </button>
                  </div>
                  <button 
                    onClick={simulateSend}
                    className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-bold text-sm shadow-xl hover:bg-slate-800 transition-all flex items-center gap-2 active:scale-95"
                  >
                    <Send size={16} />
                    Transmit Report
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
