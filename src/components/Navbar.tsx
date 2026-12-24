import React from 'react';
import { User, LogIn, ShieldCheck, Sparkles } from 'lucide-react';
import { UserProfile } from '../types';

interface NavbarProps {
  activeTab: 'detector' | 'trends' | 'roadmap' | 'admin';
  onSelectTab: (tab: 'detector' | 'trends' | 'roadmap' | 'admin') => void;
  user: UserProfile | null;
  onOpenAuth: () => void;
  onOpenProfile: () => void;
  avatarUrl?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  user,
  onOpenAuth,
  onOpenProfile,
  avatarUrl,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#0B0D12]/90 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand title wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onSelectTab('detector')}
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-white hover:text-cyan-400 transition-colors cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-lg"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 p-0.5 shadow-md shadow-cyan-900/30">
              <div className="w-full h-full bg-[#0B0D12] rounded-[7px] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-cyan-400 group-hover:text-cyan-300 transition-colors" />
              </div>
            </div>
            <span className="font-display font-extrabold bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              SkillGap Engine
            </span>
          </button>
        </div>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <button
            type="button"
            onClick={() => onSelectTab('detector')}
            className={`whitespace-nowrap transition-colors pb-1 border-b-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-xs ${
              activeTab === 'detector'
                ? 'text-cyan-400 border-cyan-400 font-bold'
                : 'border-transparent hover:text-white'
            }`}
          >
            Skill Gap Detector
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('trends')}
            className={`whitespace-nowrap transition-colors pb-1 border-b-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-xs ${
              activeTab === 'trends'
                ? 'text-cyan-400 border-cyan-400 font-bold'
                : 'border-transparent hover:text-white'
            }`}
          >
            Market Trends
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('roadmap')}
            className={`whitespace-nowrap transition-colors pb-1 border-b-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-xs ${
              activeTab === 'roadmap'
                ? 'text-cyan-400 border-cyan-400 font-bold'
                : 'border-transparent hover:text-white'
            }`}
          >
            Learning Roadmap
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('admin')}
            className={`whitespace-nowrap transition-colors pb-1 border-b-2 cursor-pointer flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-xs ${
              activeTab === 'admin'
                ? 'text-amber-400 border-amber-400 font-bold'
                : 'border-transparent hover:text-white text-slate-500'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            Admin
          </button>
        </nav>

        {/* Zone 3: Primary Action / Account */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={onOpenProfile}
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-slate-800 hover:border-cyan-500/40 bg-[#121620] transition-colors whitespace-nowrap text-xs text-slate-200 cursor-pointer shadow-[0_1px_0_rgba(255,255,255,0.04)_inset,0_4px_12px_rgba(2,6,23,0.45)] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={user.full_name || 'Profile'}
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-full object-cover border border-cyan-500/40"
                />
              ) : (
                <div className="w-6 h-6 rounded-full bg-cyan-600 text-white flex items-center justify-center font-bold text-[10px]">
                  {user.full_name?.charAt(0).toUpperCase() || 'U'}
                </div>
              )}
              <span className="font-medium hidden sm:inline max-w-[120px] truncate">
                {user.full_name || 'Account'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-4 py-2 text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-500 rounded-xl transition-colors whitespace-nowrap shadow-[0_1px_0_rgba(255,255,255,0.2)_inset,0_6px_16px_rgba(8,145,178,0.3)] flex items-center gap-1.5 cursor-pointer border border-cyan-400/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
