import React from 'react';
import { Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';
import type { ChartOptions, ChartData } from 'chart.js';
import type { Transaction } from '../types';
import { FiPieChart } from 'react-icons/fi';

ChartJS.register(ArcElement, Tooltip, Legend);

interface ExpensePieChartProps {
  transactions: Transaction[];
}


const CATEGORIES = [
  'Groceries',
  'Travel',
  'Entertainment',
  'Insurance',
  'Medical',
  'Shopping',
  'Housing',
  'Utilities',
  'Transportation'
];

const COLORS = [
  '#FFCC00', // Groceries (yellow)
  '#007AFF', // Travel (blue)
  '#aa3bff', // Entertainment (purple)
  '#00A3A6', // Insurance (teal)
  '#FF3B30', // Medical (red)
  '#FF9500', // Shopping (orange)
  '#5856D6', // Housing (violet)
  '#34C759', // Utilities (green)
  '#8E8E93', // Transportation (gray)
];

export const ExpensePieChart: React.FC<ExpensePieChartProps> = ({ transactions }) => {
  // Aggregate expense category amounts
  const categoryAmounts = Array(CATEGORIES.length).fill(0);
  
  transactions.forEach((tx) => {
    if (tx.type === 'expense') {
      let cat = tx.category;
      if (cat === 'Jewellery') cat = 'Shopping';
      if (cat === 'Education') cat = 'Housing';
      
      const idx = CATEGORIES.indexOf(cat);
      if (idx !== -1) {
        categoryAmounts[idx] += tx.amount;
      } else {
        // Default mapping if category name doesn't match
        categoryAmounts[5] += tx.amount; // Shopping
      }
    }
  });

  const totalExpense = categoryAmounts.reduce((a, b) => a + b, 0);

  const data: ChartData<'pie'> = {
    labels: CATEGORIES,
    datasets: [
      {
        data: categoryAmounts,
        backgroundColor: COLORS,
        borderColor: '#ffffff',
        borderWidth: 2.5,
        hoverOffset: 12,
      },
    ],
  };

  const options: ChartOptions<'pie'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: '#475569',
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 8,
          font: {
            size: 10,
            weight: 'bold',
            family: 'Inter',
          },
          // Calculate percentage for label
          generateLabels: (chart) => {
            const originalLabels = ChartJS.defaults.plugins.legend.labels.generateLabels(chart);
            return originalLabels.map((label) => {
              const dataset = chart.data.datasets[0];
              const value = dataset.data[label.index!] as number;
              const percent = totalExpense > 0 ? ((value / totalExpense) * 100).toFixed(0) : '0';
              label.text = `${label.text} (${percent}%)`;
              return label;
            });
          },
        },
      },
      tooltip: {
        backgroundColor: '#1E293B',
        titleFont: { size: 11, weight: 'bold', family: 'Inter' },
        bodyFont: { size: 12, weight: 'bold', family: 'Inter' },
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (context) => {
            const value = context.raw as number;
            const percent = totalExpense > 0 ? ((value / totalExpense) * 100).toFixed(1) : '0';
            return ` ${context.label}: ₹${value.toLocaleString('en-IN')} (${percent}%)`;
          },
        },
      },
    },
  };

  return (
    <div className="flex h-72 w-full flex-col justify-between rounded-2xl border border-gray-100 bg-white p-6 shadow-premium transition-premium hover:shadow-premium-hover">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-secondary">Expense Distribution</h3>
          <p className="text-[11px] text-gray-500 font-medium">Category breakdown</p>
        </div>
        <FiPieChart className="text-gray-400 h-5 w-5" />
      </div>
      
      <div className="flex-1 relative min-h-[140px] flex items-center justify-center">
        {totalExpense > 0 ? (
          <Pie data={data} options={options} />
        ) : (
          <div className="text-xs text-gray-400 font-semibold py-8">No expense records found.</div>
        )}
      </div>
      
      <div className="mt-4 flex items-center justify-between border-t border-gray-50 pt-3 text-[11px] font-bold text-gray-400">
        <span>Total Spending Tracked</span>
        <span className="text-secondary">₹{Math.round(totalExpense).toLocaleString('en-IN')}</span>
      </div>
    </div>
  );
};

export default ExpensePieChart;
