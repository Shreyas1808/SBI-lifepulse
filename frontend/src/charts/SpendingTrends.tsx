import React from 'react';
import { FiTrendingUp } from 'react-icons/fi';

export const SpendingTrends: React.FC = () => {
  return (
    <div className="flex h-64 w-full flex-col justify-between rounded-2xl border border-gray-100 bg-white p-6 shadow-premium transition-premium hover:shadow-premium-hover">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-secondary">Spending Trends</h3>
          <p className="text-[11px] text-gray-500 font-medium">Monthly cash flow tracker</p>
        </div>
        <div className="flex h-7 items-center gap-1.5 rounded-full bg-accent/10 px-2.5 text-[11px] font-bold text-accent">
          <FiTrendingUp />
          <span>Active</span>
        </div>
      </div>
      
      {/* Mock Chart Area */}
      <div className="flex flex-1 items-end gap-3 px-2 pt-6">
        {[40, 25, 60, 45, 75, 55, 90, 65, 80, 50, 70, 85].map((val, idx) => (
          <div key={idx} className="group relative flex flex-1 flex-col items-center">
            {/* Tooltip */}
            <div className="absolute -top-7 scale-0 rounded-md bg-secondary px-2 py-0.5 text-[10px] font-bold text-white transition-premium group-hover:scale-100">
              ₹{val}k
            </div>
            {/* Bar */}
            <div
              style={{ height: `${(val / 100) * 110}px` }}
              className="w-full rounded-t-sm bg-gradient-to-t from-primary/40 to-primary transition-all duration-300 group-hover:bg-primary/95 group-hover:from-primary/60"
            />
            <span className="mt-2 text-[9px] font-bold text-gray-400">
              {['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'][idx]}
            </span>
          </div>
        ))}
      </div>
      
      <div className="mt-4 flex items-center justify-between border-t border-gray-50 pt-3 text-[11px] font-semibold text-gray-400">
        <span>Placeholder - Chart.js integration in Part 3</span>
        <span className="text-secondary">Average: ₹42,500/mo</span>
      </div>
    </div>
  );
};
export default SpendingTrends;
