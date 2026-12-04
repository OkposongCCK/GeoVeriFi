
import React, { useState, useEffect } from 'react';
import { Check, Zap, Shield, Crown, X, Star, Globe, ShieldCheck, Loader2, CreditCard, Users, Info } from 'lucide-react';
import { User, SubscriptionTier } from '../types';

interface SubscriptionProps {
  user: User;
  onClose: () => void;
  onUpgrade: (tier: SubscriptionTier) => void;
}

// Extend window for Paystack
declare global {
  interface Window {
    PaystackPop: any;
  }
}

const PAYSTACK_KEYS = {
  test: 'pk_test_1600e30a788f1ef39c4f4a644366f56b83c53ee6',
  live: 'pk_live_747d8596c9b5a007d05affd563fededac2bd46cb'
};

interface PlanOption {
  name: string;
  price: string;
  numericPrice: number;
  priceSub?: string;
  description: string;
  features: string[];
  eligibilityNote?: string;
  tier: SubscriptionTier;
  color: string;
  popular?: boolean;
}

export const Subscription: React.FC<SubscriptionProps> = ({ user, onClose, onUpgrade }) => {
  const [isPaying, setIsPaying] = useState<string | null>(null);
  const [paymentMode, setPaymentMode] = useState<'test' | 'live'>('test');

  useEffect(() => {
    const savedMode = localStorage.getItem('geoverifi_payment_mode') as 'test' | 'live';
    if (savedMode) setPaymentMode(savedMode);
  }, []);

  const plans: PlanOption[] = [
    {
      name: 'Community Access',
      price: 'Free',
      numericPrice: 0,
      priceSub: 'Verified Membership',
      description: 'Open accountability access for verified local community participants.',
      features: [
        'Community members',
        'Community representatives',
        'Local project monitors',
        'Public access to non-sensitive project information'
      ],
      eligibilityNote: 'Granted once community members initiate and complete all required tasks that make them officially part of the community (criteria to be indicated).',
      tier: 'Free' as SubscriptionTier,
      color: 'bg-slate-100 text-slate-700 hover:bg-slate-200'
    },
    {
      name: 'Professional',
      price: '$149',
      numericPrice: 149,
      priceSub: '/mo per manager',
      description: 'Advanced automation for mid-sized implementers.',
      features: [
        'Unlimited Projects',
        'AI Predictive Forecasting',
        'Universal Tool Sync (Jira/Slack)',
        'Ledger Studio AI Suite',
        'Auto-Stakeholder Reports',
        'Neural Fraud Detection'
      ],
      tier: 'Pro' as SubscriptionTier,
      color: 'bg-blue-600 text-white hover:bg-blue-700',
      popular: true
    },
    {
      name: 'Enterprise',
      price: '$1,000',
      numericPrice: 1000,
      priceSub: 'one-time fee',
      description: 'Institutional grade for government institutions and international donors.',
      features: [
        'Custom SSO Integration',
        'Dedicated Cloud Instances',
        'White-labeled Portals',
        'Unlimited Stakeholders',
        'Strategic Governance Support',
        'Custom ERP & SAP Direct Sync'
      ],
      tier: 'Enterprise' as SubscriptionTier,
      color: 'bg-slate-900 text-white hover:bg-slate-800'
    }
  ];

  const handlePayment = (plan: PlanOption) => {
    if (plan.numericPrice === 0) {
      onUpgrade(plan.tier);
      return;
    }

    setIsPaying(plan.tier);

    const activeKey = paymentMode === 'live' ? PAYSTACK_KEYS.live : PAYSTACK_KEYS.test;

    const handler = window.PaystackPop.setup({
      key: activeKey,
      email: user.email,
      amount: plan.numericPrice * 100, // Amount in cents/kobo
      currency: 'USD',
      ref: `FT-${Date.now()}-${Math.floor(Math.random() * 1000000)}`,
      callback: (response: any) => {
        setIsPaying(null);
        console.log('Payment successful:', response);
        onUpgrade(plan.tier);
      },
      onClose: () => {
        setIsPaying(null);
      }
    });

    handler.openIframe();
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <div className="flex justify-between items-center bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">System Enrollment</h2>
          <p className="text-slate-500 text-sm mt-1 font-medium">Select the licensing tier that matches your organization's mandate.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className={`px-4 py-2 rounded-xl border text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${paymentMode === 'live' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
            <Globe size={14} /> {paymentMode} Environment
          </div>
          <button onClick={onClose} className="p-3 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
            <X size={24} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((plan) => (
          <div 
            key={plan.name} 
            className={`relative flex flex-col p-10 rounded-[40px] border transition-all hover:scale-[1.02] ${
              plan.popular ? 'border-blue-200 ring-8 ring-blue-50 bg-white shadow-2xl' : 'border-slate-100 bg-white shadow-sm'
            }`}
          >
            {plan.popular && (
              <div className="absolute top-0 right-10 -translate-y-1/2 bg-blue-600 text-white text-[10px] font-black uppercase tracking-[0.2em] px-5 py-2 rounded-full flex items-center gap-2 shadow-xl">
                <Star size={12} fill="white" /> Most Common
              </div>
            )}

            <div className="mb-8">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">{plan.name}</h3>
                {plan.tier === 'Free' && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full">
                    <Users size={11} /> Community
                  </span>
                )}
              </div>
              <div className="mt-6 flex items-baseline gap-2">
                <span className="text-5xl font-black text-slate-900 tracking-tighter">{plan.price}</span>
                {plan.priceSub && <span className="text-xs text-slate-400 font-black uppercase tracking-widest">{plan.priceSub}</span>}
              </div>
              <p className="text-sm text-slate-500 mt-4 leading-relaxed min-h-[3rem] font-medium">{plan.description}</p>
            </div>

            <div className="flex-1 space-y-4 mb-8 border-t border-slate-50 pt-8">
              {plan.features.map((feature) => (
                <div key={feature} className="flex items-start gap-4 text-xs font-black text-slate-600 uppercase tracking-tight">
                  <div className={`mt-0.5 p-1 rounded-lg ${plan.popular ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500'}`}>
                    <Check size={12} strokeWidth={4} />
                  </div>
                  <span>{feature}</span>
                </div>
              ))}

              {plan.eligibilityNote && (
                <div className="mt-6 p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-start gap-3">
                  <Info size={16} className="text-blue-600 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-slate-600 font-semibold leading-relaxed">
                    {plan.eligibilityNote}
                  </p>
                </div>
              )}
            </div>

            <button 
              onClick={() => handlePayment(plan)}
              disabled={user.tier === plan.tier || isPaying === plan.tier}
              className={`w-full py-5 rounded-[24px] font-black text-xs uppercase tracking-[0.2em] transition-all active:scale-95 shadow-2xl flex items-center justify-center gap-2 ${
                user.tier === plan.tier 
                  ? 'bg-slate-50 text-slate-400 border border-slate-100 cursor-default shadow-none' 
                  : plan.color + (plan.name === 'Professional' ? ' shadow-blue-200' : '')
              }`}
            >
              {isPaying === plan.tier && <Loader2 size={16} className="animate-spin" />}
              {user.tier === plan.tier ? 'Current Enrollment' : isPaying === plan.tier ? 'Connecting...' : `Select ${plan.name}`}
            </button>
          </div>
        ))}
      </div>

      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 rounded-[40px] p-12 text-white flex flex-col md:flex-row items-center gap-10 shadow-2xl overflow-hidden relative group border border-white/5">
        <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:scale-110 transition-transform duration-1000 rotate-12">
          <Shield size={280} />
        </div>
        <div className="shrink-0 w-24 h-24 bg-blue-600 rounded-[32px] flex items-center justify-center text-white shadow-2xl shadow-blue-900/40 border border-white/10">
          <Crown size={48} />
        </div>
        <div className="flex-1 text-center md:text-left space-y-3 relative z-10">
          <div className="flex items-center gap-3 justify-center md:justify-start">
             <ShieldCheck className="text-blue-400" size={20} />
             <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400">Fixed Cost Integrity</span>
          </div>
          <h3 className="text-3xl font-black tracking-tight">Predictable Accountability</h3>
          <p className="text-slate-400 text-sm max-w-2xl font-medium leading-relaxed">
            Our pricing is designed to be simple and transparent. No hidden fees or volume-based charges. 
            GeoVeriFi provides a stable environment for financial transparency powered by Paystack.
          </p>
        </div>
        <div className="relative z-10 flex flex-col gap-4">
           <button 
            onClick={() => handlePayment(plans[2])}
            className="bg-white text-slate-900 px-10 py-5 rounded-[24px] font-black text-xs uppercase tracking-[0.2em] hover:bg-slate-100 transition-all active:scale-95 whitespace-nowrap shadow-2xl"
           >
            Upgrade to Enterprise
          </button>
          <div className="flex items-center justify-center gap-2 text-slate-500 text-[10px] font-black uppercase tracking-widest">
            <Globe size={12} /> Global Support Included
          </div>
        </div>
      </div>
    </div>
  );
};
