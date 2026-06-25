import React, { useEffect, useState } from 'react';
import { useUser } from '../context/UserContext';
import { getTransactions, createTransaction } from '../services/transactionService';
import type { Transaction } from '../types';
import { FiSearch, FiFilter, FiPlus, FiAlertCircle } from 'react-icons/fi';

// Local category enum representation
const CATEGORIES = [
  'Salary', 'Groceries', 'Travel', 'Entertainment', 'Insurance', 'Medical',
  'Jewellery', 'Education', 'Shopping', 'Utilities', 'Housing', 'Transportation'
];

export const Transactions: React.FC = () => {
  const { currentUser } = useUser();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTxs, setFilteredTxs] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [error, setError] = useState<string | null>(null);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [newTx, setNewTx] = useState({
    category: 'Groceries',
    amount: '',
    type: 'expense',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchTransactionsData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getTransactions(currentUser.id);
      setTransactions(data);
      setFilteredTxs(data);
    } catch (e) {
      console.error(e);
      setError('Failed to fetch transactions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactionsData();
  }, [currentUser.id]);

  // Apply filters
  useEffect(() => {
    let result = [...transactions];

    if (search.trim() !== '') {
      result = result.filter(tx =>
        tx.description.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (selectedCategory !== 'All') {
      result = result.filter(tx => tx.category === selectedCategory);
    }

    setFilteredTxs(result);
  }, [search, selectedCategory, transactions]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTx.description.trim() || !newTx.amount) return;

    setSubmitting(true);
    try {
      const addedTx = await createTransaction({
        user_id: currentUser.id,
        date: new Date().toISOString(),
        category: newTx.category,
        amount: parseFloat(newTx.amount),
        type: newTx.type as 'income' | 'expense',
        description: newTx.description.trim()
      });
      
      setTransactions((prev) => [addedTx, ...prev]);
      setModalOpen(false);
      // Reset form
      setNewTx({
        category: 'Groceries',
        amount: '',
        type: 'expense',
        description: '',
      });
      alert('Transaction created successfully! Go to Dashboard or Recommendations page to trigger AI analysis.');
    } catch (err) {
      console.error(err);
      alert('Failed to insert transaction.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title block */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-secondary tracking-tight m-0">Transactions</h1>
          <p className="text-sm font-medium text-gray-500 mt-1">
            Browse and log cash flows for context-based advising
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-primary/20 transition-premium hover:bg-primary/95"
        >
          <FiPlus />
          <span>Add Transaction</span>
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          <FiAlertCircle className="h-5 w-5 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter panel */}
      <div className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-premium md:flex-row md:items-center">
        {/* Search */}
        <div className="flex flex-1 items-center gap-2.5 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2">
          <FiSearch className="text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by description..."
            className="w-full border-0 bg-transparent text-xs font-semibold text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-0"
          />
        </div>
        {/* Dropdown Category Filter */}
        <div className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 md:w-60">
          <FiFilter className="text-gray-400" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full border-0 bg-transparent text-xs font-semibold text-gray-800 focus:outline-none focus:ring-0"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Transactions Table */}
      {loading ? (
        <div className="rounded-2xl bg-white p-12 shadow-premium flex flex-col gap-4 items-center justify-center border border-gray-100">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-primary" />
          <span className="text-xs font-bold text-gray-400">Loading transactions history...</span>
        </div>
      ) : (
        <div className="rounded-2xl border border-gray-100 bg-white shadow-premium overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50 text-[10.5px] font-bold uppercase tracking-wider text-gray-400">
                  <th className="py-4 pl-6">Date</th>
                  <th className="py-4">Category</th>
                  <th className="py-4">Description</th>
                  <th className="py-4">Type</th>
                  <th className="py-4 text-right pr-6">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-xs font-semibold text-gray-700">
                {filteredTxs.map((tx) => (
                  <tr key={tx._id} className="hover:bg-gray-50/50 transition-premium">
                    <td className="py-4 pl-6 text-gray-500 font-normal">
                      {new Date(tx.date).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="py-4">
                      <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-0.5 text-[10px] font-bold text-gray-700">
                        {tx.category}
                      </span>
                    </td>
                    <td className="py-4 text-gray-800 font-medium">{tx.description}</td>
                    <td className="py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[9.5px] font-extrabold uppercase ${
                        tx.type === 'income'
                          ? 'bg-accent/10 text-accent'
                          : 'bg-red-500/10 text-red-500'
                      }`}>
                        {tx.type}
                      </span>
                    </td>
                    <td className={`py-4 text-right pr-6 font-bold text-sm ${
                      tx.type === 'income' ? 'text-accent' : 'text-gray-900'
                    }`}>
                      {tx.type === 'income' ? '+' : '-'} ₹{tx.amount.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
                {filteredTxs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-gray-400">
                      No transactions match the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Transaction Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-secondary/35 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <h2 className="text-lg font-extrabold text-secondary m-0">Add New Transaction</h2>
            <p className="text-xs font-semibold text-gray-400 mt-1">
              Add manually to test milestones logic.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
              {/* Description */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10.5px] font-bold uppercase tracking-wide text-gray-400">
                  Description
                </label>
                <input
                  type="text"
                  required
                  value={newTx.description}
                  onChange={(e) => setNewTx({ ...newTx, description: e.target.value })}
                  placeholder="e.g. Wedding jewellery purchase"
                  className="rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs font-semibold text-gray-800 placeholder-gray-400 focus:border-primary focus:outline-none"
                />
              </div>

              {/* Amount & Type */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10.5px] font-bold uppercase tracking-wide text-gray-400">
                    Amount (₹)
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={newTx.amount}
                    onChange={(e) => setNewTx({ ...newTx, amount: e.target.value })}
                    placeholder="e.g. 75000"
                    className="rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs font-semibold text-gray-800 placeholder-gray-400 focus:border-primary focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10.5px] font-bold uppercase tracking-wide text-gray-400">
                    Transaction Type
                  </label>
                  <select
                    value={newTx.type}
                    onChange={(e) => setNewTx({ ...newTx, type: e.target.value })}
                    className="rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs font-semibold text-gray-800 focus:border-primary focus:outline-none"
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
              </div>

              {/* Category */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10.5px] font-bold uppercase tracking-wide text-gray-400">
                  Category
                </label>
                <select
                  value={newTx.category}
                  onChange={(e) => setNewTx({ ...newTx, category: e.target.value })}
                  className="rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs font-semibold text-gray-800 focus:border-primary focus:outline-none animate-none"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Actions */}
              <div className="mt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-gray-200 bg-white px-5 py-2.5 text-xs font-bold text-gray-500 transition-premium hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-primary/20 transition-premium hover:bg-primary/95"
                >
                  {submitting ? 'Adding...' : 'Add Log'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default Transactions;
