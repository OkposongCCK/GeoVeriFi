import React, { useState, useEffect } from 'react';
import { 
  Target, 
  TrendingUp, 
  Info, 
  Zap, 
  Award, 
  X, 
  Loader2, 
  Sparkles, 
  BookOpen, 
  Plus, 
  Save, 
  Trash2, 
  CheckCircle2, 
  RefreshCw, 
  GraduationCap, 
  Activity, 
  ChevronRight,
  BrainCircuit,
  Lightbulb
} from 'lucide-react';
import Markdown from 'react-markdown';
import { Project, MEMetrics } from '../types';
import { getMeEvaluation, getMelLearningInsight, getProjectLearningPlaybook } from '../services/gemini';

interface MelDashboardProps {
  projects: Project[];
  onUpdateProject: (id: string, updates: Partial<Project>) => void;
  onClose: () => void;
  onShowToast: (msg: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
}

interface SavedLesson {
  id: string;
  projectId: string;
  projectTitle: string;
  category: 'Infrastructure' | 'Energy' | 'Finance' | 'General';
  lessonText: string;
  actionItem: string;
  timestamp: string;
}

export const MelDashboard: React.FC<MelDashboardProps> = ({ 
  projects, 
  onUpdateProject, 
  onClose, 
  onShowToast 
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || '');
  const [editingKpiIndex, setEditingKpiIndex] = useState<number | null>(null);
  const [newActualValue, setNewActualValue] = useState<string>('');
  
  // AI Evaluations state
  const [projectEvaluation, setProjectEvaluation] = useState<string | null>(null);
  const [isEvalLoading, setIsEvalLoading] = useState(false);
  
  // AI Learning state
  const [globalLearning, setGlobalLearning] = useState<string | null>(null);
  const [isGlobalLoading, setIsGlobalLoading] = useState(false);
  
  const [projectPlaybook, setProjectPlaybook] = useState<string | null>(null);
  const [isPlaybookLoading, setIsPlaybookLoading] = useState(false);
  
  // Local lessons learned state (persisted)
  const [savedLessons, setSavedLessons] = useState<SavedLesson[]>([]);
  const [newLessonText, setNewLessonText] = useState('');
  const [newLessonAction, setNewLessonAction] = useState('');
  const [newLessonCategory, setNewLessonCategory] = useState<'Infrastructure' | 'Energy' | 'Finance' | 'General'>('General');

  // Load saved lessons from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('geoverifi_saved_lessons');
    if (stored) {
      try {
        setSavedLessons(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse saved lessons');
      }
    } else {
      // Seed initial dummy lessons
      const initialLessons: SavedLesson[] = [
        {
          id: 'les-1',
          projectId: 'PRJ-001',
          projectTitle: 'Metropolitan Water Bridge',
          category: 'Infrastructure',
          lessonText: 'Direct pipeline connections in dense urban zones require pre-clearance with local municipality maps to avoid routing overheads.',
          actionItem: 'Incorporate municipal GIS overlay prior to drafting project pipeline pathways.',
          timestamp: new Date().toISOString()
        }
      ];
      setSavedLessons(initialLessons);
      localStorage.setItem('geoverifi_saved_lessons', JSON.stringify(initialLessons));
    }
  }, []);

  const selectedProject = projects.find(p => p.id === selectedProjectId) || projects[0];

  // Fetch individual project evaluation when project selection changes
  useEffect(() => {
    if (selectedProject) {
      setProjectEvaluation(null);
      setProjectPlaybook(null);
      setEditingKpiIndex(null);
    }
  }, [selectedProjectId]);

  const triggerProjectEvaluation = async () => {
    if (!selectedProject) return;
    setIsEvalLoading(true);
    try {
      const res = await getMeEvaluation(selectedProject);
      setProjectEvaluation(res);
      onShowToast(`AI Evaluation generated for ${selectedProject.name}`, 'success');
    } catch (err) {
      onShowToast('Could not synthesize AI evaluation.', 'error');
    } finally {
      setIsEvalLoading(false);
    }
  };

  const triggerProjectPlaybook = async () => {
    if (!selectedProject) return;
    setIsPlaybookLoading(true);
    try {
      const res = await getProjectLearningPlaybook(selectedProject);
      setProjectPlaybook(res);
      onShowToast(`Correction Playbook generated for ${selectedProject.name}`, 'success');
    } catch (err) {
      onShowToast('Could not compile learning playbook.', 'error');
    } finally {
      setIsPlaybookLoading(false);
    }
  };

  const triggerGlobalLearning = async () => {
    setIsGlobalLoading(true);
    try {
      const res = await getMelLearningInsight(projects);
      setGlobalLearning(res);
      onShowToast('Global MEL Learning Synthesis completed successfully', 'success');
    } catch (err) {
      onShowToast('Failed to synthesize cross-project learnings.', 'error');
    } finally {
      setIsGlobalLoading(false);
    }
  };

  const handleUpdateKpi = (kpiIndex: number) => {
    if (!selectedProject) return;
    const value = parseFloat(newActualValue);
    if (isNaN(value) || value < 0) {
      onShowToast('Please enter a valid positive number.', 'warning');
      return;
    }

    const updatedMetrics = selectedProject.meMetrics.map((m, i) => {
      if (i === kpiIndex) {
        return { ...m, actual: value };
      }
      return m;
    });

    onUpdateProject(selectedProject.id, { meMetrics: updatedMetrics });
    onShowToast(`Updated target indicator: ${selectedProject.meMetrics[kpiIndex].kpiName} successfully.`, 'success');
    setEditingKpiIndex(null);
    setNewActualValue('');
  };

  const handleSaveLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLessonText.trim() || !newLessonAction.trim()) {
      onShowToast('Please fill in both the lesson text and actionable adaptation.', 'warning');
      return;
    }

    const newLesson: SavedLesson = {
      id: `les-${Date.now()}`,
      projectId: selectedProject?.id || 'GLOBAL',
      projectTitle: selectedProject?.name || 'Cross-Project Initiatives',
      category: newLessonCategory,
      lessonText: newLessonText,
      actionItem: newLessonAction,
      timestamp: new Date().toISOString()
    };

    const updated = [newLesson, ...savedLessons];
    setSavedLessons(updated);
    localStorage.setItem('geoverifi_saved_lessons', JSON.stringify(updated));
    setNewLessonText('');
    setNewLessonAction('');
    onShowToast('Lesson captured and logged to the Institutional Knowledge Base.', 'success');
  };

  const handleDeleteLesson = (id: string) => {
    const updated = savedLessons.filter(l => l.id !== id);
    setSavedLessons(updated);
    localStorage.setItem('geoverifi_saved_lessons', JSON.stringify(updated));
    onShowToast('Lesson removed from repository.', 'info');
  };

  // Compute stats across all projects
  const totalIndicators = projects.reduce((acc, p) => acc + p.meMetrics.length, 0);
  const totalCompletedIndicators = projects.reduce((acc, p) => {
    return acc + p.meMetrics.filter(m => m.actual >= m.target).length;
  }, 0);
  const avgTrustScore = projects.length > 0 
    ? Math.round(projects.reduce((acc, p) => acc + p.trustScore, 0) / projects.length) 
    : 0;
  const avgCompletion = projects.length > 0
    ? Math.round(projects.reduce((acc, p) => acc + p.completionPercentage, 0) / projects.length)
    : 0;

  return (
    <div className="flex flex-col h-full bg-slate-50 rounded-[32px] overflow-hidden border border-slate-200 shadow-2xl animate-in fade-in duration-300">
      {/* HEADER */}
      <div className="p-8 bg-white border-b border-slate-100 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <GraduationCap size={28} />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">MEL AI Control Center</h2>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Monitoring, Evaluation, and Strategic Learning System</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
          <X size={24} />
        </button>
      </div>

      {/* BODY SCROLL */}
      <div className="flex-1 overflow-y-auto p-8 space-y-8 scrollbar-hide">
        
        {/* AGGREGATED METRICS ROW */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
              <Activity size={24} />
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Continuous Monitors</span>
              <span className="text-2xl font-black text-slate-900">{totalCompletedIndicators} <span className="text-sm font-medium text-slate-400">/ {totalIndicators} KPI Targets</span></span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
              <TrendingUp size={24} />
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Average Completion</span>
              <span className="text-2xl font-black text-slate-900">{avgCompletion}%</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
              <Award size={24} />
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Integrity Trust Index</span>
              <span className="text-2xl font-black text-slate-900">{avgTrustScore}%</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center">
              <BookOpen size={24} />
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Institutional Lessons</span>
              <span className="text-2xl font-black text-slate-900">{savedLessons.length} <span className="text-sm font-medium text-slate-400">Archived</span></span>
            </div>
          </div>
        </div>

        {/* DOUBLE PANEL SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT SIDE: MONITORING & EVALUATION */}
          <div className="lg:col-span-7 space-y-8">
            <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-100 pb-6">
                <div>
                  <h3 className="text-lg font-black text-slate-900 tracking-tight">Project KPI & Impact Monitors</h3>
                  <p className="text-xs text-slate-400 font-bold uppercase mt-1">Select initiative to verify active field targets</p>
                </div>
                <div>
                  <select 
                    value={selectedProjectId}
                    onChange={(e) => setSelectedProjectId(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-2xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 max-w-xs cursor-pointer"
                  >
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.id} - {p.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {selectedProject ? (
                <div className="space-y-6">
                  {/* KPI metric rows */}
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Active Key Performance Indicators</h4>
                    
                    {selectedProject.meMetrics.map((metric, i) => {
                      const progress = (metric.actual / metric.target) * 100;
                      const isEditing = editingKpiIndex === i;

                      return (
                        <div key={i} className="p-5 bg-slate-50/70 rounded-2xl border border-slate-100 hover:border-slate-200 transition-all space-y-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-xs font-black text-slate-800 uppercase tracking-tight block">{metric.kpiName}</span>
                              <span className="text-[10px] text-slate-500 font-semibold block mt-1">Target Threshold: {metric.target.toLocaleString()} {metric.unit}</span>
                            </div>
                            <div className="text-right">
                              <span className="text-lg font-black text-slate-900">{metric.actual.toLocaleString()}</span>
                              <span className="text-[10px] text-slate-500 font-bold block">{metric.unit}</span>
                            </div>
                          </div>

                          {/* Progress bar */}
                          <div className="space-y-1">
                            <div className="h-2.5 w-full bg-slate-200/60 rounded-full overflow-hidden">
                              <div className="h-full bg-indigo-600 rounded-full transition-all duration-700" style={{ width: `${Math.min(100, progress)}%` }} />
                            </div>
                            <div className="flex justify-between text-[9px] font-black uppercase text-indigo-600">
                              <span>Progress tracking</span>
                              <span>{Math.round(progress)}% of Target</span>
                            </div>
                          </div>

                          {/* Editable component action */}
                          {isEditing ? (
                            <div className="flex items-center gap-3 pt-2">
                              <input 
                                type="number"
                                placeholder={`New ${metric.unit} count`}
                                value={newActualValue}
                                onChange={(e) => setNewActualValue(e.target.value)}
                                className="bg-white border border-slate-200 text-slate-800 text-xs font-bold rounded-xl px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-indigo-500"
                              />
                              <button 
                                onClick={() => handleUpdateKpi(i)}
                                className="bg-indigo-600 text-white p-2 rounded-xl hover:bg-indigo-700 transition-colors shrink-0"
                                title="Save changes"
                              >
                                <Save size={16} />
                              </button>
                              <button 
                                onClick={() => { setEditingKpiIndex(null); setNewActualValue(''); }}
                                className="bg-slate-200 text-slate-600 p-2 rounded-xl hover:bg-slate-300 transition-colors shrink-0"
                                title="Cancel"
                              >
                                <X size={16} />
                              </button>
                            </div>
                          ) : (
                            <div className="flex justify-end pt-1">
                              <button 
                                onClick={() => { setEditingKpiIndex(i); setNewActualValue(metric.actual.toString()); }}
                                className="text-[10px] font-black uppercase text-slate-500 hover:text-indigo-600 transition-colors tracking-widest flex items-center gap-1.5"
                              >
                                <RefreshCw size={10} /> Update Monitoring Value
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* AI evaluation request */}
                  <div className="pt-4 border-t border-slate-100">
                    <div className="bg-slate-900 rounded-3xl p-6 text-white relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover:scale-110 transition-transform">
                        <BrainCircuit size={100} />
                      </div>
                      
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                          <span className="flex items-center gap-2 text-blue-400 text-xs font-black uppercase tracking-widest">
                            <Zap size={14} /> AI Impact Synthesizer
                          </span>
                          <h4 className="text-sm font-black text-slate-100 mt-1">Construct immediate impact evaluation report</h4>
                          <p className="text-[10px] text-slate-400 mt-0.5">Calculates efficiency indexes, community pacing, and confidence.</p>
                        </div>
                        <button 
                          onClick={triggerProjectEvaluation}
                          disabled={isEvalLoading}
                          className="bg-blue-600 hover:bg-blue-500 text-white rounded-xl px-5 py-3 text-xs font-black uppercase tracking-widest shrink-0 shadow-lg shadow-blue-500/20 active:scale-95 transition-all disabled:opacity-50 disabled:pointer-events-none flex items-center gap-2"
                        >
                          {isEvalLoading ? (
                            <>
                              <Loader2 size={14} className="animate-spin" /> Evaluating...
                            </>
                          ) : (
                            <>
                              <Sparkles size={14} /> Run Evaluation
                            </>
                          )}
                        </button>
                      </div>

                      {projectEvaluation && (
                        <div className="mt-6 p-5 bg-white/5 border border-white/10 rounded-2xl animate-in fade-in duration-300">
                          <div className="prose prose-invert prose-xs text-slate-300 leading-relaxed font-medium">
                            <Markdown>{projectEvaluation}</Markdown>
                          </div>
                          <div className="flex gap-4 pt-4 mt-4 border-t border-white/5 text-[9px] font-black text-emerald-400 uppercase tracking-widest">
                            <span className="flex items-center gap-1"><Award size={12} /> Status: Evaluated</span>
                            <span className="flex items-center gap-1 text-indigo-400"><CheckCircle2 size={12} /> Alignment verified</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400">
                  No active projects available to monitor.
                </div>
              )}
            </div>
          </div>

          {/* RIGHT SIDE: STRATEGIC LEARNING HUB */}
          <div className="lg:col-span-5 space-y-8">
            
            {/* GLOBAL MEL SYNTHESIS CARD */}
            <div className="bg-gradient-to-br from-indigo-900 to-indigo-950 p-8 rounded-[32px] text-white shadow-xl relative overflow-hidden group border border-indigo-500/20">
              <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none group-hover:scale-110 transition-transform">
                <Lightbulb size={120} />
              </div>
              <div className="relative z-10 space-y-4">
                <span className="flex items-center gap-2 text-amber-400 text-xs font-black uppercase tracking-widest">
                  <GraduationCap size={16} /> Global Institutional Learning
                </span>
                <h3 className="text-lg font-black tracking-tight text-white">Cross-Project Learning Synthesis</h3>
                <p className="text-xs text-indigo-200 leading-relaxed font-medium">
                  Trigger a system-wide strategic learning review. Synthesizes success multipliers, bottlenecks, and cross-sector insights using generative modeling.
                </p>
                <div className="pt-2">
                  <button 
                    onClick={triggerGlobalLearning}
                    disabled={isGlobalLoading}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-900 rounded-xl px-6 py-3 text-xs font-black uppercase tracking-widest shadow-lg shadow-amber-500/10 active:scale-95 transition-all disabled:opacity-50 disabled:pointer-events-none flex items-center gap-2"
                  >
                    {isGlobalLoading ? (
                      <>
                        <Loader2 size={14} className="animate-spin" /> Synthesizing...
                      </>
                    ) : (
                      <>
                        <BrainCircuit size={14} /> Synthesize Lessons Learned
                      </>
                    )}
                  </button>
                </div>
              </div>

              {globalLearning && (
                <div className="mt-6 p-5 bg-white/5 border border-white/10 rounded-2xl max-h-[300px] overflow-y-auto scrollbar-hide animate-in fade-in duration-300 space-y-3">
                  <div className="prose prose-invert prose-xs text-slate-200 leading-relaxed font-medium text-xs">
                    <Markdown>{globalLearning}</Markdown>
                  </div>
                </div>
              )}
            </div>

            {/* ADAPTATION PLAYBOOK GENERATOR */}
            {selectedProject && (
              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center">
                    <BrainCircuit size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-800 uppercase tracking-tight">Adaptive Action Playbook</h4>
                    <p className="text-[9px] text-slate-400 uppercase font-bold">Project: {selectedProject.name}</p>
                  </div>
                </div>
                <p className="text-xs text-slate-500 font-medium leading-relaxed">
                  Generates corrective field actions, supplying active strategic learning and policy recommendations.
                </p>
                <button 
                  onClick={triggerProjectPlaybook}
                  disabled={isPlaybookLoading}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest active:scale-95 transition-all disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2"
                >
                  {isPlaybookLoading ? (
                    <>
                      <Loader2 size={12} className="animate-spin" /> compiling...
                    </>
                  ) : (
                    <>
                      <Lightbulb size={12} className="text-amber-400" /> Compile Project Adaptation Plan
                    </>
                  )}
                </button>

                {projectPlaybook && (
                  <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-xl max-h-[250px] overflow-y-auto scrollbar-hide text-xs leading-relaxed text-slate-700 font-medium animate-in fade-in duration-300">
                    <Markdown>{projectPlaybook}</Markdown>
                  </div>
                )}
              </div>
            )}

            {/* INSTITUTIONAL KNOWLEDGE REPOSITORY */}
            <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm space-y-6">
              <div>
                <h3 className="text-md font-black text-slate-900 tracking-tight">Archive Lesson Learned</h3>
                <p className="text-xs text-slate-400 font-bold uppercase mt-1">Build persistent institutional memory</p>
              </div>

              <form onSubmit={handleSaveLesson} className="space-y-4">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Target Sector/Category</label>
                  <select 
                    value={newLessonCategory}
                    onChange={(e) => setNewLessonCategory(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                  >
                    <option value="Infrastructure">Infrastructure</option>
                    <option value="Energy">Energy</option>
                    <option value="Finance">Finance</option>
                    <option value="General">General / Administrative</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Lesson Statement</label>
                  <textarea 
                    rows={2}
                    placeholder="E.g., Procurement delays in Rural Energy solar grids are exacerbated during wet seasons..."
                    value={newLessonText}
                    onChange={(e) => setNewLessonText(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs font-semibold rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Actionable Adaptation</label>
                  <input 
                    type="text"
                    placeholder="E.g., Secure battery arrays prior to wet season kickoff..."
                    value={newLessonAction}
                    onChange={(e) => setNewLessonAction(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs font-semibold rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-slate-400"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/10 active:scale-95 transition-all"
                >
                  <Plus size={14} /> Log Adaptive Knowledge Entry
                </button>
              </form>

              {/* Saved lessons list */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Institutional Memory Logs</h4>
                <div className="space-y-3 max-h-[300px] overflow-y-auto scrollbar-hide pr-1">
                  {savedLessons.map((lesson) => (
                    <div key={lesson.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 relative group flex flex-col justify-between">
                      <button 
                        onClick={() => handleDeleteLesson(lesson.id)}
                        className="absolute top-3 right-3 text-slate-300 hover:text-red-500 transition-colors p-1"
                        title="Remove Lesson"
                      >
                        <Trash2 size={14} />
                      </button>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase ${
                            lesson.category === 'Infrastructure' ? 'bg-blue-100 text-blue-700' :
                            lesson.category === 'Energy' ? 'bg-amber-100 text-amber-700' :
                            lesson.category === 'Finance' ? 'bg-emerald-100 text-emerald-700' :
                            'bg-slate-100 text-slate-700'
                          }`}>
                            {lesson.category}
                          </span>
                          <span className="text-[9px] text-slate-400 font-bold uppercase">{lesson.projectTitle}</span>
                        </div>
                        <p className="text-xs text-slate-700 font-medium leading-relaxed pr-6">{lesson.lessonText}</p>
                        <div className="pt-2 border-t border-slate-200/50">
                          <span className="text-[9px] font-black uppercase text-indigo-600 tracking-widest block">Action Item:</span>
                          <span className="text-xs text-slate-600 font-semibold">{lesson.actionItem}</span>
                        </div>
                        <span className="text-[8px] text-slate-400 font-bold block pt-1">{new Date(lesson.timestamp).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                  {savedLessons.length === 0 && (
                    <p className="text-center py-6 text-slate-400 text-xs font-bold">No stored lessons in repository.</p>
                  )}
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
