import React, { useEffect, useState } from 'react';
import { useUser } from '../context/UserContext';
import { getDigitalTwin } from '../services/digitalTwinService';
import type { DigitalTwin as TwinType } from '../types';
import { Radar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
} from 'chart.js';
import type { ChartData, ChartOptions } from 'chart.js';
import { FiSliders, FiActivity, FiDollarSign, FiClock, FiAlertCircle, FiArrowUpRight } from 'react-icons/fi';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const DigitalTwin: React.FC = () => {
  const { currentUser } = useUser();
  const [twin, setTwin] = useState<TwinType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTwin = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getDigitalTwin(currentUser.id);
        setTwin(data);
      } catch (e) {
        console.error(e);
        setError('Failed to fetch financial digital twin. Ensure backend is running and data is seeded.');
      } finally {
        setLoading(false);
      }
    };
    fetchTwin();
  }, [currentUser.id]);

  if (loading) {
    return (
      <div className="flex flex-col gap-4 items-center justify-center min-h-[400px]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-primary" />
        <span className="text-xs font-bold text-gray-400">Loading digital twin simulation model...</span>
      </div>
    );
  }

  if (error || !twin) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
        <FiAlertCircle className="h-5 w-5 shrink-0 text-red-600" />
        <span>{error || 'No digital twin record found.'}</span>
      </div>
    );
  }

  // Radar Chart configurations
  const radarLabels = [
    'Financial Wellness',
    'Savings Rate (%)',
    'Emergency Fund',
    'Investment Readiness',
    'Insurance Readiness'
  ];

  const radarData: ChartData<'radar'> = {
    labels: radarLabels,
    datasets: [
      {
        label: 'Digital Twin Dimensions',
        data: [
          twin.financial_score,
          twin.savings_rate,
          twin.emergency_fund_score,
          twin.investment_readiness,
          twin.insurance_readiness
        ],
        backgroundColor: 'rgba(0, 163, 166, 0.2)',
        borderColor: '#00A3A6',
        borderWidth: 2,
        pointBackgroundColor: '#00A3A6',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#00A3A6',
      }
    ]
  };

  const radarOptions: ChartOptions<'radar'> = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        angleLines: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
        pointLabels: {
          color: '#475569',
          font: {
            size: 11,
            weight: 'bold',
            family: 'Inter',
          }
        },
        ticks: {
          color: '#94a3b8',
          font: {
            size: 9,
          },
          stepSize: 20,
          backdropColor: 'transparent',
        },
        min: 0,
        max: 100,
      }
    },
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
      }
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto px-4 py-2">
      {/* Title Block */}
      <div>
        <h1 className="text-3xl font-extrabold text-secondary tracking-tight m-0">Financial Digital Twin</h1>
        <p className="text-sm font-medium text-gray-500 mt-1">
          A predictive simulation model of your wealth compounding, risk margins, and lifetime milestones
        </p>
      </div>

      {/* Main Grid: Twin Stats + Summary, and Radar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Parameters, Summary Card */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Persona & Summary AI Card */}
          <div className="group relative overflow-hidden rounded-3xl border border-gray-100 bg-white p-6 shadow-premium">
            <div className="absolute top-0 right-0 h-32 w-32 bg-primary/5 rounded-bl-full" />
            
            <span className="text-[10px] font-extrabold text-primary uppercase tracking-widest block mb-1">
              Active Twin Model
            </span>
            <h2 className="text-2xl font-black text-secondary m-0">
              {currentUser.name}'s Financial Persona
            </h2>
            <div className="flex items-center gap-2 mt-2">
              <span className="inline-flex px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-bold uppercase">
                {twin.risk_profile} Profile
              </span>
              <span className="text-xs font-semibold text-gray-400">
                Milestone Focus: {twin.current_life_event || 'None'}
              </span>
            </div>

            <div className="mt-5 rounded-2xl bg-gray-50 p-4 border border-gray-100/50">
              <span className="block text-[10px] uppercase text-gray-400 tracking-wider font-extrabold mb-1">
                Gemini Profile Summary
              </span>
              <p className="text-sm font-semibold text-gray-700 leading-relaxed m-0">
                {twin.summary}
              </p>
            </div>
          </div>

          {/* Stats breakdown */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm text-center">
              <FiDollarSign className="w-5 h-5 text-emerald-500 mx-auto mb-1" />
              <span className="text-[9px] font-bold text-gray-400 block uppercase tracking-wider">
                Net Worth Estimate
              </span>
              <span className="text-base font-bold text-secondary">
                ₹{twin.net_worth_estimate.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm text-center">
              <FiActivity className="w-5 h-5 text-blue-500 mx-auto mb-1" />
              <span className="text-[9px] font-bold text-gray-400 block uppercase tracking-wider">
                Goal Completion
              </span>
              <span className="text-base font-bold text-secondary">
                {twin.goal_completion_rate}%
              </span>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm text-center">
              <FiSliders className="w-5 h-5 text-purple-500 mx-auto mb-1" />
              <span className="text-[9px] font-bold text-gray-400 block uppercase tracking-wider">
                Suggested SIP
              </span>
              <span className="text-base font-bold text-secondary">
                ₹{twin.recommended_sip.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm text-center">
              <FiClock className="w-5 h-5 text-amber-500 mx-auto mb-1" />
              <span className="text-[9px] font-bold text-gray-400 block uppercase tracking-wider">
                Savings Ratio
              </span>
              <span className="text-base font-bold text-secondary">
                {twin.savings_rate}%
              </span>
            </div>
          </div>
        </div>

        {/* Right Side: Radar Chart Card */}
        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-premium flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-secondary m-0">Attribute Radar</h3>
            <p className="text-[11px] font-semibold text-gray-400">
              Readiness profile comparison
            </p>
          </div>

          <div className="h-64 w-full relative flex items-center justify-center py-2">
            <Radar data={radarData} options={radarOptions} />
          </div>

          <div className="border-t border-gray-50 pt-3 flex justify-between items-center text-[10px] font-bold text-gray-400 uppercase tracking-wider">
            <span>Overall Wellness index</span>
            <span className="text-primary">{twin.financial_score}/100</span>
          </div>
        </div>
      </div>

      {/* Future Forecast Milestone Map */}
      <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-premium">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-secondary m-0">Future Projections & Milestones</h3>
            <p className="text-xs font-semibold text-gray-400">
              Personalized timeline projection maps compiled by the agent orchestrator
            </p>
          </div>
          <FiArrowUpRight className="text-gray-400 w-5 h-5" />
        </div>

        {/* Milestone Steps Timeline */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {twin.future_projection.map((milestone, idx) => (
            <div key={idx} className="relative group bg-slate-50/50 rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md hover:bg-white transition-all duration-300">
              {/* Year Badge */}
              <span className="inline-block bg-primary text-white text-xs font-black px-2.5 py-0.5 rounded-lg mb-3">
                {milestone.year}
              </span>
              
              <h4 className="text-sm font-extrabold text-secondary m-0 mb-1 group-hover:text-primary transition-colors">
                {milestone.milestone}
              </h4>
              
              <p className="text-xs font-semibold text-gray-500 leading-relaxed m-0">
                {milestone.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DigitalTwin;
