
import React, { useState } from 'react';
import { 
  Map as MapIcon, 
  Layers, 
  Sparkles, 
  Search, 
  X, 
  MousePointer2, 
  Database, 
  Info, 
  Loader2, 
  MapPin, 
  Filter, 
  ChevronRight,
  TrendingUp,
  Globe
} from 'lucide-react';
import { GisLayer, Project } from '../types';
import { GIS_LAYERS } from '../constants';
import { getGisSiteAnalysis } from '../services/gemini';

interface GisPlanningProps {
  projects: Project[];
  onClose: () => void;
  onShowToast: (msg: string) => void;
}

export const GisPlanning: React.FC<GisPlanningProps> = ({ projects, onClose, onShowToast }) => {
  const [layers, setLayers] = useState<GisLayer[]>(GIS_LAYERS);
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number, lng: number } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);

  const toggleLayer = (id: string) => {
    setLayers(prev => prev.map(l => l.id === id ? { ...l, visible: !l.visible } : l));
  };

  const handleMapClick = (e: React.MouseEvent) => {
    // Simulating map click to get coordinates
    const lat = 40.7 + (Math.random() - 0.5) * 0.1;
    const lng = -74.0 + (Math.random() - 0.5) * 0.1;
    setSelectedLocation({ lat, lng });
    setAnalysisResult(null);
  };

  const runAnalysis = async () => {
    if (!selectedLocation) return;
    setIsAnalyzing(true);
    const activeLayers = layers.filter(l => l.visible).map(l => l.name);
    const result = await getGisSiteAnalysis(selectedLocation, activeLayers);
    setAnalysisResult(result);
    setIsAnalyzing(false);
    onShowToast("Spatial analysis complete.");
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 text-white animate-in fade-in duration-500 overflow-hidden rounded-[32px] border border-white/10 shadow-2xl">
      {/* GIS Header */}
      <div className="bg-slate-900/80 backdrop-blur-md px-8 py-4 border-b border-white/10 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Globe size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight">GIS Planning Engine</h2>
            <p className="text-[10px] text-blue-400 font-black uppercase tracking-widest">Spatial Data Systems v4.0</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden lg:flex items-center gap-2 bg-slate-800 rounded-full px-4 py-1.5 border border-white/5">
            <Search size={14} className="text-slate-400" />
            <input type="text" placeholder="Search coordinates..." className="bg-transparent border-none outline-none text-xs w-48 placeholder:text-slate-600" />
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400">
            <X size={20} />
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden relative">
        {/* Map Area */}
        <div 
          className="flex-1 relative cursor-crosshair group bg-slate-900" 
          onClick={handleMapClick}
        >
          {/* Mock Grid Lines */}
          <div className="absolute inset-0 opacity-10 bg-[linear-gradient(rgba(255,255,255,.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.1)_1px,transparent_1px)] bg-[size:40px_40px]" />
          
          {/* Layer Visualizations (Simulated) */}
          {layers.find(l => l.id === 'l1' && l.visible) && (
            <div className="absolute inset-0 bg-orange-500/10 mix-blend-overlay animate-pulse" />
          )}
          {layers.find(l => l.id === 'l2' && l.visible) && (
            <div className="absolute inset-0 bg-gradient-to-tr from-red-600/20 via-transparent to-red-600/20" />
          )}

          {/* Project Markers */}
          {projects.map((p, idx) => (
            <div key={p.id} className="absolute transition-all hover:scale-125 group/marker" style={{ top: `${30 + idx*10}%`, left: `${20 + idx*15}%` }}>
              <div className="relative">
                <MapPin className="text-blue-500 drop-shadow-[0_0_10px_rgba(59,130,246,0.5)]" size={32} />
                <div className="absolute top-0 left-full ml-2 opacity-0 group-hover/marker:opacity-100 transition-opacity bg-slate-800/90 border border-white/10 px-3 py-2 rounded-xl backdrop-blur-md whitespace-nowrap z-50">
                  <p className="text-xs font-bold">{p.name}</p>
                  <p className="text-[10px] text-blue-400 uppercase font-black">{p.sector}</p>
                </div>
              </div>
            </div>
          ))}

          {/* Selected Pointer */}
          {selectedLocation && (
            <div className="absolute z-40 transform -translate-x-1/2 -translate-y-1/2 animate-in zoom-in-0 duration-300" style={{ top: '50%', left: '50%' }}>
              <div className="relative">
                <div className="absolute -inset-4 bg-blue-500/20 rounded-full animate-ping" />
                <MousePointer2 className="text-white drop-shadow-md" size={32} />
              </div>
            </div>
          )}

          {/* Map Controls */}
          <div className="absolute bottom-8 left-8 space-y-2">
            <div className="bg-slate-900/90 backdrop-blur-md p-2 rounded-2xl border border-white/10 flex flex-col gap-2">
              <button className="p-2 hover:bg-slate-800 rounded-xl transition-colors text-white">+</button>
              <div className="h-px bg-white/10" />
              <button className="p-2 hover:bg-slate-800 rounded-xl transition-colors text-white">-</button>
            </div>
            <button className="bg-slate-900/90 backdrop-blur-md p-3 rounded-2xl border border-white/10 hover:bg-slate-800 transition-colors">
              <Filter size={18} />
            </button>
          </div>
        </div>

        {/* GIS Sidebar */}
        <div className="w-96 bg-slate-900/95 backdrop-blur-xl border-l border-white/10 flex flex-col overflow-hidden">
          {/* Layers Section */}
          <div className="p-6 border-b border-white/10">
            <h3 className="text-sm font-black uppercase text-slate-500 tracking-widest mb-4 flex items-center gap-2">
              <Layers size={14} /> Data Overlays
            </h3>
            <div className="space-y-2">
              {layers.map(layer => (
                <button 
                  key={layer.id}
                  onClick={() => toggleLayer(layer.id)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${
                    layer.visible 
                      ? 'bg-blue-600/20 border-blue-500/50 text-white shadow-lg shadow-blue-500/10' 
                      : 'bg-slate-800/50 border-white/5 text-slate-400 hover:border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full`} style={{ backgroundColor: layer.color }} />
                    <span className="text-xs font-bold">{layer.name}</span>
                  </div>
                  {layer.visible ? <ChevronRight size={14} className="text-blue-400" /> : <div className="w-3.5" />}
                </button>
              ))}
            </div>
          </div>

          {/* Site Analysis Section */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <h3 className="text-sm font-black uppercase text-slate-500 tracking-widest mb-4 flex items-center gap-2">
              <Database size={14} /> Site Intelligence
            </h3>

            {!selectedLocation ? (
              <div className="py-12 text-center space-y-4 opacity-40">
                <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto">
                  <MousePointer2 size={32} />
                </div>
                <p className="text-xs font-medium max-w-[200px] mx-auto leading-relaxed">Click on the map to define planning coordinates for AI analysis.</p>
              </div>
            ) : (
              <div className="space-y-6 animate-in slide-in-from-right-4">
                <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
                  <p className="text-[10px] font-black uppercase text-blue-400 tracking-widest mb-2">Active Coordinates</p>
                  <div className="flex justify-between items-center">
                    <div className="font-mono text-xs">
                      LAT: {selectedLocation.lat.toFixed(4)}<br />
                      LNG: {selectedLocation.lng.toFixed(4)}
                    </div>
                    <button 
                      onClick={runAnalysis}
                      disabled={isAnalyzing}
                      className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 disabled:opacity-50"
                    >
                      {isAnalyzing ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                      Run Spatial AI
                    </button>
                  </div>
                </div>

                {analysisResult && (
                  <div className="space-y-4 animate-in fade-in zoom-in-95">
                    <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                      <div className="flex items-center gap-2 mb-3">
                        <TrendingUp size={16} className="text-green-400" />
                        <h4 className="text-xs font-bold">Suitability Score: 88/100</h4>
                      </div>
                      <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap font-medium">
                        {analysisResult}
                      </div>
                    </div>
                    <button className="w-full bg-slate-100 text-slate-950 py-3 rounded-xl font-bold text-xs hover:bg-white transition-all shadow-xl active:scale-95">
                      Initialize Planning Document
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* System Footer */}
          <div className="p-6 bg-slate-950/50 border-t border-white/10">
            <div className="flex items-center gap-3 text-slate-500">
              <Info size={16} />
              <p className="text-[10px] leading-relaxed italic uppercase font-bold tracking-tight">GIS tranches are cross-referenced with regional demographic databases.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
