import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getDashboardSummary } from '../services/dashboardService';
import { getGoals } from '../services/goalsService';
import api from '../services/api';
import type { DashboardSummary, Goal } from '../types';
import {
  FiMail,
  FiSliders,
  FiInfo,
  FiCheckCircle,
  FiAlertCircle,
  FiCpu
} from 'react-icons/fi';

interface UserPreferences {
  risk_profile: string;
  monthly_income: number;
  preferred_investments: string[];
  goal_priorities: string[];
}

export const Profile: React.FC = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Preference Form States
  const [preferences, setPreferences] = useState<UserPreferences>({
    risk_profile: 'Moderate',
    monthly_income: 50000,
    preferred_investments: [],
    goal_priorities: []
  });

  const loadProfileData = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const [sumData, goalsData, prefResponse] = await Promise.all([
        getDashboardSummary(user.uid),
        getGoals(user.uid),
        api.get<UserPreferences>(`/api/preferences?user_id=${user.uid}`)
      ]);
      setSummary(sumData);
      setGoals(goalsData);
      if (prefResponse.data) {
        setPreferences(prefResponse.data);
      }
    } catch (err) {
      console.error(err);
      setError('Could not connect to the backend database server to retrieve profile statistics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfileData();
  }, [user?.uid]);

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setSuccess(null);
    setError(null);
    try {
      await api.post('/api/preferences', {
        user_id: user.uid,
        ...preferences
      });
      setSuccess('Financial preferences synced to agent memory.');
      // Refresh dashboard summary since preferences affects investment calculations
      const sumData = await getDashboardSummary(user.uid);
      setSummary(sumData);
    } catch (err) {
      console.error(err);
      setError('Failed to save preferences');
    } finally {
      setSaving(false);
    }
  };

  const handleCheckboxChange = (field: 'preferred_investments' | 'goal_priorities', value: string) => {
    const list = [...preferences[field]];
    const idx = list.indexOf(value);
    if (idx !== -1) {
      list.splice(idx, 1);
    } else {
      list.push(value);
    }
    setPreferences({ ...preferences, [field]: list });
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-6 animate-pulse">
        <div className="h-8 w-44 rounded-lg bg-gray-200" />
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="md:col-span-2 h-96 rounded-2xl bg-gray-200" />
          <div className="h-96 rounded-2xl bg-gray-200" />
        </div>
      </div>
    );
  }

  // Active Goals list mapping
  const activeGoalNames = goals.filter(g => g.status === 'active').map(g => g.goal_name);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-extrabold text-secondary tracking-tight m-0">My Account Profile</h1>
        <p className="text-sm font-medium text-gray-500 mt-1">
          Configure preferences, track your digital twin, and align AI agent advice
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          <FiAlertCircle className="h-5 w-5 shrink-0 text-red-600" />
          <span className="font-semibold">{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-2xl border border-accent/20 bg-accent/5 p-4 text-sm text-accent">
          <FiCheckCircle className="h-5 w-5 shrink-0 text-accent" />
          <span className="font-semibold">{success}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left column: User Info & Preferences Setup */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          
          {/* User Basic Info */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-premium flex flex-col sm:flex-row items-center gap-6">
            <img
              src={user?.photoUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user?.name || '')}`}
              alt={user?.name}
              className="h-20 w-20 rounded-full bg-secondary border border-gray-100 object-cover shadow-sm shrink-0"
            />
            <div className="text-center sm:text-left flex-grow">
              <h2 className="text-xl font-extrabold text-secondary flex items-center justify-center sm:justify-start gap-2">
                <span>{user?.name}</span>
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[9px] font-bold text-primary uppercase">Active Client</span>
              </h2>
              <p className="text-xs text-gray-500 mt-1 flex items-center justify-center sm:justify-start gap-1.5 font-semibold">
                <FiMail className="shrink-0" />
                <span>{user?.email}</span>
              </p>
              <div className="mt-4 flex flex-wrap gap-4 text-xs font-bold text-gray-400">
                <div>
                  Wellness: <span className="text-secondary">{summary?.financial_wellness_score || 0}/100</span>
                </div>
                <div className="hidden sm:block text-gray-200">|</div>
                <div>
                  Savings Rate: <span className="text-secondary">{summary?.savings_rate || 0}%</span>
                </div>
                <div className="hidden sm:block text-gray-200">|</div>
                <div>
                  Life Event: <span className="text-secondary">{summary?.current_life_event || 'None'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Preferences setup Form */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-premium">
            <h3 className="text-sm font-bold text-secondary mb-4 flex items-center gap-2">
              <FiSliders className="text-primary" />
              <span>Agent Memory Alignment Settings</span>
            </h3>
            
            <form onSubmit={handleSavePreferences} className="flex flex-col gap-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Monthly Income (₹)</label>
                  <input
                    type="number"
                    value={preferences.monthly_income}
                    onChange={e => setPreferences({ ...preferences, monthly_income: parseFloat(e.target.value) || 0 })}
                    placeholder="e.g. 100000"
                    className="rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-700 focus:border-primary focus:outline-none transition-premium"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Risk Profile Profile</label>
                  <select
                    value={preferences.risk_profile}
                    onChange={e => setPreferences({ ...preferences, risk_profile: e.target.value })}
                    className="rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-700 focus:border-primary focus:outline-none bg-white transition-premium"
                  >
                    <option value="Low">Low Risk (FD, PPF, Debt funds)</option>
                    <option value="Moderate">Moderate Risk (SIP, Balanced mutual funds)</option>
                    <option value="High">High Risk (Equity mutual funds, Stocks, Crypto)</option>
                  </select>
                </div>
              </div>

              {/* Preferred Investments Checkboxes */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Preferred Investment Products</label>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 text-xs font-semibold text-gray-600">
                  {['SIP', 'PPF', 'FD', 'Stocks', 'Gold', 'Mutual Funds'].map((asset) => {
                    const checked = preferences.preferred_investments.includes(asset);
                    return (
                      <label
                        key={asset}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border p-2.5 cursor-pointer transition-premium ${
                          checked
                            ? 'border-primary bg-primary/5 text-primary'
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleCheckboxChange('preferred_investments', asset)}
                          className="hidden"
                        />
                        <span>{asset}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Goal Priorities Checkboxes */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Financial Goals Priority Sequence</label>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 text-xs font-semibold text-gray-600">
                  {['Emergency Fund', 'Travel Goal', 'Marriage Goal', 'Home Goal', 'Retirement Goal'].map((goalName) => {
                    const checked = preferences.goal_priorities.includes(goalName);
                    return (
                      <label
                        key={goalName}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border p-2.5 cursor-pointer transition-premium ${
                          checked
                            ? 'border-[#5856D6] bg-purple-50 text-[#5856D6]'
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleCheckboxChange('goal_priorities', goalName)}
                          className="hidden"
                        />
                        <span>{goalName}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="mt-2 flex items-center justify-end border-t border-gray-50 pt-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-primary px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-primary/10 hover:bg-primary/95 disabled:opacity-75 transition-premium"
                >
                  {saving ? 'Syncing...' : 'Save Preferences'}
                </button>
              </div>
            </form>
          </div>

        </div>

        {/* Right column: Financial Digital Twin Card */}
        <div className="flex flex-col gap-6">
          
          {/* Digital Twin Card Header */}
          <div className="relative overflow-hidden rounded-2xl border border-secondary bg-gradient-to-br from-secondary via-slate-900 to-black p-6 text-white shadow-xl min-h-[460px] flex flex-col justify-between">
            {/* Glossy futuristic glow circles */}
            <div className="absolute -right-16 -top-16 h-36 w-36 rounded-full bg-primary/20 blur-2xl" />
            <div className="absolute -left-16 -bottom-16 h-36 w-36 rounded-full bg-accent/15 blur-2xl" />
            
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <FiCpu className="text-primary h-5.5 w-5.5 animate-spin" style={{ animationDuration: '6s' }} />
                  <div>
                    <h3 className="text-sm font-black tracking-wider uppercase">Financial Digital Twin</h3>
                    <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest leading-none mt-0.5">Real-time simulation</p>
                  </div>
                </div>
                <span className="rounded-md bg-white/10 px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-widest border border-white/5">v1.0-Sim</span>
              </div>

              {/* Core metrics visual grid */}
              <div className="grid grid-cols-2 gap-4 mt-6">
                <div>
                  <span className="text-[9px] text-gray-400 font-bold uppercase">Wellness Index</span>
                  <p className="text-xl font-black text-white mt-0.5">{summary?.financial_wellness_score || 50} / 100</p>
                </div>
                <div>
                  <span className="text-[9px] text-gray-400 font-bold uppercase">Savings Efficiency</span>
                  <p className="text-xl font-black text-[#34C759] mt-0.5">{summary?.savings_rate || 0}%</p>
                </div>
                <div>
                  <span className="text-[9px] text-gray-400 font-bold uppercase">Risk Appetite</span>
                  <p className="text-sm font-bold text-white mt-1 uppercase tracking-wide">{preferences.risk_profile}</p>
                </div>
                <div>
                  <span className="text-[9px] text-gray-400 font-bold uppercase">Detected Milestone</span>
                  <p className="text-sm font-bold text-accent mt-1 truncate">{summary?.current_life_event || 'None'}</p>
                </div>
              </div>

              {/* Progress Gauges */}
              <div className="mt-6 flex flex-col gap-3">
                {/* Investment readiness score indicator */}
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[10px] font-bold text-gray-300">
                    <span>Investment Readiness</span>
                    <span>{summary?.investment_readiness_score || 0}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/15">
                    <div
                      style={{ width: `${summary?.investment_readiness_score || 0}%` }}
                      className="h-1.5 rounded-full bg-gradient-to-r from-primary to-accent"
                    />
                  </div>
                </div>

                {/* Insurance coverage gauge */}
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[10px] font-bold text-gray-300">
                    <span>Insurance Cover Score</span>
                    <span>{summary?.emergency_fund_score || 0}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/15">
                    <div
                      style={{ width: `${summary?.emergency_fund_score || 0}%` }}
                      className="h-1.5 rounded-full bg-gradient-to-r from-teal-400 to-[#34C759]"
                    />
                  </div>
                </div>
              </div>

              {/* Goal List Summary */}
              <div className="mt-6 border-t border-white/10 pt-4">
                <span className="text-[9px] text-gray-400 font-bold uppercase tracking-widest block mb-2">Active Targets Linked</span>
                <div className="flex flex-wrap gap-1.5">
                  {activeGoalNames.map((name, i) => (
                    <span key={i} className="rounded-full bg-white/5 border border-white/10 px-2.5 py-0.5 text-[9.5px] font-bold text-gray-200">
                      {name}
                    </span>
                  ))}
                  {activeGoalNames.length === 0 && (
                    <span className="text-[10px] text-gray-500 font-semibold italic">No active targets configured.</span>
                  )}
                </div>
              </div>
            </div>

            {/* Smart Twin Insight Message */}
            <div className="mt-6 rounded-xl bg-white/5 border border-white/5 p-3 flex gap-2 items-start">
              <FiInfo className="text-primary shrink-0 h-4.5 w-4.5 mt-0.5" />
              <div className="flex flex-col">
                <span className="text-[9.5px] font-bold text-primary uppercase tracking-wide leading-none">Twin Intelligence Advisor</span>
                <p className="text-[10.5px] text-gray-300 mt-1 leading-relaxed">
                  {summary?.insights && summary.insights.length > 0 
                    ? summary.insights[0] 
                    : "Simulated analytics suggests maintaining savings buffers equal to 6 months of expenses."}
                </p>
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};

export default Profile;
