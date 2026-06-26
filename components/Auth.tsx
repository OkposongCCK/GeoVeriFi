
import React, { useState } from 'react';
import { 
  Mail, 
  Lock, 
  User as UserIcon, 
  Building2, 
  ChevronRight, 
  ChevronDown, 
  ShieldCheck, 
  ArrowRight, 
  Loader2, 
  CheckCircle2, 
  Globe, 
  Users, 
  Briefcase,
  Instagram,
  Facebook,
  Linkedin
} from 'lucide-react';
import { User, UserRole, SubscriptionTier } from '../types';
import { Logo } from './Logo';
import { SUPPORTED_CURRENCIES } from '../constants';

interface AuthProps {
  onLogin: (user: User) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<'login' | 'register' | 'verify'>('login');
  const [role, setRole] = useState<UserRole>('ProjectManager');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [isProcessing, setIsProcessing] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [logoClicks, setLogoClicks] = useState(0);
  const [isAdminMode, setIsAdminMode] = useState(false);

  const handleLogoClick = () => {
    const newClicks = logoClicks + 1;
    setLogoClicks(newClicks);
    if (newClicks >= 2) {
      setIsAdminMode(true);
      setEmail('admin@geoverifi.com');
      // We don't pre-fill password for security, but the user knows it's GeoVeriFiDDW$$
    }
  };

  const handleAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    // Simulation delay for "Integrity Check"
    await new Promise(r => setTimeout(r, 1500));
    
    if (mode === 'register') {
      setMode('verify');
    } else if (mode === 'verify') {
      const mockUser: User = {
        id: 'USR-' + Math.random().toString(36).substr(2, 9),
        email,
        role,
        isVerified: true,
        tier: 'Free',
        organization: 'Independent Entity',
        currency
      };
      onLogin(mockUser);
    } else {
      // Admin check
      if (email.toLowerCase().trim() === 'admin@geoverifi.com' && password.trim() === 'GeoVeriFiDDW$$') {
        const adminUser: User = {
          id: 'USR-ADMIN-001',
          email,
          role: 'SystemAdmin' as any, // We'll need to ensure this role exists or is handled
          isVerified: true,
          tier: 'Enterprise',
          organization: 'GeoVeriFi Core',
          currency: 'USD'
        };
        onLogin(adminUser);
        setIsProcessing(false);
        return;
      }

      // Login simulation with selected role
      const mockUser: User = {
        id: role === 'ProjectManager' ? 'USR-PM-001' : 'USR-ST-002',
        email,
        role: role,
        isVerified: true,
        tier: role === 'ProjectManager' ? 'Pro' : 'Enterprise',
        organization: role === 'ProjectManager' ? 'Global Infrastructure Corp' : 'UNOPS Strategic Hub',
        currency: 'USD'
      };
      onLogin(mockUser);
    }
    setIsProcessing(false);
  };

  const updateOtp = (index: number, val: string) => {
    if (val.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = val;
    setOtp(newOtp);
    if (val && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-[40px] shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in duration-700">
        {/* Progress Header */}
        <div className="bg-slate-900 p-10 text-center text-white relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 flex gap-1">
            <div className={`h-full flex-1 transition-all duration-500 ${mode === 'register' || mode === 'login' || mode === 'verify' ? 'bg-blue-600' : 'bg-slate-800'}`} />
            <div className={`h-full flex-1 transition-all duration-500 ${mode === 'verify' ? 'bg-blue-600' : 'bg-slate-800'}`} />
            <div className="h-full flex-1 bg-slate-800" />
          </div>
          <div className="absolute -right-10 -top-10 opacity-10 rotate-12">
            <ShieldCheck size={180} />
          </div>
          <div onClick={handleLogoClick} className="cursor-pointer transition-transform active:scale-95">
            <Logo className="mx-auto mb-6 relative z-10 scale-125" />
          </div>
          <h2 className="text-3xl font-black tracking-tighter relative z-10">GeoVeriFi</h2>
          <p className="text-blue-400 text-[10px] font-black uppercase tracking-[0.4em] mt-2 relative z-10">
            {isAdminMode ? 'System Administrator Access' : 'Accountability Gateway'}
          </p>
        </div>

        <div className="p-10">
          {mode === 'verify' ? (
            <div className="space-y-8 text-center animate-in fade-in zoom-in-95">
              <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-[24px] flex items-center justify-center mx-auto shadow-inner">
                <Mail size={40} />
              </div>
              <div>
                <h3 className="text-2xl font-black text-slate-800">Identify Confirmation</h3>
                <p className="text-sm text-slate-500 mt-2">Entering as <b className="text-slate-900">{role}</b>. Code sent to {email}.</p>
              </div>
              <div className="flex justify-center gap-3">
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    id={`otp-${i}`}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => updateOtp(i, e.target.value)}
                    className="w-14 h-16 bg-slate-100 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-2xl text-center text-2xl font-black outline-none transition-all shadow-sm"
                  />
                ))}
              </div>
              <button 
                onClick={handleAction}
                disabled={isProcessing || otp.some(d => !d)}
                className="w-full bg-slate-900 text-white py-5 rounded-[24px] font-black text-xs uppercase tracking-[0.3em] flex items-center justify-center gap-4 hover:bg-slate-800 transition-all active:scale-95 disabled:opacity-50 shadow-2xl"
              >
                {isProcessing ? <Loader2 className="animate-spin" size={20} /> : <ShieldCheck size={20} />}
                Authenticate Ledger Access
              </button>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Didn't receive code? <button className="text-blue-600 hover:underline">Request New Key</button></p>
            </div>
          ) : (
            <form onSubmit={handleAction} className="space-y-8 animate-in slide-in-from-bottom-4">
              {/* Role Selection - Visible for both Login and Register */}
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-[0.3em] ml-1 block text-center">Select Portal Identity</label>
                <div className="grid grid-cols-2 gap-4 p-1.5 bg-slate-100 rounded-[28px]">
                  <button 
                    type="button"
                    onClick={() => setRole('ProjectManager')}
                    className={`flex items-center justify-center gap-3 py-4 rounded-[22px] text-[10px] font-black uppercase tracking-widest transition-all ${role === 'ProjectManager' ? 'bg-white text-slate-900 shadow-xl scale-[1.02]' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    <Briefcase size={16} /> Implementer
                  </button>
                  <button 
                    type="button"
                    onClick={() => setRole('Stakeholder')}
                    className={`flex items-center justify-center gap-3 py-4 rounded-[22px] text-[10px] font-black uppercase tracking-widest transition-all ${role === 'Stakeholder' ? 'bg-white text-slate-900 shadow-xl scale-[1.02]' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    <Users size={16} /> Stakeholder
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {mode === 'register' && (
                  <div className="relative group">
                    <UserIcon className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" size={20} />
                    <input 
                      type="text" 
                      placeholder="Full Legal Name" 
                      required
                      className="w-full pl-14 pr-6 py-4.5 bg-slate-50 border border-slate-100 rounded-[24px] focus:ring-4 focus:ring-blue-500/10 focus:bg-white outline-none text-sm font-bold transition-all placeholder:text-slate-300"
                    />
                  </div>
                )}
                <div className="relative group">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" size={20} />
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Work Email Address" 
                    required
                    className="w-full pl-14 pr-6 py-4.5 bg-slate-50 border border-slate-100 rounded-[24px] focus:ring-4 focus:ring-blue-500/10 focus:bg-white outline-none text-sm font-bold transition-all placeholder:text-slate-300"
                  />
                </div>
                <div className="relative group">
                  <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" size={20} />
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Secure Password" 
                    required
                    className="w-full pl-14 pr-6 py-4.5 bg-slate-50 border border-slate-100 rounded-[24px] focus:ring-4 focus:ring-blue-500/10 focus:bg-white outline-none text-sm font-bold transition-all placeholder:text-slate-300"
                  />
                </div>
                {mode === 'register' && (
                  <>
                    <div className="relative group">
                      <Building2 className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" size={20} />
                      <input 
                        type="text" 
                        placeholder="Organization / Government Body" 
                        required
                        className="w-full pl-14 pr-6 py-4.5 bg-slate-50 border border-slate-100 rounded-[24px] focus:ring-4 focus:ring-blue-500/10 focus:bg-white outline-none text-sm font-bold transition-all placeholder:text-slate-300"
                      />
                    </div>
                    <div className="relative group">
                      <Globe className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" size={20} />
                      <select 
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value)}
                        className="w-full pl-14 pr-6 py-4.5 bg-slate-50 border border-slate-100 rounded-[24px] focus:ring-4 focus:ring-blue-500/10 focus:bg-white outline-none text-sm font-bold transition-all appearance-none cursor-pointer text-slate-700"
                      >
                        {SUPPORTED_CURRENCIES.map(c => (
                          <option key={c.code} value={c.code}>{c.name} ({c.symbol})</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" size={20} />
                    </div>
                  </>
                )}
              </div>

              <button 
                type="submit"
                disabled={isProcessing}
                className="w-full bg-blue-600 text-white py-5 rounded-[24px] font-black text-xs uppercase tracking-[0.3em] flex items-center justify-center gap-4 hover:bg-blue-700 transition-all shadow-2xl shadow-blue-200 active:scale-95 disabled:opacity-50"
              >
                {isProcessing ? <Loader2 className="animate-spin" size={20} /> : (mode === 'login' ? `Login as ${role}` : 'Initialize Registration')}
                <ArrowRight size={20} />
              </button>

              <div className="text-center pt-2">
                <button 
                  type="button"
                  onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                  className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-blue-600 transition-all"
                >
                  {mode === 'login' ? "No access key? Register Entity" : "Return to Authenticator Login"}
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="bg-slate-50 p-8 border-t border-slate-100 flex items-center gap-6">
          <div className="bg-green-100 text-green-600 p-3 rounded-2xl shrink-0 shadow-sm">
            <CheckCircle2 size={24} />
          </div>
          <p className="text-[10px] text-slate-500 font-black leading-relaxed uppercase tracking-widest opacity-70">
            System logs are immutable. By signing in, you consent to GPS-tagged auditing and real-time capital flow transparency.
          </p>
        </div>
      </div>
      
      <footer className="mt-12 text-center space-y-4">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
          &copy; {new Date().getFullYear()} GeoVeriFi. All rights reserved.
        </p>
        <div className="flex items-center justify-center gap-6 text-slate-300">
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
      </footer>
    </div>
  );
};
