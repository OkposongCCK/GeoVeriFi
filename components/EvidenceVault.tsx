
import React, { useState } from 'react';
import { Camera, ShieldCheck, MapPin, Clock, Upload, X, CheckCircle2, Loader2, FileText, Image as ImageIcon, Download } from 'lucide-react';
import { Project, Evidence, UserRole } from '../types';

interface EvidenceVaultProps {
  project: Project;
  userRole: UserRole;
  onUpload: (evidence: Omit<Evidence, 'id' | 'verified'>) => void;
  onClose: () => void;
}

export const EvidenceVault: React.FC<EvidenceVaultProps> = ({ project, userRole, onUpload, onClose }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const isPM = userRole === 'ProjectManager';
  const isStakeholder = userRole === 'Stakeholder';

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    simulateUpload(file);
  };

  const simulateUpload = async (file: File) => {
    setIsUploading(true);
    // Simulate reading file and getting GPS
    await new Promise(r => setTimeout(r, 1500));
    
    const newEvidence: Omit<Evidence, 'id' | 'verified'> = {
      type: file.type.includes('image') ? 'Photo' : 'Document',
      url: 'base64_simulated_data',
      timestamp: new Date().toISOString(),
      location: project.location,
      uploadedBy: 'Current User'
    };

    onUpload(newEvidence);
    setIsUploading(false);
  };

  const handleDownload = (evidence: Evidence) => {
    // Simulated download logic
    const link = document.createElement('a');
    link.href = '#'; // In a real app, this would be ev.url
    link.download = `${evidence.id}-${evidence.type}.dat`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 rounded-[32px] overflow-hidden border border-slate-200 shadow-2xl animate-in fade-in duration-300">
      <div className="p-8 bg-white border-b border-slate-100 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <ShieldCheck size={28} />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-800 tracking-tight">Evidence Vault</h2>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">{project.name}</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
          <X size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-8 space-y-8 scrollbar-hide">
        {/* Upload Area - Only for Project Managers */}
        {isPM && (
          <div 
            onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => { e.preventDefault(); setDragActive(false); if(e.dataTransfer.files[0]) simulateUpload(e.dataTransfer.files[0]); }}
            className={`relative border-2 border-dashed rounded-[32px] p-12 transition-all flex flex-col items-center justify-center text-center group ${
              dragActive ? 'border-indigo-500 bg-indigo-50/50 scale-[0.99]' : 'border-slate-200 bg-white hover:border-indigo-300'
            }`}
          >
            {isUploading ? (
              <div className="space-y-4 animate-pulse">
                <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mx-auto" />
                <p className="text-sm font-bold text-slate-700 uppercase tracking-widest">Encrypting Ground Data...</p>
              </div>
            ) : (
              <>
                <div className="w-16 h-16 bg-indigo-50 rounded-[24px] flex items-center justify-center text-indigo-600 mb-4 group-hover:scale-110 transition-transform">
                  <Camera size={32} />
                </div>
                <h4 className="text-lg font-black text-slate-800">Submit Verification</h4>
                <p className="text-xs text-slate-500 mt-2 max-w-[240px] mx-auto leading-relaxed">
                  Drag and drop ground photos or documents. GPS and timestamps are automatically extracted for audit.
                </p>
                <label className="mt-6 cursor-pointer bg-slate-900 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all active:scale-95 shadow-xl">
                  Choose File
                  <input type="file" className="hidden" onChange={handleFileUpload} accept="image/*,.pdf" />
                </label>
              </>
            )}
          </div>
        )}

        {/* Informational Header for Stakeholders */}
        {isStakeholder && (
          <div className="bg-indigo-900 rounded-[32px] p-8 text-white flex items-center gap-6 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-700">
              <ShieldCheck size={120} />
            </div>
            <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center shrink-0">
              <Clock size={32} className="text-blue-300" />
            </div>
            <div className="relative z-10">
              <h3 className="text-lg font-black uppercase tracking-tight">Audit Archive</h3>
              <p className="text-sm text-indigo-200 leading-relaxed font-medium">
                Review and download immutable ground truth evidence. All items are cryptographically signed and GPS-verified.
              </p>
            </div>
          </div>
        )}

        {/* Evidence Feed */}
        <div className="space-y-4">
          <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
            <Clock size={12} /> Audit Trail Timeline
          </h3>
          
          {project.evidence.length === 0 ? (
            <div className="py-20 text-center opacity-40">
              <FileText size={48} className="mx-auto mb-4" />
              <p className="text-sm font-bold">No evidence logged yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {project.evidence.map(ev => (
                <div key={ev.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm group hover:border-indigo-200 transition-all relative overflow-hidden">
                   <div className="flex gap-4">
                      <div className="w-16 h-16 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 shrink-0">
                        {ev.type === 'Photo' ? <ImageIcon size={24} /> : <FileText size={24} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start">
                           <span className="text-[10px] font-black text-indigo-600 uppercase tracking-tight bg-indigo-50 px-2 py-0.5 rounded">
                             {ev.type}
                           </span>
                           {ev.verified && <CheckCircle2 size={16} className="text-green-500" />}
                        </div>
                        <p className="text-xs font-bold text-slate-800 mt-1 truncate">{ev.id}</p>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold">
                             <MapPin size={10} /> {ev.location.lat.toFixed(2)}, {ev.location.lng.toFixed(2)}
                          </div>
                          {isStakeholder && (
                            <button 
                              onClick={() => handleDownload(ev)}
                              className="text-indigo-600 hover:text-indigo-800 p-1 rounded-lg hover:bg-indigo-50 transition-colors"
                              title="Download for Audit"
                            >
                              <Download size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                   </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
