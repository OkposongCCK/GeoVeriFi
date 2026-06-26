
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  X, 
  Video, 
  Mic, 
  MicOff, 
  VideoOff, 
  ShieldCheck, 
  Zap, 
  Loader2, 
  Camera,
  Activity,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { Project } from '../types';

interface FieldLiveProps {
  project: Project;
  onClose: () => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'warning') => void;
}

export const FieldLive: React.FC<FieldLiveProps> = ({ project, onClose, onShowToast }) => {
  const [isActive, setIsActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [transcriptions, setTranscriptions] = useState<{ role: 'user' | 'ai', text: string }[]>([]);
  const [integrityAlerts, setIntegrityAlerts] = useState<string[]>([]);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const frameIntervalRef = useRef<number | null>(null);
  const nextStartTimeRef = useRef(0);
  const outputAudioContextRef = useRef<AudioContext | null>(null);

  // Helper: Decode base64 (manual implementation)
  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  // Helper: Encode to base64 (manual implementation)
  const encode = (bytes: Uint8Array) => {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number) => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  const createAudioBlob = (data: Float32Array) => {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
      int16[i] = data[i] * 32768;
    }
    return {
      data: encode(new Uint8Array(int16.buffer)),
      mimeType: 'audio/pcm;rate=16000',
    };
  };

  const startSession = async () => {
    try {
      setIsActive(true);
      onShowToast("Initializing Neural Auditor...", "info");

      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: true, 
        video: { facingMode: 'environment', width: 640, height: 480 } 
      });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            onShowToast("Live Audit Active", "success");
            
            // Audio input
            const audioCtx = audioContextRef.current;
            if (audioCtx) {
              try {
                const source = audioCtx.createMediaStreamSource(stream);
                const processor = audioCtx.createScriptProcessor(4096, 1, 1);
                processor.onaudioprocess = (e) => {
                  if (isMuted) return;
                  const inputData = e.inputBuffer.getChannelData(0);
                  const pcmBlob = createAudioBlob(inputData);
                  sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
                };
                source.connect(processor);
                processor.connect(audioCtx.destination);
              } catch (audioErr) {
                console.error("Failed to initialize audio input processor:", audioErr);
              }
            }
            
            // Video frames
            frameIntervalRef.current = window.setInterval(() => {
              if (isVideoOff) return;
              const canvas = canvasRef.current;
              const video = videoRef.current;
              if (!canvas || !video) {
                console.warn("Canvas or video element not ready for verification capture");
                return;
              }
              const ctx = canvas.getContext('2d');
              if (!ctx) {
                console.warn("Could not get 2D context from canvas");
                return;
              }
              try {
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                canvas.toBlob(async (blob) => {
                  if (blob) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      const base64Data = (reader.result as string).split(',')[1];
                      sessionPromise.then(session => session.sendRealtimeInput({
                        media: { data: base64Data, mimeType: 'image/jpeg' }
                      }));
                    };
                    reader.readAsDataURL(blob);
                  }
                }, 'image/jpeg', 0.6);
              } catch (videoErr) {
                console.error("Error capturing video frame:", videoErr);
              }
            }, 1000); // 1 frame per second is enough for verification
          },
          onmessage: async (message: LiveServerMessage) => {
            // Handle Audio Output
            const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio && outputAudioContextRef.current) {
              const ctx = outputAudioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(ctx.destination);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
            }

            // Handle Transcriptions
            if (message.serverContent?.outputTranscription) {
              const text = message.serverContent.outputTranscription.text;
              setTranscriptions(prev => {
                const last = prev[prev.length - 1];
                if (last?.role === 'ai') return [...prev.slice(0, -1), { role: 'ai', text: last.text + text }];
                return [...prev, { role: 'ai', text }];
              });
            } else if (message.serverContent?.inputTranscription) {
              const text = message.serverContent.inputTranscription.text;
              setTranscriptions(prev => {
                const last = prev[prev.length - 1];
                if (last?.role === 'user') return [...prev.slice(0, -1), { role: 'user', text: last.text + text }];
                return [...prev, { role: 'user', text }];
              });
            }

            if (message.serverContent?.interrupted) {
              nextStartTimeRef.current = 0;
            }
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          outputAudioTranscription: {},
          inputAudioTranscription: {},
          systemInstruction: `You are a Senior Forensic Site Auditor for GeoVeriFi. You are verifying on-ground progress for project: ${project.name}. 
          Sector: ${project.sector}. Total Budget: $${project.totalBudget}. Current reported completion: ${project.completionPercentage}%.
          Your goal is to converse with the PM in the field, look at their camera feed, and confirm the work. 
          Be professional, skeptical but helpful. Ask them to show specific features like foundations, materials, or workers.
          If you see discrepancies between their video and the reported progress, flag it verbally.`,
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } } }
        }
      });
      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      onShowToast("Failed to access camera/mic", "warning");
      stopSession();
    }
  };

  const stopSession = () => {
    setIsActive(false);
    if (frameIntervalRef.current) clearInterval(frameIntervalRef.current);
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    if (sessionRef.current) sessionRef.current.close();
    if (audioContextRef.current) audioContextRef.current.close();
    if (outputAudioContextRef.current) outputAudioContextRef.current.close();
    sessionRef.current = null;
    audioContextRef.current = null;
    outputAudioContextRef.current = null;
    streamRef.current = null;
  };

  useEffect(() => {
    return () => stopSession();
  }, []);

  return (
    <div className="flex flex-col h-full bg-slate-950 rounded-[40px] overflow-hidden border border-white/10 shadow-2xl relative">
      {/* HUD Header */}
      <div className="absolute top-0 left-0 right-0 z-50 p-8 flex justify-between items-start pointer-events-none">
        <div className="flex items-center gap-4 pointer-events-auto">
          <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-blue-500/40 border border-white/20">
            <ShieldCheck size={28} />
          </div>
          <div>
            <h2 className="text-xl font-black text-white tracking-tight uppercase">Live Neural Audit</h2>
            <div className="flex items-center gap-2 text-[10px] font-black text-blue-400 uppercase tracking-widest">
              <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-green-500 animate-pulse' : 'bg-slate-500'}`} />
              {isActive ? 'Session Encrypted' : 'Standby Mode'}
            </div>
          </div>
        </div>
        <button 
          onClick={onClose} 
          className="p-3 bg-white/10 backdrop-blur-md rounded-2xl text-white hover:bg-white/20 transition-all pointer-events-auto"
        >
          <X size={24} />
        </button>
      </div>

      {/* Main Viewfinder */}
      <div className="flex-1 relative bg-slate-900 overflow-hidden flex items-center justify-center">
        {isActive ? (
          <>
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              muted 
              className={`w-full h-full object-cover grayscale brightness-75 contrast-125 transition-all duration-1000 ${isVideoOff ? 'opacity-0' : 'opacity-100'}`} 
            />
            <canvas ref={canvasRef} width="640" height="480" className="hidden" />
            
            {/* HUD Overlays */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute inset-10 border border-white/10 rounded-3xl" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 border border-blue-500/20 rounded-full flex items-center justify-center">
                 <div className="w-1 h-1 bg-blue-500 rounded-full" />
              </div>
              
              {/* Telemetry HUD */}
              <div className="absolute bottom-10 left-10 space-y-4">
                 <div className="bg-black/40 backdrop-blur-md border border-white/10 p-4 rounded-2xl flex items-center gap-4">
                    <Activity className="text-blue-400" size={20} />
                    <div>
                       <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Latency</div>
                       <div className="text-xs font-mono text-white">42ms</div>
                    </div>
                 </div>
                 <div className="bg-black/40 backdrop-blur-md border border-white/10 p-4 rounded-2xl flex items-center gap-4">
                    <Zap className="text-amber-400" size={20} />
                    <div>
                       <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Integrity Pulse</div>
                       <div className="text-xs font-mono text-white">99.8% Nominal</div>
                    </div>
                 </div>
              </div>

              {/* Transcription Waterfall */}
              <div className="absolute bottom-10 right-10 w-80 space-y-2 max-h-[40%] overflow-hidden">
                {transcriptions.slice(-3).map((t, i) => (
                  <div key={i} className={`p-4 rounded-2xl text-[11px] font-bold leading-relaxed border animate-in slide-in-from-right-4 ${
                    t.role === 'ai' ? 'bg-blue-600/20 text-blue-100 border-blue-500/20' : 'bg-white/10 text-white border-white/10'
                  }`}>
                    <span className="text-[9px] font-black uppercase tracking-widest block mb-1 opacity-50">{t.role === 'ai' ? 'Auditor' : 'Implementer'}</span>
                    {t.text}
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-8 text-center px-10">
            <div className="w-24 h-24 bg-white/5 border border-white/10 rounded-[32px] flex items-center justify-center text-slate-500 animate-pulse">
              <Camera size={48} />
            </div>
            <div>
              <h3 className="text-2xl font-black text-white tracking-tight">Initialize Ground Verification</h3>
              <p className="text-sm text-slate-400 mt-2 max-w-sm">Establish a neural-encrypted live link to confirm project milestones through visual inspection and verbal audit.</p>
            </div>
            <button 
              onClick={startSession}
              className="bg-blue-600 text-white px-12 py-5 rounded-3xl font-black text-xs uppercase tracking-[0.3em] shadow-2xl hover:bg-blue-500 transition-all flex items-center gap-4 active:scale-95"
            >
              <Zap size={22} className="text-amber-400" /> Start Audit Session
            </button>
          </div>
        )}
      </div>

      {/* Control Bar */}
      {isActive && (
        <div className="p-8 bg-slate-900 border-t border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMuted(!isMuted)}
              className={`p-4 rounded-2xl transition-all ${isMuted ? 'bg-red-500 text-white' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}
            >
              {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
            </button>
            <button 
              onClick={() => setIsVideoOff(!isVideoOff)}
              className={`p-4 rounded-2xl transition-all ${isVideoOff ? 'bg-red-500 text-white' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}
            >
              {isVideoOff ? <VideoOff size={24} /> : <Video size={24} />}
            </button>
          </div>
          
          <div className="flex flex-col items-center">
             <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">Session Target</div>
             <div className="text-sm font-black text-white">{project.name}</div>
          </div>

          <button 
            onClick={stopSession}
            className="bg-red-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-500 transition-all active:scale-95 shadow-xl shadow-red-900/20"
          >
            Terminate Session
          </button>
        </div>
      )}
    </div>
  );
};
