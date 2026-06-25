import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMail, FiLock, FiUser, FiAlertCircle } from 'react-icons/fi';

export const Signup: React.FC = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) return;
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await signup(email, password, name);
      navigate('/');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to create user account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 rounded-3xl border border-gray-100 bg-white p-8 shadow-2xl">
        <div className="text-center">
          <div 
            className="mx-auto relative overflow-hidden h-16 w-16 rounded-2xl bg-white flex items-center justify-center border border-gray-100 shadow-md"
          >
            <img
              src="/logo.png"
              className="w-full h-full object-contain"
              style={{
                transform: 'scale(1.45)',
                transformOrigin: 'top center',
              }}
              alt="SBI LifePulse Logo"
            />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-secondary tracking-tight">Create Account</h2>
          <p className="mt-1.5 text-xs font-semibold text-gray-400 uppercase tracking-widest">SBI LifePulse Adviser</p>
        </div>

        {error && (
          <div className="rounded-2xl border border-red-100 bg-red-50 p-4 text-xs text-red-700 flex items-center gap-2">
            <FiAlertCircle className="h-4.5 w-4.5 text-red-500 shrink-0" />
            <span className="font-semibold">{error}</span>
          </div>
        )}

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Full Name</label>
            <div className="relative mt-1 flex items-center rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10 transition-premium">
              <FiUser className="text-gray-400 mr-2.5 shrink-0" />
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Aarav Sharma"
                className="w-full border-0 bg-transparent p-0 text-xs font-semibold text-gray-700 placeholder-gray-300 focus:outline-none focus:ring-0"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Email Address</label>
            <div className="relative mt-1 flex items-center rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10 transition-premium">
              <FiMail className="text-gray-400 mr-2.5 shrink-0" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="aarav.sharma@example.com"
                className="w-full border-0 bg-transparent p-0 text-xs font-semibold text-gray-700 placeholder-gray-300 focus:outline-none focus:ring-0"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Password (Min 6 chars)</label>
            <div className="relative mt-1 flex items-center rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10 transition-premium">
              <FiLock className="text-gray-400 mr-2.5 shrink-0" />
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border-0 bg-transparent p-0 text-xs font-semibold text-gray-700 placeholder-gray-300 focus:outline-none focus:ring-0"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-primary py-3 text-xs font-bold text-white shadow-lg shadow-primary/15 transition-premium hover:bg-primary/95 disabled:opacity-70 mt-4"
          >
            {loading ? 'Registering...' : 'Sign Up'}
          </button>
        </form>

        <div className="text-center text-xs font-semibold text-gray-500 border-t border-gray-50 pt-4 mt-4">
          Already have an account?{' '}
          <Link to="/login" className="text-primary hover:underline font-bold">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Signup;
