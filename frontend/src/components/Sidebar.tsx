import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FiGrid,
  FiMessageSquare,
  FiCreditCard,
  FiAward,
  FiBell,
  FiTarget,
  FiUser,
  FiLogOut,
  FiClock,
  FiCpu,
  FiTrendingUp
} from 'react-icons/fi';


interface SidebarItem {
  name: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SIDEBAR_ITEMS: SidebarItem[] = [
  {
    name: 'Dashboard',
    path: '/',
    icon: FiGrid,
  },
  {
    name: 'AI Assistant',
    path: '/assistant',
    icon: FiMessageSquare,
  },
  {
    name: 'Transactions',
    path: '/transactions',
    icon: FiCreditCard,
  },
  {
    name: 'Recommendations',
    path: '/recommendations',
    icon: FiAward,
  },
  {
    name: 'Notifications',
    path: '/notifications',
    icon: FiBell,
  },
  {
    name: 'Goals',
    path: '/goals',
    icon: FiTarget,
  },
  {
    name: 'AI Timeline',
    path: '/timeline',
    icon: FiClock,
  },
  {
    name: 'Agent Insights',
    path: '/agents',
    icon: FiCpu,
  },
  {
    name: 'Digital Twin',
    path: '/digital-twin',
    icon: FiTrendingUp,
  },
  {
    name: 'Profile',
    path: '/profile',
    icon: FiUser,
  },
];

export const Sidebar: React.FC = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside className="flex h-[calc(100vh-5rem)] w-64 flex-col border-r border-gray-100 bg-white p-4 justify-between shrink-0">
      <div className="flex flex-col gap-2">
        <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-widest text-gray-400">
          Main Menu
        </div>
        <nav className="flex flex-col gap-1.5">
          {SIDEBAR_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-semibold transition-premium ${
                  isActive
                    ? 'bg-primary text-white shadow-lg shadow-primary/20'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon className={`h-[18px] w-[18px] ${isActive ? 'text-white' : 'text-gray-500'}`} />
                  <span>{item.name}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="flex flex-col gap-4">
        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 transition-premium hover:bg-red-50 hover:text-red-700 w-full text-left"
        >
          <FiLogOut className="h-[18px] w-[18px] text-red-500" />
          <span>Logout</span>
        </button>

        {/* Footer Info / Tag */}
        <div className="rounded-2xl bg-gray-50 p-4 border border-gray-100/50">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-accent animate-pulse" />
            <span className="text-[11px] font-bold tracking-wider text-gray-500 uppercase">
              Platform Engine
            </span>
          </div>
          <p className="mt-1 text-xs font-semibold text-secondary">
            v1.0.0 (Agentic-Ready)
          </p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

