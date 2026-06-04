
import React, { useState } from 'react';
import { 
  Plus, 
  X, 
  Target, 
  DollarSign, 
  Users, 
  ChevronRight, 
  ShieldCheck,
  Globe
} from 'lucide-react';
import { Project, User } from '../types';

interface ProjectCreatorProps {
  onClose: () => void;
  onCreate: (project: Project) => void;
  availablePMs: User[];
  onShowToast: (msg: string) => void;
}

export const ProjectCreator: React.FC<ProjectCreatorProps> = ({ onClose, onCreate, availablePMs, onShowToast }) => {
  const [formData, setFormData] = useState({
    name: '',
    sector: 'Infrastructure',
    budget: '',
    description: '',
    assignedPmId: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.assignedPmId) {
      onShowToast("Please assign a Project Manager.");
      return;
    }

    const newProject: Project = {
      id: `PRJ-${Math.floor(1000 + Math.random() * 9000)}`,
      name: formData.name,
      sector: formData.sector,
      totalBudget: parseFloat(formData.budget),
      allocated: parseFloat(formData.budget),
      disbursed: 0,
      utilized: 0,
      status: 'Planning',
      currency: 'USD',
      trustScore: 100,
      location: { lat: 0, lng: 0, address: 'Pending PM Input' },
      lastVerification: new Date().toISOString(),
      completionPercentage: 0,
      meMetrics: [],
      evidence: [],
      thread: [
        {
          id: 'init-1',
          senderId: 'system',
          senderRole: 'Admin',
          content: `Project initiated by Stakeholder. Assigned PM: ${availablePMs.find(u => u.id === formData.assignedPmId)?.email || 'Unassigned'}`,
          timestamp: new Date().toISOString(),
          isRead: false
        }
      ]
    };

    onCreate(newProject);
    onShowToast("Project Initiative created and PM notified.");
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-[40px] shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-300">
      <div className="p-8 bg-slate-900 text-white flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Plus size={28} />
          </div>
          <div>
            <h2 className="text-xl font-black tracking-tight uppercase">New Project Initiative</h2>
            <p className="text-[10px] text-blue-400 font-black tracking-[0.3em]">Governance Module v1.0</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400">
          <X size={24} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-10 space-y-8 scrollbar-hide">
        <div className="grid grid-cols-2 gap-8">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Project Name</label>
            <div className="relative">
              <Target className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input 
                required
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                placeholder="e.g. Rural Water Expansion"
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-[20px] focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold text-sm"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Sector Category</label>
            <div className="relative">
              <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <select 
                value={formData.sector}
                onChange={e => setFormData({...formData, sector: e.target.value})}
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-[20px] focus:ring-4 focus:ring-blue-500/10 outline-none appearance-none font-bold text-sm cursor-pointer"
              >
                <option>Infrastructure</option>
                <option>Energy</option>
                <option>Education</option>
                <option>Environment</option>
                <option>Healthcare</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Total Authorized Budget (USD)</label>
            <div className="relative">
              <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input 
                required
                type="number"
                value={formData.budget}
                onChange={e => setFormData({...formData, budget: e.target.value})}
                placeholder="0.00"
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-[20px] focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-mono font-bold text-sm"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Assign Project Manager</label>
            <div className="relative">
              <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <select 
                required
                value={formData.assignedPmId}
                onChange={e => setFormData({...formData, assignedPmId: e.target.value})}
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-[20px] focus:ring-4 focus:ring-blue-500/10 outline-none appearance-none font-bold text-sm cursor-pointer"
              >
                <option value="">Select implementer...</option>
                {availablePMs.map(pm => (
                  <option key={pm.id} value={pm.id}>{pm.organization} - {pm.email}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Mandate Description & Objectives</label>
          <textarea 
            required
            value={formData.description}
            onChange={e => setFormData({...formData, description: e.target.value})}
            rows={5}
            placeholder="Define the scope, primary beneficiaries, and expected outcomes..."
            className="w-full p-6 bg-slate-50 border border-slate-100 rounded-[32px] focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-sm leading-relaxed"
          />
        </div>

        <div className="p-6 bg-blue-50 rounded-[32px] border border-blue-100 flex gap-4">
           <ShieldCheck className="text-blue-600 shrink-0" />
           <p className="text-[11px] text-blue-800 font-bold leading-relaxed">
             Upon submission, this initiative will be logged on the platform. The assigned PM will be required to upload GPS-tagged site surveys and specific M&E metrics before the first disbursement can be authorized.
           </p>
        </div>

        <button 
          type="submit"
          className="w-full bg-slate-900 text-white py-5 rounded-[24px] font-black text-xs uppercase tracking-[0.3em] shadow-2xl hover:bg-slate-800 transition-all flex items-center justify-center gap-3 active:scale-95"
        >
          Initialize Accountability Ledger <ChevronRight size={18} />
        </button>
      </form>
    </div>
  );
};
