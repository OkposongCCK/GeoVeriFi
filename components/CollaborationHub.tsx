
import React, { useState, useRef, useEffect } from 'react';
import { 
  Users, 
  MessageSquare, 
  Send, 
  X, 
  CheckCircle2, 
  ShieldCheck, 
  TrendingUp, 
  AlertCircle, 
  UserCircle2, 
  Handshake, 
  Clock, 
  Award, 
  MoreVertical, 
  Zap, 
  Star,
  ThumbsUp
} from 'lucide-react';
import { Project, User, ProjectMessage } from '../types';

interface CollaborationHubProps {
  projects: Project[];
  currentUser: User;
  onClose: () => void;
  onUpdateProject: (id: string, updates: Partial<Project>) => void;
}

export const CollaborationHub: React.FC<CollaborationHubProps> = ({ projects, currentUser, onClose, onUpdateProject }) => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(projects[0] || null);
  const [msgInput, setMsgInput] = useState('');
  const [rating, setRating] = useState<number>(selectedProject?.deliveryRating || 0);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    setRating(selectedProject?.deliveryRating || 0);
  }, [selectedProject?.id]);

  const handleSendMessage = () => {
    if (!selectedProject || !msgInput.trim()) return;

    const newMessage: ProjectMessage = {
      id: `msg-${Date.now()}`,
      senderId: currentUser.id,
      senderRole: currentUser.role,
      content: msgInput,
      timestamp: new Date().toISOString(),
      isRead: false
    };

    onUpdateProject(selectedProject.id, {
      thread: [...(selectedProject.thread || []), newMessage]
    });
    
    setSelectedProject({
      ...selectedProject,
      thread: [...(selectedProject.thread || []), newMessage]
    });
    
    setMsgInput('');
  };

  const handleRate = (val: number) => {
    if (!selectedProject || currentUser.role !== 'Stakeholder') return;
    setRating(val);
    onUpdateProject(selectedProject.id, { deliveryRating: val });
  };

  const getTrustColor = (score: number) => {
    if (score >= 90) return 'text-emerald-500';
    if (score >= 70) return 'text-indigo-500';
    if (score >= 50) return 'text-amber-500';
    return 'text-red-500';
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 rounded-[40px] border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in duration-500">
      {/* Header */}
      <div className="bg-white px-10 py-8 border-b border-slate-100 flex items-center justify-between shadow-sm shrink-0">
        <div className="flex items-center gap-5">
          <div className="w-14 h-14 bg-indigo-600 rounded-[22px] flex items-center justify-center text-white shadow-2xl shadow-indigo-500/20">
            <Handshake size={32} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Alignment Bridge</h2>
            <p className="text-xs text-slate-400 font-black uppercase tracking-[0.2em]">Stakeholder-PM Direct Channel</p>
          </div>
        </div>
        <button onClick={onClose} className="p-3 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
          <X size={28} />
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Project Selector Sidebar */}
        <div className="w-80 bg-white border-r border-slate-100 flex flex-col shrink-0">
          <div className="p-8 border-b border-slate-50 bg-slate-50/50">
            <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.3em] mb-6">Portfolio Threads</h3>
            <div className="space-y-3">
              {projects.map(p => (
                <button 
                  key={p.id}
                  onClick={() => setSelectedProject(p)}
                  className={`w-full text-left p-5 rounded-[24px] border transition-all flex items-center gap-4 relative group ${
                    selectedProject?.id === p.id 
                      ? 'bg-slate-900 border-slate-900 text-white shadow-2xl translate-x-2' 
                      : 'bg-white border-slate-100 text-slate-600 hover:border-indigo-200'
                  }`}
                >
                  <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${p.trustScore > 80 ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-black truncate uppercase tracking-tight">{p.name}</p>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-[9px] font-black uppercase opacity-50">{p.id}</span>
                      <span className={`text-[9px] font-black uppercase ${getTrustColor(p.trustScore)}`}>{p.trustScore}% Score</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
          
          <div className="p-8 mt-auto">
             <div className="bg-indigo-900 rounded-[24px] p-6 text-white space-y-4 shadow-2xl relative overflow-hidden group">
                <div className="absolute -right-4 -top-4 opacity-10 group-hover:scale-110 transition-transform">
                  <Star size={80} fill="white" />
                </div>
                <div className="flex items-center gap-2 text-indigo-300 relative z-10">
                  <Zap size={18} fill="currentColor" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Trust Protocol</span>
                </div>
                <p className="text-[11px] text-indigo-100 leading-relaxed font-bold relative z-10">
                  Stakeholders: Rate the delivery quality to trigger AI-audited performance bonuses.
                </p>
             </div>
          </div>
        </div>

        {/* Interaction Area */}
        {selectedProject ? (
          <div className="flex-1 flex flex-col bg-white overflow-hidden relative">
            {/* Thread Header Info */}
            <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-white/90 backdrop-blur-2xl sticky top-0 z-10">
              <div className="flex items-center gap-5">
                <div className="w-12 h-12 rounded-[18px] bg-slate-100 flex items-center justify-center text-slate-400 ring-4 ring-slate-50">
                  <UserCircle2 size={36} />
                </div>
                <div>
                  <h4 className="text-lg font-black text-slate-800 flex items-center gap-3">
                    {currentUser.role === 'Stakeholder' ? 'Lead Project Manager' : 'Strategic Stakeholder'}
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                  </h4>
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">{selectedProject.name}</p>
                </div>
              </div>

              {/* Stakeholder Rating Module */}
              <div className="flex gap-6 items-center">
                {currentUser.role === 'Stakeholder' && (
                  <div className="flex flex-col items-end">
                    <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Rate Delivery</div>
                    <div className="flex gap-1.5">
                       {[1,2,3,4,5].map(star => (
                         <button 
                           key={star} 
                           onClick={() => handleRate(star)}
                           className={`transition-all hover:scale-125 ${star <= rating ? 'text-amber-500' : 'text-slate-200'}`}
                         >
                           <Star size={20} fill={star <= rating ? 'currentColor' : 'none'} />
                         </button>
                       ))}
                    </div>
                  </div>
                )}
                <div className="h-10 w-[1px] bg-slate-100 mx-2" />
                <button className="p-3 hover:bg-slate-100 rounded-2xl text-slate-400 transition-colors">
                  <MoreVertical size={24} />
                </button>
              </div>
            </div>

            {/* Trust Radar Stats */}
            <div className="grid grid-cols-4 border-b border-slate-50 bg-slate-50/20">
               {[
                 { label: 'Integrity', value: `${selectedProject.trustScore}%`, icon: <ShieldCheck size={16} className="text-indigo-500" /> },
                 { label: 'Verification', value: `${selectedProject.evidence.length} Logs`, icon: <CheckCircle2 size={16} className="text-emerald-500" /> },
                 { label: 'Rating', value: selectedProject.deliveryRating ? `${selectedProject.deliveryRating}/5` : 'Pending', icon: <Star size={16} className="text-amber-500" /> },
                 { label: 'Sync Status', value: selectedProject.isDirty ? 'Local' : 'Secure', icon: <Zap size={16} className="text-blue-500" /> }
               ].map((stat, i) => (
                 <div key={i} className="p-5 flex flex-col items-center justify-center border-r border-slate-50 last:border-0 hover:bg-white transition-all cursor-default group">
                    <div className="flex items-center gap-2 mb-1.5">
                      {stat.icon}
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</span>
                    </div>
                    <span className="text-sm font-black text-slate-800 group-hover:scale-110 transition-transform">{stat.value}</span>
                 </div>
               ))}
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-10 space-y-8 scrollbar-hide bg-[#f8fafc]/50">
              {selectedProject.thread?.map((msg) => (
                <div key={msg.id} className={`flex ${msg.senderRole === currentUser.role ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] flex flex-col ${msg.senderRole === currentUser.role ? 'items-end' : 'items-start'}`}>
                    <div className={`p-5 rounded-[28px] text-sm shadow-[0_10px_30px_rgba(0,0,0,0.03)] border transition-all ${
                      msg.senderRole === currentUser.role 
                        ? 'bg-slate-900 text-white rounded-tr-none border-slate-900' 
                        : 'bg-white text-slate-700 rounded-tl-none border-slate-100'
                    }`}>
                      <p className="leading-relaxed font-bold">{msg.content}</p>
                    </div>
                    <div className="mt-3 flex items-center gap-3 px-3">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        {msg.senderRole === currentUser.role ? 'Authorized Signature' : msg.senderRole}
                      </span>
                      <span className="text-[10px] text-slate-300 font-bold flex items-center gap-1.5">
                        <Clock size={12} /> {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {/* Input Bar */}
            <div className="p-8 bg-white border-t border-slate-100">
              <div className="flex items-center gap-5 bg-slate-100 rounded-[28px] p-3 pr-6 focus-within:ring-4 focus-within:ring-indigo-500/10 transition-all border border-transparent focus-within:bg-white focus-within:border-indigo-100">
                <input 
                  type="text"
                  value={msgInput}
                  onChange={(e) => setMsgInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Draft alignment message..."
                  className="flex-1 bg-transparent border-none outline-none px-6 py-3 text-sm font-bold placeholder:text-slate-400"
                />
                <button 
                  onClick={handleSendMessage}
                  disabled={!msgInput.trim()}
                  className="p-3.5 bg-slate-900 text-white rounded-[20px] shadow-2xl hover:bg-slate-800 transition-all active:scale-95 disabled:opacity-20"
                >
                  <Send size={22} />
                </button>
              </div>
              <div className="flex gap-6 mt-4 px-4">
                 <button className="text-[10px] font-black text-indigo-600 hover:text-indigo-700 uppercase tracking-widest flex items-center gap-2 group">
                   <ShieldCheck size={14} className="group-hover:rotate-12 transition-transform" /> Sign Tranche
                 </button>
                 <button className="text-[10px] font-black text-emerald-600 hover:text-emerald-700 uppercase tracking-widest flex items-center gap-2 group">
                   <ThumbsUp size={14} className="group-hover:-translate-y-0.5 transition-transform" /> Mark Verified
                 </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-20 space-y-8 opacity-40">
            <div className="w-32 h-32 bg-slate-100 rounded-[48px] flex items-center justify-center text-slate-300">
              <Handshake size={64} />
            </div>
            <h3 className="text-2xl font-black text-slate-800">Initialize Alignment</h3>
            <p className="text-slate-500 max-w-sm leading-relaxed font-medium">Select a project to bridge communications and verify on-ground results with stakeholders.</p>
          </div>
        )}
      </div>
    </div>
  );
};
