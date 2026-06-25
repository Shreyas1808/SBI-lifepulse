import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Logo } from './Logo';
import { FiChevronDown, FiLogOut, FiUser } from 'react-icons/fi';
import { useNavigate, Link } from 'react-router-dom';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const name = user?.name || 'User';
  const email = user?.email || '';
  const avatar = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <header className="sticky top-0 z-40 flex h-20 w-full items-center justify-between border-b border-gray-100 bg-white px-8 shadow-sm">
      {/* Brand Logo & Tagline */}
      <div className="flex items-center gap-6">
        <Logo />
        <div className="hidden h-8 w-[1px] bg-gray-200 md:block" />
        <div className="hidden flex-col md:flex">
          <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
            AI Platform
          </p>
          <p className="text-sm font-medium text-gray-500">
            AI That Understands Every Financial Milestone.
          </p>
        </div>
      </div>

      {/* Account Profile */}
      <div className="relative">
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex items-center gap-3 rounded-full border border-gray-200 bg-gray-50/50 p-2 pr-4 transition-premium hover:bg-gray-100/70"
        >
          {/* Avatar circle */}
          {user?.photoUrl ? (
            <img
              src={user.photoUrl}
              alt={name}
              className="h-9 w-9 rounded-full object-cover shadow-sm border border-gray-200"
            />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-sm font-bold text-white shadow-sm">
              {avatar}
            </div>
          )}
          <div className="hidden flex-col text-left md:flex">
            <span className="text-sm font-semibold text-gray-800 leading-none">
              {name}
            </span>
            <span className="text-[10.5px] font-medium text-gray-500 mt-0.5 max-w-[180px] truncate">
              {email}
            </span>
          </div>
          <FiChevronDown className={`text-gray-500 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
        </button>

        {/* Dropdown Menu */}
        {dropdownOpen && (
          <>
            <div
              className="fixed inset-0 z-40 bg-transparent"
              onClick={() => setDropdownOpen(false)}
            />
            <div className="absolute right-0 mt-2.5 w-60 origin-top-right rounded-2xl border border-gray-100 bg-white p-2 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="px-4 py-3 border-b border-gray-50">
                <p className="text-xs font-bold text-gray-800 truncate">{name}</p>
                <p className="text-[10px] font-semibold text-gray-400 truncate mt-0.5">{email}</p>
              </div>
              <div className="flex flex-col gap-1 p-1">
                <Link
                  to="/profile"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-gray-600 transition-premium hover:bg-gray-50 hover:text-gray-900"
                >
                  <FiUser className="text-gray-400 h-4 w-4" />
                  <span>My Profile</span>
                </Link>
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    handleLogout();
                  }}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-red-600 transition-premium hover:bg-red-50"
                >
                  <FiLogOut className="text-red-500 h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </header>
  );
};

export default Navbar;

