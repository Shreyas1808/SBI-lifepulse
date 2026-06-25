import React from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import type { ChartOptions, ChartData } from 'chart.js';
import type { Transaction } from '../types';
import { FiTrendingUp } from 'react-icons/fi';


ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface IncomeExpenseBarChartProps {
  transactions: Transaction[];
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const IncomeExpenseBarChart: React.FC<IncomeExpenseBarChartProps> = ({ transactions }) => {
  const monthlyIncome = Array(12).fill(0);
  const monthlyExpenses = Array(12).fill(0);
  
  transactions.forEach((tx) => {
    const date = new Date(tx.date);
    const month = date.getMonth(); // 0 to 11
    
    if (tx.type === 'income' || tx.category === 'Salary') {
      monthlyIncome[month] += tx.amount;
    } else {
      monthlyExpenses[month] += tx.amount;
    }
  });

  const data: ChartData<'bar'> = {
    labels: MONTHS,
    datasets: [
      {
        label: 'Income (₹)',
        data: monthlyIncome,
        backgroundColor: '#34C759', // Green for income
        borderRadius: 4,
        maxBarThickness: 10,
      },
      {
        label: 'Expenses (₹)',
        data: monthlyExpenses,
        backgroundColor: '#FF3B30', // Red for expenses
        borderRadius: 4,
        maxBarThickness: 10,
      },
    ],
  };

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#475569',
          boxWidth: 8,
          usePointStyle: true,
          pointStyle: 'circle',
          font: {
            size: 9,
            weight: 'bold',
            family: 'Inter',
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
          label: (context) => ` ${context.dataset.label?.split(' ')[0]}: ₹${Number(context.raw).toLocaleString('en-IN')}`,
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#94A3B8',
          font: {
            size: 9,
            weight: 'bold',
            family: 'Inter',
          },
        },
      },
      y: {
        grid: {
          color: '#F1F5F9',
        },
        ticks: {
          color: '#94A3B8',
          font: {
            size: 9,
            weight: 'bold',
            family: 'Inter',
          },
          callback: (value) => {
            const val = Number(value);
            if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
            if (val >= 1000) return `₹${val / 1000}k`;
            return `₹${val}`;
          },
        },
      },
    },
  };

  return (
    <div className="flex h-72 w-full flex-col justify-between rounded-2xl border border-gray-100 bg-white p-6 shadow-premium transition-premium hover:shadow-premium-hover">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="text-sm font-bold text-secondary">Income vs Expenses</h3>
          <p className="text-[11px] text-gray-500 font-medium">Monthly comparison</p>
        </div>
        <div className="flex h-7 items-center gap-1.5 rounded-full bg-accent/10 px-2.5 text-[11px] font-bold text-accent">
          <FiTrendingUp />
          <span>Active</span>
        </div>
      </div>
      
      <div className="flex-1 relative min-h-[140px]">
        <Bar data={data} options={options} />
      </div>
      
      <div className="mt-4 flex items-center justify-between border-t border-gray-50 pt-3 text-[11px] font-bold text-gray-400">
        <span>Income vs Expense Bars</span>
        <span className="text-[#34C759]">Credit Target Achieved</span>
      </div>
    </div>
  );
};

export default IncomeExpenseBarChart;
