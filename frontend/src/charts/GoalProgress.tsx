import React from 'react';
import { FiTarget } from 'react-icons/fi';

export const GoalProgress: React.FC = () => {
  const goals = [
    { name: 'Europe Trip Fund', target: 300000, current: 180000, color: 'bg-primary' },
    { name: 'Emergency Cushion', target: 500000, current: 400000, color: 'bg-accent' },
    { name: 'Home Down Payment', target: 1500000, current: 350000, color: 'bg-secondary' },
  ];

  return (
    <div className="flex h-64 w-full flex-col justify-between rounded-2xl border border-gray-100 bg-white p-6 shadow-premium transition-premium hover:shadow-premium-hover">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-secondary">Goal Progress</h3>
          <p className="text-[11px] text-gray-500 font-medium">Milestones completion rate</p>
        </div>
        <FiTarget className="text-gray-400 h-5 w-5" />
      </div>

      <div className="flex flex-col gap-3 py-3">
        {goals.map((g, idx) => {
          const percent = Math.min(100, Math.round((g.current / g.target) * 100));
          return (
            <div key={idx} className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[11px] font-bold">
                <span className="text-gray-700">{g.name}</span>
                <span className="text-secondary">
                  ₹{g.current.toLocaleString()} / ₹{g.target.toLocaleString()} ({percent}%)
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-gray-100">
                <div
                  style={{ width: `${percent}%` }}
                  className={`h-2 rounded-full ${g.color}`}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between border-t border-gray-50 pt-2 text-[11px] font-semibold text-gray-400">
        <span>Placeholder - Chart.js integration in Part 3</span>
      </div>
    </div>
  );
};
export default GoalProgress;
