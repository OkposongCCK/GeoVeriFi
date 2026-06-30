
import React, { useState, useRef, useEffect } from 'react';
import { X, Shield, Lock, AlertTriangle, Settings, Activity, Download, Image as ImageIcon, CreditCard, CheckCircle2, Zap, Globe, RefreshCcw, Presentation } from 'lucide-react';
import { FinancialAlert, User } from '../types';
import { Logo } from './Logo';
import { PitchDeck } from './PitchDeck';

interface AdminPortalProps {
  isOpen: boolean;
  onClose: () => void;
  alerts: FinancialAlert[];
  allUsers: User[];
  onUpdateUser: (id: string, updates: Partial<User>) => void;
  onSilenceAlert: (id: string) => void;
  onInjectAlert: () => void;
  onWipeLogs: () => void;
  onShowToast: (msg: string) => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({ 
  isOpen, onClose, alerts, allUsers, onUpdateUser, onSilenceAlert, onInjectAlert, onWipeLogs, onShowToast 
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'alerts' | 'subscriptions' | 'system' | 'deck'>('alerts');
  const [isDownloading, setIsDownloading] = useState(false);
  const [paymentMode, setPaymentMode] = useState<'test' | 'live'>('test');
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedMode = localStorage.getItem('geoverifi_payment_mode') as 'test' | 'live';
    if (savedMode) setPaymentMode(savedMode);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'GeoVeriFiDDW' || password === 'GeoVeriFiDDW$$') {
      setIsAuthenticated(true);
      setError('');
    } else {
      setError('Invalid system credentials.');
    }
  };

  const togglePaymentMode = () => {
    const newMode = paymentMode === 'test' ? 'live' : 'test';
    setPaymentMode(newMode);
    localStorage.setItem('geoverifi_payment_mode', newMode);
    onShowToast(`System switched to Paystack ${newMode.toUpperCase()} environment.`);
  };

  const approveSubscription = (user: User) => {
    if (!user.pendingTier) return;
    onUpdateUser(user.id, {
      tier: user.pendingTier,
      pendingTier: undefined,
      isVerified: true
    });
    onShowToast(`Subscription approved for ${user.email}`);
  };

  const rejectSubscription = (userId: string) => {
    onUpdateUser(userId, { pendingTier: undefined });
    onShowToast(`Subscription request rejected.`);
  };

  const downloadLogoAsPng = () => {
    setIsDownloading(true);
    const svgElement = previewRef.current?.querySelector('svg');
    if (!svgElement) {
      setIsDownloading(false);
      return;
    }

    const svgData = new XMLSerializer().serializeToString(svgElement);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    const size = 1024;
    canvas.width = size;
    canvas.height = size;

    img.onload = () => {
      if (ctx) {
        ctx.clearRect(0, 0, size, size);
        ctx.drawImage(img, 0, 0, size, size);
        const pngUrl = canvas.toDataURL('image/png');
        const downloadLink = document.createElement('a');
        downloadLink.download = 'geoverifi-official-logo.png';
        downloadLink.href = pngUrl;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
      }
      setIsDownloading(false);
      onShowToast("High-res logo download started.");
    };

    const encodedSvg = btoa(unescape(encodeURIComponent(svgData)));
    img.src = `data:image/svg+xml;base64,${encodedSvg}`;
  };

  if (!isOpen) return null;

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/90 backdrop-blur-xl p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-300">
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Lock className="text-blue-600" size={32} />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">System Administration</h2>
            <p className="text-slate-500 text-sm mb-8">Access restricted to authorized auditors only.</p>
            
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="text-left">
                <label className="text-xs font-bold text-slate-400 uppercase mb-1.5 block">Access Token</label>
                <input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••••"
                  className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  autoFocus
                />
                {error && <p className="text-red-500 text-xs mt-2 font-medium">{error}</p>}
              </div>
              <button 
                type="submit"
                className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
              >
                Authenticate Session
              </button>
            </form>
            <button onClick={onClose} className="mt-6 text-slate-400 hover:text-slate-600 text-sm font-medium">Cancel and Return</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 md:p-10">
      <div className="bg-slate-50 rounded-3xl shadow-2xl w-full max-w-6xl h-full flex flex-col overflow-hidden border border-white/20">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-slate-900 rounded-lg text-white">
              <Shield size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Admin Control Center</h2>
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold text-green-600">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                Secure Auditor Session
              </div>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X size={24} className="text-slate-400" />
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar Tabs */}
          <div className="w-64 bg-white border-r border-slate-200 p-4 space-y-2">
            <button 
              onClick={() => setActiveTab('alerts')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'alerts' ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <AlertTriangle size={18} /> Risk Management
            </button>
            <button 
              onClick={() => setActiveTab('subscriptions')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'subscriptions' ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <CreditCard size={18} /> Subscriptions
            </button>
            <button 
              onClick={() => setActiveTab('system')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'system' ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <Settings size={18} /> System Settings
            </button>
            <button 
              onClick={() => setActiveTab('deck')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'deck' ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <Presentation size={18} /> Investor Pitch Deck
            </button>
          </div>

          {/* Content Area */}
          <div className="flex-1 p-8 overflow-y-auto">
            {activeTab === 'alerts' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-bold text-slate-800">Active Alert Overrides</h3>
                  <p className="text-xs text-slate-400">{alerts.length} managed risk items</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {alerts.map(a => (
                    <div key={a.id} className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm flex justify-between items-start transition-all hover:border-slate-300">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`w-2 h-2 rounded-full ${a.severity === 'high' ? 'bg-red-500' : 'bg-amber-500'}`}></span>
                          <span className="text-xs font-bold text-slate-700">{a.type}</span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">{a.message}</p>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => onSilenceAlert(a.id)}
                          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-red-500 transition-colors" 
                          title="Silence Alert"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                  <button 
                    onClick={onInjectAlert}
                    className="border-2 border-dashed border-slate-200 rounded-xl p-6 flex flex-col items-center justify-center gap-2 text-slate-400 hover:border-blue-300 hover:text-blue-500 hover:bg-blue-50/50 transition-all active:scale-95"
                  >
                    <Activity size={24} />
                    <span className="text-xs font-bold uppercase tracking-wider">Inject Manual Audit Alert</span>
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'subscriptions' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Subscription Management</h3>
                  <p className="text-sm text-slate-500">Approve or manage user account tiers and verifications.</p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400">
                      <tr>
                        <th className="px-6 py-4">User / Organization</th>
                        <th className="px-6 py-4">Current Tier</th>
                        <th className="px-6 py-4">Request</th>
                        <th className="px-6 py-4">Identity</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {allUsers.map(user => (
                        <tr key={user.id} className="text-sm hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-bold text-slate-800">{user.email}</div>
                            <div className="text-[10px] text-slate-400 uppercase font-black">{user.organization}</div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-tight ${
                              user.tier === 'Enterprise' ? 'bg-slate-900 text-white' :
                              user.tier === 'Pro' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'
                            }`}>
                              {user.tier}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            {user.pendingTier ? (
                              <div className="flex items-center gap-1.5 text-amber-600 font-bold">
                                <Zap size={14} />
                                Upgrade to {user.pendingTier}
                              </div>
                            ) : (
                              <span className="text-slate-300">No active request</span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            {user.isVerified ? (
                              <div className="flex items-center gap-1.5 text-green-600 font-bold">
                                <CheckCircle2 size={14} /> Verified
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5 text-slate-400 font-bold italic">
                                Unverified
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 text-right">
                            {user.pendingTier ? (
                              <div className="flex justify-end gap-2">
                                <button 
                                  onClick={() => approveSubscription(user)}
                                  className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-green-700 transition-all shadow-sm"
                                >
                                  Approve
                                </button>
                                <button 
                                  onClick={() => rejectSubscription(user.id)}
                                  className="px-3 py-1.5 bg-white border border-slate-200 text-slate-400 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-red-50 hover:text-red-500 transition-all"
                                >
                                  Reject
                                </button>
                              </div>
                            ) : (
                              <button className="text-xs font-bold text-slate-400 hover:text-blue-600">Edit User</button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'system' && (
              <div className="max-w-2xl space-y-8">
                {/* Brand Assets Section */}
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                  <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
                    <ImageIcon size={18} className="text-blue-600" />
                    <h4 className="text-sm font-bold text-slate-800 uppercase tracking-tight">System Brand Assets</h4>
                  </div>
                  <div className="p-6 flex flex-col md:flex-row items-center gap-8">
                    <div ref={previewRef} className="p-8 bg-slate-100 rounded-2xl border border-slate-200 flex items-center justify-center transition-transform hover:scale-105">
                      <Logo className="scale-[2.0]" />
                    </div>
                    <div className="flex-1 space-y-4 text-center md:text-left">
                      <div>
                        <p className="text-sm font-bold text-slate-800">Official Platform Logo</p>
                        <p className="text-xs text-slate-500 mt-1">High-resolution export for reports and external verification documents.</p>
                      </div>
                      <button 
                        onClick={downloadLogoAsPng}
                        disabled={isDownloading}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 disabled:opacity-50 active:scale-95"
                      >
                        {isDownloading ? (
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                          <Download size={18} />
                        )}
                        Download Logo (PNG)
                      </button>
                    </div>
                  </div>
                </div>

                {/* Payment Environment Toggle */}
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                  <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
                    <Globe size={18} className="text-blue-600" />
                    <h4 className="text-sm font-bold text-slate-800 uppercase tracking-tight">Payment Environment</h4>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-slate-800">Switch Paystack Gateway</p>
                        <p className="text-xs text-slate-500 mt-1">Toggle between Test and Live keys for transaction processing.</p>
                      </div>
                      <button 
                        onClick={togglePaymentMode}
                        className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 shadow-sm active:scale-95 ${
                          paymentMode === 'live' ? 'bg-emerald-600 text-white shadow-emerald-100 hover:bg-emerald-700' : 'bg-amber-500 text-white shadow-amber-100 hover:bg-amber-600'
                        }`}
                      >
                        <RefreshCcw size={14} className={paymentMode === 'live' ? '' : 'rotate-180'} />
                        {paymentMode.toUpperCase()} MODE
                      </button>
                    </div>
                    <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                       <div className="flex justify-between items-center text-[10px] font-mono">
                          <span className="text-slate-400 uppercase">Active Public Key:</span>
                          <span className="text-slate-600 font-bold">{paymentMode === 'live' ? 'pk_live_...46cb' : 'pk_test_...3ee6'}</span>
                       </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-800 mb-4">Integrity Parameters</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-white rounded-xl border border-slate-200 hover:shadow-sm transition-shadow">
                      <div>
                        <p className="text-sm font-bold text-slate-800">AI Sensitivity Level</p>
                        <p className="text-xs text-slate-500">Threshold for flagging vendor anomalies.</p>
                      </div>
                      <select 
                        onChange={(e) => onShowToast(`Sensitivity set to ${e.target.value}`)}
                        className="bg-slate-100 border-none rounded-lg text-xs font-bold px-3 py-1.5 focus:ring-2 focus:ring-blue-500 cursor-pointer"
                      >
                        <option>Balanced</option>
                        <option>Strict</option>
                        <option>Aggressive</option>
                      </select>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-white rounded-xl border border-slate-200 hover:shadow-sm transition-shadow">
                      <div>
                        <p className="text-sm font-bold text-slate-800">GPS Verification TTL</p>
                        <p className="text-xs text-slate-500">Minutes before a location tag expires.</p>
                      </div>
                      <input 
                        type="number" 
                        defaultValue="120" 
                        onBlur={(e) => onShowToast(`TTL updated to ${e.target.value} minutes`)}
                        className="w-24 bg-slate-100 border-none rounded-lg text-xs font-bold px-3 py-2 text-center focus:ring-2 focus:ring-blue-500 outline-none" 
                      />
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-amber-50 rounded-2xl border border-amber-200">
                  <div className="flex gap-4">
                    <AlertTriangle className="text-amber-600 shrink-0" />
                    <div>
                      <p className="text-sm font-bold text-amber-900">Danger Zone</p>
                      <p className="text-xs text-amber-700 mb-4">Irreversible system-wide actions.</p>
                      <button 
                        onClick={onWipeLogs}
                        className="px-6 py-2.5 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 transition-all active:scale-95 shadow-lg shadow-red-100"
                      >
                        Wipe Audit Logs
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'deck' && (
              <PitchDeck onShowToast={onShowToast} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
