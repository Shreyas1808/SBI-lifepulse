import React from 'react';
import { FiPieChart } from 'react-icons/fi';

export const ExpenseCategories: React.FC = () => {
  const categories = [
    { name: 'Salary (Income)', percent: 100, color: 'bg-accent', amt: '₹1,50,000' },
    { name: 'Housing', percent: 25, color: 'bg-[#FF3B30]', amt: '₹35,000' },
    { name: 'Travel', percent: 18, color: 'bg-primary', amt: '₹25,000' },
    { name: 'Groceries', percent: 12, color: 'bg-[#FFCC00]', amt: '₹18,000' },
    { name: 'Insurance', percent: 8, color: 'bg-secondary', amt: '₹12,000' },
  ];

  return (
    <div className="flex h-64 w-full flex-col justify-between rounded-2xl border border-gray-100 bg-white p-6 shadow-premium transition-premium hover:shadow-premium-hover">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-secondary">Expense Categories</h3>
          <p className="text-[11px] text-gray-500 font-medium">Top allocation areas</p>
        </div>
        <FiPieChart className="text-gray-400 h-5 w-5" />
      </div>

      <div className="flex flex-col gap-3 py-3">
        {categories.slice(1).map((cat, idx) => (
          <div key={idx} className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-gray-700">{cat.name}</span>
              <span className="text-secondary">{cat.amt} ({cat.percent}%)</span>
            </div>
            {/* Progress Bar */}
            <div className="h-2 w-full rounded-full bg-gray-100">
              <div
                style={{ width: `${cat.percent}%` }}
                className={`h-2 rounded-full ${cat.color}`}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-gray-50 pt-2 text-[11px] font-semibold text-gray-400">
        <span>Placeholder - Chart.js integration in Part 3</span>
      </div>
    </div>
  );
};
export default ExpenseCategories;
