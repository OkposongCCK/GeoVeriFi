
import React from 'react';
import { Activity, Project } from '../types';

interface ActivityFeedProps {
  activities: Activity[];
  projects: Project[];
  formatMoney: (val: number, compact?: boolean, specificCurrencyCode?: string) => string;
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({ activities, projects, formatMoney }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 h-full flex flex-col">
      <h2 className="text-lg font-semibold text-slate-800 mb-4">Immutable Fund Activity</h2>
      <div className="flex-1 overflow-y-auto pr-2 space-y-6 scrollbar-hide">
        {activities.map((activity, idx) => {
          const relatedProject = projects.find(p => p.id === activity.project);
          return (
            <div key={activity.id} className="relative pl-6">
              {/* Connector Line */}
              {idx !== activities.length - 1 && (
                <div className="absolute left-[7px] top-[24px] w-[2px] h-[calc(100%+24px)] bg-slate-100" />
              )}
              {/* Icon Dot */}
              <div className={`absolute left-0 top-1 w-4 h-4 rounded-full border-2 border-white ring-2 ${
                activity.type === 'Disbursement' ? 'ring-blue-500 bg-blue-500' :
                activity.type === 'Verification' ? 'ring-green-500 bg-green-500' :
                activity.type === 'Milestone' ? 'ring-purple-500 bg-purple-500' :
                'ring-slate-400 bg-slate-400'
              }`} />
              
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                {new Date(activity.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
              <div className="text-xs font-bold text-slate-800">{activity.type}</div>
              <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">{activity.description}</p>
              {activity.amount && (
                <div className="mt-2 text-xs font-black text-blue-600">
                  {formatMoney(activity.amount, false, relatedProject?.currency)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
