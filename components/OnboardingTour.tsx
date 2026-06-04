
import React, { useState } from 'react';
import { X, ChevronRight, CheckCircle2, ShieldCheck, Zap, BarChart3 } from 'lucide-react';

interface TourStep {
  title: string;
  description: string;
  icon: React.ReactNode;
}

const TOUR_STEPS: TourStep[] = [
  {
    title: "Welcome to GeoVeriFi",
    description: "Your new command center for absolute project accountability and transparent fund tracking.",
    icon: <ShieldCheck size={32} className="text-blue-600" />
  },
  {
    title: "Real-time Dashboard",
    description: "Monitor fund flow from allocation to ground utilization. Keep an eye on sector breakdowns and trends.",
    icon: <BarChart3 size={32} className="text-indigo-600" />
  },
  {
    title: "AI-Powered Compliance",
    description: "Our automated auditing engine flags anomalies and risks before they become financial liabilities.",
    icon: <Zap size={32} className="text-amber-600" />
  },
  {
    title: "Ground Verification",
    description: "GPS-tagged proof of work ensures that tranches are released only when milestones are physically verified.",
    icon: <CheckCircle2 size={32} className="text-green-600" />
  }
];

export const OnboardingTour: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);

  if (!isOpen) return null;

  const step = TOUR_STEPS[currentStep];
  const isLast = currentStep === TOUR_STEPS.length - 1;

  const nextStep = () => {
    if (isLast) {
      onClose();
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-white w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        {/* Progress Bar */}
        <div className="absolute top-0 left-0 w-full h-1.5 flex gap-1 px-4 pt-4">
          {TOUR_STEPS.map((_, i) => (
            <div 
              key={i} 
              className={`h-full flex-1 rounded-full transition-all duration-500 ${
                i <= currentStep ? 'bg-blue-600' : 'bg-slate-100'
              }`}
            />
          ))}
        </div>

        <div className="p-10 pt-14 text-center space-y-6">
          <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto transition-transform duration-500 scale-110">
            {step.icon}
          </div>
          
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-slate-900 tracking-tight">{step.title}</h3>
            <p className="text-slate-500 leading-relaxed text-sm">{step.description}</p>
          </div>

          <div className="pt-4 flex items-center justify-between">
            <button 
              onClick={onClose}
              className="text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors"
            >
              Skip Tour
            </button>
            <button 
              onClick={nextStep}
              className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-bold text-sm shadow-xl hover:bg-slate-800 transition-all flex items-center gap-2 active:scale-95"
            >
              {isLast ? "Get Started" : "Continue"}
              {!isLast && <ChevronRight size={18} />}
            </button>
          </div>
        </div>

        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 text-slate-300 hover:text-slate-500 transition-colors"
        >
          <X size={20} />
        </button>
      </div>
    </div>
  );
};
