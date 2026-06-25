import React, { useEffect, useState } from 'react';
import { useUser } from '../context/UserContext';
import { getAgentInsights } from '../services/agentInsightsService';
import type { AgentInsights as AgentInsightsType } from '../types';
import { FiCpu, FiTrendingUp, FiShield, FiAlertCircle, FiActivity } from 'react-icons/fi';

const AgentInsights: React.FC = () => {
  const { currentUser } = useUser();
  const [insights, setInsights] = useState<AgentInsightsType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchInsights = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getAgentInsights(currentUser.id);
        setInsights(data);
      } catch (e) {
        console.error(e);
        setError('Failed to fetch agent insights status. Make sure backend is running.');
      } finally {
        setLoading(false);
      }
    };
    fetchInsights();
  }, [currentUser.id]);

  if (loading) {
    return (
      <div className="flex flex-col gap-4 items-center justify-center min-h-[400px]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-primary" />
        <span className="text-xs font-bold text-gray-400">Querying active agents diagnostic logs...</span>
      </div>
    );
  }

  if (error || !insights) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
        <FiAlertCircle className="h-5 w-5 shrink-0 text-red-600" />
        <span>{error || 'No insights data found.'}</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto px-4 py-2">
      {/* Title block */}
      <div>
        <h1 className="text-3xl font-extrabold text-secondary tracking-tight m-0">Multi-Agent Insights</h1>
        <p className="text-sm font-medium text-gray-500 mt-1">
          Diagnostics and reasoning metrics from SBI LifePulse collaborative AI agents
        </p>
      </div>

      {/* Agents Diagnostics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Agent 1: Life Event Agent */}
        <div className="group relative overflow-hidden rounded-3xl border border-gray-100 bg-white p-6 shadow-premium hover:shadow-xl transition-all duration-300">
          <div className="absolute top-0 right-0 h-28 w-28 bg-purple-500/5 rounded-bl-full transition-all group-hover:scale-110" />
          
          <div className="flex items-center gap-4 mb-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-500/10 text-purple-600">
              <FiCpu className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold text-purple-500 uppercase tracking-widest block">Agent 01</span>
              <h2 className="text-xl font-bold text-secondary m-0">Life Event Agent</h2>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-2xl bg-purple-50/30 border border-purple-100/50 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-purple-700 uppercase tracking-wider">Detected Milestone</span>
                <span className="bg-purple-100 text-purple-700 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                  {insights.life_event.confidence} Confidence
                </span>
              </div>
              <p className="text-sm font-extrabold text-secondary mb-1">
                {insights.life_event.event}
              </p>
              <p className="text-xs font-semibold text-gray-500 leading-relaxed m-0">
                {insights.life_event.reason}
              </p>
            </div>

            <div className="flex items-center gap-2 mt-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Monitoring transaction feeds continuously
              </span>
            </div>
          </div>
        </div>

        {/* Agent 2: Budget Agent */}
        <div className="group relative overflow-hidden rounded-3xl border border-gray-100 bg-white p-6 shadow-premium hover:shadow-xl transition-all duration-300">
          <div className="absolute top-0 right-0 h-28 w-28 bg-emerald-500/5 rounded-bl-full transition-all group-hover:scale-110" />

          <div className="flex items-center gap-4 mb-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600">
              <FiActivity className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold text-emerald-500 uppercase tracking-widest block">Agent 02</span>
              <h2 className="text-xl font-bold text-secondary m-0">Budget Wellness Agent</h2>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-emerald-50/30 border border-emerald-100/50 p-4">
              <span className="text-[10px] font-extrabold text-emerald-600 block uppercase tracking-wider mb-1">Financial Score</span>
              <span className="text-2xl font-black text-secondary">{insights.budget_agent.financial_score}</span>
              <span className="text-xs font-bold text-gray-400">/100</span>
            </div>

            <div className="rounded-2xl bg-emerald-50/30 border border-emerald-100/50 p-4">
              <span className="text-[10px] font-extrabold text-emerald-600 block uppercase tracking-wider mb-1">Savings Rate</span>
              <span className="text-2xl font-black text-secondary">{insights.budget_agent.savings_rate}</span>
            </div>

            <div className="rounded-2xl bg-emerald-50/30 border border-emerald-100/50 p-4">
              <span className="text-[10px] font-extrabold text-emerald-600 block uppercase tracking-wider mb-1">Emergency Fund</span>
              <span className="text-2xl font-black text-secondary">{insights.budget_agent.emergency_fund_score}</span>
              <span className="text-xs font-bold text-gray-400">/100</span>
            </div>

            <div className="rounded-2xl bg-emerald-50/30 border border-emerald-100/50 p-4">
              <span className="text-[10px] font-extrabold text-emerald-600 block uppercase tracking-wider mb-1">Monthly Expense</span>
              <span className="text-lg font-bold text-secondary">₹{insights.budget_agent.monthly_expense.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Agent 3: Investment Agent */}
        <div className="group relative overflow-hidden rounded-3xl border border-gray-100 bg-white p-6 shadow-premium hover:shadow-xl transition-all duration-300">
          <div className="absolute top-0 right-0 h-28 w-28 bg-blue-500/5 rounded-bl-full transition-all group-hover:scale-110" />

          <div className="flex items-center gap-4 mb-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-600">
              <FiTrendingUp className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold text-blue-500 uppercase tracking-widest block">Agent 03</span>
              <h2 className="text-xl font-bold text-secondary m-0">Investment Agent</h2>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-2xl bg-blue-50/30 border border-blue-100/50 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">SIP Action Plan</span>
                <span className="bg-blue-100 text-blue-700 text-[10px] font-extrabold px-2.5 py-0.5 rounded-md uppercase">
                  {insights.investment_agent.risk_level}
                </span>
              </div>
              <p className="text-sm font-extrabold text-secondary mb-1">
                Suggested Contribution: {insights.investment_agent.expected_investment} / mo
              </p>
              <p className="text-xs font-semibold text-gray-500 leading-relaxed m-0">
                {insights.investment_agent.recommendation}
              </p>
            </div>

            <div className="flex items-center gap-2 mt-2">
              <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Rebalancing portfolio dynamically
              </span>
            </div>
          </div>
        </div>

        {/* Agent 4: Insurance Agent */}
        <div className="group relative overflow-hidden rounded-3xl border border-gray-100 bg-white p-6 shadow-premium hover:shadow-xl transition-all duration-300">
          <div className="absolute top-0 right-0 h-28 w-28 bg-amber-500/5 rounded-bl-full transition-all group-hover:scale-110" />

          <div className="flex items-center gap-4 mb-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600">
              <FiShield className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold text-amber-500 uppercase tracking-widest block">Agent 04</span>
              <h2 className="text-xl font-bold text-secondary m-0">Insurance Safeguard Agent</h2>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-2xl bg-amber-50/30 border border-amber-100/50 p-4">
              <span className="text-xs font-bold text-amber-700 block uppercase tracking-wider mb-2">Protection Boundaries</span>
              <p className="text-sm font-extrabold text-secondary mb-1">
                Recommended Policy: {insights.insurance_agent.recommendation}
              </p>
              <p className="text-xs font-semibold text-gray-500 leading-relaxed m-0">
                {insights.insurance_agent.reason}
              </p>
            </div>

            <div className="flex items-center gap-2 mt-2">
              <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Auditing coverage gap limits
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentInsights;
