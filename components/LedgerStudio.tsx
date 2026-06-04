
import React, { useState, useMemo } from 'react';
import { 
  X, 
  Grid3X3, 
  Sparkles, 
  Download, 
  ChevronDown, 
  Filter, 
  ArrowUpDown, 
  Search,
  MessageSquare,
  Send,
  Loader2,
  Table as TableIcon,
  Calculator
} from 'lucide-react';
import { Project } from '../types';
import { GoogleGenAI } from "@google/genai";

interface LedgerStudioProps {
  projects: Project[];
  formatMoney: (val: number, compact?: boolean) => string;
  onClose: () => void;
  onShowToast: (msg: string) => void;
}

export const LedgerStudio: React.FC<LedgerStudioProps> = ({ projects, formatMoney, onClose, onShowToast }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [smartAnalysis, setSmartAnalysis] = useState<Record<string, string>>({});
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);

  const filteredData = useMemo(() => {
    return projects.filter(p => 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.sector.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [projects, searchQuery]);

  const handleSmartAnalyze = async (project: Project) => {
    setAnalyzingId(project.id);
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `Interpret the following project data as an financial auditor. Be concise.
      Project: ${project.name}
      Budget: $${project.totalBudget.toLocaleString()} (USD Base)
      Utilized: $${project.utilized.toLocaleString()} (USD Base)
      Completion: ${project.completionPercentage}%
      Status: ${project.status}

      Output 3 short bullet points:
      1. Financial integrity check
      2. Pacing analysis
      3. Next recommended action
    `;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });
      setSmartAnalysis(prev => ({ ...prev, [project.id]: response.text || "No analysis available" }));
    } catch (e) {
      onShowToast("AI Analysis failed.");
    } finally {
      setAnalyzingId(null);
    }
  };

  const handleExport = () => {
    onShowToast("Exporting ledger to .xlsx format...");
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Excel-style Header */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="bg-slate-900 px-6 py-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="bg-green-600 p-2 rounded-lg">
              <TableIcon size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold">Ledger Studio AI</h2>
              <p className="text-[10px] text-slate-400 font-mono">Multi-Currency Engine Active</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-700 transition-all text-blue-400">
              <Sparkles size={14} />
              Auto-Analyze Sheet
            </button>
            <button onClick={handleExport} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 transition-colors">
              <Download size={20} />
            </button>
            <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Spreadsheet Toolbar */}
        <div className="bg-slate-50 border-b border-slate-100 p-3 flex flex-wrap gap-2 items-center">
          <div className="relative flex-1 min-w-[300px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search project ledger..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-4 py-1.5 text-xs focus:ring-2 focus:ring-blue-500 outline-none font-medium"
            />
          </div>
          <div className="flex gap-2">
            <button className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 flex items-center gap-2 hover:bg-slate-100">
              <Filter size={12} /> Filter
            </button>
            <button className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 flex items-center gap-2 hover:bg-slate-100">
              <ArrowUpDown size={12} /> Sort
            </button>
            <div className="h-6 w-[1px] bg-slate-200 mx-1" />
            <button className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold flex items-center gap-2 hover:bg-blue-100 transition-all">
              <Calculator size={12} /> Magic Calc
            </button>
          </div>
        </div>

        {/* Spreadsheet Body */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1200px]">
            <thead className="bg-slate-50/50 border-b border-slate-100">
              <tr className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                <th className="px-6 py-4 border-r border-slate-100 w-12 text-center">#</th>
                <th className="px-6 py-4 border-r border-slate-100">Project Identifier</th>
                <th className="px-6 py-4 border-r border-slate-100">Total Budget</th>
                <th className="px-6 py-4 border-r border-slate-100">Utilized</th>
                <th className="px-6 py-4 border-r border-slate-100">Variance %</th>
                <th className="px-6 py-4 border-r border-slate-100">Completion</th>
                <th className="px-6 py-4 border-r border-slate-100">Audit Status</th>
                <th className="px-6 py-4 bg-blue-50/30">AI Insight (Magic Cell)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredData.map((project, idx) => {
                const variance = ((project.utilized / project.totalBudget) * 100).toFixed(1);
                return (
                  <tr key={project.id} className="group hover:bg-blue-50/10 transition-colors text-xs">
                    <td className="px-6 py-3 border-r border-slate-100 text-center font-mono text-slate-300">
                      {idx + 1}
                    </td>
                    <td className="px-6 py-3 border-r border-slate-100 font-bold text-slate-700">
                      {project.name}
                      <div className="text-[9px] text-slate-400 font-mono uppercase tracking-tighter">{project.id}</div>
                    </td>
                    <td className="px-6 py-3 border-r border-slate-100 font-mono text-slate-600">
                      {formatMoney(project.totalBudget, false)}
                    </td>
                    <td className="px-6 py-3 border-r border-slate-100 font-mono text-slate-600">
                      {formatMoney(project.utilized, false)}
                    </td>
                    <td className="px-6 py-3 border-r border-slate-100 font-mono">
                      <span className={parseFloat(variance) > 90 ? 'text-red-500 font-bold' : 'text-slate-500'}>
                        {variance}%
                      </span>
                    </td>
                    <td className="px-6 py-3 border-r border-slate-100">
                      <div className="flex items-center gap-2">
                        <div className="w-12 h-1 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-600" style={{ width: `${project.completionPercentage}%` }} />
                        </div>
                        <span className="text-[9px] font-black text-slate-400">{project.completionPercentage}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-3 border-r border-slate-100">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                        project.status === 'Active' ? 'bg-green-100 text-green-700' :
                        project.status === 'At Risk' ? 'bg-red-100 text-red-700' :
                        'bg-slate-100 text-slate-500'
                      }`}>
                        {project.status}
                      </span>
                    </td>
                    <td className="px-6 py-3 bg-blue-50/10 min-w-[300px]">
                      {smartAnalysis[project.id] ? (
                        <div className="text-[10px] text-slate-600 leading-relaxed font-medium animate-in fade-in">
                          {smartAnalysis[project.id]}
                        </div>
                      ) : (
                        <button 
                          onClick={() => handleSmartAnalyze(project)}
                          disabled={analyzingId === project.id}
                          className="flex items-center gap-2 text-[9px] font-black text-blue-600 hover:text-blue-800 uppercase tracking-widest disabled:opacity-50"
                        >
                          {analyzingId === project.id ? (
                            <Loader2 size={10} className="animate-spin" />
                          ) : (
                            <Sparkles size={10} />
                          )}
                          Analyze Row
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Spreadsheet Footer */}
        <div className="bg-slate-50 p-2 flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest border-t border-slate-100">
          <div className="flex items-center gap-4 px-4">
            <span>Ready</span>
            <span className="text-slate-300">|</span>
            <span>Count: {filteredData.length}</span>
            <span className="text-slate-300">|</span>
            <span className="text-blue-600">AI Context: Active</span>
          </div>
          <div className="px-4">
            Viewing: 100%
          </div>
        </div>
      </div>

      {/* Spreadsheet Insights Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 group hover:border-blue-200 transition-all cursor-pointer">
          <div className="bg-blue-50 p-3 rounded-xl text-blue-600 group-hover:scale-110 transition-transform">
            <MessageSquare size={20} />
          </div>
          <div>
            <h4 className="text-xs font-black uppercase text-slate-800 tracking-tight">Generate Executive Summary</h4>
            <p className="text-[10px] text-slate-400 mt-1">Convert current ledger view to stakeholder memo.</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 group hover:border-green-200 transition-all cursor-pointer">
          <div className="bg-green-50 p-3 rounded-xl text-green-600 group-hover:scale-110 transition-transform">
            <Send size={20} />
          </div>
          <div>
            <h4 className="text-xs font-black uppercase text-slate-800 tracking-tight">Push to Integrated Channels</h4>
            <p className="text-[10px] text-slate-400 mt-1">Transmit data tranches to Slack or MS Project.</p>
          </div>
        </div>
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 text-white group hover:bg-slate-800 transition-all cursor-pointer">
          <div className="bg-slate-800 p-3 rounded-xl text-blue-400 group-hover:scale-110 transition-transform">
            <Sparkles size={20} />
          </div>
          <div>
            <h4 className="text-xs font-black uppercase tracking-tight">Smart Query Ledger</h4>
            <p className="text-[10px] text-slate-400 mt-1">Ask natural language questions about this data.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
