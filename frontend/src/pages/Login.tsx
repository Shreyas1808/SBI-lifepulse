import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMail, FiLock, FiAlertCircle, FiUserCheck } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';

export const Login: React.FC = () => {
  const { login, loginWithGoogle, isSimulated } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      await loginWithGoogle();
      navigate('/');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Google Auth failed to authenticate.');
    } finally {
      setLoading(false);
    }
  };

  // Quick Switch Simulated Personas
  const handleQuickLogin = async (personaEmail: string) => {
    setError(null);
    setLoading(true);
    try {
      await login(personaEmail, 'password123');
      navigate('/');
    } catch (err: any) {
      console.error(err);
      setError('Simulated credentials login failed.');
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
          <h2 className="mt-6 text-3xl font-extrabold text-secondary tracking-tight">SBI LifePulse</h2>
          <p className="mt-1.5 text-xs font-semibold text-gray-400 uppercase tracking-widest">Fintech Engagement</p>
        </div>

        {error && (
          <div className="rounded-2xl border border-red-100 bg-red-50 p-4 text-xs text-red-700 flex items-center gap-2">
            <FiAlertCircle className="h-4.5 w-4.5 text-red-500 shrink-0" />
            <span className="font-semibold">{error}</span>
          </div>
        )}

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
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
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Password</label>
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
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-gray-100"></div>
          <span className="flex-shrink mx-4 text-[10px] text-gray-400 font-bold uppercase tracking-widest">Or connect with</span>
          <div className="flex-grow border-t border-gray-100"></div>
        </div>

        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-gray-200 bg-white py-3 text-xs font-bold text-gray-600 shadow-sm transition-premium hover:bg-gray-50"
        >
          <FcGoogle className="h-4.5 w-4.5" />
          <span>Continue with Google</span>
        </button>

        {/* Sandbox quick selection switcher */}
        {isSimulated && (
          <div className="rounded-2xl bg-gray-50 p-4 border border-gray-100/50 mt-4">
            <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
              <FiUserCheck className="text-primary h-4.5 w-4.5" />
              <span>Simulated Persona Login</span>
            </h4>
            <div className="grid grid-cols-2 gap-2 text-[10px] font-bold text-gray-500">
              <button
                onClick={() => handleQuickLogin('aarav.sharma@example.com')}
                className="rounded-lg bg-white border border-gray-200 py-2 hover:border-primary hover:text-primary transition-premium text-center"
              >
                Aarav (Traveler)
              </button>
              <button
                onClick={() => handleQuickLogin('neha.patel@example.com')}
                className="rounded-lg bg-white border border-gray-200 py-2 hover:border-primary hover:text-primary transition-premium text-center"
              >
                Neha (Newlywed)
              </button>
              <button
                onClick={() => handleQuickLogin('rajesh.kumar@example.com')}
                className="rounded-lg bg-white border border-gray-200 py-2 hover:border-primary hover:text-primary transition-premium text-center"
              >
                Rajesh (Family Man)
              </button>
              <button
                onClick={() => handleQuickLogin('amit.sen@example.com')}
                className="rounded-lg bg-white border border-gray-200 py-2 hover:border-primary hover:text-primary transition-premium text-center"
              >
                Amit (Senior)
              </button>
            </div>
          </div>
        )}

        <div className="text-center text-xs font-semibold text-gray-500 border-t border-gray-50 pt-4 mt-4">
          Don't have an account?{' '}
          <Link to="/signup" className="text-primary hover:underline font-bold">
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
