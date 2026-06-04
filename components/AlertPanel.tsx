
import React from 'react';
import { FinancialAlert } from '../types';

interface AlertPanelProps {
  alerts: FinancialAlert[];
  formatMoney: (val: number, compact?: boolean) => string;
  onAcknowledgeAll?: () => void;
}

export const AlertPanel: React.FC<AlertPanelProps> = ({ alerts, formatMoney, onAcknowledgeAll }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex flex-col h-full max-h-[500px]">
      <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center shrink-0">
        <span className={`flex h-2 w-2 rounded-full mr-2 ${alerts.length > 0 ? 'bg-red-500 animate-pulse' : 'bg-slate-300'}`}></span>
        Accountability Flags
      </h2>
      <div className="space-y-4 flex-1 overflow-y-auto pr-1 scrollbar-hide">
        {alerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-center space-y-2">
            <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 text-lg">✓</div>
            <p className="text-sm font-medium text-slate-500">No active risk alerts.</p>
          </div>
        ) : (
          alerts.map((alert) => (
            <div 
              key={alert.id} 
              className={`p-4 rounded-xl border flex items-start gap-4 transition-all hover:shadow-md ${
                alert.severity === 'high' ? 'bg-red-50 border-red-100' : 'bg-amber-50 border-amber-100'
              }`}
            >
              <div className={`mt-1 p-2 rounded-lg shrink-0 text-xs ${
                alert.severity === 'high' ? 'bg-red-500 text-white' : 'bg-amber-500 text-white'
              }`}>
                {alert.type === 'Anomaly' ? '🔍' : alert.type === 'Overrun' ? '💰' : alert.type === 'Delay' ? '⏳' : '⚠️'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start gap-2">
                  <h4 className={`text-[10px] font-black uppercase tracking-widest truncate ${
                    alert.severity === 'high' ? 'text-red-900' : 'text-amber-900'
                  }`}>
                    {alert.type}
                  </h4>
                  <span className="text-[10px] font-medium text-slate-400 whitespace-nowrap">
                    {new Date(alert.date).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-tight line-clamp-2">{alert.message}</p>
                <div className="mt-2 flex items-center text-[10px] font-black uppercase tracking-tight">
                  <span className="text-slate-400 mr-1">Risk Exposure:</span>
                  <span className={alert.severity === 'high' ? 'text-red-600' : 'text-amber-600'}>
                    {formatMoney(alert.amountAtRisk, false)}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      {alerts.length > 0 && (
        <button 
          onClick={onAcknowledgeAll}
          className="w-full mt-4 py-3 text-[10px] font-black text-slate-500 bg-slate-50 rounded-xl hover:bg-slate-100 hover:text-slate-700 transition-all uppercase tracking-widest active:scale-95 shrink-0"
        >
          Acknowledge & Archive
        </button>
      )}
    </div>
  );
};
