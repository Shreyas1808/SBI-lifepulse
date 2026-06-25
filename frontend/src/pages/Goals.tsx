import React, { useEffect, useState } from 'react';
import { useUser } from '../context/UserContext';
import {
  getGoals,
  createGoal,
  updateGoal,
  deleteGoal,
  getGoalRecommendations
} from '../services/goalsService';
import type { GoalRecommendation } from '../services/goalsService';
import type { Goal } from '../types';
import {
  FiTarget,
  FiCompass,
  FiHome,
  FiAward,
  FiActivity,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiCalendar,
  FiCpu,
  FiAlertCircle,
  FiX
} from 'react-icons/fi';

export const Goals: React.FC = () => {
  const { currentUser } = useUser();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [recommendations, setRecommendations] = useState<GoalRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [recLoading, setRecLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [formData, setFormData] = useState({
    goal_name: '',
    target_amount: '',
    current_amount: '0',
    deadline: '',
    category: 'emergency' as 'emergency' | 'marriage' | 'travel' | 'home' | 'retirement',
    status: 'active' as 'active' | 'completed' | 'paused'
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Fetch Goals and Recommendations
  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const goalsData = await getGoals(currentUser.id);
      setGoals(goalsData);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch goals. Please ensure the backend is running and connected.');
    } finally {
      setLoading(false);
    }
  };

  const loadRecommendations = async () => {
    setRecLoading(true);
    try {
      const recs = await getGoalRecommendations(currentUser.id);
      setRecommendations(recs);
    } catch (err) {
      console.error('Failed to load recommendations', err);
    } finally {
      setRecLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    loadRecommendations();
  }, [currentUser.id]);

  // Statistics calculation
  const totalGoals = goals.length;
  const completedGoals = goals.filter(g => g.status === 'completed').length;
  const activeGoals = goals.filter(g => g.status === 'active').length;
  const totalTargetAmount = goals.reduce((sum, g) => sum + g.target_amount, 0);
  const totalSavedAmount = goals.reduce((sum, g) => sum + g.current_amount, 0);

  // Form Parsing Helpers
  const parseSuggestedAmount = (amountStr: string): number => {
    const clean = amountStr.replace(/[₹,]/g, '').toLowerCase();
    if (clean.includes('lakh')) {
      const val = parseFloat(clean.replace('lakh', '').trim());
      return val * 100000;
    }
    if (clean.includes('crore')) {
      const val = parseFloat(clean.replace('crore', '').trim());
      return val * 10000000;
    }
    const match = clean.match(/\d+/);
    if (match) {
      let num = parseInt(match[0], 10);
      if (amountStr.includes('month')) {
        num = num * 12; // default to annualizing the monthly SIP
      }
      return num;
    }
    return 100000;
  };

  const parseSuggestedDeadline = (timelineStr: string): string => {
    const clean = timelineStr.toLowerCase();
    const match = clean.match(/\d+/);
    const now = new Date();
    if (match) {
      const num = parseInt(match[0], 10);
      if (clean.includes('year')) {
        now.setFullYear(now.getFullYear() + num);
      } else {
        now.setMonth(now.getMonth() + num);
      }
    } else {
      now.setMonth(now.getMonth() + 12);
    }
    return now.toISOString().split('T')[0];
  };

  const getCategoryFromGoalName = (goalName: string): 'emergency' | 'marriage' | 'travel' | 'home' | 'retirement' => {
    const name = goalName.toLowerCase();
    if (name.includes('emergency') || name.includes('cushion') || name.includes('buffer')) return 'emergency';
    if (name.includes('marriage') || name.includes('wedding')) return 'marriage';
    if (name.includes('travel') || name.includes('trip') || name.includes('vacation')) return 'travel';
    if (name.includes('home') || name.includes('apartment') || name.includes('down payment')) return 'home';
    if (name.includes('retirement') || name.includes('nps') || name.includes('senior')) return 'retirement';
    return 'emergency';
  };

  const handleOpenAddModal = () => {
    setEditingGoal(null);
    setFormData({
      goal_name: '',
      target_amount: '',
      current_amount: '0',
      deadline: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      category: 'emergency',
      status: 'active'
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (goal: Goal) => {
    setEditingGoal(goal);
    setFormData({
      goal_name: goal.goal_name,
      target_amount: goal.target_amount.toString(),
      current_amount: goal.current_amount.toString(),
      deadline: new Date(goal.deadline).toISOString().split('T')[0],
      category: getCategoryFromGoalName(goal.goal_name),
      status: goal.status
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleApplySuggestion = (rec: GoalRecommendation) => {
    setEditingGoal(null);
    const targetAmt = parseSuggestedAmount(rec.recommended_amount);
    const dateStr = parseSuggestedDeadline(rec.timeline);
    const category = getCategoryFromGoalName(rec.goal);
    
    setFormData({
      goal_name: rec.goal,
      target_amount: targetAmt.toString(),
      current_amount: '0',
      deadline: dateStr,
      category: category,
      status: 'active'
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this financial goal?')) return;
    try {
      await deleteGoal(id);
      setGoals(goals.filter(g => g._id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete goal');
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    
    const target = parseFloat(formData.target_amount);
    const current = parseFloat(formData.current_amount);
    
    if (!formData.goal_name.trim()) {
      setFormError('Goal Name is required');
      return;
    }
    if (isNaN(target) || target <= 0) {
      setFormError('Target Amount must be a positive number');
      return;
    }
    if (isNaN(current) || current < 0) {
      setFormError('Current Amount cannot be negative');
      return;
    }
    if (!formData.deadline) {
      setFormError('Deadline date is required');
      return;
    }

    setSaving(true);
    try {
      // Map form fields to Goal schema matching Pydantic GoalCreate
      const payload = {
        user_id: currentUser.id,
        goal_name: formData.goal_name.trim(),
        target_amount: target,
        current_amount: current,
        deadline: new Date(formData.deadline).toISOString(),
        status: formData.status
      };

      if (editingGoal && editingGoal._id) {
        const updated = await updateGoal(editingGoal._id, payload);
        setGoals(goals.map(g => g._id === editingGoal._id ? updated : g));
      } else {
        const created = await createGoal(payload);
        setGoals([...goals, created]);
      }
      setModalOpen(false);
    } catch (err: any) {
      console.error(err);
      setFormError(err.response?.data?.detail || 'Failed to save goal to database.');
    } finally {
      setSaving(false);
    }
  };

  const getGoalIcon = (goalName: string) => {
    const category = getCategoryFromGoalName(goalName);
    switch (category) {
      case 'emergency':
        return <FiActivity className="h-5 w-5 text-accent" />;
      case 'marriage':
        return <FiAward className="h-5 w-5 text-[#aa3bff]" />;
      case 'travel':
        return <FiCompass className="h-5 w-5 text-primary" />;
      case 'home':
        return <FiHome className="h-5 w-5 text-[#FF9500]" />;
      case 'retirement':
        return <FiTarget className="h-5 w-5 text-secondary" />;
      default:
        return <FiTarget className="h-5 w-5" />;
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-accent/10 text-accent';
      case 'paused':
        return 'bg-gray-100 text-gray-500';
      default:
        return 'bg-primary/10 text-primary';
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-secondary tracking-tight m-0">Financial Goals</h1>
          <p className="text-sm font-medium text-gray-500 mt-1">
            Track milestones, save targets, and unlock your financial plans
          </p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-primary/20 transition-premium hover:bg-primary/95 border border-primary/10"
        >
          <FiPlus />
          <span>New Goal</span>
        </button>
      </div>

      {/* AI Goal Suggestions Panel */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-premium">
        <div className="flex items-center gap-2 mb-4">
          <FiCpu className="h-5 w-5 text-primary shrink-0 animate-pulse" />
          <h3 className="text-sm font-bold text-secondary">AI Goal Suggestions</h3>
          <span className="text-[10px] bg-secondary/15 text-secondary rounded-full px-2 py-0.5 font-bold uppercase">Gemini Powered</span>
        </div>

        {recLoading ? (
          <div className="py-4 text-center text-xs font-semibold text-gray-400 animate-pulse">Running AI suggestions algorithm...</div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recommendations.map((rec, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-gray-50 bg-gray-50/40 p-4 flex flex-col justify-between hover:bg-gray-50 transition-premium"
              >
                <div>
                  <span className="text-[10px] font-bold text-primary uppercase tracking-wide">Milestone Suggested</span>
                  <h4 className="text-sm font-bold text-secondary mt-1">{rec.goal}</h4>
                  <div className="mt-3 flex justify-between text-xs font-semibold text-gray-500">
                    <span>Target: <strong className="text-secondary">{rec.recommended_amount}</strong></span>
                    <span>Timeline: <strong className="text-secondary">{rec.timeline}</strong></span>
                  </div>
                </div>
                <button
                  onClick={() => handleApplySuggestion(rec)}
                  className="mt-4 flex items-center justify-center gap-1 w-full rounded-lg bg-white border border-gray-200 py-1.5 text-xs font-bold text-gray-600 transition-premium hover:bg-primary hover:text-white hover:border-primary"
                >
                  <FiPlus className="h-3 w-3" />
                  <span>Setup Target</span>
                </button>
              </div>
            ))}
            {recommendations.length === 0 && (
              <div className="col-span-full py-4 text-center text-xs font-semibold text-gray-400">
                Trigger AI orchestrator on Dashboard to fetch customized recommendations.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Goal Statistics Widgets */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-premium text-center">
          <span className="text-[10px] font-bold text-gray-400 uppercase">Total Goals</span>
          <p className="text-2xl font-black text-secondary mt-1">{totalGoals}</p>
        </div>
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-premium text-center">
          <span className="text-[10px] font-bold text-gray-400 uppercase">Completed</span>
          <p className="text-2xl font-black text-[#34C759] mt-1">{completedGoals}</p>
        </div>
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-premium text-center">
          <span className="text-[10px] font-bold text-gray-400 uppercase">Active Targets</span>
          <p className="text-2xl font-black text-primary mt-1">{activeGoals}</p>
        </div>
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-premium text-center">
          <span className="text-[10px] font-bold text-gray-400 uppercase">Total Target</span>
          <p className="text-lg font-black text-secondary mt-2">₹{totalTargetAmount.toLocaleString('en-IN')}</p>
        </div>
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-premium text-center">
          <span className="text-[10px] font-bold text-gray-400 uppercase">Total Saved</span>
          <p className="text-lg font-black text-[#aa3bff] mt-2">₹{totalSavedAmount.toLocaleString('en-IN')}</p>
        </div>
      </div>

      {/* Loading & Error States */}
      {loading && (
        <div className="text-center py-12 text-sm text-gray-400 font-semibold animate-pulse">
          Loading financial goals from MongoDB...
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          <FiAlertCircle className="h-5 w-5 shrink-0 text-red-600" />
          <span className="font-semibold">{error}</span>
        </div>
      )}

      {/* Goals Grid */}
      {!loading && !error && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {goals.map((goal) => {
            const percent = Math.min(100, Math.round((goal.current_amount / goal.target_amount) * 100));
            return (
              <div
                key={goal._id}
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-premium transition-premium hover:shadow-premium-hover flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-50 border border-gray-100">
                      {getGoalIcon(goal.goal_name)}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`rounded-md px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                        getStatusClass(goal.status)
                      }`}>
                        {goal.status}
                      </span>
                      {/* Action buttons */}
                      <button
                        onClick={() => handleOpenEditModal(goal)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-gray-400 hover:text-secondary"
                        title="Edit Goal"
                      >
                        <FiEdit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => goal._id && handleDelete(goal._id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-gray-400 hover:text-red-500"
                        title="Delete Goal"
                      >
                        <FiTrash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="mt-5 text-sm font-bold text-secondary truncate" title={goal.goal_name}>
                    {goal.goal_name}
                  </h3>
                  
                  <div className="mt-6 flex flex-col gap-1">
                    <div className="flex items-baseline justify-between text-xs font-bold text-gray-700">
                      <span>Progress</span>
                      <span>{percent}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-gray-100">
                      <div
                        style={{ width: `${percent}%` }}
                        className={`h-2 rounded-full transition-all duration-500 ${
                          goal.status === 'completed'
                            ? 'bg-accent'
                            : goal.status === 'paused'
                            ? 'bg-gray-400'
                            : 'bg-primary'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-4 border-t border-gray-50 pt-4 text-xs font-bold">
                    <div>
                      <span className="text-[10px] text-gray-400 uppercase">Saved</span>
                      <p className="text-secondary mt-0.5">₹{goal.current_amount.toLocaleString('en-IN')}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-400 uppercase">Target</span>
                      <p className="text-secondary mt-0.5">₹{goal.target_amount.toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 border-t border-gray-50 pt-3 text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <FiCalendar />
                  <span>Deadline: {new Date(goal.deadline).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  })}</span>
                </div>
              </div>
            );
          })}
          
          {goals.length === 0 && (
            <div className="col-span-full rounded-2xl border border-dashed border-gray-200 py-16 text-center text-xs font-bold text-gray-400 bg-white">
              No financial goals configured. Click "New Goal" or apply suggestions above.
            </div>
          )}
        </div>
      )}

      {/* Save Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-secondary/30 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-sm font-bold text-secondary">
                {editingGoal ? 'Modify Financial Goal' : 'Setup Target Milestone'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1 text-gray-400 hover:bg-gray-50 hover:text-secondary transition-premium"
              >
                <FiX className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="mt-4 flex flex-col gap-4">
              {formError && (
                <div className="rounded-xl bg-red-50 border border-red-100 p-3 text-xs font-semibold text-red-700 flex items-center gap-2">
                  <FiAlertCircle className="text-red-500 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Goal Name</label>
                <input
                  type="text"
                  value={formData.goal_name}
                  onChange={e => setFormData({ ...formData, goal_name: e.target.value })}
                  placeholder="e.g. Europe Vacation Fund"
                  className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-700 placeholder-gray-400 focus:border-primary focus:outline-none transition-premium"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Target Amount (₹)</label>
                  <input
                    type="number"
                    value={formData.target_amount}
                    onChange={e => setFormData({ ...formData, target_amount: e.target.value })}
                    placeholder="e.g. 300000"
                    className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-700 placeholder-gray-400 focus:border-primary focus:outline-none transition-premium"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Saved So Far (₹)</label>
                  <input
                    type="number"
                    value={formData.current_amount}
                    onChange={e => setFormData({ ...formData, current_amount: e.target.value })}
                    placeholder="e.g. 50000"
                    className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-700 placeholder-gray-400 focus:border-primary focus:outline-none transition-premium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Target Deadline</label>
                  <input
                    type="date"
                    value={formData.deadline}
                    onChange={e => setFormData({ ...formData, deadline: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-700 focus:border-primary focus:outline-none transition-premium"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Status</label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                    className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-700 focus:border-primary focus:outline-none bg-white transition-premium"
                  >
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                    <option value="paused">Paused</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end gap-3 border-t border-gray-50 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-gray-200 px-4 py-2 text-xs font-bold text-gray-500 hover:bg-gray-50 transition-premium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-primary px-5 py-2 text-xs font-bold text-white shadow-md shadow-primary/10 hover:bg-primary/95 disabled:opacity-70 transition-premium"
                >
                  {saving ? 'Saving...' : 'Lock Goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Goals;
