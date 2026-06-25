import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import type { ChartOptions, ChartData } from 'chart.js';
import type { Transaction } from '../types';
import { FiTrendingUp } from 'react-icons/fi';


ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface SavingsTrendChartProps {
  transactions: Transaction[];
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const SavingsTrendChart: React.FC<SavingsTrendChartProps> = ({ transactions }) => {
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

  const monthlySavings = Array(12).fill(0);
  for (let i = 0; i < 12; i++) {
    monthlySavings[i] = monthlyIncome[i] - monthlyExpenses[i];
  }

  const data: ChartData<'line'> = {
    labels: MONTHS,
    datasets: [
      {
        label: 'Savings (₹)',
        data: monthlySavings,
        borderColor: '#5856D6', // Premium Violet
        backgroundColor: (context) => {
          const chart = context.chart;
          const { ctx, chartArea } = chart;
          if (!chartArea) return 'rgba(88, 86, 214, 0.1)';
          const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          gradient.addColorStop(0, 'rgba(88, 86, 214, 0.22)');
          gradient.addColorStop(1, 'rgba(88, 86, 214, 0.01)');
          return gradient;
        },
        borderWidth: 3.5,
        fill: true,
        tension: 0.38,
        pointBackgroundColor: '#5856D6',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 7,
      },
    ],
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#1E293B',
        titleFont: { size: 11, weight: 'bold', family: 'Inter' },
        bodyFont: { size: 12, weight: 'bold', family: 'Inter' },
        padding: 10,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          label: (context) => `Savings: ₹${Number(context.raw).toLocaleString('en-IN')}`,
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
            size: 10,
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
            size: 10,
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

  const totalSavings = monthlySavings.reduce((a, b) => a + b, 0);

  return (
    <div className="flex h-72 w-full flex-col justify-between rounded-2xl border border-gray-100 bg-white p-6 shadow-premium transition-premium hover:shadow-premium-hover">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-secondary">Savings Growth</h3>
          <p className="text-[11px] text-gray-500 font-medium">Monthly net savings trend</p>
        </div>
        <div className="flex h-7 items-center gap-1.5 rounded-full bg-accent/10 px-2.5 text-[11px] font-bold text-accent">
          <FiTrendingUp />
          <span>Active</span>
        </div>
      </div>
      
      <div className="flex-1 relative min-h-[140px]">
        <Line data={data} options={options} />
      </div>
      
      <div className="mt-4 flex items-center justify-between border-t border-gray-50 pt-3 text-[11px] font-bold text-gray-400">
        <span>Yearly Savings Accrued</span>
        <span className="text-secondary">Total: ₹{Math.round(totalSavings).toLocaleString('en-IN')}</span>
      </div>
    </div>
  );
};

export default SavingsTrendChart;
