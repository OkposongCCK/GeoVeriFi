
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  LayoutDashboard, 
  Target, 
  AlertCircle, 
  Activity as ActivityIcon, 
  TrendingUp, 
  ShieldCheck,
  Search,
  Menu,
  User as UserIcon,
  Zap,
  MessageSquare,
  Sparkles,
  CheckCircle2,
  MapPin,
  ChevronRight,
  ChevronDown,
  ArrowRightLeft,
  FileText,
  X,
  Plus,
  BookOpen,
  HelpCircle,
  PlayCircle,
  ClipboardCopy,
  Link as LinkIcon,
  Table as TableIcon,
  CreditCard,
  LogOut,
  Lock,
  Globe,
  Map as MapIcon,
  Handshake,
  Wifi,
  WifiOff,
  Camera,
  Layers,
  Star,
  ShieldAlert,
  Fingerprint,
  Clock,
  Instagram,
  Facebook,
  Linkedin,
  Crown,
  Radio
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { StatCard } from './components/StatCard';
import { ProjectTracker } from './components/ProjectTracker';
import { AlertPanel } from './components/AlertPanel';
import { ActivityFeed } from './components/ActivityFeed';
import { AiAssistant } from './components/AiAssistant';
import { Logo } from './components/Logo';
import { AdminPortal } from './components/AdminPortal';
import { Tutorials } from './components/Tutorials';
import { OnboardingTour } from './components/OnboardingTour';
import { Reports } from './components/Reports';
import { Integrations } from './components/Integrations';
import { LedgerStudio } from './components/LedgerStudio';
import { Auth } from './components/Auth';
import { Subscription } from './components/Subscription';
import { GisPlanning } from './components/GisPlanning';
import { CollaborationHub } from './components/CollaborationHub';
import { EvidenceVault } from './components/EvidenceVault';
import { MeEngine } from './components/MeEngine';
import { MelDashboard } from './components/MelDashboard';
import { CybersecurityHub } from './components/CybersecurityHub';
import { ProjectCreator } from './components/ProjectCreator';
import { FieldLive } from './components/FieldLive';
import { MOCK_PROJECTS, MOCK_ALERTS, MOCK_ACTIVITIES, TREND_DATA, SECTOR_DATA, SUPPORTED_CURRENCIES, MOCK_USERS } from './constants';
import { getFinancialInsight } from './services/gemini';
import { Project, FinancialAlert, Activity, User, SubscriptionTier, Currency, Evidence, ProjectMessage } from './types';

const COLORS = ['#2563eb', '#60a5fa', '#93c5fd', '#dbeafe'];

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('geoverifi_users');
    return saved ? JSON.parse(saved) : MOCK_USERS;
  });
  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem('geoverifi_projects');
    return saved ? JSON.parse(saved) : MOCK_PROJECTS;
  });
  const [alerts, setAlerts] = useState<FinancialAlert[]>(MOCK_ALERTS);
  const [activities, setActivities] = useState<Activity[]>(MOCK_ACTIVITIES);
  const [aiAnalysis, setAiAnalysis] = useState<string>("Loading accountability insights...");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('Dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'warning' } | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  const [activeProjectForEvidence, setActiveProjectForEvidence] = useState<Project | null>(null);
  const [activeProjectForME, setActiveProjectForME] = useState<Project | null>(null);
  const [activeProjectForLive, setActiveProjectForLive] = useState<Project | null>(null);
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);

  // Collect all messages from all projects for the Cyber Hub
  const allMessages: ProjectMessage[] = useMemo(() => {
    return projects.flatMap(p => p.thread || []);
  }, [projects]);

  // Offline Persistence Logic
  useEffect(() => {
    localStorage.setItem('geoverifi_projects', JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem('geoverifi_users', JSON.stringify(allUsers));
  }, [allUsers]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      showToast("Syncing local changes to cloud...", "info");
      setTimeout(() => {
        setProjects(prev => prev.map(p => ({ ...p, isDirty: false, lastSyncedAt: new Date().toISOString() })));
        showToast("System fully synchronized.", "success");
      }, 2000);
    };
    const handleOffline = () => {
      setIsOnline(false);
      showToast("Running in offline mode (Rural Resilience)", "warning");
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const currentCurrency = useMemo(() => 
    SUPPORTED_CURRENCIES.find(c => c.code === currentUser?.currency) || SUPPORTED_CURRENCIES[0], 
  [currentUser?.currency]);

  const formatMoney = useCallback((val: number, compact: boolean = true, specificCurrencyCode?: string) => {
    const currencyToUse = specificCurrencyCode 
      ? (SUPPORTED_CURRENCIES.find(c => c.code === specificCurrencyCode) || currentCurrency)
      : currentCurrency;

    const converted = val * currencyToUse.rate;
    return new Intl.NumberFormat('en-US', { 
      style: 'currency', 
      currency: currencyToUse.code, 
      notation: compact ? 'compact' : 'standard',
      maximumFractionDigits: 1
    }).format(converted);
  }, [currentCurrency]);

  useEffect(() => {
    async function fetchAnalysis() {
      if (!currentUser || !isOnline) return;
      const insight = await getFinancialInsight(projects, alerts);
      setAiAnalysis(insight);
    }
    fetchAnalysis();
  }, [currentUser, projects, alerts, isOnline]);

  const showToast = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleUpdateProject = (id: string, updates: Partial<Project>) => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, ...updates, isDirty: true } : p));
  };

  const handleUpdateUser = (id: string, updates: Partial<User>) => {
    setAllUsers(prev => prev.map(u => u.id === id ? { ...u, ...updates } : u));
    if (currentUser?.id === id) {
      setCurrentUser(prev => prev ? { ...prev, ...updates } : null);
    }
  };

  const handleCreateProject = (newProject: Project) => {
    setProjects(prev => [newProject, ...prev]);
    setIsCreatorOpen(false);
    setActiveNav('Dashboard');
    
    setActivities(prev => [{
      id: `ACT-${Date.now()}`,
      type: 'Milestone',
      project: newProject.id,
      description: `Project Initiative created: ${newProject.name}`,
      timestamp: new Date().toISOString(),
      integrityHash: `sha256:${Math.random().toString(36).substring(7)}`
    }, ...prev]);
  };

  const handleEvidenceUpload = (projectId: string, evidenceData: Omit<Evidence, 'id' | 'verified'>) => {
    const newEvidence: Evidence = {
      ...evidenceData,
      id: `EV-${Date.now()}`,
      verified: true,
      integrityScore: 98 // Simulated AI scan
    };

    setProjects(prev => prev.map(p => p.id === projectId ? {
      ...p,
      evidence: [...p.evidence, newEvidence],
      isDirty: true
    } : p));

    setActivities(prev => [{
      id: `ACT-${Date.now()}`,
      type: 'EvidenceUpload',
      project: projectId,
      description: `New ground proof uploaded: ${evidenceData.type}`,
      timestamp: new Date().toISOString(),
      integrityHash: `sha256:${Math.random().toString(36).substring(7)}`
    }, ...prev]);

    showToast("Evidence securely logged.");
  };

  const closeView = () => setActiveNav('Dashboard');

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    if (!allUsers.some(u => u.email === user.email)) {
      setAllUsers(prev => [...prev, user]);
    }
    showToast(`Welcome back, ${user.email.split('@')[0]}!`, 'success');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveNav('Dashboard');
    setAiAnalysis("Loading accountability insights...");
    showToast("Session ended securely.", "info");
  };

  const handleUpgrade = (tier: SubscriptionTier) => {
    if (!currentUser) return;
    handleUpdateUser(currentUser.id, { tier });
    showToast(`System upgraded to ${tier} tier.`, "success");
    setActiveNav('Dashboard');
  };

  const handleCurrencyChange = (code: string) => {
    if (!currentUser) return;
    setCurrentUser({ ...currentUser, currency: code });
    showToast(`Dashboard view set to ${code}.`, "info");
  };

  const filteredProjects = useMemo(() => {
    if (!searchQuery) return projects;
    return projects.filter(p => 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.sector.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [projects, searchQuery]);

  const handleClearAlerts = () => {
    setAlerts([]);
    showToast("All risk alerts acknowledged and archived.");
  };

  const handleSilenceAlert = (id: string) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
    showToast("Alert silenced.");
  };

  if (!currentUser) {
    return <Auth onLogin={handleLogin} />;
  }

  const renderView = () => {
    const isFree = currentUser.tier === 'Free';

    switch (activeNav) {
      case 'Cybersecurity':
        if (isFree) return <PremiumGate featureName="Neural Cybersecurity Firewall" onUpgrade={() => setActiveNav('Subscription')} />;
        return <CybersecurityHub projects={projects} messages={allMessages} onClose={closeView} />;
      case 'Collaboration':
        return <CollaborationHub projects={projects} currentUser={currentUser} onClose={closeView} onUpdateProject={handleUpdateProject} />;
      case 'Planning':
        if (isFree) return <PremiumGate featureName="GIS Spatial Planning" onUpgrade={() => setActiveNav('Subscription')} />;
        return <GisPlanning projects={projects} onClose={closeView} onShowToast={showToast} />;
      case 'Subscription':
        return <Subscription user={currentUser} onClose={closeView} onUpgrade={handleUpgrade} />;
      case 'Reports':
        if (isFree) return <PremiumGate featureName="Stakeholder Reporting" onUpgrade={() => setActiveNav('Subscription')} />;
        return <Reports projects={projects} alerts={alerts} currency={currentCurrency} formatMoney={formatMoney} onClose={closeView} onShowToast={showToast} />;
      case 'Integrations':
        if (isFree) return <PremiumGate featureName="Universal Integrations" onUpgrade={() => setActiveNav('Subscription')} />;
        return <Integrations projects={projects} onClose={closeView} onShowToast={showToast} />;
      case 'LedgerStudio':
        if (isFree) return <PremiumGate featureName="Ledger Studio AI" onUpgrade={() => setActiveNav('Subscription')} />;
        return <LedgerStudio projects={projects} formatMoney={formatMoney} onClose={closeView} onShowToast={showToast} />;
      case 'MEL':
        return (
          <MelDashboard 
            projects={projects} 
            onUpdateProject={handleUpdateProject} 
            onClose={closeView} 
            onShowToast={showToast} 
          />
        );
      case 'LiveAudit':
        return (
          <div className="space-y-6 animate-in zoom-in-95 duration-500 h-full">
             <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <h2 className="text-2xl font-bold text-slate-800">Field Operational Hub</h2>
                <button onClick={closeView} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400"><X size={20} /></button>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map(p => (
                   <div key={p.id} className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm hover:border-blue-200 transition-all group flex flex-col">
                      <div className="flex justify-between mb-4">
                        <div className="bg-blue-50 p-3 rounded-2xl text-blue-600 group-hover:scale-110 transition-transform"><Radio size={24} /></div>
                        <div className="text-right">
                           <div className="text-[10px] font-black uppercase text-slate-400">Stream</div>
                           <div className="text-xs font-bold text-blue-600">Secure Live Link</div>
                        </div>
                      </div>
                      <h3 className="text-lg font-black text-slate-900 mb-1">{p.name}</h3>
                      <p className="text-xs text-slate-400 font-bold uppercase mb-6">Target: {p.status}</p>
                      <button 
                        onClick={() => setActiveProjectForLive(p)}
                        className="w-full bg-blue-600 text-white py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition-all active:scale-95 flex items-center justify-center gap-2"
                      >
                        <Zap size={14} /> Initialize Live Audit
                      </button>
                   </div>
                ))}
             </div>
          </div>
        );
      case 'Audits':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in slide-in-from-bottom-4 duration-500">
            <div className="lg:col-span-2 space-y-6">
              <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <h2 className="text-2xl font-bold text-slate-800">Risk & Compliance Audit</h2>
                <button onClick={closeView} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400"><X size={20} /></button>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {alerts.map(a => (
                  <div key={a.id} className="p-6 bg-white rounded-xl border border-slate-100 shadow-sm flex justify-between items-center group">
                    <div className="flex gap-4">
                      <div className={`p-3 rounded-xl ${a.severity === 'high' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'}`}><FileText size={24} /></div>
                      <div>
                        <h4 className="font-bold text-slate-900">{a.type} Report: {a.id}</h4>
                        <p className="text-xs text-slate-500 mt-1">{a.message}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-6">
              <AlertPanel alerts={alerts} formatMoney={formatMoney} onAcknowledgeAll={handleClearAlerts} />
            </div>
          </div>
        );
      case 'Verifications':
        return (
          <div className="space-y-6 animate-in zoom-in-95 duration-500">
             <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <h2 className="text-2xl font-bold text-slate-800">Field Operations Vault</h2>
                <button onClick={closeView} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400"><X size={20} /></button>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map(p => (
                   <div key={p.id} className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm hover:border-indigo-200 transition-all group flex flex-col">
                      <div className="flex justify-between mb-4">
                        <div className="bg-indigo-50 p-3 rounded-2xl text-indigo-600 group-hover:scale-110 transition-transform"><Camera size={24} /></div>
                        <div className="text-right">
                           <div className="text-[10px] font-black uppercase text-slate-400">Integrity</div>
                           <div className="text-xs font-bold text-indigo-600">{p.trustScore}% Verified</div>
                        </div>
                      </div>
                      <h3 className="text-lg font-black text-slate-900 mb-1">{p.name}</h3>
                      <p className="text-xs text-slate-400 font-bold uppercase mb-6">{p.evidence.length} Items Logged</p>
                      <button 
                        onClick={() => setActiveProjectForEvidence(p)}
                        className="w-full bg-slate-900 text-white py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all active:scale-95"
                      >
                        Access Vault
                      </button>
                   </div>
                ))}
             </div>
          </div>
        );
      default: // Dashboard
        return (
          <div className="space-y-8 animate-in fade-in duration-700">
            <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-900 rounded-[40px] p-10 text-white shadow-2xl flex flex-col md:flex-row items-center gap-10 relative overflow-hidden group border border-white/10">
              <div className="bg-indigo-500/10 p-8 rounded-[40px] backdrop-blur-xl border border-white/5 shrink-0 shadow-2xl shadow-indigo-500/20">
                <ShieldCheck size={64} className="text-indigo-400" />
              </div>
              <div className="flex-1 space-y-4 relative z-10">
                <div className="flex items-center gap-3">
                   <h2 className="text-3xl font-black tracking-tight">System Integrity</h2>
                   <div className="flex items-center gap-1.5 text-[10px] bg-green-500/20 text-green-400 border border-green-500/30 px-3 py-1 rounded-full font-black tracking-widest uppercase">
                    <Wifi size={12} /> {isOnline ? 'Online Sync Active' : 'Offline Persistence Mode'}
                   </div>
                </div>
                <p className="text-slate-300 text-sm leading-relaxed max-w-2xl font-medium">
                  {aiAnalysis}
                </p>
                <div className="flex gap-4 pt-4">
                  {currentUser.role === 'Stakeholder' && (
                    <>
                      <button 
                        onClick={() => setIsCreatorOpen(true)}
                        className="bg-emerald-500 text-white px-8 py-4 rounded-2xl font-black text-xs shadow-xl hover:bg-emerald-400 transition-all hover:scale-105 active:scale-95 uppercase tracking-widest flex items-center gap-2"
                      >
                        <Plus size={18} /> New Initiative
                      </button>
                      <button 
                        onClick={() => setActiveNav('Subscription')}
                        className="bg-indigo-500 text-white px-8 py-4 rounded-2xl font-black text-xs shadow-xl hover:bg-indigo-400 transition-all hover:scale-105 active:scale-95 uppercase tracking-widest flex items-center gap-2 border border-white/10"
                      >
                        <CreditCard size={18} /> Manage Subscription
                      </button>
                    </>
                  )}
                  {currentUser.role !== 'Stakeholder' && (
                    <button 
                      onClick={() => setActiveNav('LiveAudit')}
                      className="bg-white text-slate-900 px-10 py-4 rounded-2xl font-black text-xs shadow-xl hover:bg-slate-50 transition-all hover:scale-105 active:scale-95 uppercase tracking-widest flex items-center gap-2"
                    >
                      <Radio size={18} className="text-blue-600" /> Start Field Audit
                    </button>
                  )}
                </div>
              </div>
              <div className="absolute -right-16 -bottom-16 p-8 opacity-5 group-hover:scale-110 transition-transform duration-1000 rotate-12">
                <ShieldCheck size={400} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
               {projects.slice(0, 3).map(p => (
                 <div key={p.id} className={`bg-white p-8 rounded-[32px] border shadow-sm flex flex-col justify-between group transition-all ${p.status === 'Planning' ? 'border-amber-200 bg-amber-50/10' : 'border-slate-100 hover:border-emerald-200'}`}>
                    <div>
                      <div className="flex justify-between items-start mb-4">
                         <div className={`p-3 rounded-2xl transition-transform group-hover:scale-110 ${p.status === 'Planning' ? 'bg-amber-100 text-amber-600' : 'bg-emerald-50 text-emerald-600'}`}>
                           {p.status === 'Planning' ? <Clock size={24} /> : <Target size={24} />}
                         </div>
                         {p.status !== 'Planning' && (
                           <div className="flex gap-1 text-amber-500">
                              {[1,2,3,4,5].map(star => (
                                <Star key={star} size={12} fill={star <= (p.deliveryRating || 0) ? "currentColor" : "none"} />
                              ))}
                           </div>
                         )}
                      </div>
                      <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">{p.status === 'Planning' ? 'Action Required' : 'Impact Pacing'}: {p.name}</h4>
                      <h3 className="text-xl font-black text-slate-900">
                        {p.status === 'Planning' ? 'Awaiting Config' : `${Math.round((p.meMetrics[0]?.actual / p.meMetrics[0]?.target) * 100)}%`}
                      </h3>
                      <p className="text-xs text-slate-500 font-bold mt-1">
                        {p.status === 'Planning' ? 'PM must define site survey' : `Target: ${p.meMetrics[0]?.target.toLocaleString()} ${p.meMetrics[0]?.unit}`}
                      </p>
                    </div>
                    <button 
                      onClick={() => p.status === 'Planning' ? setActiveNav('Verifications') : setActiveProjectForME(p)}
                      className={`mt-6 text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2 group/btn ${p.status === 'Planning' ? 'text-amber-600 hover:text-amber-700' : 'text-emerald-600 hover:text-emerald-700'}`}
                    >
                      {p.status === 'Planning' ? 'Configure Implementation' : 'M&E Analytics Engine'} <ChevronRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                 </div>
               ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
              <div className="xl:col-span-3">
                <ProjectTracker projects={filteredProjects} formatMoney={formatMoney} />
              </div>
              <div className="space-y-8">
                <AlertPanel alerts={alerts} formatMoney={formatMoney} onAcknowledgeAll={handleClearAlerts} />
                <ActivityFeed activities={activities} projects={projects} formatMoney={formatMoney} />
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex bg-[#fbfcfd] text-slate-900 relative overflow-x-hidden">
      <OnboardingTour isOpen={false} onClose={() => {}} />

      {toast && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[150] animate-in slide-in-from-top-8 duration-500">
          <div className={`px-8 py-4 rounded-[24px] shadow-2xl flex items-center gap-3 border ${
            toast.type === 'warning' ? 'bg-amber-900 text-white border-amber-800' : 'bg-slate-900 text-white border-white/10'
          }`}>
            {toast.type === 'warning' ? <WifiOff size={20} className="text-amber-400" /> : <CheckCircle2 size={20} className="text-green-400" />}
            <span className="text-xs font-black uppercase tracking-widest">{toast.message}</span>
          </div>
        </div>
      )}

      {/* Side Navigation */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-80 bg-white border-r border-slate-100 transform transition-transform duration-500 ease-out lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          <div className="p-10 flex items-center gap-5">
            <Logo onClick={() => setIsAdminOpen(true)} />
            <div>
              <h1 className="text-2xl font-black tracking-tighter text-slate-900">GeoVeriFi</h1>
              <div className="flex items-center gap-2 text-[9px] font-black text-blue-600 uppercase tracking-widest">
                <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-green-500 animate-pulse' : 'bg-amber-500'}`} /> {isOnline ? 'Active Sync' : 'Offline Engine'}
              </div>
            </div>
          </div>
          
          <nav className="flex-1 px-6 space-y-1 overflow-y-auto scrollbar-hide">
            <NavItem icon={<LayoutDashboard size={24} />} label="Dashboard" active={activeNav === 'Dashboard'} onClick={() => setActiveNav('Dashboard')} />
            <NavItem icon={<Handshake size={24} />} label="Alignment Hub" active={activeNav === 'Collaboration'} onClick={() => setActiveNav('Collaboration')} badge={projects.some(p => p.thread?.some(m => !m.isRead)) ? "New" : undefined} />
            
            {currentUser.role === 'SystemAdmin' && (
              <NavItem icon={<ShieldAlert size={24} />} label="System Admin" active={isAdminOpen} onClick={() => setIsAdminOpen(true)} />
            )}
            
            <div className="py-8">
              <div className="px-5 mb-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] opacity-60">Field Operations</div>
              <NavItem icon={<Radio size={24} />} label="Live Field Audit" active={activeNav === 'LiveAudit'} onClick={() => setActiveNav('LiveAudit')} />
              <NavItem icon={<Camera size={24} />} label="Evidence Vault" active={activeNav === 'Verifications'} onClick={() => setActiveNav('Verifications')} />
              <NavItem icon={<MapIcon size={24} />} label="GIS & Spatial" active={activeNav === 'Planning'} onClick={() => setActiveNav('Planning')} />
              <NavItem icon={<Target size={24} />} label="MEL AI Engine" active={activeNav === 'MEL'} onClick={() => setActiveNav('MEL')} />
            </div>

            <div className="py-2">
              <div className="px-5 mb-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] opacity-60">Compliance</div>
              <NavItem icon={<ShieldCheck size={24} />} label="Neural Shield" active={activeNav === 'Cybersecurity'} onClick={() => setActiveNav('Cybersecurity')} />
              <NavItem icon={<AlertCircle size={24} />} label="Risk Audits" active={activeNav === 'Audits'} onClick={() => setActiveNav('Audits')} badge={alerts.length > 0 ? alerts.length.toString() : undefined} />
              <NavItem icon={<ClipboardCopy size={24} />} label="Reports" active={activeNav === 'Reports'} onClick={() => setActiveNav('Reports')} />
              <NavItem icon={<LinkIcon size={24} />} label="Universal Sync" active={activeNav === 'Integrations'} onClick={() => setActiveNav('Integrations')} />
            </div>

            {currentUser.role === 'Stakeholder' && (
              <div className="py-4 mt-2 px-4 bg-slate-50/50 rounded-3xl border border-slate-100/50">
                <div className="px-5 mb-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] opacity-60">Account Control</div>
                <NavItem icon={<CreditCard size={24} />} label="Plans & Billing" active={activeNav === 'Subscription'} onClick={() => setActiveNav('Subscription')} />
              </div>
            )}
          </nav>

          <div className="p-8 border-t border-slate-50 space-y-4">
             <button 
              onClick={() => setIsAssistantOpen(true)}
              className="w-full bg-slate-900 text-white rounded-[24px] p-5 flex items-center justify-center gap-4 hover:bg-slate-800 transition-all shadow-2xl shadow-indigo-200 active:scale-95 group"
            >
              <Sparkles size={22} className="text-blue-400 group-hover:rotate-12 transition-transform" />
              <span className="text-sm font-black uppercase tracking-widest">Ask Gemini AI</span>
            </button>

            <button 
              onClick={handleLogout}
              className="w-full bg-slate-50 text-slate-500 rounded-[20px] p-4 flex items-center justify-center gap-3 hover:bg-red-50 hover:text-red-600 transition-all group active:scale-95 border border-transparent hover:border-red-100"
            >
              <LogOut size={18} className="group-hover:-translate-x-1 transition-transform" />
              <span className="text-xs font-black uppercase tracking-[0.2em]">Logout Session</span>
            </button>
          </div>
        </div>
      </aside>

      <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'lg:ml-80' : 'ml-0'}`}>
        <header className="sticky top-0 z-40 bg-white/70 backdrop-blur-2xl border-b border-slate-100 px-10 py-6 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-3 hover:bg-slate-50 rounded-2xl lg:hidden transition-colors">
              <Menu size={24} />
            </button>
            <div className="relative group">
              <Search size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
              <input 
                type="text" 
                placeholder="Search resources, tranches, or evidence..." 
                className="pl-14 pr-8 py-3.5 bg-slate-100/50 border border-transparent focus:border-indigo-500/20 rounded-[20px] text-sm w-96 outline-none transition-all font-bold placeholder:text-slate-400"
              />
            </div>
          </div>
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-4 bg-emerald-50 border border-emerald-100 px-4 py-2 rounded-2xl group cursor-help" title="Neural Shield Active">
               <Fingerprint size={18} className="text-emerald-600 group-hover:scale-110 transition-transform" />
               <span className="text-[10px] font-black text-emerald-800 uppercase tracking-widest">Integrity Verified</span>
            </div>
            
            <div className="flex items-center bg-white border border-slate-100 rounded-[20px] px-4 py-2 gap-3 shadow-sm group hover:border-indigo-200 transition-all">
              <Globe size={18} className="text-blue-500 group-hover:rotate-45 transition-transform" />
              <select 
                value={currentUser.currency}
                onChange={(e) => handleCurrencyChange(e.target.value)}
                className="bg-transparent border-none text-[11px] font-black focus:ring-0 cursor-pointer text-slate-700 uppercase tracking-widest"
              >
                {SUPPORTED_CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.name} ({c.symbol})</option>)}
              </select>
            </div>
            
            <div className="h-10 w-[1px] bg-slate-100" />
            
            <div className="flex items-center gap-4 group">
              <div className="hidden lg:flex flex-col items-end">
                <span className="text-xs font-black text-slate-900 truncate max-w-[150px] uppercase tracking-tight">{currentUser.organization}</span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase text-indigo-600 tracking-widest">{currentUser.role}</span>
                  {currentUser.role === 'Stakeholder' && (
                    <button 
                      onClick={() => setActiveNav('Subscription')}
                      className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter ${
                        currentUser.tier === 'Enterprise' ? 'bg-slate-900 text-white' : 
                        currentUser.tier === 'Pro' ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {currentUser.tier === 'Enterprise' && <Crown size={8} className="inline mr-1 mb-0.5" />}
                      {currentUser.tier} Plan
                    </button>
                  )}
                </div>
              </div>
              <div className="w-14 h-14 bg-slate-900 rounded-[24px] flex items-center justify-center text-white shadow-2xl border-4 border-white transition-transform">
                <UserIcon size={28} />
              </div>
            </div>
          </div>
        </header>

        <div className="p-12 max-w-7xl mx-auto h-[calc(100vh-96px)] overflow-y-auto scrollbar-hide flex flex-col">
          <div className="flex-1">
            {renderView()}
          </div>
          
          <footer className="mt-20 pt-10 border-t border-slate-100 pb-12">
            <div className="flex flex-col md:flex-row justify-between items-center gap-8">
              <div className="text-center md:text-left">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                  &copy; {new Date().getFullYear()} GeoVeriFi. All rights reserved.
                </p>
                <div className="mt-4 flex items-center justify-center md:justify-start gap-6 text-slate-300">
                  <a href="#" className="hover:text-blue-600 transition-colors">
                    <Instagram size={18} />
                  </a>
                  <a href="#" className="hover:text-blue-600 transition-colors">
                    <Facebook size={18} />
                  </a>
                  <a href="#" className="hover:text-blue-600 transition-colors">
                    <Linkedin size={18} />
                  </a>
                </div>
              </div>
              <div className="flex gap-8 text-[9px] font-black text-slate-300 uppercase tracking-widest">
                <a href="#" className="hover:text-slate-600 transition-colors">Privacy Charter</a>
                <a href="#" className="hover:text-slate-600 transition-colors">Governance Terms</a>
                <a href="#" className="hover:text-slate-600 transition-colors">System Disclosure</a>
              </div>
            </div>
          </footer>
        </div>
      </main>

      {/* creator Modal Overlay */}
      {isCreatorOpen && (
        <div className="fixed inset-0 z-[100] p-12 flex items-center justify-center">
           <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsCreatorOpen(false)} />
           <div className="relative w-full max-w-4xl h-full max-h-[850px]">
             <ProjectCreator 
              onClose={() => setIsCreatorOpen(false)}
              onCreate={handleCreateProject}
              availablePMs={allUsers.filter(u => u.role === 'ProjectManager')}
              onShowToast={showToast}
             />
           </div>
        </div>
      )}

      {/* Vault Modal Overlay */}
      {activeProjectForEvidence && (
        <div className="fixed inset-0 z-[100] p-12 flex items-center justify-center">
           <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setActiveProjectForEvidence(null)} />
           <div className="relative w-full max-w-4xl h-full max-h-[800px]">
             <EvidenceVault 
              project={activeProjectForEvidence} 
              userRole={currentUser.role}
              onClose={() => setActiveProjectForEvidence(null)}
              onUpload={(data) => handleEvidenceUpload(activeProjectForEvidence.id, data)}
             />
           </div>
        </div>
      )}

      {/* M&E Engine Overlay */}
      {activeProjectForME && (
        <div className="fixed inset-0 z-[100] p-12 flex items-center justify-center">
           <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setActiveProjectForME(null)} />
           <div className="relative w-full max-w-5xl h-full max-h-[850px]">
             <MeEngine 
              project={activeProjectForME} 
              onClose={() => setActiveProjectForME(null)}
             />
           </div>
        </div>
      )}

      {/* Live Audit Overlay */}
      {activeProjectForLive && (
        <div className="fixed inset-0 z-[100] p-12 flex items-center justify-center">
           <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setActiveProjectForLive(null)} />
           <div className="relative w-full max-w-5xl h-full max-h-[850px]">
             <FieldLive 
              project={activeProjectForLive} 
              onClose={() => setActiveProjectForLive(null)}
              onShowToast={showToast}
             />
           </div>
        </div>
      )}

      <AdminPortal 
        isOpen={isAdminOpen} 
        onClose={() => setIsAdminOpen(false)} 
        alerts={alerts} 
        allUsers={allUsers}
        onUpdateUser={handleUpdateUser}
        onSilenceAlert={handleSilenceAlert} 
        onInjectAlert={()=>{}} 
        onWipeLogs={()=>{}} 
        onShowToast={showToast} 
      />
      
      <div className={`fixed inset-y-0 right-0 z-[100] transition-transform duration-700 ease-in-out transform ${isAssistantOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <AiAssistant projects={projects} alerts={alerts} onClose={() => setIsAssistantOpen(false)} />
      </div>
    </div>
  );
};

const NavItem: React.FC<{ icon: React.ReactNode; label: string; active?: boolean; badge?: string; onClick: () => void }> = ({ icon, label, active, badge, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-full group flex items-center justify-between px-5 py-4 rounded-[24px] transition-all relative ${
      active 
        ? 'bg-slate-900 text-white shadow-[0_20px_40px_-10px_rgba(15,23,42,0.3)] translate-x-2' 
        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
    }`}
  >
    <div className="flex items-center gap-4">
      <div className={`${active ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-600'} transition-all group-hover:scale-110`}>
        {icon}
      </div>
      <span className="text-sm font-black tracking-tight uppercase tracking-widest">{label}</span>
    </div>
    {badge && (
      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${
        active ? 'bg-indigo-600 text-white' : 'bg-red-500 text-white shadow-lg shadow-red-200'
      }`}>
        {badge}
      </span>
    )}
  </button>
);

const PremiumGate: React.FC<{ featureName: string; onUpgrade: () => void }> = ({ featureName, onUpgrade }) => (
  <div className="h-full flex flex-col items-center justify-center p-12 text-center space-y-8 animate-in fade-in zoom-in-95 duration-500">
    <div className="w-32 h-32 bg-indigo-50 rounded-[48px] flex items-center justify-center text-indigo-500 ring-[20px] ring-indigo-50/30">
      <Lock size={64} />
    </div>
    <div className="max-w-md">
      <h2 className="text-3xl font-black text-slate-900 tracking-tight">{featureName}</h2>
      <p className="text-slate-500 mt-3 font-medium text-lg leading-relaxed">Expand your governance capabilities and unlock secure rural synchronization with a Pro license.</p>
    </div>
    <button onClick={onUpgrade} className="bg-slate-900 text-white px-12 py-5 rounded-[24px] font-black text-xs uppercase tracking-[0.3em] shadow-[0_20px_50px_rgba(15,23,42,0.3)] hover:bg-slate-800 transition-all flex items-center gap-4 active:scale-95">
      <Zap size={22} className="text-amber-400" /> Unlock Governance Suit
    </button>
  </div>
);

export default App;
