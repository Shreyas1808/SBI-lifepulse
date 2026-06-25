import React, { useEffect, useState } from 'react';
import { useUser } from '../context/UserContext';
import { getRecommendations } from '../services/recommendationService';
import type { OrchestratorResponse } from '../types';
import {
  FiFlag,
  FiTrendingUp,
  FiShield,
  FiCpu,
  FiCheckCircle,
  FiCalendar,
  FiActivity,
  FiRefreshCw
} from 'react-icons/fi';

export const Recommendations: React.FC = () => {
  const { currentUser } = useUser();
  const [data, setData] = useState<OrchestratorResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRecommendations = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError(null);
    try {
      const res = await getRecommendations(currentUser.id);
      setData(res);
    } catch (e) {
      console.error(e);
      setError('Could not run agent recommendations. Check backend connections.');
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, [currentUser.id]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchRecommendations(false);
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-6 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="h-8 w-60 rounded-lg bg-gray-200" />
          <div className="h-10 w-32 rounded-full bg-gray-200" />
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-60 rounded-2xl bg-gray-200" />
          ))}
        </div>
      </div>
    );
  }

  const budget = data?.budget_analysis;
  const lifeEvent = data?.life_event;
  const invest = data?.investment_recommendation;
  const insurance = data?.insurance_recommendation;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-secondary tracking-tight m-0">AI Advisor Report</h1>
          <p className="text-sm font-medium text-gray-500 mt-1">
            Consolidated multi-agent recommendations for {currentUser.name}
          </p>
        </div>
        
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 rounded-full border border-gray-200 bg-white px-5 py-2.5 text-xs font-bold text-gray-600 shadow-sm transition-premium hover:bg-gray-50 disabled:opacity-70"
        >
          <FiRefreshCw className={refreshing ? 'animate-spin' : ''} />
          <span>{refreshing ? 'Analyzing...' : 'Re-Run Agents'}</span>
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          <FiCheckCircle className="h-5 w-5 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Meta info bar */}
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-gray-50 bg-gray-50/40 px-4 py-3 text-xs font-bold text-gray-500">
        <div className="flex items-center gap-1.5">
          <FiCpu className="text-primary" />
          <span>Orchestrator: ACTIVE</span>
        </div>
        <div className="hidden h-4 w-[1px] bg-gray-200 sm:block" />
        <div className="flex items-center gap-1.5">
          <FiCalendar />
          <span>Report Generated: {data?.timestamp ? new Date(data.timestamp).toLocaleString('en-IN') : 'Just now'}</span>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        
        {/* Card 1: Life Event Agent */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-premium transition-premium hover:shadow-premium-hover flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#aa3bff]/10 text-[#aa3bff]">
                <FiFlag className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-secondary">Life Event Agent</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Milestone Analyzer</p>
              </div>
            </div>
            
            <div className="mt-4 rounded-xl bg-gray-50 p-4 border border-gray-100/50">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-gray-500">Detected Event</span>
                <span className="text-secondary font-black">{lifeEvent?.event || 'None'}</span>
              </div>
              <div className="h-[1px] bg-gray-200/50 my-2" />
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-gray-500">Confidence Match</span>
                <span className="text-primary font-black">
                  {lifeEvent?.confidence ? Math.round(lifeEvent.confidence * 100) : 0}%
                </span>
              </div>
            </div>

            <p className="mt-4 text-xs font-medium text-gray-600 leading-relaxed">
              <span className="font-bold text-secondary">Reasoning:</span> {lifeEvent?.reason || 'No events detected in this transaction period.'}
            </p>
          </div>
          
          <div className="mt-5 border-t border-gray-50 pt-3 text-[10px] font-bold text-gray-400 uppercase tracking-wide">
            Model: gemini-1.5-flash
          </div>
        </div>

        {/* Card 2: Budget Wellness Agent */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-premium transition-premium hover:shadow-premium-hover flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <FiActivity className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-secondary">Budget Wellness Agent</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Ratio Engine</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="rounded-xl border border-gray-50 bg-gray-50/50 p-3 text-center">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Wellness Score</p>
                <p className="text-2xl font-black text-secondary mt-1">{budget?.financial_score || 0}</p>
              </div>
              <div className="rounded-xl border border-gray-50 bg-gray-50/50 p-3 text-center">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Savings Ratio</p>
                <p className="text-2xl font-black text-secondary mt-1">{budget?.savings_rate || 0}%</p>
              </div>
              <div className="rounded-xl border border-gray-50 bg-gray-50/50 p-3 text-center">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Monthly Expenses</p>
                <p className="text-lg font-black text-secondary mt-1">₹{budget?.monthly_expense?.toLocaleString('en-IN') || 0}</p>
              </div>
              <div className="rounded-xl border border-gray-50 bg-gray-50/50 p-3 text-center">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Emergency Score</p>
                <p className="text-2xl font-black text-secondary mt-1">{budget?.emergency_fund_score || 0}</p>
              </div>
            </div>
          </div>

          <div className="mt-5 border-t border-gray-50 pt-3 text-[10px] font-bold text-gray-400 uppercase tracking-wide">
            Model: Deterministic Ratios
          </div>
        </div>

        {/* Card 3: Investment Agent */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-premium transition-premium hover:shadow-premium-hover flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <FiTrendingUp className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-secondary">Investment Agent</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">SIP & Mutual Fund Planner</p>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-primary/5 p-4 border border-primary/10">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-primary uppercase tracking-wide">Risk Profile Match</span>
                <span className="rounded bg-secondary px-2 py-0.5 text-[10px] font-bold text-white">
                  {invest?.risk_level || 'Moderate'}
                </span>
              </div>
            </div>

            <p className="mt-4 text-xs font-semibold text-gray-700 leading-relaxed">
              <span className="font-bold text-secondary">Recommendation:</span> {invest?.recommendation || 'Building emergency buffers recommended first.'}
            </p>
          </div>

          <div className="mt-5 border-t border-gray-50 pt-3 text-[10px] font-bold text-gray-400 uppercase tracking-wide">
            Model: gemini-1.5-flash
          </div>
        </div>

        {/* Card 4: Insurance Agent */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-premium transition-premium hover:shadow-premium-hover flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <FiShield className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-secondary">Insurance Agent</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Risk Coverage Assessor</p>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-accent/5 p-4 border border-accent/10">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-accent uppercase tracking-wide">Suggested Plan</span>
                <span className="font-black text-secondary">{insurance?.insurance || 'Health Policy'}</span>
              </div>
            </div>

            <p className="mt-4 text-xs font-semibold text-gray-700 leading-relaxed">
              <span className="font-bold text-secondary">Reasoning:</span> {insurance?.reason || 'Based on active expenses.'}
            </p>
          </div>

          <div className="mt-5 border-t border-gray-50 pt-3 text-[10px] font-bold text-gray-400 uppercase tracking-wide">
            Model: gemini-1.5-flash
          </div>
        </div>

      </div>

      {/* Vertical Recommendation Timeline */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-premium mt-4">
        <h3 className="text-sm font-bold text-secondary mb-6 flex items-center gap-2">
          <FiCalendar className="text-primary h-5 w-5" />
          <span>Milestones Recommendation Timeline</span>
        </h3>
        
        <div className="relative pl-6 border-l-2 border-gray-100 ml-4 flex flex-col gap-8">
          {data?.timeline && data.timeline.length > 0 ? (
            data.timeline.map((item, idx) => (
              <div key={idx} className="relative">
                {/* Timeline Dot */}
                <div className="absolute -left-[31px] top-1.5 h-4.5 w-4.5 rounded-full border-4 border-white bg-primary shadow-sm" />
                
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    {new Date(item.date).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </span>
                  
                  <h4 className="text-sm font-bold text-secondary flex items-center gap-2">
                    <span>{item.event}</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  </h4>
                  
                  <p className="text-xs font-semibold text-gray-600 bg-gray-50/50 rounded-xl border border-gray-50 p-3 mt-1 inline-block max-w-xl">
                    <span className="text-primary font-bold">Recommendation:</span> {item.recommendation}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-xs text-gray-400 font-semibold py-4 text-center pl-0 border-none">
              No historical recommendation events detected yet. Try triggering the AI orchestrator or adding milestones transactions.
            </div>
          )}
        </div>
      </div>

    </div>
  );
};
export default Recommendations;
