import React, { useEffect, useState } from 'react';
import { useUser } from '../context/UserContext';
import { getDashboardSummary } from '../services/dashboardService';
import { getTransactions } from '../services/transactionService';
import { getNotifications } from '../services/notificationService';
import { getRecommendations } from '../services/recommendationService';
import { getTimelineEvents } from '../services/timelineService';
import { getAgentInsights } from '../services/agentInsightsService';
import { getDigitalTwin } from '../services/digitalTwinService';
import type { DashboardSummary, Transaction, Notification, TimelineEvent, AgentInsights, DigitalTwin } from '../types';
import MonthlyTrendChart from '../charts/MonthlyTrendChart';
import ExpensePieChart from '../charts/ExpensePieChart';
import IncomeExpenseBarChart from '../charts/IncomeExpenseBarChart';
import SavingsTrendChart from '../charts/SavingsTrendChart';
import {
  FiHeart,
  FiTrendingUp,
  FiDollarSign,
  FiFlag,
  FiCpu,
  FiArrowRight,
  FiActivity,
  FiAlertCircle,
  FiCheckCircle,
  FiInfo,
  FiClock
} from 'react-icons/fi';
import { Link } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const { currentUser } = useUser();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [twin, setTwin] = useState<DigitalTwin | null>(null);
  const [agentInsights, setAgentInsights] = useState<AgentInsights | null>(null);
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [orchestrating, setOrchestrating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError(null);
    try {
      const [sumData, txData, axData, notifData, twinData, agentData, timelineData] = await Promise.all([
        getDashboardSummary(currentUser.id),
        getTransactions(currentUser.id, 5), // Fetch top 5 recent for list
        getTransactions(currentUser.id, 500), // Fetch historical for charts
        getNotifications(currentUser.id),
        getDigitalTwin(currentUser.id).catch(() => null),
        getAgentInsights(currentUser.id).catch(() => null),
        getTimelineEvents(currentUser.id).catch(() => null)
      ]);
      setSummary(sumData);
      setTransactions(txData);
      setAllTransactions(axData);
      setNotifications(notifData.slice(0, 4)); // Show top 4 notifications
      if (twinData) setTwin(twinData);
      if (agentData) setAgentInsights(agentData);
      if (timelineData) setTimelineEvents(timelineData.slice(0, 3)); // Show latest 3 timeline events
    } catch (e: any) {
      console.error(e);
      setError('Could not connect to the SBI LifePulse FastAPI backend. Please ensure it is running.');
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentUser.id]);


  const handleRunOrchestrator = async () => {
    setOrchestrating(true);
    try {
      // Execute multi-agent orchestrator live
      await getRecommendations(currentUser.id);
      // Reload dashboard stats
      await fetchData(false);
    } catch (e) {
      console.error(e);
      alert('Orchestrator pipeline failed to run.');
    } finally {
      setOrchestrating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-6 animate-pulse">
        {/* Header Skeleton */}
        <div className="flex items-center justify-between">
          <div className="h-8 w-64 rounded-lg bg-gray-200" />
          <div className="h-10 w-44 rounded-full bg-gray-200" />
        </div>
        
        {/* Top Cards Skeleton */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 rounded-2xl bg-gray-200" />
          ))}
        </div>
        
        {/* Columns Skeleton */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 flex flex-col gap-6">
            <div className="h-64 rounded-2xl bg-gray-200" />
            <div className="h-72 rounded-2xl bg-gray-200" />
          </div>
          <div className="flex flex-col gap-6">
            <div className="h-80 rounded-2xl bg-gray-200" />
            <div className="h-80 rounded-2xl bg-gray-200" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Top Banner section */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-secondary tracking-tight m-0">
            Welcome back, {currentUser.name}
          </h1>
          <p className="text-sm font-medium text-gray-500 mt-1">
            Analyzing context for <span className="font-semibold text-primary">{currentUser.tag}</span>
          </p>
        </div>
        
        <button
          onClick={handleRunOrchestrator}
          disabled={orchestrating}
          className="flex items-center justify-center gap-2 rounded-full bg-secondary px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-secondary/15 transition-premium hover:bg-secondary/90 disabled:opacity-75"
        >
          <FiCpu className={orchestrating ? 'animate-spin' : ''} />
          <span>{orchestrating ? 'Syncing Agents...' : 'Trigger AI Orchestrator'}</span>
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          <FiAlertCircle className="h-5 w-5 shrink-0 text-red-600" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {/* Row 1: Core Financial Health Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* Core Card 1: Wellness Score */}
        <div className="flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-6 shadow-premium transition-premium hover:shadow-premium-hover">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Wellness Score
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/10 text-accent">
              <FiHeart className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black text-secondary">
                {summary?.financial_score || 0}
              </span>
              <span className="text-xs font-bold text-gray-400">/ 100</span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-accent">
              <FiCheckCircle />
              <span>Healthy range</span>
            </div>
          </div>
        </div>

        {/* Core Card 2: Savings Rate */}
        <div className="flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-6 shadow-premium transition-premium hover:shadow-premium-hover">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Savings Rate
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
              <FiTrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-black text-secondary">
                {summary?.savings_rate || 0}%
              </span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-primary">
              <span>Target: 30%+</span>
            </div>
          </div>
        </div>

        {/* Core Card 3: Monthly Expenses */}
        <div className="flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-6 shadow-premium transition-premium hover:shadow-premium-hover">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Monthly Expenses
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFCC00]/10 text-[#FFCC00]">
              <FiDollarSign className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-black text-secondary">
                ₹{(summary?.average_monthly_spending || 0).toLocaleString('en-IN')}
              </span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-gray-500">
              <span>Estimated averages</span>
            </div>
          </div>
        </div>

        {/* Core Card 4: Current Life Event */}
        <div className="flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-6 shadow-premium transition-premium hover:shadow-premium-hover">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Current Milestone
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#aa3bff]/10 text-[#aa3bff]">
              <FiFlag className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black text-secondary truncate max-w-full">
                {summary?.current_life_event || 'None'}
              </span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-[#aa3bff] truncate">
              <span>Detected via AI agents</span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Secondary Asset & Readiness Widgets */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* Widget 1: Net Worth Estimate */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-premium flex flex-col justify-between transition-premium hover:shadow-premium-hover">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-[#34C759]">
              <FiDollarSign className="h-4.5 w-4.5" />
            </div>
            <div>
              <span className="text-[10.5px] font-bold text-gray-400 uppercase tracking-wide">Net Worth Estimate</span>
              <p className="text-xl font-black text-secondary mt-0.5">
                ₹{((summary?.net_worth_estimate || 500000) / 100000).toFixed(1)} Lakh
              </p>
            </div>
          </div>
        </div>

        {/* Widget 2: Monthly Savings */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-premium flex flex-col justify-between transition-premium hover:shadow-premium-hover">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 text-[#5856D6]">
              <FiTrendingUp className="h-4.5 w-4.5" />
            </div>
            <div>
              <span className="text-[10.5px] font-bold text-gray-400 uppercase tracking-wide">Monthly Savings</span>
              <p className="text-xl font-black text-secondary mt-0.5">
                ₹{Math.round(summary?.monthly_savings || 0).toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </div>

        {/* Widget 3: Goal Completion Rate */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-premium flex flex-col justify-between transition-premium hover:shadow-premium-hover">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-[#FF9500]">
              <FiCheckCircle className="h-4.5 w-4.5" />
            </div>
            <div>
              <span className="text-[10.5px] font-bold text-gray-400 uppercase tracking-wide">Goal Completion Rate</span>
              <p className="text-xl font-black text-secondary mt-0.5">
                {summary?.goal_completion_rate || 0}%
              </p>
            </div>
          </div>
        </div>

        {/* Widget 4: Investment Readiness Score */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-premium flex flex-col justify-between transition-premium hover:shadow-premium-hover">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-[#00A3A6]">
              <FiActivity className="h-4.5 w-4.5" />
            </div>
            <div>
              <span className="text-[10.5px] font-bold text-gray-400 uppercase tracking-wide">Investment Readiness</span>
              <p className="text-xl font-black text-secondary mt-0.5">
                {summary?.investment_readiness_score || 0} / 100
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid section */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left Column (Charts & Transactions) */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          
          {/* Charts Container */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <MonthlyTrendChart transactions={allTransactions} />
            <ExpensePieChart transactions={allTransactions} />
            <IncomeExpenseBarChart transactions={allTransactions} />
            <SavingsTrendChart transactions={allTransactions} />
          </div>

          {/* Recent Transactions Table */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-premium">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-sm font-bold text-secondary">Recent Transactions</h3>
                <p className="text-[11px] text-gray-500 font-medium">Chronological updates</p>
              </div>
              <Link
                to="/transactions"
                className="flex items-center gap-1 text-xs font-bold text-primary transition-premium hover:text-primary/80"
              >
                <span>View All</span>
                <FiArrowRight />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-50 text-[10.5px] font-bold uppercase tracking-wider text-gray-400">
                    <th className="pb-3 pl-2">Date</th>
                    <th className="pb-3">Category</th>
                    <th className="pb-3">Description</th>
                    <th className="pb-3 text-right pr-2">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-xs font-semibold text-gray-700">
                  {transactions.map((tx) => (
                    <tr key={tx._id} className="hover:bg-gray-50/50 transition-premium">
                      <td className="py-3 pl-2 text-gray-500 font-normal">
                        {new Date(tx.date).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </td>
                      <td className="py-3">
                        <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          tx.category === 'Salary'
                            ? 'bg-accent/10 text-accent'
                            : tx.category === 'Insurance'
                            ? 'bg-secondary/10 text-secondary'
                            : 'bg-primary/10 text-primary'
                        }`}>
                          {tx.category}
                        </span>
                      </td>
                      <td className="py-3 max-w-[200px] truncate text-gray-800 font-medium">
                        {tx.description}
                      </td>
                      <td className={`py-3 text-right pr-2 font-bold ${
                        tx.type === 'income' ? 'text-accent' : 'text-gray-900'
                      }`}>
                        {tx.type === 'income' ? '+' : '-'} ₹{tx.amount.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                  {transactions.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-gray-400">
                        No transactions found. Trigger orchestrator to seed mock database records.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column (Recommendations, Insights & Alerts) */}
        <div className="flex flex-col gap-8">

          {/* Compact Agent Status Matrix Widget */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-premium animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FiCpu className="h-5 w-5 text-purple-600 shrink-0" />
                <h3 className="text-sm font-bold text-secondary">Active Agent Matrix</h3>
              </div>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-purple-50/40 p-3 border border-purple-100/30">
                <span className="text-[9px] font-black text-purple-600 uppercase tracking-wider block">Life Agent</span>
                <span className="text-xs font-bold text-secondary truncate block mt-0.5">
                  {agentInsights?.life_event.event || 'Monitoring'}
                </span>
              </div>
              <div className="rounded-xl bg-emerald-50/40 p-3 border border-emerald-100/30">
                <span className="text-[9px] font-black text-emerald-600 uppercase tracking-wider block">Budget Agent</span>
                <span className="text-xs font-bold text-secondary block mt-0.5">
                  {agentInsights ? `${agentInsights.budget_agent.financial_score}/100 Score` : 'Analyzing'}
                </span>
              </div>
              <div className="rounded-xl bg-blue-50/40 p-3 border border-blue-100/30">
                <span className="text-[9px] font-black text-blue-600 uppercase tracking-wider block">Investment Agent</span>
                <span className="text-xs font-bold text-secondary block mt-0.5">
                  {agentInsights?.investment_agent.risk_level || 'Mapping'}
                </span>
              </div>
              <div className="rounded-xl bg-amber-50/40 p-3 border border-amber-100/30">
                <span className="text-[9px] font-black text-amber-600 uppercase tracking-wider block">Insurance Agent</span>
                <span className="text-xs font-bold text-secondary truncate block mt-0.5">
                  {agentInsights?.insurance_agent.recommendation || 'Protecting'}
                </span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-gray-50">
              <Link
                to="/agents"
                className="flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-xs font-bold text-gray-600 transition-premium hover:bg-gray-100 hover:text-gray-900"
              >
                <span>Diagnostics Report</span>
                <FiArrowRight />
              </Link>
            </div>
          </div>
          
          {/* AI Advisor Recommendations Card */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-premium flex flex-col justify-between min-h-[300px]">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <FiCpu className="h-5 w-5 text-primary shrink-0" />
                <h3 className="text-sm font-bold text-secondary">AI Advisor Milestones</h3>
              </div>

              <div className="flex flex-col gap-4">
                {summary?.recommendations && summary.recommendations.length > 0 ? (
                  summary.recommendations.map((rec, idx) => (
                    <div
                      key={idx}
                      className={`rounded-xl p-4 border ${
                        rec.type === 'Investment'
                          ? 'border-primary/10 bg-primary/5'
                          : 'border-accent/10 bg-accent/5'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-[10px] font-extrabold uppercase tracking-wider ${
                          rec.type === 'Investment' ? 'text-primary' : 'text-accent'
                        }`}>
                          {rec.type} Recommendation
                        </span>
                        {rec.risk_level && (
                          <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[9px] font-extrabold text-white">
                            {rec.risk_level} Risk
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-xs font-semibold text-gray-800 leading-relaxed">
                        {rec.recommendation}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-xl border border-dashed border-gray-200 p-6 text-center text-xs font-medium text-gray-400">
                    No recommendations processed. Trigger orchestrator to analyze transactions.
                  </div>
                )}
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-gray-50">
              <Link
                to="/recommendations"
                className="flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-xs font-bold text-gray-600 transition-premium hover:bg-gray-100 hover:text-gray-900"
              >
                <span>Full Agent Report</span>
                <FiArrowRight />
              </Link>
            </div>
          </div>

          {/* AI Insights Card */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-premium">
            <div className="flex items-center gap-2 mb-4">
              <FiInfo className="h-5 w-5 text-accent shrink-0" />
              <h3 className="text-sm font-bold text-secondary">AI Financial Insights</h3>
            </div>
            
            <div className="flex flex-col gap-3">
              {summary?.insights && summary.insights.length > 0 ? (
                summary.insights.map((insight, idx) => (
                  <div
                    key={idx}
                    className="flex gap-2.5 rounded-xl bg-gray-50/50 border border-gray-50 p-3 hover:bg-gray-50 transition-premium"
                  >
                    <div className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent mt-2" />
                    <span className="text-xs font-semibold text-gray-700 leading-relaxed">
                      {insight}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-xs text-gray-400 font-semibold py-4 text-center">
                  No insights compiled yet.
                </div>
              )}
            </div>
          </div>

          {/* Digital Twin Status & Projection Widget */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-premium animate-fade-in">
            <div className="flex items-center gap-2 mb-4">
              <FiTrendingUp className="h-5 w-5 text-primary shrink-0" />
              <h3 className="text-sm font-bold text-secondary">Digital Twin Projection</h3>
            </div>

            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50/60 rounded-xl p-3 border border-slate-100 text-center">
                  <span className="text-[9px] font-bold text-gray-400 block uppercase tracking-wider">Invest Readiness</span>
                  <span className="text-base font-black text-secondary">
                    {twin ? `${twin.investment_readiness}/100` : '--'}
                  </span>
                </div>
                <div className="bg-slate-50/60 rounded-xl p-3 border border-slate-100 text-center">
                  <span className="text-[9px] font-bold text-gray-400 block uppercase tracking-wider">Insurance Readiness</span>
                  <span className="text-base font-black text-secondary">
                    {twin ? `${twin.insurance_readiness}/100` : '--'}
                  </span>
                </div>
              </div>

              {twin?.future_projection && twin.future_projection.length > 0 && (
                <div className="bg-primary/5 rounded-xl p-3 border border-primary/10">
                  <span className="text-[9px] font-black text-primary uppercase tracking-wider block">Upcoming Target ({twin.future_projection[0].year})</span>
                  <p className="text-xs font-bold text-secondary mt-1 mb-0.5">
                    {twin.future_projection[0].milestone}
                  </p>
                  <p className="text-[11px] font-medium text-gray-500 m-0">
                    {twin.future_projection[0].description}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-gray-50">
              <Link
                to="/digital-twin"
                className="flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-xs font-bold text-gray-600 transition-premium hover:bg-gray-100 hover:text-gray-900"
              >
                <span>Simulation Dashboard</span>
                <FiArrowRight />
              </Link>
            </div>
          </div>

          {/* Quick Notifications */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-premium">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-sm font-bold text-secondary">Priority Alerts</h3>
              <Link
                to="/notifications"
                className="text-xs font-bold text-primary transition-premium hover:text-primary/80"
              >
                View All
              </Link>
            </div>

            <div className="flex flex-col gap-3">
              {notifications.map((notif) => (
                <div key={notif._id} className="flex gap-3 rounded-xl border border-gray-50 bg-gray-50/30 p-3 hover:bg-gray-50 transition-premium">
                  <div className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${
                    notif.priority === 'high'
                      ? 'bg-red-500'
                      : notif.priority === 'medium'
                      ? 'bg-[#FFCC00]'
                      : 'bg-gray-400'
                  }`} />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[11.5px] font-bold text-gray-800 leading-tight">
                      {notif.title}
                    </span>
                    <span className="text-[10px] text-gray-500 leading-relaxed truncate max-w-[200px]">
                      {notif.message}
                    </span>
                  </div>
                </div>
              ))}
              {notifications.length === 0 && (
                <div className="py-4 text-center text-xs font-medium text-gray-400">
                  No pending alerts.
                </div>
              )}
            </div>
          </div>

          {/* Recent Timeline Events Widget */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-premium animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FiClock className="h-5 w-5 text-emerald-500 shrink-0" />
                <h3 className="text-sm font-bold text-secondary">AI Chronological Feed</h3>
              </div>
              <Link
                to="/timeline"
                className="text-xs font-bold text-primary transition-premium hover:text-primary/80"
              >
                View Feed
              </Link>
            </div>

            <div className="flex flex-col gap-3">
              {timelineEvents.map((evt, idx) => (
                <div key={evt._id || idx} className="flex flex-col gap-1 rounded-xl border border-gray-50 bg-gray-50/20 p-3 hover:bg-white hover:shadow-sm transition-all duration-300">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-secondary truncate max-w-[140px]">
                      {evt.event_name}
                    </span>
                    <span className="text-[9px] font-extrabold uppercase bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">
                      {new Date(evt.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                  <span className="text-[10px] text-gray-500 font-medium line-clamp-1">
                    {evt.recommendation}
                  </span>
                </div>
              ))}
              {timelineEvents.length === 0 && (
                <div className="py-4 text-center text-xs font-medium text-gray-400">
                  No timeline milestones tracked yet.
                </div>
              )}
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
