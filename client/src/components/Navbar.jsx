import React from 'react';
import { Activity, History as HistoryIcon, User as UserIcon, LogOut, LogIn, Sparkles, ChevronDown } from 'lucide-react';

export default function Navbar({
  activeStep,
  setActiveStep,
  hasProfile,
  hasRecommendations,
  user,
  onOpenAuth,
  onLogout
}) {
  const steps = [
    { id: 'profile', label: '1. User Profile' },
    { id: 'organ', label: '2. Organ System' },
    { id: 'dashboard', label: '3. Protocol' }
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left: Brand Logo & Title matching exact design spec */}
        <div className="flex items-center space-x-3 cursor-pointer select-none" onClick={() => setActiveStep('landing')}>
          <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-cyan-400 shadow-md shadow-cyan-500/10 group">
            <Activity className="w-5 h-5 text-cyan-400 stroke-[2.2] animate-pulse" />
          </div>
          <div className="flex items-center space-x-2">
            <span className="font-black text-xl tracking-tight text-white font-['Outfit']">
              OrganPulse <span className="text-cyan-400">AI</span>
            </span>
          </div>
        </div>

        {/* Center: Steps Navigation */}
        <nav className="hidden md:flex items-center space-x-1 bg-slate-900/60 p-1 rounded-xl border border-slate-800/80">
          {steps.map((step) => {
            const isCurrent = activeStep === step.id;
            const isCompleted =
              (step.id === 'profile' && hasProfile) ||
              (step.id === 'organ' && hasProfile) ||
              (step.id === 'dashboard' && hasRecommendations);

            return (
              <button
                key={step.id}
                onClick={() => {
                  if (step.id === 'dashboard' && !hasRecommendations) return;
                  setActiveStep(step.id);
                }}
                disabled={step.id === 'dashboard' && !hasRecommendations}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  isCurrent
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                    : isCompleted
                    ? 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                    : 'text-slate-500 cursor-not-allowed'
                }`}
              >
                <span>{step.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: User Profile Chip & Auth / History */}
        <div className="flex items-center space-x-3">
          {/* History Button */}
          <button
            onClick={() => setActiveStep('history')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1.5 border transition-all ${
              activeStep === 'history'
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-sm'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <HistoryIcon className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">My History</span>
          </button>

          {/* User Profile Chip (as shown in reference image: Avatar + Name + Stats overview) */}
          {user ? (
            <div className="flex items-center space-x-2.5 bg-slate-900/80 border border-slate-800 px-2.5 py-1 rounded-full shadow-inner">
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-slate-950 font-bold text-xs">
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="text-left text-xs leading-tight pr-1">
                <span className="font-bold text-white block text-[11px] leading-tight">{user.name || 'Guest User'}</span>
                <span className="text-[10px] text-slate-400 block leading-none">
                  {user.age || 28}, {user.gender || 'Standard'}
                </span>
              </div>
              <button
                onClick={onLogout}
                title="Sign Out"
                className="p-1 rounded-full hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 transition-colors ml-1"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-4 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center space-x-1.5 shadow-md shadow-cyan-500/10 transition-all"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
