import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiArrowRight, FiCpu, FiShield, FiTrendingUp } from 'react-icons/fi';
import { Logo } from '../components/Logo';

export const Landing: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleGetStarted = () => {
    if (user) {
      navigate('/');
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar header */}
      <nav className="flex h-20 items-center justify-between border-b border-gray-100 bg-white px-8 md:px-16">
        <Logo />
        <button
          onClick={() => navigate(user ? '/' : '/login')}
          className="rounded-full bg-secondary px-5 py-2 text-xs font-bold text-white shadow-md shadow-secondary/15 hover:bg-secondary/90 transition-premium"
        >
          {user ? 'Enter Console' : 'Sign In'}
        </button>
      </nav>

      {/* Hero Section */}
      <section className="mx-auto max-w-5xl px-8 py-20 text-center md:py-32">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-bold text-primary mb-6 animate-pulse">
          <FiCpu />
          <span>Next-Generation Agentic Banking AI</span>
        </div>
        
        <h1 className="text-4xl font-extrabold text-secondary tracking-tight md:text-6xl leading-tight m-0">
          AI That Understands Every <br />
          <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Financial Milestone.
          </span>
        </h1>
        
        <p className="mx-auto mt-6 max-w-xl text-base text-gray-500 font-medium leading-relaxed">
          SBI LifePulse scans financial transaction behaviors, recognizes significant life events, computes wellness scores, and maps personalized investment and insurance advice dynamically.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={handleGetStarted}
            className="flex items-center justify-center gap-2 rounded-full bg-primary px-8 py-4 text-xs font-bold text-white shadow-xl shadow-primary/20 transition-premium hover:bg-primary/95 border border-primary/10"
          >
            <span>Get Started</span>
            <FiArrowRight />
          </button>
          <button
            onClick={() => navigate('/login')}
            className="rounded-full border border-gray-200 bg-white px-8 py-4 text-xs font-bold text-gray-600 shadow-sm transition-premium hover:bg-gray-50"
          >
            Explore Dashboard
          </button>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section className="bg-gray-50/50 border-t border-gray-100 py-20">
        <div className="mx-auto max-w-5xl px-8">
          <h2 className="text-center text-2xl font-black text-secondary tracking-tight">
            SBI-Grade Agentic Intelligence
          </h2>
          <p className="text-center text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">
            Engineered for Customer Milestones
          </p>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4">
                <FiCpu className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold text-secondary">Multi-Agent Advisor</h3>
              <p className="text-xs text-gray-500 mt-2 font-medium leading-relaxed">
                Autonomous Life Event, Budget, Investment, and Insurance agents collaborating to advise you live.
              </p>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent mb-4">
                <FiTrendingUp className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold text-secondary">Timeline Diagnostics</h3>
              <p className="text-xs text-gray-500 mt-2 font-medium leading-relaxed">
                Vertical chronological milestones maps tracking salary changes, vacations, weddings, and properties automatically.
              </p>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-secondary mb-4">
                <FiShield className="h-5 w-5 text-[#aa3bff]" />
              </div>
              <h3 className="text-sm font-bold text-secondary">Digital Twin Visualizer</h3>
              <p className="text-xs text-gray-500 mt-2 font-medium leading-relaxed">
                Futuristic profiles showing insurance cover readiness, wellness scores, and savings scores at a single glance.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 text-center text-[10px] text-gray-400 font-bold uppercase tracking-widest">
        © 2026 SBI LifePulse Platform. All Rights Reserved.
      </footer>
    </div>
  );
};

export default Landing;
